// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FederationLab } from './FederationLab';
import { fedLabUi } from '../labs/federationCatalog';

afterEach(cleanup);

describe('FederationLab', () => {
  it.each(['it', 'en'] as const)('decides, reveals the checks and resets in %s', (language) => {
    const ui = fedLabUi[language];
    render(createElement(FederationLab, { language }));
    const compare = screen.getByRole('button', { name: ui.reveal });
    expect((compare as HTMLButtonElement).disabled).toBe(true);
    // Default case is the valid token: accepting is correct.
    fireEvent.click(screen.getByRole('button', { name: ui.decisions.accept }));
    fireEvent.click(compare);
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('accept', 'accept'));
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('rejects the wrong-audience token even though the signature verifies', () => {
    const ui = fedLabUi.en;
    render(createElement(FederationLab, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: ui.variants.audience.name }));
    // The signature line stays valid, but the correct decision is to reject.
    fireEvent.click(screen.getByRole('button', { name: ui.decisions.reject }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('reject', 'reject'));
    expect(
      screen.getAllByText((_, el) => el?.textContent?.includes(ui.reasonNames['wrong-audience']) ?? false).length
    ).toBeGreaterThan(0);
    for (const title of ui.parts) expect(screen.getByText(new RegExp('^' + title + '\\.'))).toBeDefined();
  });

  it('flags the unsigned token and keeps external links safe', () => {
    const ui = fedLabUi.en;
    render(createElement(FederationLab, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: ui.variants.unsigned.name }));
    // Picking accept here is wrong: the correct decision is reject.
    fireEvent.click(screen.getByRole('button', { name: ui.decisions.accept }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('accept', 'reject'));
    expect(
      screen.getAllByText((_, el) => el?.textContent?.includes(ui.reasonNames.unsigned) ?? false).length
    ).toBeGreaterThan(0);
    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href')?.startsWith('http')) {
        expect(link.getAttribute('rel')).toContain('noopener');
        expect(link.getAttribute('target')).toBe('_blank');
      }
    }
  });
});
