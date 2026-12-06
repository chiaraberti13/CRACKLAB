// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TriageProbe } from './TriageProbe';
import { triageUi } from '../sim/triageCatalog';

afterEach(cleanup);

describe('TriageProbe', () => {
  it.each(['it', 'en'] as const)('filters, decides, compares and resets in %s', (language) => {
    const ui = triageUi[language];
    render(createElement(TriageProbe, { language }));
    const compare = screen.getByRole('button', { name: ui.compare }) as HTMLButtonElement;
    expect(compare.disabled).toBe(true);
    // Filtering by host narrows the log to the single unrelated FILE-02 event.
    fireEvent.change(screen.getByLabelText(new RegExp(ui.filters.host)), { target: { value: 'FILE-02' } });
    expect(screen.getByText(ui.summary(1, 1, 0))).toBeDefined();
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions['verify-escalate'] }));
    fireEvent.click(compare);
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts.proportionate);
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('flags declaring a compromise as an over-claim and never reveals before comparing', () => {
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    expect(screen.queryByText(ui.readTitle)).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions['declare-compromise'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts['over-claim']);
    expect(screen.getByText(ui.readTitle)).toBeDefined();
  });

  it('switches to the typing-mistake case where closing is proportionate', () => {
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: ui.variants['user-typo'] }));
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions.close }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts.proportionate);
  });
});
