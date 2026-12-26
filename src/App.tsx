import { lazy, Suspense, useEffect, useId, useState } from 'react';
import Onboarding from './components/Onboarding';
import {
  BookOpen,
  ChevronLeft,
  ClipboardCheck,
  FlaskConical,
  HelpCircle,
  LayoutGrid,
  Library,
  MonitorPlay,
  PencilRuler,
  TestTube,
  type LucideIcon
} from 'lucide-react';
import { AppHeader } from './ds';
import { ScrollDock } from './components/ScrollDock';
import { SampleResult } from './components/SampleResult';
import { StudioDashboard } from './components/StudioDashboard';
import { PracticeHub } from './components/PracticeHub';
import { useCatalog } from './i18n';
import { SCENARIOS } from './model/types';
import type { Scenario } from './model/types';
import { MAX_SAMPLE_LENGTH } from './strength/limits';
import { applyPreferences } from './preferences';
import { useStore } from './store';
import { hrefFor, parsePath, type Section } from './navigation';
import { exerciseIds } from './assessment/ids';

// Brand mark: the cracking hourglass (time and cost — the app's core metaphor),
// white on the shared primary tile (.ds-brand-mark), with one grain of defender sand.
// Font Awesome Free, CC BY 4.0 — https://fontawesome.com/
function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M10 14V9a6 6 0 0 1 12 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="5" y="13" width="22" height="16" rx="4" fill="currentColor" />
      <path
        d="m18 16-5 5h4l-3 5"
        fill="none"
        stroke="var(--ds-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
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

// The five canonical menu items share their icons across the ecosystem apps:
// Panoramica → LayoutGrid, Guida → BookOpen, Pratica → FlaskConical,
// Glossario → Library, Verifica → ClipboardCheck. The three practice areas keep
// their own marks for the catalogue cards and breadcrumb.
const SECTION_ICONS: Record<Section, LucideIcon> = {
  overview: LayoutGrid,
  guide: BookOpen,
  practice: FlaskConical,
  tools: PencilRuler,
  labs: TestTube,
  simulate: MonitorPlay,
  glossary: Library,
  assessment: ClipboardCheck
};

