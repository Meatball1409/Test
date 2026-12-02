import { useLiveQuery } from 'dexie-react-hooks';
import { StatusShareCard } from './TeamStatus';
import { useState } from 'react';
import { Empty, Field, Modal, PageHeader, useToast } from '../components';
import { db } from '../db';
import { Icon } from '../icons';
import { analyzeDoc, type DocAnalysis } from '../lib/docAnalyze';
import { formatDateDE, todayISO, uid } from '../lib/dates';
import { kindOf } from '../lib/docText';
import { loadImage, toCanvas } from '../lib/scan';
import { DISEASES, DOC_KIND, docState, latestByDisease, refreshUntil, stateText, tripDocIssues, type Issue } from '../lib/traveldocs';
import type { DocKind, TravelDoc, Vaccination } from '../lib/types';
import { COUNTRIES } from '../lib/visa';
import { TravelTabs } from './Trips';

const KINDS: DocKind[] = ['pass', 'ausweis', 'visum', 'impfpass', 'sonstig'];
const maskNo = (n?: string) => (!n ? '' : n.length > 4 ? '•••• ' + n.slice(-4) : n);

function pickFile(camera: boolean): Promise<File | undefined> {
  return new Promise((resolve) => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = camera ? 'image/*' : 'image/*,.pdf,application/pdf';
    if (camera) i.setAttribute('capture', 'environment');
    i.onchange = () => resolve(i.files?.[0]);
    i.click();
  });
}

function fromAnalysis(a: DocAnalysis): TravelDoc {
  const now = new Date().toISOString();
  const m = a.mrz;
  const auto: string[] = ['kind'];
  if (a.expires) auto.push('expires');
  if (a.country) auto.push('country');
  if (m) auto.push('number', 'holder', 'birth');
  const kind = a.kind;
  const title = kind === 'visum' ? `Visum ${a.country ?? ''}`.trim() : kind === 'pass' && m?.issuerName && m.issuerName !== 'Deutschland' ? `Reisepass ${m.issuerName}` : DOC_KIND[kind];
  return {
    id: uid(), kind, title, country: a.country, number: m?.number, holder: m ? [m.given, m.surname].filter(Boolean).join(' ') : undefined,
    birth: m?.birth, expires: a.expires, pages: a.pages, auto,
    vaccinations: a.vaccinations.map((v) => ({ ...v, id: uid() })), createdAt: now, updatedAt: now,
  };
}

