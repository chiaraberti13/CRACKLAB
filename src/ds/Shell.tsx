/**
 * Studio Design System — application shell.
 *
 * One header for the whole ecosystem: brand · navigation · tool actions ·
 * language (IT|EN) · theme (sun|moon) · hamburger. Below the collapse breakpoint
 * the navigation moves into a right-hand drawer opened by the hamburger, which is
 * always the right-most control. Language and theme stay one tap away at every width.
 */
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import type { LucideIcon } from 'lucide-react';
import { ICONS, ICON_STROKE } from './icons';
import { shellMessages, type Lang, type ShellMessages } from './messages';
import { useTheme } from './theme';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ Icon */

export function Icon({ icon: Glyph, size = 'md', className }: { icon: LucideIcon; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      strokeWidth={ICON_STROKE}
      className={cx('ds-icon', size !== 'md' && `ds-icon--${size}`, className)}
    />
  );
}

/* ------------------------------------------------------------ Controls */

export function ThemeToggle({ lang }: { lang: Lang }) {
  const m = shellMessages[lang];
  const [theme, setTheme] = useTheme();
  return (
    <div className="ds-seg" role="group" aria-label={m.themeLabel} data-ds="theme-toggle">
      <button
        type="button"
        aria-pressed={theme === 'light'}
        aria-label={m.themeLight}
        title={m.themeLight}
        data-theme-option="light"
        onClick={() => setTheme('light')}
      >
        <Icon icon={ICONS.themeLight} size="sm" />
      </button>
      <button
        type="button"
        aria-pressed={theme === 'dark'}
        aria-label={m.themeDark}
        title={m.themeDark}
        data-theme-option="dark"
        onClick={() => setTheme('dark')}
      >
        <Icon icon={ICONS.themeDark} size="sm" />
      </button>
    </div>
  );
}

