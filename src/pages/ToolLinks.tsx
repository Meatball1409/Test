/**
 * Verlinkte Firmen-Werkzeuge (MuKnows, Machine Config Suche): Kachel, optionales Suchfeld,
 * Kontext-Link an Einsatz/Bericht und Einstellungen – alles nur Links, kein Server, keine Zugangsdaten.
 */
import { useState } from 'react';
import { navigate } from '../App';
import { useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { Icon } from '../icons';
import { machineQuery, queryUrl, toUrl, validTemplate } from '../lib/confluence';
import type { Settings } from '../lib/types';

type Key = 'muknowsUrl' | 'machineConfigUrl';
type QKey = 'muknowsQueryUrl' | 'machineConfigQueryUrl';
export interface ToolDef {
  id: string; title: string; icon: 'spark' | 'search'; urlKey: Key; queryKey: QKey;
  tileSub: string; intro: string; urlPlaceholder: string; queryPlaceholder: string;
  ask: string; askPlaceholder: string; ctx: string;
  /** Suchbegriff für Einsatz/Bericht */
  ctxQuery: (name?: string, serial?: string) => string;
  /** http erlaubt für Rechner im Firmennetz (nur intern erreichbar) */
  internalHttp: boolean;
  note?: string;
}

export const MUKNOWS: ToolDef = {
  id: 'muknows', title: 'MuKnows', icon: 'spark', urlKey: 'muknowsUrl', queryKey: 'muknowsQueryUrl',
  tileSub: 'Dokumente finden', intro: 'Eure hausinterne KI zur Dokumentensuche – als Verlinkung. Anmeldung wie gewohnt im MuKnows selbst, TechDesk speichert keine Zugangsdaten.',
  urlPlaceholder: 'https://muknows.multivac…', queryPlaceholder: 'https://…/chat?q={q}', ask: 'Fragen', askPlaceholder: 'Frage, z. B. Wartungsplan R 245',
  ctx: 'In MuKnows fragen', ctxQuery: (n, s) => { const q = machineQuery(n, s); return q ? `Dokumente ${q}` : ''; }, internalHttp: false,
};
export const MACHINE_CONFIG: ToolDef = {
  id: 'machineconfig', title: 'Machine Config Suche', icon: 'search', urlKey: 'machineConfigUrl', queryKey: 'machineConfigQueryUrl',
  tileSub: 'nur im Firmennetz', intro: 'Internes Werkzeug zur Suche nach Maschinenkonfigurationen – als Verlinkung.',
  urlPlaceholder: 'http://muwo-st3:5000/search', queryPlaceholder: 'http://muwo-st3:5000/search?q={q}', ask: 'Suchen', askPlaceholder: 'Maschinennummer, z. B. 150374',
  ctx: 'In Machine Config suchen', ctxQuery: (n, s) => (s ?? '').split(/[,;\s]+/).find(Boolean) || machineQuery(n), internalHttp: true,
  note: 'Nur im Multivac-Netz erreichbar (Firmenlaptop bzw. Firmen-WLAN/VPN) – nicht von privaten Geräten.',
};
export const TOOLS = [MUKNOWS, MACHINE_CONFIG];

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const label = (d: ToolDef, q: string) => (d.id === 'muknows' ? q.replace(/^Dokumente /, '') : q);

/** Kachel im Schnellzugriff */
export function ToolTile({ d, s }: { d: ToolDef; s: Settings }) {
  const url = s[d.urlKey];
  return url
    ? <a className="tile" href={url} {...ext}><Icon name={d.icon} size={22} /><b>{d.title}</b><small>{d.tileSub} ↗</small></a>
    : <button className="tile" onClick={() => navigate('einstellungen', d.id)}><Icon name={d.icon} size={22} /><b>{d.title}</b><small>Adresse einrichten</small></button>;
}

/** Startseite: Suchfeld (nur mit Such-Link) */
export function ToolCard({ d }: { d: ToolDef }) {
  const s = useSettings();
  const [q, setQ] = useState('');
  if (!s[d.queryKey]) return null;
  return (
    <section className="card">
      <div className="card-head"><h2>{d.title}</h2>{s[d.urlKey] && <a className="btn small" href={s[d.urlKey]} {...ext}>Öffnen ↗</a>}</div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); const u = queryUrl(s[d.queryKey], q, d.internalHttp); if (u) window.open(u, '_blank', 'noopener'); }}>
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.askPlaceholder} aria-label={`${d.title}: ${d.ask}`} />
        <button className="btn">{d.ask}</button>
      </form>
      {d.note && <p className="muted small">{d.note}</p>}
    </section>
  );
}

/** Kontext-Link an Einsatz und Bericht */
export function ToolLink({ d, name, serial, className = 'link' }: { d: ToolDef; name?: string; serial?: string; className?: string }) {
  const s = useSettings();
  const q = d.ctxQuery(name, serial);
  const u = s[d.queryKey] && q ? queryUrl(s[d.queryKey], q, d.internalHttp) : null;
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
    const u = url.trim() ? toUrl(url, d.internalHttp) : '';
    if (u === null) { toast(d.internalHttp ? 'Bitte eine https-Adresse oder eine interne http-Adresse eingeben' : 'Bitte eine https-Adresse eingeben'); return; }
    if (tpl.trim() && !validTemplate(tpl.trim(), d.internalHttp)) { toast('Such-Link braucht eine gültige Adresse und den Platzhalter {q}'); return; }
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
