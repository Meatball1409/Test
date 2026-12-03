/**
 * Bericht auf Deutsch schreiben, auf Englisch ausgeben: Die eigenen Texte werden mit Microsoft Copilot übersetzt.
 * TechDesk baut den Auftrag für Copilot (nummerierte Abschnitte), liest die Antwort wieder ein und merkt sich
 * je Abschnitt Original und Übersetzung. Geänderte Abschnitte gelten als veraltet und werden beim nächsten Mal mit übersetzt.
 * FSM-Text, PDF und PowerPoint nutzen dann die englische Fassung (outputReport).
 */
import type { ServiceReport } from './types';

export type TextPath = string;

/** Alle eigenen Texte eines Berichts mit Pfad (leere Felder fehlen) */
export function reportTexts(r: ServiceReport): [TextPath, string][] {
  const out: [TextPath, string][] = [];
  const add = (p: string, v?: string) => { if (v && v.trim()) out.push([p, v]); };
  add('topic', r.topic);
  add('initialSituation', r.initialSituation);
  r.findings.forEach((f, i) => { add(`findings.${i}.title`, f.title); add(`findings.${i}.text`, f.text); });
  r.recommendations.forEach((f, i) => { add(`recommendations.${i}.title`, f.title); add(`recommendations.${i}.text`, f.text); });
  (r.problems ?? []).forEach((p, i) => { add(`problems.${i}.problem`, p.problem); add(`problems.${i}.cause`, p.cause); add(`problems.${i}.solution`, p.solution); add(`problems.${i}.measures`, p.measures); });
  add('helpdeskInfo', r.helpdeskInfo);
  add('customerRemarks', r.customerRemarks);
  add('conclusion', r.conclusion);
  r.openItems.forEach((o, i) => add(`openItems.${i}`, o));
  if (r.summary) { add('summary.problem', r.summary.problem); add('summary.cause', r.summary.cause); add('summary.result', r.summary.result); }
  return out;
}

/** Wert an einem Pfad ersetzen (unveränderlich) */
function setPath<T>(obj: T, path: string, value: string): T {
  const [head, ...rest] = path.split('.');
  const o = obj as unknown as Record<string, unknown> | unknown[];
  const key: string | number = Array.isArray(o) ? Number(head) : head;
  const cur = (o as Record<string | number, unknown>)[key];
  const next = rest.length ? setPath(cur, rest.join('.'), value) : value;
  if (Array.isArray(o)) { const c = [...o]; c[key as number] = next; return c as unknown as T; }
  return { ...(o as object), [key]: next } as T;
}

export const translates = (r: ServiceReport) => r.writeLang === 'de' && (r.lang ?? 'en') === 'en';

export interface TranslationState { total: number; done: number; missing: [TextPath, string][] }
/** Welche Abschnitte noch (neu) übersetzt werden müssen */
export function translationState(r: ServiceReport): TranslationState {
  const texts = reportTexts(r);
  const missing = texts.filter(([p, v]) => r.translation?.[p]?.src !== v);
  return { total: texts.length, done: texts.length - missing.length, missing };
}

/** Auftrag für Copilot: nur fehlende oder geänderte Abschnitte, mit Markierungen [[1]], [[2]] … */
export function copilotPrompt(r: ServiceReport, all = false): { prompt: string; paths: TextPath[] } {
  const list = all ? reportTexts(r) : translationState(r).missing;
  const prompt = [
    'Übersetze die folgenden Abschnitte eines technischen Serviceberichts (Verpackungsmaschinen, Kundendienst) aus dem Deutschen ins Englische.',
    'Regeln: sachlich und kundentauglich, korrekte technische Fachbegriffe, Zahlen, Maße, Artikel- und Maschinennummern unverändert.',
    'Antworte nur mit den Übersetzungen. Jeder Abschnitt beginnt mit seiner Markierung [[Nummer]] in einer eigenen Zeile, genau wie unten. Keine weiteren Kommentare.',
    '',
    ...list.map(([, v], i) => `[[${i + 1}]]\n${v.trim()}`),
  ].join('\n');
  return { prompt, paths: list.map(([p]) => p) };
}

/** Antwort von Copilot einlesen: Text nach jeder Markierung [[n]] */
export function parseCopilotAnswer(answer: string, count: number): { texts: (string | undefined)[]; found: number } {
  const texts: (string | undefined)[] = Array(count).fill(undefined);
  const parts = answer.replace(/\r/g, '').replace(/\\\[\\\[/g, '[[').replace(/\\\]\\\]/g, ']]').split(/\[\[\s*(\d+)\s*\]\]/);
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i]) - 1;
    const t = parts[i + 1]?.replace(/^\s*[:.-]?\s*\n?/, '').trim().replace(/^\*\*|\*\*$/g, '').trim();
    if (n >= 0 && n < count && t) texts[n] = t;
  }
  return { texts, found: texts.filter(Boolean).length };
}

/** Übersetzungen in den Bericht übernehmen */
export function applyAnswer(r: ServiceReport, paths: TextPath[], texts: (string | undefined)[]): ServiceReport {
  const current = Object.fromEntries(reportTexts(r));
  const translation = { ...(r.translation ?? {}) };
  paths.forEach((p, i) => { const t = texts[i]; if (t && current[p] !== undefined) translation[p] = { src: current[p], out: t }; });
  return { ...r, translation };
}

/** Bericht für FSM-Text, PDF und PowerPoint: englische Fassung, wo eine aktuelle Übersetzung vorliegt */
export function outputReport(r: ServiceReport): ServiceReport {
  if (!translates(r) || !r.translation) return r;
  let out = r;
  for (const [p, v] of reportTexts(r)) {
    const tr = r.translation[p];
    if (tr && tr.src === v) out = setPath(out, p, tr.out);
  }
  return out;
}

/** Eine einzelne Übersetzung von Hand korrigieren */
export function editTranslation(r: ServiceReport, path: TextPath, out: string): ServiceReport {
  const src = Object.fromEntries(reportTexts(r))[path];
  if (src === undefined) return r;
  return { ...r, translation: { ...(r.translation ?? {}), [path]: { src, out } } };
}
