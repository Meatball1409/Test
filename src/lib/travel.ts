import { addDays, daysBetween } from './dates';
import type { MealsProvided, Settings, Trip, TripStage } from './types';
import { AKA, SP } from './visa-data';
import { isDomestic, norm } from './visa';

export type RateSource = 'inland' | 'bmf' | 'bmf-stadt' | 'eigen' | 'fehlt';
export interface Rate { full: number; partial: number; source: RateSource; country: string; city?: string }

const findKey = (country: string): string | undefined => {
  const n = norm(country.trim());
  if (!n) return undefined;
  return Object.keys(SP).find((k) => norm(k) === n || k.split(' / ').some((p) => norm(p) === n) || (AKA[k] && norm(AKA[k]).split(' ').includes(n)));
};

/** Städte mit eigener BMF-Pauschale für ein Land */
export const citiesOf = (country: string): string[] => { const k = findKey(country); return k ? (SP[k][2] ?? []).map((c) => c[0]) : []; };
/** Land steht in der Tabelle (BMF 2026)? */
export const knownCountry = (country: string) => isDomestic(country) || !!findKey(country);

/** Pauschale für Land/Ort: Inland aus den Einstellungen, Ausland nach BMF 2026, sonst eigener Betrag */
export function rateFor(st: Pick<TripStage, 'country' | 'city' | 'full' | 'partial'>, s: Settings): Rate {
  const country = st.country || 'Deutschland';
  if (st.full != null && st.partial != null) return { full: st.full, partial: st.partial, source: 'eigen', country, city: st.city };
  if (isDomestic(country)) return { full: s.mealFull, partial: s.mealPartial, source: 'inland', country: 'Deutschland' };
  const k = findKey(country);
  if (!k) return { full: 0, partial: 0, source: 'fehlt', country };
  const [full, partial, cities] = SP[k];
  const c = st.city && (cities ?? []).find(([name]) => norm(name) === norm(st.city!) || norm(st.city!).includes(norm(name)));
  return c ? { full: c[1], partial: c[2], source: 'bmf-stadt', country: k, city: c[0] } : { full, partial, source: 'bmf', country: k };
}

/** Abschnitte der Reise (ältere Reisen: ein Abschnitt aus Land + ggf. eigener Pauschale) */
export function stagesOf(t: Trip): TripStage[] {
  if (t.stages?.length) return [...t.stages].sort((a, b) => a.from.localeCompare(b.from));
  const own = t.mealFullOverride != null && t.mealPartialOverride != null && !isDomestic(t.country);
  return [{ id: 'main', from: (t.departure || '').slice(0, 10), country: t.country || 'Deutschland', ...(own ? { full: t.mealFullOverride, partial: t.mealPartialOverride } : {}) }];
}
/** Abschnitt, der an diesem Tag gilt (letzter mit Beginn ≤ Tag) */
export function stageFor(stages: TripStage[], day: string): TripStage {
  let cur = stages[0];
  for (const st of stages) if (st.from <= day) cur = st;
  return cur;
}

export interface MealDay { date: string; label: string; amount: number; rate: Rate; deduction: number; meals: MealsProvided }
export interface MealAllowance {
  days: MealDay[];
  gross: number;
  deductions: number;
  net: number;
  /** Länder ohne Tabellenwert (eigenen Betrag eintragen) */
  missing: string[];
}

/**
 * Verpflegungsmehraufwand nach deutscher Systematik (§ 9 Abs. 4a EStG, BMF-Auslandspauschalen 2026):
 * - eintägig > 8 h → Teilpauschale; mehrtägig: An- und Abreisetag Teilpauschale, Zwischentage volle Pauschale.
 * - Je Tag gilt das Land, das vor 24 Uhr erreicht wird (Abschnitt „ab Tag“); am Rückreisetag ins Inland
 *   die Pauschale des letzten Orts im Ausland.
 * - Kürzung für gestellte Mahlzeiten je Tag: Frühstück 20 %, Mittag-/Abendessen je 40 % der vollen Pauschale
 *   des Landes an diesem Tag, höchstens bis 0 €.
 */
export function mealAllowance(trip: Trip, s: Settings): MealAllowance {
  const days: MealDay[] = [];
  const empty = { days, gross: 0, deductions: 0, net: 0, missing: [] };
  if (!trip.departure || !trip.return || trip.return <= trip.departure) return empty;
  const stages = stagesOf(trip);
  const d0 = trip.departure.slice(0, 10), d1 = trip.return.slice(0, 10);
  const n = daysBetween(d0, d1);
  const perDay = !!trip.meals; // neue Erfassung je Tag
  const push = (date: string, label: string, kind: 'full' | 'partial' | 'none') => {
    const rate = rateFor(stageFor(stages, date), s);
    const amount = kind === 'none' ? 0 : rate[kind];
    const meals = trip.meals?.[date] ?? {};
    const raw = perDay ? rate.full * ((meals.b ? 0.2 : 0) + (meals.l ? 0.4 : 0) + (meals.d ? 0.4 : 0)) : 0;
    days.push({ date, label, amount, rate, deduction: round2(Math.min(amount, raw)), meals });
  };
  if (n === 0) {
    const hours = (new Date(trip.return).getTime() - new Date(trip.departure).getTime()) / 3_600_000;
    push(d0, hours > 8 ? 'Eintägig > 8 h' : 'Eintägig ≤ 8 h (keine Pauschale)', hours > 8 ? 'partial' : 'none');
  } else {
    for (let i = 0; i <= n; i++) push(addDays(d0, i), i === 0 ? 'Anreisetag' : i === n ? 'Rückreisetag' : 'Ganzer Tag (24 h)', i === 0 || i === n ? 'partial' : 'full');
  }
  const gross = round2(days.reduce((a, d) => a + d.amount, 0));
  let deductions = round2(days.reduce((a, d) => a + d.deduction, 0));
  if (!perDay) { // ältere Reisen: Anzahl gestellter Mahlzeiten mit der Pauschale des ersten Tages
    const full = days[0]?.rate.full ?? 0;
    deductions = Math.min(gross, round2((trip.breakfasts || 0) * full * 0.2 + ((trip.lunches || 0) + (trip.dinners || 0)) * full * 0.4));
  }
  const missing = [...new Set(days.filter((d) => d.rate.source === 'fehlt').map((d) => d.rate.country))];
  return { days, gross, deductions, net: round2(gross - deductions), missing };
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function tripCosts(trip: Trip, s: Settings) {
  const meals = mealAllowance(trip, s);
  const mileage = ['auto'].includes(trip.transport) ? round2(trip.km * s.kmRate) : 0;
  const eur = (e: Trip['expenses'][number]) => !e.currency || e.currency === 'EUR';
  const expenses = round2(trip.expenses.filter(eur).reduce((a, e) => a + (Number(e.amount) || 0), 0));
  // Belege in Fremdwährung: getrennt ausweisen (Umrechnung macht Concur bzw. die Abrechnung)
  const foreign: Record<string, number> = {};
  for (const e of trip.expenses) if (!eur(e) && Number(e.amount) > 0) foreign[e.currency!] = round2((foreign[e.currency!] ?? 0) + Number(e.amount));
  return { meals, mileage, expenses, foreign, total: round2(meals.net + mileage + expenses) };
}

export const EXPENSE_CATEGORIES = ['Hotel', 'Flug', 'Bahn', 'Mietwagen', 'Tanken', 'Parken', 'Maut', 'Taxi / ÖPNV', 'Bewirtung', 'Sonstiges'];
