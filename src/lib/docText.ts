/**
 * Text aus hochgeladenen Belegen holen – alles auf dem Gerät:
 * - PDF mit Text: pdf.js; PDF ohne Text (Scan): Seiten rendern + Texterkennung
 * - Word (.docx): ZIP entpacken (DecompressionStream) und document.xml lesen
 * - E-Mail (.eml), HTML, Text: direkt
 * - Bilder: Texterkennung (Tesseract, Dateien liegen unter /ocr in TechDesk selbst)
 */
import { pdfLines } from './pdfText';

export type FileKind = 'pdf' | 'docx' | 'image' | 'text' | 'other';
export function kindOf(f: { name: string; type: string }): FileKind {
  const n = f.name.toLowerCase();
  if (f.type === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (n.endsWith('.docx') || f.type.includes('wordprocessingml')) return 'docx';
  if (f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/.test(n)) return 'image';
  if (f.type.startsWith('text/') || /\.(txt|eml|html?|csv|xml|json|md)$/.test(n) || f.type === 'message/rfc822') return 'text';
  return 'other';
}

/* ---------- Texterkennung (lazy, offline) ---------- */

type OcrWorker = { recognize(img: Blob | HTMLCanvasElement): Promise<{ data: { text: string } }>; setParameters(p: Record<string, string>): Promise<unknown>; terminate(): Promise<unknown> };
let worker: Promise<OcrWorker> | null = null;
let onProgress: ((p: number) => void) | null = null;
export function ocrWorker(): Promise<OcrWorker> {
  worker ??= (async () => {
    const { createWorker, OEM } = await import('tesseract.js');
    const base = new URL('ocr/', document.baseURI).href;
    return createWorker(['deu', 'eng'], OEM.LSTM_ONLY, {
      workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true, workerBlobURL: false,
      logger: (m: { status: string; progress: number }) => { if (m.status === 'recognizing text') onProgress?.(m.progress); },
    }) as unknown as OcrWorker;
  })().catch((e) => { worker = null; throw e; });
  return worker;
}
export async function ocr(img: Blob | HTMLCanvasElement, progress?: (p: number) => void): Promise<string> {
  const w = await ocrWorker();
  onProgress = progress ?? null;
  try { return (await w.recognize(img)).data.text; } finally { onProgress = null; }
}

/* ---------- Word (.docx) ---------- */

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Response(new Blob([data as BlobPart]).stream().pipeThrough(ds));
  return new Uint8Array(await out.arrayBuffer());
}
/** Eine Datei aus einem ZIP lesen (über das zentrale Verzeichnis) */
export async function unzipEntry(zip: Uint8Array, name: string): Promise<Uint8Array | null> {
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65_557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return null;
  let p = dv.getUint32(eocd + 16, true);
  const count = dv.getUint16(eocd + 10, true);
  const dec = new TextDecoder();
  for (let k = 0; k < count && dv.getUint32(p, true) === 0x02014b50; k++) {
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nLen = dv.getUint16(p + 28, true), xLen = dv.getUint16(p + 30, true), cLen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const fname = dec.decode(zip.subarray(p + 46, p + 46 + nLen));
    if (fname === name) {
      const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
      const raw = zip.subarray(start, start + size);
      return method === 0 ? raw : method === 8 ? inflateRaw(raw) : null;
    }
    p += 46 + nLen + xLen + cLen;
  }
  return null;
}
/** Text aus document.xml: Absätze und Tabellenzeilen werden zu Zeilen */
export function docxXmlToText(xml: string): string {
  return xml
    .replace(/<w:tab\/>/g, '\t').replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n').replace(/<\/w:tc>/g, '\t').replace(/<\/w:tr>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- E-Mail / HTML ---------- */

export function htmlToText(html: string): string {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d)>/gi, '\n').replace(/<\/t[dh]>/gi, '\t')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&euro;/g, '€').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
/** E-Mail (.eml): quoted-printable/Base64-Teile dekodieren, HTML zu Text */
export function emlToText(raw: string): string {
  const qp = (s: string) => s.replace(/=\r?\n/g, '').replace(/(=[0-9A-F]{2})+/gi, (m) => { try { return new TextDecoder().decode(Uint8Array.from(m.split('=').filter(Boolean).map((h) => parseInt(h, 16)))); } catch { return m; } });
  const parts = raw.split(/\r?\n--[^\r\n]+\r?\n/);
  const texts = parts.map((part) => {
    const [head, ...bodyParts] = part.split(/\r?\n\r?\n/);
    let body = bodyParts.join('\n\n');
    if (/content-transfer-encoding:\s*base64/i.test(head)) { try { body = new TextDecoder().decode(Uint8Array.from(atob(body.replace(/\s+/g, '')), (c) => c.charCodeAt(0))); } catch { /* bleibt */ } }
    else if (/quoted-printable/i.test(head)) body = qp(body);
    return /text\/html/i.test(head) || /<html|<body|<table/i.test(body) ? htmlToText(body) : body;
  });
  const subject = raw.match(/^Subject:\s*(.+)$/im)?.[1] ?? '';
  const from = raw.match(/^From:\s*(.+)$/im)?.[1]?.replace(/<.*?>/, '').replace(/"/g, '').trim() ?? '';
  return [from, subject, ...texts.filter((t) => t.trim() && !/^content-type/i.test(t.trim()))].join('\n');
}

/* ---------- PDF ohne Text (Scan) ---------- */

export async function pdfPagesToCanvas(file: Blob, maxPages = 2, scale = 2): Promise<HTMLCanvasElement[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const out: HTMLCanvasElement[] = [];
  for (let i = 1; i <= Math.min(maxPages, doc.numPages); i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext('2d')!, viewport: vp, canvas: c } as never).promise;
    out.push(c);
  }
  return out;
}

