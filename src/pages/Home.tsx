import { useLiveQuery } from 'dexie-react-hooks';
import { DOC_KIND, docState, latestByDisease, stateText, tripDocIssues } from '../lib/traveldocs';
import { MM_STATUS } from './MilesCard';
import { navigate } from '../App';
import { Icon } from '../icons';
import { FsmActivitiesCard } from './FsmParts';
import { ConfluenceCard, OneDriveCard } from './ConfluenceParts';
import { DocSearchCard, MsbSearchCard, MuKnowsSearchCard } from './ToolLinks';
import { db, useSettings } from '../db';
import { addDays, formatDateDE, isoWeek, todayISO, weekday, weekdayShort } from '../lib/dates';
import { holidayName } from '../lib/holidays';
import { balanceDate, fmtHours, overtimeBalance, summarizeRange, vacationSummary, withCalendarVacation } from '../lib/time';
import { fmtDays } from './Time';
import { EVENT_TYPES, TIME_KINDS } from '../lib/types';

const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'; };

export default function Home() {
  const s = useSettings();
  const today = todayISO();
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  const in14 = addDays(today, 14);
  const events = useLiveQuery(() => db.events.where('endDate').aboveOrEqual(today).filter((e) => e.startDate <= in14).sortBy('startDate'), [today]) ?? [];
  const rawTimes = useLiveQuery(() => db.times.toArray(), []) ?? [];
  const vacEvents = useLiveQuery(() => db.events.where('type').equals('urlaub').toArray(), []) ?? [];
  const times = withCalendarVacation(rawTimes, vacEvents);
  const trips = useLiveQuery(() => db.trips.where('departure').aboveOrEqual(today).limit(3).toArray(), [today]) ?? [];
  const reports = useLiveQuery(() => db.reports.orderBy('updatedAt').reverse().limit(3).toArray(), []) ?? [];

  const week = summarizeRange(monday, addDays(monday, 6), times, s);
  const balance = overtimeBalance(balanceDate(today, times), times, s);
  const todays = times.filter((t) => t.date === today);
  const holiday = holidayName(today, s.state);
  const vac = vacationSummary(Number(today.slice(0, 4)), rawTimes, vacEvents, s, today);
  const pct = (n: number) => `${vac.entitlement > 0 ? Math.min(100, Math.max(0, (n / vac.entitlement) * 100)) : 0}%`;

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">{weekdayShort(today)}, {formatDateDE(today)} · KW {isoWeek(today)}{holiday ? ` · ${holiday}` : ''}</span>
          <h1>{greeting()}{s.name ? `, ${s.name.split(' ')[0]}` : ''}</h1>
          <p>{events.filter((e) => e.startDate <= today).length ? `Heute: ${events.filter((e) => e.startDate <= today).map((e) => e.title).join(', ')}` : 'Heute keine Termine eingetragen.'}</p>
        </div>
        <button className="stamp" onClick={() => navigate('zeit', 'neu')} aria-label="Arbeitszeit für heute eintragen">
          <span className="stamp-ico"><Icon name="plus" size={22} /></span>
          <span className="stamp-txt"><b>Arbeitszeit eintragen</b>
            <small>{todays.length ? todays.map((t) => `${TIME_KINDS[t.kind]} ${t.start ?? ''}–${t.end ?? ''}`).join(', ') : 'für heute'}</small></span>
        </button>
      </section>

      <div className="kpis">
        <div className="kpi"><span className="kpi-ico"><Icon name="clock" /></span><span>Diese Woche</span><b>{fmtHours(week.worked, s)}</b>
          <div className="bar"><i style={{ width: `${Math.min(100, week.target ? (week.worked / week.target) * 100 : 0)}%` }} /></div><small>von {fmtHours(week.target, s)} Soll</small></div>
        <button className="kpi link" onClick={() => navigate('zeit', 'stand')}><span className="kpi-ico"><Icon name="trend" /></span><span>Gleitzeitkonto</span><b className={balance < 0 ? 'neg' : 'pos'}>{fmtHours(balance, s, true)}</b><small>Stand · antippen zum Anpassen</small></button>
        <button className="kpi link" onClick={() => navigate('kalender', 'urlaub')} aria-label={`Urlaub: ${fmtDays(vac.remaining)} von ${fmtDays(vac.entitlement)} Tagen frei`}>
          <span className="kpi-ico"><Icon name="sun" /></span><span>Urlaub {today.slice(0, 4)}</span>
          <b className={vac.remaining < 0 ? 'neg' : ''}>{fmtDays(vac.remaining)}<small className="kpi-unit"> von {fmtDays(vac.entitlement)} frei</small></b>
          <div className="bar vacbar" title={`${fmtDays(vac.taken)} genommen · ${fmtDays(vac.planned)} verplant`}><i style={{ width: pct(vac.taken) }} /><i className="planned" style={{ width: pct(vac.planned) }} /></div>
          <small>{fmtDays(vac.planned)} verplant · {fmtDays(vac.taken)} genommen{vac.carryOver ? ` · inkl. ${fmtDays(vac.carryOver)} Übertrag` : ''}</small>
        </button>
        <div className="kpi"><span className="kpi-ico"><Icon name="calendar" /></span><span>Termine</span><b>{events.length}</b><small>in den nächsten 14 Tagen</small></div>
        <div className="kpi"><span className="kpi-ico"><Icon name="plane" /></span><span>Reisen</span><b>{trips.length}</b><small>anstehend</small></div>
      </div>
      <DocAlerts />

      <FsmActivitiesCard />
      <div className="grid2 kb-pair">
        <ConfluenceCard />
        <MuKnowsSearchCard />
        <OneDriveCard />
        <MsbSearchCard />
        <DocSearchCard />
      </div>

      <div className="home-row">
        <section className="card home-quick">
          <div className="card-head"><h2>Schnellzugriff</h2></div>
          <div className="quick">
            <button className="tile" onClick={() => navigate('berichte', 'neu')}><Icon name="report" size={22} /><b>Servicebericht</b><small>neu anlegen</small></button>
            <button className="tile" onClick={() => navigate('texte')}><Icon name="copy" size={22} /><b>FSM-Text</b><small>kopieren & einfügen</small></button>
            <button className="tile" onClick={() => navigate('reisen', 'neu')}><Icon name="plane" size={22} /><b>Reise</b><small>planen</small></button>
            <button className="tile" onClick={() => navigate('zeit', 'neu')}><Icon name="clock" size={22} /><b>Zeit</b><small>eintragen</small></button>
            {s.confluenceUrl
              ? <a className="tile" href={s.confluenceUrl} target="_blank" rel="noopener noreferrer"><Icon name="book" size={22} /><b>Confluence</b><small>Wissen öffnen ↗</small></a>
              : <button className="tile" onClick={() => navigate('einstellungen', 'confluence')}><Icon name="book" size={22} /><b>Confluence</b><small>Adresse einrichten</small></button>}
            <a className="tile" href={s.mmUrl || 'https://www.miles-and-more.com'} target="_blank" rel="noopener noreferrer"><Icon name="card" size={22} /><b>Miles &amp; More</b><small>{s.mmStatus !== 'member' ? MM_STATUS[s.mmStatus] : 'App öffnen'} ↗</small></a>
            <button className="tile" onClick={() => navigate('dokumente')}><Icon name="card" size={22} /><b>Reisedokumente</b><small>Pass & Visa</small></button>
            {s.simUrl && <a className="tile" href={s.simUrl} target="_blank" rel="noopener noreferrer" title="Nur im Firmennetz (Multivac-Laptop, Firmen-WLAN oder VPN)"><Icon name="chip" size={22} /><b>Simulation</b><small>Jenkins ↗</small></a>}
          </div>
          {trips.length > 0 && <><h3>Anstehende Reisen</h3><ul className="list">
            {trips.map((t) => <li key={t.id} onClick={() => navigate('reisen', t.id)}><span className="dot" style={{ background: EVENT_TYPES.reise.color }} /><div><b>{t.title || t.destination}</b><small>{formatDateDE(t.departure.slice(0, 10))} · {t.destination}</small></div></li>)}
          </ul></>}
          {reports.length > 0 && <><h3>Zuletzt bearbeitete Berichte</h3><ul className="list">
            {reports.map((r) => <li key={r.id} onClick={() => navigate('berichte', r.id)}><span className="dot" style={{ background: EVENT_TYPES.einsatz.color }} /><div><b>{r.topic || 'Ohne Titel'}</b><small>{r.customer} {r.site}</small></div></li>)}
          </ul></>}
        </section>
        <section className="card home-cal">
          <div className="card-head"><h2>Nächste 14 Tage</h2><button className="btn ghost small" onClick={() => navigate('kalender')}>Kalender <Icon name="arrow" size={16} /></button></div>
          {events.length === 0 ? <p className="muted">Keine Termine.</p> : (
            <ul className="list">
              {events.slice(0, 5).map((e) => (
                <li key={e.id} onClick={() => navigate('kalender', e.startDate)}>
                  <span className="dot" style={{ background: EVENT_TYPES[e.type].color }} />
                  <div><b>{e.title}</b><small>{formatDateDE(e.startDate)}{e.endDate !== e.startDate ? ` – ${formatDateDE(e.endDate)}` : ''}{e.startTime ? ` · ${e.startTime}` : ''}{e.location ? ` · ${e.location}` : ''}</small></div>
                </li>
              ))}
            </ul>
          )}
          {events.length > 5 && <button className="link small" onClick={() => navigate('kalender')}>+ {events.length - 5} weitere im Kalender</button>}
        </section>
      </div>
    </>
  );
}

