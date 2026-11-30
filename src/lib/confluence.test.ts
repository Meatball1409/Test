import { describe, expect, it } from 'vitest';
import { isInternalHost, machineQuery, normalizeBase, queryUrl, safeUrl, searchUrl, toUrl, validTemplate } from './confluence';

describe('Confluence-Verlinkung', () => {
  it('Adresse vereinheitlichen (Cloud mit /wiki, nur https)', () => {
    expect(normalizeBase('firma.atlassian.net')).toBe('https://firma.atlassian.net/wiki');
    expect(normalizeBase('https://firma.atlassian.net/wiki/')).toBe('https://firma.atlassian.net/wiki');
    expect(normalizeBase('https://wiki.firma.de/confluence/')).toBe('https://wiki.firma.de/confluence');
    expect(normalizeBase('http://wiki.firma.de')).toBeNull();
    expect(safeUrl('javascript:alert(1)')).toBeNull();
  });
  it('Suche für Cloud und Data Center', () => {
    expect(searchUrl('https://firma.atlassian.net/wiki', 'R 245 Siegel')).toBe('https://firma.atlassian.net/wiki/search?text=R%20245%20Siegel');
    expect(searchUrl('https://wiki.firma.de/confluence', 'R 245')).toBe('https://wiki.firma.de/confluence/dosearchsite.action?queryString=R%20245');
  });
  it('Maschinentyp aus der Bezeichnung', () => {
    expect(machineQuery('Thermoforming packaging machine R 245', '150300')).toBe('R 245');
    expect(machineQuery('Traysealer T800')).toBe('T 800');
    expect(machineQuery('', '150300')).toBe('150300');
  });
  it('MuKnows-Frage-Link mit {q}', () => {
    expect(queryUrl('https://muknows.example/chat?q={q}', 'Dokumente R 245')).toBe('https://muknows.example/chat?q=Dokumente%20R%20245');
    expect(queryUrl('https://muknows.example/chat', 'x')).toBeNull();
    expect(validTemplate('http://muknows.example/?q={q}')).toBe(false);
    expect(validTemplate('https://muknows.example/?q={q}')).toBe(true);
  });
  it('http nur für Rechner im Firmennetz und nur wenn erlaubt', () => {
    expect(isInternalHost('muwo-st3')).toBe(true);
    expect(isInternalHost('192.168.1.20')).toBe(true);
    expect(isInternalHost('example.com')).toBe(false);
    expect(safeUrl('http://muwo-st3:5000/search')).toBeNull();
    expect(safeUrl('http://muwo-st3:5000/search', true)).toBe('http://muwo-st3:5000/search');
    expect(safeUrl('http://example.com/search', true)).toBeNull();
    expect(toUrl('muwo-st3:5000/search', true)).toBe('https://muwo-st3:5000/search');
    expect(queryUrl('http://muwo-st3:5000/search?q={q}', '150374', true)).toBe('http://muwo-st3:5000/search?q=150374');
    expect(validTemplate('http://muwo-st3:5000/search?q={q}', true)).toBe(true);
    expect(validTemplate('http://muwo-st3:5000/search?q={q}')).toBe(false);
  });
});
