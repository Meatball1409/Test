import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLogoUrl } from '../brand';
import { useSettings } from '../db';
import { reportPages, scopedReportCss } from '../lib/report';
import type { ServiceReport } from '../lib/types';

const PAGE_PX = 793.7; // 210 mm bei 96 dpi
const SCOPE = '.rp';
let cssInjected = false;
function injectCss() {
  if (cssInjected) return;
  cssInjected = true;
  const st = document.createElement('style');
  st.textContent = scopedReportCss(SCOPE) + `
${SCOPE} .page { box-shadow: 0 2px 14px rgba(0,0,0,.18); margin: 0 auto 18px; }
@media print {
  @page { size: A4; margin: 0; }
  html, body { background: #fff !important; }
  body > *:not(#print-root) { display: none !important; }
  #print-root { display: block !important; }
  #print-root ${SCOPE} .page { box-shadow: none; margin: 0; }
}
#print-root { display: none; }`;
  document.head.appendChild(st);
}

/** Dokument-Vorschau (A4-Seiten, verkleinert auf die verfügbare Breite) */
export function ReportPreview({ report, pages, maxWidth, zoom, pad = 0 }: { report: ServiceReport; pages?: number; maxWidth?: number; zoom?: number; pad?: number }) {
  injectCss();
  const s = useSettings();
  const logo = useLogoUrl();
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const html = useMemo(() => {
    const all = reportPages(report, { companyName: s.companyName, logoDataUrl: logo });
    if (!pages) return all;
    return all.split('<section class="page"').slice(0, pages + 1).join('<section class="page"');
  }, [report, s.companyName, logo, pages]);
  const count = (html.match(/<section class="page"/g) ?? []).length;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => Math.min(1, ((maxWidth ?? el.clientWidth) - pad) / PAGE_PX);
    const ro = new ResizeObserver(() => setScale(fit()));
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth, pad]);
  const sc = zoom ?? scale;
  return (
    <div ref={box} className="doc-preview" translate="no" style={{ height: count * (1122.5 + 18) * sc, minWidth: zoom ? PAGE_PX * sc : undefined }}>
      <div className="rp" style={{ transform: `scale(${sc})`, transformOrigin: 'top left', width: PAGE_PX, left: pad ? `max(0px, calc(50% - ${PAGE_PX * sc / 2}px))` : 0 }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

/** Vollbild-Vorschau: Seiten auf Bildschirmbreite, Zoom, Esc schließt */
export function FullPreview({ report, onClose, actions }: { report: ServiceReport; onClose: () => void; actions?: ReactNode }) {
  const [zoom, setZoom] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(1);
  const body = useRef<HTMLDivElement>(null);
  const total = useMemo(() => (reportPages(report, { companyName: '' }).match(/<section class="page"/g) ?? []).length, [report]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') setZoom((z) => step(z, 1));
      else if (e.key === '-') setZoom((z) => step(z, -1));
      else if (e.key === '0') setZoom(undefined);
    };
    window.addEventListener('keydown', k);
    const ov = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ov; };
  }, [onClose]);
  const step = (z: number | undefined, d: number) => {
    const cur = z ?? Math.min(1, ((body.current?.clientWidth ?? PAGE_PX) - 32) / PAGE_PX);
    return Math.min(3, Math.max(0.25, Math.round((cur + d * 0.25) * 4) / 4));
  };
  function onScroll() {
    const el = body.current;
    if (!el || !total) return;
    setPage(Math.min(total, Math.max(1, Math.floor((el.scrollTop + el.clientHeight / 3) / (el.scrollHeight / total)) + 1)));
  }
  return (
    <div className="fullview" role="dialog" aria-modal="true" aria-label="Vorschau im Vollbild">
      <header>
        <button className="icon" onClick={onClose} aria-label="Schließen">✕</button>
        <b className="fv-title">{report.customer || 'Servicebericht'}</b>
        <span className="fv-page">Seite {page} / {total}</span>
        <span className="spacer" />
        <div className="seg" role="group" aria-label="Zoom">
          <button onClick={() => setZoom((z) => step(z, -1))} aria-label="Verkleinern">−</button>
          <button className={zoom === undefined ? 'on' : ''} onClick={() => setZoom(undefined)}>{zoom === undefined ? 'Breite' : `${Math.round(zoom * 100)} %`}</button>
          <button onClick={() => setZoom((z) => step(z, 1))} aria-label="Vergrößern">+</button>
        </div>
        {actions && <div className="fv-actions fv-top">{actions}</div>}
      </header>
      <div className="fv-body" ref={body} onScroll={onScroll}>
        <ReportPreview report={report} zoom={zoom} pad={32} />
      </div>
      {actions && <footer className="fv-actions fv-bottom">{actions}</footer>}
    </div>
  );
}

/** Druckt den Bericht in diesem Fenster (im Druckdialog „Als PDF sichern“ wählen) */
export function printReport(html: string, title: string) {
  printHtml(`<div class="rp">${html}</div>`, title);
}

/** Beliebiges HTML drucken (Druckdialog → „Als PDF sichern“) */
export function printHtml(inner: string, title: string) {
  injectCss();
  let root = document.getElementById('print-root');
  if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
  root.innerHTML = inner;
  const oldTitle = document.title;
  document.title = title; // wird von vielen Browsern als Dateiname vorgeschlagen
  const imgs = [...root.querySelectorAll('img')];
  void Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))).then(() => {
    window.print();
    setTimeout(() => { document.title = oldTitle; }, 1000);
  });
}
