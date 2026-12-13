import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { SampleResult } from './components/SampleResult';
import { SectionIcon } from './components/icons';
import { useCatalog } from './i18n';
import { SCENARIOS } from './model/types';
import type { Scenario } from './model/types';
import type { Language } from './store';
import { MAX_SAMPLE_LENGTH } from './strength/limits';
import { applyPreferences } from './preferences';
import { useStore } from './store';

// Language autonyms: a language's own name does not translate, so these stay
// constant across the interface language (and keep the accessible names stable).
const LANGUAGES: { code: Language; short: string; name: string }[] = [
  { code: 'it', short: 'IT', name: 'Italiano' },
  { code: 'en', short: 'EN', name: 'English' }
];

// A compact brand mark: the cracking hourglass (time and cost — the app's core
// metaphor) in the instrument-teal accent, with a single grain of defender sand,
// set on a console tile. Inline so it themes via the CSS color tokens.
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

  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  useEffect(() => {
    applyPreferences(language, theme);
  }, [language, theme]);
  const section = location.pathname.split('/')[1];
  const t = useCatalog(language);
  const pageTitle = section === 'progetta' ? t.navigation.designTitle : t.pageTitle;
  useEffect(() => {
    // Learn and Simulate set their own document title from the active lesson/scenario.
    if (section === 'capisci' || section === 'simula' || section === 'studia') return;
    document.title = section === 'hibp' ? 'Pwned Passwords · CrackLab' : pageTitle;
  }, [section, pageTitle]);
  const inputId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Theme + language controls as two segmented switches, reused inline on desktop
  // and inside the mobile menu. Each option is a real pressed-state button: the
  // language shows IT / EN (labelled with the full language name for assistive
  // tech), the theme shows a moon for dark and a sun for light.
  const controls = (
    <>
      <div className="seg" role="group" aria-label={t.navigation.languageLabel}>
        {LANGUAGES.map(({ code, short, name }) => (
          <button key={code} type="button" aria-pressed={language === code} onClick={() => setLanguage(code)}>
            {/* The visible "IT"/"EN" code stays in the accessible name (WCAG 2.5.3),
                with the full language name added for assistive tech. */}
            {short}
            <span className="sr-only"> {name}</span>
          </button>
        ))}
      </div>
      <div className="seg" role="group" aria-label={t.navigation.themeLabel}>
        <button
          type="button"
          aria-pressed={theme === 'dark'}
          aria-label={t.navigation.darkTheme}
          onClick={() => setTheme('dark')}
        >
          <Moon aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={theme === 'light'}
          aria-label={t.navigation.lightTheme}
          onClick={() => setTheme('light')}
        >
          <Sun aria-hidden="true" />
        </button>
      </div>
    </>
  );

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

  // The full product hero (big title + tagline) belongs on the home screen only.
  // On every other path the section carries its own visible heading, so repeating
  // the hero there only pushes the real content below the fold. The page still
  // keeps a single, screen-reader-only <h1> naming the section, so the heading
  // order stays correct for assistive technology.
  const subSections = ['hibp', 'capisci', 'progetta', 'simula', 'studia'];
  const isSubPage = subSections.includes(section);
  const sectionName =
    section === 'capisci'
      ? t.navigation.learn
      : section === 'progetta'
        ? t.navigation.design
        : section === 'simula'
          ? t.navigation.simulate
          : section === 'studia'
            ? t.navigation.study
            : section === 'hibp'
              ? 'Pwned Passwords'
              : t.appName;

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-ink-primary"
      >
        {t.navigation.skipToContent}
      </a>

      <header
        className="app-header"
        onKeyDown={(event) => {
          if (menuOpen && event.key === 'Escape' && menuButton.current?.getClientRects().length) {
            setMenuOpen(false);
            menuButton.current.focus();
          }
        }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="brand" aria-label={t.appName}>
            <BrandMark />
            <span className="text-lg">{t.appName}</span>
          </a>
          {/* Desktop: controls inline. Mobile: a hamburger toggles the menu below. */}
          <div className="hidden items-center gap-2 sm:flex">{controls}</div>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-stroke text-ink-secondary hover:border-stroke-strong sm:hidden"
            ref={menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.navigation.closeMenu : t.navigation.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
        <div id="mobile-menu" hidden={!menuOpen} className="border-t border-stroke px-4 py-3 sm:hidden">
          <nav aria-label={t.navigation.label} className="flex flex-col">
            {paths.map(([path, label]) => (
              <a
                className="path-link"
                key={path}
                aria-current={section === path ? 'page' : undefined}
                href={'/' + path + (path ? '/' : '')}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-stroke pt-3">{controls}</div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        {isSubPage ? (
          <h1 className="sr-only">
            {sectionName} · {t.appName}
          </h1>
        ) : (
          <>
            <h1 className="text-balance text-2xl font-bold text-ink-primary sm:text-3xl">{t.appName}</h1>
            <p className="mt-2 max-w-2xl text-pretty text-ink-secondary">{t.tagline}</p>
          </>
        )}

        <nav className="mb-5 mt-4 hidden flex-wrap gap-4 sm:flex" aria-label={t.navigation.label}>
          {paths.map(([path, label]) => (
            <a
              className="path-link"
              key={path}
              aria-current={section === path ? 'page' : undefined}
              href={'/' + path + (path ? '/' : '')}
            >
              {label}
            </a>
          ))}
        </nav>
        {isSubPage ? (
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
                      <span className="flex items-center gap-2.5 font-semibold text-ink-primary">
                        <SectionIcon section={path} className="h-5 w-5 shrink-0 text-accent" />
                        {name}
                      </span>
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
                className="mt-1 min-h-11 w-full rounded-lg border border-stroke-strong bg-surface px-3 py-2 font-mono text-ink-primary placeholder:text-ink-muted"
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

      <footer className="mt-8 border-t border-stroke">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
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
    </div>
  );
}
