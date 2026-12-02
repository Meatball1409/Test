import Dexie, { type Table } from 'dexie';
import type { TeamStatus } from './lib/teamStatus';
import { useLiveQuery } from 'dexie-react-hooks';
import { todayISO } from './lib/dates';
import { BEST_PRACTICE_IDS, DEFAULT_SNIPPETS } from './lib/snippets';
import { DEFAULT_SETTINGS, type CalendarEvent, type ServiceReport, type Settings, type Snippet, type TimeEntry, type TravelDoc, type Trip } from './lib/types';

class TechDeskDB extends Dexie {
  events!: Table<CalendarEvent, string>;
  times!: Table<TimeEntry, string>;
  snippets!: Table<Snippet, string>;
  reports!: Table<ServiceReport, string>;
  trips!: Table<Trip, string>;
  settings!: Table<Settings, string>;
  meta!: Table<{ key: string; value: unknown }, string>;
  docs!: Table<TravelDoc, string>;
  team!: Table<TeamStatus & { id: string }, string>;
  constructor() {
    super('techdesk');
    this.version(1).stores({
      events: 'id, startDate, endDate, type',
      times: 'id, date, kind',
      snippets: 'id, category, title',
      reports: 'id, updatedAt, customer',
      trips: 'id, departure',
      settings: 'id',
    });
    // v2: Metadaten für den Abgleich (Besitzer des lokalen Speichers, Stand)
    this.version(2).stores({ meta: 'key' });
    // v3: Reisedokumente (Pass, Visum, Impfpass) – nur lokal, nicht in der Sicherungsdatei
    this.version(3).stores({ docs: 'id, kind, expires' });
    // v4: Team-Status (nur auf dem Gerät der Sachbearbeitung, nicht in der Sicherung)
    this.version(4).stores({ team: 'id, name' });
    this.on('populate', (tx) => {
      tx.table('snippets').bulkAdd(DEFAULT_SNIPPETS);
      tx.table('settings').add({ ...DEFAULT_SETTINGS, overtimeStartDate: todayISO() });
    });
  }
}

export const db = new TechDeskDB();

/**
 * Wird die Datenbank auf eine neue Version umgestellt, müssen alle offenen Tabs loslassen.
 * - Alte Tabs: Verbindung schließen und neu laden (holt die neue App-Version).
 * - Dieser Tab: Wenn ein anderer Tab blockiert, Hinweis anzeigen statt still zu hängen.
 */
db.on('versionchange', () => {
  db.close();
  if (document.visibilityState === 'visible') location.reload();
  else document.addEventListener('visibilitychange', () => location.reload(), { once: true });
  return false;
});
db.on('blocked', () => {
  window.dispatchEvent(new CustomEvent('techdesk-storage', { detail: 'blocked' }));
});

/** Prüft beim Start, ob der Gerätespeicher funktioniert (Schreiben + Lesen) */
export const BLOCKED_MSG = 'blockiert – ein anderer TechDesk-Tab oder die installierte App ist noch offen';
export async function storageSelfTest(timeoutMs = 5000): Promise<string | null> {
  const test = (async () => {
    await db.open();
    await db.meta.put({ key: '__selftest', value: Date.now() });
    await db.meta.delete('__selftest');
    return null;
  })().catch((e: Error) => `${e.name}: ${e.message}`);
  const timeout = new Promise<string>((r) => setTimeout(() => r(BLOCKED_MSG), timeoutMs));
  return Promise.race([test, timeout]);
}

export function useSettings(): Settings {
  const s = useLiveQuery(() => db.settings.get('main'), []);
  return { ...DEFAULT_SETTINGS, ...s };
}

export async function saveSettings(patch: Partial<Settings>) {
  const cur = (await db.settings.get('main')) ?? DEFAULT_SETTINGS;
  await db.settings.put({ ...cur, ...patch, id: 'main' });
}

const TABLES = ['events', 'times', 'snippets', 'reports', 'trips', 'settings'] as const;

export async function getMeta<T>(k: string): Promise<T | undefined> {
  return (await db.meta.get(k))?.value as T | undefined;
}
export async function setMeta(k: string, value: unknown) {
  await db.meta.put({ key: k, value });
}

/** Alle Daten dieses Geräts löschen und Standardvorlagen neu anlegen (z. B. beim Abmelden) */
export async function wipeLocal() {
  await db.transaction('rw', [...TABLES.map((t) => db.table(t)), db.meta, db.docs, db.team], async () => {
    for (const t of TABLES) await db.table(t).clear();
    await db.docs.clear();
    await db.team.clear();
    await db.meta.clear();
    await db.snippets.bulkAdd(DEFAULT_SNIPPETS);
    await db.settings.add({ ...DEFAULT_SETTINGS, overtimeStartDate: todayISO() });
  });
}

