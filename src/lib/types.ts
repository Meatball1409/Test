import type { StateCode } from './holidays';

export type EventType = 'einsatz' | 'reise' | 'remote' | 'schulung' | 'buero' | 'bereitschaft' | 'urlaub' | 'privat';
export const EVENT_TYPES: Record<EventType, { label: string; color: string }> = {
  einsatz: { label: 'Kundeneinsatz', color: '#3B82C4' },
  reise: { label: 'Reise', color: '#8B5CF6' },
  remote: { label: 'Remote-Support', color: '#0EA5A4' },
  schulung: { label: 'Schulung', color: '#F59E0B' },
  buero: { label: 'Büro / Werk', color: '#64748B' },
  bereitschaft: { label: 'Bereitschaft', color: '#EF4444' },
  urlaub: { label: 'Urlaub', color: '#22C55E' },
  privat: { label: 'Privat', color: '#A3A3A3' },
};

export interface CalendarEvent {
  id: string;
  title: string;
  type: EventType;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  customer?: string;
  location?: string;
  machine?: string;
  notes?: string;
  tripId?: string;
  /** SAP FSM: Herkunft (Einsätze legen Innendienst/Vorgesetzte in SAP an, nie TechDesk) */
  fsm?: { code?: string; serviceCall?: string; equipment?: string };
}

export type TimeKind = 'arbeit' | 'kunde' | 'reise' | 'bereitschaft' | 'urlaub' | 'sonderurlaub' | 'krank' | 'gleittag';
export const TIME_KINDS: Record<TimeKind, string> = {
  arbeit: 'Arbeitszeit',
  kunde: 'Kundenbesuch',
  reise: 'Reisezeit',
  bereitschaft: 'Bereitschaft',
  urlaub: 'Urlaub',
  sonderurlaub: 'Bezahlter Sonderurlaub',
  krank: 'Krank',
  gleittag: 'Zeitausgleich / Gleittag',
};

/** Interne Kategorie wie in SAP FSM („Details für Zeiterfassung festlegen → Kategorie (intern)“), gleiche Reihenfolge */
export type TimeCategory = 'pause' | 'zeitausgleich' | 'nachbereitung' | 'schulung' | 'helpdesk' | 'buero' | 'sonderurlaub'
  | 'vorbereitung' | 'verkauf' | 'krank' | 'standby' | 'abteilungen' | 'urlaub';
export const TIME_CATEGORIES: Record<TimeCategory, string> = {
  pause: 'Pause',
  zeitausgleich: 'Zeitausgleich',
  nachbereitung: 'Einsatznachbereitung',
  schulung: 'Schulung',
  helpdesk: 'Unterstützung helpdesk',
  buero: 'Büro',
  sonderurlaub: 'bezahlter Sonderurlaub',
  vorbereitung: 'Einsatzvorbereitung',
  verkauf: 'Verkaufsunterstützung',
  krank: 'Krank',
  standby: 'Stand by',
  abteilungen: 'Unterstützung andere Abteilungen',
  urlaub: 'Urlaub',
};
export type WorkPlace = 'firma' | 'homeoffice';

export interface TimeEntry {
  id: string;
  date: string;
  kind: TimeKind;
  start?: string;
  end?: string;
  breakMin?: number;
  customer?: string;
  note?: string;
  /** interne Kategorie für Auswertungen (wie in FSM) */
  category?: TimeCategory;
  /** Arbeitsort bei Arbeitszeit/Bereitschaft: Firma oder Homeoffice */
  place?: WorkPlace;
  /** SAP FSM: Zeitbuchung gehört zu diesem Einsatz (wird beim Abgleich übertragen) */
  fsm?: { activityId: string; code?: string };
}

export type MilesStatus = 'member' | 'ft' | 'senator' | 'hon';

