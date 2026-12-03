import { useState } from 'react';
import { navigate } from '../App';
import { Field, Modal, useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { Icon, type IconName } from '../icons';
import { BUILTINS, defaultQuick, moveTile, quickTiles, tileUrl, type BuiltinKey, type QuickIcon, type QuickTile } from '../lib/quick';
import { uid } from '../lib/dates';
import type { Settings } from '../lib/types';
import { MM_STATUS } from './MilesCard';

const ICONS: QuickIcon[] = ['link', 'star', 'book', 'folder', 'cloud', 'chip', 'wrench', 'globe', 'calendar', 'report', 'card', 'spark'];
const MAX = 16;
const ICON_LABEL: Record<QuickIcon, string> = { link: 'Link', star: 'Stern', book: 'Buch', folder: 'Ordner', cloud: 'Wolke', chip: 'Chip', wrench: 'Werkzeug', globe: 'Weltkugel', calendar: 'Kalender', report: 'Dokument', card: 'Karte', spark: 'KI', copy: 'Kopie', plane: 'Flugzeug', clock: 'Uhr', trend: 'Kurve' };
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Tile({ t, s }: { t: QuickTile; s: Settings }) {
  if (t.kind === 'link') {
    return <a className="tile" href={t.url} {...ext} title={t.url}><Icon name={t.icon as IconName} size={22} /><b>{t.title}</b><small>{t.sub || hostOf(t.url)} ↗</small></a>;
  }
  const d = BUILTINS[t.key];
  if (d.route) return <button className="tile" onClick={() => navigate(d.route![0] as never, d.route![1])}><Icon name={d.icon as IconName} size={22} /><b>{d.title}</b><small>{d.sub}</small></button>;
  const url = d.urlKey ? s[d.urlKey] : '';
  if (!url) return <button className="tile" onClick={() => navigate('einstellungen')}><Icon name={d.icon as IconName} size={22} /><b>{d.title}</b><small>Adresse einrichten</small></button>;
  const sub = t.key === 'milesmore' && s.mmStatus !== 'member' ? MM_STATUS[s.mmStatus] : d.sub;
  return <a className="tile" href={url} {...ext}><Icon name={d.icon as IconName} size={22} /><b>{d.title}</b><small>{sub} ↗</small></a>;
}
const hostOf = (u: string) => { try { return new URL(u).host; } catch { return ''; } };
const tileTitle = (t: QuickTile) => (t.kind === 'link' ? t.title : BUILTINS[t.key].title);

/** Schnellzugriff: frei einrichtbar – TechDesk-Bereiche und eigene Links, sortieren, entfernen */
export function QuickAccess() {
  const s = useSettings();
  const toast = useToast();
  const tiles = quickTiles(s.quickTiles);
  const [editing, setEditing] = useState(false);
  const [dialog, setDialog] = useState<{ edit?: QuickTile & { kind: 'link' } } | null>(null);
  const save = (list: QuickTile[]) => saveSettings({ quickTiles: list });

  return (
    <>
      <div className="card-head"><h2>Schnellzugriff</h2>
        <div className="row">
          {editing && <button className="btn ghost small" onClick={async () => { await save(defaultQuick()); toast('Standard-Schnellzugriff wiederhergestellt'); }}>Standard</button>}
          <button className={`btn small ${editing ? 'primary' : 'ghost'}`} onClick={() => setEditing(!editing)} aria-pressed={editing}>{editing ? 'Fertig' : <><Icon name="edit" size={15} /> Anpassen</>}</button>
        </div>
      </div>
      <div className={`quick${editing ? ' editing' : ''}`}>
        {tiles.map((t, i) => editing ? (
          <div key={t.id} className="tile tile-edit">
            <Icon name={(t.kind === 'link' ? t.icon : BUILTINS[t.key].icon) as IconName} size={22} />
            <b>{tileTitle(t)}</b>
            <small>{t.kind === 'link' ? 'eigener Link' : 'TechDesk'}</small>
            <div className="tile-tools">
              <button className="icon" aria-label={`${tileTitle(t)} nach vorn`} disabled={i === 0} onClick={() => save(moveTile(tiles, i, -1))}><Icon name="chevL" size={16} /></button>
              <button className="icon" aria-label={`${tileTitle(t)} nach hinten`} disabled={i === tiles.length - 1} onClick={() => save(moveTile(tiles, i, 1))}><Icon name="chevR" size={16} /></button>
              {t.kind === 'link' && <button className="icon" aria-label={`${t.title} bearbeiten`} onClick={() => setDialog({ edit: t })}><Icon name="edit" size={16} /></button>}
              <button className="icon danger" aria-label={`${tileTitle(t)} entfernen`} onClick={() => { save(tiles.filter((x) => x.id !== t.id)); toast(`„${tileTitle(t)}“ entfernt`); }}><Icon name="x" size={16} /></button>
            </div>
          </div>
        ) : <Tile key={t.id} t={t} s={s} />)}
        {tiles.length < MAX && (
          <button className="tile tile-add" onClick={() => setDialog({})} aria-label="Schnellzugriff hinzufügen">
            <span className="tile-plus"><Icon name="plus" size={22} /></span><b>Hinzufügen</b><small>Link oder Bereich</small>
          </button>
        )}
      </div>
      {dialog && <AddDialog tiles={tiles} s={s} edit={dialog.edit} onClose={() => setDialog(null)} onSave={async (list, msg) => { await save(list); toast(msg); setDialog(null); }} />}
    </>
  );
}

function AddDialog({ tiles, s, edit, onClose, onSave }: { tiles: QuickTile[]; s: Settings; edit?: QuickTile & { kind: 'link' }; onClose: () => void; onSave: (l: QuickTile[], msg: string) => void }) {
  const [tab, setTab] = useState<'link' | 'builtin'>('link');
  const [title, setTitle] = useState(edit?.title ?? '');
  const [sub, setSub] = useState(edit?.sub ?? '');
  const [url, setUrl] = useState(edit?.url ?? '');
  const [icon, setIcon] = useState<QuickIcon>(edit?.icon ?? 'link');
  const [touched, setTouched] = useState(false);
  const checked = tileUrl(url);
  const valid = !!title.trim() && !!checked;
  const free = (Object.keys(BUILTINS) as BuiltinKey[]).filter((k) => !tiles.some((t) => t.kind === 'builtin' && t.key === k));

  function saveLink() {
    if (!valid) { setTouched(true); return; }
    const t: QuickTile = { id: edit?.id ?? 'l-' + uid(), kind: 'link', title: title.trim(), sub: sub.trim() || undefined, url: checked!, icon };
    onSave(edit ? tiles.map((x) => (x.id === edit.id ? t : x)) : [...tiles, t], edit ? `„${t.title}“ geändert` : `„${t.title}“ hinzugefügt`);
  }

  return (
    <Modal title={edit ? 'Link bearbeiten' : 'Schnellzugriff hinzufügen'} onClose={onClose} footer={tab === 'link' ? <>
      <span className="spacer" />
      <button className="btn" onClick={onClose}>Abbrechen</button>
      <button className="btn primary" onClick={saveLink} disabled={touched && !valid}>{edit ? 'Speichern' : 'Hinzufügen'}</button>
    </> : undefined}>
      {!edit && (
        <div className="seg quick-tabs" role="tablist" aria-label="Art">
          <button role="tab" aria-selected={tab === 'link'} className={tab === 'link' ? 'on' : ''} onClick={() => setTab('link')}>Eigener Link</button>
          <button role="tab" aria-selected={tab === 'builtin'} className={tab === 'builtin' ? 'on' : ''} onClick={() => setTab('builtin')}>TechDesk-Bereich</button>
        </div>
      )}
      {tab === 'link' ? (
        <div className="quick-form">
          <div className="form">
            <Field label="Name *" hint="Steht fett auf der Kachel"><input autoFocus maxLength={24} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="z. B. Ersatzteilshop" /></Field>
            <Field label="Beschreibung" hint="Optional, kleine Zeile darunter"><input maxLength={30} value={sub} onChange={(e) => setSub(e.target.value)} placeholder="z. B. Teile bestellen" /></Field>
            <Field label="Adresse *" wide hint={touched && !checked ? undefined : 'https-Adresse oder interner Rechner (z. B. rechnername:8080)'}>
              <input inputMode="url" autoComplete="url" value={url} onChange={(e) => setUrl(e.target.value)} onBlur={() => setTouched(true)} placeholder="https://…" aria-invalid={touched && !checked} />
              {touched && url.trim() && !checked && <small className="field-error">Bitte eine https-Adresse eingeben. „http“ ist nur für interne Rechner ohne Punkt im Namen erlaubt.</small>}
            </Field>
          </div>
          <div className="quick-icons" role="radiogroup" aria-label="Symbol">
            {ICONS.map((ic) => <button key={ic} role="radio" aria-checked={icon === ic} aria-label={ICON_LABEL[ic]} title={ICON_LABEL[ic]} className={icon === ic ? 'on' : ''} onClick={() => setIcon(ic)}><Icon name={ic as IconName} size={20} /></button>)}
          </div>
          <div className="quick-preview" aria-hidden="true">
            <small>Vorschau</small>
            <div className="tile"><Icon name={icon as IconName} size={22} /><b>{title.trim() || 'Name'}</b><small>{sub.trim() || (checked ? hostOf(checked) : 'Beschreibung')} ↗</small></div>
          </div>
        </div>
      ) : (
        free.length === 0 ? <p className="muted">Alle TechDesk-Bereiche sind schon im Schnellzugriff.</p> : (
          <div className="quick-builtins">
            {free.map((k) => {
              const d = BUILTINS[k];
              const missing = d.urlKey && !s[d.urlKey];
              return (
                <button key={k} className="tile" onClick={() => onSave([...tiles, { id: 'b-' + k, kind: 'builtin', key: k }], `„${d.title}“ hinzugefügt`)}>
                  <Icon name={d.icon as IconName} size={22} /><b>{d.title}</b><small>{missing ? 'Adresse in den Einstellungen fehlt' : d.sub}</small>
                </button>
              );
            })}
          </div>
        )
      )}
    </Modal>
  );
}
