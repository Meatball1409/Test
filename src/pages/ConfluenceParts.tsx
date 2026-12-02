import { useState } from 'react';
import { copyText, useToast } from '../components';
import { Icon } from '../icons';
import { saveSettings, useSettings } from '../db';
import { uid } from '../lib/dates';
import { machineQuery, normalizeBase, queryUrl, safeUrl, searchUrl, validTemplate } from '../lib/confluence';

const open = (url: string) => window.open(url, '_blank', 'noopener');

/** Startseite: Suche und Lieblingsseiten */
export function ConfluenceCard() {
  const s = useSettings();
  const [q, setQ] = useState('');
  if (!s.confluenceUrl && !s.confluenceLinks.length) return null;
  return (
    <section className="card kb kb-conf">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="book" size={20} /></span>
        <div><h2>Confluence</h2><small>Wissen & Handbücher</small></div>
        {s.confluenceUrl && <a className="btn small" href={s.confluenceUrl} target="_blank" rel="noopener noreferrer">Öffnen ↗</a>}
      </div>
      {s.confluenceUrl && (
        <form className="kb-search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) open(searchUrl(s.confluenceUrl, q)); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen, z. B. R 245 Siegelstation" aria-label="In Confluence suchen" enterKeyHint="search" />
          <button className="btn primary">Suchen</button>
        </form>
      )}
      {s.confluenceLinks.length > 0 && (
        <ul className="conf-links">
          {s.confluenceLinks.map((l) => <li key={l.id}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.title} ↗</a></li>)}
        </ul>
      )}
    </section>
  );
}

/** Startseite: OneDrive mit Suchleiste – mit Such-Link direkt, sonst Begriff kopieren und OneDrive öffnen */
export function OneDriveCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  if (!s.oneDriveUrl) return null;
  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) { open(s.oneDriveUrl); return; }
    const direct = s.oneDriveQueryUrl ? queryUrl(s.oneDriveQueryUrl, q) : null;
    const copying = copyText(q.trim()); // vor dem Öffnen starten (Safari)
    open(direct ?? s.oneDriveUrl);
    const copied = await copying;
    if (direct) toast('OneDrive: Suche gestartet');
    else toast(copied ? `„${q.trim()}“ kopiert – in OneDrive ins Suchfeld einfügen` : 'OneDrive geöffnet – Begriff bitte dort eintippen');
  }
  return (
    <section className="card kb kb-od">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="cloud" size={20} /></span>
        <div><h2>OneDrive</h2><small>Meine Dateien</small></div>
        <a className="btn small" href={s.oneDriveUrl} target="_blank" rel="noopener noreferrer">Öffnen ↗</a>
      </div>
      <form className="kb-search" onSubmit={go}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Datei suchen, z. B. Abnahmeprotokoll" aria-label="In OneDrive suchen" enterKeyHint="search" />
        <button className="btn primary">Suchen</button>
      </form>
      {!s.oneDriveQueryUrl && <p className="kb-hint">„Suchen“ kopiert den Begriff und öffnet dein OneDrive – dort ins Suchfeld oben einfügen.</p>}
    </section>
  );
}

/** Kontext-Link: Maschine eines Einsatzes oder Berichts in Confluence suchen */
export function ConfluenceSearchLink({ name, serial, project, className = 'link' }: { name?: string; serial?: string; project?: string; className?: string }) {
  const s = useSettings();
  // Projektnummer zuerst – danach wird in Confluence meistens gesucht
  const q = project?.trim() || machineQuery(name, serial);
  if (!s.confluenceUrl || !q) return null;
  return <a className={className} href={searchUrl(s.confluenceUrl, q)} target="_blank" rel="noopener noreferrer">In Confluence suchen: {q} ↗</a>;
}

