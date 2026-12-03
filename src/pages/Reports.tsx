import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { navigate, routeParam } from '../App';
import { logoDataUrl, useLogoUrl } from '../brand';
import { CopyButton, Empty, Field, Modal, PageHeader, useToast } from '../components';
import { db, useSettings } from '../db';
import { formatDateDE, todayISO, uid } from '../lib/dates';
import { compressImage, pickImages } from '../lib/images';
import { downloadPptx } from '../lib/pptx';
import { customerHtml, emptyReport, fileName, fsmSections, fsmText, missingFields, reportPages } from '../lib/report';
import { fillTemplate, placeholders } from '../lib/templates';
import type { NumberedItem, ReportProblem, ServiceReport } from '../lib/types';
import { LANG_LABEL, T, type ReportLang } from '../lib/reportI18n';
import { outputReport, translates, translationState } from '../lib/reportTranslate';
import { TranslateCard } from './ReportTranslate';
import { FullPreview, printReport, ReportPreview } from './ReportDoc';
import { FsmSendButton } from './FsmParts';
import { ConfluenceSearchLink } from './ConfluenceParts';
import { ToolLinks } from './ToolLinks';
import { cachedActivities } from '../fsmSync';

const ASSIGNMENTS = ['Repair', 'Preventive maintenance', 'Commissioning', 'Installation', 'Training', 'Format change', 'Retrofit', 'Remote support', 'Inspection'];

export const periodText = (a?: string, d?: string) =>
  !a ? '' : !d || d === a ? formatDateDE(a) : `${formatDateDE(a)} - ${formatDateDE(d)}`;

export default function Reports() {
  const param = routeParam();
  const reports = useLiveQuery(() => db.reports.orderBy('updatedAt').reverse().toArray(), []) ?? [];
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(() => param.startsWith('neu'));
  if (param && !param.startsWith('neu')) return <ReportEditor id={param} />;
  const list = reports.filter((r) => [r.topic, r.customer, r.site, r.projectNumber, r.machineNumbers].join(' ').toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Serviceberichte" sub="Neuer Bericht → Kopf mit Kunde, Maschine, Zeitraum → Texte und Fotos ergänzen → als PDF, PowerPoint oder FSM-Text exportieren"
        actions={<button className="btn primary" onClick={() => setCreating(true)}>+ Neuer Bericht</button>} />
      <ReportTabs active="berichte" />
      <input className="search" placeholder="Suchen (Kunde, Maschine, Thema) …" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length === 0 ? <Empty>Noch keine Berichte. Tippe auf „+ Neuer Bericht“.</Empty> : (
        <div className="cards">
          {list.map((r) => (
            <button key={r.id} className="card item" onClick={() => navigate('berichte', r.id)}>
              <b>{r.customer || 'Ohne Kunde'}{r.site ? ` · ${r.site}` : ''}</b>
              <span>{r.topic || r.assignmentType || 'Servicebericht'} {r.projectNumber ? ` · Projekt ${r.projectNumber}` : ''} · Masch.-Nr. {r.machineNumbers || '—'}</span>
              <small>{r.servicePeriod || '—'} · {(r.lang ?? 'en').toUpperCase()} · {r.findings.filter((f) => f.title || f.text || f.photos?.length).length} Arbeiten · {(r.problems ?? []).filter((p) => p.problem).length} Probleme · {missingFields(r).length ? `${missingFields(r).length} Angaben fehlen` : 'vollständig'}</small>
            </button>
          ))}
        </div>
      )}
      {creating && <HeaderDialog onClose={() => { setCreating(false); if (param) navigate('berichte'); }} onSave={async (r) => { await db.reports.add(r); navigate('berichte', r.id); }} />}
    </>
  );
}

