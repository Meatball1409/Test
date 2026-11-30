import { useState } from 'react';
import { Field, Modal, useToast } from '../components';
import { saveSettings, useSettings } from '../db';
import { Icon } from '../icons';
import { autoQuad, loadImage, renderPage, toCanvas } from '../lib/scan';
import type { MilesStatus } from '../lib/types';
import { CropView, type Shot } from './ReceiptScanner';

export const MM_STATUS: Record<MilesStatus, string> = {
  member: 'Member', ft: 'Frequent Traveller', senator: 'Senator', hon: 'HON Circle',
};

const fmtNumber = (n: string) => n.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ');
const masked = (n: string) => { const c = n.replace(/\s+/g, ''); return c.length > 4 ? '•••• •••• ' + c.slice(-4) : c; };
const validText = (v: string) => (v ? `${v.slice(5, 7)}/${v.slice(2, 4)}` : '');

function copy(text: string) {
  return navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
}

/** Miles & More: Karte im Statusdesign (oder Foto der eigenen Servicekarte), Link zur App/Website */
export function MilesCard({ compact }: { compact?: boolean }) {
  const s = useSettings();
  const toast = useToast();
  const [flip, setFlip] = useState(false);
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState(false);
  const hasCard = !!(s.mmNumber || s.mmFront || s.mmStatus !== 'member');
  const name = s.mmCardName || s.name;

  const front = s.mmFront
    ? <div className="mm-face mm-photo"><img src={s.mmFront} alt="Servicekarte Vorderseite" /></div>
    : (
      <div className={`mm-face mm-${s.mmStatus}`}>
        <div className="mm-top"><span className="mm-brand">Miles &amp; More</span><span className="mm-chip" aria-hidden /></div>
        <div className="mm-status">{MM_STATUS[s.mmStatus]}</div>
        <div className="mm-num">{s.mmNumber ? (show ? fmtNumber(s.mmNumber) : masked(s.mmNumber)) : 'Servicekarte hinzufügen'}</div>
        <div className="mm-bottom"><span>{name || ' '}</span>{s.mmValidUntil && <span><small>gültig bis</small> {validText(s.mmValidUntil)}</span>}</div>
      </div>
    );
  const back = s.mmBack
    ? <div className="mm-face mm-back mm-photo"><img src={s.mmBack} alt="Servicekarte Rückseite" /></div>
    : (
      <div className={`mm-face mm-back mm-${s.mmStatus}`}>
        <div className="mm-strip" />
        <div className="mm-back-info">
          <span>{MM_STATUS[s.mmStatus]}</span>
          {s.mmNumber && <b>{fmtNumber(s.mmNumber)}</b>}
          <small>Foto der Rückseite unter „Karte bearbeiten“ hinzufügen</small>
        </div>
      </div>
    );

  return (
    <section className={`card mm-card${compact ? ' compact' : ''}`}>
      <div className="card-head"><h2><Icon name="card" size={18} /> Miles &amp; More</h2>
        <button className="btn small ghost" onClick={() => setEdit(true)}>{hasCard ? 'Karte bearbeiten' : '+ Servicekarte'}</button></div>
      <div className="mm-wrap">
        <button className={`mm-flip${flip ? ' on' : ''}`} onClick={() => (hasCard ? setFlip(!flip) : setEdit(true))} aria-label={hasCard ? 'Karte umdrehen' : 'Servicekarte hinzufügen'}>
          <div className="mm-inner">{front}{back}</div>
        </button>
        <div className="mm-actions">
          <a className="btn primary" href={s.mmUrl || 'https://www.miles-and-more.com'} target="_blank" rel="noopener noreferrer">Miles &amp; More öffnen ↗</a>
          {s.mmNumber && <>
            <button className="btn" onClick={async () => toast((await copy(s.mmNumber.replace(/\s+/g, ''))) ? 'Servicekartennummer kopiert' : 'Kopieren nicht möglich')}><Icon name="copy" size={16} /> Nummer kopieren</button>
            {!s.mmFront && <button className="btn ghost" onClick={() => setShow(!show)}>{show ? 'Nummer verbergen' : 'Nummer zeigen'}</button>}
          </>}
          {hasCard && <p className="muted small">Karte antippen zum Umdrehen. Kontostand und Punkte siehst du in der Miles-&amp;-More-App.</p>}
        </div>
      </div>
      {edit && <MilesEdit onClose={() => setEdit(false)} />}
    </section>
  );
}

