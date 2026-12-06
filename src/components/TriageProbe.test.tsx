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

  it('scores a complete investigation 6/6 and keeps facts apart from hypotheses', () => {
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    // The related sequence is the 7 events of marco.rossi; the unrelated ones are never added.
    for (const n of [1, 2, 3, 4, 7, 9, 10]) {
      fireEvent.click(screen.getByRole('button', { name: `${ui.viewer.selectRow} elevated-burst-${n}` }));
      fireEvent.click(screen.getByRole('button', { name: ui.viewer.add }));
    }
    fireEvent.click(screen.getByRole('button', { name: ui.checkRole('marco.rossi@corp.example') }));
    fireEvent.click(screen.getByRole('checkbox', { name: ui.notebook.hypothesisNames['credential-guessing'] }));
    fireEvent.click(screen.getByRole('checkbox', { name: ui.notebook.hypothesisNames['user-error'] }));
    fireEvent.change(screen.getByLabelText(new RegExp(ui.notebook.confidenceLabel)), { target: { value: 'medium' } });
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions['verify-escalate'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByText(ui.rubric.score(6, 6))).toBeDefined();
    expect(screen.getByText(ui.report.title)).toBeDefined();
  });

  it('shows the unrelated event as not correlated, however close in time', () => {
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: `${ui.viewer.selectRow} elevated-burst-6` }));
    expect(screen.getByText(ui.viewer.correlation['other-account'])).toBeDefined();
  });
});
