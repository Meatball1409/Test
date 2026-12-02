import { describe, expect, it } from 'vitest';
import { buildStatus, decodeStatuses, encodeStatus, mergeStatuses, statusMail } from './teamStatus';
import type { TravelDoc } from './types';

const doc = (p: Partial<TravelDoc>): TravelDoc => ({ id: 'x', kind: 'pass', title: '', pages: ['data:image/jpeg;base64,AAA'], createdAt: '', updatedAt: '', ...p });
const docs = [doc({ kind: 'visum', country: 'Indien', expires: '2027-06-01', number: 'V1' }), doc({ kind: 'pass', country: 'Deutschland', expires: '2031-03-01', number: 'C01X00T47' }), doc({ kind: 'impfpass', vaccinations: [{ id: '1', disease: 'Tetanus', date: '2020-01-01' }] })];
const mm = { mmStatus: 'senator' as const, mmValidUntil: '2028-02', mmNumber: '992200012345678' };
const labels = { kind: { pass: 'Reisepass', ausweis: 'Personalausweis', visum: 'Visum', impfpass: 'Impfpass', sonstig: 'Sonstiges' }, mm: { member: 'Member', ft: 'Frequent Traveller', senator: 'Senator', hon: 'HON Circle' } };

describe('Team-Status', () => {
  it('nur Ausweise und Visa, ohne Fotos, Impfungen und – wenn nicht gewählt – ohne Nummern', () => {
    const st = buildStatus('Max Muster', docs, mm, { numbers: false, mm: true });
    expect(st.docs.map((d) => d.kind)).toEqual(['pass', 'visum']);
    expect(JSON.stringify(st)).not.toMatch(/C01X00T47|992200|base64|Tetanus/);
    expect(st.mm).toEqual({ status: 'senator', validUntil: '2028-02', number: undefined });
  });
  it('Nummern nur auf Wunsch', () => {
    expect(buildStatus('Max', docs, mm, { numbers: true, mm: true }).docs[0].number).toBe('C01X00T47');
  });
  it('Rundweg über E-Mail-Text, auch mit Zeilenumbrüchen und Umlauten', () => {
    const st = buildStatus('Jürgen Größer', docs, mm, { numbers: false, mm: false });
    const { body } = statusMail(st, labels);
    const wrapped = 'Weitergeleitet:\n> ' + body.split('\n').join('\n> ');
    const back = decodeStatuses(wrapped);
    expect(back).toHaveLength(1);
    expect(back[0].name).toBe('Jürgen Größer');
    expect(back[0].docs[1].country).toBe('Indien');
  });
  it('neuester Stand gewinnt', () => {
    const a = { ...buildStatus('Max', docs, mm, { numbers: false, mm: false }), sentAt: '2026-01-01T00:00:00Z' };
    const b = { ...a, sentAt: '2026-06-01T00:00:00Z', docs: [] };
    expect(mergeStatuses([b], [a])[0].sentAt).toBe(b.sentAt);
    expect(decodeStatuses(encodeStatus(a) + '\n' + encodeStatus({ ...a, name: 'Eva' }))).toHaveLength(2);
  });
});
