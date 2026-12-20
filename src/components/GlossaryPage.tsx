import { useEffect, useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { glossary, glossaryIds, type GlossaryId } from '../study/glossary';
import { studyModuleIds, studyModules } from '../study/catalog';
import type { Language } from '../store';

const ui = {
  it: {
    title: 'Glossario',
    intro: 'Termini di identità e autenticazione in ordine alfabetico, con la guida in cui compaiono.',
    search: 'Cerca un termine',
    placeholder: 'Es. Argon2id, salt, MFA',
    count: (n: number) => `${n} ${n === 1 ? 'termine' : 'termini'}`,
    empty: 'Nessun termine corrisponde alla ricerca.',
    inGuide: 'Nella guida'
  },
  en: {
    title: 'Glossary',
    intro: 'Identity and authentication terms in alphabetical order, with the guide module where each appears.',
    search: 'Search a term',
    placeholder: 'E.g. Argon2id, salt, MFA',
    count: (n: number) => `${n} ${n === 1 ? 'term' : 'terms'}`,
    empty: 'No term matches the search.',
    inGuide: 'In the guide'
  }
} as const;

/** Modules whose glossary lists a term, so each entry links back to the theory. */
function modulesFor(id: GlossaryId, language: Language) {
  return studyModuleIds.filter((moduleId) => studyModules[language][moduleId].glossary.includes(id));
}

export function GlossaryPage({ language }: { language: Language }) {
  const text = ui[language];
  const inputId = useId();
  const [query, setQuery] = useState('');
  useEffect(() => {
    document.title = text.title + ' · CrackLab';
  }, [text.title]);

  const entries = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return glossaryIds
      .map((id) => ({ id, ...glossary[language][id] }))
      .filter((entry) => !needle || (entry.term + ' ' + entry.definition).toLowerCase().includes(needle))
      .sort((a, b) => a.term.localeCompare(b.term, language));
  }, [language, query]);

  return (
    <section className="panel cl-intro" aria-label={text.title}>
      <p className="ds-eyebrow">CrackLab</p>
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <label htmlFor={inputId} className="mt-3 block text-sm font-medium text-ink-secondary">
        {text.search}
      </label>
      <div className="ds-search mt-1">
        <Search aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className="ds-input w-full"
          value={query}
          placeholder={text.placeholder}
          maxLength={80}
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
        {text.count(entries.length)}
      </p>
      {entries.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-stroke px-4 py-3 text-sm text-ink-muted">
          {text.empty}
        </p>
      ) : (
        <dl className="cl-glossary-list">
          {entries.map((entry) => (
            <div key={entry.id} id={entry.id}>
              <dt className="font-semibold text-ink-primary">{entry.term}</dt>
              <dd className="mt-1 text-ink-secondary">
                {entry.definition}
                {modulesFor(entry.id, language).map((moduleId) => (
                  <span key={moduleId} className="mt-1 block text-sm">
                    {text.inGuide}: <a href={'/guida/' + moduleId + '/'}>{studyModules[language][moduleId].title}</a>
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
