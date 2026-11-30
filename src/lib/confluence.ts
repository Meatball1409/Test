/**
 * Confluence (Atlassian) – als Verlinkung, ohne Server und ohne Zugangsdaten in TechDesk.
 * Anmeldung läuft wie gewohnt über den Firmen-Login in Confluence. Auf dem Handy öffnen sich
 * die Links in der Confluence-App, wenn sie installiert ist (Universal Links von atlassian.net).
 */

export interface ConfluenceLink { id: string; title: string; url: string }

/** Rechner im Firmennetz: Name ohne Punkt (z. B. muwo-st3), private IPv4 oder interne Endung */
export function isInternalHost(host: string): boolean {
  if (!host.includes('.')) return true;
  if (/\.(local|lan|intern|internal|corp)$/i.test(host)) return true;
  const m = host.match(/^(\d+)\.(\d+)\.\d+\.\d+$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

/** Nur sichere Adressen zulassen: https – http nur für Rechner im Firmennetz, wenn ausdrücklich erlaubt */
export function safeUrl(raw: string, allowInternalHttp = false): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'https:') return u.toString();
    return allowInternalHttp && u.protocol === 'http:' && isInternalHost(u.hostname) ? u.toString() : null;
  } catch { return null; }
}
/** Adresse ergänzen (ohne Schema → https) und prüfen */
export const toUrl = (raw: string, allowInternalHttp = false) => safeUrl(/^https?:\/\//i.test(raw.trim()) ? raw : `https://${raw.trim()}`, allowInternalHttp);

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
export function queryUrl(template: string, q: string, allowInternalHttp = false): string | null {
  if (!template.includes('{q}') || !q.trim()) return null;
  return safeUrl(template.replace('{q}', encodeURIComponent(q.trim())), allowInternalHttp);
}
export const validTemplate = (t: string, allowInternalHttp = false) => t.includes('{q}') && !!safeUrl(t.replace('{q}', 'test'), allowInternalHttp);
