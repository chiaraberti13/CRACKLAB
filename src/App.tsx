import { lazy, Suspense, useEffect, useId } from 'react';
import {
  ClipboardCheck,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Library,
  PencilRuler,
  TestTube,
  type LucideIcon
} from 'lucide-react';
import { AppHeader } from './ds';
import { SampleResult } from './components/SampleResult';
import { useCatalog } from './i18n';
import { SCENARIOS } from './model/types';
import type { Scenario } from './model/types';
import { MAX_SAMPLE_LENGTH } from './strength/limits';
import { applyPreferences } from './preferences';
import { useStore } from './store';
import { hrefFor, parsePath, SECTIONS, type Section } from './navigation';

// Brand mark: the cracking hourglass (time and cost — the app's core metaphor),
// white on the shared primary tile (.ds-brand-mark), with one grain of defender sand.
// Font Awesome Free, CC BY 4.0 — https://fontawesome.com/
function BrandMark() {
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" focusable="false">
      <path
        d="M192 32c-35.3 0-64 28.7-64 64l0 64 192 0c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64l0-64c0-70.7 57.3-128 128-128 63.5 0 116.1 46.1 126.2 106.7 2.9 17.4-8.8 33.9-26.3 36.9s-33.9-8.8-36.9-26.3C250 55.1 223.7 32 192 32zm40 328c13.3 0 24-10.7 24-24s-10.7-24-24-24l-80 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l80 0z"
        fill="currentColor"
      />
    </svg>
  );
}

const Learn = lazy(() => import('./components/Learn').then(({ Learn }) => ({ default: Learn })));
const Design = lazy(() => import('./components/Design').then(({ Design }) => ({ default: Design })));
const Simulate = lazy(() => import('./components/Simulate').then(({ Simulate }) => ({ default: Simulate })));
const Study = lazy(() => import('./components/Study').then(({ Study }) => ({ default: Study })));
const GlossaryPage = lazy(() =>
  import('./components/GlossaryPage').then(({ GlossaryPage }) => ({ default: GlossaryPage }))
);
const Assessment = lazy(() => import('./components/Assessment').then(({ Assessment }) => ({ default: Assessment })));
const BreachCheck = lazy(() =>
  import('./components/BreachCheck').then(({ BreachCheck }) => ({ default: BreachCheck }))
);

const SECTION_ICONS: Record<Section, LucideIcon> = {
  overview: LayoutDashboard,
  guide: GraduationCap,
  tools: PencilRuler,
  labs: TestTube,
  simulate: FlaskConical,
  glossary: Library,
  assessment: ClipboardCheck
};