export interface Settings {
  id: 'main';
  name: string;
  state: StateCode;
  weeklyHours: number;
  workDays: number[]; // 1=Mo … 5=Fr, 6=Sa, 0=So
  travelFactor: number; // Anteil der Reisezeit, der als Arbeitszeit zählt (0–1)
  standbyFactor: number; // Anteil Bereitschaft als Arbeitszeit
  /** firma: feste Pause ab Schwelle (z. B. 45 min ab 8 h) · gesetzlich: Mindestpause ArbZG §4 · manuell: wie eingetragen */
  breakMode: 'firma' | 'gesetzlich' | 'manuell';
  companyBreakMin: number;
  companyBreakFromMin: number; // ab dieser Anwesenheit (Minuten) wird die Firmenpause abgezogen
  companyBreakStart: string; // nur zur Anzeige, z. B. 12:00
  arbzgWarnings: boolean;
  hourFormat: 'dezimal' | 'hm'; // 7,50 wie im SAP-Zeitnachweis oder 7:30
  glzCapMin: number; // Obergrenze Gleitzeitkonto in Minuten (0 = keine); darüber: Auszahlung mit Zuschlag
  glzFloorMin: number; // Untergrenze (negativ, z. B. −150 Std.); darunter: Warnung
  overPayPct: number; // Zuschlag auf Stunden über der Obergrenze (25 %)
  separateSunHoliday: boolean; // Sonn-/Feiertagsstunden nicht ins Gleitzeitkonto, sondern separat (Auszahlung)
  nightStart: string;
  nightEnd: string;
  fsmMode: 'aus' | 'demo' | 'live';
  /** SAP Concur über die Integrationsplattform der IT */
  concurMode: 'aus' | 'demo' | 'live';
  /** Postfach-Import: Tickets vom Reisebüro aus Outlook (Microsoft 365) */
  mailMode: 'aus' | 'demo' | 'live';
  /** Absender des Reisebüros (Adressen oder Domains, durch Komma getrennt) */
  mailSenders: string;
  /** App-Registrierung der IT in Microsoft Entra ID (leer = Vorgabe aus dem Build) */
  mailClientId: string;
  mailTenantId: string;
  nightSeparate: boolean; // Nachtstunden wie Überstunden: nicht ins Gleitzeitkonto, Auszahlung mit Zuschlag
  nightPct: number;
  overtimeStartBalance: number; // Minuten Übertrag
  overtimeStartDate: string;
  vacationDaysPerYear: number;
  vacationCarryOver: Record<string, number>; // Jahr → übertragene Resttage aus dem Vorjahr
  kmRate: number;
  mealFull: number;
  mealPartial: number;
  /** Sprache der Oberfläche (Berichte haben ihre eigene Sprache) */
  appLang: 'de' | 'en';
  companyName: string;
  logoDataUrl?: string;
  homeAddress: string;
  /** Confluence: Basisadresse (z. B. https://firma.atlassian.net/wiki) und Lieblingsseiten */
  confluenceUrl: string;
  confluenceLinks: { id: string; title: string; url: string }[];
  /** Microsoft OneDrive (Link) */
  oneDriveUrl: string;
  /** Schnellzugriff (leer = Standard) */
  quickTiles?: import('./quick').QuickTile[];
  /** optional: Such-Link mit {q} (z. B. Microsoft-365-Suche) */
  oneDriveQueryUrl: string;
  /** Jenkins: Maschinen-Simulation (Simu-Archiv erstellen) – nur im Firmennetz */
  simUrl: string;
  /** MuKnows (hausinterne KI zur Dokumentensuche): Startadresse und optional Frage-Link mit {q} */
  muknowsUrl: string;
  muknowsQueryUrl: string;
  /** Machine Software Board */
  msbUrl: string;
  /** Microsoft Copilot (Firmen-KI) */
  copilotUrl: string;
  copilotQueryUrl: string;
  /** Sachbearbeitung: E-Mail für den Status (Pass, Visa, Miles & More) */
  statusEmail: string;
  /** Team-Status-Bereich auf diesem Gerät anzeigen (für die Sachbearbeitung) */
  adminMode: boolean;
  msbQueryUrl: string;
  /** Dokumenten-Download-Portal (Schaltpläne, 3D-Zeichnungen; nur im Firmennetz): Adresse und optional Such-Link mit {q} */
  pdmUrl: string;
  pdmQueryUrl: string;
  /** Miles & More – nur auf diesem Gerät */
  mmUrl: string;
  mmStatus: MilesStatus;
  mmNumber: string;
  mmCardName: string;
  mmValidUntil: string; // JJJJ-MM
  mmFront: string; // Foto Vorderseite (JPEG-Data-URL)
  mmBack: string;
  /** Karte hochkant anzeigen (Miles-&-More-Karten sind hochkant gestaltet) */
  mmPortrait: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'main',
  appLang: 'de',
  name: '',
  state: 'BY',
  weeklyHours: 40,
  workDays: [1, 2, 3, 4, 5],
  travelFactor: 1,
  standbyFactor: 0,
  breakMode: 'firma',
  companyBreakMin: 45,
  companyBreakFromMin: 8 * 60,
  companyBreakStart: '12:00',
  arbzgWarnings: true,
  hourFormat: 'dezimal',
  glzCapMin: 150 * 60,
  glzFloorMin: -150 * 60,
  overPayPct: 25,
  separateSunHoliday: true,
  nightStart: '22:00',
  nightEnd: '06:00',
  fsmMode: 'aus',
  concurMode: 'aus',
  mailMode: 'aus',
  mailSenders: '',
  mailClientId: '',
  mailTenantId: '',
  nightSeparate: true,
  nightPct: 25,
  overtimeStartBalance: 0,
  overtimeStartDate: `${new Date().getFullYear()}-01-01`,
  vacationDaysPerYear: 30,
  vacationCarryOver: {},
  kmRate: 0.3,
  mealFull: 28,
  mealPartial: 14,
  companyName: 'MULTIVAC',
  homeAddress: '',
  confluenceUrl: import.meta.env.VITE_CONFLUENCE_URL || 'https://multivac.atlassian.net/wiki',
  confluenceLinks: [],
  // Firmen-OneDrive (SharePoint): öffnet das eigene OneDrive des angemeldeten Technikers
  oneDriveUrl: import.meta.env.VITE_ONEDRIVE_URL || 'https://multivaccloud-my.sharepoint.com/',
  oneDriveQueryUrl: import.meta.env.VITE_ONEDRIVE_QUERY_URL || 'https://multivaccloud-my.sharepoint.com/query?q={q}&searchScope=all',
  simUrl: import.meta.env.VITE_SIM_URL || 'http://muwo-syn-buildm:8080/blue/organizations/jenkins/tools%2FCreateSimuArchive/activity/',
  muknowsUrl: import.meta.env.VITE_MUKNOWS_URL || 'https://muknows.services.multivac.com',
  muknowsQueryUrl: import.meta.env.VITE_MUKNOWS_QUERY_URL || '',
  msbUrl: import.meta.env.VITE_MSB_URL || 'https://machinesoftwareboard.prod.dig.mucloud.digital',
  copilotUrl: import.meta.env.VITE_COPILOT_URL || 'https://m365.cloud.microsoft/chat',
  copilotQueryUrl: import.meta.env.VITE_COPILOT_QUERY_URL || '',
  statusEmail: import.meta.env.VITE_STATUS_EMAIL || '',
  adminMode: false,
  msbQueryUrl: import.meta.env.VITE_MSB_QUERY_URL || '',
  pdmUrl: import.meta.env.VITE_PDM_URL || 'https://mu-pdmweb/DocumentDownloadPortal',
  pdmQueryUrl: import.meta.env.VITE_PDM_QUERY_URL || '',
  mmUrl: 'https://www.miles-and-more.com',
  mmStatus: 'member',
  mmNumber: '',
  mmCardName: '',
  mmValidUntil: '',
  mmFront: '',
  mmBack: '',
  mmPortrait: true,
};

