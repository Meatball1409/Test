/**
 * Team-Status für die Sachbearbeitung: Techniker senden ihren Status selbst (E-Mail/Teams/Datei),
 * die Sachbearbeitung liest ihn in TechDesk ein. Kein Server – nur das, was der Techniker freigibt.
 */
import type { DocKind, MilesStatus, Settings, TravelDoc } from './types';

export interface StatusDoc { kind: DocKind; country?: string; expires?: string; validFrom?: string; number?: string }
export interface TeamStatus {
  v: 1;
  name: string;
  sentAt: string; // ISO
  docs: StatusDoc[];
  mm?: { status: MilesStatus; validUntil?: string; number?: string };
}

export const START = '---TECHDESK-STATUS---';
export const END = '---ENDE---';

/** Status aus den eigenen Daten – Fotos und Impfungen werden nie übertragen */
export function buildStatus(name: string, docs: TravelDoc[], s: Pick<Settings, 'mmStatus' | 'mmValidUntil' | 'mmNumber'>, opt: { numbers: boolean; mm: boolean }, now = new Date()): TeamStatus {
  const list = docs
    .filter((d) => d.kind === 'pass' || d.kind === 'ausweis' || d.kind === 'visum')
    .map((d) => ({ kind: d.kind, country: d.country || undefined, expires: d.expires || undefined, validFrom: d.validFrom || undefined, number: opt.numbers && d.number ? d.number : undefined }))
    .sort((a, b) => order(a.kind) - order(b.kind) || (a.expires ?? '').localeCompare(b.expires ?? ''));
  return {
    v: 1, name: name.trim(), sentAt: now.toISOString(), docs: list,
    mm: opt.mm && (s.mmStatus !== 'member' || s.mmValidUntil) ? { status: s.mmStatus, validUntil: s.mmValidUntil || undefined, number: opt.numbers && s.mmNumber ? s.mmNumber : undefined } : undefined,
  };
}
const order = (k: DocKind) => ({ pass: 0, ausweis: 1, visum: 2, impfpass: 3, sonstig: 4 }[k]);

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));

export function encodeStatus(st: TeamStatus): string {
  return `${START}\n${b64(JSON.stringify(st)).replace(/(.{60})/g, '$1\n').trim()}\n${END}`;
}

/** Alle Status-Blöcke aus eingefügtem Text (E-Mails, Teams) oder Dateien lesen */
export function decodeStatuses(text: string): TeamStatus[] {
  const out: TeamStatus[] = [];
  const t = text.trim();
  if (t.startsWith('{')) { try { const j = JSON.parse(t); if (valid(j)) out.push(j); } catch { /* weiter */ } }
  for (const m of text.matchAll(/---TECHDESK-STATUS---([\s\S]*?)---ENDE---/g)) {
    try {
      const j = JSON.parse(unb64(m[1].replace(/[^A-Za-z0-9+/=]/g, '')));
      if (valid(j)) out.push(j);
    } catch { /* beschädigt – überspringen */ }
  }
  return out;
}
const valid = (j: unknown): j is TeamStatus =>
  !!j && typeof j === 'object' && (j as TeamStatus).v === 1 && typeof (j as TeamStatus).name === 'string' && !!(j as TeamStatus).name && Array.isArray((j as TeamStatus).docs);

/** Lesbarer Text für die E-Mail – darunter der Block zum Einlesen */
export function statusMail(st: TeamStatus, labels: { kind: Record<DocKind, string>; mm: Record<MilesStatus, string> }): { subject: string; body: string } {
  const d = (iso?: string) => (iso ? iso.split('-').reverse().join('.') : '–');
  const lines = [`TechDesk-Status von ${st.name} (Stand ${d(st.sentAt.slice(0, 10))})`, ''];
  if (!st.docs.length) lines.push('Keine Reisedokumente hinterlegt.');
  for (const x of st.docs) lines.push(`- ${labels.kind[x.kind]}${x.country ? ` ${x.country}` : ''}: gültig bis ${d(x.expires)}${x.number ? ` (Nr. ${x.number})` : ''}`);
  if (st.mm) lines.push('', `Miles & More: ${labels.mm[st.mm.status]}${st.mm.validUntil ? `, gültig bis ${st.mm.validUntil.split('-').reverse().join('/')}` : ''}${st.mm.number ? ` (Nr. ${st.mm.number})` : ''}`);
  lines.push('', 'Zum Einlesen in TechDesk (Team-Status) – bitte nicht ändern:', encodeStatus(st));
  return { subject: `TechDesk-Status ${st.name}`, body: lines.join('\n') };
}

/** neuester Stand je Name */
export function mergeStatuses(current: TeamStatus[], incoming: TeamStatus[]): TeamStatus[] {
  const m = new Map(current.map((x) => [x.name.toLowerCase(), x]));
  for (const x of incoming) { const k = x.name.toLowerCase(); const c = m.get(k); if (!c || c.sentAt <= x.sentAt) m.set(k, x); }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
