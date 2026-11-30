import { describe, expect, it } from 'vitest';
import { detectDates, parseNumber, parseReceipt } from './receiptParse';

describe('Beleg aufschlüsseln', () => {
  it('Zahlenformate weltweit', () => {
    expect(parseNumber('1.234,56')).toBe(1234.56);
    expect(parseNumber('1,234.56')).toBe(1234.56);
    expect(parseNumber("1'234.50")).toBe(1234.5);
    expect(parseNumber('34,50')).toBe(34.5);
    expect(parseNumber('1.234')).toBe(1234);
    expect(parseNumber('12.5')).toBe(12.5);
  });

  it('Datumsformate (europäisch, ISO, US, ausgeschrieben)', () => {
    expect(detectDates('Datum: 03.12.2026')).toEqual(['2026-12-03']);
    expect(detectDates('Date 2026-12-03')).toEqual(['2026-12-03']);
    expect(detectDates('12/03/2026', true)).toEqual(['2026-12-03']);
    expect(detectDates('03/12/2026')).toEqual(['2026-12-03']);
    expect(detectDates('le 3 décembre 2026')).toEqual(['2026-12-03']);
    expect(detectDates('Dec 3, 2026')).toEqual(['2026-12-03']);
    expect(detectDates('03.12.26')).toEqual(['2026-12-03']);
  });

  it('deutsche Hotelrechnung', () => {
    const r = parseReceipt(`Hotel Am Hafen GmbH
Hafenweg 3, 27572 Bremerhaven
Rechnung Nr. 448812
Datum: 05.11.2026
Übernachtung EZ 03.11.–05.11.2026   2 x 89,00   178,00 €
Frühstück                           2 x 14,50    29,00 €
Zwischensumme                                   207,00 €
MwSt 7 % (Übernachtung)                          11,64 €
Gesamtbetrag                                    207,00 €
Bezahlt mit Firmenkreditkarte`, { from: '2026-11-03', to: '2026-11-06' });
    expect(r).toEqual({ date: '2026-11-05', amount: 207, currency: 'EUR', category: 'Hotel', vendor: 'Hotel Am Hafen GmbH' });
  });

  it('französische Taxiquittung', () => {
    const r = parseReceipt(`TAXI LYON
Reçu n° 4471
le 1 décembre 2026 à 21:14
Aéroport LYS -> Confluence
Montant TTC : 38,50 €
TVA 10 % incluse
Merci !`);
    expect(r).toMatchObject({ date: '2026-12-01', amount: 38.5, currency: 'EUR', category: 'Taxi / ÖPNV', vendor: 'TAXI LYON' });
  });

  it('US-Restaurant mit Trinkgeld', () => {
    const r = parseReceipt(`THE CAPITAL GRILLE
Atlanta, GA 30326
12/09/2026 7:42 PM
2 Ribeye           $96.00
Beverages          $18.50
Subtotal          $114.50
Tax                 $9.16
Tip                $20.00
TOTAL             $143.66
VISA ****1234`);
    expect(r).toMatchObject({ date: '2026-12-09', amount: 143.66, currency: 'USD', category: 'Bewirtung', vendor: 'THE CAPITAL GRILLE' });
  });

  it('spanische Tankquittung und Schweizer Parkticket', () => {
    expect(parseReceipt(`REPSOL
E.S. Madrid Norte
Fecha: 04/12/2026
Diesel e+  42,10 L x 1,529
IMPORTE TOTAL: 64,37 EUR
IVA 21% incluido`)).toMatchObject({ date: '2026-12-04', amount: 64.37, currency: 'EUR', category: 'Tanken', vendor: 'REPSOL' });
    expect(parseReceipt(`Parkhaus Bahnhof Zürich
Einfahrt 08.12.2026 07:55
Ausfahrt 08.12.2026 18:10
Parkgebühr  CHF 42.00
Total CHF 42.00`)).toMatchObject({ date: '2026-12-08', amount: 42, currency: 'CHF', category: 'Parken' });
  });

  it('Bahnticket und Flug-E-Ticket aus E-Mail', () => {
    expect(parseReceipt(`Deutsche Bahn
Ihre Fahrkarte / Online-Ticket
Fahrt am 02.12.2026  München Hbf -> Stuttgart Hbf  ICE 692
Summe 64,90 €`)).toMatchObject({ amount: 64.9, category: 'Bahn', date: '2026-12-02' });
    expect(parseReceipt(`Lufthansa
Your e-ticket receipt
Booking code (PNR): 7K2XQ9
Flight LH 1076 Frankfurt - Lyon  01 Dec 2026
Grand total EUR 412.37`)).toMatchObject({ amount: 412.37, currency: 'EUR', category: 'Flug', date: '2026-12-01' });
  });

  it('Betrag in der Zeile nach „Summe“ und ohne Schlüsselwort', () => {
    expect(parseReceipt('Kiosk am Platz\nSumme\n12,80\nDanke').amount).toBe(12.8);
    expect(parseReceipt('Kleinteile\n3 Stück 4,20 €\n1 Stück 9,90 €').amount).toBe(9.9);
  });
});
