/**
 * Service-Einsatz beim Kunden (Montage, Inbetriebnahme, Reparatur, Wartung) mit deutschem Reisepass.
 * Visumfreiheit gilt fast überall nur für Tourismus und Geschäftsgespräche – praktische Arbeit ist etwas anderes.
 * Stand 03.12.2026. Quellen: Einwanderungsbehörden und Botschaften der Länder, Auswärtiges Amt, Fachkanzleien.
 */

/**
 * eu: Kein Visum, aber Entsendung melden (EU/EWR/Schweiz)
 * frei: Visumfrei bzw. mit ETA als Geschäftsreise erlaubt (Service laut Kauf-/Gewährleistungsvertrag)
 * bvisa: Geschäfts- oder Sondervisum vorab nötig (keine volle Arbeitserlaubnis)
 * work: Arbeitsvisum bzw. Arbeitserlaubnis nötig
 * pruefen: Keine sichere Regel – vor der Reise klären
 */
export type WorkKind = 'eu' | 'frei' | 'bvisa' | 'work' | 'pruefen';

export const WORK_LABEL: Record<WorkKind, string> = {
  eu: 'Kein Visum · Entsendung melden',
  frei: 'Geschäftsreise reicht',
  bvisa: 'Geschäfts- / Sondervisum nötig',
  work: 'Arbeitsvisum nötig',
  pruefen: 'Unklar · vor Reise klären',
};
export const WORK_TONE: Record<WorkKind, 'ok' | 'warn' | 'bad'> = { eu: 'ok', frei: 'ok', bvisa: 'warn', work: 'bad', pruefen: 'warn' };

const EU_NOTE = 'Kein Visum. Vorab A1-Bescheinigung beantragen und den Einsatz im Zielland als Entsendung melden.';
const PRUEFEN = 'Keine sichere Regel für Montage und Service gefunden. Visumfreiheit gilt hier nur für Besuche und Gespräche – praktische Arbeit beim Kunden kann eine Genehmigung erfordern. Vor der Reise über Botschaft, Kunde oder Reisestelle klären.';