export default function Docs() {
  const docs = useLiveQuery(() => db.docs.toArray(), []) ?? [];
  const trips = useLiveQuery(() => db.trips.toArray(), []) ?? [];
  const toast = useToast();
  const [busy, setBusy] = useState<{ p: number; step: string } | null>(null);
  const [edit, setEdit] = useState<{ doc: TravelDoc; isNew: boolean } | null>(null);
  const [view, setView] = useState<string | null>(null);
  const today = todayISO();

  async function add(camera: boolean) {
    const f = await pickFile(camera);
    if (!f) return;
    if (!['image', 'pdf'].includes(kindOf(f))) { toast('Bitte ein Foto oder eine PDF hochladen'); return; }
    setBusy({ p: 0, step: 'Datei wird gelesen' });
    try {
      const a = await analyzeDoc(f, (p, step) => setBusy({ p, step }));
      const d = fromAnalysis(a);
      setEdit({ doc: d, isNew: true });
      toast(a.mrz ? `${DOC_KIND[d.kind]} erkannt${a.mrz.checked ? '' : ' – bitte Daten prüfen'}` : d.kind === 'impfpass' ? `${a.vaccinations.length} Impfungen erkannt – bitte prüfen` : 'Keine maschinenlesbare Zone gefunden – bitte Daten ergänzen');
    } catch (e) { toast((e as Error).message); }
    setBusy(null);
  }

  const ids = docs.filter((d) => d.kind === 'pass' || d.kind === 'ausweis').sort(byExpiry);
  const visas = docs.filter((d) => d.kind === 'visum').sort(byExpiry);
  const vacc = docs.filter((d) => d.kind === 'impfpass');
  const other = docs.filter((d) => d.kind === 'sonstig').sort(byExpiry);
  const allVacc = latestByDisease(vacc.flatMap((d) => d.vaccinations ?? []));
  const upcoming = trips.filter((t) => (t.return || t.departure).slice(0, 10) >= today).sort((a, b) => a.departure.localeCompare(b.departure));
  const tripIssues = upcoming.map((t) => ({ t, issues: tripDocIssues(t, docs) })).filter((x) => x.issues.length);

  const card = (d: TravelDoc) => {
    const st = docState(d.expires, today);
    return (
      <button key={d.id} className={`card doc-card st-${st}`} onClick={() => setEdit({ doc: d, isNew: false })}>
        <div className="doc-thumb">{d.pages[0] ? <img src={d.pages[0]} alt="" /> : <Icon name="card" size={26} />}</div>
        <div className="doc-body">
          <b>{d.title || DOC_KIND[d.kind]}</b>
          <span>{[d.country, maskNo(d.number)].filter(Boolean).join(' · ') || DOC_KIND[d.kind]}</span>
          {d.expires ? <small>gültig bis {formatDateDE(d.expires)}</small> : <small className="muted">kein Ablaufdatum</small>}
        </div>
        <span className={`doc-badge st-${st}`}>{stateText(d.expires, today)}</span>
      </button>
    );
  };

  return (
    <>
      <PageHeader title="Reisedokumente" actions={<>
        <button className="btn primary" disabled={!!busy} onClick={() => add(true)}>📷 Fotografieren</button>
        <button className="btn" disabled={!!busy} onClick={() => add(false)}>Foto / PDF hochladen</button>
      </>} />
      <TravelTabs active="dokumente" />
      {busy && (
        <section className="card doc-busy">
          <b>{busy.step} …</b>
          <div className="bar"><span style={{ width: `${Math.round(busy.p * 100)}%` }} /></div>
          <p className="muted small">Alles läuft auf deinem Gerät – nichts wird hochgeladen. Das erste Mal dauert es etwas länger.</p>
        </section>
      )}

      {tripIssues.length > 0 && (
        <section className="card">
          <h2>Für deine nächsten Reisen</h2>
          {tripIssues.map(({ t, issues }) => (
            <div key={t.id} className="doc-trip">
              <a href={`#/reisen/${t.id}`}><b>{t.title || t.destination || t.country}</b> · {formatDateDE(t.departure.slice(0, 10))}</a>
              <IssueList issues={issues} />
            </div>
          ))}
        </section>
      )}

      <StatusShareCard />
      {docs.length === 0 && !busy && (
        <Empty>Reisepass, Personalausweis, Visa oder Impfpass fotografieren oder als PDF hochladen. TechDesk liest Nummer und Ablaufdatum selbst aus und erinnert dich rechtzeitig – bei Reisen auch an die 6-Monats-Regel.</Empty>
      )}
      {ids.length > 0 && <><h2 className="h2">Pass & Ausweis</h2><div className="cards doc-cards">{ids.map(card)}</div></>}
      {visas.length > 0 && <><h2 className="h2">Visa & Reisegenehmigungen</h2><div className="cards doc-cards">{visas.map(card)}</div></>}
      {vacc.length > 0 && (
        <>
          <h2 className="h2">Impfungen</h2>
          <section className="card">
            {allVacc.length === 0 ? <p className="muted">Noch keine Impfungen eingetragen. Impfpass öffnen und Impfungen ergänzen.</p> : (
              <table className="vacc">
                <thead><tr><th>Impfung</th><th>zuletzt</th><th>auffrischen</th></tr></thead>
                <tbody>{allVacc.map((v) => {
                  const st = docState(v.until, today, 3);
                  return <tr key={v.id}><td>{v.disease}{v.product ? <small> · {v.product}</small> : null}</td><td>{formatDateDE(v.date)}</td>
                    <td>{v.until ? <span className={`doc-badge st-${st}`}>{st === 'expired' ? 'fällig seit ' : ''}{formatDateDE(v.until)}</span> : <span className="muted">—</span>}</td></tr>;
                })}</tbody>
              </table>
            )}
            <p className="muted small">Auffrischung als Richtwert (z. B. Tetanus/Diphtherie alle 10 Jahre). Vor Fernreisen mit Hausarzt oder Reisemedizin abklären.</p>
            <div className="row wrap">{vacc.map((d) => <button key={d.id} className="btn small" onClick={() => setEdit({ doc: d, isNew: false })}>{d.title || 'Impfpass'} öffnen</button>)}</div>
          </section>
        </>
      )}
      {other.length > 0 && <><h2 className="h2">Sonstiges</h2><div className="cards doc-cards">{other.map(card)}</div></>}
      {docs.length > 0 && <p className="muted small">Die Dokumente bleiben nur auf diesem Gerät und sind nicht in der Sicherungsdatei enthalten. Löschen: einzeln hier oder alles unter Einstellungen → Daten & Sicherung.</p>}

      {edit && <DocEditor initial={edit.doc} isNew={edit.isNew} onClose={() => setEdit(null)} onView={setView} />}
      {view && (
        <div className="fullview" role="dialog" aria-modal="true" aria-label="Dokument ansehen" onClick={() => setView(null)}>
          <header><button className="icon" aria-label="Schließen">✕</button><b>Dokument</b></header>
          <div className="fv-body doc-view"><img src={view} alt="Dokument" /></div>
        </div>
      )}
    </>
  );
}

