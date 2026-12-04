import { lazy, Suspense, useEffect, useId } from 'react';
import { AppHeader } from './ds';
import { SampleResult } from './components/SampleResult';
import { useCatalog } from './i18n';
import { SCENARIOS } from './model/types';
import type { Scenario } from './model/types';
import { MAX_SAMPLE_LENGTH } from './strength/limits';
import { applyPreferences } from './preferences';
import { useStore } from './store';

// Brand mark: the cracking hourglass (time and cost — the app's core metaphor),
// white on the shared primary tile (.ds-brand-mark), with one grain of defender sand.
function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" focusable="false" aria-hidden="true">
      <path
        d="M10 6 L22 6 L16 16 L22 26 L10 26 L16 16 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M12.6 24.2 L19.4 24.2 L16 18.8 Z" fill="currentColor" />
      <circle cx="16" cy="11.2" r="1.3" fill="currentColor" />
    </svg>
  );
}

const Learn = lazy(() => import('./components/Learn').then(({ Learn }) => ({ default: Learn })));
const Design = lazy(() => import('./components/Design').then(({ Design }) => ({ default: Design })));
const Simulate = lazy(() => import('./components/Simulate').then(({ Simulate }) => ({ default: Simulate })));
const Study = lazy(() => import('./components/Study').then(({ Study }) => ({ default: Study })));
const BreachCheck = lazy(() =>
  import('./components/BreachCheck').then(({ BreachCheck }) => ({ default: BreachCheck }))
);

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
  const section = location.pathname.split('/')[1];
  const t = useCatalog(language);
  const pageTitle = section === 'progetta' ? t.navigation.designTitle : t.pageTitle;
  useEffect(() => {
    // Learn and Simulate set their own document title from the active lesson/scenario.
    if (section === 'capisci' || section === 'simula' || section === 'studia') return;
    document.title = section === 'hibp' ? 'Pwned Passwords · CrackLab' : pageTitle;
  }, [section, pageTitle]);
  const inputId = useId();

  const paths: [string, string][] = [
    ['', t.navigation.try],
    ['capisci', t.navigation.learn],
    ['progetta', t.navigation.design],
    ['simula', t.navigation.simulate],
    ['studia', t.navigation.study]
  ];

  // Plain-language guide to the paths, shown on the home screen so a first-time
  // visitor grasps what the app does — and where to go — at a glance.
  const guide: [string, string, string][] = [
    ['', t.navigation.try, t.howItWorks.try],
    ['capisci', t.navigation.learn, t.howItWorks.learn],
    ['progetta', t.navigation.design, t.howItWorks.design],
    ['simula', t.navigation.simulate, t.howItWorks.simulate],
    ['studia', t.navigation.study, t.howItWorks.study]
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
        items={paths.map(([path, label]) => ({
          id: path || 'try',
          label,
          href: '/' + path + (path ? '/' : ''),
          current: section === path
        }))}
        navLabel={t.navigation.label}
        collapse="md"
      />

      <main id="main" className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        <h1 className="text-balance text-2xl font-bold text-ink-primary sm:text-3xl">{t.appName}</h1>
        <p className="mt-2 max-w-2xl text-pretty text-ink-secondary">{t.tagline}</p>

        {section === 'hibp' ||
        section === 'capisci' ||
        section === 'progetta' ||
        section === 'simula' ||
        section === 'studia' ? (
          <Suspense
            fallback={
              <p role="status" className="mt-6 text-ink-secondary">
                {t.loadingPath}
              </p>
            }
          >
            {section === 'hibp' ? (
              <BreachCheck language={language} />
            ) : section === 'capisci' ? (
              <Learn language={language} />
            ) : section === 'simula' ? (
              <Simulate language={language} />
            ) : section === 'studia' ? (
              <Study language={language} />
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
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {guide.map(([path, name, body]) => (
                  <li key={path}>
                    <a
                      href={'/' + path + (path ? '/' : '')}
                      aria-current={section === path ? 'page' : undefined}
                      className="flex h-full flex-col rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent aria-[current=page]:border-accent"
                    >
                      <span className="font-semibold text-ink-primary">{name}</span>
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
                    key={example.id}
                    type="button"
                    onClick={() => setSample(example.value)}
                    className="inline-flex min-h-10 items-center rounded-full border border-stroke px-4 py-1.5 text-sm text-ink-secondary hover:border-stroke-strong"
                  >
                    {example.label}
                  </button>
                ))}
                {sample.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="ml-auto inline-flex min-h-10 items-center rounded-full border border-stroke px-4 py-1.5 text-sm text-attack hover:border-attack"
                  >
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
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScenario(id)}
                      title={t.scenarios[id].desc}
                      className={`inline-flex min-h-11 items-center rounded-lg border px-3.5 py-1.5 text-sm ${
                        active
                          ? 'border-accent bg-accent-soft text-ink-primary'
                          : 'border-stroke text-ink-secondary hover:border-stroke-strong'
                      }`}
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

            <section className="mt-8 grid gap-4 sm:grid-cols-2">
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
    </div>
  );
}
