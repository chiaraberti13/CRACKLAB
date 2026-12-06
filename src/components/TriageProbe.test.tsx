// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TriageProbe } from './TriageProbe';
import { triageUi } from '../sim/triageCatalog';
import { desktopUi } from '../sim/desktopCatalog';

afterEach(cleanup);

const open = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const ev = (id: string) => new RegExp(id.replace(/-/g, '-') + '$');

describe('TriageProbe desktop', () => {
  it.each(['it', 'en'] as const)('opens the monitor alert, then the Event Viewer, in %s', (language) => {
    const d = desktopUi[language];
    render(createElement(TriageProbe, { language }));
    expect(screen.getByText(d.alert.title)).toBeDefined();
    open(d.alert.open);
    expect(screen.getByRole('group', { name: d.viewer.windowTitle })).toBeDefined();
    expect(screen.getByText(d.viewer.listTitle(10))).toBeDefined();
  });

  it('reads the real 4625 text in General and the raw fields in Details', () => {
    const d = desktopUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    open(d.apps.viewer);
    expect(screen.getAllByText(d.viewer.selectHint).length).toBe(2);
    open(ev('elevated-burst-1'));
    expect(screen.getByText(d.viewer.intro.failed)).toBeDefined();
    expect(screen.getByText(d.viewer.failureReason)).toBeDefined();
    expect(screen.getByText('0xC000006D')).toBeDefined();
    open(d.viewer.tabs.details);
    expect(screen.getByText('failure.subStatus')).toBeDefined();
  });

  it('filters the log by Event ID, other logs are empty, and the filter clears', () => {
    const d = desktopUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    open(d.apps.viewer);
    open(d.viewer.filterOpen);
    fireEvent.change(screen.getByLabelText(d.viewer.eventIds), { target: { value: '4624' } });
    expect(screen.getByText(d.viewer.listTitle(2))).toBeDefined();
    open(d.viewer.filterClear);
    expect(screen.getByText(d.viewer.listTitle(10))).toBeDefined();
    open(d.viewer.tree.system);
    expect(screen.getByText(d.viewer.emptyLog)).toBeDefined();
  });

  it('reads the role from the Member Of tab, never from the name', () => {
    const d = desktopUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    open(d.apps.directory);
    open('marco.rossi@corp.example');
    expect(screen.queryByText('HR-Admins')).toBeNull();
    open(d.directory.tabs.memberOf);
    expect(screen.getByText(/HR-Admins/)).toBeDefined();
    expect(screen.getByText(d.directory.elevatedGroup, { exact: false })).toBeDefined();
  });

  it('scores a complete investigation 6/6 across the apps', () => {
    const d = desktopUi.en;
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    open(d.apps.viewer);
    for (const n of [1, 2, 3, 4, 7, 9, 10]) {
      open(ev(`elevated-burst-${n}`));
      open(d.viewer.copy);
    }
    open(d.apps.directory);
    open('marco.rossi@corp.example');
    open(d.directory.tabs.memberOf);
    open(d.apps.notebook);
    fireEvent.click(screen.getByRole('checkbox', { name: ui.notebook.hypothesisNames['credential-guessing'] }));
    fireEvent.click(screen.getByRole('checkbox', { name: ui.notebook.hypothesisNames['user-error'] }));
    fireEvent.change(screen.getByLabelText(new RegExp(ui.notebook.confidenceLabel)), { target: { value: 'medium' } });
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions['verify-escalate'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts.proportionate);
    expect(screen.getByText(ui.rubric.score(6, 6))).toBeDefined();
  });

  it('flags a close-in-time event copied into the notebook as not correlated, only after comparing', () => {
    const d = desktopUi.en;
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    open(d.apps.viewer);
    open(ev('elevated-burst-6'));
    open(d.viewer.copy);
    expect(screen.queryByText(ui.viewer.correlation['other-account'])).toBeNull();
    open(d.apps.notebook);
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions['declare-compromise'] }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts['over-claim']);
    expect(screen.getByText(`elevated-burst-6: ${ui.viewer.correlation['other-account']}`)).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('switches to the typing-mistake case where closing is proportionate', () => {
    const d = desktopUi.en;
    const ui = triageUi.en;
    render(createElement(TriageProbe, { language: 'en' }));
    fireEvent.click(screen.getByRole('button', { name: ui.variants['user-typo'] }));
    open(d.apps.notebook);
    fireEvent.click(screen.getByRole('radio', { name: ui.decisions.close }));
    fireEvent.click(screen.getByRole('button', { name: ui.compare }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdicts.proportionate);
  });
});