export default function App() {
  const language = useStore((s) => s.language);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem('cracklab-onboarded');
    } catch {
      return false;
    }
  });
  const dismissOnboarding = () => {
    try {
      localStorage.setItem('cracklab-onboarded', '1');
    } catch {
      /* ignore */
    }
    setShowOnboarding(false);
  };
  const scenario = useStore((s) => s.scenario);
  const sample = useStore((s) => s.sample);
  const setLanguage = useStore((s) => s.setLanguage);
  const setScenario = useStore((s) => s.setScenario);
  const setSample = useStore((s) => s.setSample);
  const clearAll = useStore((s) => s.clearAll);
  const assessment = useStore((s) => s.assessment);
  // Progress snapshot, read from the saved (browser-only) assessment entries.
  const totalExercises = exerciseIds.length;
  const attemptedExercises = exerciseIds.filter((id) => assessment[id] !== undefined).length;
  const correctExercises = exerciseIds.filter((id) => assessment[id]?.correct).length;

  useEffect(() => {
    applyPreferences(language);
  }, [language]);
  const { page, item } = parsePath(location.pathname);
  const t = useCatalog(language);
  const pageTitle = page === 'tools' ? t.navigation.designTitle : t.pageTitle;
  useEffect(() => {
    // These pages set their own document title from the active lesson, scenario or module.
    if (page === 'labs' || page === 'simulate' || page === 'guide' || page === 'glossary' || page === 'assessment')
      return;
    document.title =
      page === 'hibp'
        ? 'Pwned Passwords · CrackLab'
        : page === 'practice'
          ? `${t.navigation.practice} · CrackLab`
          : pageTitle;
  }, [page, pageTitle, t.navigation.practice]);
  const inputId = useId();
  const isHome = page === 'overview' || page === 'unknown';
  // The hands-on areas gathered under Pratica: each keeps its own path and page,
  // and each carries a breadcrumb back to the hub.
  const PRACTICE_AREAS: Section[] = ['tools', 'labs', 'simulate'];
  const isPracticeArea = PRACTICE_AREAS.includes(page as Section);

  const sectionLabels: Record<Section, string> = {
    overview: t.navigation.overview,
    guide: t.navigation.guide,
    practice: t.navigation.practice,
    tools: t.navigation.tools,
    labs: t.navigation.labs,
    simulate: t.navigation.simulations,
    glossary: t.navigation.glossary,
    assessment: t.navigation.assessment
  };

  // The header shows the five canonical sections shared across the ecosystem,
  // in the same order and with the same icons everywhere: Panoramica · Manuale ·
  // Laboratori · Verifica · Glossario. Laboratori is a hub for the hands-on areas,
  // so it reads as current while the visitor is inside tools, labs or simulations.
  const navSections: Section[] = ['overview', 'guide', 'practice', 'assessment', 'glossary'];

  // The full product hero (big title + tagline) belongs on the home screen only.
  // On every other path the section carries its own visible heading, so repeating
  // the hero there only pushes the real content below the fold. The page still
  // keeps a single, screen-reader-only <h1> naming the section, so the heading
  // order stays correct for assistive technology.
  const isSubPage = !isHome;
  const sectionName = page === 'hibp' ? 'Pwned Passwords' : isSubPage ? sectionLabels[page as Section] : t.appName;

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
        items={navSections.map((id) => ({
          id,
          icon: SECTION_ICONS[id],
          label: sectionLabels[id],
          href: hrefFor(id),
          // Pratica stays highlighted while the visitor is inside one of its areas.
          current: page === id || (id === 'practice' && isPracticeArea)
        }))}
        navLabel={t.navigation.label}
        collapse="md"
        actions={
          <button
            type="button"
            className="ds-btn"
            onClick={() => setShowOnboarding(true)}
            aria-label={language === 'it' ? 'Aiuto' : 'Help'}
            title={language === 'it' ? 'Aiuto' : 'Help'}
          >
            <HelpCircle size={16} aria-hidden="true" />
            <span className="ds-btn-label">{language === 'it' ? 'Aiuto' : 'Help'}</span>
          </button>
        }
      />

      <main id="main" className="ds-page">
        {/* Guide, glossary and assessment render their own visible <h1>; the other
            sub-pages get a screen-reader-only one so every view still has an h1. */}
        {isSubPage ? (
          page === 'practice' ? (
            <header className="ds-page-head">
              <p className="ds-eyebrow">{t.appName}</p>
              <h1 className="ds-h1">{sectionName}</h1>
              <p className="ds-lead">{t.practice.lead}</p>
            </header>
          ) : (['guide', 'glossary', 'assessment'] as string[]).includes(page) ? null : (
            <h1 className="sr-only">{sectionName}</h1>
          )
        ) : null}

        {isSubPage ? (
          <>
            {isPracticeArea && (
              <nav aria-label={t.practice.crumb} className="mt-4 flex flex-wrap items-center gap-1 text-sm">
                <a
                  href={hrefFor('practice')}
                  className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-ink-secondary no-underline hover:text-accent"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  {t.practice.back}
                </a>
                <span aria-hidden="true" className="text-ink-muted">
                  /
                </span>
                {item ? (
                  <a
                    href={hrefFor(page as Section)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-ink-secondary no-underline hover:text-accent"
                  >
                    {sectionLabels[page as Section]}
                  </a>
                ) : (
                  <span className="px-1 text-ink-primary" aria-current="page">
                    {sectionLabels[page as Section]}
                  </span>
                )}
              </nav>
            )}
            <Suspense
              fallback={
                <p role="status" className="mt-6 text-ink-secondary">
                  {t.loadingPath}
                </p>
              }
            >
              {page === 'hibp' ? (
                <BreachCheck language={language} />
              ) : page === 'practice' ? (
                <PracticeHub language={language} />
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
          </>
        ) : (
          <>
            <StudioDashboard
              language={language}
              attempted={attemptedExercises}
              correct={correctExercises}
              total={totalExercises}
            />

            <div className="ds-section-head mt-8">
              <h2 className="ds-h2">{t.tryTitle}</h2>
            </div>
            <div
              role="note"
              className="rounded-lg border border-defense/40 bg-defense-soft px-4 py-3 text-sm text-defense"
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
                className="mt-1 min-h-11 w-full rounded-lg border border-stroke-strong bg-surface px-3 py-2 font-mono text-ink-primary placeholder:text-ink-muted"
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

      <footer className="eco-footer">
        <p className="eco-footer-note">
          {language === 'it'
            ? 'Strumento didattico · Dati sintetici · Nessuna azione reale o di rete · I progressi restano in questo browser · Non è una certificazione.'
            : 'Educational tool · Synthetic data · No real or network actions · Progress stays in this browser · Not a certification.'}
        </p>
        <div className="eco-footer-meta">
          <span>
            {language === 'it' ? 'Costruito da Chiara Berti © 2026' : 'Built by Chiara Berti © 2026'} ·{' '}
            <a href="https://github.com/chiaraberti13/CRACKLAB" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </span>
          <span>
            <a
              href="https://github.com/chiaraberti13/CRACKLAB/blob/main/docs/PRIVACY.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>{' '}
            · {language === 'it' ? 'Progressi salvati nel browser' : 'Progress stays in this browser'}
          </span>
        </div>
      </footer>
      <ScrollDock lang={language} />
      {showOnboarding && <Onboarding language={language} onDone={dismissOnboarding} />}
    </div>
  );
}
