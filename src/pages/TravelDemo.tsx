/** Demo für Reiseplanung und Reisekostenabrechnung: Beispielreisen anlegen und wieder entfernen */
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useToast } from '../components';
import { db } from '../db';
import { todayISO } from '../lib/dates';
import { DEMO_PREFIX, demoTripEvents, demoTrips, isDemoTrip } from '../lib/travelDemo';
import type { Trip } from '../lib/types';
import { resetMailDemo } from '../mailSync';

export async function loadTravelDemo(): Promise<number> {
  const trips = demoTrips(todayISO());
  await db.transaction('rw', [db.trips, db.events], async () => {
    await db.trips.bulkPut(trips);
    await db.events.bulkPut(demoTripEvents(trips));
  });
  return trips.length;
}

export async function removeTravelDemo(): Promise<number> {
  const ids = (await db.trips.toArray()).filter(isDemoTrip).map((t) => t.id);
  await db.transaction('rw', [db.trips, db.events], async () => {
    await db.trips.bulkDelete(ids);
    await db.events.bulkDelete(ids.map((id) => 'trip-' + id));
  });
  await resetMailDemo();
  return ids.length;
}

const useDemoCount = () => useLiveQuery(async () => (await db.trips.toArray()).filter(isDemoTrip).length, []) ?? 0;

/** Knopf zum Anlegen (oder Entfernen, wenn schon vorhanden) */
export function TravelDemoButton({ className = 'btn' }: { className?: string }) {
  const n = useDemoCount();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<number>, msg: (k: number) => string) => {
    setBusy(true);
    try { toast(msg(await f())); } catch (e) { toast('Fehler: ' + (e as Error).message); } finally { setBusy(false); }
  };
  return n
    ? <button className={className} disabled={busy} onClick={() => run(removeTravelDemo, (k) => `${k} Demo-Reisen entfernt`)}>Demo-Reisen entfernen</button>
    : <button className={className} disabled={busy} onClick={() => run(loadTravelDemo, (k) => `${k} Demo-Reisen angelegt`)}>Demo-Reisen anlegen</button>;
}

/** Hinweis bei Demo-Reisen in Listen und im Editor */
export function DemoTag({ t }: { t: Pick<Trip, 'id'> }) {
  return t.id.startsWith(DEMO_PREFIX) ? <span className="tag warn demo-tag">Demo</span> : null;
}

/** Einstellungen: Demo für Reisen */
export function TravelDemoSettingsCard() {
  const n = useDemoCount();
  return (
    <section className="card">
      <h2>Reisen – Demo {n > 0 && <span className="tag warn">aktiv</span>}</h2>
      <p className="muted small">Legt drei erfundene Reisen an, um Reiseplanung und Reisekostenabrechnung zu zeigen oder auszuprobieren: eine anstehende Reise nach Kanada, eine Dienstfahrt im Inland mit Privat-PKW und eine Reise über Frankreich und die Schweiz – mit Hotel, Buchungen, gestellten Mahlzeiten, Belegen in Fremdwährung und Kalendereinträgen.</p>
      <p className="muted small">Eigene Reisen bleiben unberührt. „Demo-Reisen entfernen“ löscht nur die Demo-Reisen und ihre Kalendereinträge.</p>
      {n > 0 && <p className="small">{n} Demo-Reisen auf diesem Gerät.</p>}
      <div className="row wrap"><TravelDemoButton className="btn primary" /></div>
    </section>
  );
}
