/** Schnellzugriff auf der Startseite: frei einrichtbar (TechDesk-Bereiche und eigene Links) */
export type QuickIcon = 'report' | 'copy' | 'plane' | 'clock' | 'book' | 'card' | 'chip' | 'cloud' | 'calendar' | 'globe' | 'folder' | 'spark' | 'link' | 'star' | 'wrench' | 'trend';
export type QuickTile =
  | { id: string; kind: 'builtin'; key: BuiltinKey }
  | { id: string; kind: 'link'; title: string; sub?: string; url: string; icon: QuickIcon };

export type BuiltinKey = 'copilot' | 'bericht' | 'fsmtext' | 'reise' | 'zeit' | 'confluence' | 'milesmore' | 'dokumente' | 'simulation'
  | 'onedrive' | 'kalender' | 'reisekosten' | 'visa' | 'muknows' | 'msb';

export interface BuiltinDef { title: string; sub: string; icon: QuickIcon; route?: [string, string?]; urlKey?: 'confluenceUrl' | 'mmUrl' | 'simUrl' | 'oneDriveUrl' | 'muknowsUrl' | 'msbUrl' | 'copilotUrl' }
export const BUILTINS: Record<BuiltinKey, BuiltinDef> = {
  bericht: { title: 'Servicebericht', sub: 'neu anlegen', icon: 'report', route: ['berichte', 'neu'] },
  fsmtext: { title: 'FSM-Textvorlage', sub: 'kopieren & einfügen', icon: 'copy', route: ['texte'] },
  reise: { title: 'Reise', sub: 'planen', icon: 'plane', route: ['reisen', 'neu'] },
  zeit: { title: 'Zeit', sub: 'eintragen', icon: 'clock', route: ['zeit', 'neu'] },
  confluence: { title: 'Confluence', sub: 'Wissen öffnen', icon: 'book', urlKey: 'confluenceUrl' },
  milesmore: { title: 'Miles & More', sub: 'App öffnen', icon: 'card', urlKey: 'mmUrl' },
  dokumente: { title: 'Reisedokumente', sub: 'Pass & Visa', icon: 'card', route: ['dokumente'] },
  simulation: { title: 'Simulation', sub: 'Jenkins', icon: 'chip', urlKey: 'simUrl' },
  onedrive: { title: 'OneDrive', sub: 'Dateien öffnen', icon: 'cloud', urlKey: 'oneDriveUrl' },
  kalender: { title: 'Kalender', sub: 'Monatsansicht', icon: 'calendar', route: ['kalender'] },
  reisekosten: { title: 'Reisekosten', sub: 'abrechnen', icon: 'trend', route: ['reisekosten'] },
  visa: { title: 'Visa-Kompass', sub: 'Einreise prüfen', icon: 'globe', route: ['visa'] },
  muknows: { title: 'MuKnows', sub: 'KI-Suche öffnen', icon: 'spark', urlKey: 'muknowsUrl' },
  msb: { title: 'Software Board', sub: 'Maschinensoftware', icon: 'chip', urlKey: 'msbUrl' },
  copilot: { title: 'Copilot', sub: 'Microsoft KI', icon: 'spark', urlKey: 'copilotUrl' },
};

export const DEFAULT_QUICK: BuiltinKey[] = ['bericht', 'fsmtext', 'reise', 'zeit', 'confluence', 'milesmore', 'dokumente', 'simulation'];
export const defaultQuick = (): QuickTile[] => DEFAULT_QUICK.map((key) => ({ id: 'b-' + key, kind: 'builtin', key }));

/** gespeicherte Liste oder Standard; unbekannte Einträge fallen weg */
export function quickTiles(saved: QuickTile[] | undefined): QuickTile[] {
  if (!Array.isArray(saved)) return defaultQuick();
  return saved.filter((t) => (t.kind === 'builtin' ? t.key in BUILTINS : t.kind === 'link' && !!t.url && !!t.title));
}

/** Link-Adresse prüfen: https immer; http nur für interne Rechnernamen ohne Punkt (z. B. muwo-syn-buildm:8080) */
export function tileUrl(raw: string): string | null {
  let t = raw.trim();
  if (!t) return null;
  if (/^(javascript|data|vbscript|file|blob):/i.test(t)) return null;
  if (!/^[a-z]+:\/\//i.test(t)) t = (/^[^/.:]+(:\d+)?(\/|$)/.test(t) ? 'http://' : 'https://') + t;
  try {
    const u = new URL(t);
    if (u.protocol === 'https:' || (u.protocol === 'http:' && !u.hostname.includes('.'))) return u.href;
  } catch { /* ungültig */ }
  return null;
}

export const moveTile = (list: QuickTile[], i: number, d: -1 | 1): QuickTile[] => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const n = [...list]; [n[i], n[j]] = [n[j], n[i]];
  return n;
};
