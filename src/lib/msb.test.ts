import { describe, expect, it } from 'vitest';
import { msbLink } from './msb';

const B = 'https://machinesoftwareboard.prod.dig.mucloud.digital';
describe('Machine Software Board', () => {
  it('Maschinennummer → Maschinen-Seite', () => {
    expect(msbLink(B, '272481')).toBe(`${B}/machine/272481`);
    expect(msbLink(B + '/', ' 272 481 ')).toBe(`${B}/machine/272481`);
  });
  it('Freitext oder unsichere Adresse → kein direkter Link', () => {
    expect(msbLink(B, 'R 245 Siegelstation')).toBeNull();
    expect(msbLink('http://board', '272481')).toBeNull();
  });
});
