import { describe, expect, it } from 'vitest';
import { machineQuery, normalizeBase, queryUrl, safeUrl, searchUrl, validTemplate } from './confluence';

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
});
