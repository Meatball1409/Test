/**
 * App-Sprache Deutsch/Englisch: Die Oberfläche ist auf Deutsch geschrieben. Bei „English“ übersetzt TechDesk
 * die angezeigten Texte über ein Wörterbuch (en.ts) direkt im Browser – ohne Server, ohne KI.
 * Eigene Inhalte (Berichtstexte, Vorschauen, Eingaben) bleiben unverändert: Bereiche mit translate="no" werden übersprungen,
 * Eingabefelder zeigen ohnehin ihren Wert, nicht übersetzbaren Text.
 */
import DICT from './en';

export type AppLang = 'de' | 'en';
export const LANG_KEY = 'techdesk-lang';

interface Pattern { re: RegExp; out: string }
const exact = new Map<string, string>();
const patterns: Pattern[] = [];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const line of DICT.split('\n')) {
  const i = line.indexOf(' ⇒ ');
  if (i < 1) continue;
  const de = line.slice(0, i);
  const en = line.slice(i + 3);
  if (de.includes('{}')) patterns.push({ re: new RegExp('^' + de.split('{}').map(esc).join('(.+?)') + '$', 's'), out: en });
  else exact.set(de, en);
}
// Längere Muster zuerst, damit „Reisezeit · {}“ vor „{} · {}“ greift
patterns.sort((a, b) => b.re.source.length - a.re.source.length);

/** Einen Text übersetzen; unbekannte Texte bleiben, wie sie sind */
export function tr(text: string, depth = 0): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  const core = m[2];
  if (!core || !/[A-Za-zÄÖÜäöüß]/.test(core)) return text;
  const hit = exact.get(core);
  if (hit !== undefined) return m[1] + hit + m[3];
  if (depth < 2) {
    for (const p of patterns) {
      const g = p.re.exec(core);
      // Platzhalter stehen für kurze Werte (Zahl, Name); lange Sätze nicht über ein allgemeines Muster zerlegen
      if (!g || g.slice(1).some((v) => v.length > 60)) continue;
      const parts = g.slice(1).map((v) => tr(v, depth + 1));
      let n = 0;
      const out = /\{\d\}/.test(p.out)
        ? p.out.replace(/\{(\d)\}/g, (_, k) => parts[Number(k)] ?? '')
        : p.out.replace(/\{\}/g, () => parts[n++] ?? '');
      return m[1] + out + m[3];
    }
  }
  return text;
}

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'] as const;
/** Was wir zuletzt geschrieben haben – damit eigene Änderungen nicht erneut übersetzt werden */
const done = new WeakMap<Node, string>();
let observer: MutationObserver | undefined;
let active: AppLang = 'de';

const skip = (el: Element | null) => !!el?.closest('[translate="no"], script, style, textarea, code, pre');

function textNode(n: Text) {
  const v = n.nodeValue ?? '';
  if (done.get(n) === v || skip(n.parentElement)) return;
  const t = tr(v);
  done.set(n, t);
  if (t !== v) n.nodeValue = t;
}

function attrs(el: Element) {
  if (skip(el)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const t = tr(v);
    if (t !== v) el.setAttribute(a, t);
  }
  // Knöpfe als <input type="button|submit">
  if (el instanceof HTMLInputElement && (el.type === 'button' || el.type === 'submit') && el.value) {
    const t = tr(el.value);
    if (t !== el.value) el.value = t;
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return textNode(root as Text);
  if (!(root instanceof Element)) return;
  if (skip(root)) return;
  attrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n instanceof Element && n.matches('[translate="no"], script, style, textarea, code, pre') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) textNode(n as Text);
    else attrs(n as Element);
  }
}

let orig: { alert: typeof alert; confirm: typeof confirm; prompt: typeof prompt };
let title = '';

/** Sprache der Oberfläche setzen. Zurück auf Deutsch lädt die Seite neu (Originaltexte). */
export function setAppLang(lang: AppLang) {
  document.documentElement.lang = lang;
  if (lang === active) return;
  if (lang === 'de') { active = 'de'; observer?.disconnect(); location.reload(); return; }
  active = 'en';
  orig = { alert: window.alert.bind(window), confirm: window.confirm.bind(window), prompt: window.prompt.bind(window) };
  window.alert = (m?: unknown) => orig.alert(tr(String(m ?? '')));
  window.confirm = (m?: string) => orig.confirm(tr(String(m ?? '')));
  window.prompt = (m?: string, d?: string) => orig.prompt(tr(String(m ?? '')), d);
  walk(document.body);
  title = document.title = tr(document.title);
  observer = new MutationObserver((list) => {
    for (const mu of list) {
      if (mu.type === 'characterData') textNode(mu.target as Text);
      else if (mu.type === 'attributes') attrs(mu.target as Element);
      else mu.addedNodes.forEach(walk);
    }
    if (document.title !== title) title = document.title = tr(document.title);
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
}

export const appLang = () => active;
