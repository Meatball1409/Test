import { describe, expect, it } from 'vitest';
import { demoMails, findDates, isTicketMail, parseTicket, planMailImport, mailText, type MailMessage } from './mailTickets';
import type { Trip } from './types';

const today = '2026-12-03';
const mail = (body: string, extra: Partial<MailMessage> = {}): MailMessage => ({ id: 'm1', from: 'Reisebüro <tickets@reise.de>', subject: 'Reiseplan', received: `${today}T08:00:00Z`, body, attachments: [], ...extra });

describe('Ticketerkennung', () => {
  it('erkennt deutschen Reiseplan mit Flughäfen in Klammern', () => {
    const [m] = demoMails(today);
    const i = parseTicket(mailText(m), today);
    expect(i.pnr).toBe('X7KQ2M');
    expect(i.ticket).toBe('235-2412345678');
    expect(i.hotel).toBe('Radisson Blu Hotel Istanbul Asia');
    expect(i.segments.map((s) => [s.flight, s.date, s.dep, s.arr, s.from?.code, s.to?.code])).toEqual([
      ['TK 1590', '2026-12-21', '11:40', '15:55', 'FRA', 'IST'],
      ['TK 1591', '2026-12-26', '17:30', '19:50', 'IST', 'FRA'],
    ]);
  });
  it('erkennt GDS-Zeilen mit „14DEC“ und +1', () => {
    const m = demoMails(today)[1];
    const i = parseTicket(mailText(m), today);
    expect(i.pnr).toBe('R4TN8B');
    expect(i.ticket).toBe('220-2412349876');
    expect(i.segments.map((s) => [s.flight, s.date, s.from?.code, s.to?.code, s.arrDate])).toEqual([
      ['LH 430', '2027-01-06', 'MUC', 'ORD', '2027-01-06'],
      ['UA 960', '2027-01-11', 'ORD', 'MUC', '2027-01-12'],
    ]);
  });
  it('englisches E-Ticket mit Städten und Datum „Mar 4, 2027“', () => {
    const i = parseTicket('Booking reference: QW12ER\nFlight LH 1076  Mar 4, 2027  Munich 07:05 - Lyon 08:30', today);
    expect(i.segments[0]).toMatchObject({ flight: 'LH 1076', date: '2027-03-04', dep: '07:05', arr: '08:30' });
    expect(i.segments[0].to?.country).toBe('Frankreich');
  });
  it('verwechselt Wochentage, Datum und Uhrzeit nicht mit Flügen', () => {
    const i = parseTicket('Termin FR 14.12.2026 um 10:00 Uhr, Treffpunkt SA 01.12.2026', today);
    expect(i.segments).toEqual([]);
    expect(findDates('01.12.2026', today)[0].iso).toBe('2026-12-01');
  });
  it('Absenderfilter und Betreff', () => {
    expect(isTicketMail({ from: 'x@reise.de', subject: 'Hallo' }, ['@reise.de'])).toBe(true);
    expect(isTicketMail({ from: 'x@other.de', subject: 'Reiseplan' }, ['@reise.de'])).toBe(false);
    expect(isTicketMail({ from: 'x@other.de', subject: 'Ihr E-Ticket' }, [])).toBe(true);
  });
});

describe('Reise anlegen oder ergänzen', () => {
  it('legt aus den Demo-Mails zwei Reisen an', () => {
    const p = planMailImport([], demoMails(today), 'now', true);
    expect(p.created).toBe(2);
    const ist = p.put.find((t) => t.destination === 'Istanbul')!;
    expect(ist).toMatchObject({ id: 'demo-mail-x7kq2m', country: 'Türkei', departure: '2026-12-21T11:40', return: '2026-12-26T19:50', transport: 'flug', hotel: 'Radisson Blu Hotel Istanbul Asia' });
    expect(ist.bookingRefs).toBe('TK 1590 / TK 1591 · Buchung X7KQ2M · Ticket 235-2412345678');
    const chi = p.put.find((t) => t.destination === 'Chicago')!;
    expect(chi.country).toBe('USA');
    expect(chi.return).toBe('2027-01-12T09:15');
    expect(p.events).toHaveLength(2);
  });
  it('ergänzt eine vorhandene Reise im gleichen Zeitraum, statt eine neue anzulegen', () => {
    const own: Trip = { id: 'own', title: 'Service Istanbul', customer: 'Kunde AG', destination: 'Istanbul', country: 'Türkei', departure: '2026-12-21T06:00', return: '2026-12-26T22:00', transport: 'auto', km: 0, breakfasts: 0, lunches: 0, dinners: 0, expenses: [] };
    const p = planMailImport([own], [demoMails(today)[0]], 'now');
    expect(p).toMatchObject({ created: 0, updated: 1 });
    expect(p.put[0]).toMatchObject({ id: 'own', customer: 'Kunde AG', transport: 'flug', departure: '2026-12-21T11:40', mail: { pnr: 'X7KQ2M', msgIds: ['demo-msg-1'] } });
    // zweite Mail mit gleichem Buchungscode (Umbuchung) aktualisiert dieselbe Reise
    const again = planMailImport(p.put, [{ ...demoMails(today)[0], id: 'm2', body: demoMails(today)[0].body.replace('11:40', '12:10') }], 'now');
    expect(again.put[0]).toMatchObject({ id: 'own', departure: '2026-12-21T12:10' });
    expect(again.put[0].mail?.msgIds).toEqual(['demo-msg-1', 'm2']);
  });
  it('Mails ohne Flug werden übersprungen', () => {
    expect(planMailImport([], [mail('Vielen Dank für Ihre Anfrage.')], 'now')).toMatchObject({ created: 0, skipped: 1 });
  });
});
