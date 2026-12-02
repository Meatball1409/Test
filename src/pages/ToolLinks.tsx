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
import { msbLink } from '../lib/msb';
import { pdmLink, PDM_FORMATS, splitNumbers, type PdmFormat, type PdmKind } from '../lib/pdm';

type Key = 'muknowsUrl' | 'pdmUrl' | 'msbUrl' | 'copilotUrl';
type QKey = 'muknowsQueryUrl' | 'pdmQueryUrl' | 'msbQueryUrl' | 'copilotQueryUrl';
export interface ToolDef {
  id: string; title: string; icon: 'spark' | 'folder' | 'chip'; urlKey: Key; queryKey: QKey;
  tileSub: string; intro: string; urlPlaceholder: string; queryPlaceholder: string;
  ask: string; askPlaceholder: string; ctx: string;
  /** Suchbegriff für Einsatz/Bericht */
  ctxQuery: (name?: string, serial?: string) => string;
  /** „in MuKnows“ / „im Portal“ für Meldungen */
  where: string;
  /** Kontext-Link auch ohne Such-Link anbieten (Begriff kopieren und öffnen) */
  ctxFallback?: boolean;
  /** eigener Link-Aufbau (kein frei eintragbarer Such-Link) */
  link?: (base: string, q: string) => string | null;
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
  ctx: 'Zeichnungen & Schaltpläne', where: 'im Portal', ctxQuery: (_n, s) => (s ?? '').split(/[,;\s]+/).find(Boolean) ?? '',
  link: (base, q) => pdmLink(base, 'maschine', q),
  note: 'Nur im Firmennetz erreichbar (Multivac-Laptop, Firmen-WLAN oder VPN).',
};
export const MSB: ToolDef = {
  id: 'msb', title: 'Machine Software Board', icon: 'chip', urlKey: 'msbUrl', queryKey: 'msbQueryUrl',
  tileSub: 'Maschinensoftware', intro: 'Machine Software Board – als Verlinkung. Anmeldung wie gewohnt im Software Board selbst, TechDesk speichert keine Zugangsdaten.',
  urlPlaceholder: 'https://machinesoftwareboard.prod.dig.mucloud.digital', queryPlaceholder: 'https://machinesoftwareboard.prod.dig.mucloud.digital/…?search={q}',
  ask: 'Suchen', askPlaceholder: 'Maschinennummer oder Suchbegriff',
  ctx: 'Software Board', where: 'im Software Board', ctxFallback: true,
  ctxQuery: (_n, s) => (s ?? '').split(/[,;\s]+/).find(Boolean) ?? '',
  link: msbLink,
};
export const COPILOT: ToolDef = {
  id: 'copilot', title: 'Microsoft Copilot', icon: 'spark', urlKey: 'copilotUrl', queryKey: 'copilotQueryUrl',
  tileSub: 'Microsoft KI', intro: 'Microsoft 365 Copilot – als Verlinkung. Anmeldung wie gewohnt mit dem Firmenkonto, TechDesk speichert keine Zugangsdaten. Firmendaten bleiben im Microsoft-365-Konto der Firma.',
  urlPlaceholder: 'https://m365.cloud.microsoft/chat', queryPlaceholder: 'https://m365.cloud.microsoft/chat/?q={q}',
  ask: 'Fragen', askPlaceholder: 'Frage an Copilot', ctx: 'Copilot', where: 'in Copilot', ctxQuery: () => '',
};
export const TOOLS = [MUKNOWS, COPILOT, MSB, PDM];

/** Suche starten: mit Such-Link direkt, sonst Begriff kopieren und Seite öffnen (beides direkt beim Tippen, wegen Safari) */
export async function runSearch(d: ToolDef, s: Settings, q: string, toast: (m: string) => void) {
  const base = s[d.urlKey];
  if (!q.trim()) { window.open(base, '_blank', 'noopener'); return; }
  const linked = d.link?.(base, q) ?? null;
  if (linked) { window.open(linked, '_blank', 'noopener'); toast(`${d.title}: ${q.trim()} geöffnet`); return; }
  const direct = s[d.queryKey] ? queryUrl(s[d.queryKey], q) : null;
  const copying = copyText(q.trim());
  window.open(direct ?? base, '_blank', 'noopener');
  const copied = await copying;
  if (direct) toast(`${d.title}: Suche gestartet` + (copied ? ' (Begriff zusätzlich kopiert)' : ''));
  else toast(copied ? `„${q.trim()}“ kopiert – ${d.where} ins Suchfeld einfügen` : `${d.title} geöffnet – Begriff bitte dort eintippen`);
}


const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
const label = (d: ToolDef, q: string) => (d.id === 'muknows' ? q.replace(/^Dokumente /, '') : d.id === 'pdm' || d.id === 'msb' ? `Maschinennr. ${q}` : q);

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