const byExpiry = (a: TravelDoc, b: TravelDoc) => (a.expires ?? '9999').localeCompare(b.expires ?? '9999');

export function IssueList({ issues }: { issues: Issue[] }) {
  return <ul className="doc-issues">{issues.map((i) => <li key={i.text} className={i.level}>{i.text}</li>)}</ul>;
}

function DocEditor({ initial, isNew, onClose, onView }: { initial: TravelDoc; isNew: boolean; onClose: () => void; onView: (src: string) => void }) {
  const toast = useToast();
  const [d, setD] = useState<TravelDoc>(initial);
  const auto = new Set(d.auto ?? []);
  const set = <K extends keyof TravelDoc>(k: K, v: TravelDoc[K]) => setD((x) => ({ ...x, [k]: v, auto: (x.auto ?? []).filter((a) => a !== k) }));
  const cls = (k: string) => (auto.has(k) ? 'auto-field' : '');

  async function addPage() {
    const f = await pickFile(false);
    if (!f) return;
    try {
      if (kindOf(f) === 'image') { const c = toCanvas(await loadImage(f), 0, 1600); setD((x) => ({ ...x, pages: [...x.pages, c.toDataURL('image/jpeg', 0.82)] })); }
      else { const a = await analyzeDoc(f); setD((x) => ({ ...x, pages: [...x.pages, ...a.pages], vaccinations: [...(x.vaccinations ?? []), ...a.vaccinations.map((v) => ({ ...v, id: uid() }))] })); }
    } catch (e) { toast((e as Error).message); }
  }
  const setVacc = (id: string, p: Partial<Vaccination>) => setD((x) => ({
    ...x, vaccinations: (x.vaccinations ?? []).map((v) => {
      if (v.id !== id) return v;
      const n = { ...v, ...p, auto: false };
      if (('date' in p || 'disease' in p) && !('until' in p)) n.until = refreshUntil(n.disease, n.date) ?? v.until;
      return n;
    }),
  }));

  async function save() {
    const now = new Date().toISOString();
    await db.docs.put({ ...d, title: d.title.trim() || DOC_KIND[d.kind], updatedAt: now, number: d.number?.replace(/\s+/g, '') });
    toast('Dokument gespeichert');
    onClose();
  }

  return (
    <Modal title={isNew ? 'Dokument prüfen' : d.title || DOC_KIND[d.kind]} onClose={onClose} footer={<>
      {!isNew && <button className="btn danger" onClick={async () => { if (confirm('Dokument von diesem Gerät löschen?')) { await db.docs.delete(d.id); onClose(); } }}>Löschen</button>}
      <span className="spacer" />
      <button className="btn" onClick={onClose}>Abbrechen</button>
      <button className="btn primary" onClick={save}>Speichern</button>
    </>}>
      {auto.size > 0 && <p className="result warn small">Automatisch erkannt (gelb markiert) – bitte mit dem Dokument vergleichen.</p>}
      <div className="form">
        <Field label="Art" wide>
          <div className={`seg doc-kinds ${cls('kind')}`} role="group" aria-label="Art">
            {KINDS.map((k) => <button key={k} className={d.kind === k ? 'on' : ''} onClick={() => set('kind', k)}>{DOC_KIND[k]}</button>)}
          </div>
        </Field>
        <Field label="Bezeichnung"><input value={d.title} onChange={(e) => set('title', e.target.value)} placeholder={DOC_KIND[d.kind]} /></Field>
        {d.kind !== 'impfpass' && <>
          <Field label={d.kind === 'visum' ? 'Zielland' : 'Ausstellendes Land'}>
            <input className={cls('country')} list="doc-countries" value={d.country ?? ''} onChange={(e) => set('country', e.target.value)} />
            <datalist id="doc-countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Dokumentnummer"><input className={cls('number')} autoComplete="off" value={d.number ?? ''} onChange={(e) => set('number', e.target.value.toUpperCase())} /></Field>
          <Field label="Inhaber"><input className={cls('holder')} value={d.holder ?? ''} onChange={(e) => set('holder', e.target.value)} /></Field>
          {d.kind === 'visum' && <Field label="Gültig ab"><input type="date" value={d.validFrom ?? ''} onChange={(e) => set('validFrom', e.target.value)} /></Field>}
          <Field label="Gültig bis"><input className={cls('expires')} type="date" value={d.expires ?? ''} onChange={(e) => set('expires', e.target.value)} /></Field>
        </>}
        <Field label="Notiz" wide><input value={d.note ?? ''} onChange={(e) => set('note', e.target.value)} placeholder={d.kind === 'visum' ? 'z. B. Einreisen: mehrfach, max. 90 Tage' : ''} /></Field>
      </div>

      {d.kind === 'impfpass' && (
        <section className="vacc-edit">
          <h3 className="h3">Impfungen</h3>
          {(d.vaccinations ?? []).length === 0 && <p className="muted small">Nichts erkannt – handschriftliche Einträge kann die Texterkennung oft nicht lesen. Impfungen hier ergänzen.</p>}
          {(d.vaccinations ?? []).map((v) => (
            <div key={v.id} className={`vacc-row${v.auto ? ' auto-field' : ''}`}>
              <input list="diseases" value={v.disease} onChange={(e) => setVacc(v.id, { disease: e.target.value })} aria-label="Impfung" />
              <input type="date" value={v.date} onChange={(e) => setVacc(v.id, { date: e.target.value })} aria-label="Datum" />
              <input type="date" value={v.until ?? ''} onChange={(e) => setVacc(v.id, { until: e.target.value || undefined })} aria-label="Auffrischen bis" title="Auffrischen bis" />
              <button className="icon" aria-label="Entfernen" onClick={() => setD((x) => ({ ...x, vaccinations: (x.vaccinations ?? []).filter((y) => y.id !== v.id) }))}>✕</button>
            </div>
          ))}
          <datalist id="diseases">{DISEASES.map((x) => <option key={x} value={x} />)}</datalist>
          <button className="btn small" onClick={() => setD((x) => ({ ...x, vaccinations: [...(x.vaccinations ?? []), { id: uid(), disease: '', date: todayISO() }] }))}>+ Impfung</button>
          <p className="muted small">Spalten: Impfung · Datum · auffrischen bis (Richtwert wird vorgeschlagen).</p>
        </section>
      )}

      <h3 className="h3">Seiten</h3>
      <div className="doc-pages">
        {d.pages.map((p, i) => (
          <figure key={i}>
            <img src={p} alt={`Seite ${i + 1}`} onClick={() => onView(p)} />
            <button className="icon" aria-label="Seite entfernen" onClick={() => setD((x) => ({ ...x, pages: x.pages.filter((_, j) => j !== i) }))}>✕</button>
          </figure>
        ))}
        <button className="doc-addpage" onClick={addPage}><Icon name="plus" size={22} /><span>Seite</span></button>
      </div>
    </Modal>
  );
}
