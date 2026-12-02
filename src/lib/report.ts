import { toPlainText } from './templates';
import type { NumberedItem, ReportProblem, ServiceReport } from './types';
import { T } from './reportI18n';

export const M = '[___]';
const v = (s?: string) => (s && s.trim() ? s.trim() : M);
const pad2 = (n: number) => String(n).padStart(2, '0');

export function emptyReport(id: string, technician = ''): ServiceReport {
  const now = new Date().toISOString();
  return {
    id, createdAt: now, updatedAt: now, topic: '', servicePeriod: '', customer: '', site: '', equipment: '',
    machineNumbers: '', projectNumber: '', technicians: technician, assignmentType: '', initialSituation: '',
    findings: [{ title: '', text: '' }], recommendations: [], conclusion: '', openItems: [], problems: [],
  };
}

const filled = (items: NumberedItem[]) => items.filter((i) => i.title.trim() || i.text.trim() || (i.photos?.length ?? 0) > 0);

/** gefüllte Probleme */
export const problemsOf = (r: ServiceReport): ReportProblem[] =>
  r.noProblem ? [] : (r.problems ?? []).filter((p) => p.problem.trim() || p.cause.trim() || p.solution.trim() || p.measures.trim() || (p.photos?.length ?? 0) > 0);

/** Felder, die im Bericht noch fehlen (werden im FSM-Text als [___] markiert) – Pflichtfelder wie in der FSM-Checkliste */
export function missingFields(r: ServiceReport): string[] {
  const t = T(r.lang);
  const out: string[] = [];
  const req: [keyof ServiceReport, string][] = [
    ['servicePeriod', t.servicePeriod], ['customer', t.customer], ['site', t.site], ['equipment', t.equipment],
    ['projectNumber', t.projectNo], ['machineNumbers', t.machineNos], ['technicians', t.technicians], ['assignmentType', t.assignment],
  ];
  for (const [k, label] of req) if (!String(r[k] ?? '').trim()) out.push(label);
  const f = filled(r.findings);
  if (f.length === 0) out.push(t.work);
  f.forEach((x, i) => { if (!x.text.trim() && !x.title.trim()) out.push(`${t.work} ${i + 1}`); });
  if (!r.noFurtherMeasures && filled(r.recommendations).length === 0) out.push(t.further);
  if (!r.noCounter) {
    if (!/^\d+$/.test((r.operatingHours ?? '').trim())) out.push(t.hours);
    if (!/^\d+$/.test((r.machineCycles ?? '').trim())) out.push(t.cycles);
  }
  if (!r.safetyOk) out.push(t.step2);
  if (!r.noProblem) {
    const ps = problemsOf(r);
    if (ps.length === 0) out.push(t.problem);
    ps.forEach((x, i) => {
      if (!x.problem.trim()) out.push(`${t.problem} ${i + 1}`);
      if (!x.solution.trim() && !x.measures.trim()) out.push(`${t.problem} ${i + 1}: ${t.solution} / ${t.problemMeasures}`);
    });
  }
  return out;
}

export interface FsmField { label: string; text: string; check?: boolean; required?: boolean }
export interface FsmSection { step: string; title: string; fields: FsmField[] }

const joinItems = (items: NumberedItem[]) =>
  items.map((x, i) => [`${i + 1}. ${x.title.trim()}`.trim(), x.text.trim()].filter((l) => l && l !== `${i + 1}.`).join('\n') || `${i + 1}. ${M}`).join('\n\n');

