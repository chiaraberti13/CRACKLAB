import {
  FlaskConical,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  LibraryBig,
  MonitorPlay,
  Play,
  ShieldCheck,
  TestTube,
  type LucideIcon
} from 'lucide-react';
import type { Language } from '../store';
import { scenarioIds } from '../sim/catalog';
import { studyModuleIds, studyModules } from '../study/catalog';
import { labs } from '../labs/catalog';
import { glossaryIds } from '../study/glossary';
import { hrefFor, type Section } from '../navigation';

/**
 * CrackLab home rebuilt to the ecosystem "impostazione" (shared composition from
 * the design document): hero + practice-preview panel, a stat row, a
 * "choose an activity" tile grid, and a split of recommended activities and the
 * learning path. Built only on the shared Studio tokens (via the scoped
 * .studio stylesheet), so the four products read as one. Content is CrackLab's.
 */

interface Props {
  language: Language;
  attempted: number;
  correct: number;
  total: number;
}

const bi = (it: string, en: string) => ({ it, en });
type BI = { it: string; en: string };

const T = {
  eyebrow: bi('Identità e credenziali', 'Identity & credentials'),
  title: bi('Comprendi la sicurezza delle credenziali', 'Understand credential security'),
  desc: bi(
    'Confronta prevedibilità, protezioni e autenticazione. Sperimenta con dati inventati e scopri quali difese aumentano il costo degli attacchi.',
    'Compare predictability, protections and authentication. Experiment with fictional data and discover which defenses raise attack costs.'
  ),
  start: bi('Inizia dal Manuale', 'Start with the Manual'),
  openPractice: bi('Apri la pratica', 'Open practice'),
  hint: bi(
    'Ambiente didattico · dati sintetici · attività locali',
    'Educational environment · synthetic data · local activities'
  ),
  previewTitle: bi('Anteprima pratica', 'Practice preview'),
  previewTag: bi('Scenario sintetico', 'Synthetic scenario'),
  previewScenario: bi('Scenario', 'Scenario'),
  previewCategory: bi('Categoria', 'Category'),
  previewLevel: bi('Livello', 'Level'),
  previewCap: bi(
    'Confronta configurazioni sicure e insicure e verifica il tuo ragionamento.',
    'Compare secure and insecure configurations and check your reasoning.'
  ),
  previewCta: bi('Prova lo scenario', 'Try the scenario'),
  choose: bi('Scegli cosa fare', 'Choose an activity'),
  chooseSub: bi('Teoria → esperienza → verifica', 'Theory → experience → assessment'),
  open: bi('Apri', 'Open'),
  recommended: bi('Attività consigliata', 'Recommended activity'),
  example: bi('Esempio', 'Sample'),
  pathTitle: bi('Il tuo percorso', 'Your learning path'),
  progressNote: bi('esercizi corretti', 'exercises correct'),
  statAlg: bi('Laboratori', 'Labs'),
  statSim: bi('Simulazioni guidate', 'Guided simulations'),
  statGuide: bi('Moduli del manuale', 'Manual modules'),
  statLocal: bi('Termini del glossario', 'Glossary terms'),
  tStudia: bi('Manuale', 'Manual'),
  tStudiaD: bi('Concetti, esempi e riferimenti nel Manuale.', 'Concepts, examples and references in the Manual.'),
  tGlossary: bi('Glossario', 'Glossary'),
  tGlossaryD: bi('Consulta i termini di autenticazione e sicurezza.', 'Look up authentication and security terms.'),
  tLab: bi('Pratica', 'Practice'),
  tLabD: bi('Laboratori guidati e visualizzatori di eventi.', 'Guided labs and event viewers.'),
  tSim: bi('Verifica', 'Assessment'),
  tSimD: bi(
    'Verifica la comprensione con esercizi e spiegazioni.',
    'Assess understanding with exercises and explanations.'
  )
} satisfies Record<string, BI>;

const TILES: { icon: LucideIcon; to: Section; title: keyof typeof T; desc: keyof typeof T }[] = [
  { icon: BookOpen, to: 'guide', title: 'tStudia', desc: 'tStudiaD' },
  { icon: TestTube, to: 'practice', title: 'tLab', desc: 'tLabD' },
  { icon: LibraryBig, to: 'glossary', title: 'tGlossary', desc: 'tGlossaryD' },
  { icon: ClipboardCheck, to: 'assessment', title: 'tSim', desc: 'tSimD' }
];

const MISSIONS: { icon: LucideIcon; to: Section; item?: string; title: BI; desc: BI }[] = [
  {
    icon: TestTube,
    to: 'labs',
    item: 'same-password',
    title: bi('Due account, stesso hash?', 'Two accounts, same hash?'),
    desc: bi('Osserva l’effetto del salt sui verificatori.', 'Observe how salt affects verifiers.')
  },
  {
    icon: MonitorPlay,
    to: 'labs',
    item: 'blocco-account',
    title: bi('Password spraying', 'Password spraying'),
    desc: bi(
      'Confronta soglie di blocco e tentativi distribuiti.',
      'Compare lockout thresholds and distributed attempts.'
    )
  },
  {
    icon: ShieldCheck,
    to: 'tools',
    title: bi('Password policy builder', 'Password policy builder'),
    desc: bi('Esplora controlli e regole per le credenziali.', 'Explore credential controls and rules.')
  }
];

const MODULES = ['storage-and-salt', 'online-attacks', 'iam-detection'] as const;

