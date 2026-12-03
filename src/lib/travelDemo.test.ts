import { describe, expect, it } from 'vitest';
import { demoTripEvents, demoTrips, isDemoTrip } from './travelDemo';
import { rateFor, stagesOf, tripCosts } from './travel';
import { DEFAULT_SETTINGS } from './types';

const TODAY = '2026-12-03';

describe('Demo für Reiseplanung und Reisekostenabrechnung', () => {
  const trips = demoTrips(TODAY);

  it('nur Demo-IDs, eindeutige Beleg-IDs', () => {
    expect(trips).toHaveLength(3);
    expect(trips.every(isDemoTrip)).toBe(true);
    expect(isDemoTrip({ id: 'abc' })).toBe(false);
    const ids = trips.flatMap((t) => t.expenses.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('eine anstehende und zwei vergangene Reisen relativ zu heute', () => {
    expect(trips.filter((t) => t.return.slice(0, 10) >= TODAY)).toHaveLength(1);
    expect(trips.filter((t) => t.return.slice(0, 10) < TODAY)).toHaveLength(2);
    for (const t of trips) expect(t.departure < t.return).toBe(true);
  });

  it('alle Länder haben eine Pauschale, gestellte Mahlzeiten liegen in der Reise', () => {
    for (const t of trips) {
      for (const st of stagesOf(t)) expect(rateFor(st, DEFAULT_SETTINGS).source).not.toBe('fehlt');
      for (const day of Object.keys(t.meals ?? {})) {
        expect(day >= t.departure.slice(0, 10) && day <= t.return.slice(0, 10)).toBe(true);
      }
    }
  });

  it('Abrechnung rechnet: Verpflegung, Kilometer, Belege in EUR und Fremdwährung', () => {
    const [toronto, bremerhaven, lyon] = trips.map((t) => tripCosts(t, DEFAULT_SETTINGS));
    expect(toronto.meals.net).toBeGreaterThan(0);
    expect(toronto.foreign).toEqual({ CAD: 64.5 });
    expect(bremerhaven.mileage).toBe(372); // 1240 km × 0,30 €
    expect(bremerhaven.expenses).toBe(302.8);
    expect(bremerhaven.meals.deductions).toBeGreaterThan(0);
    expect(lyon.foreign).toEqual({ CHF: 452 });
    expect(lyon.meals.days.some((d) => d.rate.country === 'Schweiz')).toBe(true);
  });

  it('Kalendereinträge passen zu den Reisen', () => {
    const ev = demoTripEvents(trips);
    expect(ev.map((e) => e.id)).toEqual(trips.map((t) => 'trip-' + t.id));
    expect(ev.every((e) => e.type === 'reise' && e.notes?.includes('Demo-Daten'))).toBe(true);
  });
});