/** Aufbau wie die FSM-Checkliste: jedes Feld einzeln zum Kopieren */
export function fsmSections(r: ServiceReport): FsmSection[] {
  const t = T(r.lang);
  const f = filled(r.findings), rec = filled(r.recommendations);
  const s1: FsmSection = { step: '1', title: t.step1, fields: [
    { label: t.arrival, text: r.initialSituation.trim() },
    { label: t.work, text: f.length ? joinItems(f) : M, required: true },
    { label: t.noFurther, text: r.noFurtherMeasures ? t.yes : '', check: true },
    ...(r.noFurtherMeasures ? [] : [{ label: t.further, text: rec.length ? joinItems(rec) : M, required: true }]),
    { label: t.helpdesk, text: (r.helpdeskInfo ?? '').trim() },
  ] };
  const s11: FsmSection = { step: '1.1', title: t.step11, fields: [{ label: t.noProblem, text: r.noProblem ? t.yes : '', check: true }] };
  if (!r.noProblem) {
    const ps = problemsOf(r);
    (ps.length ? ps : [{ problem: '', cause: '', solution: '', measures: '' }]).forEach((p, i) => {
      const n = ps.length > 1 ? ` ${i + 1}` : '';
      s11.fields.push(
        { label: t.problem + n, text: v(p.problem), required: true },
        { label: t.cause + n, text: p.cause.trim() },
        { label: t.solution + n, text: p.solution.trim() || (p.measures.trim() ? '' : M) },
        { label: t.problemMeasures + n, text: p.measures.trim() },
      );
    });
  }
  const s12: FsmSection = { step: '1.2', title: t.step12, fields: [{ label: t.noCounter, text: r.noCounter ? t.yes : '', check: true },
    ...(r.noCounter ? [] : [{ label: t.hours, text: v(r.operatingHours), required: true }, { label: t.cycles, text: v(r.machineCycles), required: true }])] };
  const s2: FsmSection = { step: '2', title: t.step2, fields: [
    { label: t.safetyShort, text: r.safetyOk === 'ja' ? t.yes : r.safetyOk === 'nein' ? t.no : M, required: true },
    { label: t.remarks, text: (r.customerRemarks ?? '').trim() },
  ] };
  return [s1, s11, s12, s2];
}

/** Plain text für SAP FSM: keine Tabellen, keine Markdown-Zeichen, Überschriften in GROSSBUCHSTABEN */
export function fsmText(r: ServiceReport): string {
  const t = T(r.lang);
  const L: string[] = [];
  L.push(t.report.toUpperCase() + (r.topic.trim() ? ' - ' + r.topic.trim().toUpperCase() : ''), '');
  L.push(t.general.toUpperCase());
  L.push(`${t.servicePeriod}: ${v(r.servicePeriod)}`);
  L.push(`${t.customerSite}: ${v(r.customer)} / ${v(r.site)}`);
  L.push(`${t.equipment}: ${v(r.equipment)}`);
  L.push(`${t.projectNo}: ${v(r.projectNumber ?? '')}`);
  L.push(`${t.machineNos}: ${v(r.machineNumbers)}`);
  L.push(`${t.technicians}: ${v(r.technicians)}`);
  L.push(`${t.assignment}: ${v(r.assignmentType)}`, '');
  for (const sec of fsmSections(r)) {
    L.push(`${sec.step} ${sec.title.toUpperCase()}`);
    for (const fl of sec.fields) {
      if (fl.check) { if (fl.text) L.push(`${fl.label}: ${fl.text}`); continue; }
      if (!fl.text) continue;
      L.push(`${fl.label}:`, fl.text, '');
    }
    if (L[L.length - 1] !== '') L.push('');
  }
  const open = r.openItems.filter((o) => o.trim());
  if (r.conclusion.trim() || open.length) {
    L.push(t.conclusion.toUpperCase());
    if (r.conclusion.trim()) L.push(r.conclusion.trim());
    if (open.length) L.push('', `${t.openItems}:`, ...open.map((o) => `- ${o.trim()}`));
  }
  while (L[L.length - 1] === '') L.pop();
  return toPlainText(L.join('\n'));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const paras = (s: string) => esc(v(s)).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

export interface Branding { companyName: string; logoDataUrl?: string }

/** Kunden-Version als druckfertiges HTML (A4). Über „Drucken → Als PDF speichern“ wird daraus die PDF. */
export function customerHtml(r: ServiceReport, b: Branding, summary = r.summary): string {
  return `<!doctype html><html lang="${r.lang ?? 'en'}"><head><meta charset="utf-8"><title>${fileName(r)}</title><style>${REPORT_CSS}</style></head><body>${reportPages(r, b, summary)}</body></html>`;
}

export function fileName(r: ServiceReport, ext = ''): string {
  const clean = (x: string) => x.trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '');
  const date = (r.departure || r.arrival) ? (r.departure || r.arrival)!.split('-').reverse().join('.') : new Date().toLocaleDateString('de-DE');
  return [T(r.lang).fileReport.replace(/ /g, '_'), clean(r.customer || 'Customer'), clean(r.site), date].filter(Boolean).join('_') + ext;
}