/** Einstellungen */
export function ConfluenceSettingsCard() {
  const s = useSettings();
  const toast = useToast();
  const [base, setBase] = useState(s.confluenceUrl);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  return (
    <section className="card" id="confluence">
      <h2>Confluence</h2>
      <p className="muted small">Verlinkung zu eurem Confluence – Anmeldung wie gewohnt mit dem Firmen-Login. TechDesk speichert keine Zugangsdaten. Auf dem Handy öffnen sich die Links in der Confluence-App, wenn sie installiert ist.</p>
      <div className="form">
        <label className="field wide"><span>Confluence-Adresse</span>
          <div className="row">
            <input className="grow" value={base} onChange={(e) => setBase(e.target.value)} placeholder="https://multivac.atlassian.net/wiki" inputMode="url" />
            <button className="btn" onClick={() => {
              if (!base.trim()) { void saveSettings({ confluenceUrl: '' }); toast('Confluence-Adresse entfernt'); return; }
              const n = normalizeBase(base);
              if (!n) { toast('Bitte eine https-Adresse eingeben'); return; }
              setBase(n); void saveSettings({ confluenceUrl: n }); toast('Confluence-Adresse gespeichert');
            }}>Speichern</button>
          </div>
          <small>Danach: Suche auf der Startseite und „In Confluence suchen“ bei Einsätzen und Berichten.</small>
        </label>
      </div>
      <h3 className="h3">Lieblingsseiten</h3>
      {s.confluenceLinks.length > 0 && (
        <ul className="list">
          {s.confluenceLinks.map((l) => (
            <li key={l.id}><div><b>{l.title}</b><small>{l.url}</small></div>
              <button className="icon" aria-label="Entfernen" onClick={() => saveSettings({ confluenceLinks: s.confluenceLinks.filter((x) => x.id !== l.id) })}>✕</button></li>
          ))}
        </ul>
      )}
      <form className="row wrap" onSubmit={(e) => {
        e.preventDefault();
        const u = safeUrl(url);
        if (!title.trim() || !u) { toast('Titel und https-Link angeben (Link in Confluence über „Teilen → Link kopieren“)'); return; }
        void saveSettings({ confluenceLinks: [...s.confluenceLinks, { id: uid(), title: title.trim(), url: u }] });
        setTitle(''); setUrl('');
      }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titel, z. B. Service-Handbücher" />
        <input className="grow" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" inputMode="url" />
        <button className="btn">+ Hinzufügen</button>
      </form>
    </section>
  );
}

/** Einstellungen: Microsoft OneDrive (nur Verlinkung) */
export function OneDriveSettingsCard() {
  const s = useSettings();
  const toast = useToast();
  const [url, setUrl] = useState(s.oneDriveUrl);
  return (
    <section className="card">
      <h2>Microsoft OneDrive</h2>
      <p className="muted small">Kachel „OneDrive“ mit Suchleiste auf der Startseite. Anmeldung wie gewohnt mit dem Firmenkonto (Microsoft 365). Auf dem Handy öffnet sich die OneDrive-App, wenn sie installiert ist.</p>
      <div className="form">
        <label className="field wide"><span>OneDrive-Adresse</span>
          <div className="row">
            <input className="grow" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://multivaccloud-my.sharepoint.com/" inputMode="url" />
            <button className="btn" onClick={() => {
              if (!url.trim()) { void saveSettings({ oneDriveUrl: '' }); toast('OneDrive-Button ausgeblendet'); return; }
              const u = safeUrl(/^https?:\/\//i.test(url.trim()) ? url : `https://${url.trim()}`);
              if (!u) { toast('Bitte eine https-Adresse eingeben'); return; }
              setUrl(u); void saveSettings({ oneDriveUrl: u }); toast('OneDrive-Adresse gespeichert');
            }}>Speichern</button>
          </div>
          <small>Standard: Multivac-OneDrive (SharePoint). Leer lassen blendet die Kachel aus.</small>
        </label>
        <OneDriveQueryField />
      </div>
    </section>
  );
}

/** Firmen-Adresse prüfen: https immer, http nur für interne Rechnernamen ohne Punkt (z. B. muwo-syn-buildm:8080) */
export function intranetUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'https:' || (u.protocol === 'http:' && !u.hostname.includes('.'))) return u.href;
  } catch { /* ungültig */ }
  return null;
}

/** Einstellungen: Jenkins Maschinen-Simulation */
export function SimSettingsCard() {
  const s = useSettings();
  const toast = useToast();
  const [url, setUrl] = useState(s.simUrl);
  return (
    <section className="card">
      <h2>Jenkins – Maschinen-Simulation</h2>
      <p className="muted small">Button „Simulation“ im Schnellzugriff der Startseite (Simu-Archiv erstellen). Nur im Firmennetz erreichbar – Multivac-Laptop, Firmen-WLAN oder VPN. Anmeldung wie gewohnt in Jenkins.</p>
      <div className="form">
        <label className="field wide"><span>Jenkins-Adresse</span>
          <div className="row">
            <input className="grow" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="http://muwo-syn-buildm:8080/…" inputMode="url" />
            <button className="btn" onClick={() => {
              if (!url.trim()) { void saveSettings({ simUrl: '' }); toast('Simulations-Button ausgeblendet'); return; }
              const u = intranetUrl(url);
              if (!u) { toast('Bitte eine https-Adresse oder einen internen Rechnernamen eingeben'); return; }
              setUrl(u); void saveSettings({ simUrl: u }); toast('Jenkins-Adresse gespeichert');
            }}>Speichern</button>
          </div>
          <small>Leer lassen blendet den Button aus.</small>
        </label>
      </div>
    </section>
  );
}

function OneDriveQueryField() {
  const s = useSettings();
  const toast = useToast();
  const [tpl, setTpl] = useState(s.oneDriveQueryUrl);
  return (
    <label className="field wide"><span>Such-Link (optional)</span>
      <div className="row">
        <input className="grow" value={tpl} onChange={(e) => setTpl(e.target.value)} placeholder="https://…/search?q={q}" inputMode="url" />
        <button className="btn" onClick={() => {
          if (!tpl.trim()) { void saveSettings({ oneDriveQueryUrl: '' }); toast('Such-Link entfernt'); return; }
          if (!validTemplate(tpl.trim())) { toast('https-Adresse mit {q} an der Stelle des Suchbegriffs eingeben'); return; }
          void saveSettings({ oneDriveQueryUrl: tpl.trim() }); toast('Such-Link gespeichert');
        }}>Speichern</button>
      </div>
      <small>Wenn eingetragen, startet die Suche direkt. {'{q}'} steht für den Suchbegriff.</small>
    </label>
  );
}
