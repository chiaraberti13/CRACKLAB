// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MfaPushLab } from './MfaPushLab';
import { mfaLabUi } from '../labs/mfaPushCatalog';

afterEach(cleanup);

describe('MfaPushLab', () => {
  it.each(['it', 'en'] as const)('decides, reveals the engine result and resets in %s', (language) => {
    const ui = mfaLabUi[language];
    render(createElement(MfaPushLab, { language }));
    // Comparison stays disabled until a decision is made.
    const compare = screen.getByRole('button', { name: ui.reveal });
    expect((compare as HTMLButtonElement).disabled).toBe(true);
    // Default dataset is the expected (user-initiated) sign-in: approving is the safe action.
    fireEvent.click(screen.getByRole('button', { name: ui.actions.approve }));
    fireEvent.click(compare);
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('approve', 'approve'));
    expect(screen.getByText(ui.metrics.count).nextSibling?.textContent).toBe('1');
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByText(ui.computedTitle)).toBeNull();
  });

  it.each(['it', 'en'] as const)('expands a push request to reveal its context in %s', (language) => {
    const ui = mfaLabUi[language];
    render(createElement(MfaPushLab, { language }));
    // Before any tap the phone shows a hint and no "started by you" verdict line.
    expect(screen.getByText(ui.phone.tapHint)).toBeDefined();
    expect(screen.queryByText(ui.phone.initiatedYes)).toBeNull();
    const card = screen.getAllByRole('button').find((b) => b.getAttribute('aria-label')?.includes('Corp VPN'));
    expect(card).toBeDefined();
    fireEvent.click(card!);
    // The expected request is one the user started, so the context states it explicitly.
    expect(screen.getByText(ui.phone.initiatedYes)).toBeDefined();
    expect(screen.queryByText(ui.phone.tapHint)).toBeNull();
  });

  it('classifies the burst as MFA fatigue and keeps external links safe', () => {
    const ui = mfaLabUi.en;
    render(createElement(MfaPushLab, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: ui.variants.fatigue.name }));
    fireEvent.click(screen.getByRole('button', { name: ui.actions['deny-report'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('deny-report', 'deny-report'));
    // The classification label spans several nodes, so match on the paragraph's text content.
    expect(
      screen.getAllByText((_, el) => el?.textContent?.includes(ui.patternNames['fatigue-like']) ?? false).length
    ).toBeGreaterThan(0);
    for (const title of ui.parts) expect(screen.getByText(new RegExp('^' + title + '\\.'))).toBeDefined();
    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href')?.startsWith('http')) {
        expect(link.getAttribute('rel')).toContain('noopener');
        expect(link.getAttribute('target')).toBe('_blank');
      }
    }
  });
});
