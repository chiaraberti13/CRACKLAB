import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { glossary, glossaryIds, type GlossaryId } from '../study/glossary';
import { studyModuleIds, studyModules } from '../study/catalog';
import type { Language } from '../store';

const ui = {
  it: {
    eyebrow: 'CrackLab',
    title: 'Glossario',
    intro: 'Termini di identità e autenticazione in ordine alfabetico, con la guida in cui compaiono.',
    search: 'Cerca un termine',
    placeholder: 'Es. Argon2id, salt, MFA',
    clear: 'Cancella la ricerca',
    count: (n: number, total: number) => `${n} di ${total} ${total === 1 ? 'termine' : 'termini'}`,
    empty: 'Nessun termine corrisponde alla ricerca.',
    inGuide: 'Nella guida',
    index: 'Vai alla lettera',
    footer: (n: number) => `${n} ${n === 1 ? 'termine' : 'termini'} · IT/EN`
  },
  en: {
    eyebrow: 'CrackLab',
    title: 'Glossary',
    intro: 'Identity and authentication terms in alphabetical order, with the guide module where each appears.',
    search: 'Search a term',
    placeholder: 'E.g. Argon2id, salt, MFA',
    clear: 'Clear the search',
    count: (n: number, total: number) => `${n} of ${total} ${total === 1 ? 'term' : 'terms'}`,
    empty: 'No term matches the search.',
    inGuide: 'In the guide',
    index: 'Jump to letter',
    footer: (n: number) => `${n} ${n === 1 ? 'term' : 'terms'} · IT/EN`
  }
} as const;

/** Modules whose glossary lists a term, so each entry links back to the theory. */
function modulesFor(id: GlossaryId, language: Language) {
  return studyModuleIds.filter((moduleId) => studyModules[language][moduleId].glossary.includes(id));
}

/** Highlights every case-insensitive occurrence of the query inside the text. */
function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const parts = text.split(new RegExp(`(${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'));
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === needle.toLowerCase() ? <mark key={index}>{part}</mark> : part
      )}
    </>
  );
}

const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const letterOf = (term: string) => {
  const first = term.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
};

export function GlossaryPage({ language }: { language: Language }) {
  const text = ui[language];
  const inputId = useId();
  const statusId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    document.title = text.title + ' · CrackLab';
  }, [text.title]);

  const sorted = useMemo(
    () =>
      glossaryIds
        .map((id) => ({ id, ...glossary[language][id] }))
        .sort((a, b) => a.term.localeCompare(b.term, language)),
    [language]
  );

  const needle = query.trim().toLowerCase();
  const isSearching = needle.length > 0;
  const entries = useMemo(
    () => sorted.filter((entry) => !needle || (entry.term + ' ' + entry.definition).toLowerCase().includes(needle)),
    [sorted, needle]
  );

  // No query → A–Z letter groups with a jump index (OSI-style). Searching → a
  // single flat list, so the match leads and the reader is not split by letter.
  const groups = useMemo(() => {
    if (isSearching) return [] as { letter: string; items: typeof entries }[];
    const map = new Map<string, typeof entries>();
    for (const entry of entries) {
      const letter = letterOf(entry.term);
      map.set(letter, [...(map.get(letter) ?? []), entry]);
    }
    return [...map.entries()].map(([letter, items]) => ({ letter, items }));
  }, [entries, isSearching]);
  const present = new Set(groups.map((g) => g.letter));
  const jumpTo = (letter: string) => document.getElementById('cl-gl-' + letter)?.scrollIntoView?.({ block: 'start' });

  const Entry = ({ entry }: { entry: (typeof entries)[number] }) => (
    <div id={entry.id}>
      <dt className="font-semibold text-ink-primary">
        <Highlight text={entry.term} query={query} />
      </dt>
      <dd className="mt-1 text-ink-secondary">
        <Highlight text={entry.definition} query={query} />
        {modulesFor(entry.id, language).map((moduleId) => (
          <span key={moduleId} className="mt-1 block text-sm">
            {text.inGuide}: <a href={'/guida/' + moduleId + '/'}>{studyModules[language][moduleId].title}</a>
          </span>
        ))}
      </dd>
    </div>
  );

  return (
    <section className="panel cl-intro" aria-label={text.title}>
      <p className="ds-eyebrow">{text.eyebrow}</p>
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <label htmlFor={inputId} className="mt-3 block text-sm font-medium text-ink-secondary">
        {text.search}
      </label>
      <div className={'ds-search mt-1' + (query ? ' cl-search--clearable' : '')}>
        <Search aria-hidden="true" />
        <input
          id={inputId}
          ref={inputRef}
          type="search"
          className="ds-input w-full"
          value={query}
          placeholder={text.placeholder}
          aria-describedby={statusId}
          maxLength={80}
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && (
          <button
            type="button"
            className="cl-search-clear"
            aria-label={text.clear}
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <p id={statusId} className="mt-2 text-sm text-ink-muted" role="status" aria-live="polite">
        {text.count(entries.length, sorted.length)}
      </p>

      {entries.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-stroke px-4 py-3 text-sm text-ink-muted">
          {text.empty}
        </p>
      ) : isSearching ? (
        <dl className="cl-glossary-list">
          {entries.map((entry) => (
            <Entry key={entry.id} entry={entry} />
          ))}
        </dl>
      ) : (
        <>
          <nav className="cl-gl-alpha" aria-label={text.index}>
            {ALPHABET.map((letter) =>
              present.has(letter) ? (
                <button key={letter} type="button" className="ds-btn ds-btn--sm" onClick={() => jumpTo(letter)}>
                  {letter}
                </button>
              ) : (
                <span key={letter} className="cl-gl-alpha-off" aria-hidden="true">
                  {letter}
                </span>
              )
            )}
          </nav>
          {groups.map((group) => (
            <section key={group.letter} aria-labelledby={'cl-gl-' + group.letter}>
              <h3 id={'cl-gl-' + group.letter} className="cl-gl-letter">
                {group.letter}
              </h3>
              <dl className="cl-glossary-list">
                {group.items.map((entry) => (
                  <Entry key={entry.id} entry={entry} />
                ))}
              </dl>
            </section>
          ))}
        </>
      )}

      <p className="mt-4 text-center text-sm text-ink-muted">{text.footer(sorted.length)}</p>
    </section>
  );
}
