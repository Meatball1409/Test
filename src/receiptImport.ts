/** Beleg-Datei einlesen: speichern (Original bzw. Seitenbilder) und Felder vorschlagen – alles auf dem Gerät */
import { extractText, fileToDataUrl, kindOf, ocr, textToPages } from './lib/docText';
import { compressImage } from './lib/images';
import { parseReceipt } from './lib/receiptParse';
import { EXPENSE_CATEGORIES } from './lib/travel';
import type { Expense, Trip } from './lib/types';

export const MAX_FILE = 15 * 1024 * 1024;
export const ACCEPT = '.pdf,.docx,.txt,.eml,.htm,.html,image/*,application/pdf';

type Patch = Partial<Expense>;
type Progress = (text: string) => void;

/** erkannte Werte als Änderung; nur leere bzw. Standardfelder werden überschrieben */
export function guessPatch(text: string, trip: Trip, current: Expense): Patch {
  const g = parseReceipt(text, { from: trip.departure.slice(0, 10), to: trip.return.slice(0, 10) });
  const patch: Patch = {};
  const auto: NonNullable<Expense['auto']> = [];
  if (g.amount && !(Number(current.amount) > 0)) { patch.amount = g.amount; auto.push('amount'); }
  if (g.currency && (!current.currency || current.currency === 'EUR') && g.currency !== (current.currency ?? 'EUR')) { patch.currency = g.currency; auto.push('currency'); }
  if (g.date) { patch.date = g.date; auto.push('date'); }
  if (g.category && EXPENSE_CATEGORIES.includes(g.category)) { patch.category = g.category; auto.push('category'); }
  if (g.vendor && !current.note?.trim()) { patch.note = g.vendor; auto.push('note'); }
  if (auto.length) patch.auto = auto;
  return patch;
}

/** Hochgeladene Datei → Beleg speichern + auslesen */
export async function importFile(file: File, trip: Trip, current: Expense, progress?: Progress): Promise<{ patch: Patch; found: boolean; via: string }> {
  if (file.size > MAX_FILE) throw new Error(`${file.name}: Datei ist größer als 15 MB`);
  const kind = kindOf(file);
  const patch: Patch = { receipt: undefined };
  if (kind === 'image') {
    progress?.('Bild wird gespeichert …');
    patch.receiptPages = [await compressImage(file, 2000, 0.82)];
    patch.receiptFile = undefined;
  } else {
    patch.receiptFile = { name: file.name, type: file.type || (kind === 'docx' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/octet-stream'), dataUrl: await fileToDataUrl(file) };
    patch.receiptPages = undefined;
  }
  progress?.('Beleg wird ausgelesen …');
  let text = '', via = 'none';
  try {
    const r = await extractText(file, (p, step) => progress?.(`${step} … ${Math.round(p * 100)} %`));
    text = r.text; via = r.via;
  } catch (e) {
    progress?.('Auslesen nicht möglich: ' + (e as Error).message);
  }
  // Word, E-Mail, Text: für Concur als PDF-Seiten aufbereiten (Original bleibt gespeichert)
  if ((kind === 'docx' || kind === 'text') && text.trim()) patch.receiptPages = textToPages(text, file.name);
  const guess = text.trim() ? guessPatch(text, trip, current) : {};
  return { patch: { ...patch, ...guess }, found: !!guess.auto?.length, via };
}

/** Gescannte Seite (Bild) auslesen – z. B. nach dem Belegscanner */
export async function analyzeScan(pageDataUrl: string, trip: Trip, current: Expense, progress?: Progress): Promise<Patch> {
  const blob = await (await fetch(pageDataUrl)).blob();
  const text = await ocr(blob, (p) => progress?.(`Texterkennung … ${Math.round(p * 100)} %`));
  return guessPatch(text, trip, current);
}

export const autoLabel: Record<NonNullable<Expense['auto']>[number], string> = { date: 'Datum', amount: 'Betrag', currency: 'Währung', category: 'Kategorie', note: 'Anbieter' };
