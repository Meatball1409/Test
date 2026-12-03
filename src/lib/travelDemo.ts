/**
 * Demo für Reiseplanung und Reisekostenabrechnung: erfundene Reisen für Präsentationen und zum Ausprobieren.
 * Alle Demo-Reisen haben IDs mit „demo-“ und lassen sich gezielt wieder entfernen – eigene Reisen bleiben unberührt.
 */
import { addDays } from './dates';
import type { CalendarEvent, Trip } from './types';

export const DEMO_PREFIX = 'demo-';
export const isDemoTrip = (t: Pick<Trip, 'id'>) => t.id.startsWith(DEMO_PREFIX);

/** Drei Reisen relativ zu heute: eine anstehende Auslandsreise, eine vergangene im Inland, eine vergangene über zwei Länder */
export function demoTrips(today: string): Trip[] {
  const d = (n: number) => addDays(today, n);
  const toronto: Trip = {
    id: 'demo-toronto', title: 'Inbetriebnahme Toronto (Demo)', customer: 'Northern Foods Inc.',
    destination: '1200 Bay Street, Toronto', country: 'Kanada',
    departure: `${d(10)}T07:15`, return: `${d(15)}T19:40`, transport: 'flug',
    hotel: 'Hotel Harbourfront, Toronto', bookingRefs: 'LH 470 / LH 471 · Hotel 77120', contactOnSite: 'J. Smith, +1 416 555 0100',
    km: 0, breakfasts: 0, lunches: 0, dinners: 0,
    stages: [{ id: 'demo-st1', from: d(10), country: 'Kanada', city: 'Toronto' }],
    meals: { [d(11)]: { b: true }, [d(12)]: { b: true, l: true }, [d(13)]: { b: true } },
    expenses: [
      { id: 'demo-x1', date: d(10), category: 'Taxi / ÖPNV', amount: 64.5, currency: 'CAD', note: 'Flughafen → Hotel' },
    ],
    notes: 'Demo-Reise: Hotel und Flüge sind gebucht. eTA für Kanada prüfen.',
  };
  const bremerhaven: Trip = {
    id: 'demo-bremerhaven', title: 'Service Bremerhaven (Demo)', customer: 'Nordsee Fisch KG',
    destination: 'Hafenweg 8, 27572 Bremerhaven', country: 'Deutschland',
    departure: `${d(-18)}T05:30`, return: `${d(-16)}T20:15`, transport: 'auto',
    hotel: 'Hotel Am Hafen, Bremerhaven', contactOnSite: 'Herr Petersen (Produktionsleitung)',
    km: 1240, breakfasts: 0, lunches: 0, dinners: 0,
    meals: { [d(-17)]: { b: true }, [d(-16)]: { b: true } },
    expenses: [
      { id: 'demo-x2', date: d(-17), category: 'Hotel', amount: 238, currency: 'EUR', note: '2 Nächte ohne Frühstück' },
      { id: 'demo-x3', date: d(-17), category: 'Parken', amount: 18, currency: 'EUR' },
      { id: 'demo-x4', date: d(-16), category: 'Bewirtung', amount: 46.8, currency: 'EUR', note: 'Mittagessen mit Kunde' },
    ],
  };
  const lyon: Trip = {
    id: 'demo-lyon', title: 'Wartung Lyon und Genf (Demo)', customer: 'Fromagerie Alpine SA',
    destination: 'Lyon / Genf', country: 'Frankreich',
    departure: `${d(-40)}T06:40`, return: `${d(-36)}T22:05`, transport: 'flug',
    hotel: 'Novotel Lyon Confluence · Ibis Genève Centre', bookingRefs: 'LH 1076 / LX 1069 · Sixt 9921-4410',
    km: 0, breakfasts: 0, lunches: 0, dinners: 0,
    stages: [
      { id: 'demo-st2', from: d(-40), country: 'Frankreich', city: 'Lyon' },
      { id: 'demo-st3', from: d(-38), country: 'Schweiz', city: 'Genf' },
    ],
    meals: { [d(-39)]: { b: true }, [d(-38)]: { b: true }, [d(-37)]: { b: true, d: true } },
    expenses: [
      { id: 'demo-x5', date: d(-40), category: 'Mietwagen', amount: 186.4, currency: 'EUR' },
      { id: 'demo-x6', date: d(-39), category: 'Tanken', amount: 72.1, currency: 'EUR' },
      { id: 'demo-x7', date: d(-38), category: 'Maut', amount: 40, currency: 'CHF', note: 'Vignette Schweiz' },
      { id: 'demo-x8', date: d(-37), category: 'Hotel', amount: 412, currency: 'CHF', note: '2 Nächte' },
    ],
  };
  return [toronto, bremerhaven, lyon];
}

/** Kalendereinträge zu den Demo-Reisen (gleiche Form wie „In Kalender eintragen“) */
export function demoTripEvents(trips: Trip[]): CalendarEvent[] {
  return trips.map((t) => ({
    id: 'trip-' + t.id, tripId: t.id, type: 'reise', title: t.title,
    startDate: t.departure.slice(0, 10), endDate: t.return.slice(0, 10), customer: t.customer, location: t.destination,
    notes: [t.hotel && `Hotel: ${t.hotel}`, t.bookingRefs && `Buchungen: ${t.bookingRefs}`, t.contactOnSite && `Kontakt: ${t.contactOnSite}`, 'Demo-Daten'].filter(Boolean).join('\n'),
  }));
}
