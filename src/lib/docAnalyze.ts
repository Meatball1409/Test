/** Reisedokument (Foto oder PDF) auf dem Gerät auswerten: Seitenbilder, Texterkennung, MRZ, Ablaufdaten, Impfungen */
import { countryInText } from './countries3';
import { ocr, ocrWorker, pdfPagesToCanvas, kindOf } from './docText';
import { expiryFromText, parseMrz, type MrzResult } from './mrz';
import { pdfLines } from './pdfText';
import { loadImage, toCanvas } from './scan';
import { parseVaccinations } from './traveldocs';
import type { DocKind, Vaccination } from './types';
import { todayISO } from './dates';

export interface DocAnalysis {
  pages: string[];
  text: string;
  mrz: MrzResult | null;
  kind: DocKind;
  country?: string;
  expires?: string;
  vaccinations: Omit<Vaccination, 'id'>[];
}

type Progress = (p: number, step: string) => void;

function rotate(c: HTMLCanvasElement, deg: 0 | 90 | 270): HTMLCanvasElement {
  if (!deg) return c;
  const o = document.createElement('canvas');
  o.width = c.height; o.height = c.width;
  const g = o.getContext('2d')!;
  g.translate(o.width / 2, o.height / 2); g.rotate((deg * Math.PI) / 180); g.drawImage(c, -c.width / 2, -c.height / 2);
  return o;
}
/** unteres Drittel (dort sitzt die MRZ), vergrößert und in Graustufen */
function mrzCrop(c: HTMLCanvasElement): HTMLCanvasElement {
  const top = Math.round(c.height * 0.6), h = c.height - top;
  const scale = Math.min(2.5, Math.max(1, 1600 / c.width));
  const o = document.createElement('canvas');
  o.width = Math.round(c.width * scale); o.height = Math.round(h * scale);
  const g = o.getContext('2d')!;
  g.filter = 'grayscale(1) contrast(1.6)';
  g.drawImage(c, 0, top, c.width, h, 0, 0, o.width, o.height);
  return o;
}

async function ocrMrz(c: HTMLCanvasElement): Promise<string> {
  const w = await ocrWorker();
  await w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<' });
  try { return (await w.recognize(c)).data.text; } finally { await w.setParameters({ tessedit_char_whitelist: '' }); }
}

/** waagrechter Streifen k von n (mit Überlappung) */
function strip(c: HTMLCanvasElement, k: number, n: number): HTMLCanvasElement {
  const h = c.height / n, top = Math.max(0, Math.round(k * h - h * 0.2)), bottom = Math.min(c.height, Math.round((k + 1) * h + h * 0.2));
  const o = document.createElement('canvas');
  o.width = c.width; o.height = bottom - top;
  o.getContext('2d')!.drawImage(c, 0, top, c.width, o.height, 0, 0, o.width, o.height);
  return o;
}
async function ocrBlock(c: HTMLCanvasElement): Promise<string> {
  const w = await ocrWorker();
  await w.setParameters({ tessedit_pageseg_mode: '6' });
  try { return (await w.recognize(c)).data.text; } finally { await w.setParameters({ tessedit_pageseg_mode: '3' }); }
}

const toJpeg = (c: HTMLCanvasElement) => toCanvas(c, 0, 1600).toDataURL('image/jpeg', 0.82);

export async function analyzeDoc(file: File, progress: Progress = () => {}): Promise<DocAnalysis> {
  const today = todayISO();
  const kind = kindOf(file);
  let canvases: HTMLCanvasElement[] = [];
  let text = '';
  progress(0.02, 'Datei wird gelesen');
  if (kind === 'pdf') {
    text = (await pdfLines(file)).join('\n');
    canvases = await pdfPagesToCanvas(file, 4, 2);
  } else if (kind === 'image') {
    canvases = [toCanvas(await loadImage(file), 0, 2200)];
  } else throw new Error('Bitte ein Foto oder eine PDF hochladen');

  // 1. Volltext (bei Text-PDFs schon vorhanden)
  if (text.replace(/\s/g, '').length < 40) {
    text = '';
    for (const [i, c] of canvases.entries()) {
      text += (await ocr(c, (p) => progress(0.05 + 0.5 * ((i + p) / canvases.length), 'Texterkennung'))) + '\n';
    }
  }
  // 2. MRZ – erst im Volltext, sonst gezielt im unteren Bereich (auch gedrehte Fotos)
  let mrz = parseMrz(text);
  // unsicheres Ergebnis: MRZ gezielt nachlesen (nur MRZ-Zeichen, auch gedreht) und sauberes Ergebnis bevorzugen
  if ((!mrz || !mrz.checked || mrz.corrected) && !/impf|vaccinat|vaccin/i.test(text)) {
    const tries: [number, 0 | 90 | 270][] = [];
    canvases.slice(0, 2).forEach((_, i) => tries.push([i, 0], [i, 90], [i, 270]));
    for (const [k, [i, deg]] of tries.entries()) {
      progress(0.6 + 0.38 * (k / tries.length), 'Maschinenlesbare Zone wird gesucht');
      const t = await ocrMrz(mrzCrop(rotate(canvases[i], deg)));
      const m = parseMrz(t);
      if (m && (!mrz || (m.checked && !m.corrected))) { mrz = m; if (deg) canvases[i] = rotate(canvases[i], deg); }
      if (mrz?.checked && !mrz.corrected) break;
    }
  }
  // 3. Kein MRZ: Seite in Streifen lesen – Impfpass-Etiketten und Tabellen erkennt die Texterkennung so deutlich besser
  if (!mrz && kind === 'image' && (/impf|vaccin/i.test(text) || text.replace(/\s/g, '').length < 300)) {
    const N = 6;
    for (const [i, c] of canvases.slice(0, 2).entries()) {
      for (let k = 0; k < N; k++) {
        progress(0.6 + 0.38 * ((i * N + k) / (N * Math.min(2, canvases.length))), 'Seite wird genauer gelesen');
        text += '\n' + (await ocrBlock(strip(c, k, N)));
      }
    }
  }
  progress(1, 'Fertig');

  const vaccinations = /impf|vaccinat|vaccin|certificat/i.test(text) ? parseVaccinations(text, today) : [];
  let docKind: DocKind = mrz?.kind ?? 'sonstig';
  if (!mrz) {
    if (vaccinations.length || /impfpass|impfausweis|impfung|vaccination|certificat international/i.test(text)) docKind = 'impfpass';
    else if (/visa|visum|\besta\b|\beta\b|travel authori[sz]ation|einreisegenehmigung/i.test(text)) docKind = 'visum';
    else if (/reisepass|passport|passeport/i.test(text)) docKind = 'pass';
  }
  return {
    pages: canvases.map(toJpeg), text, mrz, kind: docKind,
    country: mrz ? (mrz.kind === 'visum' ? mrz.issuerName : mrz.issuerName) : docKind === 'visum' ? countryInText(text) : undefined,
    expires: mrz?.expires ?? (docKind === 'impfpass' ? undefined : expiryFromText(text)),
    vaccinations,
  };
}