/** [Einstufung, Hinweis, Quelle] */
export const WORK: Record<string, [WorkKind, string, string?]> = {
  // EU / EWR / Schweiz
  'Österreich': ['eu', EU_NOTE + ' Meldung über die ZKO (Zentrale Koordinationsstelle), Unterlagen vor Ort bereithalten.', 'https://www.bmf.gv.at/themen/betrugsbekaempfung/lohn-sozialdumping.html'],
  'Frankreich': ['eu', EU_NOTE + ' Meldung über SIPSI vor Arbeitsbeginn.', 'https://www.sipsi.travail.gouv.fr'],
  'Belgien': ['eu', EU_NOTE + ' Meldung über LIMOSA vor Arbeitsbeginn.', 'https://www.limosa.be'],
  'Niederlande': ['eu', EU_NOTE + ' Meldung über das Meldeportal (WagwEU) vor Arbeitsbeginn.', 'https://www.postedworkers.nl'],
  'Luxemburg': ['eu', EU_NOTE + ' Meldung über das ITM-Portal.'],
  'Spanien': ['eu', EU_NOTE],
  'Portugal': ['eu', EU_NOTE],
  'Italien': ['eu', EU_NOTE + ' Meldung beim Arbeitsministerium (UNI-Distacco).'],
  'Griechenland': ['eu', EU_NOTE],
  'Malta': ['eu', EU_NOTE],
  'Zypern': ['eu', EU_NOTE],
  'Irland': ['eu', EU_NOTE],
  'Dänemark': ['eu', EU_NOTE + ' Meldung im RUT-Register.'],
  'Schweden': ['eu', EU_NOTE],
  'Finnland': ['eu', EU_NOTE],
  'Polen': ['eu', EU_NOTE],
  'Tschechien': ['eu', EU_NOTE],
  'Slowakei': ['eu', EU_NOTE],
  'Ungarn': ['eu', EU_NOTE],
  'Slowenien': ['eu', EU_NOTE],
  'Kroatien': ['eu', EU_NOTE],
  'Rumänien': ['eu', EU_NOTE],
  'Bulgarien': ['eu', EU_NOTE],
  'Estland': ['eu', EU_NOTE],
  'Lettland': ['eu', EU_NOTE],
  'Litauen': ['eu', EU_NOTE],
  'Norwegen': ['eu', EU_NOTE + ' Bei über 3 Monaten zusätzlich bei der Polizei registrieren.'],
  'Island': ['eu', EU_NOTE],
  'Schweiz': ['eu', 'Kein Visum. A1-Bescheinigung mitführen. Arbeiten bis 90 Tage pro Jahr über das Online-Meldeverfahren melden – meist ab dem 9. Arbeitstag im Jahr, im Bau- und Baunebengewerbe ab dem 1. Tag.', 'https://www.sem.admin.ch/sem/de/home/themen/fza_schweiz-eu-efta/eu-efta_buerger_schweiz/meldeverfahren.html'],

  // Nordamerika, Großbritannien, Ozeanien
  'USA': ['frei', 'Mit ESTA als Geschäftsreise (wie Visum B-1) erlaubt: Montage, Wartung und Reparatur gelieferter Maschinen, wenn das im Kauf- oder Gewährleistungsvertrag steht und das Gehalt aus Deutschland kommt. Keine Bauarbeiten. Vertrag und Einladung des Kunden mitnehmen.', 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html'],
  'Kanada': ['frei', 'Mit eTA als Geschäftsreise erlaubt: After-Sales-Service (Reparatur, Wartung, Einweisung, Aufsicht der Montage) laut Kauf-, Leasing- oder Garantievertrag. Selbst Hand anlegen bei Bau- oder Montagearbeiten braucht eine Arbeitserlaubnis.', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/business.html'],
  'Großbritannien': ['frei', 'Mit ETA als Standard Visitor erlaubt: Maschinen installieren, abbauen, reparieren oder warten, wenn ein Liefer- oder Leasingvertrag mit dem britischen Kunden besteht. Vertrag mitnehmen.', 'https://www.gov.uk/guidance/visitor-rules'],
  'Australien': ['work', 'Die ETA reicht nur für Besprechungen. Montage, Inbetriebnahme und Service brauchen das Visum Subclass 400 (Temporary Work – Short Stay Specialist). Vorab online beantragen.', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-work-400'],
  'Neuseeland': ['work', 'Die NZeTA reicht nur für Geschäftsbesuche. Spezialmaschinen installieren oder warten: Specific Purpose Work Visa (Service muss Bedingung im Kauf- oder Leasingvertrag sein).', 'https://www.immigration.govt.nz/visas/specific-purpose-work-visa/'],
  'Fidschi': ['pruefen', PRUEFEN],

  // Asien
  'Japan': ['frei', 'Visumfrei (bis 90 Tage) erlaubt After-Sales-Service an importierten Maschinen auf Vertragsbasis, wenn das Gehalt aus Deutschland kommt. Wird nach Dauer und Vertrag beurteilt – lange Einsätze brauchen ein Arbeitsvisum.', 'https://www.mofa.go.jp/j_info/visit/visa/index.html'],
  'Südkorea': ['work', 'Visumfreiheit bzw. K-ETA gilt nur für Geschäftsbesuche. Installation, Reparatur und Wartung importierter Maschinen: Visum C-4 (Kurzzeitbeschäftigung, bis 90 Tage) über die Botschaft.', 'https://www.k-eta.go.kr'],
  'China': ['bvisa', 'Die Visumfreiheit (30 Tage) deckt Geschäftsgespräche ab. Montage und Inbetriebnahme gelten als Arbeit: für kurze After-Sales-Einsätze M-Visum mit Einladung des Kunden, für längere Einsätze Z-Visum mit Arbeitserlaubnis. Mit dem Kunden klären.', 'https://www.visaforchina.cn'],
  'Hongkong': ['pruefen', PRUEFEN],
  'Macau': ['pruefen', PRUEFEN],
  'Taiwan': ['pruefen', PRUEFEN],
  'Indien': ['bvisa', 'e-Business-Visum nötig (e-Tourist-Visum reicht nicht). Installation und Inbetriebnahme gelieferter Maschinen sind damit erlaubt – Liefervertrag mitnehmen. Lange Einsätze: Employment Visa.', 'https://indianvisaonline.gov.in/evisa/'],
  'Thailand': ['work', 'Visumfreiheit gilt nur für Besprechungen. Jede praktische Arbeit braucht eine Arbeitserlaubnis. Dringende Arbeiten bis 15 Tage: Meldung (Urgent Work Notification) durch den Kunden vor Arbeitsbeginn.', 'https://www.doe.go.th'],
  'Vietnam': ['bvisa', 'E-Visum mit Geschäftszweck nötig. Einsätze unter 30 Tagen (höchstens 90 Tage pro Jahr) sind von der Arbeitserlaubnis befreit, der Kunde muss sie aber melden.', 'https://evisa.gov.vn'],
  'Indonesien / Bali': ['work', 'Visa on Arrival und e-VoA erlauben keine Arbeit. Montage und Reparatur brauchen ein Visum für befristete Arbeit über den Kunden als Sponsor.', 'https://evisa.imigrasi.go.id'],
  'Malaysia': ['work', 'Visumfreiheit gilt nur für Gespräche. Für Montage und Service beantragt der Kunde einen Professional Visit Pass.', 'https://www.imi.gov.my'],
  'Singapur': ['frei', 'Ohne Arbeitspass erlaubt (Work Pass Exempt Activity): Installation, Inbetriebnahme und Reparatur gelieferter Maschinen bis 90 Tage pro Jahr. Der Kunde oder Arbeitgeber muss den Einsatz vorab beim MOM melden.', 'https://www.mom.gov.sg/passes-and-permits/work-pass-exempt-activities'],
  'Philippinen': ['work', 'Visumfreiheit gilt nur für Besuche. Für Montage und Service ist ein Special Work Permit (SWP) beim Bureau of Immigration nötig.', 'https://immigration.gov.ph'],
  'Kambodscha': ['bvisa', 'Business-Visum (Typ E) nötig, das Touristen-E-Visum reicht nicht. Bei längeren Einsätzen zusätzlich Arbeitserlaubnis über den Kunden.'],
  'Laos': ['bvisa', 'Business-Visum mit Einladung des Kunden nötig, das Touristenvisum reicht nicht.'],
  'Myanmar': ['bvisa', 'Business-E-Visum nötig, das Touristenvisum reicht nicht.'],
  'Nepal': ['bvisa', 'Business-Visum mit Einladung über die Botschaft nötig, das Touristenvisum reicht nicht.'],
  'Bhutan': ['pruefen', PRUEFEN],
  'Pakistan': ['bvisa', 'Business-E-Visum mit Einladung des Kunden nötig.'],
  'Sri Lanka': ['bvisa', 'ETA bzw. Visum mit Geschäftszweck nötig (Business Purpose), das Touristen-ETA reicht nicht.'],
  'Malediven': ['pruefen', PRUEFEN],
  'Mongolei': ['pruefen', PRUEFEN],

  // Naher Osten, Kaukasus, Zentralasien
  'Türkei': ['bvisa', 'Visumfreiheit gilt nur für Tourismus und Gespräche. Montage, Wartung und Reparatur importierter Maschinen bis 90 Tage gehen ohne Arbeitserlaubnis, aber mit einem Visum für diesen Zweck vom Konsulat.', 'https://www.mfa.gov.tr/general-information-about-turkish-visas.en.mfa'],
  'Israel': ['work', 'Die ETA-IL gilt nur für Besuche. Für technische Arbeiten beantragt der Kunde ein Expertenvisum (B/1) bei der Einwanderungsbehörde.'],
  'Ägypten': ['bvisa', 'Das Touristen-E-Visum reicht nicht. Business-Visum mit Einladung über die Botschaft, bei längeren Einsätzen Arbeitserlaubnis.'],
  'Jordanien': ['pruefen', PRUEFEN],
  'Saudi-Arabien': ['work', 'Das Touristen-eVisum verbietet Arbeit. Montage und Inbetriebnahme: Work-Visit-Visum (befristete Arbeit) über den Kunden.', 'https://visa.mofa.gov.sa'],
  'VAE': ['work', 'Visum bei Ankunft nur für Besuch und Gespräche. Praktische Arbeit braucht eine Mission-Arbeitserlaubnis über einen Sponsor in den VAE.', 'https://u.ae/en/information-and-services/visa-and-emirates-id'],
  'Katar': ['work', 'Visumfreiheit nur für Besuch. Arbeit braucht ein Work-Visit- bzw. Business-Visum über einen Sponsor in Katar.'],
  'Bahrain': ['bvisa', 'Business-E-Visum nötig, bei längeren Einsätzen Arbeitserlaubnis über den Kunden.'],
  'Oman': ['bvisa', 'Business-E-Visum über einen Sponsor im Oman nötig, das Touristenvisum reicht nicht.'],
  'Aserbaidschan': ['bvisa', 'E-Visum mit Geschäftszweck nötig. Für längere Arbeiten Arbeitserlaubnis über den Kunden.'],
  'Georgien': ['pruefen', PRUEFEN],
  'Armenien': ['pruefen', PRUEFEN],
  'Usbekistan': ['pruefen', PRUEFEN],
  'Kasachstan': ['pruefen', PRUEFEN],
  'Kirgisistan': ['pruefen', PRUEFEN],
  'Tadschikistan': ['pruefen', PRUEFEN],

  // Europa außerhalb EU
  'Ukraine': ['pruefen', PRUEFEN],
  'Moldau': ['pruefen', PRUEFEN],
  'Albanien': ['pruefen', PRUEFEN],
  'Montenegro': ['pruefen', PRUEFEN],
  'Serbien': ['pruefen', PRUEFEN],
  'Bosnien und Herzegowina': ['pruefen', PRUEFEN],
  'Nordmazedonien': ['pruefen', PRUEFEN],

  // Afrika
  'Südafrika': ['bvisa', 'Visumfrei nur für Besuche. Für Montage, Reparatur und Wartung vorab ein Besuchervisum mit Genehmigung nach Section 11(2) bei der Botschaft beantragen.', 'https://www.dha.gov.za'],
  'Kenia': ['work', 'Die eTA gilt nur für Besuche. Für kurze Arbeitseinsätze (bis 3 Monate) beantragt der Kunde einen Special Pass.', 'https://fns.immigration.go.ke'],
  'Tansania / Sansibar': ['bvisa', 'Business-Visum (für befristete Aufträge) nötig, das Touristenvisum reicht nicht.', 'https://visa.immigration.go.tz'],
  'Namibia': ['work', 'Besuchervisum erlaubt keine Arbeit. Für Montage und Service ist eine kurzfristige Arbeitserlaubnis nötig.'],
  'Mosambik': ['work', 'Die ETA gilt nur für Besuche. Für technische Arbeiten ist eine kurzfristige Arbeitsgenehmigung über den Kunden nötig.'],
  'Marokko': ['pruefen', PRUEFEN],
  'Tunesien': ['pruefen', PRUEFEN],
  'Uganda': ['pruefen', PRUEFEN],
  'Ruanda': ['pruefen', PRUEFEN],
  'Äthiopien': ['bvisa', 'Business-Visum mit Einladung nötig, das Touristen-E-Visum reicht nicht.'],
  'Simbabwe': ['pruefen', PRUEFEN],
  'Mauritius': ['pruefen', PRUEFEN],
  'Seychellen': ['pruefen', PRUEFEN],
  'Kap Verde': ['pruefen', PRUEFEN],
  'Botswana': ['pruefen', PRUEFEN],
  'Sambia': ['pruefen', PRUEFEN],
  'Angola': ['pruefen', PRUEFEN],
  'Senegal': ['pruefen', PRUEFEN],
  'Gambia': ['pruefen', PRUEFEN],

  // Lateinamerika und Karibik
  'Argentinien': ['work', 'Visumfrei nur für Tourismus und Gespräche. Technische Arbeiten (auch unbezahlt) brauchen ein Visum: Transitory Visa für Techniker (bis 30 Tage) bzw. befristete Aufenthaltserlaubnis. Einladung des Kunden nötig (Unterschrift im RENURE-Register).', 'https://ctoro.cancilleria.gob.ar/en/transitory-visa-technicians-professionals-artists-30-days'],
  'Brasilien': ['frei', 'Seit 08.10.2025 als Besucher erlaubt: technische Assistenz bis 90 Tage (verlängerbar um 90 Tage). Einladung und Vertrag mitnehmen. Längere oder wiederkehrende Projekte: Temporärvisum für technische Assistenz.', 'https://www.gov.br/mre/pt-br/assuntos/portal-consular/vistos'],
  'Chile': ['work', 'Visumfrei nur für Besuche. Praktische Arbeit braucht eine Arbeitsgenehmigung (auch für Kurzeinsätze) beim Servicio Nacional de Migraciones.', 'https://serviciomigraciones.cl'],
  'Mexiko': ['pruefen', 'Als Besucher (FMM) ist keine in Mexiko bezahlte Tätigkeit erlaubt. Service unter deutschem Gehalt wird oft als Geschäftsreise akzeptiert, ist aber nicht sicher geregelt. Vor der Reise mit Kunde und Konsulat klären.', 'https://www.inm.gob.mx'],
  'Kolumbien': ['pruefen', PRUEFEN],
  'Peru': ['pruefen', PRUEFEN],
  'Ecuador': ['pruefen', PRUEFEN],
  'Bolivien': ['pruefen', PRUEFEN],
  'Uruguay': ['pruefen', PRUEFEN],
  'Paraguay': ['pruefen', PRUEFEN],
  'Costa Rica': ['pruefen', PRUEFEN],
  'Panama': ['pruefen', PRUEFEN],
  'Guatemala': ['pruefen', PRUEFEN],
  'Honduras': ['pruefen', PRUEFEN],
  'Nicaragua': ['pruefen', PRUEFEN],
  'El Salvador': ['pruefen', PRUEFEN],
  'Belize': ['pruefen', PRUEFEN],
  'Kuba': ['bvisa', 'Die Touristenkarte erlaubt keine Geschäftsreise. Business-Visum über die Botschaft nötig.'],
  'Dominikanische Republik': ['pruefen', PRUEFEN],
  'Jamaika': ['pruefen', PRUEFEN],
  'Barbados': ['pruefen', PRUEFEN],
  'Bahamas': ['pruefen', PRUEFEN],
  'Curaçao': ['pruefen', PRUEFEN],
  'Aruba': ['pruefen', PRUEFEN],
  'Suriname': ['pruefen', PRUEFEN],
};

export interface WorkInfo { kind: WorkKind; label: string; tone: 'ok' | 'warn' | 'bad'; note: string; src?: string }

/** Einschätzung für einen Service-Einsatz; unbekannte Länder gelten als „vor Reise klären“ */
export function workFor(country: string): WorkInfo {
  const w = WORK[country] ?? ['pruefen', PRUEFEN];
  return { kind: w[0], label: WORK_LABEL[w[0]], tone: WORK_TONE[w[0]], note: w[1], src: w[2] };
}
