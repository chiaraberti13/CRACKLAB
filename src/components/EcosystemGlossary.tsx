import { BookOpen, CaseUpper, Lightbulb, Bookmark } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export interface EcoTerm {
  id: string;
  anchor?: string | undefined;
  term: string;
  definition: string;
  expansion?: string | undefined;
  area?: string | undefined;
  category?: string | undefined;
  tip?: string | undefined;
  details?: ReactNode;
  keywords?: string | undefined;
}

/** Only use expansions actually written in the source term. */
export function sourceExpansion(term: string) {
  const match = term.match(/^([A-Z][A-Z0-9-]{1,14})\s*(?:\(([^)]+)\)|[—–]\s*(.+))$/);
  return match?.[2] ?? match?.[3];
}
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const parts = text.split(new RegExp('(' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'));
  return <>{parts.map((p, i) => (fold(p) === fold(needle) ? <mark key={i}>{p}</mark> : p))}</>;
}
const initial = (s: string) => (/^[a-z]/.test(fold(s)) ? fold(s)[0]!.toUpperCase() : '#');

export function EcosystemGlossary({
  lang,
  saved,
  onSavedChange,
  entries,
  focusId,
  description,
  extra
}: {
  lang: 'it' | 'en';
  /** Storage namespace of the host app (kept for API stability; bookmarks now live in its store). */
  project: string;
  /** Bookmarked term ids, owned by the app's versioned preference store (never raw localStorage here). */
  saved: readonly string[];
  onSavedChange: (ids: string[]) => void;
  entries: EcoTerm[];
  focusId?: string | undefined;
  description: string;
  extra?: ReactNode;
}) {
  const it = lang === 'it';
  const tr = (a: string, b: string) => (it ? a : b);
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');
  const [letter, setLetter] = useState('');
  const [quick, setQuick] = useState('');
  const [view, setView] = useState('terms');
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState('');
  const [copyFail, setCopyFail] = useState('');
  const searchId = useId(),
    statusId = useId(),
    tabTermsId = useId(),
    tabDrillId = useId(),
    panelId = useId();
  const focusAnchor = entries.find((x) => x.id === focusId)?.anchor ?? focusId;
  // A deep link clears the filters so the target term is in view, then focuses it.
  // The focus has to wait for the cleared filters to re-render the list, so it lives
  // in a second effect gated by a ref — otherwise the node would not exist yet, and
  // it must not steal focus on later manual filtering.
  // Adjusting state while rendering (React's documented pattern) instead of in an
  // effect: a new deep link resets the filters in the same render, then the effect
  // below focuses the term once its node exists and remembers which link it handled.
  const [linkedFocus, setLinkedFocus] = useState(focusId);
  if (focusId !== linkedFocus) {
    setLinkedFocus(focusId);
    if (focusId) {
      setQuery('');
      setArea('');
      setCategory('');
      setLetter('');
      setQuick('');
      setView('terms');
    }
  }
  const focusedLink = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!focusId) {
      focusedLink.current = undefined;
      return;
    }
    if (focusedLink.current === focusId) return;
    const node = document.getElementById(focusAnchor ?? focusId);
    if (node) {
      focusedLink.current = focusId;
      node.scrollIntoView?.({ block: 'center' });
      node.focus?.({ preventScroll: true });
    }
  }, [focusId, focusAnchor, query, area, category, letter, quick, view]);
  const acronyms = entries.filter((e) => !!e.expansion);
  const areas = [...new Set(entries.map((e) => e.area).filter(Boolean))].sort();
  const categories = [...new Set(entries.map((e) => e.category).filter(Boolean))].sort();
  const visible = entries
    .filter((e) => {
      const hay = [e.term, e.expansion, e.definition, e.tip, e.keywords].join(' ');
      return (
        (!query.trim() || fold(hay).includes(fold(query.trim()))) &&
        (!area || e.area === area) &&
        (!category || e.category === category) &&
        (!letter || initial(e.term) === letter) &&
        (!quick || (quick === 'saved' ? saved.includes(e.id) : quick === 'acronyms' ? !!e.expansion : !!e.tip))
      );
    })
    .sort((a, b) => a.term.localeCompare(b.term, lang));
  // Which initials are reachable under the current filters (letter aside): the A–Z
  // index reflects the filtered context, not the whole dataset, so a letter with no
  // matching term is disabled instead of jumping to an empty list.
  const lettersAvailable = new Set(
    entries
      .filter((e) => {
        const hay = [e.term, e.expansion, e.definition, e.tip, e.keywords].join(' ');
        return (
          (!query.trim() || fold(hay).includes(fold(query.trim()))) &&
          (!area || e.area === area) &&
          (!category || e.category === category) &&
          (!quick || (quick === 'saved' ? saved.includes(e.id) : quick === 'acronyms' ? !!e.expansion : !!e.tip))
        );
      })
      .map((e) => initial(e.term))
  );
  const card = acronyms[index % Math.max(1, acronyms.length)];
  const reset = () => {
    setQuery('');
    setArea('');
    setCategory('');
    setLetter('');
    setQuick('');
    document.getElementById(searchId)?.focus();
  };
  const stats = [
    [entries.length, tr('Termini', 'Terms')],
    [acronyms.length, tr('Acronimi', 'Acronyms')],
    [entries.filter((e) => e.tip).length, tr('Esempi e suggerimenti', 'Examples & tips')],
    [saved.filter((id) => entries.some((e) => e.id === id)).length, tr('Preferiti', 'Bookmarks')]
  ] as const;
  return (
    <section className="eco-glossary" aria-label={tr('Glossario', 'Glossary')}>
      {/* Persistent live region so copying a definition is announced. */}
      <span className="sr-only" aria-live="polite">
        {copied ? tr('Copiato', 'Copied') : copyFail ? tr('Copia non riuscita', 'Copy failed') : ''}
      </span>
      <div
        className="eco-tabs"
        role="tablist"
        aria-label={tr('Modalità glossario', 'Glossary mode')}
        onKeyDown={(e) => {
          // Horizontal tablist (APG): Left/Right move relative with wrap and
          // Home/End jump to the ends; Up/Down stay with the page. The drill tab
          // is skipped while it is disabled (no acronyms).
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          const order: readonly ('terms' | 'drill')[] = acronyms.length ? ['terms', 'drill'] : ['terms'];
          const i = Math.max(0, order.indexOf(view as 'terms' | 'drill'));
          const next =
            (e.key === 'Home'
              ? order[0]
              : e.key === 'End'
                ? order[order.length - 1]
                : e.key === 'ArrowRight'
                  ? order[(i + 1) % order.length]
                  : order[(i - 1 + order.length) % order.length]) ?? 'terms';
          setView(next);
          requestAnimationFrame(() => document.getElementById(next === 'terms' ? tabTermsId : tabDrillId)?.focus());
        }}
      >
        <button
          id={tabTermsId}
          className="ds-btn"
          role="tab"
          aria-selected={view === 'terms'}
          aria-controls={panelId}
          tabIndex={view === 'terms' ? 0 : -1}
          onClick={() => setView('terms')}
        >
          {tr('Glossario termini', 'Glossary terms')}
        </button>
        <button
          id={tabDrillId}
          className="ds-btn"
          role="tab"
          aria-selected={view === 'drill'}
          aria-controls={panelId}
          tabIndex={view === 'drill' ? 0 : -1}
          disabled={!acronyms.length}
          onClick={() => setView('drill')}
        >
          {tr('Allenamento acronimi', 'Acronym practice')}
        </button>
      </div>
      <header className="eco-hero">
        <span className="eco-tile" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2v15" />
          </svg>
        </span>
        <div>
          <h1>{tr('Glossario', 'Glossary')}</h1>
          <p>{description}</p>
        </div>
      </header>
      <div className="eco-stats">
        {stats.map(([n, label], index) => {
          const StatIcon = [BookOpen, CaseUpper, Lightbulb, Bookmark][index]!;
          return (
            <div className="eco-stat" key={label}>
              <div className="eco-stat-top">
                <strong>{n}</strong>
                <StatIcon className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{label}</span>
            </div>
          );
        })}
      </div>
      <div role="tabpanel" id={panelId} tabIndex={-1} aria-labelledby={view === 'terms' ? tabTermsId : tabDrillId}>
        {view === 'terms' ? (
          <>
            <section className="eco-controls">
              <div className="eco-searchrow">
                <label htmlFor={searchId}>
                  {tr('Cerca un termine', 'Search a term')}
                  <input
                    id={searchId}
                    aria-describedby={statusId}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={tr('Termine, acronimo o definizione…', 'Term, acronym or definition…')}
                  />
                </label>
                {query && (
                  <button
                    className="ds-btn"
                    aria-label={tr('Cancella la ricerca', 'Clear the search')}
                    onClick={() => {
                      setQuery('');
                      document.getElementById(searchId)?.focus();
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="eco-searchmeta">
                <span id={statusId} className="eco-count" role="status">
                  {visible.length
                    ? visible.length + ' ' + tr('di', 'of') + ' ' + entries.length + ' ' + tr('termini', 'terms')
                    : tr('Nessun termine trovato.', 'No terms found.')}
                </span>
                {(query || area || category || letter || quick) && (
                  <button className="ds-btn ds-btn--sm" onClick={reset}>
                    {tr('Azzera filtri', 'Reset filters')}
                  </button>
                )}
              </div>
            </section>
            <section className="eco-controls">
              {areas.length > 0 && (
                <div className="eco-filtergroup" role="group" aria-label={tr('Filtra per area', 'Filter by area')}>
                  <span className="eco-filterlabel">{tr('Filtra per area', 'Filter by area')}</span>
                  <div className="eco-pills">
                    <button className="ds-btn ds-btn--sm" aria-pressed={area === ''} onClick={() => setArea('')}>
                      {tr('Tutte', 'All')} <span className="eco-chipcount">{entries.length}</span>
                    </button>
                    {areas.map((a) => (
                      <button
                        key={a}
                        className="ds-btn ds-btn--sm"
                        aria-pressed={area === a}
                        onClick={() => setArea(area === a ? '' : a!)}
                      >
                        {a} <span className="eco-chipcount">{entries.filter((e) => e.area === a).length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {categories.length > 0 && (
                <div
                  className="eco-filtergroup"
                  role="group"
                  aria-label={tr('Filtra per categoria', 'Filter by category')}
                >
                  <span className="eco-filterlabel">{tr('Filtra per categoria', 'Filter by category')}</span>
                  <div className="eco-pills">
                    <button
                      className="ds-btn ds-btn--sm"
                      aria-pressed={category === ''}
                      onClick={() => setCategory('')}
                    >
                      {tr('Tutte', 'All')} <span className="eco-chipcount">{entries.length}</span>
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c}
                        className="ds-btn ds-btn--sm"
                        aria-pressed={category === c}
                        onClick={() => setCategory(category === c ? '' : c!)}
                      >
                        {c} <span className="eco-chipcount">{entries.filter((e) => e.category === c).length}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="eco-alpha" role="group" aria-label={tr('Indice alfabetico', 'Alphabetical index')}>
                {['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'].map((l) => (
                  <button
                    key={l}
                    className="ds-btn ds-btn--sm"
                    aria-pressed={letter === l}
                    disabled={!!l && !lettersAvailable.has(l)}
                    onClick={() => setLetter(l)}
                  >
                    {l || tr('Tutti', 'All')}
                  </button>
                ))}
              </div>
              <div className="eco-pills" role="group" aria-label={tr('Filtri rapidi', 'Quick filters')}>
                {[
                  ['', tr('Tutti', 'All')],
                  ['acronyms', tr('Acronimi', 'Acronyms')],
                  ['tips', tr('Con esempi', 'With examples')],
                  ['saved', tr('Preferiti', 'Bookmarks')]
                ].map(([k, label]) => (
                  <button key={k} className="ds-btn ds-btn--sm" aria-pressed={quick === k} onClick={() => setQuick(k!)}>
                    {label}
                  </button>
                ))}
              </div>
            </section>
            {extra}
            <div className="eco-grid">
              {visible.map((e) => (
                <article
                  className="eco-card"
                  key={e.id}
                  id={e.anchor ?? e.id}
                  tabIndex={-1}
                  data-focused={focusId === e.id ? 'true' : undefined}
                  aria-current={focusId === e.id ? 'true' : undefined}
                >
                  <div className="eco-cardhead">
                    <div className="eco-pills">
                      {e.category && <span className="eco-tag eco-tag--cat">{e.category}</span>}
                      {e.area && <span className="eco-tag eco-tag--area">{e.area}</span>}
                      {e.expansion && <span className="eco-tag eco-tag--acr">{tr('Acronimo', 'Acronym')}</span>}
                    </div>
                    <button
                      className="ds-btn ds-btn--sm"
                      aria-pressed={saved.includes(e.id)}
                      aria-label={tr('Preferito: ', 'Bookmark: ') + e.term}
                      onClick={() =>
                        onSavedChange(saved.includes(e.id) ? saved.filter((id) => id !== e.id) : [...saved, e.id])
                      }
                    >
                      <svg
                        width="16"
                        height="18"
                        viewBox="0 0 24 24"
                        fill={saved.includes(e.id) ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <path d="M6 3h12v18l-6-4-6 4z" />
                      </svg>
                    </button>
                  </div>
                  <h2>
                    <Highlight text={e.term} query={query} />
                  </h2>
                  {e.expansion && (
                    <p>
                      <strong>{e.expansion}</strong>
                    </p>
                  )}
                  <p className="eco-def">
                    <Highlight text={e.definition} query={query} />
                  </p>
                  {e.tip && (
                    <p className="eco-tip">
                      <svg
                        className="eco-tipicon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c.6.6 1 1.3 1 2h6c0-.7.4-1.4 1-2a6 6 0 0 0-4-10z" />
                      </svg>
                      <span>
                        <strong>{tr('Esempio / nota', 'Example / note')}: </strong>
                        {e.tip}
                      </span>
                    </p>
                  )}
                  {e.details && (
                    <details open={focusId === e.id || !!query.trim() || undefined}>
                      <summary>{tr('Approfondimenti e collegamenti', 'Details and links')}</summary>
                      <div>{e.details}</div>
                    </details>
                  )}
                  <div className="eco-actions">
                    <button
                      className="ds-btn ds-btn--sm"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(e.term + ' — ' + e.definition);
                          setCopied(e.id);
                          setCopyFail('');
                        } catch {
                          setCopyFail(e.id);
                          setCopied('');
                        }
                      }}
                    >
                      {copied === e.id
                        ? tr('Copiato', 'Copied')
                        : copyFail === e.id
                          ? tr('Non copiato', 'Not copied')
                          : tr('Copia', 'Copy')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!visible.length && (
              <p className="eco-empty">
                {tr(
                  'Nessun termine trovato. Cambia la ricerca o azzera i filtri.',
                  'No term found. Change the search or clear the filters.'
                )}
              </p>
            )}
          </>
        ) : (
          card && (
            <div className="eco-drill">
              <p>
                {(index % acronyms.length) + 1} / {acronyms.length}
              </p>
              <h2>{card.term.split(/[—–(]/)[0]?.trim()}</h2>
              <p>{tr('Qual è il significato esteso?', 'What does it stand for?')}</p>
              {reveal && (
                <>
                  <h3>{card.expansion}</h3>
                  <p>{card.definition}</p>
                </>
              )}
              <div className="eco-actions">
                <button className="ds-btn" onClick={() => setReveal(!reveal)}>
                  {reveal ? tr('Nascondi risposta', 'Hide answer') : tr('Mostra risposta', 'Reveal answer')}
                </button>
                <button
                  className="ds-btn ds-btn-primary"
                  onClick={() => {
                    setIndex((i) => i + 1);
                    setReveal(false);
                  }}
                >
                  {tr('Successivo', 'Next')}
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
