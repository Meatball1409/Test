import type { Snippet } from './types';

const s = (id: string, category: string, title: string, lang: 'de' | 'en', body: string): Snippet => ({ id, category, title, lang, body });

/** Standard-Textbausteine für das FSM. Platzhalter: {{Name}} oder {{Name|Standard}} */
export const DEFAULT_SNIPPETS: Snippet[] = [
  s('std-arrival', 'Einsatz', 'Arrival / start of work', 'en',
    'Arrival on site at {{Uhrzeit}}. Safety briefing completed with {{Ansprechpartner}}. Machine {{Maschinennummer}} handed over for service in {{Zustand|stopped and locked out}} condition.'),
  s('std-maint', 'Wartung', 'Preventive maintenance carried out', 'en',
    'Preventive maintenance carried out on {{Maschine}} (machine no. {{Maschinennummer}}) according to the maintenance plan.\n- Visual inspection of all assemblies\n- Lubrication points serviced\n- Wear parts checked: {{Verschleissteile|no abnormalities}}\n- Safety devices tested: OK\n- Test run with product: OK'),
  s('std-repair', 'Reparatur', 'Fault found and repaired', 'en',
    'Fault: {{Fehlerbild}}\nCause: {{Ursache}}\nAction: {{Massnahme}}\nResult: Machine tested in production. Function OK.'),
  s('std-parts', 'Ersatzteile', 'Spare parts replaced', 'en',
    'Spare parts replaced:\n- {{Teil 1}} (part no. {{Teilenummer 1}}), qty {{Menge 1|1}}\nOld parts {{Altteile|disposed by customer}}.'),
  s('std-order', 'Ersatzteile', 'Spare parts to be ordered', 'en',
    'Spare parts required, not available on site:\n- {{Teil}} (part no. {{Teilenummer}}), qty {{Menge|1}}\nQuotation to be sent to customer. Follow-up visit required after delivery.'),
  s('std-followup', 'Abschluss', 'Follow-up visit required', 'en',
    'Work could not be completed during this visit. Reason: {{Grund}}.\nFollow-up visit required. Estimated time: {{Dauer}}. Customer informed.'),
  s('std-handover', 'Abschluss', 'Handover to customer', 'en',
    'Machine handed over to {{Ansprechpartner}} in operational condition at {{Uhrzeit}}. Work explained to the customer. Customer confirmed proper function.'),
  s('std-training', 'Schulung', 'Operator training', 'en',
    'Operator training carried out for {{Anzahl|2}} participants ({{Teilnehmer}}).\nTopics: {{Themen|operation, format change, cleaning, basic troubleshooting}}.\nDuration: {{Dauer}}.'),
  s('std-wait', 'Einsatz', 'Waiting time (customer side)', 'en',
    'Waiting time from {{Von}} to {{Bis}}. Reason: {{Grund|machine not available / in production}}. Waiting time is chargeable.'),
  s('std-remote', 'Remote', 'Remote support', 'en',
    'Remote support via {{Tool|VPN / Teleservice}} from {{Von}} to {{Bis}}.\nIssue: {{Fehlerbild}}\nAction: {{Massnahme}}\nResult: {{Ergebnis}}'),
  s('de-kurz', 'Einsatz', 'Kurzbericht (deutsch)', 'de',
    'Einsatz bei {{Kunde}}, {{Ort}} an Maschine {{Maschinennummer}}.\nFehlerbild: {{Fehlerbild}}\nUrsache: {{Ursache}}\nMaßnahme: {{Massnahme}}\nErgebnis: Maschine läuft, Funktion i.O.'),
  /* ---------- Best Practice (Ergänzung) ---------- */
  // Inbetriebnahme
  s('bp-install', 'Inbetriebnahme', 'Installation and utilities connected', 'en',
    'Machine {{Maschine}} (machine no. {{Maschinennummer}}) positioned and levelled.\nUtilities connected and checked:\n- Power supply: {{Spannung|400 V / 50 Hz}}, rotating field OK\n- Compressed air: {{Druckluft|6}} bar, dry and oil-free\n- {{Weitere Medien|Cooling water / gas supply}}: {{Status Medien|OK}}\nProtective earth and safety circuits tested. Installation completed.'),
  s('bp-commissioning', 'Inbetriebnahme', 'Commissioning completed', 'en',
    'Commissioning of {{Maschine}} (machine no. {{Maschinennummer}}) completed.\n- Mechanical and electrical checks carried out\n- All safety devices tested and working\n- Test run with customer product: {{Produkt}}\n- Packaging parameters set and saved as recipe "{{Rezept}}"\nMachine ready for production.'),
  s('bp-sat', 'Inbetriebnahme', 'Acceptance test (SAT) / performance test', 'en',
    'Site acceptance test carried out together with {{Ansprechpartner}}.\n- Product / format: {{Produkt}}\n- Output: {{Takte|...}} cycles/min ({{Packungen|...}} packs/min)\n- Test duration: {{Dauer|60 min}}\n- Rejects: {{Ausschuss|0}} packs, seal seam and pack appearance OK\nResult: {{Ergebnis|acceptance criteria met}}. Acceptance protocol signed by the customer.'),
  // Sicherheit
  s('bp-loto', 'Sicherheit', 'Lockout / tagout before work', 'en',
    'Before starting work, the machine was isolated from all energy sources (electrical, pneumatic{{Weitere Energie|, vacuum}}) and secured against restart (lockout/tagout). Zero-energy state verified. Customer site rules followed; work permit {{Arbeitserlaubnis|not required}}.'),
  s('bp-safety-check', 'Sicherheit', 'Safety devices checked after work', 'en',
    'After completion of work all safety devices were checked:\n- Emergency stop buttons: OK\n- Guard door switches / interlocks: OK\n- {{Weitere|Light curtains / two-hand control}}: OK\nAll guards refitted. No bypassed or manipulated safety devices.'),
  s('bp-safety-defect', 'Sicherheit', 'Safety-relevant defect found', 'en',
    'SAFETY-RELEVANT DEFECT: {{Mangel}}\nRisk: {{Gefahr|injury to operators}}.\nThe machine must not be operated until the defect has been corrected. {{Ansprechpartner}} was informed in person at {{Uhrzeit}}{{Massnahme Sofort|; machine switched off and secured}}.\nRecommended action: {{Empfehlung}}.'),
  // Störung / Diagnose
  s('bp-diagnosis', 'Störung', 'Troubleshooting with alarm message', 'en',
    'Fault reported: {{Fehlerbild}}\nAlarm: {{Alarmnummer}} – "{{Alarmtext}}"\nConditions: {{Bedingungen|occurs during production after approx. X cycles}}\nChecks / measurements:\n- {{Messung 1}}\n- {{Messung 2}}\nFinding: {{Befund}}\nCause: {{Ursache}}\nAction: {{Massnahme}}\nResult: Machine tested for {{Testdauer|30 min}} in production. Fault no longer occurs.'),
  s('bp-intermittent', 'Störung', 'Intermittent fault – not reproducible', 'en',
    'Reported fault: {{Fehlerbild}}\nThe fault could not be reproduced during the visit. Machine observed in production for {{Dauer|2 h}} ({{Takte|...}} cycles) without fault.\nChecked: {{Geprueft|connectors, cabling, sensors, alarm history}}.\nAlarm history saved for analysis. Recommendation: customer to note time, product and machine state if the fault occurs again and send a photo of the alarm message.'),
  s('bp-nff', 'Störung', 'No fault found', 'en',
    'Machine checked according to the reported fault "{{Fehlerbild}}". All functions tested; the machine operates as intended. No defect found.\nPossible cause: {{Moegliche Ursache|operating error / incorrect parameter / product variation}}. Customer informed and operators instructed.\nInvoicing according to service contract.'),
  // Reparatur (Verpackungsmaschine)
  s('bp-sealing', 'Reparatur', 'Sealing problem – seal seam', 'en',
    'Fault: leaking / insufficient seal seam on {{Spur|all lanes}}.\nMeasured: sealing temperature {{Siegeltemperatur}} °C (set {{Soll Temperatur}} °C), sealing time {{Siegelzeit}} s, sealing pressure {{Siegeldruck}} bar.\nFinding: {{Befund|sealing plate / silicone rubber worn}}\nAction: {{Massnahme|silicone rubber replaced, sealing station cleaned and parallelism adjusted}}\nResult: seal seam test ({{Test|water bath / dye penetration}}) passed. Packs tight.'),
  s('bp-vacuum', 'Reparatur', 'Vacuum pump / vacuum level', 'en',
    'Vacuum pump {{Pumpe}} serviced.\n- Final vacuum before: {{Vakuum vorher}} mbar, after: {{Vakuum nachher}} mbar\n- Oil change ({{Oel|...}}), exhaust filters {{Filter|replaced}}\n- Vacuum lines and valves checked for leaks\nResult: required vacuum reached within {{Zeit|...}} s. Next oil change due after {{Intervall|500}} operating hours.'),
  s('bp-cutting', 'Reparatur', 'Cutting tools adjusted / replaced', 'en',
    'Cut quality insufficient ({{Fehlerbild|frayed edges / packs not separated}}).\nAction: {{Massnahme|cross-cut and longitudinal knives replaced, cutting pressure and height adjusted}}.\nResult: clean cut on all lanes. Knives in stock at customer: {{Bestand|...}}.'),
  s('bp-film', 'Reparatur', 'Film transport / chain', 'en',
    'Film transport checked.\n- Chain tension: {{Kettenspannung|adjusted}}\n- Clips / grippers: {{Klammern|...}} replaced\n- Film guiding and brake: adjusted\n- Print mark sensor: {{Druckmarke|taught in, register OK}}\nResult: film runs straight, no film tears during {{Testdauer|30 min}} test run.'),
  // Software
  s('bp-software', 'Software', 'Software / PLC update with backup', 'en',
    'Backup of machine software and recipes created before any change ({{Backup Ort|USB stick, copy left with customer}}).\nSoftware updated from version {{Version alt}} to {{Version neu}}. Reason: {{Grund}}.\nFunction test after update: OK. New backup created and handed over to {{Ansprechpartner}}.'),
  s('bp-parameters', 'Software', 'Parameters changed (documented)', 'en',
    'The following parameters were changed in recipe "{{Rezept}}":\n- {{Parameter 1}}: {{Alt 1}} → {{Neu 1}}\n- {{Parameter 2}}: {{Alt 2}} → {{Neu 2}}\nReason: {{Grund}}. Changes saved and explained to the operators.'),
  // Wartung / Format
  s('bp-format', 'Wartung', 'Format change / new tooling', 'en',
    'Format change to {{Format}} carried out (tooling no. {{Werkzeugnummer}}).\n- Forming / sealing / cutting tools installed and aligned\n- Recipe "{{Rezept}}" created and saved\n- Test run: pack geometry, seal seam and cut OK\nOperators instructed on the format change procedure.'),
  s('bp-condition', 'Wartung', 'Machine condition and next maintenance', 'en',
    'Machine condition: {{Zustand|good / acceptable / poor}}.\nWear parts close to limit: {{Verschleissteile|...}}.\nOperating hours: {{Betriebsstunden}} h. Next preventive maintenance recommended in {{Naechste Wartung|6 months / 2,000 h}}.'),
  // Hygiene / Lebensmittelsicherheit
  s('bp-hygiene', 'Hygiene', 'Foreign-body control after work', 'en',
    'After completion of work the product zone was cleaned. Tool and parts check carried out: all tools, screws and removed parts accounted for – no loose parts or foreign bodies left in the machine or product area. Food-grade lubricants used ({{Schmierstoff|NSF H1}}). Machine released to the customer for cleaning / production.'),
  s('bp-glass', 'Hygiene', 'Glass / hard plastic breakage check', 'en',
    'Glass and hard plastic parts in the work area checked before and after work: no breakage. {{Ergebnis|No contamination risk identified.}}'),
  // Garantie
  s('bp-warranty', 'Garantie', 'Warranty claim', 'en',
    'Warranty case: {{Teil}} (part no. {{Teilenummer}}, serial no. {{Seriennummer|...}}) failed after {{Laufzeit|...}}.\nFailure: {{Fehlerbild}}. No signs of misuse or external damage.\nPart replaced. Defective part {{Ruecksendung|returned with RMA no. ...}} for analysis.'),
  s('bp-not-warranty', 'Garantie', 'Not covered by warranty', 'en',
    'The reported damage is not covered by warranty. Cause: {{Ursache|normal wear / operating error / external damage / missing maintenance}}.\nWork carried out is chargeable. Customer ({{Ansprechpartner}}) informed before work started.'),
  // Kunde / Kommunikation
  s('bp-recommend', 'Abschluss', 'Recommendations (prioritised)', 'en',
    'Recommendations:\n1. HIGH – {{Empfehlung hoch}}\n2. MEDIUM – {{Empfehlung mittel}}\n3. LOW – {{Empfehlung niedrig}}\nQuotation for recommended parts / work {{Angebot|to be sent}}.'),
  s('bp-open-items', 'Abschluss', 'Open items', 'en',
    'Open items:\n- {{Punkt 1}} – responsible: {{Verantwortlich 1|customer}} – by {{Termin 1}}\n- {{Punkt 2}} – responsible: {{Verantwortlich 2|MULTIVAC}} – by {{Termin 2}}'),
  s('bp-declined', 'Kunde', 'Customer declined recommended work', 'en',
    'Recommended work "{{Empfehlung}}" was declined by the customer ({{Ansprechpartner}}). Possible consequences ({{Folgen|further wear, unplanned downtime}}) were explained. Responsibility for continued operation remains with the customer.'),
  s('bp-not-ready', 'Einsatz', 'Machine not available on arrival', 'en',
    'On arrival at {{Uhrzeit}} the machine was not available for service ({{Grund|in production / not cleaned / no operator present}}). Waiting time from {{Von}} to {{Bis}}. Customer informed that waiting time is chargeable.'),
  s('bp-missing-parts', 'Ersatzteile', 'Work stopped – parts missing', 'en',
    'Work could not be completed because {{Teil}} (part no. {{Teilenummer}}) was not available on site. Machine left in {{Zustand|operational condition with restrictions: ...}}.\nParts ordered on {{Datum}}, expected delivery {{Lieferung}}. Follow-up visit to be scheduled.'),
  // Deutsche Fassungen
  s('de-inbetriebnahme', 'Inbetriebnahme', 'Inbetriebnahme abgeschlossen (deutsch)', 'de',
    'Inbetriebnahme der Maschine {{Maschine}} (Maschinennr. {{Maschinennummer}}) abgeschlossen.\n- Mechanische und elektrische Prüfung durchgeführt\n- Alle Schutzeinrichtungen geprüft und funktionsfähig\n- Testlauf mit Kundenprodukt: {{Produkt}}\n- Parameter als Rezept „{{Rezept}}“ gespeichert\nMaschine produktionsbereit an {{Ansprechpartner}} übergeben.'),
  s('de-stoerung', 'Störung', 'Störungsbehebung (deutsch)', 'de',
    'Gemeldete Störung: {{Fehlerbild}}\nAlarm: {{Alarmnummer}} – „{{Alarmtext}}“\nBefund: {{Befund}}\nUrsache: {{Ursache}}\nMaßnahme: {{Massnahme}}\nErgebnis: Maschine {{Testdauer|30 min}} in Produktion getestet, Störung tritt nicht mehr auf.'),
  s('de-sicherheit', 'Sicherheit', 'Schutzeinrichtungen geprüft (deutsch)', 'de',
    'Nach Abschluss der Arbeiten wurden alle Schutzeinrichtungen geprüft (Not-Halt, Schutztürschalter, {{Weitere|Lichtgitter}}): i. O. Alle Verkleidungen wieder montiert, keine Schutzeinrichtung überbrückt.'),
  s('de-hygiene', 'Hygiene', 'Fremdkörperkontrolle (deutsch)', 'de',
    'Produktbereich nach den Arbeiten gereinigt. Werkzeug- und Teilekontrolle durchgeführt: alle Werkzeuge, Schrauben und ausgebauten Teile vollständig – keine losen Teile oder Fremdkörper in Maschine bzw. Produktbereich. Lebensmitteltaugliche Schmierstoffe verwendet ({{Schmierstoff|NSF H1}}).'),
  s('de-uebergabe', 'Abschluss', 'Übergabe an den Kunden (deutsch)', 'de',
    'Maschine um {{Uhrzeit}} betriebsbereit an {{Ansprechpartner}} übergeben. Durchgeführte Arbeiten erläutert, Funktion vom Kunden bestätigt.\nEmpfehlung: {{Empfehlung|keine}}.'),
];

/** IDs der Best-Practice-Ergänzung (werden auf bestehenden Geräten einmalig nachgetragen) */
export const BEST_PRACTICE_IDS = DEFAULT_SNIPPETS.filter((x) => x.id.startsWith('bp-') || ['de-inbetriebnahme', 'de-stoerung', 'de-sicherheit', 'de-hygiene', 'de-uebergabe'].includes(x.id)).map((x) => x.id);