/** Text eines Belegs – mit Fortschritt (0–1) für die Texterkennung */
export async function extractText(file: File, progress?: (p: number, step: string) => void): Promise<{ text: string; via: 'text' | 'ocr' | 'none' }> {
  const kind = kindOf(file);
  if (kind === 'pdf') {
    const text = (await pdfLines(file)).join('\n');
    if (text.replace(/\s/g, '').length > 30) return { text, via: 'text' };
    progress?.(0, 'Gescannte PDF – Texterkennung');
    const pages = await pdfPagesToCanvas(file);
    let all = '';
    for (const [i, c] of pages.entries()) all += (await ocr(c, (p) => progress?.((i + p) / pages.length, 'Texterkennung'))) + '\n';
    return { text: all, via: 'ocr' };
  }
  if (kind === 'docx') {
    const xml = await unzipEntry(new Uint8Array(await file.arrayBuffer()), 'word/document.xml');
    return xml ? { text: docxXmlToText(new TextDecoder().decode(xml)), via: 'text' } : { text: '', via: 'none' };
  }
  if (kind === 'text') {
    const raw = await file.text();
    const n = file.name.toLowerCase();
    return { text: n.endsWith('.eml') || /^(from|received|mime-version):/im.test(raw.slice(0, 2000)) ? emlToText(raw) : /\.html?$/.test(n) ? htmlToText(raw) : raw, via: 'text' };
  }
  if (kind === 'image') {
    progress?.(0, 'Texterkennung');
    return { text: await ocr(file, (p) => progress?.(p, 'Texterkennung')), via: 'ocr' };
  }
  return { text: '', via: 'none' };
}

/* ---------- Text als Seitenbild (für Concur, wenn das Original kein PDF/Bild ist) ---------- */

export function textToPages(text: string, title: string): string[] {
  const W = 1240, H = 1754, M = 90, LH = 34;
  const lines: string[] = [];
  const c0 = document.createElement('canvas').getContext('2d')!;
  c0.font = '26px Arial, sans-serif';
  for (const para of text.split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/)) {
      const t = cur ? cur + ' ' + w : w;
      if (c0.measureText(t).width > W - 2 * M && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    lines.push(cur);
  }
  const per = Math.floor((H - 2 * M - 70) / LH);
  const pages: string[] = [];
  for (let i = 0; i < Math.max(1, Math.ceil(lines.length / per)) && i < 10; i++) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#111';
    g.font = 'bold 28px Arial, sans-serif'; g.fillText(title, M, M);
    g.font = '26px Arial, sans-serif';
    lines.slice(i * per, (i + 1) * per).forEach((l, k) => g.fillText(l, M, M + 70 + k * LH));
    pages.push(c.toDataURL('image/jpeg', 0.85));
  }
  return pages;
}

export const fileToDataUrl = (f: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(f); });
