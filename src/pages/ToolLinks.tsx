/**
 * Verlinkte Firmen-Werkzeuge (MuKnows, Dokumenten-Download-Portal): Suchleiste, optionaler Such-Link,
 * Kontext-Link an Einsatz/Bericht und Einstellungen – alles nur Links, kein Server, keine Zugangsdaten.
 */
import { useState } from 'react';
import { copyText, useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { Icon } from '../icons';
import { machineQuery, queryUrl, toUrl, validTemplate } from '../lib/confluence';
import type { Settings } from '../lib/types';

type Key = 'muknowsUrl' | 'pdmUrl';
type QKey = 'muknowsQueryUrl' | 'pdmQueryUrl';
export interface ToolDef {
  id: string; title: string; icon: 'spark' | 'folder'; urlKey: Key; queryKey: QKey;
  tileSub: string; intro: string; urlPlaceholder: string; queryPlaceholder: string;
  ask: string; askPlaceholder: string; ctx: string;
  /** Suchbegriff für Einsatz/Bericht */
  ctxQuery: (name?: string, serial?: string) => string;
  /** „in MuKnows“ / „im Portal“ für Meldungen */
  where: string;
  /** Kontext-Link auch ohne Such-Link anbieten (Begriff kopieren und öffnen) */
  ctxFallback?: boolean;
  note?: string;
}

export const MUKNOWS: ToolDef = {
  id: 'muknows', title: 'MuKnows', icon: 'spark', urlKey: 'muknowsUrl', queryKey: 'muknowsQueryUrl',
  tileSub: 'Dokumente finden', intro: 'Eure hausinterne KI zur Dokumentensuche – als Verlinkung. Anmeldung wie gewohnt im MuKnows selbst, TechDesk speichert keine Zugangsdaten.',
  urlPlaceholder: 'https://muknows.services.multivac.com', queryPlaceholder: 'https://…/chat?q={q}', ask: 'Fragen', askPlaceholder: 'Frage, z. B. Wartungsplan R 245',
  ctx: 'In MuKnows fragen', where: 'in MuKnows', ctxQuery: (n, s) => { const q = machineQuery(n, s); return q ? `Dokumente ${q}` : ''; },
};
export const PDM: ToolDef = {
  id: 'pdm', title: 'Dokumente', icon: 'folder', urlKey: 'pdmUrl', queryKey: 'pdmQueryUrl',
  tileSub: 'Schaltpläne & 3D', intro: 'Dokumenten-Download-Portal: Schaltpläne, Maschinenzeichnungen und 3D-Zeichnungen – als Verlinkung, Anmeldung wie gewohnt im Portal.',
  urlPlaceholder: 'https://mu-pdmweb/DocumentDownloadPortal', queryPlaceholder: 'https://mu-pdmweb/DocumentDownloadPortal?…={q}', ask: 'Suchen', askPlaceholder: 'Nummer eingeben',
  ctx: 'Zeichnungen & Schaltpläne', where: 'im Portal', ctxQuery: (_n, s) => (s ?? '').split(/[,;\s]+/).find(Boolean) ?? '', ctxFallback: true,
  note: 'Nur im Firmennetz erreichbar (Multivac-Laptop, Firmen-WLAN oder VPN).',
};
export const TOOLS = [MUKNOWS, PDM];

/** Suche starten: mit Such-Link direkt, sonst Begriff kopieren und Seite öffnen (beides direkt beim Tippen, wegen Safari) */
export async function runSearch(d: ToolDef, s: Settings, q: string, toast: (m: string) => void) {
  const base = s[d.urlKey];
  if (!q.trim()) { window.open(base, '_blank', 'noopener'); return; }
  const direct = s[d.queryKey] ? queryUrl(s[d.queryKey], q) : null;
  const copying = copyText(q.trim());
  window.open(direct ?? base, '_blank', 'noopener');
  const copied = await copying;
  if (direct) toast(`${d.title}: Suche gestartet` + (copied ? ' (Begriff zusätzlich kopiert)' : ''));
  else toast(copied ? `„${q.trim()}“ kopiert – ${d.where} ins Suchfeld einfügen` : `${d.title} geöffnet – Begriff bitte dort eintippen`);
}


const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const label = (d: ToolDef, q: string) => (d.id === 'muknows' ? q.replace(/^Dokumente /, '') : d.id === 'pdm' ? `Maschinennr. ${q}` : q);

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
    toast(copied ? 'Frage kopiert – in MuKnows ins Suchfeld einfügen' : 'MuKnows geöffnet – Frage bitte dort eintippen');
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
      {!s[d.queryKey] && <p className="kb-hint">„Fragen“ kopiert deine Frage und öffnet MuKnows – dort ins Suchfeld einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen).</p>}
    </section>
  );
}

