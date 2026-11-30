/**
 * Verlinkte Firmen-Werkzeuge (derzeit MuKnows): Kachel, optionales Suchfeld,
 * Kontext-Link an Einsatz/Bericht und Einstellungen – alles nur Links, kein Server, keine Zugangsdaten.
 */
import { useState } from 'react';
import { copyText, useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { Icon } from '../icons';
import { machineQuery, queryUrl, toUrl, validTemplate } from '../lib/confluence';
import type { Settings } from '../lib/types';

type Key = 'muknowsUrl';
type QKey = 'muknowsQueryUrl';
export interface ToolDef {
  id: string; title: string; icon: 'spark'; urlKey: Key; queryKey: QKey;
  tileSub: string; intro: string; urlPlaceholder: string; queryPlaceholder: string;
  ask: string; askPlaceholder: string; ctx: string;
  /** Suchbegriff für Einsatz/Bericht */
  ctxQuery: (name?: string, serial?: string) => string;
  note?: string;
}

export const MUKNOWS: ToolDef = {
  id: 'muknows', title: 'MuKnows', icon: 'spark', urlKey: 'muknowsUrl', queryKey: 'muknowsQueryUrl',
  tileSub: 'Dokumente finden', intro: 'Eure hausinterne KI zur Dokumentensuche – als Verlinkung. Anmeldung wie gewohnt im MuKnows selbst, TechDesk speichert keine Zugangsdaten.',
  urlPlaceholder: 'https://muknows.services.multivac.com', queryPlaceholder: 'https://…/chat?q={q}', ask: 'Fragen', askPlaceholder: 'Frage, z. B. Wartungsplan R 245',
  ctx: 'In MuKnows fragen', ctxQuery: (n, s) => { const q = machineQuery(n, s); return q ? `Dokumente ${q}` : ''; },
};
export const TOOLS = [MUKNOWS];

/** Übliche Varianten, wie KI-/Such-Oberflächen eine Frage per Link annehmen (MuKnows ist nur intern erreichbar – Test durch den Techniker) */
export const QUERY_PATTERNS: { label: string; path: string; note: string }[] = [
  { label: '?q=', path: '/?q={q}', note: 'z. B. Open WebUI – sendet oft sofort ab' },
  { label: '?prompt=', path: '/?prompt={q}', note: 'z. B. LibreChat' },
  { label: '?query=', path: '/?query={q}', note: '' },
  { label: '/search?q=', path: '/search?q={q}', note: 'klassische Suche' },
  { label: '/chat?q=', path: '/chat?q={q}', note: '' },
  { label: '?message=', path: '/?message={q}', note: '' },
];
export const patternUrl = (base: string, path: string) => base.replace(/\/+$/, '') + path;

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const label = (d: ToolDef, q: string) => (d.id === 'muknows' ? q.replace(/^Dokumente /, '') : q);

/** Startseite: MuKnows-Suchleiste (eigenes, dunkles Design). Ohne Frage-Link: Frage kopieren und MuKnows öffnen. */
export function MuKnowsSearchCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  const d = MUKNOWS;
  if (!s[d.urlKey]) return null;
  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) { window.open(s[d.urlKey], '_blank', 'noopener'); return; }
    const direct = s[d.queryKey] ? queryUrl(s[d.queryKey], q) : null;
    // Kopieren und Öffnen direkt beim Tippen starten (sonst blockiert Safari eines davon)
    const copying = copyText(q.trim());
    window.open(direct ?? s[d.urlKey], '_blank', 'noopener');
    const copied = await copying;
    if (direct) { toast('Frage an MuKnows übergeben' + (copied ? ' (zusätzlich kopiert)' : '')); return; }
    toast(copied ? 'Frage kopiert – in MuKnows einfügen' : 'MuKnows geöffnet');
  }
  return (
    <section className="card kb kb-ai">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="spark" size={20} /></span>
        <div><h2>MuKnows</h2><small>KI-Dokumentensuche</small></div>
        <a className="btn small" href={s[d.urlKey]} {...ext}>Öffnen ↗</a>
      </div>
      <form className="kb-search" onSubmit={ask}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Frag MuKnows, z. B. Wartungsplan R 245" aria-label="MuKnows fragen" enterKeyHint="send" />
        <button className="btn">Fragen</button>
      </form>
      {!s[d.queryKey] && <p className="kb-hint">Die Frage wird kopiert und MuKnows geöffnet – dort einfügen. <a href="#/einstellungen/muknows">Direkt übergeben einrichten</a></p>}
    </section>
  );
}

