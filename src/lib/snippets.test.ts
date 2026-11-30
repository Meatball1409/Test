import { describe, expect, it } from 'vitest';
import { BEST_PRACTICE_IDS, DEFAULT_SNIPPETS } from './snippets';
import { fillTemplate, placeholders } from './templates';

describe('FSM-Textbausteine', () => {
  it('eindeutige IDs, Best-Practice-Ergänzung vollständig', () => {
    const ids = DEFAULT_SNIPPETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(BEST_PRACTICE_IDS.length).toBe(31);
  });
  it('jeder Baustein hat saubere Platzhalter und lässt sich vollständig füllen', () => {
    for (const s of DEFAULT_SNIPPETS) {
      expect((s.body.match(/\{\{/g) ?? []).length, s.id).toBe((s.body.match(/\}\}/g) ?? []).length);
      const ph = placeholders(s.body);
      const filled = fillTemplate(s.body, Object.fromEntries(ph.map((p) => [p.name, 'X'])));
      expect(filled, s.id).not.toMatch(/\{\{|\}\}|\[___\]/);
    }
  });
  it('fehlende Werte werden als [___] markiert, Standardwerte genutzt', () => {
    const s = DEFAULT_SNIPPETS.find((x) => x.id === 'bp-loto')!;
    expect(fillTemplate(s.body, {})).toContain('work permit not required');
    expect(fillTemplate(DEFAULT_SNIPPETS.find((x) => x.id === 'bp-sealing')!.body, {})).toContain('sealing temperature [___] °C');
  });
});