/** Hinweise aus „Reisedokumente“: abgelaufen, läuft bald ab, Impfung fällig, Reise ohne gültigen Pass/Visum */
function DocAlerts() {
  const today = todayISO();
  const docs = useLiveQuery(() => db.docs.toArray(), []) ?? [];
  const trips = useLiveQuery(() => db.trips.where('departure').aboveOrEqual(today).toArray(), [today]) ?? [];
  const items: { level: 'warn' | 'info'; text: string }[] = [];
  for (const d of docs) {
    if (d.kind === 'impfpass') continue;
    const st = docState(d.expires, today);
    if (st === 'expired') items.push({ level: 'warn', text: `${d.title || DOC_KIND[d.kind]} ist abgelaufen` });
    else if (st === 'soon' && (d.kind === 'pass' || d.kind === 'ausweis')) items.push({ level: 'info', text: `${d.title || DOC_KIND[d.kind]}: ${stateText(d.expires, today)} (bis ${formatDateDE(d.expires!)})` });
  }
  for (const v of latestByDisease(docs.flatMap((d) => d.vaccinations ?? []))) {
    if (v.until && v.until < today) items.push({ level: 'info', text: `Impfung ${v.disease} auffrischen (fällig seit ${formatDateDE(v.until)})` });
  }
  const soon = addDays(today, 60);
  for (const t of trips.filter((x) => x.departure.slice(0, 10) <= soon)) {
    for (const i of tripDocIssues(t, docs).filter((x) => x.level === 'warn')) items.push({ level: 'warn', text: `${t.title || t.country}: ${i.text}` });
  }
  if (!items.length) return null;
  return (
    <button className="card doc-alerts" onClick={() => navigate('dokumente')}>
      <b><Icon name="card" size={18} /> Reisedokumente</b>
      <ul className="doc-issues">{items.slice(0, 4).map((x) => <li key={x.text} className={x.level}>{x.text}</li>)}</ul>
    </button>
  );
}
