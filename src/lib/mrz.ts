/**
 * Maschinenlesbare Zone (MRZ) nach ICAO 9303 lesen – Reisepass (TD3), Personalausweis (TD1/TD2), Visum (MRV-A/B).
 * Läuft komplett auf dem Gerät. Prüfziffern werden kontrolliert; typische Texterkennungsfehler (O↔0, I↔1 …) werden korrigiert.
 */
import { countryFromIso3 } from './countries3';

export interface MrzResult {
  kind: 'pass' | 'ausweis' | 'visum';
  docCode: string;
  issuer: string; // ISO-3 (beim Visum: ausstellendes Land = Zielland)
  issuerName: string;
  number: string;
  nationality: string;
  birth?: string; // JJJJ-MM-TT
  sex?: string;
  expires?: string; // JJJJ-MM-TT
  surname: string;
  given: string;
  /** alle Prüfziffern stimmen */
  checked: boolean;
  /** Nummer musste geraten werden, damit die Prüfziffer passt */
  corrected?: boolean;
}

const VAL = (c: string) => (c === '<' ? 0 : c >= '0' && c <= '9' ? c.charCodeAt(0) - 48 : c.charCodeAt(0) - 55);
export function checkDigit(s: string): number {
  const w = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += VAL(s[i]) * w[i % 3];
  return sum % 10;
}

const TO_DIGIT: Record<string, string> = { O: '0', Q: '0', D: '0', U: '0', I: '1', L: '1', T: '1', Z: '2', S: '5', B: '8', G: '6', A: '4' };
const TO_ALPHA: Record<string, string> = { '0': 'O', '1': 'I', '2': 'Z', '5': 'S', '8': 'B', '6': 'G', '4': 'A', '7': 'T' };
/** bei Dokumentnummern: nie zu „O“ korrigieren */
const SWAP: Record<string, string> = { ...TO_DIGIT, ...TO_ALPHA, '0': '' };
const bits = (m: number) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
const digits = (s: string) => s.replace(/[A-Z<]/g, (c) => (c === '<' ? '<' : TO_DIGIT[c] ?? c));
const alphas = (s: string) => s.replace(/[0-9]/g, (c) => TO_ALPHA[c] ?? c);

/** Feld mit Prüfziffer: Varianten durchprobieren, bis die Prüfziffer passt */
function fixField(field: string, cd: string, numeric: boolean): { v: string; ok: boolean; fixed?: boolean } {
  const c = digits(cd);
  const want = /^\d$/.test(c) ? +c : c === '<' ? 0 : -1;
  if (numeric) { const v = digits(field); return { v, ok: checkDigit(v) === want }; }
  // „O“ kommt in Dokumentnummern praktisch nie vor – fast immer ist es eine Null
  field = field.replace(/O/g, '0');
  if (checkDigit(field) === want) return { v: field, ok: true };
  // alphanumerisch: an mehrdeutigen Stellen Buchstabe/Ziffer tauschen – Varianten mit wenigen Änderungen zuerst
  const amb = [...field].map((ch, i) => (SWAP[ch] ? i : -1)).filter((i) => i >= 0).slice(0, 8);
  const masks = Array.from({ length: (1 << amb.length) - 1 }, (_, k) => k + 1).filter((m) => bits(m) <= 2).sort((a, b) => bits(a) - bits(b));
  for (const m of masks) {
    const arr = [...field];
    amb.forEach((pos, k) => { if (m & (1 << k)) arr[pos] = SWAP[arr[pos]] || arr[pos]; });
    const v = arr.join('');
    if (checkDigit(v) === want) return { v, ok: true, fixed: true };
  }
  return { v: field, ok: false };
}

function date(yymmdd: string, kind: 'birth' | 'expiry', now = new Date()): string | undefined {
  if (!/^\d{6}$/.test(yymmdd)) return undefined;
  const yy = +yymmdd.slice(0, 2), mm = +yymmdd.slice(2, 4), dd = +yymmdd.slice(4, 6);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return undefined;
  const cy = now.getFullYear() % 100;
  const century = kind === 'birth' ? (yy > cy ? 1900 : 2000) : yy >= 70 ? 1900 : 2000;
  return `${century + yy}-${yymmdd.slice(2, 4)}-${yymmdd.slice(4, 6)}`;
}

function names(s: string): { surname: string; given: string } {
  // Füllzeichen „<“ werden oft als K, L, S oder C gelesen: am ersten „<<<“ bzw. an einer Füllzeichen-Kette abschneiden
  let clean = s;
  const cut = clean.search(/<<<|[<KLCSE]{6,}$/);
  if (cut > 0) clean = clean.slice(0, cut);
  clean = clean.replace(/<+$/, '');
  if (!clean.includes('<<')) clean = clean.replace(/<[SKLC]</, '<<');
  const [sur, ...rest] = clean.split('<<');
  const fix = (x: string) => alphas(x).replace(/<+/g, ' ').trim();
  return { surname: fix(sur ?? ''), given: fix(rest.join(' ').replace(/[KC]{3,}.*$/, '')) };
}

/** Kandidatenzeilen aus erkanntem Text */
export function mrzLines(text: string): string[] {
  return text.toUpperCase()
    .replace(/[«‹≪]/g, '<').replace(/[ \t]/g, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[^A-Z0-9<]/g, ''))
    .filter((l) => l.length >= 28 && (l.match(/</g)?.length ?? 0) >= 2);
}