export default function App() {
  const language = useStore((s) => s.language);
  const scenario = useStore((s) => s.scenario);
  const sample = useStore((s) => s.sample);
  const setLanguage = useStore((s) => s.setLanguage);
  const setScenario = useStore((s) => s.setScenario);
  const setSample = useStore((s) => s.setSample);
  const clearAll = useStore((s) => s.clearAll);

  useEffect(() => {
    applyPreferences(language);
  }, [language]);
  const { page } = parsePath(location.pathname);
  const t = useCatalog(language);
  const pageTitle = page === 'tools' ? t.navigation.designTitle : t.pageTitle;
  useEffect(() => {
    // These pages set their own document title from the active lesson, scenario or module.
    if (page === 'labs' || page === 'simulate' || page === 'guide' || page === 'glossary' || page === 'assessment')
      return;
    document.title = page === 'hibp' ? 'Pwned Passwords · CrackLab' : pageTitle;
  }, [page, pageTitle]);
  const inputId = useId();
  const isHome = page === 'overview' || page === 'unknown';

  const sectionLabels: Record<Section, string> = {
    overview: t.navigation.overview,
    guide: t.navigation.guide,
    tools: t.navigation.tools,
    labs: t.navigation.labs,
    simulate: t.navigation.simulations,
    glossary: t.navigation.glossary,
    assessment: t.navigation.assessment
  };

  // Plain-language guide to the paths, shown on the home screen so a first-time
  // visitor grasps what the app does — and where to go — at a glance.
  const guide: [Section, string][] = [
    ['guide', t.howItWorks.study],
    ['tools', t.howItWorks.design],
    ['labs', t.howItWorks.learn],
    ['simulate', t.howItWorks.simulate],
    ['glossary', t.howItWorks.glossary],
    ['assessment', t.howItWorks.assessment]
  ];

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-ink-primary"
      >
        {t.navigation.skipToContent}
      </a>

      <AppHeader
        lang={language}
        onLangChange={setLanguage}
        brand={{ mark: <BrandMark />, title: t.appName, href: '/', ariaLabel: t.appName }}
        items={SECTIONS.map((id) => ({
          id,
          icon: SECTION_ICONS[id],
          label: sectionLabels[id],
          href: hrefFor(id),
          current: page === id
        }))}
        navLabel={t.navigation.label}
        collapse="md"
      />

      <main id="main" className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        {isHome ? (
          <>
            <h1 className="text-balance text-2xl font-bold text-ink-primary sm:text-3xl">{t.appName}</h1>
            <p className="mt-2 max-w-2xl text-pretty text-ink-secondary">{t.tagline}</p>
          </>
        ) : (
          <h1 className="text-balance text-2xl font-bold text-ink-primary sm:text-3xl">
            {page === 'hibp' ? 'Pwned Passwords' : sectionLabels[page as Section]}
          </h1>
        )}

        {page !== 'overview' && page !== 'unknown' ? (
          <Suspense
            fallback={
              <p role="status" className="mt-6 text-ink-secondary">
                {t.loadingPath}
              </p>
            }
          >
            {page === 'hibp' ? (
              <BreachCheck language={language} />
            ) : page === 'labs' ? (
              <Learn language={language} />
            ) : page === 'simulate' ? (
              <Simulate language={language} />
            ) : page === 'guide' ? (
              <Study language={language} />
            ) : page === 'glossary' ? (
              <GlossaryPage language={language} />
            ) : page === 'assessment' ? (
              <Assessment language={language} />
            ) : (
              <Design language={language} />
            )}
          </Suspense>
        ) : (
          <>
            <section aria-labelledby="how-it-works" className="mt-6">
              <h2 id="how-it-works" className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                {t.howItWorks.title}
              </h2>
              <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {guide.map(([id, body]) => (
                  <li key={id}>
                    <a
                      href={hrefFor(id)}
                      aria-current={page === id ? 'page' : undefined}
                      className="flex h-full flex-col rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent aria-[current=page]:border-accent"
                    >
                      <span className="font-semibold text-ink-primary">{sectionLabels[id]}</span>
                      <span className="mt-1 text-sm text-ink-secondary">{body}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <div
              role="note"
              className="mt-6 rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense"
            >
              {t.warning}
            </div>

            <div className="mt-6">
              <label htmlFor={inputId} className="block text-sm font-medium text-ink-secondary">
                {t.sampleLabel}
              </label>
              <input
                id={inputId}
                type="password"
                name="cracklab-sample"
                maxLength={MAX_SAMPLE_LENGTH}
                value={sample}
                onChange={(event) => setSample(event.target.value)}
                placeholder={t.samplePlaceholder}
                autoComplete="off"
                data-lpignore="true"
                data-1p-ignore=""
                data-bwignore=""
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
                className="ds-input mt-1 w-full font-mono"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink-muted">{t.examplesLabel}:</span>
                {t.examples.map((example) => (
                  <button
                    className="ds-btn ds-btn--sm"
                    key={example.id}
                    type="button"
                    onClick={() => setSample(example.value)}
                  >
                    {example.label}
                  </button>
                ))}
                {sample.length > 0 && (
                  <button className="ds-btn ds-btn-danger ds-btn--sm ml-auto" type="button" onClick={clearAll}>
                    {t.clearAll}
                  </button>
                )}
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-ink-secondary">{t.scenarioLabel}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCENARIOS.map((id: Scenario) => {
                  const active = id === scenario;
                  return (
                    <button
                      className="ds-btn ds-btn--sm"
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScenario(id)}
                      title={t.scenarios[id].desc}
                    >
                      {t.scenarios[id].name}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-ink-muted">{t.scenarios[scenario].desc}</p>
            </fieldset>

            <div aria-live="polite">
              {sample ? (
                <SampleResult key={sample} sample={sample} language={language} scenario={scenario} />
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-stroke px-4 py-3 text-sm text-ink-muted">
                  {t.emptyHint}
                </p>
              )}
            </div>

            <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-stroke bg-surface p-4">
                <h2 className="font-semibold text-ink-primary">{t.lessonTitle}</h2>
                <p className="mt-2 text-sm text-ink-secondary">{t.lessonBody}</p>
              </div>
              <div className="rounded-xl border border-defense/40 bg-defense-soft p-4">
                <h2 className="font-semibold text-defense">{t.adviceTitle}</h2>
                <p className="mt-2 text-sm text-ink-secondary">{t.adviceBody}</p>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-between gap-3 border-t border-stroke px-4 py-5 text-sm text-ink-muted">
        <span>{t.footer.environment}</span>
        <span>{t.footer.storage}</span>
      </footer>
    </div>
  );
}
