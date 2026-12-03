/**
 * Flugtickets aus E-Mails des Reisebüros erkennen und als Reise übernehmen – reine Logik, kein Netz.
 * Erkannt werden Flugnummer, Datum, Abflug-/Ankunftszeit, Flughäfen, Buchungscode (PNR), Ticketnummer und Hotel.
 * Funktioniert mit gängigen Reiseplänen (Amadeus/Sabre-Ausdrucke, E-Tickets der Airlines, deutsch und englisch).
 */
import { addDays } from './dates';
import { AIRPORTS, airportByCity, CITY_NAMES, type Airport } from './airports';
import type { CalendarEvent, Trip } from './types';

export interface MailAttachment { name: string; type: string; text: string }
export interface MailMessage { id: string; from: string; subject: string; received: string /* ISO */; body: string; attachments: MailAttachment[] }

export interface FlightSegment { flight: string; date: string; dep?: string; arr?: string; arrDate: string; from?: Airport; to?: Airport }
export interface TicketInfo { segments: FlightSegment[]; pnr?: string; ticket?: string; hotel?: string }

/* ---------- Datum ---------- */

const MON: Record<string, number> = {
  jan: 1, januar: 1, january: 1, feb: 2, februar: 2, february: 2, mar: 3, mär: 3, mrz: 3, märz: 3, maerz: 3, march: 3, apr: 4, april: 4,
  mai: 5, may: 5, jun: 6, juni: 6, june: 6, jul: 7, juli: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9,
  okt: 10, oct: 10, oktober: 10, october: 10, nov: 11, november: 11, dez: 12, dec: 12, dezember: 12, december: 12,
};
const MON_RE = Object.keys(MON).sort((a, b) => b.length - a.length).join('|');
const p2 = (n: number) => String(n).padStart(2, '0');
function iso(y: number, m: number, d: number): string | undefined {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return undefined;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 ? `${y}-${p2(m)}-${p2(d)}` : undefined;
}
/** Jahr ergänzen (z. B. „14DEC“): nächstes Vorkommen ab dem Empfangsdatum, höchstens 2 Monate zurück */
function withYear(m: number, d: number, ref: string): string | undefined {
  const y = +ref.slice(0, 4);
  for (const yy of [y, y + 1]) { const s = iso(yy, m, d); if (s && s >= addDays(ref, -60)) return s; }
  return undefined;
}

