/**
 * Firmen-Links als „Link-Paket“ (JSON-Datei).
 *
 * Interne Adressen (Confluence, OneDrive, MuKnows, Software Board, Dokumenten-Portal, Simulation,
 * Sachbearbeitung) stehen bewusst NICHT im Quellcode, weil Code und App öffentlich erreichbar sind.
 * Wer sie hat, exportiert sie als Datei und gibt sie intern weiter (Teams, Firmen-Mail, SharePoint);
 * die Kollegen spielen die Datei unter Einstellungen → Firmen-Links ein. Gespeichert wird nur lokal.
 */
import type { Settings } from './types';

export const LINK_KEYS = [
  'confluenceUrl',
  'oneDriveUrl', 'oneDriveQueryUrl',
  'muknowsUrl', 'muknowsQueryUrl',
  'msbUrl', 'msbQueryUrl',
  'pdmUrl', 'pdmQueryUrl',
  'copilotUrl', 'copilotQueryUrl',
  'simUrl',
  'statusEmail',
] as const satisfies readonly (keyof Settings)[];

export type LinkKey = (typeof LINK_KEYS)[number];
export type LinkPack = Partial<Record<LinkKey, string>>;

const FORMAT = 'techdesk-links';

/** Aktuelle Firmen-Links als Datei-Inhalt (nur gesetzte Werte) */
export function exportLinkPack(s: Settings): string {
  const links: LinkPack = {};
  for (const k of LINK_KEYS) if (s[k]) links[k] = s[k];
  return JSON.stringify({ format: FORMAT, version: 1, links }, null, 2);
}

const okUrl = (v: string) => /^https?:\/\/[^\s]+$/i.test(v);
const okMail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Datei prüfen und die übernehmbaren Werte liefern. Unbekannte Felder werden ignoriert. */
export function parseLinkPack(text: string): LinkPack {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('Die Datei ist kein gültiges Link-Paket.'); }
  const d = data as { format?: unknown; links?: unknown };
  if (!d || d.format !== FORMAT || typeof d.links !== 'object' || d.links === null) throw new Error('Die Datei ist kein TechDesk-Link-Paket.');
  const src = d.links as Record<string, unknown>;
  const out: LinkPack = {};
  for (const k of LINK_KEYS) {
    const v = src[k];
    if (typeof v !== 'string') continue;
    const t = v.trim();
    if (!t) continue;
    if (k === 'statusEmail' ? !okMail(t) : !okUrl(t)) throw new Error(`Ungültiger Wert für ${k}.`);
    out[k] = t;
  }
  if (!Object.keys(out).length) throw new Error('Das Link-Paket enthält keine Adressen.');
  return out;
}

/** Sind schon Firmen-Links eingetragen? (Copilot zählt nicht – öffentliche Microsoft-Adresse) */
export const hasCompanyLinks = (s: Settings) => LINK_KEYS.some((k) => k !== 'copilotUrl' && !!s[k]);
