import { describe, expect, it } from 'vitest';
import { pdmLink, splitNumbers } from './pdm';

const B = 'https://pdm-portal/DocumentDownloadPortal';
describe('Dokumenten-Download-Portal: Links', () => {
  it('Einzeldownload per Artikelnummer (mit/ohne Version)', () => {
    expect(pdmLink(B, 'artikel', ' 1234567 ')).toBe(`${B}?ItemNumber=1234567&ItemVersion=`);
    expect(pdmLink(B + '/', 'artikel', '1234567', { version: 'B' })).toBe(`${B}?ItemNumber=1234567&ItemVersion=B`);
  });
  it('Suche nach Projekt-, Maschinennummer, Kunden- und Fertigungsauftrag', () => {
    expect(pdmLink(B, 'maschine', '150374')).toBe(`${B}/Home/NewSearch?ProjectNumber=&MachineNumber=150374&OrderNumber=&ProductionOrderNumber=`);
    expect(pdmLink(B, 'projekt', 'P-2026/17')).toBe(`${B}/Home/NewSearch?ProjectNumber=P-2026%2F17&MachineNumber=&OrderNumber=&ProductionOrderNumber=`);
    expect(pdmLink(B, 'kundenauftrag', '4711')).toContain('OrderNumber=4711&ProductionOrderNumber=');
    expect(pdmLink(B, 'fertigungsauftrag', '99', { archived: true })).toBe(`${B}/Home/NewSearch?ProjectNumber=&MachineNumber=&OrderNumber=&ProductionOrderNumber=99&agreecheckbox=on`);
  });
  it('mehrere Artikelnummern → ZIP-Mehrfachdownload mit Formaten', () => {
    expect(splitNumbers('111; 222 333,444')).toEqual(['111', '222', '333', '444']);
    expect(pdmLink(B, 'artikel', '111 222', { formats: ['PDF', 'STEP'] })).toBe(`${B}/Home/MassDownload?MassDownloadItemNumbers=111%3B222&DownloadFormat=PDF&DownloadFormat=STEP`);
    expect(pdmLink(B, 'artikel', '111;222')).toContain('DownloadFormat=PDF');
  });
  it('leere Eingabe → kein Link', () => expect(pdmLink(B, 'maschine', '  ')).toBeNull());
});
