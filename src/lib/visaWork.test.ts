import { describe, expect, it } from 'vitest';
import { ALL, INFO, search, workFor, WORK } from './visa';

describe('Service-Einsatz (Arbeitsvisum)', () => {
  it('hat für jedes Land im Visa-Kompass eine Einschätzung', () => {
    const missing = [...new Set(ALL.map((d) => d.c))].filter((c) => !WORK[c]);
    expect(missing).toEqual([]);
    expect(Object.keys(WORK).filter((c) => !INFO[c])).toEqual([]);
  });
  it('Argentinien braucht ein Technikervisum, USA nicht', () => {
    expect(workFor('Argentinien').kind).toBe('work');
    expect(workFor('USA').kind).toBe('frei');
    expect(workFor('Frankreich').kind).toBe('eu');
  });
  it('unbekannte Länder: vor Reise klären', () => {
    expect(workFor('Atlantis').kind).toBe('pruefen');
  });
  it('Filter zeigt nur Länder mit Visum für Service-Einsatz', () => {
    const r = search('', 'work', new Set());
    expect(r.some((d) => d.c === 'Argentinien')).toBe(true);
    expect(r.some((d) => d.c === 'USA')).toBe(false);
  });
});