/** Kontext-Link an Einsatz und Bericht */
export function ToolLink({ d, name, serial, className = 'link' }: { d: ToolDef; name?: string; serial?: string; className?: string }) {
  const s = useSettings();
  const q = d.ctxQuery(name, serial);
  const u = s[d.queryKey] && q ? queryUrl(s[d.queryKey], q) : null;
  return u ? <a className={className} href={u} {...ext}>{d.ctx}: {label(d, q)} ↗</a> : null;
}
/** alle Kontext-Links nebeneinander */
export const ToolLinks = ({ name, serial }: { name?: string; serial?: string }) => <>{TOOLS.map((d) => <ToolLink key={d.id} d={d} name={name} serial={serial} />)}</>;

/** Einstellungen */
export function ToolSettingsCard({ d }: { d: ToolDef }) {
  const s = useSettings();
  const toast = useToast();
  const [url, setUrl] = useState(s[d.urlKey]);
  const [tpl, setTpl] = useState(s[d.queryKey]);
  function save() {
    const u = url.trim() ? toUrl(url) : '';
    if (u === null) { toast('Bitte eine https-Adresse eingeben'); return; }
    if (tpl.trim() && !validTemplate(tpl.trim())) { toast('Such-Link braucht eine gültige Adresse und den Platzhalter {q}'); return; }
    setUrl(u);
    void saveSettings({ [d.urlKey]: u, [d.queryKey]: tpl.trim() } as Partial<Settings>);
    toast(`${d.title} gespeichert`);
  }
  return (
    <section className="card" id={d.id}>
      <h2>{d.title}</h2>
      <p className="muted small">{d.intro}{d.note ? ` ${d.note}` : ''}</p>
      <div className="form">
        <label className="field wide"><span>Adresse</span>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={d.urlPlaceholder} inputMode="url" />
          <small>Für die Kachel im Schnellzugriff.</small>
        </label>
        <label className="field wide"><span>Such-Link (optional)</span>
          <input value={tpl} onChange={(e) => setTpl(e.target.value)} placeholder={d.queryPlaceholder} inputMode="url" />
          <small>Nur falls die Seite einen Suchbegriff per Link annimmt: {'{q}'} steht für den Suchbegriff. Dann gibt es ein Suchfeld auf der Startseite und „{d.ctx}“ bei Einsätzen und Berichten.</small>
        </label>
      </div>
      <button className="btn primary" onClick={save}>Speichern</button>
      {d.id === 'muknows' && (url || s[d.urlKey]) && (
        <div className="qtest">
          <h3 className="h3">Frage direkt übergeben – Variante finden</h3>
          <p className="muted small">Tippe nacheinander auf „Testen“. Bei der Variante, bei der „TechDesk Test“ in MuKnows im Suchfeld steht oder gleich gesucht wird, tippe auf „Übernehmen“. Danach landen Fragen aus TechDesk direkt in MuKnows.</p>
          <ul>
            {QUERY_PATTERNS.map((p) => {
              const tplUrl = patternUrl(url || s[d.urlKey], p.path);
              const active = s[d.queryKey] === tplUrl;
              return (
                <li key={p.path} className={active ? 'on' : ''}>
                  <code>{p.label}</code><small>{p.note}</small>
                  <a className="btn small" href={tplUrl.replace('{q}', encodeURIComponent('TechDesk Test'))} {...ext}>Testen ↗</a>
                  <button className="btn small primary" disabled={active} onClick={() => { setTpl(tplUrl); void saveSettings({ [d.queryKey]: tplUrl } as Partial<Settings>); toast('Übernommen – Fragen gehen jetzt direkt an MuKnows'); }}>{active ? '✓ Aktiv' : 'Übernehmen'}</button>
                </li>
              );
            })}
          </ul>
          {s[d.queryKey] && <button className="btn ghost small" onClick={() => { setTpl(''); void saveSettings({ [d.queryKey]: '' } as Partial<Settings>); toast('Zurück zu: Frage kopieren und MuKnows öffnen'); }}>Keine Variante funktioniert – zurücksetzen</button>}
        </div>
      )}
    </section>
  );
}
