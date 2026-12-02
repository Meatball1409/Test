import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { copyText, download, Empty, Modal, PageHeader, useToast } from '../components';
import { db, saveSettings, useSettings } from '../db';
import { Icon } from '../icons';
import { formatDateDE, todayISO } from '../lib/dates';
import { buildStatus, decodeStatuses, mergeStatuses, statusMail, type TeamStatus } from '../lib/teamStatus';
import { DOC_KIND, docState, stateText } from '../lib/traveldocs';
import { MM_STATUS } from './MilesCard';

const LABELS = { kind: DOC_KIND, mm: MM_STATUS };

/** Techniker: eigenen Status an die Sachbearbeitung senden (nur auf Klick, nur freigegebene Angaben) */
export function StatusShareCard() {
  const s = useSettings();
  const toast = useToast();
  const docs = useLiveQuery(() => db.docs.toArray(), []) ?? [];
  const [open, setOpen] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [mm, setMm] = useState(true);
  const [email, setEmail] = useState(s.statusEmail);
  const st = buildStatus(s.name || 'Techniker', docs, s, { numbers, mm });
  const mail = statusMail(st, LABELS);
  return (
    <section className="card status-share">
      <div className="card-head"><h2><Icon name="users" size={18} /> Status an Sachbearbeitung</h2>
        <button className="btn small" onClick={() => setOpen(true)}>Status senden</button></div>
      <p className="muted small">Ablaufdaten von Pass, Ausweis und Visa sowie dein Miles-&amp;-More-Status – ohne Fotos und ohne Impfungen. Gesendet wird nur, wenn du es selbst abschickst.</p>
      {open && (
        <Modal title="Status an Sachbearbeitung senden" onClose={() => setOpen(false)} footer={<>
          <button className="btn" onClick={async () => { toast((await copyText(mail.body)) ? 'Status kopiert – z. B. in Teams einfügen' : 'Kopieren nicht möglich'); }}>Kopieren (Teams)</button>
          <button className="btn ghost" onClick={() => download(`techdesk-status-${(s.name || 'techniker').replace(/\W+/g, '_')}.json`, JSON.stringify(st, null, 2), 'application/json')}>Als Datei</button>
          <span className="spacer" />
          <a className="btn primary" href={`mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`}
            onClick={() => { if (email.trim() !== s.statusEmail) void saveSettings({ statusEmail: email.trim() }); }}>Per E-Mail senden</a>
        </>}>
          {!s.name && <p className="result warn small">Bitte zuerst deinen Namen unter Einstellungen → Persönlich eintragen.</p>}
          <label className="field wide"><span>E-Mail der Sachbearbeitung</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vorname.nachname@multivac.de" /></label>
          <label className="check"><input type="checkbox" checked={mm} onChange={(e) => setMm(e.target.checked)} /> Miles-&amp;-More-Status mitsenden</label>
          <label className="check"><input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} /> Dokument- und Servicekartennummern mitsenden</label>
          <h3 className="h3">Das wird gesendet</h3>
          <pre className="fsm status-preview">{mail.body.split('\nZum Einlesen')[0]}</pre>
          <p className="muted small">Unter dem Text hängt ein Block, mit dem die Sachbearbeitung den Status in TechDesk einliest. Er enthält nur die Angaben oben.</p>
        </Modal>
      )}
    </section>
  );
}

