import { describe, expect, it } from 'vitest';
import { addMonthsISO, docState, latestByDisease, parseVaccinations, tripDocIssues } from './traveldocs';
import type { TravelDoc } from './types';

const doc = (p: Partial<TravelDoc>): TravelDoc => ({ id: Math.random().toString(36), kind: 'pass', title: '', pages: [], createdAt: '', updatedAt: '', ...p });
const today = '2026-12-01';

describe('Reisedokumente', () => {
  it('Monate addieren (Monatsende)', () => {
    expect(addMonthsISO('2026-08-31', 6)).toBe('2027-02-28');
  });
  it('Status', () => {
    expect(docState('2026-11-30', today)).toBe('expired');
    expect(docState('2027-03-01', today)).toBe('soon');
    expect(docState('2030-01-01', today)).toBe('ok');
  });
  it('Pass muss 6 Monate über Reiseende gültig sein (außerhalb der Ausweis-Länder)', () => {
    const trip = { country: 'Indien', departure: '2027-01-10T08:00', return: '2027-01-20T18:00', title: '', destination: '' };
    const issues = tripDocIssues(trip, [doc({ kind: 'pass', expires: '2027-05-01' })]);
    expect(issues.map((i) => i.level)).toContain('warn');
    expect(issues.some((i) => /e-Visum|Visum/.test(i.text))).toBe(true);
  });
  it('Visum deckt Reise ab → kein Hinweis', () => {
    const trip = { country: 'Indien', departure: '2027-01-10T08:00', return: '2027-01-20T18:00', title: '', destination: '' };
    const issues = tripDocIssues(trip, [doc({ kind: 'pass', expires: '2032-01-01' }), doc({ kind: 'visum', country: 'Indien', expires: '2027-06-01' })]);
    expect(issues).toEqual([]);
  });
  it('EU-Reise: Personalausweis reicht', () => {
    const trip = { country: 'Frankreich', departure: '2027-01-10', return: '2027-01-12', title: '', destination: '' };
    expect(tripDocIssues(trip, [doc({ kind: 'ausweis', expires: '2027-02-01' })])).toEqual([]);
  });
});

describe('Impfpass', () => {
  it('Etiketten mit Datum', () => {
    const text = 'Boostrix Polio Ch.-B. AC123 12.03.2019 Dr. Müller\nStamaril 05.06.2015\nHavrix 1440 01.02.2018';
    const v = parseVaccinations(text, today);
    const tet = v.find((x) => x.disease === 'Tetanus')!;
    expect(tet.date).toBe('2019-03-12');
    expect(tet.until).toBe('2029-03-12');
    expect(v.find((x) => x.disease === 'Gelbfieber')?.until).toBeUndefined();
    expect(v.find((x) => x.disease === 'Hepatitis A')?.date).toBe('2018-02-01');
  });
  it('letzte Impfung je Krankheit', () => {
    const l = latestByDisease([{ id: '1', disease: 'Tetanus', date: '2010-01-01' }, { id: '2', disease: 'Tetanus', date: '2020-01-01' }]);
    expect(l).toHaveLength(1);
    expect(l[0].date).toBe('2020-01-01');
  });
});
