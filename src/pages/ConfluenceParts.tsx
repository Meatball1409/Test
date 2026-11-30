import { useState } from 'react';
import { useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { uid } from '../lib/dates';
import { machineQuery, normalizeBase, safeUrl, searchUrl } from '../lib/confluence';

const open = (url: string) => window.open(url, '_blank', 'noopener');

/** Startseite: Suche und Lieblingsseiten */
export function ConfluenceCard() {
  const s = useSettings();
  const [q, setQ] = useState('');
  if (!s.confluenceUrl && !s.confluenceLinks.length) return null;
  return (
    <section className="card">
      <div className="card-head"><h2>Confluence</h2>{s.confluenceUrl && <a className="btn small" href={s.confluenceUrl} target="_blank" rel="noopener noreferrer">Öffnen ↗</a>}</div>
      {s.confluenceUrl && (
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (q.trim()) open(searchUrl(s.confluenceUrl, q)); }}>
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen, z. B. R 245 Siegelstation" aria-label="In Confluence suchen" />
          <button className="btn">Suchen</button>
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

/** Kontext-Link: Maschine eines Einsatzes oder Berichts in Confluence suchen */
export function ConfluenceSearchLink({ name, serial, className = 'link' }: { name?: string; serial?: string; className?: string }) {
  const s = useSettings();
  const q = machineQuery(name, serial);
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
    <section className="card">
      <h2>Confluence</h2>
      <p className="muted small">Verlinkung zu eurem Confluence – Anmeldung wie gewohnt mit dem Firmen-Login. TechDesk speichert keine Zugangsdaten. Auf dem Handy öffnen sich die Links in der Confluence-App, wenn sie installiert ist.</p>
      <div className="form">
        <label className="field wide"><span>Confluence-Adresse</span>
          <div className="row">
            <input className="grow" value={base} onChange={(e) => setBase(e.target.value)} placeholder="https://firma.atlassian.net/wiki" inputMode="url" />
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
