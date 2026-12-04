import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/**
 * A small, dismissible information popover. It opens on click and — as required by
 * the practice-simulation spec — closes on Escape or on a click outside it, with
 * focus returning to the trigger after Escape. It is a non-modal disclosure, not a
 * dialog: it never traps focus or blocks the page.
 */
export function InfoNote({ label, closeLabel, children }: { label: string; closeLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function onPointerDown(event: MouseEvent) {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  return (
    <span ref={root} className="relative inline-block">
      <button
        className="ds-btn ds-btn--sm"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
      </button>
      {open && (
        <span
          id={panelId}
          role="note"
          className="absolute left-0 top-full z-10 mt-1 block w-72 max-w-[85vw] rounded-lg border border-stroke-strong bg-surface p-3 text-sm text-ink-secondary shadow-lg"
        >
          <span className="block">{children}</span>
          <button className="ds-btn ds-btn--sm" type="button" onClick={() => setOpen(false)}>
            {closeLabel}
          </button>
        </span>
      )}
    </span>
  );
}