/** Sachbearbeitung: Status aller Techniker einlesen und überblicken – nur auf diesem Gerät */
export default function TeamStatusPage() {
  const rows = useLiveQuery(() => db.team.toArray(), []) ?? [];
  const toast = useToast();
  const [paste, setPaste] = useState(false);
  const [text, setText] = useState('');
  const [onlyWarn, setOnlyWarn] = useState(false);
  const today = todayISO();

  async function importText(t: string) {
    const got = decodeStatuses(t);
    if (!got.length) { toast('Kein TechDesk-Status gefunden'); return 0; }
    const merged = mergeStatuses(rows, got);
    await db.team.bulkPut(merged.map((x) => ({ ...x, id: x.name.toLowerCase() })));
    toast(`${got.length} Status eingelesen`);
    return got.length;
  }
  function importFiles() {
    const i = document.createElement('input');
    i.type = 'file'; i.multiple = true; i.accept = '.json,.txt,.eml,application/json,text/plain,message/rfc822';
    i.onchange = async () => { let all = ''; for (const f of Array.from(i.files ?? [])) all += '\n' + (await f.text()); await importText(all); };
    i.click();
  }
  const worst = (st: TeamStatus) => {
    const states = st.docs.map((d) => docState(d.expires, today));
    return states.includes('expired') ? 2 : states.includes('soon') ? 1 : 0;
  };
  const list = rows.filter((r) => !onlyWarn || worst(r) > 0).sort((a, b) => worst(b) - worst(a) || a.name.localeCompare(b.name, 'de'));
  const csv = () => {
    const L = [['Name', 'Dokument', 'Land', 'gültig bis', 'Nummer', 'Miles & More', 'M&M gültig bis', 'Stand'].join(';')];
    for (const r of rows) {
      const mmS = r.mm ? MM_STATUS[r.mm.status] : '', mmV = r.mm?.validUntil ?? '';
      if (!r.docs.length) L.push([r.name, '', '', '', '', mmS, mmV, r.sentAt.slice(0, 10)].join(';'));
      for (const d of r.docs) L.push([r.name, DOC_KIND[d.kind], d.country ?? '', d.expires ?? '', d.number ?? '', mmS, mmV, r.sentAt.slice(0, 10)].join(';'));
    }
    download(`team-status-${today}.csv`, '﻿' + L.join('\r\n'), 'text/csv;charset=utf-8');
  };

  return (
    <>
      <PageHeader title="Team-Status" sub="Pässe, Visa und Vielfliegerstatus der Techniker – aus den Status-Nachrichten, die sie dir schicken"
        actions={<>
          <button className="btn" onClick={importFiles}>Dateien einlesen</button>
          <button className="btn primary" onClick={() => setPaste(true)}>E-Mail / Teams einfügen</button>
        </>} />
      {rows.length === 0 ? (
        <Empty>Noch keine Status. Bitte die Techniker, in TechDesk unter Reisen → Reisedokumente auf „Status senden“ zu tippen. Ihre E-Mail oder Teams-Nachricht fügst du hier mit „E-Mail / Teams einfügen“ ein – mehrere auf einmal gehen auch.</Empty>
      ) : (
        <section className="card">
          <div className="card-head"><h2>{rows.length} Techniker</h2>
            <div className="row">
              <label className="check"><input type="checkbox" checked={onlyWarn} onChange={(e) => setOnlyWarn(e.target.checked)} /> nur mit Handlungsbedarf</label>
              <button className="btn small" onClick={csv}>CSV für Excel</button>
            </div>
          </div>
          <div className="team-table" role="table">
            <div className="tr th" role="row"><span>Techniker</span><span>Reisepass / Ausweis</span><span>Visa</span><span>Miles &amp; More</span><span>Stand</span><span /></div>
            {list.map((r) => {
              const ids = r.docs.filter((d) => d.kind !== 'visum'), vis = r.docs.filter((d) => d.kind === 'visum');
              const badge = (d: TeamStatus['docs'][number]) => { const st = docState(d.expires, today); return <span key={d.kind + (d.country ?? '') + d.expires} className={`doc-badge st-${st}`} title={stateText(d.expires, today)}>{d.kind === 'visum' ? d.country : DOC_KIND[d.kind]} · {d.expires ? formatDateDE(d.expires) : '–'}{d.number ? ` · ${d.number}` : ''}</span>; };
              const old = (Date.now() - Date.parse(r.sentAt)) / 864e5 > 90;
              return (
                <div key={r.name} className="tr" role="row">
                  <b>{r.name}</b>
                  <span>{ids.length ? ids.map(badge) : <em className="muted">keiner hinterlegt</em>}</span>
                  <span>{vis.length ? vis.map(badge) : <em className="muted">–</em>}</span>
                  <span>{r.mm ? <>{MM_STATUS[r.mm.status]}{r.mm.validUntil ? <small> bis {r.mm.validUntil.split('-').reverse().join('/')}</small> : null}{r.mm.number ? <small> · {r.mm.number}</small> : null}</> : <em className="muted">–</em>}</span>
                  <span className={old ? 'warn-text' : 'muted'} title={old ? 'Älter als 90 Tage – neuen Status anfragen' : ''}>{formatDateDE(r.sentAt.slice(0, 10))}</span>
                  <button className="icon" aria-label={`${r.name} entfernen`} onClick={async () => { if (confirm(`${r.name} aus der Übersicht entfernen?`)) await db.team.delete(r.id); }}>✕</button>
                </div>
              );
            })}
          </div>
          <p className="muted small">Gelb: läuft in weniger als 6 Monaten ab · Rot: abgelaufen · Stand älter als 90 Tage: orange. Die Übersicht liegt nur auf diesem Gerät und ist nicht in der Sicherung.</p>
        </section>
      )}
      <section className="card">
        <h2>Team-Status auf diesem Gerät</h2>
        <p className="muted small">Nur für die Sachbearbeitung. Ausblenden unter Einstellungen → Sachbearbeitung.</p>
        <div className="row wrap">
          <button className="btn ghost danger" onClick={async () => { if (confirm('Alle eingelesenen Status von diesem Gerät löschen?')) { await db.team.clear(); toast('Team-Status gelöscht'); } }}>Alle löschen</button>
          <button className="btn ghost" onClick={() => saveSettings({ adminMode: false })}>Bereich ausblenden</button>
        </div>
      </section>
      {paste && (
        <Modal title="Status einfügen" onClose={() => setPaste(false)} footer={<><span className="spacer" />
          <button className="btn" onClick={() => setPaste(false)}>Abbrechen</button>
          <button className="btn primary" disabled={!text.trim()} onClick={async () => { if (await importText(text)) { setText(''); setPaste(false); } }}>Einlesen</button></>}>
          <p className="muted small">E-Mail(s) oder Teams-Nachricht(en) komplett markieren, kopieren und hier einfügen. Mehrere Status auf einmal sind möglich; der neueste Stand je Techniker gilt.</p>
          <textarea rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="---TECHDESK-STATUS--- … ---ENDE---" />
        </Modal>
      )}
    </>
  );
}
