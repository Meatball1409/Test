import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { navigate, routeParam } from '../App';
import { CopyButton, download, Empty, eur, Field, PageHeader, useToast } from '../components';
import { db, useSettings } from '../db';
import { formatDateDE, todayISO, uid } from '../lib/dates';
import { citiesOf, EXPENSE_CATEGORIES, rateFor, stagesOf, tripCosts, type Rate } from '../lib/travel';
import type { MealsProvided, Trip, TripStage } from '../lib/types';
import { aaUrl, COUNTRIES, entriesFor, fallbackHint, isDomestic, onSite } from '../lib/visa';
import { VisaCard } from './Visa';
import { ConcurSyncButton, ConcurTag, ConcurTripCard } from './ConcurParts';
import { editable, pagesOf } from '../lib/concur';
import { ReceiptScanner } from './ReceiptScanner';

const TRANSPORT: Record<Trip['transport'], string> = { auto: 'Privat-PKW', firmenwagen: 'Firmenwagen', flug: 'Flug', bahn: 'Bahn' };

export default function Trips() {
  const param = routeParam();
  const trips = useLiveQuery(() => db.trips.orderBy('departure').reverse().toArray(), []) ?? [];
  if (param) return <TripEditor param={param} />;
  const today = todayISO();
  const upcoming = trips.filter((t) => t.return.slice(0, 10) >= today).reverse();
  const past = trips.filter((t) => t.return.slice(0, 10) < today);
  const row = (t: Trip) => (
    <button key={t.id} className="card item" onClick={() => navigate('reisen', t.id)}>
      <b>{t.title || t.destination || 'Reise'} <ConcurTag t={t} /></b>
      <span>{t.customer}{t.destination ? ` · ${t.destination}` : ''}</span>
      <small>{t.departure ? formatDateDE(t.departure.slice(0, 10)) : '?'} – {t.return ? formatDateDE(t.return.slice(0, 10)) : '?'} · {TRANSPORT[t.transport]}</small>
    </button>
  );
  return (
    <>
      <PageHeader title="Reiseplanung" actions={<><ConcurSyncButton /><button className="btn primary" onClick={() => navigate('reisen', 'neu')}>+ Neue Reise</button></>} />
      {trips.length === 0 && <Empty>Noch keine Reisen. Plane Anreise und Hotel und rechne Spesen & Verpflegungspauschalen automatisch.</Empty>}
      {upcoming.length > 0 && <><h2 className="h2">Anstehend</h2><div className="cards">{upcoming.map(row)}</div></>}
      {past.length > 0 && <><h2 className="h2">Vergangen</h2><div className="cards">{past.map(row)}</div></>}
    </>
  );
}