export function LangToggle({
  lang,
  onChange,
  disabled,
  busy,
  idPrefix,
}: {
  lang: Lang;
  onChange: (lang: Lang) => void;
  /** Optional DOM id prefix: buttons get `${idPrefix}_it` / `${idPrefix}_en`. */
  idPrefix?: string | undefined;
  /** Languages that cannot be chosen right now (e.g. a catalogue still loading). */
  disabled?: Partial<Record<Lang, boolean>> | undefined;
  /** Language whose catalogue is loading: shows a spinner and announces it. */
  busy?: Lang | undefined;
}) {
  const m = shellMessages[lang];
  const names: Record<Lang, string> = { it: m.languageIt, en: m.languageEn };
  return (
    <div className="ds-seg" role="group" aria-label={m.languageLabel} data-ds="lang-toggle">
      {(['it', 'en'] as const).map((code) => (
        <button
          key={code}
          id={idPrefix ? `${idPrefix}_${code}` : undefined}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          aria-label={`${code.toUpperCase()} · ${names[code]}`}
          disabled={disabled?.[code]}
          data-lang-option={code}
          onClick={() => onChange(code)}
        >
          {busy === code && <span className="ds-spinner ds-spinner--sm" aria-hidden="true" />}
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function MenuButton({
  open,
  controls,
  lang,
  onClick,
  buttonRef,
}: {
  open: boolean;
  controls: string;
  lang: Lang;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}) {
  const m = shellMessages[lang];
  return (
    <button
      ref={buttonRef}
      type="button"
      className="ds-btn ds-btn--icon ds-menu-btn"
      aria-expanded={open}
      aria-controls={controls}
      aria-haspopup="dialog"
      aria-label={open ? m.menuClose : m.menuOpen}
      data-ds="menu-button"
      onClick={onClick}
    >
      <Icon icon={open ? ICONS.close : ICONS.menu} />
    </button>
  );
}

/* --------------------------------------------------------------- Dialog */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps content mounted while the closing transition plays. */
function useMountedWhile(open: boolean, ms = 280): boolean {
  const [mounted, setMounted] = useState(open);
  // Derived-state update during render (no effect round-trip) when the dialog opens.
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(timer);
  }, [open, ms]);
  return open || mounted;
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  variant?: 'drawer' | 'drawer-left' | 'modal';
  id?: string;
  /** Element focused when the dialog closes; defaults to the previously focused one. */
  returnFocusTo?: RefObject<HTMLElement | null>;
  /** Return false to skip the focus return (e.g. the caller moved focus to the new page content). */
  restoreFocus?: () => boolean;
  footer?: ReactNode;
  children: ReactNode;
}

/** Modal surface with focus trap, Escape, overlay click, scroll lock and focus return. */
export function Dialog({ open, onClose, title, closeLabel, variant = 'modal', id, returnFocusTo, restoreFocus, footer, children }: DialogProps) {
  const autoId = useId();
  const titleId = `${id ?? autoId}-title`;
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const rendered = useMountedWhile(open);

  useEffect(() => {
    if (!open) return;
    previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.documentElement.classList.add('ds-scroll-lock');
    const raf = requestAnimationFrame(() => {
      const first = panel.current?.querySelector<HTMLElement>('[data-ds-autofocus]') ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('ds-scroll-lock');
      if (restoreFocus && !restoreFocus()) return;
      // The ref is owned by the caller and must be read at close time, not at open time.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      const target = returnFocusTo?.current ?? previous.current;
      if (target && document.contains(target)) target.focus();
    };
  }, [open, returnFocusTo, restoreFocus]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !panel.current) return;
    const nodes = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length > 0);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Portal: a `position: fixed` surface inside a header with backdrop-filter would be
  // positioned against the header, not the viewport.
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="ds-dialog-root" data-open={open} data-variant={variant} id={id} onKeyDown={onKeyDown} inert={!open} aria-hidden={open ? undefined : true}>
      <div className="ds-overlay" onClick={onClose} aria-hidden="true" />
      <div ref={panel} className="ds-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="ds-dialog-head">
          <h2 className="ds-dialog-title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="ds-btn ds-btn--icon ds-btn-ghost" aria-label={closeLabel} onClick={onClose}>
            <Icon icon={ICONS.close} />
          </button>
        </div>
        <div className="ds-dialog-body">{rendered ? children : null}</div>
        {footer && rendered ? <div className="ds-dialog-foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

/* ----------------------------------------------------------- Navigation */

export interface NavItem {
  id: string;
  label: string;
  /** Optional cluster heading shown before this item in the links/drawer nav. */
  groupLabel?: string;
  icon?: LucideIcon;
  /** Link target; without it the item is a button calling onSelect. */
  href?: string;
  onSelect?: () => void;
  current?: boolean;
  /** For tab semantics: DOM ids of the tab and the panel it controls. */
  tabId?: string;
  panelId?: string;
}

function NavTabs({ items, variant, label }: { items: NavItem[]; variant: 'tabs' | 'links'; label: string }) {
  const refs = useRef<Array<HTMLElement | null>>([]);
  const move = (event: KeyboardEvent<HTMLElement>, index: number) => {
    if (variant !== 'tabs') return;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % items.length;
        break;
      case 'ArrowLeft':
        next = (index + items.length - 1) % items.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    items[next]?.onSelect?.();
    refs.current[next]?.focus();
  };
  return (
    <nav aria-label={label}>
      <div className="ds-tabs" role={variant === 'tabs' ? 'tablist' : undefined} aria-label={variant === 'tabs' ? label : undefined}>
        {items.map((item, index) => {
          const content = (
            <>
              {item.icon && <Icon icon={item.icon} size="sm" />}
              <span>{item.label}</span>
            </>
          );
          if (variant === 'tabs') {
            return (
              <button
                key={item.id}
                ref={(node) => {
                  refs.current[index] = node;
                }}
                id={item.tabId}
                type="button"
                role="tab"
                className="ds-tab"
                aria-selected={!!item.current}
                aria-controls={item.panelId}
                tabIndex={item.current ? 0 : -1}
                onClick={item.onSelect}
                onKeyDown={(event) => move(event, index)}
              >
                {content}
              </button>
            );
          }
          const groupHeading = item.groupLabel ? (
            <span className="ds-nav-group" role="presentation">
              {item.groupLabel}
            </span>
          ) : null;
          return (
            <Fragment key={item.id}>
              {groupHeading}
              {item.href ? (
                <a className="ds-tab" href={item.href} aria-current={item.current ? 'page' : undefined} onClick={item.onSelect}>
                  {content}
                </a>
              ) : (
                <button type="button" className="ds-tab" aria-current={item.current ? 'page' : undefined} onClick={item.onSelect}>
                  {content}
                </button>
              )}
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}

function DrawerNav({ items, label, onNavigate }: { items: NavItem[]; label: string; onNavigate: () => void }) {
  return (
    <nav aria-label={label} className="ds-drawer-nav">
      {items.map((item) => {
        const content = (
          <>
            {item.icon && <Icon icon={item.icon} />}
            <span>{item.label}</span>
          </>
        );
        const select = () => {
          item.onSelect?.();
          onNavigate();
        };
        const groupHeading = item.groupLabel ? (
          <span className="ds-drawer-group" role="presentation">
            {item.groupLabel}
          </span>
        ) : null;
        return (
          <Fragment key={item.id}>
            {groupHeading}
            {item.href ? (
              <a
                className="ds-drawer-link"
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  select();
                }}
              >
                {content}
              </a>
            ) : (
              <button type="button" className="ds-drawer-link" aria-current={item.current ? 'page' : undefined} onClick={select}>
                {content}
              </button>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}

/* --------------------------------------------------------------- Header */

export interface BrandProps {
  mark: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  href?: string;
  ariaLabel?: string;
  onClick?: () => void;
  /** Render the title as the page's single `h1` (apps whose views own no h1). Default: a plain span. */
  titleAs?: 'span' | 'h1';
  titleId?: string;
}

export function Brand({ mark, title, subtitle, href, ariaLabel, onClick, titleAs, titleId }: BrandProps) {
  const Title = titleAs ?? 'span';
  const body = (
    <>
      <span className="ds-brand-mark" aria-hidden="true">
        {mark}
      </span>
      <span className="ds-brand-text">
        <Title className="ds-brand-title" id={titleId}>
          {title}
        </Title>
        {subtitle ? <span className="ds-brand-sub">{subtitle}</span> : null}
      </span>
    </>
  );
  return href ? (
    <a className="ds-brand" href={href} aria-label={ariaLabel} onClick={onClick}>
      {body}
    </a>
  ) : (
    <div className="ds-brand">{body}</div>
  );
}

export interface AppHeaderProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  langDisabled?: Partial<Record<Lang, boolean>>;
  langBusy?: Lang;
  langIdPrefix?: string;
  brand: BrandProps;
  items?: NavItem[];
  navVariant?: 'tabs' | 'links';
  navLabel?: string;
  /** Replaces the default inline navigation (apps with richer navigation, e.g. menus). */
  nav?: ReactNode;
  /** Replaces the default drawer navigation. A function receives `close` to dismiss the drawer. */
  drawerContent?: ReactNode | ((api: { close: () => void }) => ReactNode);
  /** Extra drawer content shown below the navigation. A function receives `close`. */
  drawerExtra?: ReactNode | ((api: { close: () => void }) => ReactNode);
  /** Tool-specific actions placed before the language control. */
  actions?: ReactNode;
  /** Width from which the navigation is inline. Default `lg` (1024px). */
  collapse?: 'md' | 'lg' | 'xl';
  /** Full-bleed header (application shells that use the whole viewport). */
  fluid?: boolean;
  /** Called when the drawer closes after a navigation (e.g. to move focus to the content). */
  onNavigate?: () => void;
  id?: string;
}

export function AppHeader({
  lang,
  onLangChange,
  langDisabled,
  langBusy,
  langIdPrefix,
  brand,
  items,
  navVariant = 'links',
  navLabel,
  nav,
  drawerContent,
  drawerExtra,
  actions,
  collapse = 'lg',
  fluid,
  onNavigate,
  id,
}: AppHeaderProps) {
  const m: ShellMessages = shellMessages[lang];
  const label = navLabel ?? m.navigation;
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  const close = useCallback(() => setOpen(false), []);
  // When the app moves focus to the new content on navigation, the drawer must not steal it back.
  const returnFocus = useRef(true);
  const restoreFocus = useCallback(() => returnFocus.current, []);

  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const utilitiesRef = useRef<HTMLDivElement>(null);
  const hasNav = !!(nav || (items && items.length));

  // The navigation is inline only when it really fits next to the brand and the controls. The
  // header is laid out once in a "measure" state (nav forced inline, nothing allowed to shrink or
  // wrap) and the controls' right edge is compared with the container: if they are pushed out, the
  // navigation moves to the drawer. This runs before paint, so there is no flash, and it replaces
  // a fixed breakpoint that could not know how many items or how long the labels were.
  const measure = useCallback(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const utilities = utilitiesRef.current;
    // No layout (hidden header, jsdom): keep whatever the CSS fallback decides.
    if (!header || !inner || !utilities || !hasNav || inner.getBoundingClientRect().width === 0) return;
    header.dataset.fit = 'measure';
    const cs = getComputedStyle(inner);
    const limit = inner.getBoundingClientRect().right - parseFloat(cs.paddingRight);
    const overflow = utilities.getBoundingClientRect().right > limit + 0.5 || inner.scrollWidth > inner.clientWidth + 1;
    const next = overflow ? 'compact' : 'inline';
    header.dataset.fit = next;
    // The brand is never cut with an ellipsis: when title or subtitle do not fit in one line, the
    // subtitle is dropped and the title wraps (it is exactly as tall as the brand mark).
    header.dataset.brand = 'full';
    const clipped = Array.from(header.querySelectorAll<HTMLElement>('.ds-brand-title, .ds-brand-sub')).some(
      (el) => el.offsetParent !== null && el.scrollWidth > el.clientWidth + 1,
    );
    if (clipped) header.dataset.brand = 'short';
    // Leaving the hamburger layout (rotation, resize) must not leave the drawer open.
    if (next === 'inline') setOpen(false);
  }, [hasNav]);

  useLayoutEffect(() => {
    measure();
  });

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner || !hasNav) return;
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => measure()) : undefined;
    observer?.observe(inner);
    window.addEventListener('resize', measure);
    void document.fonts?.ready.then(measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, hasNav]);

  return (
    <header ref={headerRef} className={cx('ds-header', `ds-header--${collapse}`, fluid && 'ds-header--fluid')} id={id}>
      <div className="ds-header-inner" ref={innerRef}>
        <Brand {...brand} />
        {hasNav && <div className="ds-header-nav">{nav ?? (items && <NavTabs items={items} variant={navVariant} label={label} />)}</div>}
        <div className="ds-header-utilities" ref={utilitiesRef}>
          {actions}
          <LangToggle lang={lang} onChange={onLangChange} disabled={langDisabled} busy={langBusy} idPrefix={langIdPrefix} />
          <ThemeToggle lang={lang} />
          {hasNav && <MenuButton open={open} controls={drawerId} lang={lang} onClick={() => {
                returnFocus.current = true;
                setOpen((o) => !o);
              }} buttonRef={button} />}
        </div>
      </div>
      {hasNav && (
        <Dialog id={drawerId} variant="drawer" open={open} onClose={close} title={m.menuTitle} closeLabel={m.menuClose} returnFocusTo={button} restoreFocus={restoreFocus}>
          {(typeof drawerContent === 'function' ? drawerContent({ close }) : drawerContent) ?? (items && (
            <DrawerNav
              items={items}
              label={label}
              onNavigate={() => {
                if (onNavigate) returnFocus.current = false;
                close();
                onNavigate?.();
              }}
            />
          ))}
          {typeof drawerExtra === 'function' ? drawerExtra({ close }) : drawerExtra}
        </Dialog>
      )}
    </header>
  );
}
