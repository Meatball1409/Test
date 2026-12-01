/** Reisedokumente: Gültigkeit, Hinweise für Reisen, Impfpass auswerten – alles lokal */
import type { DocKind, TravelDoc, Trip, Vaccination } from './types';
import { DATA, ID_OK, CAT_LABEL } from './visa';
import { findDates } from './mrz';

export const DOC_KIND: Record<DocKind, string> = {
  pass: 'Reisepass', ausweis: 'Personalausweis', visum: 'Visum / Reisegenehmigung', impfpass: 'Impfpass', sonstig: 'Sonstiges',
};

export function addMonthsISO(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

export type DocState = 'ok' | 'soon' | 'expired' | 'none';
/** abgelaufen · läuft in weniger als 6 Monaten ab · gültig */
export function docState(expires: string | undefined, today: string, soonMonths = 6): DocState {
  if (!expires) return 'none';
  if (expires < today) return 'expired';
  return expires < addMonthsISO(today, soonMonths) ? 'soon' : 'ok';
}

export function monthsLeft(expires: string, today: string): number {
  const [y1, m1, d1] = today.split('-').map(Number), [y2, m2, d2] = expires.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
}

export function stateText(expires: string | undefined, today: string): string {
  const st = docState(expires, today);
  if (st === 'none') return 'kein Ablaufdatum';
  if (st === 'expired') return 'abgelaufen';
  const m = monthsLeft(expires!, today);
  return m < 1 ? 'läuft diesen Monat ab' : m < 24 ? `noch ${m} ${m === 1 ? 'Monat' : 'Monate'}` : `noch ${Math.floor(m / 12)} Jahre`;
}

export interface Issue { level: 'warn' | 'info'; text: string; docId?: string }

/** Hinweise zu Pass und Visum für eine Reise */
export function tripDocIssues(trip: Pick<Trip, 'country' | 'departure' | 'return' | 'title' | 'destination'>, docs: TravelDoc[]): Issue[] {
  const out: Issue[] = [];
  const country = (trip.country || '').trim();
  if (!country || country === 'Deutschland') return out;
  const end = (trip.return || trip.departure || '').slice(0, 10);
  const start = (trip.departure || '').slice(0, 10);
  if (!end) return out;
  const idOk = ID_OK.includes(country);
  const passes = docs.filter((d) => d.kind === 'pass' || (idOk && d.kind === 'ausweis'));
  const best = passes.filter((d) => d.expires).sort((a, b) => (b.expires! < a.expires! ? -1 : 1))[0];
  if (!passes.length) out.push({ level: 'info', text: idOk ? 'Kein Reisepass oder Personalausweis hinterlegt.' : 'Kein Reisepass hinterlegt.' });
  else if (best && best.expires! < end) out.push({ level: 'warn', docId: best.id, text: `${DOC_KIND[best.kind]} läuft vor Reiseende ab (${fmt(best.expires!)}).` });
  else if (best && !idOk && best.expires! < addMonthsISO(end, 6)) out.push({ level: 'warn', docId: best.id, text: `Reisepass ist nach Reiseende keine 6 Monate mehr gültig (bis ${fmt(best.expires!)}). Viele Länder verlangen das – Einreisebestimmungen für ${country} prüfen.` });

  const needed = DATA.find((e) => e.c === country && (e.cat === 'evisa' || e.cat === 'eta'));
  const visas = docs.filter((d) => d.kind === 'visum' && d.country === country);
  if (visas.length) {
    const ok = visas.some((v) => (!v.expires || v.expires >= end) && (!v.validFrom || !start || v.validFrom <= start));
    if (!ok) out.push({ level: 'warn', docId: visas[0].id, text: `Hinterlegtes Visum für ${country} deckt den Reisezeitraum nicht ab.` });
  } else if (needed) out.push({ level: 'info', text: `${CAT_LABEL[needed.cat]} für ${country} nötig (${needed.what}) – noch nicht hinterlegt.` });
  return out;
}

const fmt = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/* ---------- Impfpass ---------- */

/** Impfstoff (Etikett im Impfpass) → Krankheiten */
const PRODUCTS: [RegExp, string, string[]][] = [
  [/boostrix\s*polio|repevax/i, 'Boostrix Polio / Repevax', ['Tetanus', 'Diphtherie', 'Pertussis', 'Polio']],
  [/boostrix|covaxis|adacel/i, 'Boostrix', ['Tetanus', 'Diphtherie', 'Pertussis']],
  [/revaxis/i, 'Revaxis', ['Tetanus', 'Diphtherie', 'Polio']],
  [/td[- ]?pur|td[- ]?impfstoff|td[- ]?rix/i, 'Td-Impfstoff', ['Tetanus', 'Diphtherie']],
  [/tetanol|tetanus/i, '', ['Tetanus']],
  [/twinrix/i, 'Twinrix', ['Hepatitis A', 'Hepatitis B']],
  [/havrix|vaqta|avaxim|hepatitis\s*a/i, '', ['Hepatitis A']],
  [/engerix|hbvaxpro|heplisav|hepatitis\s*b/i, '', ['Hepatitis B']],
  [/stamaril|gelbfieber|yellow\s*fever/i, 'Stamaril', ['Gelbfieber']],
  [/typhim|typherix|vivotif|typhus|typhoid/i, '', ['Typhus']],
  [/ixiaro|japan/i, 'Ixiaro', ['Japanische Enzephalitis']],
  [/rabipur|verorab|tollwut|rabies/i, '', ['Tollwut']],
  [/encepur|fsme/i, '', ['FSME']],
  [/menveo|nimenrix|menquadfi|meningo/i, '', ['Meningokokken ACWY']],
  [/priorix|m-?m-?r|masern|measles/i, '', ['Masern']],
  [/dukoral|vaxchora|cholera/i, '', ['Cholera']],
  [/comirnaty|spikevax|nuvaxovid|covid|sars-?cov/i, '', ['COVID-19']],
  [/influsplit|vaxigrip|fluad|influvac|efluelda|grippe|influenza/i, '', ['Grippe']],
  [/ipv|imovax|polio/i, '', ['Polio']],
];

/** Richtwerte für die Auffrischung in Jahren (STIKO/Reisemedizin) – immer mit Arzt bzw. Impfpass abgleichen */
export const REFRESH_YEARS: Record<string, number> = {
  Tetanus: 10, Diphtherie: 10, Pertussis: 10, Polio: 10, FSME: 5, Typhus: 3, Grippe: 1, Cholera: 2,
};
export const DISEASES = ['Tetanus', 'Diphtherie', 'Pertussis', 'Polio', 'Hepatitis A', 'Hepatitis B', 'Gelbfieber', 'Typhus', 'Tollwut',
  'Japanische Enzephalitis', 'FSME', 'Meningokokken ACWY', 'Masern', 'Cholera', 'COVID-19', 'Grippe'];

export function refreshUntil(disease: string, date: string): string | undefined {
  const y = REFRESH_YEARS[disease];
  return y && date ? addMonthsISO(date, y * 12) : undefined;
}

/** Impfungen aus erkanntem Text: Impfstoff/Krankheit + nächstes Datum daneben */
export function parseVaccinations(text: string, today: string): Omit<Vaccination, 'id'>[] {
  const dates = findDates(text).filter((d) => d.iso <= today && d.iso >= '1950-01-01');
  const out: Omit<Vaccination, 'id'>[] = [];
  const seen = new Set<string>();
  for (const [re, product, diseases] of PRODUCTS) {
    for (const m of text.matchAll(new RegExp(re.source, 'gi'))) {
      // Datum dazu: zuerst in derselben Zeile (dahinter vor davor), sonst kurz danach
      const i = m.index!;
      const ls = text.lastIndexOf('\n', i) + 1, le = (text.indexOf('\n', i) + 1 || text.length + 1) - 1;
      const line = dates.filter((d) => d.index >= ls && d.index < le);
      const near = line.find((d) => d.index > i) ?? line.at(-1) ?? dates.find((d) => d.index > i && d.index - i < 120);
      if (!near) continue;
      for (const disease of diseases) {
        const key = disease + near.iso;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ disease, product: product || m[0], date: near.iso, until: refreshUntil(disease, near.iso), auto: true });
      }
    }
  }
  return out.sort((a, b) => a.disease.localeCompare(b.disease, 'de') || b.date.localeCompare(a.date));
}

/** Pro Krankheit die letzte Impfung */
export function latestByDisease(vs: Vaccination[]): Vaccination[] {
  const m = new Map<string, Vaccination>();
  for (const v of vs) { const c = m.get(v.disease); if (!c || v.date > c.date) m.set(v.disease, v); }
  return [...m.values()].sort((a, b) => a.disease.localeCompare(b.disease, 'de'));
}