function TripEditor({ param }: { param: string }) {
  const s = useSettings();
  const toast = useToast();
  const [t, setT] = useState<Trip | null>(null);
  const [scanFor, setScanFor] = useState<string | null>(null);
  const created = useRef(false);

  useEffect(() => {
    (async () => {
      if (param === 'neu') {
        if (created.current) return;
        created.current = true;
        const d = todayISO();
        const trip: Trip = {
          id: uid(), title: '', customer: '', destination: '', country: 'Deutschland', departure: `${d}T06:00`, return: `${d}T18:00`,
          transport: 'firmenwagen', km: 0, breakfasts: 0, lunches: 0, dinners: 0,
          expenses: [],
        };
        await db.trips.add(trip);
        history.replaceState(null, '', `#/reisen/${trip.id}`);
        setT(trip);
      } else setT((await db.trips.get(param)) ?? null);
    })();
  }, [param]);

  useEffect(() => {
    if (!t) return;
    const h = setTimeout(() => db.trips.put(t), 400);
    return () => clearTimeout(h);
  }, [t]);

  if (!t) return <Empty>Reise wird geladen …</Empty>;
  const set = <K extends keyof Trip>(k: K, v: Trip[K]) => setT({ ...t, [k]: v });
  const costs = tripCosts(t, s);
  const dest = encodeURIComponent(t.destination);
  const links = t.destination ? [
    ['Route planen', `https://www.google.com/maps/dir/?api=1${s.homeAddress ? `&origin=${encodeURIComponent(s.homeAddress)}` : ''}&destination=${dest}`],
    ['Hotels in der Nähe', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Hotel ' + t.destination)}`],
    ['Restaurants', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Restaurant ' + t.destination)}`],
    ['Tankstellen', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Tankstelle ' + t.destination)}`],
    ['Wetter', `https://www.google.com/search?q=${encodeURIComponent('Wetter ' + t.destination)}`],
    ...(!isDomestic(t.country) ? [['Reise- & Sicherheitshinweise (AA)', aaUrl(t.country)]] : []),
    ...(t.transport === 'bahn' ? [['DB Verbindung', 'https://www.bahn.de/']] : []),
  ] : [];

  async function toCalendar() {
    await db.events.put({
      id: 'trip-' + t!.id, tripId: t!.id, type: 'reise', title: t!.title || `Reise ${t!.destination}`,
      startDate: t!.departure.slice(0, 10), endDate: t!.return.slice(0, 10), customer: t!.customer, location: t!.destination,
      notes: [t!.hotel && `Hotel: ${t!.hotel}`, t!.bookingRefs && `Buchungen: ${t!.bookingRefs}`, t!.contactOnSite && `Kontakt: ${t!.contactOnSite}`].filter(Boolean).join('\n'),
    });
    toast('Im Kalender eingetragen');
  }

  const summaryText = [
    `REISEKOSTEN - ${t.title || t.destination}`,
    `Kunde: ${t.customer || '[___]'}`, `Ziel: ${t.destination || '[___]'} (${t.country})`,
    `Zeitraum: ${t.departure.replace('T', ' ')} bis ${t.return.replace('T', ' ')}`,
    `Verkehrsmittel: ${TRANSPORT[t.transport]}${t.transport === 'auto' ? `, ${t.km} km x ${s.kmRate.toFixed(2)} EUR = ${costs.mileage.toFixed(2)} EUR` : ''}`,
    '', 'VERPFLEGUNGSMEHRAUFWAND',
    ...costs.meals.days.map((d) => `- ${formatDateDE(d.date)} ${d.label} (${rateLabel(d.rate)}): ${d.amount.toFixed(2)} EUR${d.deduction ? ` - Kürzung ${d.deduction.toFixed(2)} EUR` : ''}`),
    `Kürzung gestellte Mahlzeiten gesamt: -${costs.meals.deductions.toFixed(2)} EUR`, `Summe: ${costs.meals.net.toFixed(2)} EUR`,
    '', 'BELEGE', ...t.expenses.map((e) => `- ${formatDateDE(e.date)} ${e.category}: ${Number(e.amount).toFixed(2)} EUR${e.note ? ` (${e.note})` : ''}`),
    `Summe Belege: ${costs.expenses.toFixed(2)} EUR`, '', `GESAMT: ${costs.total.toFixed(2)} EUR`,
  ].join('\n');

  function exportCsv() {
    const rows = [['Datum', 'Kategorie', 'Betrag', 'Notiz'], ...t!.expenses.map((e) => [formatDateDE(e.date), e.category, String(e.amount).replace('.', ','), e.note ?? ''])];
    download(`Spesen_${(t!.title || t!.destination || 'Reise').replace(/\W+/g, '_')}.csv`, '﻿' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
  }

  return (
    <>
      <PageHeader title={t.title || t.destination || 'Neue Reise'} actions={<>
        <button className="btn ghost" onClick={() => navigate('reisen')}>← Übersicht</button>
        <button className="btn" onClick={toCalendar}>In Kalender eintragen</button>
        <CopyButton text={summaryText} label="Abrechnung kopieren" className="btn" />
      </>} />

      <div className="split">
        <div className="editor">
          <section className="card">
            <h2>Reisedaten</h2>
            <div className="form">
              <Field label="Bezeichnung" wide><input value={t.title} onChange={(e) => set('title', e.target.value)} placeholder="z. B. Inbetriebnahme Kunde XY" /></Field>
              <Field label="Kunde"><input value={t.customer} onChange={(e) => set('customer', e.target.value)} /></Field>
              <Field label="Zieladresse"><input value={t.destination} onChange={(e) => set('destination', e.target.value)} placeholder="Straße, PLZ Ort" /></Field>
              <Field label="Land (Ziel)"><input list="countries" value={t.country === 'DE' ? 'Deutschland' : t.country} onChange={(e) => setT({ ...t, country: e.target.value, ...(t.stages?.length ? { stages: t.stages.map((x, i) => (i === 0 ? { ...x, country: e.target.value, city: undefined } : x)) } : {}) })} placeholder="z. B. USA" />
                <datalist id="countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist></Field>
              <Field label="Verkehrsmittel"><select value={t.transport} onChange={(e) => set('transport', e.target.value as Trip['transport'])}>
                {Object.entries(TRANSPORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
              <Field label="Abfahrt"><input type="datetime-local" value={t.departure} onChange={(e) => set('departure', e.target.value)} /></Field>
              <Field label="Rückkehr"><input type="datetime-local" value={t.return} min={t.departure} onChange={(e) => set('return', e.target.value)} /></Field>
              {t.transport === 'auto' && <Field label="Gefahrene km (gesamt)"><input type="number" min={0} value={t.km} onChange={(e) => set('km', Number(e.target.value))} /></Field>}
              <Field label="Hotel" wide><input value={t.hotel ?? ''} onChange={(e) => set('hotel', e.target.value)} placeholder="Name, Adresse, Tel." /></Field>
              <Field label="Buchungsnummern" wide><input value={t.bookingRefs ?? ''} onChange={(e) => set('bookingRefs', e.target.value)} placeholder="Flug, Hotel, Mietwagen" /></Field>
              <Field label="Ansprechpartner vor Ort" wide><input value={t.contactOnSite ?? ''} onChange={(e) => set('contactOnSite', e.target.value)} /></Field>
              <Field label="Notizen" wide><textarea rows={3} value={t.notes ?? ''} onChange={(e) => set('notes', e.target.value)} /></Field>
            </div>
            {links.length > 0 && <div className="links">{links.map(([l, u]) => <a key={l} className="btn small" href={u} target="_blank" rel="noreferrer">{l} ↗</a>)}</div>}
          </section>

          <StagesCard t={t} onChange={setT} />

          {!isDomestic(t.country) && <EntryInfo trip={t} />}


          <section className="card">
            <div className="card-head"><h2>Belege / Ausgaben</h2><button className="btn small" onClick={exportCsv}>CSV</button></div>
            {t.expenses.map((x) => {
              const upd = (patch: Partial<typeof x>) => set('expenses', t.expenses.map((y) => (y.id === x.id ? { ...y, ...patch } : y)));
              const locked = !editable(t) && !!x.concur;
              return (
              <div key={x.id} className="expense">
                <input type="date" disabled={locked} value={x.date} onChange={(e) => upd({ date: e.target.value })} />
                <select disabled={locked} value={x.category} onChange={(e) => upd({ category: e.target.value })}>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
                <input type="number" disabled={locked} step="0.01" min={0} value={x.amount} onChange={(e) => upd({ amount: Number(e.target.value) })} aria-label="Betrag" />
                <input disabled={locked} value={x.note ?? ''} placeholder="Notiz" onChange={(e) => upd({ note: e.target.value })} />
                <button className={`receipt${pagesOf(x).length ? ' has' : ''}`} disabled={locked} title={pagesOf(x).length ? 'Beleg-Scan bearbeiten' : 'Beleg scannen'} aria-label="Beleg scannen" onClick={() => setScanFor(x.id)}>
                  {pagesOf(x).length ? <><img src={pagesOf(x)[0]} alt="" /><i>PDF{pagesOf(x).length > 1 ? ` ${pagesOf(x).length}` : ''}</i></> : '📷'}</button>
                {x.concur ? <span className="sent" title="In Concur">✓</span> : <button className="icon" aria-label="Entfernen" onClick={() => set('expenses', t.expenses.filter((y) => y.id !== x.id))}>✕</button>}
              </div>
              );
            })}
            {scanFor && (() => {
              const x = t.expenses.find((y) => y.id === scanFor);
              return x ? <ReceiptScanner pages={pagesOf(x)} title={`Beleg ${x.date} ${x.category}`} onClose={() => setScanFor(null)}
                onSave={(pages) => set('expenses', t.expenses.map((y) => (y.id === x.id ? { ...y, receiptPages: pages, receipt: undefined } : y)))} /> : null;
            })()}
            <button className="btn" onClick={() => set('expenses', [...t.expenses, { id: uid(), date: t.departure.slice(0, 10), category: 'Hotel', amount: 0 }])}>+ Beleg</button>
          </section>
        </div>

        <aside className="preview">
          <ConcurTripCard t={t} onChange={setT} />
          <div className="card sticky">
            <h2>Kostenübersicht</h2>
            <p className="muted small">Gestellte Mahlzeiten je Tag antippen: F = Frühstück (−20 %), M = Mittag, A = Abend (je −40 % der Tagespauschale).</p>
            <table className="sumtable meals"><tbody>
              {costs.meals.days.map((d) => (
                <tr key={d.date}>
                  <td>{formatDateDE(d.date)} <small>{d.label} · {rateLabel(d.rate)}</small>
                    {d.amount > 0 && <span className="mealbtns">{(['b', 'l', 'd'] as const).map((k) => (
                      <button key={k} className={d.meals[k] ? 'on' : ''} aria-pressed={!!d.meals[k]} title={{ b: 'Frühstück gestellt', l: 'Mittagessen gestellt', d: 'Abendessen gestellt' }[k]}
                        onClick={() => setT({ ...t, breakfasts: 0, lunches: 0, dinners: 0, meals: { ...(t.meals ?? {}), [d.date]: { ...d.meals, [k]: !d.meals[k] } as MealsProvided } })}>{{ b: 'F', l: 'M', d: 'A' }[k]}</button>))}</span>}
                  </td>
                  <td className="r">{eur(d.amount)}{d.deduction > 0 && <small className="neg"><br />−{eur(d.deduction)}</small>}</td>
                </tr>
              ))}
              {!t.meals && costs.meals.deductions > 0 && <tr><td>Kürzung Mahlzeiten (alte Angabe)</td><td className="r neg">−{eur(costs.meals.deductions)}</td></tr>}
              <tr className="sub"><td>Verpflegung</td><td className="r">{eur(costs.meals.net)}</td></tr>
              {t.transport === 'auto' && <tr><td>Kilometer ({t.km} × {s.kmRate.toFixed(2)} €)</td><td className="r">{eur(costs.mileage)}</td></tr>}
              <tr><td>Belege</td><td className="r">{eur(costs.expenses)}</td></tr>
              <tr className="total"><td>Gesamt</td><td className="r">{eur(costs.total)}</td></tr>
            </tbody></table>
            {costs.meals.missing.length > 0 && <p className="result warn small">Keine Pauschale hinterlegt für {costs.meals.missing.join(', ')} – bitte unter „Länder & Verpflegung“ den Betrag eintragen.</p>}
            <p className="muted small">Ausland: BMF-Pauschalen 2026 je Land/Stadt. Inland: {eur(s.mealFull)} / {eur(s.mealPartial)}. Die Firmen-Reisekostenrichtlinie hat Vorrang.</p>
          </div>
        </aside>
      </div>
      <button className="btn danger" onClick={async () => { if (confirm('Reise löschen?')) { await db.trips.delete(t.id); await db.events.delete('trip-' + t.id); navigate('reisen'); } }}>Reise löschen</button>
    </>
  );
}

function EntryInfo({ trip }: { trip: Trip }) {
  const entries = entriesFor(trip.country);
  const site = onSite(entries[0]?.c ?? trip.country);
  const hint = entries.length ? undefined : fallbackHint(trip.country);
  const todo = [
    ...entries.filter((e) => e.cat !== 'vf').map((e) => `${e.what} – ${e.c} (${e.fee})${e.cat === 'card' ? ' kurz vor Abreise ausfüllen' : ' beantragen'}`),
    ...(site && site.adapter.tone !== 'ok' ? [`Reiseadapter ${site.adapter.text.replace(/^(Nötig|Empfohlen) /, '')}`] : []),
    ...(site?.lowVoltage ? [`Nur Geräte für 100–240 V (${site.voltage} V vor Ort)`] : []),
  ];
  return (
    <section className="card">
      <div className="card-head"><h2>Einreise & Vor Ort · {trip.country}</h2><a className="btn ghost small" href="#/visa">Visa-Kompass</a></div>
      {entries.length > 0 ? (
        <div className="cards visa-grid">{entries.map((e, i) => <VisaCard key={e.c + e.cat} d={e} showInfo={i === 0} compact />)}</div>
      ) : hint ? (
        <p className={'result ' + (hint.kind === 'warning' ? 'bad' : hint.kind === 'embassy' ? 'warn' : 'ok')}>
          {hint.kind === 'warning' ? <>Reise- oder Teilreisewarnung – <a href={aaUrl(hint.country)} target="_blank" rel="noreferrer">Hinweise des Auswärtigen Amts</a> lesen.</>
            : hint.kind === 'embassy' ? 'Visum nur über Botschaft oder Konsulat.' : 'Visumfrei für Kurzaufenthalte – keine Vorab-Anmeldung nötig.'}
        </p>
      ) : <p className="muted">Land nicht im Visa-Kompass. Bitte beim <a href="https://www.auswaertiges-amt.de/de/reiseundsicherheit" target="_blank" rel="noreferrer">Auswärtigen Amt</a> prüfen.</p>}
      {todo.length > 0 && <><h3 className="h3">Vor der Reise erledigen</h3><ul className="todo">{todo.map((x) => <li key={x}>{x}</li>)}</ul></>}
    </section>
  );
}

const rateLabel = (r: Rate) => (r.source === 'inland' ? 'Inland' : `${r.city ? `${r.city}, ` : ''}${r.country}`);
const SRC: Record<Rate['source'], string> = { inland: 'Inland', bmf: 'BMF 2026', 'bmf-stadt': 'BMF 2026 (Stadt)', eigen: 'eigener Betrag', fehlt: 'nicht in Tabelle' };

/** Reiseabschnitte: Länder/Orte mit Pauschalen */
function StagesCard({ t, onChange }: { t: Trip; onChange: (t: Trip) => void }) {
  const s = useSettings();
  const stages = stagesOf(t);
  const save = (next: TripStage[]) => onChange({ ...t, stages: next, country: next[0]?.country ?? t.country, mealFullOverride: undefined, mealPartialOverride: undefined });
  const upd = (id: string, patch: Partial<TripStage>) => save(stages.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const lastFrom = stages[stages.length - 1]?.from || t.departure.slice(0, 10);
  return (
    <section className="card">
      <div className="card-head"><h2>Länder & Verpflegung</h2></div>
      <p className="muted small">Bei Weiterreise in ein anderes Land einen Abschnitt ergänzen. Je Tag zählt das Land, das vor 24 Uhr erreicht wird; am Rückreisetag das letzte Land im Ausland.</p>
      <div className="stages">
        {stages.map((st, i) => {
          const r = rateFor(st, s);
          const cities = citiesOf(st.country);
          const own = r.source === 'eigen' || r.source === 'fehlt';
          return (
            <div key={st.id} className="stage">
              <label><span>{i === 0 ? 'Ab Abreise' : 'Ab'}</span>
                <input type="date" value={i === 0 ? t.departure.slice(0, 10) : st.from} disabled={i === 0} min={t.departure.slice(0, 10)} max={t.return.slice(0, 10)} onChange={(e) => upd(st.id, { from: e.target.value })} /></label>
              <label><span>Land</span><input list="countries" value={st.country} onChange={(e) => upd(st.id, { country: e.target.value, city: undefined, full: undefined, partial: undefined })} /></label>
              {cities.length > 0 && <label><span>Ort</span><select value={st.city ?? ''} onChange={(e) => upd(st.id, { city: e.target.value || undefined })}>
                <option value="">übriges Land</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>}
              <div className={`rate ${r.source === 'fehlt' ? 'warn' : ''}`}>
                {own ? <>
                  <label><span>24 h €</span><input type="number" step="0.5" min={0} value={st.full ?? ''} onChange={(e) => upd(st.id, { full: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>
                  <label><span>An/Ab €</span><input type="number" step="0.5" min={0} value={st.partial ?? ''} onChange={(e) => upd(st.id, { partial: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>
                </> : <b>{eur(r.full)} / {eur(r.partial)}</b>}
                <small>{SRC[r.source]}{r.source === 'fehlt' ? ' – Betrag eintragen' : ''}</small>
                {!own && r.source !== 'inland' && <button className="link" onClick={() => upd(st.id, { full: r.full, partial: r.partial })}>abweichend eintragen</button>}
                {r.source === 'eigen' && knownRate(st, s) && <button className="link" onClick={() => upd(st.id, { full: undefined, partial: undefined })}>BMF-Wert verwenden</button>}
              </div>
              {i > 0 && <button className="icon" aria-label="Abschnitt entfernen" onClick={() => save(stages.filter((x) => x.id !== st.id))}>✕</button>}
            </div>
          );
        })}
      </div>
      <button className="btn" onClick={() => save([...stages, { id: uid(), from: lastFrom < t.return.slice(0, 10) ? addDaysISO(lastFrom, 1) : lastFrom, country: '' }])}>+ Weiteres Land</button>
    </section>
  );
}
const knownRate = (st: TripStage, s: ReturnType<typeof useSettings>) => rateFor({ country: st.country, city: st.city }, s).source !== 'fehlt';
const addDaysISO = (d: string, n: number) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