export interface Snippet {
  id: string;
  title: string;
  category: string;
  lang: 'de' | 'en';
  body: string;
  favorite?: boolean;
}

export interface NumberedItem { title: string; text: string; photos?: string[] }
export interface ReportSummary { problem: string; cause: string; result: string }
/** Problemanalyse (FSM-Schritt 1.1): je Problem Ursache, Lösung, weitere Maßnahmen */
export interface ReportProblem { problem: string; cause: string; solution: string; measures: string; photos?: string[] }

export interface ServiceReport {
  id: string;
  createdAt: string;
  updatedAt: string;
  topic: string;
  servicePeriod: string;
  customer: string;
  site: string;
  equipment: string;
  machineNumbers: string;
  /** Projektnummer – Pflicht im Berichtskopf, danach wird in Confluence gesucht */
  projectNumber?: string;
  technicians: string;
  assignmentType: string;
  initialSituation: string;
  findings: NumberedItem[];
  recommendations: NumberedItem[];
  conclusion: string;
  openItems: string[];
  arrival?: string; // ISO-Datum Anreise
  departure?: string; // ISO-Datum Abreise
  summary?: ReportSummary;
  /** Sprache des Berichts (alte Berichte: Englisch) */
  lang?: 'de' | 'en';
  /** Auf Deutsch geschrieben, Ausgabe in lang (Englisch) – Übersetzung über Copilot */
  writeLang?: 'de';
  /** Übersetzung je Abschnitt: Original (zum Erkennen von Änderungen) und Übersetzung */
  translation?: Record<string, { src: string; out: string }>;
  /** FSM 1: „Keine weiteren Maßnahmen“ */
  noFurtherMeasures?: boolean;
  /** FSM 1: Information an Helpdesk (intern, nicht in der Kunden-PDF) */
  helpdeskInfo?: string;
  /** FSM 1.1: „Kein Problem aufgetreten“ */
  noProblem?: boolean;
  problems?: ReportProblem[];
  /** FSM 1.2 Zählerstände */
  noCounter?: boolean;
  operatingHours?: string;
  machineCycles?: string;
  /** FSM 2 Sicherheit: Sichtprüfung ohne erkennbare Mängel? */
  safetyOk?: 'ja' | 'nein';
  customerRemarks?: string;
  fsm?: { activityId: string; code: string; sentAt?: string };
}

