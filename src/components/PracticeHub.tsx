import { useState } from 'react';
import {
  Layers,
  GraduationCap,
  FlaskConical,
  ArrowRight,
  MonitorPlay,
  PencilRuler,
  TestTube,
  Wrench,
  Copy,
  Shuffle,
  Lock,
  Smartphone,
  BellRing,
  UserX,
  KeyRound,
  LogIn,
  Share2,
  Crown,
  Settings2,
  Route,
  ScrollText,
  Activity,
  NotebookPen,
  DatabaseZap,
  Users,
  Timer,
  Search,
  ListChecks,
  FileSearch,
  UserSearch,
  type LucideIcon
} from 'lucide-react';
import { useCatalog } from '../i18n';
import { hrefFor } from '../navigation';
import { labs } from '../labs/catalog';
import { lessonIds, lessons } from '../lessons/catalog';
import { scenarioIds, scenarios, scenarioMeta, difficulties, simulateUi } from '../sim/catalog';
import type { Language } from '../store';

/** Icona legata all'argomento di ogni scheda; il tipo di attività resta il ripiego. */
const CARD_ICON: Readonly<Record<string, LucideIcon>> = {
  tools: Wrench,
  'same-password': Copy,
  salt: Shuffle,
  lockout: Lock,
  mfa: Smartphone,
  'vault-password': KeyRound,
  'portale-accessi': LogIn,
  'richieste-mfa': BellRing,
  'blocco-account': UserX,
  'accesso-federato': Share2,
  'privilegi-iam': Crown,
  'console-iam': Settings2,
  'accesso-condizionale': Route,
  'eventi-autenticazione': ScrollText,
  'correlazione-siem': Activity,
  'taccuino-caso': NotebookPen,
  'stolen-forum-db': DatabaseZap,
  'sso-failed-logins': Users,
  'time-and-cost': Timer,
  'pwned-example': Search,
  'app-password-policy': ListChecks,
  'incident-artifacts': FileSearch,
  'identity-triage': UserSearch
};

export function PracticeHub({ language }: { language: Language }) {
  const t = useCatalog(language),
    it = language === 'it';
  const [category, setCategory] = useState('all'),
    [query, setQuery] = useState(''),
    [level, setLevel] = useState('all');
  const types = [
    { id: 'tools', title: t.navigation.tools, icon: PencilRuler },
    { id: 'labs', title: t.navigation.labs, icon: TestTube },
    { id: 'simulate', title: t.navigation.simulations, icon: MonitorPlay }
  ];
  const cards = [
    {
      id: 'tools',
      type: 'tools',
      level: null,
      title: t.navigation.tools,
      desc: t.practice.toolsDesc,
      href: hrefFor('tools')
    },
    ...lessonIds.map((id) => ({
      id,
      type: 'labs',
      level: 'base' as const,
      title: lessons[language][id].title,
      desc: lessons[language][id].summary,
      href: hrefFor('labs', id)
    })),
    ...labs.map((l) => ({
      id: l.slug,
      type: 'labs',
      level: l.level,
      title: l[language].title,
      desc: l[language].objective,
      href: hrefFor('labs', l.slug)
    })),
    ...scenarioIds.map((id) => ({
      id,
      type: 'simulate',
      level: scenarioMeta[id].difficulty,
      title: scenarios[language][id].title,
      desc: scenarios[language][id].summary,
      href: hrefFor('simulate', id)
    }))
  ];
  const fold = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const q = fold(query.trim());
  const visible = cards.filter(
    (c) =>
      (category === 'all' || category === c.type) &&
      (level === 'all' || c.level === level) &&
      (!q || fold(c.title + ' ' + c.desc).includes(q))
  );
  return (
    <section className="eco-catalog-stack">
      <header className="eco-manual-head">
        <p className="ds-eyebrow">{t.appName}</p>
        <h1>{t.navigation.practice}</h1>
        <p>{t.practice.lead}</p>
      </header>
      <div className="eco-stats">
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{cards.length}</strong>
            <MonitorPlay className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Attività' : 'Activities'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{types.length}</strong>
            <Layers className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Categorie' : 'Categories'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{difficulties.length}</strong>
            <GraduationCap className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Livelli' : 'Levels'}</span>
        </div>
        <div className="eco-stat">
          <div className="eco-stat-top">
            <strong>{labs.length + lessonIds.length}</strong>
            <FlaskConical className="eco-stat-icon" aria-hidden="true" />
          </div>
          <span>{it ? 'Laboratori ed esperimenti' : 'Labs and experiments'}</span>
        </div>
      </div>
      <section className="eco-controls">
        <h2 className="eco-subhead">{it ? 'Attività consigliata' : 'Recommended activity'}</h2>
        <h3>{lessons[language]['same-password'].title}</h3>
        <p>{lessons[language]['same-password'].summary}</p>
        <div className="eco-actions">
          <a className="ds-btn ds-btn-primary" href={hrefFor('labs', 'same-password')}>
            {it ? 'Apri attività' : 'Open activity'} <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
      <div className="eco-controls">
        <div className="eco-pills" role="group" aria-label={it ? 'Categoria' : 'Category'}>
          {[{ id: 'all', title: it ? 'Tutti' : 'All' }, ...types].map((c) => (
            <button key={c.id} className="ds-btn" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
              {c.title}
            </button>
          ))}
        </div>
        <div className="eco-searchrow">
          <label>
            {it ? 'Cerca attività' : 'Search activities'}
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label>
            {it ? 'Livello' : 'Level'}
            <select className="ds-select" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">{it ? 'Tutti' : 'All'}</option>
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {simulateUi[language].difficulty[d]}
                </option>
              ))}
            </select>
          </label>
          <button
            className="ds-btn"
            disabled={category === 'all' && level === 'all' && !query}
            onClick={() => {
              setLevel('all');
              setCategory('all');
              setQuery('');
            }}
          >
            {it ? 'Azzera filtri' : 'Reset filters'}
          </button>
        </div>
      </div>
      <p className="eco-count" role="status">
        {visible.length} / {cards.length}
      </p>
      <ul className="eco-grid eco-practice-grid">
        {visible.map((c) => {
          const type = types.find((x) => x.id === c.type)!;
          const Icon = CARD_ICON[c.id] ?? type.icon;
          return (
            <li key={c.type + c.id}>
              <a href={c.href} className="eco-card no-underline">
                <span className="eco-tile">
                  <Icon aria-hidden="true" />
                </span>
                <span className="eco-tag eco-tag--area">
                  {type.title}
                  {c.level ? ` · ${simulateUi[language].difficulty[c.level]}` : ''}
                </span>
                <h2>{c.title}</h2>
                <p>{c.desc}</p>
                <span className="eco-actions">
                  {t.practice.open}
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {!visible.length && (
        <p className="eco-count" role="status">
          {it
            ? 'Nessuna attività corrisponde. Prova un altro termine o azzera i filtri.'
            : 'No activity matches. Try another term or reset the filters.'}
        </p>
      )}
      <nav className="eco-actions" aria-label={it ? 'Vai a una categoria' : 'Jump to a category'}>
        {types.map((x) => (
          <a key={x.id} className="ds-btn" href={hrefFor(x.id as 'tools' | 'labs' | 'simulate')}>
            {x.title}
          </a>
        ))}
      </nav>
    </section>
  );
}
