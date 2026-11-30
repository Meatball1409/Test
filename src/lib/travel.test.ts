import { describe, expect, it } from 'vitest';
import { citiesOf, mealAllowance, rateFor, stagesOf } from './travel';
import { DEFAULT_SETTINGS, type Trip } from './types';

const S = DEFAULT_SETTINGS; // Inland 28 / 14
const trip = (p: Partial<Trip>): Trip => ({
  id: 't', title: 'x', customer: 'c', destination: 'd', country: 'Deutschland', departure: '2026-12-01T06:00', return: '2026-12-04T20:00',
  transport: 'flug', km: 0, breakfasts: 0, lunches: 0, dinners: 0, expenses: [], ...p,
});

describe('Verpflegungspauschalen weltweit (BMF 2026)', () => {
  it('Länderwerte und Städte aus der Tabelle, Inland aus den Einstellungen', () => {
    expect(rateFor({ country: 'Frankreich' }, S)).toMatchObject({ full: 53, partial: 36, source: 'bmf' });
    expect(rateFor({ country: 'Frankreich', city: 'Paris und Umland' }, S)).toMatchObject({ full: 58, partial: 39, source: 'bmf-stadt' });
    expect(rateFor({ country: 'USA', city: 'New York City' }, S)).toMatchObject({ full: 66, partial: 44 });
    expect(rateFor({ country: 'usa' }, S)).toMatchObject({ full: 59, partial: 40 });
    expect(rateFor({ country: 'Dubai' }, S)).toMatchObject({ full: 81, partial: 54, country: 'VAE' }); // Alias
    expect(rateFor({ country: 'Deutschland' }, S)).toMatchObject({ full: 28, partial: 14, source: 'inland' });
    expect(rateFor({ country: 'Atlantis' }, S)).toMatchObject({ source: 'fehlt', full: 0 });
    expect(rateFor({ country: 'Atlantis', full: 50, partial: 33 }, S)).toMatchObject({ source: 'eigen', full: 50 });
    expect(citiesOf('Indien')).toContain('Mumbai');
  });

  it('eine Reise USA: An-/Rückreisetag Teil-, Zwischentage volle Pauschale', () => {
    const m = mealAllowance(trip({ country: 'USA' }), S);
    expect(m.days.map((d) => d.amount)).toEqual([40, 59, 59, 40]);
    expect(m.net).toBe(198);
  });

  it('mehrere Länder: Tag gilt für das Land vor 24 Uhr, Rückreisetag = letztes Auslandsland', () => {
    const t = trip({
      departure: '2026-12-01T06:00', return: '2026-12-06T21:00',
      stages: [
        { id: 'a', from: '2026-12-01', country: 'Frankreich', city: 'Paris und Umland' },
        { id: 'b', from: '2026-12-03', country: 'Spanien', city: 'Madrid' }, // Weiterreise am 03.12.
        { id: 'c', from: '2026-12-05', country: 'Portugal' },
      ],
    });
    const m = mealAllowance(t, S);
    expect(m.days.map((d) => [d.date.slice(8), d.rate.country, d.rate.city ?? '', d.amount])).toEqual([
      ['01', 'Frankreich', 'Paris und Umland', 39], // Anreisetag
      ['02', 'Frankreich', 'Paris und Umland', 58],
      ['03', 'Spanien', 'Madrid', 42], // Reisetag zwischen Ländern: Land vor 24 Uhr
      ['04', 'Spanien', 'Madrid', 42],
      ['05', 'Portugal', '', 32],
      ['06', 'Portugal', '', 21], // Rückreisetag: letzter Ort im Ausland
    ]);
    expect(m.gross).toBe(39 + 58 + 42 + 42 + 32 + 21);
  });

  it('gestellte Mahlzeiten je Tag mit der Pauschale des jeweiligen Landes', () => {
    const t = trip({
      country: 'Schweiz', stages: [{ id: 'a', from: '2026-12-01', country: 'Schweiz' }, { id: 'b', from: '2026-12-03', country: 'Österreich' }],
      meals: { '2026-12-02': { b: true }, '2026-12-03': { b: true, d: true }, '2026-12-04': { b: true, l: true, d: true } },
    });
    const m = mealAllowance(t, S);
    expect(m.days.map((d) => d.deduction)).toEqual([0, 14, 30, 33]); // CH 70×20 %; AT 50×60 %; Rückreisetag max. 33
    expect(m.net).toBe(47 + 70 + 50 + 33 - 14 - 30 - 33);
  });

  it('Land ohne Tabellenwert wird gemeldet; eigener Betrag zählt', () => {
    expect(mealAllowance(trip({ country: 'Atlantis' }), S).missing).toEqual(['Atlantis']);
    const own = mealAllowance(trip({ stages: [{ id: 'a', from: '2026-12-01', country: 'Atlantis', full: 50, partial: 30 }] }), S);
    expect(own.missing).toEqual([]);
    expect(own.net).toBe(30 + 50 + 50 + 30);
  });

  it('ältere Reisen: eine Auslandspauschale je Reise bleibt gültig', () => {
    const t = trip({ country: 'Atlantis', mealFullOverride: 44, mealPartialOverride: 29 });
    expect(stagesOf(t)[0]).toMatchObject({ full: 44, partial: 29 });
    expect(mealAllowance(t, S).net).toBe(29 + 44 + 44 + 29);
  });
});
