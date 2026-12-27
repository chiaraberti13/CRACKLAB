import { useState } from 'react';
import { ArrowRight, MonitorPlay, PencilRuler, TestTube } from 'lucide-react';
import { useCatalog } from '../i18n';
import { hrefFor } from '../navigation';
import { labs } from '../labs/catalog';
import { lessonIds, lessons } from '../lessons/catalog';
import { scenarioIds, scenarios } from '../sim/catalog';
import type { Language } from '../store';
import '../ecosystem-layout.css';

export function PracticeHub({ language }: { language: Language }) {
  const t = useCatalog(language),
    it = language === 'it';
  const [category, setCategory] = useState('all'),
    [query, setQuery] = useState('');
  const types = [
    { id: 'tools', title: t.navigation.tools, icon: PencilRuler },
    { id: 'labs', title: t.navigation.labs, icon: TestTube },
    { id: 'simulate', title: t.navigation.simulations, icon: MonitorPlay }
  ];
  const cards = [
    { id: 'tools', type: 'tools', title: t.navigation.tools, desc: t.practice.toolsDesc, href: hrefFor('tools') },
    ...lessonIds.map((id) => ({
      id,
      type: 'labs',
      title: lessons[language][id].title,
      desc: lessons[language][id].summary,
      href: hrefFor('labs', id)
    })),
    ...labs.map((l) => ({
      id: l.slug,
      type: 'labs',
      title: l[language].title,
      desc: l[language].objective,
      href: hrefFor('labs', l.slug)
    })),
    ...scenarioIds.map((id) => ({
      id,
      type: 'simulate',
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
    (c) => (category === 'all' || category === c.type) && (!q || fold(c.title + ' ' + c.desc).includes(q))
  );
  return (
    <section className="eco-glossary">
      <div className="eco-stats">
        <div className="eco-stat">
          <strong>{cards.length}</strong>
          <span>{it ? 'Attività' : 'Activities'}</span>
        </div>
        <div className="eco-stat">
          <strong>{types.length}</strong>
          <span>{it ? 'Categorie' : 'Categories'}</span>
        </div>
      </div>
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
            <input value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button
            className="ds-btn"
            onClick={() => {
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
      <div className="eco-grid">
        {visible.map((c) => {
          const type = types.find((x) => x.id === c.type)!;
          const Icon = type.icon;
          return (
            <a key={c.type + c.id} href={c.href} className="eco-card no-underline">
              <span className="eco-tile">
                <Icon aria-hidden="true" />
              </span>
              <span className="eco-tag">{type.title}</span>
              <h2>{c.title}</h2>
              <p>{c.desc}</p>
              <span className="eco-actions">
                {t.practice.open}
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>
          );
        })}
      </div>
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