/** Startseite: Suche im Machine Software Board. Mit Such-Link direkt, sonst Begriff kopieren und Board öffnen. */
export function MsbSearchCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  const d = MSB;
  if (!s[d.urlKey]) return null;
  return (
    <section className="card kb kb-msb">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="chip" size={20} /></span>
        <div><h2>Software Board</h2><small>Maschinensoftware</small></div>
        <a className="btn small" href={s[d.urlKey]} {...ext}>Öffnen ↗</a>
      </div>
      <form className="kb-search" onSubmit={(e) => { e.preventDefault(); void runSearch(d, s, q, toast); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Maschinennummer oder Suchbegriff" aria-label="Im Machine Software Board suchen" enterKeyHint="search" />
        <button className="btn primary">Suchen</button>
      </form>
      <p className="kb-hint">Maschinennummer öffnet direkt die Maschinen-Seite. Anderen Suchtext kopiert TechDesk und öffnet das Board – dort einfügen.</p>
    </section>
  );
}

/** Startseite: Microsoft Copilot – mit Frage-Link direkt, sonst Frage kopieren und Copilot öffnen */
export function CopilotSearchCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  const d = COPILOT;
  if (!s[d.urlKey]) return null;
  return (
    <section className="card kb kb-cop">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="spark" size={20} /></span>
        <div><h2>Copilot</h2><small>Microsoft KI</small></div>
        <a className="btn small" href={s[d.urlKey]} {...ext}>Öffnen ↗</a>
      </div>
      <form className="kb-search" onSubmit={(e) => { e.preventDefault(); void runSearch(d, s, q, toast); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Frag Copilot, z. B. Mail an Kunden formulieren" aria-label="Copilot fragen" enterKeyHint="send" />
        <button className="btn">Fragen</button>
      </form>
      {!s[d.queryKey] && <p className="kb-hint">„Fragen“ kopiert deine Frage und öffnet Copilot – dort ins Eingabefeld einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen).</p>}
    </section>
  );
}

const DOC_KINDS: { id: PdmKind; label: string; hint: string; ph: string }[] = [
  { id: 'artikel', label: 'Artikelnr.', hint: 'Einzeldownload (3D-Zeichnung). Mehrere Nummern mit Leerzeichen oder ; trennen → ZIP.', ph: 'Artikelnummer(n), z. B. 1234567' },
  { id: 'projekt', label: 'Projektnr.', hint: 'Maschinenzeichnungen & Schaltpläne zum Projekt.', ph: 'Projektnummer' },
  { id: 'maschine', label: 'Maschinennr.', hint: 'Maschinenzeichnungen & Schaltpläne zur Maschine.', ph: 'Maschinennummer, z. B. 150374' },
  { id: 'kundenauftrag', label: 'Kundenauftrag', hint: 'Suche nach Kundenauftrag.', ph: 'Kundenauftragsnummer' },
  { id: 'fertigungsauftrag', label: 'Fertigungsauftrag', hint: 'Suche nach Fertigungsauftrag.', ph: 'Fertigungsauftragsnummer' },
];

/** Startseite: Suche im Dokumenten-Download-Portal – öffnet direkt die Ergebnis- bzw. Download-Seite */
export function DocSearchCard() {
  const s = useSettings();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [version, setVersion] = useState('');
  const [kind, setKind] = useState<PdmKind>('maschine');
  const [formats, setFormats] = useState<PdmFormat[]>(['PDF']);
  const [archived, setArchived] = useState(false);
  const base = s.pdmUrl;
  if (!base) return null;
  const k = DOC_KINDS.find((x) => x.id === kind)!;
  const multi = kind === 'artikel' && splitNumbers(q).length > 1;
  function go(e: React.FormEvent) {
    e.preventDefault();
    const u = pdmLink(base, kind, q, { version, formats, archived });
    if (!u) { window.open(base, '_blank', 'noopener'); return; }
    window.open(u, '_blank', 'noopener');
    toast(multi ? `ZIP mit ${splitNumbers(q).length} Artikeln wird angefordert` : `Dokumente: ${k.label} ${q.trim()} geöffnet`);
  }
  return (
    <section className="card kb kb-doc">
      <div className="kb-head">
        <span className="kb-ico"><Icon name="folder" size={20} /></span>
        <div><h2>Dokumente</h2><small>Schaltpläne & 3D-Zeichnungen</small></div>
        <a className="btn small" href={base} {...ext}>Öffnen ↗</a>
      </div>
      <label className="kb-kind-row"><span>Suchen nach</span>
        <select className="kb-kind" value={kind} onChange={(e) => setKind(e.target.value as PdmKind)} title={k.hint}>
          {DOC_KINDS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
      </label>
      <form className="kb-search" onSubmit={go}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={k.ph} aria-label={`Dokumente: ${k.label}`} enterKeyHint="search" />
        {kind === 'artikel' && !multi && <input className="kb-ver" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Version" aria-label="Version (optional)" />}
        <button className="btn primary">{multi ? 'ZIP laden' : 'Suchen'}</button>
      </form>
      {multi && (
        <div className="kb-kinds kb-formats" role="group" aria-label="Formate">
          {PDM_FORMATS.map((f) => { const on = formats.includes(f.id); return <button key={f.id} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => setFormats((x) => (on ? x.filter((y) => y !== f.id) : [...x, f.id]))}>{f.label}</button>; })}
        </div>
      )}
      <div className="kb-foot">
        {kind !== 'artikel' ? <label className="check kb-arch"><input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} /> auch archivierte</label> : <span className="kb-hint">Mehrere Nummern → ZIP</span>}
        <span className="kb-hint" title={PDM.note}>Nur im Firmennetz</span>
      </div>
    </section>
  );
}

/** Kontext-Link an Einsatz und Bericht */
export function ToolLink({ d, name, serial, className = 'link' }: { d: ToolDef; name?: string; serial?: string; className?: string }) {
  const s = useSettings();
  const q = d.ctxQuery(name, serial);
  const toast = useToast();
  const u = !q ? null : d.link ? d.link(s[d.urlKey], q) : s[d.queryKey] ? queryUrl(s[d.queryKey], q) : null;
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
        {!d.link && <label className="field wide"><span>Such-Link (optional)</span>
          <input value={tpl} onChange={(e) => setTpl(e.target.value)} placeholder={d.queryPlaceholder} inputMode="url" />
          <small>Nur falls {d.title} künftig einen Suchbegriff per Link annimmt (derzeit nicht): {'{q}'} steht für den Suchbegriff. Bis dahin wird die Frage kopiert und {d.title} geöffnet.</small>
        </label>}
      </div>
      <button className="btn primary" onClick={save}>Speichern</button>
    </section>
  );
}