export function findDates(text: string, ref: string): { iso: string; at: number }[] {
  const out: { iso: string; at: number }[] = [];
  const add = (at: number, s?: string) => { if (s) out.push({ iso: s, at }); };
  for (const m of text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) add(m.index!, iso(+m[1], +m[2], +m[3]));
  for (const m of text.matchAll(/\b(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})\b/g)) add(m.index!, iso(+m[3], +m[2], +m[1]));
  for (const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g)) add(m.index!, iso(+m[3], +m[2], +m[1]));
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})\\.?\\s?(${MON_RE})\\.?,?\\s?(\\d{4}|\\d{2})?(?![\\d:])`, 'gi'))) {
    const mo = MON[m[2].toLowerCase()], d = +m[1];
    add(m.index!, m[3] ? iso(+m[3], mo, d) : withYear(mo, d, ref));
  }
  for (const m of text.matchAll(new RegExp(`\\b(${MON_RE})\\.?\\s(\\d{1,2}),?\\s(\\d{4})\\b`, 'gi'))) add(m.index!, iso(+m[3], MON[m[1].toLowerCase()], +m[2]));
  return out.sort((a, b) => a.at - b.at);
}

/* ---------- Flüge ---------- */

const AIRLINES = 'LH|EW|OS|LX|SN|4U|DE|AF|KL|BA|IB|AZ|TP|SK|AY|LO|OK|TK|PC|A3|JU|OU|RO|FB|BT|UA|AA|DL|AC|WS|AM|LA|G3|AD|AV|CM|AR|CA|MU|CZ|HU|HO|CX|BR|CI|NH|JL|OZ|KE|SQ|MH|TG|GA|PR|VN|AI|6E|UK|EK|EY|QR|GF|WY|SV|RJ|LY|MS|AT|ET|KQ|SA|QF|NZ|VA|FZ|W6|FR|U2|VY|DY|D8|X3|HV|EN|WK|VL|XQ|J2|KC|HY|PS|B2|CY|KM|FI|UX|EI|LG|S7|ZH|3U|MF|FM|SC|8L|TR|5J|QZ|JQ|VS|AS|B6|F9|NK|WN|Y4|4O|AM|P5';
const FLIGHT_RE = new RegExp(`(?:\\b(?:Flug|FLUG|Flight|FLIGHT|Flugnummer|Flight\\s?No\\.?)[:\\s]+([A-Z0-9]{2})\\s?(\\d{1,4})\\b(?![.:]\\d))|\\b(${AIRLINES})\\s?(\\d{1,4})\\b(?![.:]\\d)`, 'g');
const TIME_RE = /(?<![\d.:])([01]?\d|2[0-3])[:.]([0-5]\d)(?![.:]?\d)(?:\s?(?:Uhr|h|hrs)\b)?(\s?\+1\b)?/g;

function airportsIn(win: string): Airport[] {
  const hits: { a: Airport; at: number }[] = [];
  for (const m of win.matchAll(/\(([A-Z]{3})\)|\b([A-Z]{3})\s?(?:-|–|→|->|>|nach|to)\s?([A-Z]{3})\b/g)) {
    if (m[1] && AIRPORTS[m[1]]) hits.push({ a: AIRPORTS[m[1]], at: m.index! });
    if (m[2] && AIRPORTS[m[2]] && AIRPORTS[m[3]]) { hits.push({ a: AIRPORTS[m[2]], at: m.index! }, { a: AIRPORTS[m[3]], at: m.index! + 1 }); }
  }
  if (hits.length < 2) {
    for (const m of win.matchAll(/\b([A-Z]{3})\b/g)) if (AIRPORTS[m[1]] && !hits.some((h) => h.at === m.index)) hits.push({ a: AIRPORTS[m[1]], at: m.index! });
  }
  if (hits.length < 2) {
    const up = win.toUpperCase();
    for (const c of CITY_NAMES) {
      for (const m of up.matchAll(new RegExp(`\\b${c.replace(/ /g, '\\s')}\\b`, 'g'))) {
        const a = airportByCity(c);
        if (a && !hits.some((h) => Math.abs(h.at - m.index!) < c.length)) hits.push({ a, at: m.index! });
      }
    }
  }
  hits.sort((x, y) => x.at - y.at);
  return hits.map((h) => h.a).filter((a, i, arr) => i === 0 || arr[i - 1].code !== a.code);
}

export function parseTicket(text: string, ref: string): TicketInfo {
  const t = text.replace(/\r/g, '');
  const dates = findDates(t, ref);
  const marks = [...t.matchAll(FLIGHT_RE)].map((m) => ({ at: m.index!, flight: `${m[1] ?? m[3]} ${Number(m[2] ?? m[4])}` }));
  const segments: FlightSegment[] = [];
  marks.forEach((mk, i) => {
    const end = Math.min(marks[i + 1]?.at ?? t.length, mk.at + 500);
    const win = t.slice(mk.at, end);
    const start = Math.max(marks[i - 1]?.at ?? 0, mk.at - 160);
    const near = dates.filter((d) => d.at >= start && d.at < end).sort((x, y) => Math.abs(x.at - mk.at) - Math.abs(y.at - mk.at));
    const date = near[0]?.iso;
    if (!date) return;
    const times = [...win.matchAll(TIME_RE)].map((m) => ({ hm: `${p2(+m[1])}:${m[2]}`, plus: !!m[3] }));
    const aps = airportsIn(win);
    const dep = times[0]?.hm, arr = times[1]?.hm;
    const next = times[1]?.plus || (dep && arr && arr < dep);
    if (segments.some((s) => s.flight === mk.flight && s.date === date)) return;
    segments.push({ flight: mk.flight, date, dep, arr, arrDate: next ? addDays(date, 1) : date, from: aps[0], to: aps[1] });
  });
  segments.sort((a, b) => (a.date + (a.dep ?? '')).localeCompare(b.date + (b.dep ?? '')));
  const pnr = t.match(/(?:Buchungs(?:code|nummer|referenz)|Filekey|File-Key|PNR|Booking\s(?:reference|code|ref\.?)|Reservierungs(?:code|nummer)|Record\slocator|Bestätigungsnummer|Confirmation(?:\snumber)?)\s*[:#]?\s*([A-Z0-9]{6})\b/i)?.[1]?.toUpperCase();
  const ticket = t.match(/\b(?:Ticket(?:nummer|\snumber|\sno\.?)?|E-?Ticket)\s*[:#]?\s*(\d{3})[-\s]?(\d{10})\b/i);
  const hotel = t.match(/(?:^|\n)\s*Hotel\s*[:\-]?\s+([^\n]{3,60})/i)?.[1]?.trim();
  return { segments, pnr, ticket: ticket ? `${ticket[1]}-${ticket[2]}` : undefined, hotel: hotel && !/transfer|buchung|booking/i.test(hotel) ? hotel : undefined };
}

/** E-Mail als Ticket des Reisebüros erkennen: Absender aus der Liste oder typischer Betreff */
export function isTicketMail(m: Pick<MailMessage, 'from' | 'subject'>, senders: string[]): boolean {
  const from = m.from.toLowerCase();
  const list = senders.map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (list.length) return list.some((s) => from.includes(s.replace(/^@/, '')));
  return /\b(e-?ticket|reiseplan|itinerary|flugticket|buchungsbestätigung|booking confirmation|reisebestätigung|ticketbestätigung)\b/i.test(m.subject);
}

export const mailText = (m: MailMessage) => [m.subject, m.body, ...m.attachments.map((a) => a.text)].join('\n');

/* ---------- Reise anlegen oder ergänzen ---------- */

export interface MailImportPlan { put: Trip[]; events: CalendarEvent[]; created: number; updated: number; skipped: number }

const fmtRefs = (i: TicketInfo) => [i.segments.map((s) => s.flight).filter((f, k, a) => a.indexOf(f) === k).join(' / '), i.pnr && `Buchung ${i.pnr}`, i.ticket && `Ticket ${i.ticket}`].filter(Boolean).join(' · ');

/** Zielort: dort, wo zwischen zwei Flügen am längsten Pause ist (Aufenthalt); sonst Ankunft des letzten Flugs */
export function destinationOf(segs: FlightSegment[]): Airport | undefined {
  if (segs.length === 1) return segs[0].to;
  let best = -1, at: Airport | undefined = segs[segs.length - 1].to;
  for (let i = 0; i < segs.length - 1; i++) {
    const a = `${segs[i].arrDate}T${segs[i].arr ?? '12:00'}`, b = `${segs[i + 1].date}T${segs[i + 1].dep ?? '12:00'}`;
    const gap = new Date(b).getTime() - new Date(a).getTime();
    if (gap > best) { best = gap; at = segs[i].to; }
  }
  return at;
}

const overlaps = (t: Trip, from: string, to: string) => t.departure.slice(0, 10) <= addDays(to, 1) && t.return.slice(0, 10) >= addDays(from, -1);

export function planMailImport(trips: Trip[], mails: MailMessage[], now: string, demo = false): MailImportPlan {
  const put = new Map<string, Trip>();
  const events: CalendarEvent[] = [];
  let created = 0, updated = 0, skipped = 0;
  const all = () => [...trips.filter((t) => !put.has(t.id)), ...put.values()];
  for (const m of mails) {
    const info = parseTicket(mailText(m), m.received.slice(0, 10));
    if (!info.segments.length) { skipped++; continue; }
    const first = info.segments[0], last = info.segments[info.segments.length - 1];
    const dest = destinationOf(info.segments);
    const departure = `${first.date}T${first.dep ?? '00:00'}`, ret = `${last.arrDate}T${last.arr ?? '23:59'}`;
    const refs = fmtRefs(info);
    const existing = all().find((t) => (info.pnr && (t.mail?.pnr === info.pnr || t.bookingRefs?.includes(info.pnr))))
      ?? all().find((t) => !t.mail?.pnr && overlaps(t, first.date, last.arrDate) && (!dest || !t.country || t.country === dest.country));
    let trip: Trip;
    if (existing) {
      trip = {
        ...existing, departure, return: ret, transport: 'flug',
        destination: existing.destination || dest?.city || '', country: existing.country || dest?.country || '',
        hotel: existing.hotel || info.hotel, bookingRefs: refs,
        mail: { pnr: info.pnr ?? existing.mail?.pnr, msgIds: [...new Set([...(existing.mail?.msgIds ?? []), m.id])], subject: m.subject, importedAt: now },
      };
      updated++;
    } else {
      const id = `${demo ? 'demo-mail-' : 'mail-'}${(info.pnr ?? m.id).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)}`;
      trip = {
        id, title: `Reise ${dest?.city ?? ''}`.trim() + (demo ? ' (Demo)' : ''), customer: '', destination: dest?.city ?? '', country: dest?.country ?? '',
        departure, return: ret, transport: 'flug', hotel: info.hotel, bookingRefs: refs,
        km: 0, breakfasts: 0, lunches: 0, dinners: 0, expenses: [],
        notes: `Aus E-Mail übernommen: „${m.subject}“ (${m.received.slice(0, 10).split('-').reverse().join('.')}). Kunde und Hotel bitte prüfen.`,
        mail: { pnr: info.pnr, msgIds: [m.id], subject: m.subject, importedAt: now },
      };
      created++;
    }
    put.set(trip.id, trip);
    const flights = info.segments.map((s) => `${s.flight} ${s.date.split('-').reverse().join('.')} ${s.from?.code ?? ''}${s.dep ? ' ' + s.dep : ''} → ${s.to?.code ?? ''}${s.arr ? ' ' + s.arr : ''}`.replace(/\s+/g, ' ').trim());
    const ev: CalendarEvent = {
      id: 'trip-' + trip.id, tripId: trip.id, type: 'reise', title: trip.title || `Reise ${trip.destination}`,
      startDate: departure.slice(0, 10), endDate: ret.slice(0, 10), location: trip.destination, customer: trip.customer || undefined,
      notes: [...flights, trip.hotel && `Hotel: ${trip.hotel}`, info.pnr && `Buchung: ${info.pnr}`, 'Aus E-Mail vom Reisebüro'].filter(Boolean).join('\n'),
    };
    const i = events.findIndex((e) => e.id === ev.id);
    if (i >= 0) events[i] = ev; else events.push(ev);
  }
  return { put: [...put.values()], events, created, updated, skipped };
}

/* ---------- Demo: zwei Mails eines Reisebüros ---------- */

export const DEMO_SENDER = 'tickets@reisebuero-demo.de';
const de = (s: string) => s.split('-').reverse().join('.');
const gds = (s: string) => `${s.slice(8)}${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+s.slice(5, 7) - 1]}`;

export function demoMails(today: string): MailMessage[] {
  const a = addDays(today, 18), b = addDays(today, 23), c = addDays(today, 34), d = addDays(today, 39);
  return [{
    id: 'demo-msg-1', from: `Reisebüro Demo <${DEMO_SENDER}>`, subject: 'Ihr Reiseplan Istanbul – Buchungscode X7KQ2M', received: `${today}T08:12:00Z`,
    body: `Sehr geehrte Damen und Herren,\nanbei Ihr Reiseplan.\n\nBuchungscode: X7KQ2M\n\n${de(a)}  FLUG TK 1590  Turkish Airlines\nAbflug: Frankfurt (FRA) 11:40 Uhr\nAnkunft: Istanbul (IST) 15:55 Uhr\n\nHotel: Radisson Blu Hotel Istanbul Asia\n\n${de(b)}  FLUG TK 1591  Turkish Airlines\nAbflug: Istanbul (IST) 17:30 Uhr\nAnkunft: Frankfurt (FRA) 19:50 Uhr\n\nTicketnummer: 235-2412345678\nGute Reise wünscht Ihr Reisebüro`,
    attachments: [],
  }, {
    id: 'demo-msg-2', from: `Reisebüro Demo <${DEMO_SENDER}>`, subject: 'E-Ticket Confirmation – Chicago', received: `${today}T09:30:00Z`,
    body: 'Please find your e-ticket attached.',
    attachments: [{ name: 'E-Ticket.pdf', type: 'application/pdf', text: `ELECTRONIC TICKET ITINERARY RECEIPT\nBOOKING REF: R4TN8B\nTICKET NUMBER: 220 2412349876\n\nLH 430  ${gds(c)}  MUC 10:25  ORD 13:05\nUA 960  ${gds(d)}  ORD 17:45  MUC 09:15 +1\n\nHOTEL: Hyatt Regency Schaumburg` }],
  }];
}
