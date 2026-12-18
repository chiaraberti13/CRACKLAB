// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SiemLab } from './SiemLab';
import { siemLabUi } from '../labs/siemCatalog';

afterEach(cleanup);

const SPRAYING_SOURCE = '198.51.100.23';

describe('SiemLab', () => {
  it.each(['it', 'en'] as const)('picks a source, compares with the engine and resets in %s', (language) => {
    const ui = siemLabUi[language];
    render(createElement(SiemLab, { language }));
    // Compare stays disabled until a source is picked.
    const compare = screen.getByRole('button', { name: ui.reveal });
    expect((compare as HTMLButtonElement).disabled).toBe(true);
    // Pick the spraying source (correct) and compare.
    fireEvent.click(screen.getByRole('button', { name: SPRAYING_SOURCE }));
    fireEvent.click(compare);
    expect(screen.getByRole('status').textContent).toBe(ui.verdict(SPRAYING_SOURCE, SPRAYING_SOURCE));
    fireEvent.click(screen.getByRole('button', { name: ui.reset }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('filters evidence and inspects events without revealing the decision', () => {
    const ui = siemLabUi.en;
    render(createElement(SiemLab, { language: 'en' }));
    fireEvent.change(screen.getByLabelText('Filter source'), { target: { value: '192.0.2.10' } });
    expect(screen.getByText('2 / 17 visible events')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Next event' }));
    expect(screen.getByRole('region', { name: 'Event detail' })).toBeDefined();
    expect(screen.getByText('2 / 17 visible events · event 1')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Next event' }));
    expect(screen.getByText('2 / 17 visible events · event 2')).toBeDefined();
    expect((screen.getByRole('button', { name: ui.reveal }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('17 / 17 visible events')).toBeDefined();
    expect(screen.queryByRole('region', { name: 'Event detail' })).toBeNull();
  });

  it('reveals the spraying signal only after comparing, and keeps the six-part feedback', () => {
    const ui = siemLabUi.en;
    render(createElement(SiemLab, { language: 'en' }));
    // The signal column is hidden before revealing.
    expect(screen.queryByText(ui.signalNames.spraying)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: SPRAYING_SOURCE }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    // The engine read names the spraying source; the signal column now appears.
    expect(screen.getAllByText((_, el) => el?.textContent?.includes(SPRAYING_SOURCE) ?? false).length).toBeGreaterThan(
      0
    );
    expect(screen.getAllByText(ui.signalNames.spraying).length).toBeGreaterThan(0);
    for (const title of ui.parts) expect(screen.getByText(new RegExp('^' + title + '\\.'))).toBeDefined();
  });

  it('marks a wrong pick as a mismatch and keeps external links safe', () => {
    const ui = siemLabUi.en;
    render(createElement(SiemLab, { language: 'en' }));
    // 192.0.2.10 is ordinary use, not spraying.
    fireEvent.click(screen.getByRole('button', { name: '192.0.2.10' }));
    fireEvent.click(screen.getByRole('button', { name: ui.reveal }));
    expect(screen.getByRole('status').textContent).toBe(ui.verdict('192.0.2.10', SPRAYING_SOURCE));
    for (const link of screen.getAllByRole('link')) {
      if (link.getAttribute('href')?.startsWith('http')) {
        expect(link.getAttribute('rel')).toContain('noopener');
        expect(link.getAttribute('target')).toBe('_blank');
      }
    }
  });
});
