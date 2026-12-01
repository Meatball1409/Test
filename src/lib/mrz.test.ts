import { describe, expect, it } from 'vitest';
import { checkDigit, expiryFromText, findDates, parseMrz } from './mrz';
import { countryInText } from './countries3';

const now = new Date('2026-12-01T12:00:00');

describe('MRZ', () => {
  it('Prüfziffer nach ICAO', () => {
    expect(checkDigit('L898902C3')).toBe(6);
    expect(checkDigit('740812')).toBe(2);
    expect(checkDigit('120415')).toBe(9);
  });

  it('Reisepass (TD3, ICAO-Muster)', () => {
    const r = parseMrz('P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nL898902C36UTO7408122F1204159ZE184226B<<<<<10', now)!;
    expect(r).toMatchObject({ kind: 'pass', number: 'L898902C3', birth: '1974-08-12', sex: 'F', expires: '2012-04-15', surname: 'ERIKSSON', given: 'ANNA MARIA', checked: true });
  });

  it('deutscher Reisepass mit typischen Texterkennungsfehlern', () => {
    // Muster „Erika Mustermann“; O statt 0 im Datum, « statt <, Leerzeichen
    const ocr = 'REISEPASS\nP<D<<MUSTERMANN<<ERIKA<<<<<<<<<<<<<<<<<<<<<<\nC01X00T478D<<64O8125F2702283 <<<<<<<<<<<<<<«4';
    const r = parseMrz(ocr, now)!;
    expect(r).toMatchObject({ kind: 'pass', issuerName: 'Deutschland', number: 'C01X00T47', birth: '1964-08-12', expires: '2027-02-28', surname: 'MUSTERMANN', given: 'ERIKA', checked: true });
  });

  it('Füllzeichen als Buchstaben gelesen (echte Texterkennung)', () => {
    const r = parseMrz('P<D<<MUSTERMANN<S<ERIKA<<<LSLLLKLLLLLLLKLLKLLLLS\nCO1X00T478D<<6408125F2702283<<<<<<<L<<<<<<<<4', now)!;
    expect(r).toMatchObject({ surname: 'MUSTERMANN', given: 'ERIKA', number: 'C01X00T47', checked: true });
  });

  it('Personalausweis (TD1)', () => {
    const r = parseMrz('I<UTOD231458907<<<<<<<<<<<<<<<\n7408122F1204159UTO<<<<<<<<<<<6\nERIKSSON<<ANNA<MARIA<<<<<<<<<<', now)!;
    expect(r).toMatchObject({ kind: 'ausweis', number: 'D23145890', expires: '2012-04-15', surname: 'ERIKSSON', checked: true });
  });

  it('Visum (MRV-A): Zielland aus dem ausstellenden Staat', () => {
    const r = parseMrz('V<INDMUSTERMANN<<MAX<<<<<<<<<<<<<<<<<<<<<<<<\nAB12345674D<<8001014M2712316<<<<<<<<<<<<<<<<', now)!;
    expect(r.kind).toBe('visum');
    expect(r.issuerName).toBe('Indien');
    expect(r.expires).toBe('2027-12-31');
  });

  it('ohne MRZ: null', () => {
    expect(parseMrz('Impfpass\nTetanus 12.03.2020', now)).toBeNull();
  });
});

describe('Freitext', () => {
  it('Datumsformate', () => {
    expect(findDates('12.03.2027 und 2027-04-01 und 5 MAR 2028 und March 7, 2029').map((d) => d.iso)).toEqual(['2027-03-12', '2027-04-01', '2028-03-05', '2029-03-07']);
  });
  it('Ablauf nach Stichwort', () => {
    expect(expiryFromText('Date of issue: 01/02/2026\nValid until: 01/02/2028\nPassport expiry 2031-05-05')).toBe('2028-02-01');
  });
  it('Land im E-Visum', () => {
    expect(countryInText('ESTA Application Approved')).toBe('USA');
    expect(countryInText('Government of India – e-Visa')).toBe('Indien');
  });
});