/** Datenzeile (TD3/TD2/MRV): Nummer, Nationalität, Geburt, Geschlecht, Ablauf */
function dataLine(l2: string) {
  const num = fixField(l2.slice(0, 9), l2[9] ?? '', false);
  const nat = alphas(l2.slice(10, 13));
  const birth = fixField(l2.slice(13, 19), l2[19] ?? '', true);
  const sex = l2[20] === 'M' || l2[20] === 'F' ? l2[20] : undefined;
  const exp = fixField(l2.slice(21, 27), l2[27] ?? '', true);
  return { num, nat, birth, sex, exp };
}

export function parseMrz(text: string, now = new Date()): MrzResult | null {
  const L = mrzLines(text);
  // TD1 (Personalausweis, 3 × 30): Zeile 1 beginnt mit I/A/C, Zeile 2 mit Geburtsdatum
  for (let i = 0; i + 2 < L.length; i++) {
    const [a, b, c] = L.slice(i, i + 3);
    if (!/^[IAC][A-Z<]/.test(a) || a.length > 34 || b.length > 34) continue;
    const num = fixField(a.slice(5, 14), a[14] ?? '', false);
    const birth = fixField(b.slice(0, 6), b[6] ?? '', true);
    const exp = fixField(b.slice(8, 14), b[14] ?? '', true);
    if (!date(exp.v, 'expiry', now)) continue;
    const issuer = alphas(a.slice(2, 5));
    return {
      kind: 'ausweis', docCode: a.slice(0, 2).replace(/</g, ''), issuer, issuerName: countryFromIso3(issuer),
      number: num.v.replace(/</g, ''), nationality: alphas(b.slice(15, 18)), birth: date(birth.v, 'birth', now),
      sex: b[7] === 'M' || b[7] === 'F' ? b[7] : undefined, expires: date(exp.v, 'expiry', now), ...names(c),
      checked: num.ok && birth.ok && exp.ok, corrected: num.fixed,
    };
  }
  // TD3 / TD2 / Visum: zwei Zeilen, die erste beginnt mit P, V, I, A oder C
  for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = [L[i], L[i + 1]];
    if (!/^[PVIAC][A-Z<0-9]/.test(a) || b.length < 28) continue;
    const d = dataLine(b);
    const expires = date(d.exp.v, 'expiry', now);
    if (!expires) continue;
    const type = a[0];
    const issuer = alphas(a.slice(2, 5));
    return {
      kind: type === 'V' ? 'visum' : type === 'P' ? 'pass' : 'ausweis', docCode: a.slice(0, 2).replace(/</g, ''),
      issuer, issuerName: countryFromIso3(issuer), number: d.num.v.replace(/</g, ''), nationality: d.nat,
      birth: date(d.birth.v, 'birth', now), sex: d.sex, expires, ...names(a.slice(5)),
      checked: d.num.ok && d.birth.ok && d.exp.ok, corrected: d.num.fixed,
    };
  }
  return null;
}

/* ---------- Text ohne MRZ (E-Visum, ESTA, eTA als PDF …) ---------- */

const MON: Record<string, number> = {
  jan: 1, januar: 1, january: 1, feb: 2, februar: 2, february: 2, mar: 3, mär: 3, märz: 3, march: 3, apr: 4, april: 4, may: 5, mai: 5,
  jun: 6, juni: 6, june: 6, jul: 7, juli: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, okt: 10, oktober: 10, october: 10,
  nov: 11, november: 11, dec: 12, dez: 12, dezember: 12, december: 12,
};
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y > 1900 && y < 2200 ? `${y}-${pad(m)}-${pad(d)}` : undefined);

/** Alle Datumsangaben in einem Text (dd.mm.yyyy, dd/mm/yyyy, yyyy-mm-dd, 12 MAR 2027, March 12, 2027) */
export function findDates(text: string): { iso: string; index: number }[] {
  const out: { iso: string; index: number }[] = [];
  const push = (v: string | undefined, index: number) => { if (v) out.push({ iso: v, index }); };
  for (const m of text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) push(iso(+m[1], +m[2], +m[3]), m.index!);
  for (const m of text.matchAll(/\b(\d{1,2})\s?[./:,]\s?(\d{1,2})\s?[./:,]\s?(\d{4}|\d{2})\b/g)) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    push(iso(y, +m[2], +m[1]), m.index!);
  }
  for (const m of text.matchAll(/\b(\d{1,2})\.?\s*([A-Za-zÄäÖöÜü]{3,9})\.?\s*[/ ]?\s*(\d{4})\b/g)) push(iso(+m[3], MON[m[2].toLowerCase()] ?? 0, +m[1]), m.index!);
  for (const m of text.matchAll(/\b([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})\b/g)) push(iso(+m[3], MON[m[1].toLowerCase()] ?? 0, +m[2]), m.index!);
  return out.sort((a, b) => a.index - b.index);
}

/** Ablaufdatum aus Freitext: Datum nach „gültig bis / valid until / date of expiry …“, sonst das späteste Datum */
export function expiryFromText(text: string): string | undefined {
  const dates = findDates(text);
  if (!dates.length) return undefined;
  const kw = /(gültig bis|valid until|valid to|expiry|expires|expiration|ablauf|until|bis zum|not valid after)/gi;
  for (const m of text.matchAll(kw)) {
    const d = dates.find((x) => x.index >= m.index! && x.index - m.index! < 80);
    if (d) return d.iso;
  }
  return dates.map((d) => d.iso).sort().at(-1);
}