export interface Expense {
  id: string; date: string; category: string; amount: number; note?: string;
  /** Gescannte Belegseiten (JPEG, entzerrt und gefiltert) – werden als eine PDF gesendet */
  receiptPages?: string[];
  /** älteres Einzelfoto (wird wie eine Seite behandelt) */
  receipt?: string;
  /** hochgeladene Originaldatei (PDF, Word, E-Mail …) */
  receiptFile?: { name: string; type: string; dataUrl: string };
  /** Währung (ISO, Standard EUR) */
  currency?: string;
  /** aus dem Beleg erkannte, noch nicht bestätigte Felder */
  auto?: ('date' | 'amount' | 'currency' | 'category' | 'note')[];
  /** SAP Concur: ID der Ausgabe und Stand der letzten Übertragung */
  concur?: { id: string; hash: string };
}
export type ConcurStatus = 'Entwurf' | 'Eingereicht' | 'Genehmigt' | 'Bezahlt' | 'Zurückgewiesen';
export interface TripConcur {
  reportId?: string; status?: ConcurStatus; total?: number; currency?: string;
  /** aus Concur Travel gebuchte Reise */
  itineraryId?: string;
  mileage?: { id: string; hash: string };
  syncedAt?: string;
}
export interface TripStage {
  id: string;
  from: string; // 'YYYY-MM-DD' – gilt ab diesem Tag
  country: string;
  city?: string;
  /** eigener Betrag, falls das Land nicht in der BMF-Tabelle steht oder die Firma abweicht */
  full?: number;
  partial?: number;
}
export interface MealsProvided { b?: boolean; l?: boolean; d?: boolean }
export interface ChecklistItem { id: string; text: string; done: boolean }

export type DocKind = 'pass' | 'ausweis' | 'visum' | 'impfpass' | 'sonstig';
export interface Vaccination { id: string; disease: string; product?: string; date: string; until?: string; auto?: boolean }
/** Reisedokument – bleibt nur auf diesem Gerät */
export interface TravelDoc {
  id: string;
  kind: DocKind;
  title: string;
  /** Pass/Ausweis: ausstellendes Land · Visum: Zielland */
  country?: string;
  number?: string;
  holder?: string;
  birth?: string;
  issued?: string;
  validFrom?: string;
  expires?: string;
  note?: string;
  /** Seiten als JPEG-Data-URLs */
  pages: string[];
  vaccinations?: Vaccination[];
  /** automatisch erkannte Felder (bitte prüfen) */
  auto?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Trip {
  id: string;
  title: string;
  customer: string;
  destination: string;
  country: string;
  departure: string; // 'YYYY-MM-DDTHH:MM'
  return: string;
  transport: 'auto' | 'firmenwagen' | 'flug' | 'bahn';
  hotel?: string;
  bookingRefs?: string;
  contactOnSite?: string;
  km: number;
  breakfasts: number;
  lunches: number;
  dinners: number;
  /** früher: eine Auslandspauschale je Reise (wird als eigener Betrag des ersten Abschnitts weiterverwendet) */
  mealFullOverride?: number;
  mealPartialOverride?: number;
  /** Reiseabschnitte: ab welchem Tag in welchem Land/Ort (für Pauschalen je Tag) */
  stages?: TripStage[];
  /** gestellte Mahlzeiten je Tag ('YYYY-MM-DD') */
  meals?: Record<string, MealsProvided>;
  /** frühere Packliste – wird nicht mehr angezeigt, bleibt in alten Daten erhalten */
  checklist?: ChecklistItem[];
  expenses: Expense[];
  notes?: string;
  concur?: TripConcur;
  /** aus einer E-Mail des Reisebüros übernommen (Postfach-Import) */
  mail?: { pnr?: string; msgIds: string[]; subject?: string; importedAt: string };
}
