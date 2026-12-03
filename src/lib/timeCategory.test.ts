import { describe, expect, it } from 'vitest';
import { applyCategory, applyKind, categoryOf, categorySummary, dayWork, placeOf, summarizeDay } from './time';
import { DEFAULT_SETTINGS, TIME_CATEGORIES, type TimeEntry } from './types';

const s = { ...DEFAULT_SETTINGS, breakMode: 'manuell' as const };
const e = (x: Partial<TimeEntry>): TimeEntry => ({ id: Math.random().toString(36), date: '2026-12-01', kind: 'arbeit', ...x });

describe('Kategorie (intern) wie in FSM', () => {
  it('hat alle 13 Kategorien in FSM-Reihenfolge', () => {
    expect(Object.values(TIME_CATEGORIES)).toEqual(['Pause', 'Zeitausgleich', 'Einsatznachbereitung', 'Schulung', 'Unterstützung helpdesk', 'Büro',
      'bezahlter Sonderurlaub', 'Einsatzvorbereitung', 'Verkaufsunterstützung', 'Krank', 'Stand by', 'Unterstützung andere Abteilungen', 'Urlaub']);
  });
  it('Abwesenheiten und Stand by legen die Art fest – und umgekehrt', () => {
    expect(applyCategory(e({}), 'urlaub').kind).toBe('urlaub');
    expect(applyCategory(e({}), 'zeitausgleich').kind).toBe('gleittag');
    expect(applyCategory(e({}), 'sonderurlaub').kind).toBe('sonderurlaub');
    expect(applyCategory(e({}), 'standby').kind).toBe('bereitschaft');
    expect(applyCategory(e({ kind: 'urlaub', category: 'urlaub' }), 'buero')).toMatchObject({ kind: 'arbeit', category: 'buero' });
    expect(applyKind(e({ category: 'schulung' }), 'reise').category).toBe('schulung');
    expect(applyKind(e({ category: 'urlaub', kind: 'urlaub' }), 'arbeit').category).toBeUndefined();
    expect(categoryOf(e({ kind: 'krank' }))).toBe('krank');
  });
  it('Pause zählt nicht als Arbeitszeit, sondern als Lücke', () => {
    const day = [e({ start: '08:00', end: '12:00', category: 'buero' }), e({ start: '12:00', end: '12:30', category: 'pause' }), e({ start: '12:30', end: '16:30', category: 'buero' })];
    const w = dayWork(day, s);
    expect(w.worked).toBe(8 * 60);
    expect(w.gaps).toBe(30);
  });
  it('bezahlter Sonderurlaub schreibt das Soll gut wie Urlaub', () => {
    const d = summarizeDay('2026-12-01', [e({ kind: 'sonderurlaub' })], DEFAULT_SETTINGS);
    expect(d.diff).toBe(0);
  });
  it('Auswertung nach Kategorie und Arbeitsort', () => {
    const entries = [
      e({ start: '08:00', end: '12:00', category: 'buero', place: 'homeoffice' }),
      e({ start: '13:00', end: '15:00', category: 'schulung' }),
      e({ date: '2026-12-02', kind: 'kunde', start: '08:00', end: '16:00' }),
      e({ date: '2026-12-03', kind: 'urlaub' }),
    ];
    const r = categorySummary('2026-12-01', '2026-12-31', entries, s, { _kunde: 'Kundeneinsatz', _reise: 'Reisezeit', ...TIME_CATEGORIES, _ohne: 'Ohne Kategorie' });
    expect(r.rows.map((x) => [x.label, x.minutes, x.days])).toEqual([['Kundeneinsatz', 480, 1], ['Schulung', 120, 1], ['Büro', 240, 1], ['Urlaub', 0, 1]]);
    expect(r.homeoffice).toEqual({ minutes: 240, days: 1 });
    expect(r.firma).toEqual({ minutes: 120, days: 1 });
    expect(placeOf(e({ kind: 'kunde' }))).toBeUndefined();
  });
});