export function StudioDashboard({ language, attempted, correct, total }: Props) {
  const tx = (b: BI) => (language === 'it' ? b.it : b.en);
  const rec = labs[0];
  const recTitle = rec[language].title;
  const CAT: Record<string, BI> = {
    credentials: bi('Credenziali', 'Credentials'),
    authentication: bi('Autenticazione', 'Authentication'),
    authorization: bi('Autorizzazione', 'Authorization'),
    investigation: bi('Indagine', 'Investigation')
  };
  const LVL: Record<string, BI> = {
    base: bi('Base', 'Base'),
    intermediate: bi('Intermedio', 'Intermediate'),
    advanced: bi('Avanzato', 'Advanced')
  };

  return (
    <div className="studio">
      <div className="fade eco-dashboard-stack">
        <section className="hero">
          <div>
            <div className="eyebrow">{tx(T.eyebrow)}</div>
            <h1>{tx(T.title)}</h1>
            <p>{tx(T.desc)}</p>
            <div className="actions">
              <a className="st-btn primary no-underline" href={hrefFor('guide')}>
                <Play aria-hidden="true" />
                {tx(T.start)}
              </a>
              <a className="st-btn no-underline" href={hrefFor('practice')}>
                {tx(T.openPractice)}
              </a>
            </div>
            <div className="hint">{tx(T.hint)}</div>
          </div>
          <div className="flow prac-preview">
            <div className="flow-top">
              <span>{tx(T.previewTitle)}</span>
              <span className="status">{tx(T.previewTag)}</span>
            </div>
            <div className="prac-tiles">
              <div className="prac-tile active">
                <span>{tx(T.previewScenario)}</span>
                <strong>{recTitle}</strong>
              </div>
              <div className="prac-tile">
                <span>{tx(T.previewCategory)}</span>
                <strong>{tx(CAT[rec.category])}</strong>
              </div>
              <div className="prac-tile">
                <span>{tx(T.previewLevel)}</span>
                <strong>{tx(LVL[rec.level])}</strong>
              </div>
            </div>
            <p className="prac-cap">{tx(T.previewCap)}</p>
            <a className="st-btn primary no-underline" href={hrefFor('labs', rec.slug)}>
              {tx(T.previewCta)}
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="eco-stats">
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{labs.length}</strong>
              <FlaskConical className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statAlg)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{scenarioIds.length}</strong>
              <MonitorPlay className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statSim)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{studyModuleIds.length}</strong>
              <BookOpen className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statGuide)}</span>
          </div>
          <div className="eco-stat">
            <div className="eco-stat-top">
              <strong>{glossaryIds.length}</strong>
              <LibraryBig className="eco-stat-icon" aria-hidden="true" />
            </div>
            <span>{tx(T.statLocal)}</span>
          </div>
        </div>

        <section className="eco-dashboard-section">
          <div className="sectionhead">
            <h2>{tx(T.choose)}</h2>
            <span>{tx(T.chooseSub)}</span>
          </div>
          <div className="eco-dashboard-grid">
            {TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <a key={tile.to} className="eco-card eco-dashboard-card no-underline" href={hrefFor(tile.to)}>
                  <span className="eco-tile" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3>{tx(T[tile.title])}</h3>
                  <p>{tx(T[tile.desc])}</p>
                  <span className="eco-actions">
                    {tx(T.open)}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section
          className="eco-controls eco-progress-panel"
          aria-label={language === 'it' ? 'Il tuo percorso' : 'Your learning path'}
        >
          <div>
            <h2 className="eco-subhead">{language === 'it' ? 'I tuoi progressi' : 'Your progress'}</h2>
          </div>
          <div className="eco-stats">
            <div className="eco-stat">
              <div className="eco-stat-top">
                <strong>
                  {attempted}/{total}
                </strong>
                <ClipboardCheck className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{language === 'it' ? 'Verifiche svolte' : 'Assessment attempts'}</span>
            </div>
            <div className="eco-stat">
              <div className="eco-stat-top">
                <strong>
                  {correct}/{total}
                </strong>
                <ShieldCheck className="eco-stat-icon" aria-hidden="true" />
              </div>
              <span>{language === 'it' ? 'Risposte corrette' : 'Correct answers'}</span>
            </div>
          </div>
          <div className="mission-row">
            <span className="tile-icon">
              <TestTube aria-hidden="true" />
            </span>
            <div>
              <h3>{tx(MISSIONS[0].title)}</h3>
              <p>{tx(T.recommended)}</p>
            </div>
            <a className="st-btn primary no-underline" href={hrefFor(MISSIONS[0].to, MISSIONS[0].item)}>
              {tx(T.open)} <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="split">
          <section className="panel">
            <div className="panelhead">
              <h2>{tx(T.recommended)}</h2>
              <span className="tag">{tx(T.example)}</span>
            </div>
            {MISSIONS.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.title.en} className="mission-row">
                  <span className="tile-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <div>
                    <h3>{tx(m.title)}</h3>
                    <p>{tx(m.desc)}</p>
                  </div>
                  <a className="st-btn no-underline" href={hrefFor(m.to, m.item)}>
                    {tx(T.open)}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </div>
              );
            })}
          </section>
          <section className="panel">
            <div className="panelhead">
              <h2>{tx(T.pathTitle)}</h2>
              {attempted > 0 && (
                <span className="tag">
                  {correct}/{total} {tx(T.progressNote)}
                </span>
              )}
            </div>
            {MODULES.map((m, i) => (
              <div key={m} className="module-row">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{studyModules[language][m].title}</strong>
                </div>
                <a className="st-btn no-underline" href={hrefFor('guide', m)}>
                  {tx(T.open)}
                </a>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
