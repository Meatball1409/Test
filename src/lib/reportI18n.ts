/** Texte des Serviceberichts in Deutsch oder Englisch – Aufbau wie die FSM-Checkliste „Activity log“ */
export type ReportLang = 'de' | 'en';

const DE = {
  report: 'Servicebericht', serviceVisit: 'SERVICEEINSATZ', confidential: 'Vertraulich – erstellt für',
  customer: 'Kunde', site: 'Standort', projectNo: 'Projektnummer', machineNo: 'Maschinennummer', machineNos: 'Maschinennummer(n)',
  serviceDate: 'Einsatzdatum', servicePeriod: 'Einsatzzeitraum', technician: 'Servicetechniker', technicians: 'Servicetechniker',
  equipment: 'Maschine / Anlage', assignment: 'Einsatzart', customerSite: 'Kunde / Standort',
  general: 'Allgemeine Informationen',
  step1: 'Arbeitsbericht', step11: 'Problemanalyse',
  arrival: 'Zustand der Anlage beim Eintreffen',
  work: 'Einsatzverlauf / Durchgeführte Arbeiten',
  noFurther: 'Keine weiteren Maßnahmen',
  further: 'Weitere Maßnahmen',
  helpdesk: 'Information an Helpdesk',
  problemsQ: 'Welche Probleme sind aufgetreten?',
  noProblem: 'Kein Problem aufgetreten',
  problem: 'Problem', cause: 'Ursache', solution: 'Lösung', problemMeasures: 'Weitere Maßnahmen zum Problem',
  step12: 'Zählerstände', noCounter: 'Maschine ohne Zähler', hours: 'Betriebsstunden', cycles: 'Maschinentakte',
  step2: 'Sicherheit', safetyQ: 'Für den sicheren Betrieb der Maschine ist der Betreiber verantwortlich. Im Rahmen dieses Serviceeinsatzes erfolgte eine Sichtprüfung zur Kontrolle der Maschinensicherheit. Dies ist keine vollständige Überprüfung der Sicherheitseinrichtungen und schließt verdeckte Mängel aus. Ist das Ergebnis der Sichtprüfung ohne erkennbare Mängel?',
  safetyShort: 'Sichtprüfung ohne erkennbare Mängel', remarks: 'Bemerkungen des Kunden', no: 'Nein', choose: 'Option auswählen',
  summary: 'Zusammenfassung', result: 'Ergebnis',
  conclusion: 'Abschluss und offene Punkte', openItems: 'Offene Punkte', nextSteps: 'Nächste Schritte',
  none: 'Keine', yes: 'Ja', cont: '(Forts.)',
  noFurtherText: 'Keine weiteren Maßnahmen erforderlich.', noProblemText: 'Es sind keine Probleme aufgetreten.',
  signTech: 'Servicetechniker', signCustomer: 'Vertreter des Kunden',
  overview: 'Überblick', workDone: 'Durchgeführte Arbeiten', background: 'Ausgangslage',
  points: 'Punkte aus Arbeiten, Problemen und Maßnahmen',
  lblWork: 'Arbeit', lblProblem: 'Problem', lblFurther: 'Maßnahme',
  phArrival: 'Wie war der Zustand beim Eintreffen? Was hat der Kunde gemeldet?',
  phItem: 'Kurz und sachlich', phHelpdesk: 'Interne Info für den Helpdesk – erscheint nicht in der Kunden-PDF',
  fileReport: 'Servicebericht',
} as const;

type Dict = { [K in keyof typeof DE]: string };

const EN: Dict = {
  report: 'Service Report', serviceVisit: 'SERVICE VISIT', confidential: 'Confidential – prepared for',
  customer: 'Customer', site: 'Site', projectNo: 'Project number', machineNo: 'Machine number', machineNos: 'Machine number(s)',
  serviceDate: 'Service date', servicePeriod: 'Service period', technician: 'Service technician', technicians: 'Service technician(s)',
  equipment: 'Equipment', assignment: 'Type of assignment', customerSite: 'Customer / site',
  general: 'General information',
  step1: 'Work report', step11: 'Problem analysis',
  arrival: 'Condition of the equipment on arrival',
  work: 'Course of assignment / Work carried out',
  noFurther: 'No further actions',
  further: 'Further actions',
  helpdesk: 'Information for helpdesk',
  problemsQ: 'Which problems occurred?',
  noProblem: 'No problem occurred',
  problem: 'Problem', cause: 'Cause', solution: 'Solution', problemMeasures: 'Further actions for this problem',
  step12: 'Counter readings', noCounter: 'Machine without counter', hours: 'Operating hours', cycles: 'Machine cycles',
  step2: 'Safety', safetyQ: 'The operator is responsible for the safe operation of the machine. During this service assignment a visual inspection of the machine safety was carried out. This is not a complete inspection of the safety devices and does not cover hidden defects. Was the result of the visual inspection free of recognisable defects?',
  safetyShort: 'Visual inspection without recognisable defects', remarks: 'Customer remarks', no: 'No', choose: 'Select an option',
  summary: 'Summary', result: 'Result',
  conclusion: 'Conclusion and open items', openItems: 'Open items', nextSteps: 'Next steps',
  none: 'None', yes: 'Yes', cont: '(cont.)',
  noFurtherText: 'No further actions required.', noProblemText: 'No problems occurred.',
  signTech: 'Service technician', signCustomer: 'Customer representative',
  overview: 'Overview', workDone: 'Work carried out', background: 'Background',
  points: 'points across work, problems and actions',
  lblWork: 'Work', lblProblem: 'Problem', lblFurther: 'Action',
  phArrival: 'Condition on arrival, what the customer reported',
  phItem: 'Short and factual', phHelpdesk: 'Internal note for the helpdesk – not shown in the customer PDF',
  fileReport: 'Service_Report',
};

export const T = (lang: ReportLang | undefined): Dict => (lang === 'de' ? DE : EN);
export const LANG_LABEL: Record<ReportLang, string> = { de: 'Deutsch', en: 'English' };