/** Nur die Seiten (ohne <html>) – für Vorschau und Druck innerhalb der App */
export function reportPages(r: ServiceReport, b: Branding, summary = r.summary): string {
  const t = T(r.lang);
  const logo = (h: string, size: string) => b.logoDataUrl
    ? `<img src="${b.logoDataUrl}" alt="${esc(b.companyName)}" style="height:${h};width:auto;display:block">`
    : `<span class="logo" style="font-size:${size}">${esc(b.companyName || 'SERVICE')}</span>`;
  const dateLabel = v(r.servicePeriod);
  let page = 1;
  const footer = () => `<div class="footer">${logo('4.6mm', '8.5pt')}<span>${esc(v(r.customer))} · ${t.report} ${esc(dateLabel)}</span><span>${++page}</span></div>`;
  const shell = (inner: string) => `<section class="page"><div class="topstripe"></div><div class="content">${inner}</div>${footer()}</section>`;
  const sec = (n: string, title: string) => `<div class="section"><span class="n">${n}</span><h2>${title}</h2></div>`;

  const cover = `<section class="page"><div class="cover-left">${logo('12mm', '15pt')}
    <div class="kicker">${t.report}</div><h1 class="cover-title">${esc(v(r.topic))}</h1>
    <div class="cover-sub">${esc(v(r.assignmentType))}</div><div class="cover-bar"></div>
    <div class="cover-foot">${t.confidential} ${esc(v(r.customer))}</div></div>
    <div class="cover-right"><div class="meta">
    ${[[t.customer, r.customer], [t.site, r.site], [t.projectNo, r.projectNumber ?? ''], [t.machineNo, r.machineNumbers], [t.serviceDate, r.servicePeriod], [t.technician, r.technicians]]
      .map(([k, x]) => `<div><span>${k}</span><b>${esc(v(x))}</b></div>`).join('')}
    </div></div></section>`;

  let no = 0;
  const N = () => pad2(++no);
  const sum = summary && (summary.problem || summary.cause || summary.result)
    ? sec(N(), t.summary) + `<div class="grid3">${[[t.problem, summary.problem], [t.cause, summary.cause], [t.result, summary.result]]
      .map(([k, x]) => `<div class="card"><h3>${k}</h3>${paras(x)}</div>`).join('')}</div>` : '';
  const info = [[t.servicePeriod, r.servicePeriod], [t.customer, r.customer], [t.site, r.site], [t.equipment, r.equipment],
    [t.projectNo, r.projectNumber ?? ''], [t.machineNos, r.machineNumbers], [t.technicians, r.technicians], [t.assignment, r.assignmentType],
    ...(r.noCounter ? [] : [[t.hours, r.operatingHours ?? ''], [t.cycles, r.machineCycles ?? '']])]
    .map(([k, x]) => `<tr><td>${k}</td><td>${esc(v(x))}</td></tr>`).join('');
  const page2 = shell(sum + sec(N(), t.general) + `<div class="card"><table class="info">${info}</table></div>`
    + (r.initialSituation.trim() ? sec(N(), t.arrival) + `<div class="card">${paras(r.initialSituation)}</div>` : ''));

  // Karte mit Nummer, Text und Fotos (Hauptfoto rechts, weitere als Reihe darunter)
  const photoCard = (num: number, title: string, bodyHtml: string, photos: string[]) => {
    const ph = photos.filter(Boolean);
    const extra = ph.slice(1);
    const body = `<div><h4>${esc(v(title))}</h4>${bodyHtml}${extra.length ? `<div class="photo-row">${extra.map((p) => `<div class="photo sm"><img src="${p}" alt=""></div>`).join('')}</div>` : ''}</div>`;
    return ph.length
      ? `<div class="card finding"><span class="num">${pad2(num)}</span>${body}<div class="photo"><img src="${ph[0]}" alt=""></div></div>`
      : `<div class="card finding" style="grid-template-columns:13mm 1fr"><span class="num">${pad2(num)}</span>${body}</div>`;
  };
  const paged = <X,>(list: X[], photosOf: (x: X) => string[] | undefined, title: string, render: (x: X, i: number) => string) => {
    if (!list.length) return [] as string[];
    const n0 = N();
    const pages: string[] = [];
    let counter = 0;
    for (let i = 0; i < list.length;) {
      const per = list.slice(i, i + 3).some((x) => (photosOf(x)?.length ?? 0) > 1) ? 2 : 3;
      const grp = list.slice(i, i + per);
      pages.push(shell(sec(n0, title + (i ? ' ' + t.cont : '')) + grp.map((x) => render(x, counter++)).join('')));
      i += per;
    }
    return pages;
  };
  const work = paged(filled(r.findings), (x) => x.photos, t.work, (x, i) => photoCard(i + 1, x.title, x.text.trim() ? paras(x.text) : '', x.photos ?? []));
  const ps = problemsOf(r);
  const row = (k: string, x: string) => (x.trim() ? `<h3 style="margin-top:2.4mm">${k}</h3>${paras(x)}` : '');
  const problems = r.noProblem
    ? [shell(sec(N(), t.step11) + `<div class="card"><p>${t.noProblemText}</p></div>`)]
    : paged(ps, (x) => x.photos, t.step11, (x, i) => photoCard(i + 1, x.problem, row(t.cause, x.cause) + row(t.solution, x.solution) + row(t.problemMeasures, x.measures), x.photos ?? []));

  const recs = filled(r.recommendations);
  const open = r.openItems.filter((o) => o.trim());
  const further = r.noFurtherMeasures
    ? sec(N(), t.further) + `<div class="card"><p>${t.noFurtherText}</p></div>`
    : recs.length ? sec(N(), t.further) + recs.map((x, i) => `<div class="card rec"><span class="num">${pad2(i + 1)}</span><div><h4>${esc(v(x.title))}</h4>${x.text.trim() ? paras(x.text) : ''}</div></div>`).join('') : '';
  const safety = r.safetyOk || (r.customerRemarks ?? '').trim()
    ? sec(N(), t.step2) + `<div class="card"><h3>${t.safetyShort}</h3><p><b>${r.safetyOk === 'ja' ? t.yes : r.safetyOk === 'nein' ? t.no : M}</b></p>${(r.customerRemarks ?? '').trim() ? `<h3 style="margin-top:4mm">${t.remarks}</h3>${paras(r.customerRemarks!)}` : ''}</div>` : '';
  const sign = `<div class="sign"><div>${t.signTech}</div><div>${t.signCustomer}</div></div>`;
  // Unterschriften wie bisher in der letzten Karte (Abschluss), sonst in einer eigenen Karte
  const concl = r.conclusion.trim() || open.length
    ? sec(N(), t.conclusion) + `<div class="card">${r.conclusion.trim() ? `<p><b>${esc(r.conclusion.trim())}</b></p>` : ''}${open.length ? `<h3 style="margin-top:4mm">${t.openItems}</h3><ul class="open">${open.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
    ${sign}</div>` : `<div class="card">${sign}</div>`;
  const last = shell(further + safety + concl);

  return `${cover}${page2}${work.join('')}${problems.join('')}${last}`;
}

export const REPORT_CSS = `@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --navy:#1E2B50; --bg:#F5F6F9; --card:#FDFDFE; --accent:#3B82C4; --sub:#2B6CB0; --text:#4A5064; --muted:#5F6370; --line:#E1E4EC; }
body { font-family:'Inter',Arial,sans-serif; color:var(--text); font-size:9.6pt; line-height:1.5; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page { width:210mm; height:297mm; position:relative; overflow:hidden; background:var(--bg); page-break-after:always; }
.page:last-child { page-break-after:auto; }
.logo { font-weight:800; letter-spacing:.14em; color:var(--navy); font-size:15pt; }
.cover-left { position:absolute; left:0; top:0; width:118mm; height:100%; padding:22mm 14mm 20mm 20mm; display:flex; flex-direction:column; }
.cover-right { position:absolute; right:0; top:0; width:92mm; height:100%; background:linear-gradient(160deg,#2A3B6B 0%,#1E2B50 45%,#141D38 100%); }
.cover-right::before { content:''; position:absolute; left:0; top:0; width:3.2mm; height:100%; background:linear-gradient(180deg,#8EC1EA,#3B82C4); }
.cover-right .meta { position:absolute; left:14mm; right:12mm; bottom:22mm; color:#DCE3F0; }
.cover-right .meta div { margin-bottom:5mm; }
.cover-right .meta span { display:block; font-size:7pt; letter-spacing:.14em; text-transform:uppercase; color:#8EC1EA; margin-bottom:.8mm; }
.cover-right .meta b { font-weight:600; font-size:10.5pt; color:#fff; }
.kicker { margin-top:auto; font-size:8pt; font-weight:700; letter-spacing:.22em; color:var(--sub); text-transform:uppercase; }
.cover-title { font-size:30pt; line-height:1.08; font-weight:800; color:var(--navy); margin:5mm 0 6mm; }
.cover-sub { font-size:12pt; color:var(--muted); }
.cover-bar { width:22mm; height:1.6mm; background:var(--accent); margin:9mm 0 0; }
.cover-foot { margin-top:38mm; font-size:8pt; color:var(--muted); }
.content { padding:17mm 16mm 22mm; }
.topstripe { position:absolute; top:0; left:0; right:0; height:2.2mm; background:var(--navy); }
.section { display:flex; align-items:baseline; gap:3.5mm; margin:0 0 4.5mm; }
.section .n { font-size:22pt; font-weight:800; color:var(--accent); line-height:1; }
.section h2 { font-size:15pt; color:var(--navy); font-weight:700; }
.card { background:var(--card); border-radius:2.2mm; border-left:1.4mm solid var(--navy); box-shadow:0 .4mm 1.6mm rgba(30,43,80,.08); padding:5mm 6mm; margin-bottom:4.2mm; break-inside:avoid; }
.card h3 { font-size:8pt; text-transform:uppercase; letter-spacing:.12em; color:var(--sub); font-weight:700; margin-bottom:1.6mm; }
.card p + p { margin-top:1.6mm; }
.grid3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:4.2mm; margin-bottom:7mm; }
.grid3 .card { margin:0; }
table.info { width:100%; border-collapse:collapse; }
table.info td { padding:2.2mm 0; border-bottom:.25mm solid var(--line); vertical-align:top; }
table.info tr:last-child td { border-bottom:none; }
table.info td:first-child { width:48mm; color:var(--muted); font-size:8.6pt; }
table.info td:last-child { color:var(--navy); font-weight:500; }
.finding { display:grid; grid-template-columns:13mm 1fr 58mm; gap:5mm; align-items:start; }
.finding .num, .rec .num { font-size:20pt; font-weight:800; color:var(--accent); line-height:1; }
.finding h4, .rec h4 { font-size:11pt; color:var(--navy); margin-bottom:1.4mm; }
.photo { height:40mm; border-radius:1.6mm; background:#EEF1F6; overflow:hidden; }
.photo img { width:100%; height:100%; object-fit:cover; display:block; }
.photo-row { display:grid; grid-template-columns:repeat(3, 1fr); gap:3mm; margin-top:3mm; }
.photo.sm { height:30mm; }
.rec { display:grid; grid-template-columns:13mm 1fr; gap:5mm; }
ul.open { list-style:none; }
ul.open li { padding-left:5mm; position:relative; margin-top:1.2mm; }
ul.open li::before { content:''; position:absolute; left:0; top:2mm; width:1.6mm; height:1.6mm; background:var(--accent); border-radius:50%; }
.sign { display:grid; grid-template-columns:1fr 1fr; gap:10mm; }
.sign div { border-top:.3mm solid var(--navy); padding-top:1.6mm; font-size:8pt; color:var(--muted); margin-top:14mm; }
.footer { position:absolute; left:16mm; right:16mm; bottom:9mm; display:flex; justify-content:space-between; align-items:center; font-size:7.5pt; color:var(--muted); border-top:.25mm solid var(--line); padding-top:3mm; }
.footer .logo { font-size:8.5pt; }`;

/** CSS der Vorlage auf einen Container begrenzen (für Vorschau/Druck innerhalb der App) */
export function scopedReportCss(scope: string): string {
  return REPORT_CSS.split('}').map((rule) => {
    const i = rule.indexOf('{');
    if (i < 0) return '';
    const sel = rule.slice(0, i).trim(), body = rule.slice(i);
    if (!sel || sel.startsWith('@page')) return '';
    const scoped = sel.split(',').map((x) => {
      const t = x.trim();
      if (t === ':root' || t === 'body') return scope;
      if (t === '*') return `${scope} *`;
      return `${scope} ${t}`;
    }).join(', ');
    return `${scoped} ${body}}`;
  }).join('\n');
}
