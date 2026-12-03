/** Bericht: auf Deutsch schreiben, mit Copilot ins Englische übersetzen */
import { useState } from 'react';
import { useToast } from '../components';
import { useSettings } from '../db';
import { applyAnswer, copilotPrompt, editTranslation, parseCopilotAnswer, reportTexts, translationState } from '../lib/reportTranslate';
import type { ServiceReport } from '../lib/types';

const LABEL: Record<string, string> = {
  topic: 'Thema', initialSituation: 'Zustand beim Eintreffen', helpdeskInfo: 'Information an Helpdesk', customerRemarks: 'Bemerkungen des Kunden', conclusion: 'Abschluss',
  findings: 'Arbeit', recommendations: 'Maßnahme', problems: 'Problem', openItems: 'Offener Punkt', summary: 'Zusammenfassung',
};
export function pathLabel(p: string): string {
  const [a, i, f] = p.split('.');
  const sub: Record<string, string> = { title: 'Titel', text: 'Text', problem: 'Problem', cause: 'Ursache', solution: 'Lösung', measures: 'Maßnahmen', result: 'Ergebnis' };
  if (i === undefined) return LABEL[a] ?? a;
  if (a === 'summary') return `${LABEL.summary} · ${sub[i] ?? i}`;
  return `${LABEL[a] ?? a} ${Number(i) + 1}${f ? ' · ' + (sub[f] ?? f) : ''}`;
}

export function TranslateCard({ r, onChange }: { r: ServiceReport; onChange: (r: ServiceReport) => void }) {
  const s = useSettings();
  const toast = useToast();
  const st = translationState(r);
  const [job, setJob] = useState<{ paths: string[] } | null>(null);
  const [answer, setAnswer] = useState('');
  const [show, setShow] = useState(false);

  async function start(all = false) {
    const { prompt, paths } = copilotPrompt(r, all);
    if (!paths.length) { toast('Alles ist übersetzt'); return; }
    try { await navigator.clipboard.writeText(prompt); toast('Auftrag kopiert – in Copilot einfügen'); } catch { toast('Kopieren nicht möglich – bitte Text unten markieren und kopieren'); }
    setJob({ paths }); setAnswer('');
    window.open(s.copilotUrl || 'https://m365.cloud.microsoft/chat', '_blank', 'noopener');
  }
  function apply() {
    if (!job) return;
    const { texts, found } = parseCopilotAnswer(answer, job.paths.length);
    if (!found) { toast('Keine Übersetzung erkannt – bitte die ganze Antwort von Copilot einfügen (mit [[1]], [[2]] …)'); return; }
    onChange(applyAnswer(r, job.paths, texts));
    toast(found === job.paths.length ? `${found} Abschnitte übersetzt` : `${found} von ${job.paths.length} Abschnitten übernommen – Rest bitte erneut übersetzen`);
    setJob(null); setAnswer('');
  }
  const texts = reportTexts(r);
  return (
    <section className="card translate-card">
      <div className="card-head"><h2>Übersetzung ins Englische</h2>
        <span className={'tag ' + (st.missing.length ? 'warn' : 'ok')}>{st.missing.length ? `${st.done} / ${st.total} übersetzt` : 'aktuell'}</span></div>
      <p className="muted small">Du schreibst auf Deutsch. FSM-Text, PDF und PowerPoint entstehen auf Englisch. Übersetzt wird mit Microsoft Copilot (Firmenkonto) – geänderte Abschnitte werden beim nächsten Mal neu übersetzt.</p>
      {!job ? <div className="row wrap">
        <button className="btn primary" disabled={!st.missing.length} onClick={() => start()}>{st.missing.length ? `1. Mit Copilot übersetzen (${st.missing.length})` : '✓ Alles übersetzt'}</button>
        {st.done > 0 && <button className="btn ghost small" onClick={() => start(true)}>Alles neu übersetzen</button>}
        {st.done > 0 && <button className="btn ghost small" onClick={() => setShow((x) => !x)}>{show ? 'Übersetzung ausblenden' : 'Übersetzung prüfen'}</button>}
      </div> : <div className="translate-step">
        <p className="small"><b>Copilot ist geöffnet und der Auftrag kopiert.</b> In Copilot einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen) und senden. Dann die <b>ganze Antwort</b> kopieren und hier einfügen:</p>
        <textarea rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={'[[1]]\nThe machine was …\n[[2]]\n…'} aria-label="Antwort von Copilot" />
        <div className="row wrap">
          <button className="btn primary" disabled={!answer.trim()} onClick={apply}>2. Übersetzung übernehmen</button>
          <button className="btn" onClick={async () => { try { setAnswer(await navigator.clipboard.readText()); } catch { toast('Einfügen bitte von Hand (lange ins Feld tippen)'); } }}>Aus Zwischenablage einfügen</button>
          <button className="btn ghost" onClick={() => { void navigator.clipboard?.writeText(copilotPrompt(r).prompt); toast('Auftrag erneut kopiert'); }}>Auftrag nochmal kopieren</button>
          <button className="btn ghost" onClick={() => setJob(null)}>Abbrechen</button>
        </div>
      </div>}
      {show && !job && <div className="translate-list">
        {texts.map(([p, v]) => {
          const tr = r.translation?.[p];
          const fresh = tr?.src === v;
          return <div key={p} className="tr-row">
            <small className="muted">{pathLabel(p)}{tr && !fresh ? ' · veraltet' : !tr ? ' · fehlt' : ''}</small>
            <p className="tr-src" translate="no">{v}</p>
            {tr && <textarea rows={Math.min(6, Math.max(2, Math.ceil(tr.out.length / 60)))} value={tr.out} onChange={(e) => onChange(editTranslation(r, p, e.target.value))} aria-label={`Übersetzung ${pathLabel(p)}`} lang="en" />}
          </div>;
        })}
      </div>}
    </section>
  );
}
