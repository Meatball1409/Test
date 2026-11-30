/**
 * Confluence (Atlassian) – als Verlinkung, ohne Server und ohne Zugangsdaten in TechDesk.
 * Anmeldung läuft wie gewohnt über den Firmen-Login in Confluence. Auf dem Handy öffnen sich
 * die Links in der Confluence-App, wenn sie installiert ist (Universal Links von atlassian.net).
 */

export interface ConfluenceLink { id: string; title: string; url: string }

/** Nur sichere Adressen zulassen (https) */
export function safeUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' ? u.toString() : null;
  } catch { return null; }
}
/** Adresse ergänzen (ohne Schema → https) und prüfen */
export const toUrl = (raw: string) => safeUrl(/^https?:\/\//i.test(raw.trim()) ? raw : `https://${raw.trim()}`);

/** Basisadresse vereinheitlichen: https, ohne Schrägstrich am Ende; Cloud immer mit /wiki */
export function normalizeBase(raw: string): string | null {
  const s = safeUrl(/^https?:\/\//i.test(raw.trim()) ? raw : `https://${raw.trim()}`);
  if (!s) return null;
  const u = new URL(s);
  let path = u.pathname.replace(/\/+$/, '');
  if (u.hostname.endsWith('.atlassian.net') && !path.startsWith('/wiki')) path = '/wiki';
  return `${u.origin}${path}`;
}

export const isCloud = (base: string) => { try { return new URL(base).hostname.endsWith('.atlassian.net'); } catch { return false; } };

/** Suche in Confluence (Cloud bzw. Data Center / Server) */
export function searchUrl(base: string, text: string): string {
  const q = encodeURIComponent(text.trim());
  return isCloud(base) ? `${base}/search?text=${q}` : `${base}/dosearchsite.action?queryString=${q}`;
}

/** Maschinentyp aus Bezeichnung lesen, z. B. „Thermoforming packaging machine R 245“ → „R 245“ */
export function machineQuery(name?: string, serial?: string): string {
  const m = (name ?? '').match(/\b([A-Z]{1,3})[\s-]?(\d{2,4})\b/);
  if (m) return `${m[1]} ${m[2]}`;
  return (name ?? '').trim() || (serial ?? '').trim();
}

/** Frage-Link aus Vorlage, z. B. https://muknows.firma.de/chat?q={q} → nur https, {q} Pflicht */
export function queryUrl(template: string, q: string): string | null {
  if (!template.includes('{q}') || !q.trim()) return null;
  return safeUrl(template.replace('{q}', encodeURIComponent(q.trim())));
}
export const validTemplate = (t: string) => t.includes('{q}') && !!safeUrl(t.replace('{q}', 'test'));
