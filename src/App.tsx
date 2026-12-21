import { lazy, Suspense, useEffect, useId } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ClipboardCheck,
  Compass,
  FlaskConical,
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
    <svg className="brand-mark" viewBox="0 0 32 32" role="img" aria-hidden="true" focusable="false">
      <rect
        x="1.25"
        y="1.25"
        width="29.5"
        height="29.5"
        rx="8"
        fill="var(--color-surface-subtle)"
        stroke="var(--color-stroke-strong)"
        strokeWidth="1.5"
      />
      <rect x="9.5" y="7.7" width="13" height="2.1" rx="1.05" fill="var(--color-accent)" />
      <rect x="9.5" y="22.2" width="13" height="2.1" rx="1.05" fill="var(--color-accent)" />
      <path d="M11.4 10 L20.6 10 L16 16 Z" fill="var(--color-accent)" fillOpacity="0.35" />
      <path d="M16 16 L20.6 22 L11.4 22 Z" fill="var(--color-accent)" />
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

  // Plain-language guide to the paths, shown on the home screen so a first-time
  // visitor grasps what the app does — and where to go — at a glance. Same order
  // as the menu (minus the home itself).
  const guide: [Section, string][] = [
    ['guide', t.howItWorks.study],
    ['practice', t.howItWorks.practice],
    ['assessment', t.howItWorks.assessment],
    ['glossary', t.howItWorks.glossary]
  ];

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
      />

      <main id="main" className="ds-page">
        {isSubPage ? (
          page === 'practice' ? (
            <header className="ds-page-head">
              <p className="ds-eyebrow">{t.appName}</p>
              <h1 className="ds-h1">{sectionName}</h1>
              <p className="ds-lead">{t.practice.lead}</p>
            </header>
          ) : (
            <h1 className="sr-only">{sectionName}</h1>
          )
        ) : (
          <section className="ds-hero" aria-labelledby="cl-hero-title">
            <p className="ds-eyebrow">{sectionLabels.overview}</p>
            <h1 id="cl-hero-title" className="ds-hero-title">
              {t.appName}
            </h1>
            <p className="ds-hero-lead">{t.tagline}</p>
            <div className="ds-hero-actions">
              <a className="ds-btn ds-btn-primary no-underline" href={hrefFor('guide')}>
                {t.hero.primary}
              </a>
              <a className="ds-btn no-underline" href={hrefFor('practice')}>
                {t.hero.secondary}
              </a>
            </div>
          </section>
        )}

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
            {/* Where to start: the recommended three-step path, aligned with the
                sibling apps' home. A strong "continue" CTA plus three numbered
                step cards that each open the relevant section. */}
            <section
              aria-labelledby="cl-start-title"
              className="rounded-xl border border-accent/40 bg-accent-soft p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl space-y-2">
                  <p className="ds-eyebrow">{t.start.eyebrow}</p>
                  <h2 id="cl-start-title" className="ds-h2">
                    {t.start.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-secondary">{t.start.lead}</p>
                </div>
                <a className="ds-btn ds-btn-primary no-underline shrink-0" href={hrefFor('guide')}>
                  {t.start.cta}
                </a>
              </div>
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    { n: 1, name: t.start.step1Name, body: t.start.step1Body, cta: t.start.step1Cta, to: 'guide' as Section },
                    { n: 2, name: t.start.step2Name, body: t.start.step2Body, cta: t.start.step2Cta, to: 'practice' as Section },
                    { n: 3, name: t.start.step3Name, body: t.start.step3Body, cta: t.start.step3Cta, to: 'assessment' as Section }
                  ]
                ).map((step) => (
                  <li key={step.n} className="rounded-lg border border-stroke bg-surface p-4">
                    <p className="text-sm font-semibold text-accent">
                      {t.start.stepWord} {step.n} · {step.name}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{step.body}</p>
                    <a
                      href={hrefFor(step.to)}
                      className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent no-underline hover:underline"
                    >
                      {step.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t.start.note}</p>
            </section>

            {/* Progress snapshot: appears once at least one exercise was tried, so
                a first visit is not greeted by zeroes. Mirrors the sibling apps. */}
            {attemptedExercises > 0 && (
              <section aria-labelledby="cl-progress-title" className="mt-6">
                <div className="ds-section-head">
                  <h2 id="cl-progress-title" className="ds-h2 flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    {t.progress.title}
                  </h2>
                </div>
                <p className="text-sm text-ink-secondary">{t.progress.lead}</p>
                <div className="mt-3 flex flex-wrap items-stretch gap-3">
                  <div className="min-w-[8rem] flex-1 rounded-xl border border-stroke bg-surface p-4">
                    <strong className="block text-2xl font-bold tabular-nums text-ink-primary">
                      {attemptedExercises}/{totalExercises}
                    </strong>
                    <span className="text-sm text-ink-secondary">{t.progress.attemptedLabel}</span>
                  </div>
                  <div className="min-w-[8rem] flex-1 rounded-xl border border-stroke bg-surface p-4">
                    <strong className="block text-2xl font-bold tabular-nums text-ink-primary">
                      {correctExercises}/{totalExercises}
                    </strong>
                    <span className="text-sm text-ink-secondary">{t.progress.correctLabel}</span>
                  </div>
                  <a
                    href={hrefFor('assessment')}
                    className="ds-btn ds-btn-primary no-underline flex-1 min-w-[10rem] justify-center self-center"
                  >
                    {t.progress.cta}
                  </a>
                </div>
              </section>
            )}

            <section aria-labelledby="how-it-works">
              <div className="ds-section-head">
                <h2 id="how-it-works" className="ds-h2 flex items-center gap-2">
                  <Compass className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  {t.howItWorks.title}
                </h2>
              </div>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {guide.map(([id, body]) => {
                  const Icon = SECTION_ICONS[id];
                  return (
                    <li key={id}>
                      <a
                        href={hrefFor(id)}
                        aria-current={page === id ? 'page' : undefined}
                        className="flex h-full flex-col rounded-xl border border-stroke bg-surface p-4 no-underline hover:border-accent aria-[current=page]:border-accent"
                      >
                        <span className="flex items-center gap-2.5 font-semibold text-ink-primary">
                          <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                          {sectionLabels[id]}
                        </span>
                        <span className="mt-1 text-sm text-ink-secondary">{body}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>

            <div className="ds-section-head">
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

      <footer className="cl-frame mt-8">
        {/* The hairline sits on the content column, not the full viewport. */}
        <div className="flex flex-col gap-3 border-t border-stroke py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-pretty">{t.footer.summary}</p>
          <nav aria-label={t.appName} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="https://github.com/chiaraberti13/CRACKLAB"
              className="text-ink-secondary underline-offset-2 hover:text-accent hover:underline"
            >
              {t.footer.source}
            </a>
            <a
              href="https://github.com/chiaraberti13/CRACKLAB/blob/main/LICENSE"
              className="text-ink-secondary underline-offset-2 hover:text-accent hover:underline"
            >
              {t.footer.license}
            </a>
            <span aria-hidden="true">·</span>
            <span>{language === 'it' ? 'IT' : 'EN'}</span>
          </nav>
        </div>
      </footer>
      <ScrollDock lang={language} />
    </div>
  );
}