function MilesEdit({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const toast = useToast();
  const [d, setD] = useState({ mmStatus: s.mmStatus, mmNumber: s.mmNumber, mmCardName: s.mmCardName, mmValidUntil: s.mmValidUntil, mmFront: s.mmFront, mmBack: s.mmBack, mmUrl: s.mmUrl });
  const [shot, setShot] = useState<{ side: 'mmFront' | 'mmBack'; shot: Shot } | null>(null);

  async function take(side: 'mmFront' | 'mmBack', camera: boolean) {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = 'image/*';
    if (camera) i.setAttribute('capture', 'environment');
    i.onchange = async () => {
      const f = i.files?.[0];
      if (!f) return;
      try {
        const img = await loadImage(f);
        const canvas = toCanvas(img, 0, 1800);
        const prev = toCanvas(canvas, 0, 900);
        setShot({ side, shot: { img, rotate: 0, canvas, preview: prev.toDataURL('image/jpeg', 0.7), quad: autoQuad(canvas) } });
      } catch (e) { toast((e as Error).message); }
    };
    i.click();
  }
  function accept() {
    if (!shot) return;
    const page = renderPage(shot.shot.canvas, shot.shot.quad, 'farbe');
    const im = new Image();
    im.onload = () => {
      // auf Kartenformat (85,6 × 54 mm) bringen; Hochformat-Aufnahme wird gedreht
      const portrait = im.height > im.width;
      const c = document.createElement('canvas'); c.width = 1000; c.height = 631;
      const g = c.getContext('2d')!;
      if (portrait) { g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0, c.height, c.width); }
      else g.drawImage(im, 0, 0, c.width, c.height);
      setD((x) => ({ ...x, [shot.side]: c.toDataURL('image/jpeg', 0.82) }));
      setShot(null);
    };
    im.src = page.dataUrl;
  }

  if (shot) return (
    <Modal title={shot.side === 'mmFront' ? 'Vorderseite zuschneiden' : 'Rückseite zuschneiden'} onClose={() => setShot(null)} footer={<>
      <button className="btn" onClick={() => setShot(null)}>Verwerfen</button><span className="spacer" />
      <button className="btn primary" onClick={accept}>Übernehmen</button></>}>
      <p className="muted small">Ecken auf die Kartenkanten ziehen – das Bild wird gerade gerückt.</p>
      <CropView shot={shot.shot} onQuad={(quad) => setShot({ ...shot, shot: { ...shot.shot, quad } })} />
    </Modal>
  );

  const photo = (side: 'mmFront' | 'mmBack', label: string) => (
    <div className="mm-photo-field">
      <span>{label}</span>
      {d[side] ? <img src={d[side]} alt={label} /> : <div className="mm-photo-empty"><Icon name="card" size={28} /></div>}
      <div className="row wrap">
        <button className="btn small" onClick={() => take(side, true)}>📷 Foto</button>
        <button className="btn small" onClick={() => take(side, false)}>Galerie</button>
        {d[side] && <button className="btn small ghost" onClick={() => setD({ ...d, [side]: '' })}>Entfernen</button>}
      </div>
    </div>
  );

  return (
    <Modal title="Miles & More Servicekarte" onClose={onClose} footer={<>
      {(s.mmNumber || s.mmFront || s.mmBack) && <button className="btn danger" onClick={async () => {
        if (!confirm('Servicekarte von diesem Gerät entfernen?')) return;
        await saveSettings({ mmStatus: 'member', mmNumber: '', mmCardName: '', mmValidUntil: '', mmFront: '', mmBack: '' }); onClose();
      }}>Karte entfernen</button>}
      <span className="spacer" />
      <button className="btn" onClick={onClose}>Abbrechen</button>
      <button className="btn primary" onClick={async () => { await saveSettings({ ...d, mmNumber: d.mmNumber.replace(/\s+/g, ''), mmUrl: d.mmUrl.trim() || 'https://www.miles-and-more.com' }); toast('Servicekarte gespeichert'); onClose(); }}>Speichern</button>
    </>}>
      <div className="form">
        <Field label="Status">
          <div className="seg mm-seg" role="group" aria-label="Status">
            {(Object.keys(MM_STATUS) as MilesStatus[]).map((k) => <button key={k} className={d.mmStatus === k ? 'on' : ''} onClick={() => setD({ ...d, mmStatus: k })}>{MM_STATUS[k]}</button>)}
          </div>
        </Field>
        <Field label="Servicekartennummer (optional)"><input inputMode="numeric" autoComplete="off" value={fmtNumber(d.mmNumber)} onChange={(e) => setD({ ...d, mmNumber: e.target.value.replace(/[^\d]/g, '').slice(0, 20) })} placeholder="z. B. 9922 0000 0000 000" /></Field>
        <Field label="Name auf der Karte"><input value={d.mmCardName} onChange={(e) => setD({ ...d, mmCardName: e.target.value })} placeholder={s.name || 'Name'} /></Field>
        <Field label="Status gültig bis"><input type="month" value={d.mmValidUntil} onChange={(e) => setD({ ...d, mmValidUntil: e.target.value })} /></Field>
        <div className="wide mm-photos">{photo('mmFront', 'Vorderseite')}{photo('mmBack', 'Rückseite')}</div>
        <Field label="Link (App/Website)" wide><input inputMode="url" value={d.mmUrl} onChange={(e) => setD({ ...d, mmUrl: e.target.value })} placeholder="https://www.miles-and-more.com" /></Field>
        <p className="muted small wide">Alles bleibt nur auf diesem Gerät. TechDesk meldet sich nicht bei Miles &amp; More an und speichert keine Zugangsdaten. Mit Foto der Vorderseite zeigt die Karte dein Foto statt des TechDesk-Designs.</p>
      </div>
    </Modal>
  );
}
