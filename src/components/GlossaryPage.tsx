import { EcosystemGlossary, sourceExpansion } from './EcosystemGlossary';
import { glossary, glossaryIds } from '../study/glossary';
import { studyModuleIds, studyModules } from '../study/catalog';
import { useStore, type Language } from '../store';
export function GlossaryPage({ language }: { language: Language }) {
  const it = language === 'it';
  const glossarySaved = useStore((s) => s.glossarySaved);
  const setGlossarySaved = useStore((s) => s.setGlossarySaved);
  return (
    <EcosystemGlossary
      lang={language}
      project="cracklab"
      saved={glossarySaved}
      onSavedChange={setGlossarySaved}
      description={
        it
          ? 'Termini di identità e autenticazione, con i collegamenti alla guida.'
          : 'Identity and authentication terms, with links to the guide.'
      }
      entries={glossaryIds.map((id) => {
        const e = glossary[language][id];
        const modules = studyModuleIds.filter((m) => studyModules[language][m].glossary.includes(id));
        return {
          id,
          ...e,
          expansion:
            sourceExpansion(e.term) ??
            (/^[A-Z][A-Z0-9-]{1,14}$/.test(e.term)
              ? e.definition.match(/^([A-Z][A-Za-z0-9 -]{3,80}):/)?.[1]
              : undefined),
          area: modules[0] ? studyModules[language][modules[0]].title : undefined,
          details: modules.length ? (
            <>
              {modules.map((m) => (
                <a key={m} href={'/guida/' + m + '/'}>
                  {studyModules[language][m].title}
                </a>
              ))}
            </>
          ) : undefined
        };
      })}
    />
  );
}
