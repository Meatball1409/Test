import { describe, expect, it } from 'vitest';
import { emptyReport, fsmText } from './report';
import { applyAnswer, copilotPrompt, editTranslation, outputReport, parseCopilotAnswer, translationState } from './reportTranslate';
import type { ServiceReport } from './types';

const base = (): ServiceReport => ({
  ...emptyReport('r1', 'Max'), lang: 'en', writeLang: 'de', customer: 'Musterfood', initialSituation: 'Maschine stand still.',
  findings: [{ title: 'Siegelstation', text: 'Heizung getauscht.' }], recommendations: [], openItems: [],
  problems: [{ problem: 'Undichte Siegelnaht', cause: 'Heizung defekt', solution: 'Heizung ersetzt', measures: '' }],
});

describe('Bericht DE → EN über Copilot', () => {
  it('Auftrag enthält nur fehlende Abschnitte mit Markierungen', () => {
    const { prompt, paths } = copilotPrompt(base());
    expect(paths).toEqual(['initialSituation', 'findings.0.title', 'findings.0.text', 'problems.0.problem', 'problems.0.cause', 'problems.0.solution']);
    expect(prompt).toContain('[[1]]\nMaschine stand still.');
    expect(prompt).toContain('[[6]]\nHeizung ersetzt');
  });
  it('liest die Antwort ein (auch mit Markdown-Fett und Escapes) und gibt Englisch aus', () => {
    const r = base();
    const { paths } = copilotPrompt(r);
    const answer = 'Gerne!\n[[1]]\nThe machine was at a standstill.\n**[[2]]** Sealing station\n\\[\\[3\\]\\]\nHeater replaced.\n[[4]] Leaking seal seam\n[[5]] Heater faulty\n[[6]] Heater replaced';
    const { texts, found } = parseCopilotAnswer(answer, paths.length);
    expect(found).toBe(6);
    const t = applyAnswer(r, paths, texts);
    expect(translationState(t).missing).toEqual([]);
    const out = outputReport(t);
    expect(out.initialSituation).toBe('The machine was at a standstill.');
    expect(out.findings[0]).toMatchObject({ title: 'Sealing station', text: 'Heater replaced.' });
    expect(fsmText(out)).toContain('Leaking seal seam');
    expect(fsmText(out)).not.toContain('Heizung');
  });
  it('geänderter deutscher Text gilt als veraltet und bleibt deutsch, bis neu übersetzt', () => {
    let r = base();
    const { paths } = copilotPrompt(r);
    r = applyAnswer(r, paths, paths.map((p) => `EN ${p}`));
    r = { ...r, initialSituation: 'Maschine lief, aber mit Fehlern.' };
    expect(translationState(r).missing.map(([p]) => p)).toEqual(['initialSituation']);
    expect(outputReport(r).initialSituation).toBe('Maschine lief, aber mit Fehlern.');
    expect(copilotPrompt(r).paths).toEqual(['initialSituation']);
    r = editTranslation(r, 'initialSituation', 'Machine ran with errors.');
    expect(outputReport(r).initialSituation).toBe('Machine ran with errors.');
  });
  it('ohne DE → EN bleibt der Bericht unverändert', () => {
    const r = { ...base(), writeLang: undefined, translation: { initialSituation: { src: 'Maschine stand still.', out: 'X' } } };
    expect(outputReport(r)).toBe(r);
  });
});
