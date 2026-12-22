import { ArrowRight, MonitorPlay, PencilRuler, TestTube, type LucideIcon } from 'lucide-react';
import { useCatalog } from '../i18n';
import { hrefFor, type Section } from '../navigation';
import type { Language } from '../store';

/**
 * Practice hub: the single entry point gathered under the canonical `Pratica`
 * menu item. It presents the three hands-on areas (tools, labs, simulations) as
 * a card catalogue in the shared ecosystem "impostazione" (the same .studio tile
 * grid as the Dashboard), so Practice reads as one system across the four apps.
 * Each card is a real link to that area's own pre-rendered page, so deep links,
 * reload and Back/Forward keep working; the detail pages carry a
 * "← Torna alla Pratica" breadcrumb back to here.
 */
export function PracticeHub({ language }: { language: Language }) {
  const t = useCatalog(language);
  const areas: { section: Section; icon: LucideIcon; title: string; desc: string }[] = [
    { section: 'tools', icon: PencilRuler, title: t.navigation.tools, desc: t.practice.toolsDesc },
    { section: 'labs', icon: TestTube, title: t.navigation.labs, desc: t.practice.labsDesc },
    { section: 'simulate', icon: MonitorPlay, title: t.navigation.simulations, desc: t.practice.simulateDesc }
  ];

  return (
    <div className="studio">
      <section className="cardgrid" aria-label={t.navigation.practice}>
        {areas.map(({ section, icon: Icon, title, desc }, i) => (
          <a
            key={section}
            href={hrefFor(section)}
            aria-label={title}
            className="card no-underline"
            style={{ ['--i' as string]: i }}
          >
            <span className="tile-icon" aria-hidden="true">
              <Icon />
            </span>
            <h3>{title}</h3>
            <p>{desc}</p>
            <span className="arrow">
              {t.practice.open}
              <ArrowRight aria-hidden="true" />
            </span>
          </a>
        ))}
      </section>
    </div>
  );
}
