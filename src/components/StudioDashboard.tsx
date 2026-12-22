import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Lock,
  MonitorPlay,
  PencilRuler,
  Play,
  Pause,
  ShieldCheck,
  TestTube,
  type LucideIcon,
} from 'lucide-react';
import type { Language } from '../store';
import { scenarioIds } from '../sim/catalog';
import { studyModuleIds } from '../study/catalog';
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
    'Compare predictability, protections and authentication. Experiment with fictional data and discover which defenses raise attack costs.',
  ),
  start: bi('Inizia dal Manuale', 'Start with the Manual'),
  openPractice: bi('Apri la pratica', 'Open practice'),
  hint: bi(
    'Ambiente didattico · dati sintetici · attività locali',
    'Educational environment · synthetic data · local activities',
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
  tStudia: bi('Studia e consulta', 'Study and review'),
  tStudiaD: bi('Concetti, esempi e riferimenti nel Manuale.', 'Concepts, examples and references in the Manual.'),
  tStrumenti: bi('Usa gli strumenti', 'Use the tools'),
  tStrumentiD: bi('Misura il costo degli algoritmi e progetta una policy.', 'Measure algorithm cost and design a policy.'),
  tLab: bi('Sperimenta', 'Experiment'),
  tLabD: bi('Laboratori guidati e visualizzatori di eventi.', 'Guided labs and event viewers.'),
  tSim: bi('Mettiti alla prova', 'Put yourself to the test'),
  tSimD: bi('Casi realistici con una decisione da prendere.', 'Realistic cases with a decision to make.'),
} satisfies Record<string, BI>;

const FLOW: { icon: LucideIcon; name: BI; caption: BI }[] = [
  {
    icon: Lock,
    name: bi('Credenziale', 'Credential'),
    caption: bi(
      'Distingui una password prevedibile da una generata casualmente.',
      'Distinguish a predictable password from a randomly generated one.',
    ),
  },
  {
    icon: ShieldCheck,
    name: bi('Protezione', 'Protection'),
    caption: bi(
      'Confronta memorizzazione, limitazione dei tentativi e secondo fattore.',
      'Compare storage, rate limiting and a second factor.',
    ),
  },
  {
    icon: Check,
    name: bi('Difesa', 'Defense'),
    caption: bi(
      'Valuta le protezioni nel contesto invece di indovinare tempi esatti.',
      'Assess defenses in context instead of guessing exact times.',
    ),
  },
];

const TILES: { icon: LucideIcon; to: Section; title: keyof typeof T; desc: keyof typeof T }[] = [
  { icon: BookOpen, to: 'guide', title: 'tStudia', desc: 'tStudiaD' },
  { icon: PencilRuler, to: 'tools', title: 'tStrumenti', desc: 'tStrumentiD' },
  { icon: TestTube, to: 'labs', title: 'tLab', desc: 'tLabD' },
  { icon: MonitorPlay, to: 'simulate', title: 'tSim', desc: 'tSimD' },
];

const MISSIONS: { icon: LucideIcon; to: Section; title: BI; desc: BI }[] = [
  {
    icon: TestTube,
    to: 'labs',
    title: bi('Confronto algoritmi', 'Algorithm comparison'),
    desc: bi('Osserva le differenze tra hash e KDF.', 'Observe the differences between hashes and KDFs.'),
  },
  {
    icon: MonitorPlay,
    to: 'simulate',
    title: bi('Password spraying', 'Password spraying'),
    desc: bi('Riconosci tentativi distribuiti su più account.', 'Recognize attempts spread across accounts.'),
  },
  {
    icon: PencilRuler,
    to: 'tools',
    title: bi('Password policy builder', 'Password policy builder'),
    desc: bi('Esplora controlli e regole per le credenziali.', 'Explore credential controls and rules.'),
  },
];

const MODULES: BI[] = [
  bi('Password e prevedibilità', 'Passwords and predictability'),
  bi('Hash e KDF', 'Hashes and KDFs'),
  bi('MFA e controllo degli accessi', 'MFA and access control'),
];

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
            <div className="line" aria-hidden="true">
              <span style={{ width: `${((step + 1) * 100) / 3}%` }} />
            </div>
            <div className="flow-bottom">
              <button type="button" className="st-btn" onClick={play}>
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
        <div className="cardgrid">
          {TILES.map((tile, i) => {
            const Icon = tile.icon;
            return (
              <a
                key={tile.to}
                className="card no-underline"
                style={{ ['--i' as string]: i }}
                href={hrefFor(tile.to)}
              >
                <span className="tile-icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{tx(T[tile.title])}</h3>
                <p>{tx(T[tile.desc])}</p>
                <span className="arrow">
                  {tx(T.open)}
                  <ArrowRight aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>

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
                  <a className="st-btn no-underline" href={hrefFor(m.to)}>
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
              <div key={m.en} className="module-row">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{tx(m)}</strong>
                </div>
                <a className="st-btn no-underline" href={hrefFor('guide')}>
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
