// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AuthEventsLab } from './AuthEventsLab';
import { labUi } from '../labs/authEventsCatalog';

afterEach(cleanup);

describe('AuthEventsLab', () => {
  it.each(['it', 'en'] as const)('predicts, reveals the engine result and resets in %s', (language) => {
    const ui = labUi[language];
    render(createElement(AuthEventsLab, { language }));
    // Starts hidden: the comparison needs a prediction first.
    const compare = screen.getByRole('button', { name: ui.reveal });
    expect((compare as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: ui.variants.problematic.name }));
    expect(screen.getAllByRole('row')).toHaveLength(42);
    fireEvent.click(screen.getByRole('button', { name: ui.options['brute-force-like'] }));
    fireEvent.click(compare);
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('brute-force-like', 'brute-force-like'));
    expect(screen.getByText(ui.metrics.failures).nextSibling?.textContent).toBe('40');
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByText(ui.computedTitle)).toBeNull();
  });

  it.each(['it', 'en'] as const)('opens the event reading pane when a row is selected in %s', (language) => {
    const ui = labUi[language];
    render(createElement(AuthEventsLab, { language }));
    // Before any selection the pane shows a hint and no "General" details.
    expect(screen.getByText(ui.viewer.selectHint)).toBeDefined();
    expect(screen.queryByText(ui.viewer.generalHeading)).toBeNull();
    // The default (legitimate) dataset starts with a 4625 failed-logon event; select its row.
    const rowButton = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('aria-label')?.includes(ui.eventNames[4625]));
    expect(rowButton).toBeDefined();
    fireEvent.click(rowButton!);
    expect(screen.getByText(ui.viewer.generalHeading)).toBeDefined();
    expect(screen.getByText(ui.viewer.leadFailure)).toBeDefined();
    expect(screen.queryByText(ui.viewer.selectHint)).toBeNull();
  });

  it('shows the six feedback parts and never opens external links automatically', () => {
    render(createElement(AuthEventsLab, { language: 'en' }));
    const ui = labUi.en;
    fireEvent.click(screen.getByRole('button', { name: ui.variants.ambiguous.name }));
    fireEvent.click(screen.getByRole('button', { name: ui.options['user-error'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('user-error', 'spray-like'));
    for (const title of ui.parts) expect(screen.getByText(new RegExp('^' + title + '\\.'))).toBeDefined();
    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href')?.startsWith('http')) {
        expect(link.getAttribute('rel')).toContain('noopener');
        expect(link.getAttribute('target')).toBe('_blank');
      }
    }
  });
});
