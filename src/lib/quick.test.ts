import { describe, expect, it } from 'vitest';
import { defaultQuick, moveTile, quickTiles, tileUrl } from './quick';

describe('Schnellzugriff', () => {
  it('Standard, wenn nichts gespeichert', () => {
    expect(quickTiles(undefined).map((t) => t.id)).toEqual(defaultQuick().map((t) => t.id));
    expect(quickTiles([])).toEqual([]);
  });
  it('unbekannte oder kaputte Einträge fallen weg', () => {
    expect(quickTiles([{ id: 'x', kind: 'builtin', key: 'gibtsnicht' as never }, { id: 'y', kind: 'link', title: '', url: 'https://a.de', icon: 'link' }])).toEqual([]);
  });
  it('Adressen: https, interne Rechner per http, sonst nein', () => {
    expect(tileUrl('intranet.multivac.com/wiki')).toBe('https://intranet.multivac.com/wiki');
    expect(tileUrl('http://muwo-syn-buildm:8080/x')).toBe('http://muwo-syn-buildm:8080/x');
    expect(tileUrl('muwo-st3:5000/search')).toBe('http://muwo-st3:5000/search');
    expect(tileUrl('http://example.com')).toBeNull();
    expect(tileUrl('javascript:alert(1)')).toBeNull();
    expect(tileUrl('')).toBeNull();
  });
  it('verschieben', () => {
    const l = defaultQuick();
    expect(moveTile(l, 0, 1)[1].id).toBe(l[0].id);
    expect(moveTile(l, 0, -1)).toBe(l);
  });
});
