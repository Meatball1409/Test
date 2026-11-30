/**
 * Beleg aufschlüsseln: aus dem Text eines Belegs (PDF, Word, E-Mail oder Texterkennung) Datum, Betrag,
 * Währung, Kategorie und Anbieter vorschlagen. Für Belege aus aller Welt (DE, EN, FR, ES, IT, NL, PT …).
 * Reine Logik – kein Netz, kein Server. Die Werte sind Vorschläge und werden in der App zur Prüfung markiert.
 */

export interface ReceiptGuess {
  date?: string; // 'YYYY-MM-DD'
  amount?: number;
  currency?: string; // ISO 4217
  category?: string;
  vendor?: string;
}

/* ---------- Beträge ---------- */

/** Zahl in deutschem, englischem oder Schweizer Format lesen: 1.234,56 | 1,234.56 | 1'234.56 | 34,50 | 34.5 */
export function parseNumber(raw: string): number | null {
  let s = raw.replace(/[\s '’]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const lastComma = s.lastIndexOf(','), lastDot = s.lastIndexOf('.');
  const dec = Math.max(lastComma, lastDot);
  if (dec > -1 && s.length - dec - 1 === 2) {
    s = s.slice(0, dec).replace(/[.,]/g, '') + '.' + s.slice(dec + 1);
  } else if (dec > -1 && s.length - dec - 1 === 3 && (lastComma === -1 || lastDot === -1)) {
    s = s.replace(/[.,]/g, ''); // 1.234 oder 1,234 = Tausender
  } else {
    s = s.replace(/,/g, '.');
    if ((s.match(/\./g) ?? []).length > 1) return null;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const CUR: [RegExp, string][] = [
  [/€|\bEUR\b|\bEuro?s?\b/i, 'EUR'], [/\bUSD\b|US\$|\$\s?US/i, 'USD'], [/£|\bGBP\b/i, 'GBP'], [/\bCHF\b|\bSFr\.?/i, 'CHF'],
  [/\bJPY\b|円|¥/, 'JPY'], [/\bCNY\b|\bRMB\b|元/, 'CNY'], [/\bINR\b|₹|\bRs\.?\b/, 'INR'], [/\bPLN\b|\bzł\b/i, 'PLN'], [/\bCZK\b|\bKč\b/i, 'CZK'],
  [/\bSEK\b/, 'SEK'], [/\bNOK\b/, 'NOK'], [/\bDKK\b/, 'DKK'], [/\bHUF\b|\bFt\b/, 'HUF'], [/\bTRY\b|₺|\bTL\b/, 'TRY'], [/\bAED\b/, 'AED'],
  [/\bCAD\b|C\$/, 'CAD'], [/\bAUD\b|A\$/, 'AUD'], [/\bMXN\b/, 'MXN'], [/\bBRL\b|R\$/, 'BRL'], [/\bZAR\b/, 'ZAR'], [/\bSGD\b|S\$/, 'SGD'],
  [/\bKRW\b|₩/, 'KRW'], [/\bTHB\b|฿/, 'THB'], [/\bRON\b/, 'RON'], [/\bSAR\b/, 'SAR'], [/\bQAR\b/, 'QAR'], [/\$/, 'USD'],
];
export function detectCurrency(text: string): string | undefined {
  // häufigste explizite Währung zählt; „$“ allein nur, wenn nichts anderes da ist
  const counts = new Map<string, number>();
  for (const [re, code] of CUR) {
    const n = (text.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) ?? []).length;
    if (n && !(code === 'USD' && re.source === '\\$' && counts.size)) counts.set(code, (counts.get(code) ?? 0) + n);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

const TOTAL = /\b(gesamt(?:betrag|summe)?|endbetrag|summe|zu zahlen|zahlbetrag|rechnungsbetrag|bruttobetrag|brutto|betrag|grand\s*total|total(?:\s*(?:due|amount|ttc|eur|incl\.?\s*vat))?|amount\s*(?:due|paid|payable)?|balance\s*due|montant(?:\s*ttc)?|net\s*à\s*payer|à\s*payer|importe(?:\s*total)?|total\s*a\s*pagar|totale|importo|te\s*betalen|totaal|valor\s*total|celkem|razem|suma|toplam)\b/i;
const NOT_TOTAL = /\b(zwischensumme|subtotal|sous-total|netto|net\b(?!\s*à)|mwst|ust|vat|tva|iva|tax|steuer|rabatt|discount|trinkgeld\s*$|gegeben|given|change|rückgeld|cash|bar\b)/i;
const NUM = /(?:^|[^\d.,])(\d{1,3}(?:[.,'  ]\d{3})*(?:[.,]\d{1,2})|\d+(?:[.,]\d{1,2}))(?![\d.,]*\d)/g;

function amountsIn(line: string): number[] {
  const out: number[] = [];
  for (const m of line.matchAll(NUM)) {
    const raw = m[1];
    if (/^\d{1,2}[.,]\d{1,2}[.,]\d{2,4}$/.test(raw)) continue; // Datum
    const n = parseNumber(raw);
    if (n != null && n > 0 && n < 1_000_000) out.push(n);
  }
  return out;
}

export function detectAmount(lines: string[]): number | undefined {
  const clean = lines.map((l) => l.replace(/\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b/g, ' ').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, ' '));
  // 1. Zeile mit „Summe/Total …“ (letzte Fundstelle gewinnt, Zwischensumme/MwSt ausgenommen)
  let best: number | undefined;
  clean.forEach((l, i) => {
    if (!TOTAL.test(l) || NOT_TOTAL.test(l)) return;
    const here = amountsIn(l);
    const vals = here.length ? here : amountsIn(clean[i + 1] ?? ''); // Betrag in der Folgezeile
    if (vals.length) best = Math.max(...vals);
  });
  if (best != null) return best;
  // 2. sonst: größter Betrag neben einem Währungszeichen
  const withCur = clean.filter((l) => /€|\$|£|\b[A-Z]{3}\b/.test(l)).flatMap(amountsIn);
  if (withCur.length) return Math.max(...withCur);
  // 3. sonst: größter Betrag mit Nachkommastellen
  const dec = clean.flatMap((l) => [...l.matchAll(/\d+[.,]\d{2}(?!\d)/g)].map((m) => parseNumber(m[0])).filter((n): n is number => n != null));
  return dec.length ? Math.max(...dec) : undefined;
}

/* ---------- Datum ---------- */

const MONTHS: Record<string, number> = {
  jan: 1, januar: 1, january: 1, janvier: 1, enero: 1, gennaio: 1, jän: 1, jänner: 1,
  feb: 2, februar: 2, february: 2, février: 2, fevrier: 2, febrero: 2, febbraio: 2,
  mär: 3, mrz: 3, märz: 3, maerz: 3, mar: 3, march: 3, mars: 3, marzo: 3,
  apr: 4, april: 4, avril: 4, abril: 4, aprile: 4,
  mai: 5, may: 5, mayo: 5, maggio: 5,
  jun: 6, juni: 6, june: 6, juin: 6, junio: 6, giugno: 6,
  jul: 7, juli: 7, july: 7, juillet: 7, julio: 7, luglio: 7,
  aug: 8, august: 8, août: 8, aout: 8, agosto: 8,
  sep: 9, sept: 9, september: 9, septembre: 9, septiembre: 9, settembre: 9,
  okt: 10, oct: 10, oktober: 10, october: 10, octobre: 10, octubre: 10, ottobre: 10,
  nov: 11, november: 11, novembre: 11, noviembre: 11,
  dez: 12, dec: 12, dezember: 12, december: 12, décembre: 12, decembre: 12, diciembre: 12, dicembre: 12,
};
const pad = (n: number) => String(n).padStart(2, '0');
const year4 = (y: number) => (y < 100 ? 2000 + y : y);
function valid(y: number, m: number, d: number): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCMonth() === m - 1 ? `${y}-${pad(m)}-${pad(d)}` : null;
}

export function detectDates(text: string, usFirst = false): string[] {
  const out: string[] = [];
  const push = (s: string | null) => { if (s && !out.includes(s)) out.push(s); };
  for (const m of text.matchAll(/\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/g)) push(valid(+m[1], +m[2], +m[3]));
  for (const m of text.matchAll(/\b(\d{1,2})([./-])(\d{1,2})\2(\d{2}|\d{4})\b/g)) {
    const a = +m[1], b = +m[3], y = year4(+m[4]);
    // Punkt = europäisch (TT.MM.); Schrägstrich: MM/TT nur bei US-Beleg oder wenn eindeutig
    if (m[2] === '.' || a > 12) push(valid(y, b, a));
    else if (b > 12) push(valid(y, a, b));
    else push(usFirst ? valid(y, a, b) : valid(y, b, a));
  }
  const mon = Object.keys(MONTHS).sort((x, y) => y.length - x.length).join('|');
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})\\.?\\s*(${mon})\\.?\\s*(\\d{4})\\b`, 'gi'))) push(valid(+m[3], MONTHS[m[2].toLowerCase()], +m[1]));
  for (const m of text.matchAll(new RegExp(`\\b(${mon})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'gi'))) push(valid(+m[3], MONTHS[m[1].toLowerCase()], +m[2]));
  return out;
}

/* ---------- Kategorie und Anbieter ---------- */

const CATS: [string, RegExp][] = [
  ['Flug', /\b(flug|flight|boarding|airline|airways|air\s?lines|lufthansa|eurowings|condor|ryanair|easyjet|klm|air france|emirates|qatar|turkish airlines|united|delta|american airlines|vuelo|vol\b|e-?ticket|pnr|itinerary)\b/i],
  ['Bahn', /\b(deutsche bahn|db fernverkehr|bahn|ice\b|intercity|sncf|tgv|renfe|trenitalia|öbb|sbb|eurostar|amtrak|train|zug|fahrkarte|bahncard)\b/i],
  ['Mietwagen', /\b(sixt|hertz|avis|europcar|enterprise|budget|alamo|national car|mietwagen|autovermietung|car rental|rental car|location de voiture|alquiler)\b/i],
  ['Tanken', /\b(tankstelle|aral|shell|esso|total ?energies|jet\b|omv|agip|eni|bp\b|repsol|diesel|super ?e?\d*|benzin|kraftstoff|fuel|gasoline|petrol|carburant|liter|litre|zapfsäule|pump)\b/i],
  ['Parken', /\b(park(en|haus|ticket|gebühr|platz)|parking|stationnement|aparcamiento|apcoa|contipark|q-park|indigo|interparking)\b/i],
  ['Maut', /\b(maut|toll|péage|peaje|pedaggio|vignette|autobahngebühr|go-?box|telepass|e-?zpass)\b/i],
  ['Taxi / ÖPNV', /\b(taxi|uber|bolt|free ?now|lyft|cab\b|metro|u-?bahn|s-?bahn|bus\b|tram|straßenbahn|öpnv|mvv|bvg|hvv|ratp|tfl|oyster)\b/i],
  ['Hotel', /\b(hotel|motel|inn\b|hostel|resort|übernachtung|uebernachtung|logis|nuitée|nuit|room\s*(charge|rate)?|zimmer|accommodation|alojamiento|albergo|marriott|hilton|accor|ibis|novotel|mercure|radisson|holiday inn|best western|nh hotel|b&b|check-?in|check-?out|city tax|kurtaxe)\b/i],
  ['Bewirtung', /\b(restaurant|gaststätte|gasthaus|bistro|brasserie|trattoria|pizzeria|café|cafe|bar\b|speisen|getränke|menü|menu|food|bewirtung|tisch|table|serveur|kellner|trinkgeld|tip\b|propina)\b/i],
];
export function detectCategory(text: string): string | undefined {
  let best: { c: string; n: number } | undefined;
  for (const [c, re] of CATS) {
    const n = (text.match(new RegExp(re.source, 'gi')) ?? []).length;
    if (n && (!best || n > best.n)) best = { c, n };
  }
  return best?.c;
}

const SKIP_VENDOR = /^(rechnung|quittung|beleg|kassenbon|bon|invoice|receipt|facture|ticket|factura|ricevuta|kopie|copy|original|datum|date|seite|page|tel|fax|www|http|e-?mail|ust|steuer|vat|kunden|customer|nr|no\.|#)/i;
export function detectVendor(lines: string[]): string | undefined {
  for (const raw of lines.slice(0, 8)) {
    const l = raw.replace(/\s+/g, ' ').trim();
    if (l.length < 3 || l.length > 60) continue;
    if (SKIP_VENDOR.test(l)) continue;
    if (!/[a-zà-ÿ]{3,}/i.test(l)) continue;
    if ((l.match(/\d/g) ?? []).length > l.length / 3) continue; // Adresse/Nummern
    return l;
  }
  return undefined;
}

/** Alles zusammen; `around` = Reisezeitraum, um das passende Datum zu bevorzugen */
export function parseReceipt(text: string, around?: { from: string; to: string }): ReceiptGuess {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const currency = detectCurrency(text);
  const dates = detectDates(text, currency === 'USD' || currency === 'CAD');
  const inTrip = around ? dates.find((d) => d >= around.from && d <= around.to) : undefined;
  return {
    date: inTrip ?? dates[0],
    amount: detectAmount(lines),
    currency,
    category: detectCategory(text),
    vendor: detectVendor(lines),
  };
}
