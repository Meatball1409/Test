import { describe, expect, it } from 'vitest';
import { exportLinkPack, hasCompanyLinks, parseLinkPack } from './linkPack';
import { DEFAULT_SETTINGS } from './types';

describe('Link-Paket', () => {
  it('Standard enthält keine internen Adressen', () => {
    expect(hasCompanyLinks(DEFAULT_SETTINGS)).toBe(false);
    const all = JSON.stringify(Object.values(DEFAULT_SETTINGS));
    for (const host of ['atlassian', 'sharepoint', 'muknows.', 'mucloud', 'pdmweb', 'muwo']) expect(all).not.toContain(host);
  });

  it('Export und Import ergeben dieselben Werte', () => {
    const s = { ...DEFAULT_SETTINGS, confluenceUrl: 'https://firma.example/wiki', pdmUrl: 'https://portal/x', statusEmail: 'a.b@firma.example' };
    expect(parseLinkPack(exportLinkPack(s))).toEqual({
      confluenceUrl: 'https://firma.example/wiki', pdmUrl: 'https://portal/x', statusEmail: 'a.b@firma.example',
      copilotUrl: DEFAULT_SETTINGS.copilotUrl,
    });
  });

  it('lehnt fremde oder unsichere Dateien ab', () => {
    expect(() => parseLinkPack('kein json')).toThrow();
    expect(() => parseLinkPack(JSON.stringify({ links: {} }))).toThrow();
    expect(() => parseLinkPack(JSON.stringify({ format: 'techdesk-links', links: { muknowsUrl: 'javascript:alert(1)' } }))).toThrow();
    expect(() => parseLinkPack(JSON.stringify({ format: 'techdesk-links', links: {} }))).toThrow();
  });

  it('ignoriert unbekannte Felder', () => {
    const p = parseLinkPack(JSON.stringify({ format: 'techdesk-links', links: { muknowsUrl: 'https://k.example', adminMode: true } }));
    expect(p).toEqual({ muknowsUrl: 'https://k.example' });
  });
});
