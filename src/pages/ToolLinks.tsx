/**
 * Verlinkte Firmen-Werkzeuge (derzeit MuKnows): Kachel, optionales Suchfeld,
 * Kontext-Link an Einsatz/Bericht und Einstellungen – alles nur Links, kein Server, keine Zugangsdaten.
 */
import { useState } from 'react';
import { navigate } from '../App';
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

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const label = (d: ToolDef, q: string) => (d.id === 'muknows' ? q.replace(/^Dokumente /, '') : q);

/** Kachel im Schnellzugriff */
export function ToolTile({ d, s }: { d: ToolDef; s: Settings }) {
  const url = s[d.urlKey];
  return url
    ? <a className="tile" href={url} {...ext}><Icon name={d.icon} size={22} /><b>{d.title}</b><small>{d.tileSub} ↗</small></a>
    : <button className="tile" onClick={() => navigate('einstellungen', d.id)}><Icon name={d.icon} size={22} /><b>{d.title}</b><small>Adresse einrichten</small></button>;
}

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
    if (direct) { window.open(direct, '_blank', 'noopener'); return; }
    const copied = await copyText(q.trim());
    window.open(s[d.urlKey], '_blank', 'noopener');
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
      {!s[d.queryKey] && <p className="kb-hint">Die Frage wird kopiert und MuKnows geöffnet – dort einfügen.</p>}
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
    </section>
  );
}
