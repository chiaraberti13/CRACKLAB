import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  LibraryBig,
  Lock,
  MonitorPlay,
  Play,
  Pause,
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
 * the design document): hero + interactive learning-flow panel, a stat row, a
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
  flowTitle: bi('Flusso di apprendimento', 'Learning flow'),
  localDemo: bi('Demo locale', 'Local demo'),
  play: bi('Riproduci', 'Play'),
  pause: bi('Pausa', 'Pause'),
  next: bi('Passo successivo', 'Next step'),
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

const FLOW: { icon: LucideIcon; name: BI; caption: BI }[] = [
  {
    icon: Lock,
    name: bi('Credenziale', 'Credential'),
    caption: bi(
      'Distingui una password prevedibile da una generata casualmente.',
      'Distinguish a predictable password from a randomly generated one.'
    )
  },
  {
    icon: ShieldCheck,
    name: bi('Protezione', 'Protection'),
    caption: bi(
      'Confronta memorizzazione, limitazione dei tentativi e secondo fattore.',
      'Compare storage, rate limiting and a second factor.'
    )
  },
  {
    icon: Check,
    name: bi('Difesa', 'Defense'),
    caption: bi(
      'Valuta le protezioni nel contesto invece di indovinare tempi esatti.',
      'Assess defenses in context instead of guessing exact times.'
    )
  }
];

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
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);

  const stop = () => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
    setPlaying(false);
  };
  useEffect(() => () => stop(), []);

  const play = () => {
    if (timer.current) {
      stop();
      return;
    }
    setStep(0);
    setPlaying(true);
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= 2) {
          stop();
          return s;
        }
        return s + 1;
      });
    }, 1300);
  };
  const advance = () => {
    stop();
    setStep((s) => (s + 1) % 3);
  };

  return (
    <div className="studio">
      <div className="fade">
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
          <div className="flow">
            <div className="flow-top">
              <span>{tx(T.flowTitle)}</span>
              <span className="status">
                <i className="dot" aria-hidden="true" />
                {tx(T.localDemo)}
              </span>
            </div>
            <div className="flow-lane">
              {FLOW.map((f, i) => {
                const Icon = f.icon;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`flow-node${step === i ? ' active' : ''}`}
                    aria-pressed={step === i}
                    onClick={() => {
                      stop();
                      setStep(i);
                    }}
                  >
                    <span className="flow-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span>{tx(f.name)}</span>
                  </button>
                );
              })}
            </div>
            <div className="flow-caption" aria-live="polite">
              {tx(FLOW[step].caption)}
            </div>
            <div
              className="line"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={step + 1}
              aria-label={language === 'it' ? 'Avanzamento del flusso' : 'Flow progress'}
            >
              <span style={{ width: `${((step + 1) * 100) / 3}%` }} />
            </div>
            <div className="flow-bottom">
              <button type="button" className="st-btn" aria-pressed={playing} onClick={play}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                {playing ? tx(T.pause) : tx(T.play)}
              </button>
              <button type="button" className="st-btn" onClick={advance}>
                {tx(T.next)}
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <div className="stats">
          <div className="stat">
            <strong>{labs.length}</strong>
            <span>{tx(T.statAlg)}</span>
          </div>
          <div className="stat">
            <strong>{scenarioIds.length}</strong>
            <span>{tx(T.statSim)}</span>
          </div>
          <div className="stat">
            <strong>{studyModuleIds.length}</strong>
            <span>{tx(T.statGuide)}</span>
          </div>
          <div className="stat">
            <strong>{glossaryIds.length}</strong>
            <span>{tx(T.statLocal)}</span>
          </div>
        </div>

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

        <section className="panel" aria-label={language === 'it' ? 'Il tuo percorso' : 'Your learning path'}>
          <div className="panelhead">
            <h2>{language === 'it' ? 'I tuoi progressi' : 'Your progress'}</h2>
          </div>
          <div className="eco-stats">
            <div className="eco-stat">
              <strong>
                {attempted}/{total}
              </strong>
              <span>{language === 'it' ? 'Verifiche svolte' : 'Assessment attempts'}</span>
            </div>
            <div className="eco-stat">
              <strong>
                {correct}/{total}
              </strong>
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
