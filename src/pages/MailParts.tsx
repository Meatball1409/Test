/** Postfach-Import: Tickets vom Reisebüro aus Outlook übernehmen (Einstellungen, Knopf, automatische Prüfung) */
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '../components';
import { getMeta, saveSettings, useSettings } from '../db';
import { LAST, mailAccount, mailConfig, MAIL_CLIENT_ID, mailLogin, mailLogout, MailLoginError, mailMessage, mailReady, resetMailDemo, syncMail } from '../mailSync';
import { DEMO_SENDER } from '../lib/mailTickets';
import type { Trip } from '../lib/types';

function useMailAction() {
  const toast = useToast();
  const s = useSettings();
  const [busy, setBusy] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  async function check(quiet = false) {
    setBusy(true);
    try {
      const r = await syncMail(s);
      setNeedLogin(false);
      if (!quiet || r.created || r.updated) toast(mailMessage(r));
    } catch (e) {
      if (e instanceof MailLoginError) setNeedLogin(true);
      if (!quiet || !(e instanceof MailLoginError)) toast((e as Error).message);
    }
    setBusy(false);
  }
  async function login() {
    setBusy(true);
    try { toast(`Angemeldet als ${await mailLogin(s)}`); setNeedLogin(false); setBusy(false); await check(); } catch (e) { toast('Anmeldung abgebrochen: ' + (e as Error).message); setBusy(false); }
  }
  return { s, busy, needLogin, check, login };
}

/** Knopf „Postfach prüfen“ für die Reiseplanung; prüft beim Öffnen automatisch (höchstens alle 30 Minuten) */
export function MailSyncButton({ className = 'btn', auto = false }: { className?: string; auto?: boolean }) {
  const a = useMailAction();
  const started = useRef(false);
  useEffect(() => {
    if (!auto || started.current || a.s.mailMode !== 'live' || !mailReady(a.s)) return;
    started.current = true;
    getMeta<string>(LAST).then((last) => { if (!last || Date.now() - new Date(last).getTime() > 30 * 60_000) a.check(true); });
  }, [auto, a]);
  if (a.s.mailMode === 'aus') return null;
  if (a.needLogin) return <button className={className} disabled={a.busy} onClick={a.login}>✉ Bei Microsoft anmelden</button>;
  return <button className={className} disabled={a.busy} onClick={() => a.check()}>{a.busy ? 'Postfach wird geprüft …' : '✉ Postfach prüfen'}</button>;
}

export function MailTag({ t }: { t: Trip }) {
  return t.mail ? <span className="tag info mail-tag" title={t.mail.subject}>Aus E-Mail</span> : null;
}

/** Einstellungen: Postfach-Import */
export function MailSettingsCard() {
  const a = useMailAction();
  const s = a.s;
  const toast = useToast();
  const last = useLiveQuery(() => getMeta<string>(LAST), []);
  const [account, setAccount] = useState<string>();
  const [advanced, setAdvanced] = useState(false);
  useEffect(() => { if (s.mailMode === 'live') mailAccount(s).then(setAccount); }, [s, a.busy]);
  const ready = mailReady(s);
  return (
    <section className="card">
      <h2>Postfach-Import (Tickets)</h2>
      <p className="muted small">Flugtickets und Reisepläne vom Reisebüro werden aus Outlook gelesen und unter Reisen eingetragen: Flüge, Termine, Zielort, Buchungscode und Hotel.</p>
      <div className="form">
        <label className="field wide"><span>Verbindung</span>
          <select value={s.mailMode} onChange={(e) => saveSettings({ mailMode: e.target.value as typeof s.mailMode })}>
            <option value="aus">Aus</option>
            <option value="demo">Demo – zwei Beispiel-Mails eines Reisebüros</option>
            <option value="live">Live – Outlook (Microsoft 365){ready ? '' : ' – IT muss TechDesk freigeben'}</option>
          </select>
          <small>{s.mailMode === 'demo' ? `Zeigt den Import mit erfundenen Mails von ${DEMO_SENDER}: Istanbul und Chicago.` : s.mailMode === 'live' ? 'Anmeldung mit deinem Microsoft-Firmenkonto. Gelesen werden nur E-Mails der unten eingetragenen Absender.' : 'Reisen werden wie bisher von Hand angelegt.'}</small>
        </label>
        {s.mailMode === 'live' && <label className="field wide"><span>Absender des Reisebüros</span>
          <input value={s.mailSenders} placeholder="z. B. @reisebuero.de, tickets@airline.com" onChange={(e) => saveSettings({ mailSenders: e.target.value })} />
          <small>Adressen oder Domains, durch Komma getrennt. Leer: nur E-Mails mit „E-Ticket“, „Reiseplan“ oder „Itinerary“ im Betreff.</small>
        </label>}
      </div>
      {s.mailMode === 'live' && !ready && <p className="result warn small">Noch nicht eingerichtet: Die IT muss TechDesk in Microsoft Entra ID registrieren (Recht „Mail.Read“). Anleitung für die IT: <code>docs/MAIL_IMPORT.md</code> im Projekt.</p>}
      {s.mailMode !== 'aus' && <ul className="muted small fsm-rules">
        <li><b>Gelesen:</b> nur E-Mails des Reisebüros der letzten 45 Tage, inklusive PDF-Anhänge.</li>
        <li><b>Gespeichert:</b> nur die erkannten Reisedaten auf diesem Gerät – keine E-Mails, kein Server.</li>
        <li><b>Bitte prüfen:</b> Kunde und Hotel ergänzen, Zeiten mit dem Ticket vergleichen.</li>
      </ul>}
      {s.mailMode === 'live' && ready && <p className="small">{account ? <>Angemeldet als <b>{account}</b></> : 'Nicht angemeldet'}</p>}
      {s.mailMode !== 'aus' && <p className="muted small">Zuletzt geprüft: {last ? new Date(last).toLocaleString('de-DE') : 'noch nie'}</p>}
      <div className="row wrap">
        {s.mailMode === 'live' && ready && !account && <button className="btn primary" disabled={a.busy} onClick={a.login}>Bei Microsoft anmelden</button>}
        {s.mailMode !== 'aus' && (s.mailMode === 'demo' || account) && <MailSyncButton className="btn primary" />}
        {s.mailMode === 'live' && account && <button className="btn ghost" onClick={async () => { await mailLogout(s); setAccount(undefined); toast('Vom Postfach abgemeldet'); }}>Abmelden</button>}
        {s.mailMode === 'demo' && <button className="btn ghost" onClick={async () => { await resetMailDemo(); toast('Demo-Mails können erneut importiert werden'); }}>Demo-Mails zurücksetzen</button>}
      </div>
      {s.mailMode === 'live' && <details className="small" open={advanced} onToggle={(e) => setAdvanced((e.target as HTMLDetailsElement).open)}>
        <summary className="muted">Für die IT: App-Registrierung</summary>
        <div className="form">
          <label className="field"><span>Anwendungs-ID (Client-ID)</span><input value={s.mailClientId} placeholder={MAIL_CLIENT_ID || '00000000-0000-…'} onChange={(e) => saveSettings({ mailClientId: e.target.value })} /></label>
          <label className="field"><span>Verzeichnis-ID (Tenant)</span><input value={s.mailTenantId} placeholder={mailConfig(s).tenantId || 'organizations'} onChange={(e) => saveSettings({ mailTenantId: e.target.value })} /></label>
        </div>
        <small className="muted">Umleitungs-URI (Typ „Single-Page-Anwendung“): <code>{new URL('auth.html', location.href).href}</code></small>
      </details>}
    </section>
  );
}
