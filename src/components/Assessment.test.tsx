// @vitest-environment jsdom
import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Assessment } from './Assessment';
import { GlossaryPage } from './GlossaryPage';
import { answers, assessmentUi, exerciseIds, exercises } from '../assessment/catalog';
import { glossaryIds } from '../study/glossary';
import { useStore } from '../store';

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  useStore.setState({ assessment: {} });
});

describe('Assessment', () => {
  it('uses the ecosystem heading, separates progress and keeps the answer action in its action row', () => {
    render(createElement(Assessment, { language: 'en' }));
    const header = screen.getByRole('heading', { level: 1 }).closest('header');
    expect(header?.className).toBe('eco-assessment-head');
    expect(header?.querySelector('.ds-eyebrow')).toBeTruthy();
    expect(header?.querySelector('.ds-lead')).toBeTruthy();
    const progress = screen.getByRole('region', { name: 'Progress' });
    expect(progress.className).toBe('eco-controls');
    expect(progress.closest('header')).toBeNull();
    expect(progress.querySelector('[role=note]')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: assessmentUi.en.answerButton })[0]!.parentElement?.className).toBe(
      'eco-actions'
    );
  });

  it('explains every option after an answer and records only the outcome', () => {
    render(createElement(Assessment, { language: 'it' }));
    const first = screen.getAllByRole('article')[0]!;
    expect(first.querySelectorAll('.eco-assessment-options .eco-assessment-option')).toHaveLength(3);
    const wrongIndex = (answers['same-hash'] + 1) % 3;
    fireEvent.click(first.querySelectorAll('input[type=radio]')[wrongIndex]!);
    fireEvent.click(screen.getAllByRole('button', { name: assessmentUi.it.answerButton })[0]!);
    expect(first.querySelectorAll('.assess-why')).toHaveLength(3);
    expect(first.querySelector('.eco-assessment-feedback[data-correct=false] [role=status]')).toBeTruthy();
    expect(useStore.getState().assessment['same-hash']).toMatchObject({ correct: false });
    expect(Object.keys(useStore.getState().assessment['same-hash']!).sort()).toEqual(['at', 'correct']);
    expect(screen.getByText(assessmentUi.it.reviewIntro)).toBeDefined();
  });

  it('counts a correct answer and resets the progress', () => {
    render(createElement(Assessment, { language: 'en' }));
    const first = screen.getAllByRole('article')[0]!;
    fireEvent.click(first.querySelectorAll('input[type=radio]')[answers['same-hash']]!);
    fireEvent.click(screen.getAllByRole('button', { name: assessmentUi.en.answerButton })[0]!);
    expect(screen.getByText(assessmentUi.en.progress(1, exerciseIds.length, 1))).toBeDefined();
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: assessmentUi.en.resetButton }));
    });
    expect(screen.getByText(assessmentUi.en.progress(0, exerciseIds.length, 0))).toBeDefined();
    expect(exercises.en['same-hash'].options).toHaveLength(3);
  });
});

describe('GlossaryPage', () => {
  it('lists every term alphabetically and filters by search', () => {
    render(createElement(GlossaryPage, { language: 'en' }));
    expect(screen.getByText(`${glossaryIds.length} of ${glossaryIds.length} terms`)).toBeDefined();
    fireEvent.change(screen.getByLabelText('Search a term'), { target: { value: 'event 4625' } });
    expect(screen.getByText(`1 of ${glossaryIds.length} terms`)).toBeDefined();
    fireEvent.change(screen.getByLabelText('Search a term'), { target: { value: 'zzzz-no-match' } });
    expect(screen.getByText('No term found. Change the search or clear the filters.')).toBeDefined();
  });

  it('links a term back to the guide module that uses it', () => {
    render(createElement(GlossaryPage, { language: 'it' }));
    fireEvent.change(screen.getByLabelText('Cerca un termine'), { target: { value: 'Evento 4625' } });
    expect(screen.getByRole('link', { name: 'Attacchi online e difese' }).getAttribute('href')).toBe(
      '/guida/online-attacks/'
    );
  });
});