const DOC_KINDS = [
  { id: 'artikel', label: 'Artikelnr.', hint: '3D-Zeichnung', ph: 'Artikelnummer, z. B. 1234567' },
  { id: 'projekt', label: 'Projektnr.', hint: 'Zeichnungen & Schaltpläne', ph: 'Projektnummer' },
  { id: 'maschine', label: 'Maschinennr.', hint: 'Zeichnungen & Schaltpläne', ph: 'Maschinennummer, z. B. 150374' },
] as const;

/** Startseite: Suche im Dokumenten-Download-Portal (Schaltpläne, Maschinen- und 3D-Zeichnungen) */
export function DocSearchCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<(typeof DOC_KINDS)[number]['id']>('maschine');
  const d = PDM;
  if (!s[d.urlKey]) return null;
  const k = DOC_KINDS.find((x) => x.id === kind)!;
  return (
    <section className="card kb kb-doc">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="folder" size={20} /></span>
        <div><h2>Dokumente</h2><small>Schaltpläne & 3D-Zeichnungen</small></div>
        <a className="btn small" href={s[d.urlKey]} {...ext}>Öffnen ↗</a>
      </div>
      <div className="seg kb-kinds" role="group" aria-label="Suchen nach">
        {DOC_KINDS.map((x) => <button key={x.id} type="button" className={kind === x.id ? 'on' : ''} aria-pressed={kind === x.id} title={x.hint} onClick={() => setKind(x.id)}>{x.label}</button>)}
      </div>
      <form className="kb-search" onSubmit={(e) => { e.preventDefault(); void runSearch(d, s, q, toast); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={k.ph} aria-label={`Dokumente suchen: ${k.label}`} inputMode={kind === 'projekt' ? 'text' : 'numeric'} enterKeyHint="search" />
        <button className="btn primary">Suchen</button>
      </form>
      <p className="kb-hint">{k.hint}. {s[d.queryKey] ? '' : 'Die Nummer wird kopiert und das Portal geöffnet – dort einfügen. '}{d.note}</p>
    </section>
  );
}

/** Kontext-Link an Einsatz und Bericht */
export function ToolLink({ d, name, serial, className = 'link' }: { d: ToolDef; name?: string; serial?: string; className?: string }) {
  const s = useSettings();
  const q = d.ctxQuery(name, serial);
  const toast = useToast();
  const u = s[d.queryKey] && q ? queryUrl(s[d.queryKey], q) : null;
  if (u) return <a className={className} href={u} {...ext}>{d.ctx}: {label(d, q)} ↗</a>;
  if (d.ctxFallback && q && s[d.urlKey]) return <button type="button" className={`${className} linkbtn`} onClick={() => runSearch(d, s, q, toast)}>{d.ctx}: {label(d, q)} ↗</button>;
  return null;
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
          <small>Für die Suchleiste auf der Startseite.</small>
        </label>
        <label className="field wide"><span>Such-Link (optional)</span>
          <input value={tpl} onChange={(e) => setTpl(e.target.value)} placeholder={d.queryPlaceholder} inputMode="url" />
          <small>Nur falls {d.title} künftig einen Suchbegriff per Link annimmt (derzeit nicht): {'{q}'} steht für den Suchbegriff. Bis dahin wird die Frage kopiert und {d.title} geöffnet.</small>
        </label>
      </div>
      <button className="btn primary" onClick={save}>Speichern</button>
    </section>
  );
}