/** Datenschutz: alles von diesem Gerät entfernen – Datenbank, Zwischenspeicher der App, Demo-Daten und Einstellungen im Browser */
export async function wipeAllData() {
  await wipeLocal();
  try { localStorage.clear(); sessionStorage.clear(); } catch { /* egal */ }
  try { if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k); } catch { /* egal */ }
  try { for (const r of (await navigator.serviceWorker?.getRegistrations()) ?? []) await r.unregister(); } catch { /* egal */ }
}

export async function exportAll(): Promise<string> {
  const data: Record<string, unknown[]> = {};
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  return JSON.stringify({ app: 'techdesk', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
}

/** mode 'merge' fügt hinzu/überschreibt gleiche IDs, 'replace' ersetzt alles */
export async function importAll(json: string, mode: 'merge' | 'replace') {
  const parsed = JSON.parse(json);
  if (parsed?.app !== 'techdesk' || !parsed.data) throw new Error('Keine gültige TechDesk-Sicherung');
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      const rows = parsed.data[t];
      if (!Array.isArray(rows)) continue;
      if (mode === 'replace') await db.table(t).clear();
      await db.table(t).bulkPut(rows);
    }
  });
}

/** Nur Vorlagen teilen (für Kollegen) */
export async function exportSnippets(): Promise<string> {
  return JSON.stringify({ app: 'techdesk', version: 1, exportedAt: new Date().toISOString(), data: { snippets: await db.snippets.toArray() } }, null, 2);
}

/** Einmalig: Bundesland auf Bayern setzen (alle Kollegen sind in Bayern angestellt). Ohne Schema-Änderung. */
export async function migrateDefaults() {
  // Reste der früheren Anmeldung/Server-Synchronisation entfernen (es gibt keinen TechDesk-Server mehr)
  await db.meta.bulkDelete(['dek', 'hashes', 'initialized', 'lastPull', 'lastSync', 'owner']).catch(() => {});
  try { Object.keys(localStorage).filter((k) => k.startsWith('sb-')).forEach((k) => localStorage.removeItem(k)); } catch { /* egal */ }
  // Einmalig: Firmen-Confluence eintragen, falls noch keine Adresse gesetzt ist
  if (!(await getMeta<boolean>('migrated-confluence'))) {
    const cur = await db.settings.get('main');
    if (cur && !cur.confluenceUrl) await db.settings.put({ ...cur, confluenceUrl: DEFAULT_SETTINGS.confluenceUrl });
    await setMeta('migrated-confluence', true);
  }
  // Einmalig: MuKnows-Standardadresse eintragen, sobald eine festgelegt ist (eigene Adressen bleiben)
  if (DEFAULT_SETTINGS.muknowsUrl && !(await getMeta<boolean>('migrated-muknows'))) {
    const cur = await db.settings.get('main');
    if (cur && !cur.muknowsUrl) await db.settings.put({ ...cur, muknowsUrl: DEFAULT_SETTINGS.muknowsUrl });
    await setMeta('migrated-muknows', true);
  }
  // Einmalig: neue Best-Practice-Textbausteine ergänzen (vorhandene und eigene bleiben unverändert)
  if (!(await getMeta<boolean>('snippets-bp-1'))) {
    const have = new Set(await db.snippets.toCollection().primaryKeys());
    await db.snippets.bulkAdd(DEFAULT_SNIPPETS.filter((x) => BEST_PRACTICE_IDS.includes(x.id) && !have.has(x.id)));
    await setMeta('snippets-bp-1', true);
  }
  // Einmalig: beim Testen übernommene MuKnows-Variante zurücksetzen – MuKnows nimmt keine Fragen per Link an
  if (!(await getMeta<boolean>('muknows-query-reset'))) {
    const cur = await db.settings.get('main');
    if (cur?.muknowsQueryUrl) await db.settings.put({ ...cur, muknowsQueryUrl: '' });
    await setMeta('muknows-query-reset', true);
  }
  // Einmalig: Firmen-OneDrive mit direkter Suche eintragen (eigene Adressen bleiben)
  if (!(await getMeta<boolean>('onedrive-search-1'))) {
    const cur = await db.settings.get('main');
    if (cur) {
      const patch: Partial<typeof cur> = {};
      if (!cur.oneDriveUrl || cur.oneDriveUrl === 'https://www.office.com/launch/onedrive') patch.oneDriveUrl = DEFAULT_SETTINGS.oneDriveUrl;
      if (!cur.oneDriveQueryUrl) patch.oneDriveQueryUrl = DEFAULT_SETTINGS.oneDriveQueryUrl;
      if (Object.keys(patch).length) await db.settings.put({ ...cur, ...patch });
    }
    await setMeta('onedrive-search-1', true);
  }
  if (await getMeta<boolean>('migrated-by')) return;
  const cur = await db.settings.get('main');
  if (cur && cur.state === 'BW') await db.settings.put({ ...cur, state: 'BY' });
  await setMeta('migrated-by', true);
}