/** Kopfdaten: beim Anlegen und zum Bearbeiten */
function HeaderDialog({ initial, onClose, onSave }: { initial?: ServiceReport; onClose: () => void; onSave: (r: ServiceReport) => void | Promise<void> }) {
  const s = useSettings();
  const [r, setR] = useState<ServiceReport>(() => {
    if (initial) return { ...initial, lang: initial.lang ?? 'en' };
    const rep = emptyReport(uid(), s.name);
    rep.arrival = todayISO(); rep.departure = todayISO();
    rep.findings = [];
    rep.lang = undefined; // bewusst fragen
    return rep;
  });
  // Vorbelegung aus einem Kalender-Einsatz (#/berichte/neu?event=…)
  useEffect(() => {
    if (initial) return;
    const q = new URLSearchParams(routeParam().split('?')[1] ?? '');
    const evId = q.get('event'), fsmId = q.get('fsm') ?? (evId?.startsWith('fsm-') ? evId.slice(4) : null);
    if (fsmId) {
      // Kopf aus dem FSM-Einsatz: Kunde, Standort, Maschine, Zeitraum, Einsatznummer
      void cachedActivities().then((acts) => { const a = acts.find((x) => x.id === fsmId); if (a) setR((x) => ({ ...x, customer: a.customer, site: a.address.split(',').pop()!.trim().replace(/^\d{5}\s*/, ''), machineNumbers: a.equipment.serial, equipment: a.equipment.name, topic: a.subject, arrival: a.start.slice(0, 10), departure: a.end.slice(0, 10), fsm: { activityId: a.id, code: a.code } })); });
    } else if (evId) void db.events.get(evId).then((ev) => ev && setR((x) => ({ ...x, customer: ev.customer ?? '', site: ev.location ?? '', machineNumbers: ev.machine ?? '', topic: ev.title, arrival: ev.startDate, departure: ev.endDate })));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const set = <K extends keyof ServiceReport>(k: K, v: ServiceReport[K]) => setR((x) => ({ ...x, [k]: v }));
  const valid = r.lang && r.customer.trim() && r.projectNumber?.trim() && r.machineNumbers.trim() && r.arrival;
  async function save() {
    if (!valid) return;
    const dep = r.departure && r.departure >= r.arrival! ? r.departure : r.arrival;
    await onSave({ ...r, departure: dep, servicePeriod: periodText(r.arrival, dep), technicians: r.technicians || s.name, updatedAt: new Date().toISOString() });
  }
  return (
    <Modal title={initial ? 'Berichtskopf bearbeiten' : 'Neuer Servicebericht'} onClose={onClose} footer={<>
      <span className="spacer" />
      <button className="btn" onClick={onClose}>Abbrechen</button>
      <button className="btn primary" disabled={!valid} onClick={save}>{initial ? 'Übernehmen' : 'Bericht anlegen'}</button>
    </>}>
      <div className="lang-pick" role="radiogroup" aria-label="Sprache des Berichts">
        <span>Sprache des Berichts *</span>
        {(['de', 'en', 'de-en'] as const).map((l) => {
          const cur = !r.lang ? '' : r.writeLang === 'de' && r.lang === 'en' ? 'de-en' : r.lang;
          return <button key={l} type="button" role="radio" aria-checked={cur === l} className={cur === l ? 'on' : ''}
            onClick={() => setR((x) => ({ ...x, lang: l === 'de' ? 'de' : 'en', writeLang: l === 'de-en' ? 'de' : undefined }))}>
            <b>{l === 'de' ? 'DE' : l === 'en' ? 'EN' : 'DE → EN'}</b>{l === 'de-en' ? 'Deutsch schreiben, Englisch ausgeben' : LANG_LABEL[l as ReportLang]}
          </button>;
        })}
        {!r.lang && <small>Bitte wählen – FSM-Text, PDF und PowerPoint werden in dieser Sprache erstellt. „DE → EN“: du schreibst auf Deutsch, Copilot übersetzt.</small>}
      </div>
      <div className="form">
        <Field label="Kunde *"><input value={r.customer} onChange={(e) => set('customer', e.target.value)} placeholder="z. B. Musterfood GmbH" /></Field>
        <Field label="Standort"><input value={r.site} onChange={(e) => set('site', e.target.value)} placeholder="z. B. Kempten" /></Field>
        <Field label="Projektnummer *"><input value={r.projectNumber ?? ''} onChange={(e) => set('projectNumber', e.target.value)} placeholder="z. B. 1234567" /></Field>
        <Field label="Maschinennummer(n) *"><input value={r.machineNumbers} onChange={(e) => set('machineNumbers', e.target.value)} placeholder="z. B. 123456" /></Field>
        <Field label="Maschine / Anlage"><input value={r.equipment} onChange={(e) => set('equipment', e.target.value)} placeholder="z. B. Thermoforming packaging machine R 245" /></Field>
        <Field label="Anreise / Beginn *"><input type="date" value={r.arrival ?? ''} onChange={(e) => setR((x) => ({ ...x, arrival: e.target.value, departure: !x.departure || x.departure < e.target.value ? e.target.value : x.departure }))} /></Field>
        <Field label="Abreise / Ende"><input type="date" value={r.departure ?? ''} min={r.arrival} onChange={(e) => set('departure', e.target.value)} /></Field>
        <Field label="Einsatzart"><input list="assign" value={r.assignmentType} onChange={(e) => set('assignmentType', e.target.value)} placeholder="z. B. Repair" />
          <datalist id="assign">{ASSIGNMENTS.map((x) => <option key={x} value={x} />)}</datalist></Field>
        <Field label="Servicetechniker"><input value={r.technicians} onChange={(e) => set('technicians', e.target.value)} placeholder={s.name || 'Name'} /></Field>
        <Field label="Thema / Titel (optional)" wide><input value={r.topic} onChange={(e) => set('topic', e.target.value)} placeholder="z. B. Sealing problems on lane 2" /></Field>
        <p className="muted small wide">Daraus entsteht der Berichtskopf mit Logo (Deckblatt). Texte und Fotos fügst du danach hinzu. Pflichtfelder: *</p>
      </div>
    </Modal>
  );
}

function ReportEditor({ id }: { id: string }) {
  const s = useSettings();
  const toast = useToast();
  const logo = useLogoUrl();
  const [r, setR] = useState<ServiceReport | null | undefined>(undefined);
  const [headerOpen, setHeaderOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<'doc' | 'fsm'>('doc');
  const [snippetFor, setSnippetFor] = useState<{ list: 'findings' | 'recommendations'; i: number } | null>(null);
  const [busy, setBusy] = useState('');

  useEffect(() => { void db.reports.get(id).then((x) => setR(x ?? null)); }, [id]);
  // Automatisch speichern
  useEffect(() => {
    if (!r) return;
    const t = setTimeout(() => void db.reports.put({ ...r, updatedAt: new Date().toISOString() }), 400);
    return () => clearTimeout(t);
  }, [r]);

  const out = useMemo(() => (r ? outputReport(r) : null), [r]);
  const text = useMemo(() => (out ? fsmText(out) : ''), [out]);
  if (r === undefined) return <Empty>Bericht wird geladen …</Empty>;
  if (r === null) return <Empty>Bericht nicht gefunden. <a href="#/berichte">Zur Übersicht</a></Empty>;
  const missing = missingFields(r);
  const set = <K extends keyof ServiceReport>(k: K, v: ServiceReport[K]) => setR({ ...r, [k]: v });
  const setItem = (list: 'findings' | 'recommendations', i: number, patch: Partial<NumberedItem>) =>
    setR((x) => x && ({ ...x, [list]: x[list].map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  const move = (list: 'findings' | 'recommendations', i: number, d: number) => {
    const a = [...r[list]]; const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; set(list, a);
  };
  const add = (list: 'findings' | 'recommendations', item: NumberedItem = { title: '', text: '' }) => setR((x) => x && ({ ...x, [list]: [...x[list], item] }));
  // Beschriftungen im Editor: englische App immer Englisch, sonst die Schreibsprache des Berichts
  const t = T(s.appLang === 'en' ? 'en' : translates(r) ? 'de' : r.lang);
  const setProblem = (i: number, patch: Partial<ReportProblem>) => setR((x) => x && ({ ...x, problems: (x.problems ?? []).map((p, j) => (j === i ? { ...p, ...patch } : p)) }));
  async function addProblemPhotos(i: number) {
    const files = await pickImages();
    if (!files.length) return;
    setBusy('Fotos werden verarbeitet …');
    try { const photos = await Promise.all(files.map((f) => compressImage(f))); setR((x) => x && ({ ...x, problems: (x.problems ?? []).map((p, j) => (j === i ? { ...p, photos: [...(p.photos ?? []), ...photos] } : p)) })); } catch (e) { toast((e as Error).message); }
    setBusy('');
  }

  async function addPhotos(i: number | null) {
    const files = await pickImages();
    if (!files.length) return;
    setBusy('Fotos werden verarbeitet …');
    try {
      const photos = await Promise.all(files.map((f) => compressImage(f)));
      if (i === null) add('findings', { title: '', text: '', photos });
      else setR((x) => x && ({ ...x, findings: x.findings.map((it, j) => (j === i ? { ...it, photos: [...(it.photos ?? []), ...photos] } : it)) }));
    } catch (e) { toast((e as Error).message); }
    setBusy('');
  }

  const branding = { companyName: s.companyName, logoDataUrl: logo };
  const untranslated = () => translates(r) && translationState(r).missing.length > 0 && !confirm(`${translationState(r).missing.length} Abschnitte sind noch nicht übersetzt und erscheinen auf Deutsch. Trotzdem erstellen?`);
  const exportPdf = () => { if (!untranslated()) printReport(reportPages(out!, branding), fileName(r)); };
  async function exportPptx() {
    if (untranslated()) return;
    setBusy('PowerPoint wird erstellt …');
    try { await downloadPptx(out!, { companyName: s.companyName, logoDataUrl: await logoDataUrl(s.logoDataUrl) }); } catch (e) { toast('Fehler: ' + (e as Error).message); }
    setBusy('');
  }

  const items = (list: 'findings' | 'recommendations', label: string) => r[list].map((x, i) => (
    <div key={i} className="item-edit">
      <div className="item-head">
        <span className="num">{String(i + 1).padStart(2, '0')}</span>
        <input placeholder={`${label} – Titel`} value={x.title} onChange={(e) => setItem(list, i, { title: e.target.value })} />
        <button className="icon" title="Nach oben" onClick={() => move(list, i, -1)}>↑</button>
        <button className="icon" title="Nach unten" onClick={() => move(list, i, 1)}>↓</button>
        <button className="icon" title="Entfernen" onClick={() => { if (!(x.title || x.text || x.photos?.length) || confirm('Diesen Punkt entfernen?')) set(list, r[list].filter((_, j) => j !== i)); }}>✕</button>
      </div>
      <textarea rows={3} placeholder={t.phItem} value={x.text} onChange={(e) => setItem(list, i, { text: e.target.value })} />
      {list === 'findings' && (x.photos?.length ?? 0) > 0 && (
        <div className="thumbs">
          {x.photos!.map((p, k) => (
            <div key={k} className="thumb">
              <img src={p} alt={`Foto ${k + 1}`} />
              <button className="icon" aria-label="Foto entfernen" onClick={() => setItem(list, i, { photos: x.photos!.filter((_, m) => m !== k) })}>✕</button>
              {k > 0 && <button className="icon left" aria-label="Als Hauptfoto" title="Als Hauptfoto" onClick={() => { const ph = [...x.photos!]; [ph[0], ph[k]] = [ph[k], ph[0]]; setItem(list, i, { photos: ph }); }}>★</button>}
            </div>
          ))}
        </div>
      )}
      <div className="row">
        {list === 'findings' && <button className="btn small" onClick={() => addPhotos(i)}>📷 Foto</button>}
        <button className="btn ghost small" onClick={() => setSnippetFor({ list, i })}>❝ Textvorlage</button>
      </div>
    </div>
  ));

  return (
    <>
      <PageHeader title={r.customer || 'Servicebericht'} sub={[r.site, r.projectNumber && `Projekt ${r.projectNumber}`, r.machineNumbers && `Masch.-Nr. ${r.machineNumbers}`, r.servicePeriod].filter(Boolean).join(' · ')} actions={<>
        <button className="btn ghost" onClick={() => navigate('berichte')}>← Übersicht</button>
        <button className="btn" onClick={() => setPreview(true)}>⛶ Vorschau</button>
        <button className="btn primary" onClick={exportPdf}>PDF</button>
        <button className="btn" onClick={exportPptx}>PowerPoint</button>
        <CopyButton text={text} label="FSM-Text kopieren" className="btn" />
        <FsmSendButton r={r} text={text} html={() => customerHtml(out!, branding)} onSent={(x) => setR(x)} />
      </>} />
      {r.fsm && <p className="muted small" style={{ marginTop: '-.6rem' }}>Verknüpft mit FSM-Einsatz <b>{r.fsm.code}</b>{r.fsm.sentAt ? ` · gesendet am ${new Date(r.fsm.sentAt).toLocaleString('de-DE')}` : ''}</p>}
      {busy && <p className="result warn">{busy}</p>}

      <div className="split">
        <div className="editor">
          <section className="card head-card">
            <div className="head-mini" onClick={() => setHeaderOpen(true)} role="button" aria-label="Berichtskopf bearbeiten"><ReportPreview report={r} pages={1} maxWidth={150} /></div>
            <div>
              <h2>Berichtskopf</h2>
              <dl className="rows">
                <dt>Kunde</dt><dd>{r.customer || '—'}</dd>
                <dt>Standort</dt><dd>{r.site || '—'}</dd>
                <dt>Projekt</dt><dd>{r.projectNumber || <span className="warn">fehlt – bitte im Kopf eintragen</span>}</dd>
                <dt>Maschine</dt><dd>{r.machineNumbers || '—'}{r.equipment ? <> · {r.equipment}</> : null}<br /><ConfluenceSearchLink name={r.equipment} serial={r.machineNumbers} project={r.projectNumber} /> <ToolLinks name={r.equipment} serial={r.machineNumbers} /></dd>
                <dt>Zeitraum</dt><dd>{r.servicePeriod || '—'}</dd>
                <dt>Techniker</dt><dd>{r.technicians || '—'}</dd>
              </dl>
              <button className="btn small" style={{ marginTop: '.6rem' }} onClick={() => setHeaderOpen(true)}>✎ Kopf bearbeiten</button>
            </div>
          </section>

          <div className="fsm-steps" aria-label="Aufbau wie in FSM">
            <span className="step on">1</span><i /><span className="step on">1.1</span><i /><span className="step on">1.2</span><i /><span className="step on">2</span>
            <small>{translates(r) ? 'Deutsch → English' : LANG_LABEL[r.lang ?? 'en']}</small>
          </div>

          {translates(r) && <TranslateCard r={r} onChange={setR} />}

          <section className="card fsm-step">
            <h2><span className="step">1</span> {t.step1}</h2>
            <Field label={t.arrival} wide>
              <textarea rows={3} value={r.initialSituation} onChange={(e) => set('initialSituation', e.target.value)} placeholder={t.phArrival} /></Field>
            <h3 className="fsm-label">{t.work} <b className="req">*</b></h3>
            {r.findings.length === 0 && <p className="muted small">Noch nichts eingetragen. Text oder Foto hinzufügen.</p>}
            {items('findings', t.lblWork)}
            <div className="row add-bar">
              <button className="btn" onClick={() => add('findings')}>+ Text</button>
              <button className="btn" onClick={() => addPhotos(null)}>📷 + Foto</button>
            </div>
            <label className="check fsm-check"><input type="checkbox" checked={!!r.noFurtherMeasures} onChange={(e) => set('noFurtherMeasures', e.target.checked)} /> {t.noFurther}</label>
            {!r.noFurtherMeasures && <>
              <h3 className="fsm-label">{t.further} <b className="req">*</b></h3>
              {items('recommendations', t.lblFurther)}
              <button className="btn" onClick={() => add('recommendations')}>+ {t.further}</button>
            </>}
            <Field label={t.helpdesk} wide hint="Nur im FSM-Text, nicht in Kunden-PDF und PowerPoint">
              <textarea rows={2} value={r.helpdeskInfo ?? ''} onChange={(e) => set('helpdeskInfo', e.target.value)} placeholder={t.phHelpdesk} /></Field>
          </section>

          <section className="card fsm-step">
            <h2><span className="step">1.1</span> {t.step11}</h2>
            <p className="muted small">{t.problemsQ}</p>
            <label className="check fsm-check"><input type="checkbox" checked={!!r.noProblem} onChange={(e) => set('noProblem', e.target.checked)} /> {t.noProblem}</label>
            {!r.noProblem && <>
              {(r.problems ?? []).map((pr, i) => (
                <div key={i} className="item-edit problem-edit">
                  <div className="item-head">
                    <span className="num">{String(i + 1).padStart(2, '0')}</span>
                    <input placeholder={`${t.problem} *`} value={pr.problem} onChange={(e) => setProblem(i, { problem: e.target.value })} />
                    <button className="icon" title="Entfernen" onClick={() => { if (!(pr.problem || pr.cause || pr.solution || pr.measures || pr.photos?.length) || confirm('Dieses Problem entfernen?')) set('problems', (r.problems ?? []).filter((_, j) => j !== i)); }}>✕</button>
                  </div>
                  <Field label={t.cause} wide><textarea rows={2} value={pr.cause} onChange={(e) => setProblem(i, { cause: e.target.value })} /></Field>
                  <Field label={t.solution} wide><textarea rows={2} value={pr.solution} onChange={(e) => setProblem(i, { solution: e.target.value })} /></Field>
                  <Field label={t.problemMeasures} wide><textarea rows={2} value={pr.measures} onChange={(e) => setProblem(i, { measures: e.target.value })} /></Field>
                  {!pr.solution.trim() && !pr.measures.trim() && (pr.problem.trim() || pr.cause.trim()) && <p className="warn small">{r.lang === 'de' ? 'Bitte eine Lösung oder weitere Maßnahmen angeben.' : 'Please add a solution or further actions.'}</p>}
                  {(pr.photos?.length ?? 0) > 0 && (
                    <div className="thumbs">{pr.photos!.map((ph, k) => (
                      <div key={k} className="thumb"><img src={ph} alt={`Foto ${k + 1}`} />
                        <button className="icon" aria-label="Foto entfernen" onClick={() => setProblem(i, { photos: pr.photos!.filter((_, m) => m !== k) })}>✕</button></div>
                    ))}</div>
                  )}
                  <div className="row"><button className="btn small" onClick={() => addProblemPhotos(i)}>📷 Foto</button></div>
                </div>
              ))}
              <button className="btn" onClick={() => set('problems', [...(r.problems ?? []), { problem: '', cause: '', solution: '', measures: '' }])}>+ {t.problem}</button>
            </>}
          </section>

          <section className="card fsm-step">
            <h2><span className="step">1.2</span> {t.step12}</h2>
            {r.machineNumbers && <p className="muted small">Equipment: {r.equipment ? `${r.equipment} · ` : ''}{r.machineNumbers}</p>}
            <label className="check fsm-check"><input type="checkbox" checked={!!r.noCounter} onChange={(e) => set('noCounter', e.target.checked)} /> {t.noCounter}</label>
            {!r.noCounter && (
              <div className="form">
                <Field label={`${t.hours} *`}><input inputMode="numeric" value={r.operatingHours ?? ''} onChange={(e) => set('operatingHours', e.target.value.replace(/\D/g, ''))} placeholder="z. B. 12450" /></Field>
                <Field label={`${t.cycles} *`}><input inputMode="numeric" value={r.machineCycles ?? ''} onChange={(e) => set('machineCycles', e.target.value.replace(/\D/g, ''))} placeholder="z. B. 3840000" /></Field>
              </div>
            )}
          </section>

          <section className="card fsm-step">
            <h2><span className="step">2</span> {t.step2}</h2>
            <p className="safety-q">{t.safetyQ} <b className="req">*</b></p>
            <div className="seg safety-seg" role="radiogroup" aria-label={t.safetyShort}>
              {(['ja', 'nein'] as const).map((k) => <button key={k} role="radio" aria-checked={r.safetyOk === k} className={r.safetyOk === k ? 'on' : ''} onClick={() => set('safetyOk', k)}>{k === 'ja' ? t.yes : t.no}</button>)}
            </div>
            <Field label={t.remarks} wide><textarea rows={2} value={r.customerRemarks ?? ''} onChange={(e) => set('customerRemarks', e.target.value)} /></Field>
          </section>

          <details className="card">
            <summary><b>Nur für Kunden-PDF und PowerPoint (optional)</b></summary>
            <div className="form">
              {(['problem', 'cause', 'result'] as const).map((k) => (
                <Field key={k} label={`${t.summary}: ${{ problem: t.problem, cause: t.cause, result: t.result }[k]}`} wide>
                  <textarea rows={2} value={r.summary?.[k] ?? ''} onChange={(e) => set('summary', { problem: '', cause: '', result: '', ...r.summary, [k]: e.target.value })} /></Field>
              ))}
              <Field label={t.conclusion} wide>
                <textarea rows={2} value={r.conclusion} onChange={(e) => set('conclusion', e.target.value)} /></Field>
              <Field label={`${t.openItems} (eine Zeile pro Punkt)`} wide>
                <textarea rows={3} value={r.openItems.join('\n')} onChange={(e) => set('openItems', e.target.value.split('\n'))} /></Field>
            </div>
          </details>
          <details className="card mobile-only-block">
            <summary><b>FSM-Text Feld für Feld</b></summary>
            {missing.length > 0 && <p className="warn">Fehlt noch ([___]): {missing.join(', ')}</p>}
            <FsmFields r={out!} />
          </details>
          <button className="btn danger" onClick={async () => { if (confirm('Bericht wirklich löschen?')) { await db.reports.delete(r.id); navigate('berichte'); } }}>Bericht löschen</button>
        </div>

        <aside className="preview desktop-only">
          <div className="card sticky">
            <div className="tabs">
              <button className={tab === 'doc' ? 'pill on' : 'pill'} onClick={() => setTab('doc')}>Dokument</button>
              <button className={tab === 'fsm' ? 'pill on' : 'pill'} onClick={() => setTab('fsm')}>FSM-Text</button>
              {tab === 'doc' && <button className="btn small ghost fv-open" onClick={() => setPreview(true)} title="Vorschau im Vollbild">⛶ Vollbild</button>}
            </div>
            {tab === 'doc' ? <ReportPreview report={out!} /> : <>
              {missing.length > 0 && <p className="warn">Fehlt noch ([___]): {missing.join(', ')}</p>}
              <FsmFields r={out!} />
              <CopyButton text={text} />
            </>}
          </div>
        </aside>
      </div>

      {headerOpen && <HeaderDialog initial={r} onClose={() => setHeaderOpen(false)} onSave={(x) => { setR(x); setHeaderOpen(false); }} />}
      {preview && (
        <FullPreview report={out!} onClose={() => setPreview(false)} actions={<><button className="btn small" onClick={exportPptx}>PowerPoint</button><button className="btn small primary" onClick={exportPdf}>PDF</button></>} />
      )}
      {snippetFor && <SnippetPicker onClose={() => setSnippetFor(null)} onPick={(t) => {
        const cur = r[snippetFor.list][snippetFor.i];
        setItem(snippetFor.list, snippetFor.i, { text: cur.text ? cur.text + '\n' + t : t });
        setSnippetFor(null);
      }} />}
    </>
  );
}

function SnippetPicker({ onClose, onPick }: { onClose: () => void; onPick: (t: string) => void }) {
  const snippets = useLiveQuery(() => db.snippets.toArray(), []) ?? [];
  const [sel, setSel] = useState<string | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const sn = snippets.find((x) => x.id === sel);
  return (
    <Modal title="FSM-Textvorlage einfügen" onClose={onClose} footer={sn && <><span className="spacer" /><button className="btn primary" onClick={() => onPick(fillTemplate(sn.body, vals))}>Einfügen</button></>}>
      {!sn ? <ul className="list">{snippets.map((x) => <li key={x.id} onClick={() => { setSel(x.id); setVals({}); }}><div><b>{x.title}</b><small>{x.category} · {x.lang.toUpperCase()}</small></div></li>)}</ul> : (
        <div className="form">
          {placeholders(sn.body).map((p) => <Field key={p.name} label={p.name}><input placeholder={p.def} value={vals[p.name] ?? ''} onChange={(e) => setVals({ ...vals, [p.name]: e.target.value })} /></Field>)}
          <pre className="fsm wide">{fillTemplate(sn.body, vals)}</pre>
        </div>
      )}
    </Modal>
  );
}

/** FSM-Text Feld für Feld – zum Kopieren in die einzelnen Felder der FSM-Checkliste */
function FsmFields({ r }: { r: ServiceReport }) {
  const secs = fsmSections(r);
  const t = T(r.lang);
  return (
    <div className="fsm-fields">
      {secs.map((sec) => (
        <div key={sec.step} className="fsm-sec">
          <h3><span className="step">{sec.step}</span> {sec.title}</h3>
          {sec.fields.map((f) => f.check ? (
            <p key={f.label} className="fsm-checkline">{f.text ? '☑' : '☐'} {f.label}</p>
          ) : (
            <div key={f.label} className="fsm-field">
              <div className="fsm-field-head"><span>{f.label}{f.required && <b className="req"> *</b>}</span>{f.text && f.text !== '[___]' && <CopyButton text={f.text} label="Kopieren" className="btn small ghost" />}</div>
              <pre className={`fsm${!f.text ? ' empty' : ''}`}>{f.text || '—'}</pre>
            </div>
          ))}
        </div>
      ))}
      <p className="muted small">{t.general}, {t.step1} und {t.step11} zusammen: „FSM-Text kopieren“ oben.</p>
    </div>
  );
}

/** Reiter Serviceberichte | FSM-Textvorlagen (am Handy der Weg zu den Vorlagen) */
export function ReportTabs({ active }: { active: 'berichte' | 'texte' }) {
  return (
    <div className="travel-tabs" role="tablist" aria-label="Berichte">
      <a role="tab" aria-selected={active === 'berichte'} className={active === 'berichte' ? 'on' : ''} href="#/berichte"><span className="tt-full">Serviceberichte</span><span className="tt-short">Berichte</span></a>
      <a role="tab" aria-selected={active === 'texte'} className={active === 'texte' ? 'on' : ''} href="#/texte"><span className="tt-full">FSM-Textvorlagen</span><span className="tt-short">Textvorlagen</span></a>
    </div>
  );
}
