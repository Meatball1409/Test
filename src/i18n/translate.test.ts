import { describe, expect, it } from 'vitest';
import DICT from './en';
import { tr } from './translate';

describe('App-Sprache Englisch', () => {
  it('übersetzt feste Texte und lässt Leerraum stehen', () => {
    expect(tr('Einstellungen')).toBe('Settings');
    expect(tr('  Speichern ')).toBe('  Save ');
    expect(tr('Zeitausgleich / Gleittag')).toBe('Time off in lieu / flexi day');
  });
  it('übersetzt Muster mit Zahlen und Namen', () => {
    expect(tr('3 Termine importiert')).toBe('3 appointments imported');
    expect(tr('Urlaub: 12 von 30 Tagen frei')).toBe('Vacation: 12 of 30 days left');
    expect(tr('„Wartung“ entfernt')).toBe('“Wartung” removed');
  });
  it('übersetzt bekannte Teile in Mustern mit', () => {
    expect(tr('Reisezeit · Flug')).toBe('Travel time · Flight');
  });
  it('vertauscht Platzhalter, wenn das Englische es verlangt', () => {
    expect(tr(', fehlt sie, werden ab 6 h automatisch 30 min abgezogen')).toBe('; if missing, 30 min are deducted automatically from 6 h');
  });
  it('lässt Unbekanntes, Zahlen und eigene Inhalte unverändert', () => {
    expect(tr('Musterfood GmbH')).toBe('Musterfood GmbH');
    expect(tr('7,50')).toBe('7,50');
    expect(tr('')).toBe('');
  });
  it('Wörterbuch ist sauber: ein Pfeil pro Zeile, gleiche Zahl Platzhalter', () => {
    for (const line of DICT.split('\n').filter((l) => l.includes(' ⇒ '))) {
      const [de, en] = line.split(' ⇒ ');
      expect(en, line).toBeTruthy();
      expect((en.match(/\{\d?\}/g) ?? []).length, line).toBe((de.match(/\{\}/g) ?? []).length);
    }
  });
});
