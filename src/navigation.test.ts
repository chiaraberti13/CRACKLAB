import { describe, expect, it } from 'vitest';
import { ALL_SEGMENTS, ROUTE_ALIASES, SECTIONS, SECTION_PATH, hrefFor, parsePath } from './navigation';

describe('navigation', () => {
  it('maps every canonical section path to its section', () => {
    for (const section of SECTIONS) {
      expect(parsePath('/' + SECTION_PATH[section] + (SECTION_PATH[section] ? '/' : '')).page).toBe(section);
    }
  });

  it('keeps every legacy path working through the alias table', () => {
    expect(parsePath('/prova/').page).toBe('tools');
    expect(parsePath('/progetta/').page).toBe('tools');
    expect(parsePath('/capisci/salt/')).toEqual({ page: 'labs', item: 'salt' });
    expect(parsePath('/studia/online-attacks')).toEqual({ page: 'guide', item: 'online-attacks' });
    expect(parsePath('/simula/stolen-forum-db/')).toEqual({ page: 'simulate', item: 'stolen-forum-db' });
    for (const [legacy, section] of Object.entries(ROUTE_ALIASES)) {
      expect(parsePath('/' + legacy + '/').page).toBe(section);
    }
  });

  it('keeps the optional breach check separate and unknown paths harmless', () => {
    expect(parsePath('/hibp/').page).toBe('hibp');
    expect(parsePath('/non-esiste/').page).toBe('unknown');
    expect(parsePath('/').page).toBe('overview');
  });

  it('builds canonical hrefs and pre-renders every segment', () => {
    expect(hrefFor('overview')).toBe('/');
    expect(hrefFor('labs')).toBe('/laboratori/');
    expect(hrefFor('guide', 'online-attacks')).toBe('/guida/online-attacks/');
    expect(new Set(ALL_SEGMENTS).size).toBe(ALL_SEGMENTS.length);
    expect(ALL_SEGMENTS).toEqual(expect.arrayContaining(['capisci', 'progetta', 'studia', 'guida', 'verifica']));
  });
});
