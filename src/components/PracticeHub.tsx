import { ChevronRight, MonitorPlay, PencilRuler, TestTube, type LucideIcon } from 'lucide-react';
import { useCatalog } from '../i18n';
import { hrefFor, type Section } from '../navigation';
import type { Language } from '../store';

/**
 * Practice hub: the single entry point gathered under the canonical `Pratica`
 * menu item. It presents the three hands-on areas (tools, labs, simulations) as
 * a card catalogue. Each card is a real link to that area's own pre-rendered
 * page, so deep links, reload and Back/Forward keep working; the detail pages
 * carry a "← Torna alla Pratica" breadcrumb back to here.
 */
export function PracticeHub({ language }: { language: Language }) {
  const t = useCatalog(language);
  const areas: { section: Section; icon: LucideIcon; title: string; desc: string }[] = [
    { section: 'tools', icon: PencilRuler, title: t.navigation.tools, desc: t.practice.toolsDesc },
    { section: 'labs', icon: TestTube, title: t.navigation.labs, desc: t.practice.labsDesc },
    { section: 'simulate', icon: MonitorPlay, title: t.navigation.simulations, desc: t.practice.simulateDesc }
  ];

  return (
    <section aria-label={t.navigation.practice} className="mt-4">
      <p className="max-w-2xl text-pretty text-ink-secondary">{t.practice.lead}</p>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {areas.map(({ section, icon: Icon, title, desc }) => (
          <li key={section}>
            <a
              href={hrefFor(section)}
              aria-label={title}
              className="flex h-full flex-col rounded-xl border border-stroke bg-surface p-4 no-underline transition-colors hover:border-accent"
            >
              <span className="flex items-center gap-2.5 font-semibold text-ink-primary">
                <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                {title}
              </span>
              <span className="mt-1 flex-1 text-sm text-ink-secondary">{desc}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
                {t.practice.open}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
