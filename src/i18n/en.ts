/** Englische Oberfläche: deutscher Text ⇒ englischer Text. „{}“ steht für einen veränderlichen Teil (Zahl, Name …), „{0}“, „{1}“ ändern die Reihenfolge. */
const DICT = String.raw`
Sonntag ⇒ Sunday
Montag ⇒ Monday
Dienstag ⇒ Tuesday
Mittwoch ⇒ Wednesday
Donnerstag ⇒ Thursday
Freitag ⇒ Friday
Samstag ⇒ Saturday
{} Termine importiert ⇒ {} appointments imported
Kalender ⇒ Calendar
FSM abgleichen ⇒ Sync FSM
Import .ics ⇒ Import .ics
Export .ics ⇒ Export .ics
+ Termin ⇒ + Appointment
Urlaub ⇒ Vacation
Tage übrig ⇒ days left
Anspruch ⇒ Entitlement
Übertrag ⇒ Carry-over
Resturlaub aus {} bearbeiten ⇒ Edit remaining vacation from {}
Genommen ⇒ Taken
Geplant ⇒ Planned
+ Urlaub eintragen ⇒ + Add vacation
Vorheriger Monat ⇒ Previous month
Nächster Monat ⇒ Next month
Heute ⇒ Today
Filter ⇒ Filter
Alle Typen ⇒ All types
· {} (arbeitsfrei) ⇒ · {} (day off)
Keine Termine. Doppelklick auf einen Tag legt einen Termin an. ⇒ No appointments. Double-click a day to add one.
· ganztägig ⇒ · all day
Feiertage ⇒ Public holidays
arbeitsfreie Tage ⇒ days off
+ 2 halbe ⇒ + 2 half days
· fällt aufs Wochenende ⇒ · falls on a weekend
½ Urlaubstag wird automatisch abgezogen ⇒ ½ vacation day is deducted automatically
kein Arbeitstag – kein Abzug ⇒ not a working day – no deduction
Mariä Himmelfahrt (15.08.) gilt in Gemeinden mit überwiegend katholischer Bevölkerung – das ist der Großteil Bayerns. Das Augsburger Friedensfest (08.08.) gilt nur im Stadtgebiet Augsburg und ist nicht eingetragen. ⇒ Assumption Day (15 Aug) applies in municipalities with a mainly Catholic population – most of Bavaria. The Augsburg Peace Festival (8 Aug) applies only in the city of Augsburg and is not included.
Termin bearbeiten ⇒ Edit appointment
Neuer Termin ⇒ New appointment
Löschen ⇒ Delete
→ Bericht anlegen ⇒ → Create report
Abbrechen ⇒ Cancel
Speichern ⇒ Save
Einsatz ⇒ Service call
· Serviceauftrag {} ⇒ · Service order {}
Titel ⇒ Title
z. B. Wartung Tiefziehmaschine ⇒ e.g. maintenance thermoforming machine
Ganztägig ⇒ All day
Beginn ⇒ Start
Ende ⇒ End
Kunde ⇒ Customer
Maschine / Nr. ⇒ Machine / no.
Ort / Adresse ⇒ Place / address
In Karten öffnen ↗ ⇒ Open in Maps ↗
Notizen ⇒ Notes
Resturlaub aus {} ⇒ Remaining vacation from {}
Übertragene Tage in {} ⇒ Days carried over into {}
In halben Tagen, z. B. 4,5 ⇒ In half days, e.g. 4.5
Bitte 0 bis 100 in halben Tagen eingeben, z. B. 4,5 ⇒ Please enter 0 to 100 in half days, e.g. 4.5
Rest aus ⇒ Remainder from
übernehmen: ⇒ apply:
Tage ⇒ days
Berechnet aus den in TechDesk eingetragenen Urlaubstagen von ⇒ Calculated from the vacation days entered in TechDesk for
Hinweis: Übertragener Urlaub verfällt je nach Firmenregelung (gesetzlich meist zum 31.03.). Am besten den Wert aus der Lohnabrechnung oder dem Personalportal übernehmen. ⇒ Note: carried-over vacation expires according to company rules (by law usually on 31 March). Best take the value from your payslip or the HR portal.
Firmen-Login öffnen ↗ ⇒ Open company login ↗
Concur: {}↓ {} Abrechnungen, {} gebuchte Reisen{} ⇒ Concur: {}↓ {} expense reports, {} booked trips{}
↑ {} gesendet · ⇒ ↑ {} sent ·
· {} nicht gesendet ({}) ⇒ · {} not sent ({})
Concur abgleichen ⇒ Sync Concur
Abgleich läuft … ⇒ Syncing …
· gebucht ⇒ · booked
Abrechnung ⇒ Expense report
· {} in Concur ⇒ · {} in Concur
Stand ⇒ Status
Noch keine Abrechnung in Concur. „Senden“ legt sie an und überträgt Belege (mit Foto) und Kilometer. ⇒ No expense report in Concur yet. “Send” creates it and transfers receipts (with photo) and mileage.
Buchung aus Concur Travel – Termine, Hotel und Buchungsnummern kommen von dort. ⇒ Booking from Concur Travel – dates, hotel and booking numbers come from there.
Abrechnung ist ⇒ Expense report is
– Änderungen nur noch in Concur. ⇒ – changes only in Concur now.
Concur: {} übertragen{} ⇒ Concur: {} transferred{}
· {} fehlgeschlagen ({}) ⇒ · {} failed ({})
Wird gesendet … ⇒ Sending …
↑ An Concur senden ({}) ⇒ ↑ Send to Concur ({})
✓ Alles in Concur ⇒ ✓ All in Concur
Verpflegungspauschalen berechnet Concur selbst nach Firmenrichtlinie. ⇒ Concur calculates meal allowances itself according to company policy.
Verbindung ⇒ Connection
Demo – Testdaten für Präsentationen ⇒ Demo – test data for presentations
Live – über die Plattform der IT ⇒ Live – via the IT platform
(noch nicht eingerichtet) ⇒ (not set up yet)
Zeigt den Abgleich mit erfundenen Daten: eine gebuchte Reise, eine bezahlte Abrechnung, eigene Belege an Concur. ⇒ Shows the sync with made-up data: a booked trip, a paid expense report, your own receipts sent to Concur.
Anmeldung mit deinem Firmen-Login. Die Verbindung betreibt die IT – es gibt keinen TechDesk-Server. ⇒ Sign in with your company login. IT runs the connection – there is no TechDesk server.
Reisekosten werden wie bisher direkt in Concur erfasst. ⇒ Travel expenses are entered directly in Concur as before.
Aus Concur: ⇒ From Concur:
gebuchte Reisen (Flug, Bahn, Hotel, Mietwagen) und der Status deiner Abrechnungen. ⇒ booked trips (flight, train, hotel, rental car) and the status of your expense reports.
An Concur: ⇒ To Concur:
Reise als Abrechnung, Belege mit Foto, Kilometer mit dem Privat-PKW. ⇒ trip as expense report, receipts with photo, mileage with your private car.
Bleibt in Concur: ⇒ Stays in Concur:
Einreichen, Genehmigung, Verpflegungspauschalen und Auszahlung. ⇒ submission, approval, meal allowances and payout.
Zuletzt abgeglichen: ⇒ Last synced:
Concur-Verknüpfungen entfernt ({} gebuchte Reisen) ⇒ Concur links removed ({} booked trips)
Concur-Daten vom Gerät entfernen ⇒ Remove Concur data from device
Wissen & Handbücher ⇒ Knowledge & manuals
Öffnen ↗ ⇒ Open ↗
Suchen, z. B. R 245 Siegelstation ⇒ Search, e.g. R 245 sealing station
In Confluence suchen ⇒ Search in Confluence
Suchen ⇒ Search
OneDrive: Suche gestartet ⇒ OneDrive: search started
„{}“ kopiert – in OneDrive ins Suchfeld einfügen ⇒ “{}” copied – paste it into the OneDrive search box
OneDrive geöffnet – Begriff bitte dort eintippen ⇒ OneDrive opened – please type the term there
Meine Dateien ⇒ My files
Datei suchen, z. B. Abnahmeprotokoll ⇒ Search file, e.g. acceptance report
In OneDrive suchen ⇒ Search in OneDrive
„Suchen“ kopiert den Begriff und öffnet dein OneDrive – dort ins Suchfeld oben einfügen. ⇒ “Search” copies the term and opens your OneDrive – paste it into the search box at the top.
In Confluence suchen: ⇒ Search in Confluence:
Verlinkung zu eurem Confluence – Anmeldung wie gewohnt mit dem Firmen-Login. TechDesk speichert keine Zugangsdaten. Auf dem Handy öffnen sich die Links in der Confluence-App, wenn sie installiert ist. ⇒ Link to your Confluence – sign in as usual with your company login. TechDesk stores no credentials. On a phone the links open in the Confluence app if it is installed.
Confluence-Adresse ⇒ Confluence address
Confluence-Adresse entfernt ⇒ Confluence address removed
Bitte eine https-Adresse eingeben ⇒ Please enter an https address
Confluence-Adresse gespeichert ⇒ Confluence address saved
Danach: Suche auf der Startseite und „In Confluence suchen“ bei Einsätzen und Berichten. ⇒ Then: search on the home page and “Search in Confluence” on service calls and reports.
Lieblingsseiten ⇒ Favourite pages
Entfernen ⇒ Remove
Titel und https-Link angeben (Link in Confluence über „Teilen → Link kopieren“) ⇒ Enter title and https link (in Confluence via “Share → Copy link”)
Titel, z. B. Service-Handbücher ⇒ Title, e.g. service manuals
+ Hinzufügen ⇒ + Add
Kachel „OneDrive“ mit Suchleiste auf der Startseite. Anmeldung wie gewohnt mit dem Firmenkonto (Microsoft 365). Auf dem Handy öffnet sich die OneDrive-App, wenn sie installiert ist. ⇒ “OneDrive” tile with search bar on the home page. Sign in as usual with your company account (Microsoft 365). On a phone the OneDrive app opens if it is installed.
OneDrive-Adresse ⇒ OneDrive address
OneDrive-Button ausgeblendet ⇒ OneDrive button hidden
OneDrive-Adresse gespeichert ⇒ OneDrive address saved
Standard: Multivac-OneDrive (SharePoint). Leer lassen blendet die Kachel aus. ⇒ Default: Multivac OneDrive (SharePoint). Leave empty to hide the tile.
Jenkins – Maschinen-Simulation ⇒ Jenkins – machine simulation
Button „Simulation“ im Schnellzugriff der Startseite (Simu-Archiv erstellen). Nur im Firmennetz erreichbar – Multivac-Laptop, Firmen-WLAN oder VPN. Anmeldung wie gewohnt in Jenkins. ⇒ “Simulation” button in the home page quick access (create simulation archive). Only reachable in the company network – Multivac laptop, company Wi-Fi or VPN. Sign in to Jenkins as usual.
Jenkins-Adresse ⇒ Jenkins address
Simulations-Button ausgeblendet ⇒ Simulation button hidden
Bitte eine https-Adresse oder einen internen Rechnernamen eingeben ⇒ Please enter an https address or an internal host name
Jenkins-Adresse gespeichert ⇒ Jenkins address saved
Leer lassen blendet den Button aus. ⇒ Leave empty to hide the button.
Such-Link (optional) ⇒ Search link (optional)
Such-Link entfernt ⇒ Search link removed
https-Adresse mit {q} an der Stelle des Suchbegriffs eingeben ⇒ Enter an https address with {q} in place of the search term
Such-Link gespeichert ⇒ Search link saved
Wenn eingetragen, startet die Suche direkt. ⇒ If set, the search starts directly.
steht für den Suchbegriff. ⇒ stands for the search term.
Visum {} ⇒ Visa {}
Reisepass {} ⇒ Passport {}
Bitte ein Foto oder eine PDF hochladen ⇒ Please upload a photo or a PDF
Datei wird gelesen ⇒ Reading file
{} erkannt{} ⇒ {} recognised{}
– bitte Daten prüfen ⇒ – please check the data
{} Impfungen erkannt – bitte prüfen ⇒ {} vaccinations recognised – please check
Keine maschinenlesbare Zone gefunden – bitte Daten ergänzen ⇒ No machine-readable zone found – please complete the data
gültig bis ⇒ valid until
kein Ablaufdatum ⇒ no expiry date
Reisedokumente ⇒ Travel documents
📷 Fotografieren ⇒ 📷 Take photo
Foto / PDF hochladen ⇒ Upload photo / PDF
Alles läuft auf deinem Gerät – nichts wird hochgeladen. Das erste Mal dauert es etwas länger. ⇒ Everything runs on your device – nothing is uploaded. The first time takes a little longer.
Für deine nächsten Reisen ⇒ For your next trips
Reisepass, Personalausweis, Visa oder Impfpass fotografieren oder als PDF hochladen. TechDesk liest Nummer und Ablaufdatum selbst aus und erinnert dich rechtzeitig – bei Reisen auch an die 6-Monats-Regel. ⇒ Take a photo of your passport, ID card, visas or vaccination card or upload them as PDF. TechDesk reads the number and expiry date itself and reminds you in time – for trips also of the 6-month rule.
Pass & Ausweis ⇒ Passport & ID
Visa & Reisegenehmigungen ⇒ Visas & travel authorisations
Impfungen ⇒ Vaccinations
Noch keine Impfungen eingetragen. Impfpass öffnen und Impfungen ergänzen. ⇒ No vaccinations entered yet. Open the vaccination card and add vaccinations.
Impfung ⇒ Vaccination
fällig seit ⇒ due since
Auffrischung als Richtwert (z. B. Tetanus/Diphtherie alle 10 Jahre). Vor Fernreisen mit Hausarzt oder Reisemedizin abklären. ⇒ Booster as a guideline (e.g. tetanus/diphtheria every 10 years). Check with your doctor or a travel clinic before long-haul trips.
Impfpass ⇒ Vaccination card
öffnen ⇒ open
Sonstiges ⇒ Other
Die Dokumente bleiben nur auf diesem Gerät und sind nicht in der Sicherungsdatei enthalten. Löschen: einzeln hier oder alles unter Einstellungen → Daten & Sicherung. ⇒ The documents stay on this device only and are not included in the backup file. Delete: one by one here or all under Settings → Data & backup.
Dokument ansehen ⇒ View document
Schließen ⇒ Close
Dokument ⇒ Document
Dokument gespeichert ⇒ Document saved
Dokument prüfen ⇒ Check document
Dokument von diesem Gerät löschen? ⇒ Delete document from this device?
Automatisch erkannt (gelb markiert) – bitte mit dem Dokument vergleichen. ⇒ Recognised automatically (highlighted in yellow) – please compare with the document.
Bezeichnung ⇒ Name
Zielland ⇒ Destination country
Ausstellendes Land ⇒ Issuing country
Dokumentnummer ⇒ Document number
Inhaber ⇒ Holder
Gültig ab ⇒ Valid from
Gültig bis ⇒ Valid until
Notiz ⇒ Note
z. B. Einreisen: mehrfach, max. 90 Tage ⇒ e.g. entries: multiple, max. 90 days
Nichts erkannt – handschriftliche Einträge kann die Texterkennung oft nicht lesen. Impfungen hier ergänzen. ⇒ Nothing recognised – text recognition often cannot read handwritten entries. Add vaccinations here.
Datum ⇒ Date
Tag ⇒ Day
Auffrischen bis ⇒ Booster by
+ Impfung ⇒ + Vaccination
Spalten: Impfung · Datum · auffrischen bis (Richtwert wird vorgeschlagen). ⇒ Columns: vaccination · date · booster by (a guideline is suggested).
Seiten ⇒ Pages
Seite {} ⇒ Page {}
Seite entfernen ⇒ Remove page
Seite ⇒ Page
SAP FSM · Demo-Modus ⇒ SAP FSM · demo mode
Einsätze und Zeiten sind Testdaten ⇒ Service calls and times are test data
Einstellungen ⇒ Settings
↑ {} an FSM gesendet · ⇒ ↑ {} sent to FSM ·
FSM: {}↓ {} Einsätze, {} Zeitbuchungen{} ⇒ FSM: {}↓ {} service calls, {} time bookings{}
Mit FSM abgleichen ⇒ Sync with FSM
Abgleich in beide Richtungen ⇒ Two-way sync
Meine FSM-Einsätze ⇒ My FSM service calls
Abgleichen ⇒ Sync
Noch nicht abgeglichen. Tippe auf „Abgleichen“. ⇒ Not synced yet. Tap “Sync”.
· Masch. ⇒ · Mach.
Bericht ⇒ Report
{} Einsätze und {} Zeitbuchungen aus FSM entfernt ⇒ {} service calls and {} time bookings from FSM removed
Live – in der SAP-FSM-App ⇒ Live – in the SAP FSM app
(nur in FSM geöffnet) ⇒ (only when opened in FSM)
Zeigt den Abgleich in beide Richtungen: Einsätze und Zeiten aus FSM, eigene Zeiten, Notizen und Berichte zurück an FSM. Alle Daten sind erfunden. ⇒ Shows the two-way sync: service calls and times from FSM, your own times, notes and reports back to FSM. All data is made up.
Abgleich in beide Richtungen mit deiner FSM-Anmeldung und deinen FSM-Rechten – automatisch beim Öffnen. Kein TechDesk-Server, kein eigenes Konto. ⇒ Two-way sync with your FSM login and FSM permissions – automatically on opening. No TechDesk server, no separate account.
Die App arbeitet ohne FSM. Berichtstexte werden per Kopieren übertragen. ⇒ The app works without FSM. Report texts are transferred by copying.
Aus FSM: ⇒ From FSM:
Einsätze (Termine, Kunde, Maschine, Status) und deine Zeitbuchungen. ⇒ service calls (dates, customer, machine, status) and your time bookings.
An FSM: ⇒ To FSM:
Zeiteinträge mit zugeordnetem Einsatz, Titel und Notizen von Einsätzen, Berichte als Anhang. ⇒ time entries with their service call, titles and notes of service calls, reports as attachment.
Bleibt in SAP/FSM: ⇒ Stays in SAP/FSM:
Anlegen und Planen der Aufträge (Innendienst, Vorgesetzte) und der Abschluss. ⇒ creating and scheduling orders (back office, managers) and closing them.
FSM-Daten vom Gerät entfernen ⇒ Remove FSM data from device
An FSM-Einsatz {} gesendet{} ⇒ Sent to FSM service call {}{}
✓ An FSM gesendet ⇒ ✓ Sent to FSM
↗ An FSM senden ⇒ ↗ Send to FSM
FSM-Einsatz wählen ⇒ Choose FSM service call
Keine Einsätze. Zuerst mit FSM abgleichen. ⇒ No service calls. Sync with FSM first.
Guten Morgen ⇒ Good morning
Hallo ⇒ Hello
Guten Abend ⇒ Good evening
· KW ⇒ · CW
Heute: {} ⇒ Today: {}
Heute keine Termine eingetragen. ⇒ No appointments today.
Arbeitszeit für heute eintragen ⇒ Enter today's working time
Arbeitszeit eintragen ⇒ Enter working time
für heute ⇒ for today
Diese Woche ⇒ This week
Soll ⇒ Target
Gleitzeitkonto ⇒ Flexitime balance
Stand · antippen zum Anpassen ⇒ Balance · tap to adjust
Urlaub: {} von {} Tagen frei ⇒ Vacation: {} of {} days left
{} genommen · {} verplant ⇒ {} taken · {} planned
verplant · ⇒ planned ·
· inkl. {} Übertrag ⇒ · incl. {} carry-over
Termine ⇒ Appointments
in den nächsten 14 Tagen ⇒ in the next 14 days
Reisen ⇒ Travel
Nächste 14 Tage ⇒ Next 14 days
Alle {} ⇒ All {}
Keine Termine. ⇒ No appointments.
Zuletzt bearbeitet ⇒ Recently edited
Berichte ⇒ Reports
Noch keine Serviceberichte. ⇒ No service reports yet.
Ohne Titel ⇒ Untitled
Projekt {} ⇒ Project {}
Neuer Bericht ⇒ New report
Anstehende Reisen ⇒ Upcoming trips
{} ist abgelaufen ⇒ {} has expired
{}: {} (bis {}) ⇒ {}: {} (until {})
Impfung {} auffrischen (fällig seit {}) ⇒ Renew vaccination {} (due since {})
Angemeldet als {} ⇒ Signed in as {}
Anmeldung abgebrochen: ⇒ Sign-in cancelled:
✉ Bei Microsoft anmelden ⇒ ✉ Sign in with Microsoft
Postfach wird geprüft … ⇒ Checking mailbox …
✉ Postfach prüfen ⇒ ✉ Check mailbox
Aus E-Mail ⇒ From email
Postfach-Import (Tickets) ⇒ Mailbox import (tickets)
Flugtickets und Reisepläne vom Reisebüro werden aus Outlook gelesen und unter Reisen eingetragen: Flüge, Termine, Zielort, Buchungscode und Hotel. ⇒ Flight tickets and itineraries from the travel agency are read from Outlook and added under Travel: flights, dates, destination, booking code and hotel.
Demo – zwei Beispiel-Mails eines Reisebüros ⇒ Demo – two sample emails from a travel agency
Live – Outlook (Microsoft 365) ⇒ Live – Outlook (Microsoft 365)
– IT muss TechDesk freigeben ⇒ – IT must approve TechDesk
Zeigt den Import mit erfundenen Mails von {}: Istanbul und Chicago. ⇒ Shows the import with made-up emails from {}: Istanbul and Chicago.
Anmeldung mit deinem Microsoft-Firmenkonto. Gelesen werden nur E-Mails der unten eingetragenen Absender. ⇒ Sign in with your Microsoft company account. Only emails from the senders entered below are read.
Reisen werden wie bisher von Hand angelegt. ⇒ Trips are created by hand as before.
Absender des Reisebüros ⇒ Travel agency senders
z. B. @reisebuero.de, tickets@airline.com ⇒ e.g. @travelagency.com, tickets@airline.com
Adressen oder Domains, durch Komma getrennt. Leer: nur E-Mails mit „E-Ticket“, „Reiseplan“ oder „Itinerary“ im Betreff. ⇒ Addresses or domains, separated by commas. Empty: only emails with “E-Ticket”, “Reiseplan” or “Itinerary” in the subject.
Noch nicht eingerichtet: Die IT muss TechDesk in Microsoft Entra ID registrieren (Recht „Mail.Read“). Anleitung für die IT: ⇒ Not set up yet: IT must register TechDesk in Microsoft Entra ID (permission “Mail.Read”). Guide for IT:
im Projekt. ⇒ in the project.
Gelesen: ⇒ Read:
nur E-Mails des Reisebüros der letzten 45 Tage, inklusive PDF-Anhänge. ⇒ only emails from the travel agency from the last 45 days, including PDF attachments.
Gespeichert: ⇒ Stored:
nur die erkannten Reisedaten auf diesem Gerät – keine E-Mails, kein Server. ⇒ only the recognised travel data on this device – no emails, no server.
Bitte prüfen: ⇒ Please check:
Kunde und Hotel ergänzen, Zeiten mit dem Ticket vergleichen. ⇒ add customer and hotel, compare times with the ticket.
Angemeldet als ⇒ Signed in as
Nicht angemeldet ⇒ Not signed in
Zuletzt geprüft: ⇒ Last checked:
Bei Microsoft anmelden ⇒ Sign in with Microsoft
Vom Postfach abgemeldet ⇒ Signed out of mailbox
Abmelden ⇒ Sign out
Demo-Mails können erneut importiert werden ⇒ Demo emails can be imported again
Demo-Mails zurücksetzen ⇒ Reset demo emails
Für die IT: App-Registrierung ⇒ For IT: app registration
Anwendungs-ID (Client-ID) ⇒ Application ID (client ID)
Verzeichnis-ID (Tenant) ⇒ Directory ID (tenant)
Umleitungs-URI (Typ „Single-Page-Anwendung“): ⇒ Redirect URI (type “Single-page application”):
Servicekarte Vorderseite ⇒ Service card front
Servicekarte hinzufügen ⇒ Add service card
Servicekarte Rückseite ⇒ Service card back
Foto der Rückseite unter „Karte bearbeiten“ hinzufügen ⇒ Add a photo of the back under “Edit card”
Karte bearbeiten ⇒ Edit card
+ Servicekarte ⇒ + Service card
Karte umdrehen ⇒ Flip card
Servicekartennummer kopiert ⇒ Service card number copied
Kopieren nicht möglich ⇒ Copying not possible
Nummer kopieren ⇒ Copy number
Nummer verbergen ⇒ Hide number
Nummer zeigen ⇒ Show number
Vorderseite zuschneiden ⇒ Crop front
Rückseite zuschneiden ⇒ Crop back
Verwerfen ⇒ Discard
Übernehmen ⇒ Apply
Ecken auf die Kartenkanten ziehen – das Bild wird gerade gerückt. ⇒ Drag the corners onto the card edges – the image is straightened.
↻ Drehen ⇒ ↻ Rotate
Ganzes Bild ⇒ Whole image
📷 Foto ⇒ 📷 Photo
Galerie ⇒ Gallery
Miles & More Servicekarte ⇒ Miles & More service card
Servicekarte von diesem Gerät entfernen? ⇒ Remove service card from this device?
Karte entfernen ⇒ Remove card
Servicekarte gespeichert ⇒ Service card saved
Ausrichtung ⇒ Orientation
Hochkant ⇒ Portrait
Quer ⇒ Landscape
Servicekartennummer (optional) ⇒ Service card number (optional)
Name auf der Karte ⇒ Name on the card
Status gültig bis ⇒ Status valid until
Vorderseite ⇒ Front
Rückseite ⇒ Back
Link (App/Website) ⇒ Link (app/website)
Stern ⇒ Star
Buch ⇒ Book
Ordner ⇒ Folder
Wolke ⇒ Cloud
Werkzeug ⇒ Tool
Weltkugel ⇒ Globe
Karte ⇒ Map
Kopie ⇒ Copy
Flugzeug ⇒ Plane
Kurve ⇒ Curve
Adresse einrichten ⇒ Set up address
Schnellzugriff ⇒ Quick access
Standard-Schnellzugriff wiederhergestellt ⇒ Default quick access restored
Fertig ⇒ Done
Anpassen ⇒ Customise
eigener Link ⇒ custom link
{} nach vorn ⇒ {} forward
{} nach hinten ⇒ {} back
{} bearbeiten ⇒ Edit {}
{} entfernen ⇒ Remove {}
„{}“ entfernt ⇒ “{}” removed
Schnellzugriff hinzufügen ⇒ Add quick access
Hinzufügen ⇒ Add
Link oder Bereich ⇒ Link or section
„{}“ geändert ⇒ “{}” changed
„{}“ hinzugefügt ⇒ “{}” added
Link bearbeiten ⇒ Edit link
Eigener Link ⇒ Custom link
TechDesk-Bereich ⇒ TechDesk section
Steht fett auf der Kachel ⇒ Shown in bold on the tile
z. B. Ersatzteilshop ⇒ e.g. spare parts shop
Beschreibung ⇒ Description
Optional, kleine Zeile darunter ⇒ Optional, small line below
z. B. Teile bestellen ⇒ e.g. order parts
https-Adresse oder interner Rechner (z. B. muwo-…:8080) ⇒ https address or internal host (e.g. muwo-…:8080)
Bitte eine https-Adresse eingeben. „http“ ist nur für interne Rechner ohne Punkt im Namen erlaubt. ⇒ Please enter an https address. “http” is only allowed for internal hosts without a dot in the name.
Symbol ⇒ Icon
Vorschau ⇒ Preview
Alle TechDesk-Bereiche sind schon im Schnellzugriff. ⇒ All TechDesk sections are already in quick access.
Adresse in den Einstellungen fehlt ⇒ Address missing in settings
Graustufen ⇒ Greyscale
Farbe ⇒ Colour
Seite {} zuschneiden ⇒ Crop page {}
Wird verarbeitet … ⇒ Processing …
Seite übernehmen ⇒ Use page
Ecken auf die Belegkanten ziehen. Das Bild wird gerade gerückt und wie ein Scan aufbereitet. ⇒ Drag the corners onto the receipt edges. The image is straightened and processed like a scan.
Kanten erkennen ⇒ Detect edges
Beleg scannen ⇒ Scan receipt
Als PDF speichern ({} {}) ⇒ Save as PDF ({} {})
📷 Foto aufnehmen ⇒ 📷 Take photo
Aus Galerie ⇒ From gallery
PDF / Word hochladen ⇒ Upload PDF / Word
PDF ansehen ⇒ View PDF
Bild wird geladen … ⇒ Loading image …
Noch keine Seite. Beleg auf eine dunkle Unterlage legen und fotografieren – die Kanten werden automatisch erkannt. ⇒ No page yet. Place the receipt on a dark surface and take a photo – the edges are detected automatically.
Nach vorn ⇒ Move forward
Aufnahme ⇒ Capture
Vorschau im Vollbild ⇒ Full-screen preview
Servicebericht ⇒ Service report
Verkleinern ⇒ Zoom out
Breite ⇒ Width
Vergrößern ⇒ Zoom in
Thema ⇒ Topic
Zustand beim Eintreffen ⇒ Initial situation
Information an Helpdesk ⇒ Information for helpdesk
Bemerkungen des Kunden ⇒ Customer remarks
Abschluss ⇒ Conclusion
Arbeit ⇒ Work
Maßnahme ⇒ Action
Problem ⇒ Problem
Offener Punkt ⇒ Open item
Zusammenfassung ⇒ Summary
Text ⇒ Text
Ursache ⇒ Cause
Lösung ⇒ Solution
Maßnahmen ⇒ Actions
Ergebnis ⇒ Result
Alles ist übersetzt ⇒ Everything is translated
Auftrag kopiert – in Copilot einfügen ⇒ Request copied – paste it into Copilot
Kopieren nicht möglich – bitte Text unten markieren und kopieren ⇒ Copying not possible – please select and copy the text below
Keine Übersetzung erkannt – bitte die ganze Antwort von Copilot einfügen (mit [[1]], [[2]] …) ⇒ No translation recognised – please paste Copilot's whole answer (with [[1]], [[2]] …)
{} Abschnitte übersetzt ⇒ {} sections translated
{} von {} Abschnitten übernommen – Rest bitte erneut übersetzen ⇒ {} of {} sections applied – please translate the rest again
Übersetzung ins Englische ⇒ Translation into English
{} / {} übersetzt ⇒ {} / {} translated
Du schreibst auf Deutsch. FSM-Text, PDF und PowerPoint entstehen auf Englisch. Übersetzt wird mit Microsoft Copilot (Firmenkonto) – geänderte Abschnitte werden beim nächsten Mal neu übersetzt. ⇒ You write in German. FSM text, PDF and PowerPoint are produced in English. Microsoft Copilot (company account) translates – changed sections are translated again next time.
1. Mit Copilot übersetzen ({}) ⇒ 1. Translate with Copilot ({})
✓ Alles übersetzt ⇒ ✓ Everything translated
Alles neu übersetzen ⇒ Translate everything again
Übersetzung ausblenden ⇒ Hide translation
Übersetzung prüfen ⇒ Check translation
Copilot ist geöffnet und der Auftrag kopiert. ⇒ Copilot is open and the request is copied.
In Copilot einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen) und senden. Dann die ⇒ Paste into Copilot (PC: Ctrl+V · phone: tap the field → Paste) and send. Then copy the
ganze Antwort ⇒ whole answer
kopieren und hier einfügen: ⇒ and paste it here:
Antwort von Copilot ⇒ Answer from Copilot
2. Übersetzung übernehmen ⇒ 2. Apply translation
Einfügen bitte von Hand (lange ins Feld tippen) ⇒ Please paste by hand (long-press the field)
Aus Zwischenablage einfügen ⇒ Paste from clipboard
Auftrag erneut kopiert ⇒ Request copied again
Auftrag nochmal kopieren ⇒ Copy request again
· veraltet ⇒ · outdated
· fehlt ⇒ · missing
Übersetzung {} ⇒ Translation {}
Serviceberichte ⇒ Service reports
Neuer Bericht → Kopf mit Kunde, Maschine, Zeitraum → Texte und Fotos ergänzen → als PDF, PowerPoint oder FSM-Text exportieren ⇒ New report → header with customer, machine, period → add texts and photos → export as PDF, PowerPoint or FSM text
+ Neuer Bericht ⇒ + New report
Suchen (Kunde, Maschine, Thema) … ⇒ Search (customer, machine, topic) …
Noch keine Berichte. Tippe auf „+ Neuer Bericht“. ⇒ No reports yet. Tap “+ New report”.
Ohne Kunde ⇒ No customer
· Projekt {} ⇒ · Project {}
· Masch.-Nr. ⇒ · Mach. no.
Arbeiten · ⇒ Work ·
Probleme · ⇒ Problems ·
{} Angaben fehlen ⇒ {} details missing
vollständig ⇒ complete
Berichtskopf bearbeiten ⇒ Edit report header
Neuer Servicebericht ⇒ New service report
Bericht anlegen ⇒ Create report
Sprache des Berichts ⇒ Report language
Sprache des Berichts * ⇒ Report language *
Deutsch schreiben, Englisch ausgeben ⇒ Write in German, output in English
Bitte wählen – FSM-Text, PDF und PowerPoint werden in dieser Sprache erstellt. „DE → EN“: du schreibst auf Deutsch, Copilot übersetzt. ⇒ Please choose – FSM text, PDF and PowerPoint are created in this language. “DE → EN”: you write in German, Copilot translates.
Kunde * ⇒ Customer *
z. B. Musterfood GmbH ⇒ e.g. Musterfood GmbH
Standort ⇒ Location
z. B. Kempten ⇒ e.g. Kempten
Projektnummer * ⇒ Project number *
Maschinennummer(n) * ⇒ Machine number(s) *
Maschine / Anlage ⇒ Machine / line
Anreise / Beginn * ⇒ Arrival / start *
Abreise / Ende ⇒ Departure / end
Einsatzart ⇒ Type of service
Servicetechniker ⇒ Service technician
Thema / Titel (optional) ⇒ Topic / title (optional)
Daraus entsteht der Berichtskopf mit Logo (Deckblatt). Texte und Fotos fügst du danach hinzu. Pflichtfelder: * ⇒ This creates the report header with logo (cover page). You add texts and photos afterwards. Required fields: *
Bericht wird geladen … ⇒ Loading report …
Bericht nicht gefunden. ⇒ Report not found.
Zur Übersicht ⇒ To overview
Fotos werden verarbeitet … ⇒ Processing photos …
{} Abschnitte sind noch nicht übersetzt und erscheinen auf Deutsch. Trotzdem erstellen? ⇒ {} sections are not translated yet and will appear in German. Create anyway?
PowerPoint wird erstellt … ⇒ Creating PowerPoint …
Fehler: ⇒ Error:
{} – Titel ⇒ {} – title
Nach oben ⇒ Move up
Nach unten ⇒ Move down
Diesen Punkt entfernen? ⇒ Remove this item?
Foto {} ⇒ Photo {}
Foto entfernen ⇒ Remove photo
Als Hauptfoto ⇒ Set as main photo
❝ Textvorlage ⇒ ❝ Text template
Masch.-Nr. {} ⇒ Mach. no. {}
← Übersicht ⇒ ← Overview
⛶ Vorschau ⇒ ⛶ Preview
FSM-Text kopieren ⇒ Copy FSM text
Verknüpft mit FSM-Einsatz ⇒ Linked to FSM service call
· gesendet am {} ⇒ · sent on {}
Berichtskopf ⇒ Report header
Projekt ⇒ Project
fehlt – bitte im Kopf eintragen ⇒ missing – please enter it in the header
Maschine ⇒ Machine
Zeitraum ⇒ Period
Techniker ⇒ Technician
✎ Kopf bearbeiten ⇒ ✎ Edit header
Aufbau wie in FSM ⇒ Structure as in FSM
Noch nichts eingetragen. Text oder Foto hinzufügen. ⇒ Nothing entered yet. Add text or a photo.
📷 + Foto ⇒ 📷 + Photo
Nur im FSM-Text, nicht in Kunden-PDF und PowerPoint ⇒ Only in the FSM text, not in the customer PDF and PowerPoint
Dieses Problem entfernen? ⇒ Remove this problem?
Bitte eine Lösung oder weitere Maßnahmen angeben. ⇒ Please add a solution or further actions.
Nur für Kunden-PDF und PowerPoint (optional) ⇒ Only for customer PDF and PowerPoint (optional)
{} (eine Zeile pro Punkt) ⇒ {} (one line per item)
FSM-Text Feld für Feld ⇒ FSM text field by field
Fehlt noch ([___]): ⇒ Still missing ([___]):
Bericht wirklich löschen? ⇒ Really delete report?
Bericht löschen ⇒ Delete report
FSM-Text ⇒ FSM text
⛶ Vollbild ⇒ ⛶ Full screen
FSM-Textvorlage einfügen ⇒ Insert FSM text template
Einfügen ⇒ Insert
Kopieren ⇒ Copy
FSM-Textvorlagen ⇒ FSM text templates
Textvorlagen ⇒ Text templates
PDF wird gelesen … ⇒ Reading PDF …
Die PDF konnte nicht gelesen werden: ⇒ The PDF could not be read:
Kein Zeitnachweis erkannt. Bitte den offiziellen Zeitnachweis aus Fiori (PDF) verwenden. ⇒ No time statement recognised. Please use the official time statement from Fiori (PDF).
Wird übernommen … ⇒ Importing …
Zeitnachweis {}–{} übernommen ⇒ Time statement {}–{} imported
SAP-Zeitnachweis importieren ⇒ Import SAP time statement
Andere Datei ⇒ Other file
Den Zeitnachweis aus Fiori als PDF speichern (z. B. in „Dateien“) und hier auswählen. Die Datei wird ⇒ Save the time statement from Fiori as PDF (e.g. in “Files”) and select it here. The file is read
nur auf diesem Gerät ⇒ only on this device
gelesen. Persönliche Angaben wie Personalnummer oder Kostenstelle werden nicht übernommen. ⇒ . Personal details such as personnel number or cost centre are not imported.
📄 PDF auswählen ⇒ 📄 Choose PDF
Alternative: Text einfügen ⇒ Alternative: paste text
Text aus dem Zeitnachweis (in der PDF alles markieren → kopieren) ⇒ Text from the time statement (select all in the PDF → copy)
Text auswerten ⇒ Analyse text
Tage mit Zeiten ⇒ Days with times
Abschnitte) ⇒ sections)
Urlaub / Krank ⇒ Vacation / sick
GLZ-Saldo Gesamt ⇒ Total flexitime balance
Gleitzeitstunden 125 % ⇒ Flexitime hours 125 %
Urlaub laut SAP ⇒ Vacation according to SAP
· Rest ⇒ · remaining
· verplant ⇒ · planned
· Verbrauch ⇒ · used
✓ Abgleich: Für alle ⇒ ✓ Check: for all
Tage rechnet die App dieselben Stunden wie SAP. ⇒ days the app calculates the same hours as SAP.
Tagen weichen ab ⇒ days differ
(App ↔ SAP): ⇒ (app ↔ SAP):
Prüfe Pausenregel und Reisezeit-Anrechnung in den Einstellungen. ⇒ Check the break rule and travel time crediting in Settings.
Nicht zugeordnet: ⇒ Not assigned:
Zeiten übernehmen (ersetzt alle Einträge vom ⇒ Import times (replaces all entries from
Gleitzeitkonto auf SAP-Stand setzen: ⇒ Set flexitime balance to SAP value:
Logo bitte unter 1 MB ⇒ Logo must be under 1 MB
Alle aktuellen Daten werden ersetzt. Fortfahren? ⇒ All current data will be replaced. Continue?
Sicherung eingespielt ⇒ Backup restored
Persönlich ⇒ Personal
Name (für Berichte) ⇒ Name (for reports)
Bundesland (Feiertage) ⇒ Federal state (public holidays)
Heimatadresse / Startpunkt ⇒ Home address / starting point
Für Routenplanung ⇒ For route planning
Arbeitszeit ⇒ Working time
Wochenstunden (Soll) ⇒ Weekly hours (target)
Urlaubstage / Jahr ⇒ Vacation days / year
Arbeitstage ⇒ Working days
Reisezeit zählt zu (%) ⇒ Travel time counts (%)
Laut Betriebsvereinbarung / Arbeitsvertrag ⇒ According to works agreement / employment contract
Bereitschaft zählt zu (%) ⇒ Standby counts (%)
Pausenregel ⇒ Break rule
Ab {} h Anwesenheit werden {} min abgezogen (angezeigt ab {}). Darunter keine Pause. ⇒ From {} h of attendance, {} min are deducted (shown from {}). Below that, no break.
ArbZG §4: über 6 h → 30 min, über 9 h → 45 min (mindestens). ⇒ German Working Hours Act §4: over 6 h → 30 min, over 9 h → 45 min (minimum).
Die Pause wird bei jedem Eintrag selbst eingetragen. ⇒ The break is entered manually for each entry.
Firmenregel (automatisch) ⇒ Company rule (automatic)
Gesetzliche Mindestpause ⇒ Statutory minimum break
Manuell eintragen ⇒ Enter manually
Pause (min) ⇒ Break (min)
Ab Anwesenheit (h) ⇒ From attendance (h)
Pause ab Uhrzeit ⇒ Break from time
Stunden anzeigen ⇒ Show hours
Dezimal (7,50) wie SAP-Zeitnachweis ⇒ Decimal (7.50) like the SAP time statement
Std:Min (7:30) ⇒ h:min (7:30)
Gleitzeitkonto bis + (Std.) ⇒ Flexitime balance up to + (h)
Gleitzeitkonto bis − (Std.) ⇒ Flexitime balance down to − (h)
Darunter warnt die App. ⇒ Below this, the app warns.
Zuschlag Auszahlung (%) ⇒ Payout premium (%)
Für Stunden über der Grenze ⇒ For hours above the limit
Sonn-/Feiertagsstunden separat ⇒ Sunday/holiday hours separately
Nicht ins Gleitzeitkonto, sondern als Überstunden Sonntag/Feiertag (wie im Zeitnachweis) ⇒ Not into the flexitime balance but as Sunday/holiday overtime (as in the time statement)
Nachtstunden von ⇒ Night hours from
Nachtstunden bis ⇒ Night hours until
Nachtstunden wie Überstunden ⇒ Night hours as overtime
Nicht ins Gleitzeitkonto, Auszahlung mit Zuschlag ⇒ Not into the flexitime balance, paid out with premium
Zuschlag Nacht (%) ⇒ Night premium (%)
Hinweis Sonn-/Feiertagsarbeit ⇒ Sunday/holiday work notice
Markiert Einträge an Sonn- und Feiertagen ⇒ Marks entries on Sundays and public holidays
{} Std. zu Beginn vom {} – ändern in der Zeiterfassung über „Gleitzeitkonto → anpassen“. ⇒ {} h at the start of {} – change it in time tracking via “Flexitime balance → adjust”.
Stand anpassen ⇒ Adjust balance
Reisekosten ⇒ Travel expenses
Kilometerpauschale (€/km) ⇒ Mileage rate (€/km)
Verpflegung Inland 24 h (€) ⇒ Domestic meal allowance 24 h (€)
Ausland automatisch je Land und Tag (BMF 2026) ⇒ Abroad automatically per country and day (BMF 2026)
Firmenname (Wortmarke) ⇒ Company name (word mark)
Ändern ⇒ Change
Eigenes Logo ⇒ Custom logo
Anmeldung ⇒ Sign-in
Sachbearbeitung ⇒ Travel administration
Die Sachbearbeitung fragt regelmäßig Reisepass, Visa und Vielfliegerstatus ab. Techniker senden ihren Status unter Reisen → Reisedokumente → „Status senden“ an diese Adresse. ⇒ Travel administration regularly asks for passport, visas and frequent flyer status. Technicians send their status to this address under Travel → Travel documents → “Send status”.
E-Mail der Sachbearbeitung ⇒ Travel administration email
vorname.nachname@multivac.de ⇒ firstname.lastname@multivac.de
Ich bin die Sachbearbeitung – Bereich „Team-Status“ anzeigen ⇒ I am travel administration – show the “Team status” section
Alle Daten liegen nur auf diesem Gerät (offline nutzbar). Es gibt keinen TechDesk-Server und kein TechDesk-Konto. Mach regelmäßig eine Sicherung – damit überträgst du auch Daten zwischen Handy und PC. ⇒ All data is stored only on this device (works offline). There is no TechDesk server and no TechDesk account. Make a backup regularly – this is also how you move data between phone and PC.
Sicherung herunterladen ⇒ Download backup
Sicherung zusammenführen ⇒ Merge backup
Sicherung wiederherstellen ⇒ Restore backup
Standard-Vorlagen wiederhergestellt ⇒ Default templates restored
Standard-Vorlagen zurücksetzen ⇒ Reset default templates
Alle Daten von diesem Gerät löschen ⇒ Delete all data from this device
Vor Gerätewechsel, Rückgabe oder Ausscheiden: löscht Termine, Zeiten, Berichte, Reisen, Belege, Reisedokumente, Einstellungen und die Offline-Kopie der App auf diesem Gerät. Daten in FSM und Concur bleiben unberührt. ⇒ Before changing or returning a device or leaving the company: deletes appointments, times, reports, trips, receipts, travel documents, settings and the offline copy of the app on this device. Data in FSM and Concur stays untouched.
Wirklich ALLE TechDesk-Daten auf diesem Gerät löschen? Das kann nicht rückgängig gemacht werden. ⇒ Really delete ALL TechDesk data on this device? This cannot be undone.
Zur Bestätigung LÖSCHEN eingeben ⇒ Type LÖSCHEN to confirm
Abgebrochen ⇒ Cancelled
Alle Daten löschen ⇒ Delete all data
Speicher ⇒ Storage
wird geprüft … ⇒ checking …
✓ funktioniert ⇒ ✓ working
Speicher-Fehler: ⇒ Storage error:
Speicher funktioniert ⇒ Storage is working
Speicher prüfen ⇒ Check storage
Neu laden / Update holen ⇒ Reload / get update
Vorlagen importiert ⇒ Templates imported
Vorlage wählen → Platzhalter ausfüllen → kopieren → im FSM einfügen ⇒ Choose template → fill in placeholders → copy → paste into FSM
Mit Kollegen teilen ⇒ Share with colleagues
Allgemein ⇒ General
+ Vorlage ⇒ + Template
Suchen … ⇒ Search …
Alle ⇒ All
Keine Vorlagen gefunden. ⇒ No templates found.
Favorit ⇒ Favourite
Platzhalter ⇒ Placeholders
Bearbeiten ⇒ Edit
Text kopieren ⇒ Copy text
Zurücksetzen ⇒ Reset
Wähle links eine Vorlage. Platzhalter schreibst du als ⇒ Choose a template on the left. Write placeholders as
Vorlage bearbeiten ⇒ Edit template
Neue Vorlage ⇒ New template
Kategorie ⇒ Category
Sprache ⇒ Language
Englisch ⇒ English
Deutsch ⇒ German
Platzhalter: {{Kunde}}, {{Menge|1}} (mit Standardwert). Kein Markdown – das FSM zeigt nur reinen Text. ⇒ Placeholders: {{Kunde}}, {{Menge|1}} (with default value). No Markdown – FSM shows plain text only.
Status an Sachbearbeitung ⇒ Status to travel administration
Status senden ⇒ Send status
Status an Sachbearbeitung senden ⇒ Send status to travel administration
Status kopiert – z. B. in Teams einfügen ⇒ Status copied – e.g. paste it into Teams
Kopieren (Teams) ⇒ Copy (Teams)
Als Datei ⇒ As file
Per E-Mail senden ⇒ Send by email
Bitte zuerst deinen Namen unter Einstellungen → Persönlich eintragen. ⇒ Please enter your name under Settings → Personal first.
Dokument- und Servicekartennummern mitsenden ⇒ Include document and service card numbers
Das wird gesendet ⇒ This will be sent
Zum Einlesen ⇒ For import
Unter dem Text hängt ein Block, mit dem die Sachbearbeitung den Status in TechDesk einliest. Er enthält nur die Angaben oben. ⇒ Below the text is a block that travel administration uses to import the status into TechDesk. It only contains the details above.
Kein TechDesk-Status gefunden ⇒ No TechDesk status found
{} Status eingelesen ⇒ {} statuses imported
Land ⇒ Country
Nummer ⇒ Number
M&M gültig bis ⇒ M&M valid until
Team-Status ⇒ Team status
Pässe, Visa und Vielfliegerstatus der Techniker – aus den Status-Nachrichten, die sie dir schicken ⇒ Technicians' passports, visas and frequent flyer status – from the status messages they send you
Dateien einlesen ⇒ Import files
E-Mail / Teams einfügen ⇒ Paste email / Teams
Noch keine Status. Bitte die Techniker, in TechDesk unter Reisen → Reisedokumente auf „Status senden“ zu tippen. Ihre E-Mail oder Teams-Nachricht fügst du hier mit „E-Mail / Teams einfügen“ ein – mehrere auf einmal gehen auch. ⇒ No statuses yet. Ask the technicians to tap “Send status” in TechDesk under Travel → Travel documents. Paste their email or Teams message here with “Paste email / Teams” – several at once also work.
nur mit Handlungsbedarf ⇒ only those needing action
CSV für Excel ⇒ CSV for Excel
Reisepass / Ausweis ⇒ Passport / ID
Visa ⇒ Visas
Älter als 90 Tage – neuen Status anfragen ⇒ Older than 90 days – request a new status
{} aus der Übersicht entfernen? ⇒ Remove {} from the overview?
Gelb: läuft in weniger als 6 Monaten ab · Rot: abgelaufen · Stand älter als 90 Tage: orange. Die Übersicht liegt nur auf diesem Gerät und ist nicht in der Sicherung. ⇒ Yellow: expires in less than 6 months · red: expired · status older than 90 days: orange. The overview is stored only on this device and is not in the backup.
Team-Status auf diesem Gerät ⇒ Team status on this device
Nur für die Sachbearbeitung. Ausblenden unter Einstellungen → Sachbearbeitung. ⇒ Only for travel administration. Hide under Settings → Travel administration.
Alle eingelesenen Status von diesem Gerät löschen? ⇒ Delete all imported statuses from this device?
Team-Status gelöscht ⇒ Team status deleted
Alle löschen ⇒ Delete all
Bereich ausblenden ⇒ Hide section
Status einfügen ⇒ Paste status
Einlesen ⇒ Import
Kundeneinsatz ⇒ Customer visit
Reisezeit ⇒ Travel time
Ohne Kategorie ⇒ No category
Reisezeit · {} ⇒ Travel time · {}
Std. ⇒ h
Saldo ⇒ Balance
Kategorie (intern) ⇒ Category (internal)
Homeoffice ⇒ Home office
Firma ⇒ Office
Auswertung intern ⇒ Internal evaluation
Monatssumme ⇒ Monthly total
Über Obergrenze ⇒ Above upper limit
Samstag (25 %) ⇒ Saturday (25 %)
Sonntag (50 %) ⇒ Sunday (50 %)
Feiertag (100 %) ⇒ Public holiday (100 %)
Nachtstunden (Auszahlung) ⇒ Night hours (payout)
Zeiterfassung ⇒ Time tracking
Zeitnachweis (PDF) ⇒ Time statement (PDF)
+ Eintrag ⇒ + Entry
Nur Tage mit Einträgen ⇒ Only days with entries
Ist Monat ⇒ Actual month
Saldo Monat ⇒ Month balance
Ist − Soll bis heute ⇒ Actual − target until today
Rahmen {} bis +{} · ⇒ Range {} to +{} ·
anpassen › ⇒ adjust ›
Auszahlung ⇒ Payout
über + ⇒ above +
· mit ⇒ · with
Rest · ⇒ Remaining ·
verplant › ⇒ planned ›
⚠ Gleitzeitkonto unter ⇒ ⚠ Flexitime balance below
Std. – der erlaubte Rahmen ist unterschritten. ⇒ h – below the permitted range.
Gleitzeitkonto nahe der Untergrenze ( ⇒ Flexitime balance near the lower limit (
Std.). ⇒ h).
Einträge ⇒ Entries
Summe ⇒ Total
Dienstreise ⇒ Business trip
Auslandsdienstreise ⇒ Business trip abroad
Abschnitt am {} hinzufügen ⇒ Add segment on {}
Pause ⇒ Break
{} min ⇒ {} min
Nacht ⇒ Night
Std. · Auszahlung mit ⇒ h · payout with
Samstag 25 % ⇒ Saturday 25 %
Sonntag 50 % · nicht im Gleitzeitkonto ⇒ Sunday 50 % · not in flexitime balance
Feiertag 100 % · nicht im Gleitzeitkonto ⇒ Public holiday 100 % · not in flexitime balance
Monatsübersicht zum Stichtag ⇒ Monthly overview at cut-off date
GLZ-Saldo Vorperiode ⇒ Flexitime balance previous period
GLZ-Saldo akt. Periode ⇒ Flexitime balance current period
Rahmen Gleitzeitkonto ⇒ Flexitime range
{} bis +{} ⇒ {} to +{}
ohne Grenze ⇒ no limit
Auszahlung über + ⇒ Payout above +
(Gleitzeitstunden ⇒ (flexitime hours
Überstunden Samstag 25 % ⇒ Overtime Saturday 25 %
Sonntag 50 % ⇒ Sunday 50 %
· Überstunden Sonntag ⇒ · overtime Sunday
Feiertag 100 % ⇒ Public holiday 100 %
· Überstunden Feiertag ⇒ · overtime public holiday
Nachtstunden ⇒ Night hours
· Auszahlung mit {} % ⇒ · payout with {} %
Wochensummen ⇒ Weekly totals
(inkl. {} Übertrag) ⇒ (incl. {} carry-over)
Verbrauch ⇒ Used
Rest ⇒ Remaining
Auswertung intern · ⇒ Internal evaluation ·
Noch keine Einträge in diesem Monat. ⇒ No entries this month yet.
Kategorien wie in SAP FSM („Kategorie (intern)“). Firma/Homeoffice gilt für Arbeitszeit und Bereitschaft. Die Auswertung ist auch im CSV-Export enthalten. ⇒ Categories as in SAP FSM (“Kategorie (intern)”). Office/home office applies to working time and standby. The evaluation is also included in the CSV export.
, fehlt sie, werden ab {} h automatisch {} min abgezogen ⇒ ; if missing, {1} min are deducted automatically from {0} h
Sonn-/Feiertagsstunden zählen nicht zum Gleitzeitkonto, sondern separat. ⇒ Sunday/holiday hours do not count towards the flexitime balance but separately.
Nachtstunden ({}–{}) wie Überstunden: Auszahlung mit {} % Zuschlag. ⇒ Night hours ({}–{}) as overtime: paid out with {} % premium.
Anpassbar unter Einstellungen. ⇒ Adjustable under Settings.
Eintrag bearbeiten ⇒ Edit entry
Neuer Eintrag ⇒ New entry
Mehrere Abschnitte pro Tag: z. B. Reisezeit, Kundenbesuch, Reisezeit ⇒ Several segments per day: e.g. travel time, customer visit, travel time
Zählt als Pause, nicht als Arbeitszeit. ⇒ Counts as a break, not as working time.
Beim Kundeneinsatz meist leer lassen. ⇒ Usually leave empty for customer visits.
Für interne Auswertungen, wie in FSM. ⇒ For internal evaluations, as in FSM.
– keine – ⇒ – none –
Arbeitsort ⇒ Place of work
Bis (mehrere Tage) ⇒ Until (several days)
Angerechnet: {} min ⇒ Credited: {} min
Abschnitt ⇒ Segment
Tag gesamt ⇒ Day total
inkl. Pause {} abgezogen ⇒ incl. break {} deducted
FSM-Einsatz ⇒ FSM service call
Zeitbuchung aus FSM – Änderungen gehen beim Abgleich zurück an FSM. Löschen bitte in FSM. ⇒ Time booking from FSM – changes go back to FSM when syncing. Please delete in FSM.
Wird beim nächsten Abgleich als Zeitbuchung an FSM übertragen. ⇒ Will be transferred to FSM as a time booking at the next sync.
Zuordnen, damit die Zeit an FSM übertragen wird. ⇒ Assign it so the time is transferred to FSM.
Kein FSM-Einsatz an diesem Tag. ⇒ No FSM service call on this day.
– nicht an FSM übertragen – ⇒ – not transferred to FSM –
Kunde / Auftrag ⇒ Customer / order
Gleitzeitkonto einstellen ⇒ Set flexitime balance
GLZ-Saldo (z. B. 150,00 oder 23:15) ⇒ Flexitime balance (e.g. 150,00 or 23:15)
Bitte z. B. 150,00, 23:15, -4:30 oder 12,5 eingeben ⇒ Please enter e.g. 150,00, 23:15, -4:30 or 12,5
Stand zu Beginn von ⇒ Balance at the start of
Alle Einträge ab diesem Tag werden dazugerechnet. ⇒ All entries from this day on are added.
Tipp: Aus dem SAP-Zeitnachweis den Wert „GLZ-Saldo Gesamt“ zum Stichtag übernehmen (z. B. 31.10.) und als Datum den Tag danach wählen (01.11.). ⇒ Tip: take the value “GLZ-Saldo Gesamt” at the cut-off date from the SAP time statement (e.g. 31 Oct) and choose the following day as the date (1 Nov).
Dokumente finden ⇒ Find documents
Eure hausinterne KI zur Dokumentensuche – als Verlinkung. Anmeldung wie gewohnt im MuKnows selbst, TechDesk speichert keine Zugangsdaten. ⇒ Your in-house AI for document search – as a link. Sign in to MuKnows as usual; TechDesk stores no credentials.
Fragen ⇒ Ask
Frage, z. B. Wartungsplan R 245 ⇒ Question, e.g. maintenance plan R 245
In MuKnows fragen ⇒ Ask MuKnows
in MuKnows ⇒ in MuKnows
Dokumente {} ⇒ Documents {}
Dokumente ⇒ Documents
Schaltpläne & 3D ⇒ Wiring diagrams & 3D
Nummer eingeben ⇒ Enter number
Zeichnungen & Schaltpläne ⇒ Drawings & wiring diagrams
im Portal ⇒ in the portal
Nur im Firmennetz erreichbar (Multivac-Laptop, Firmen-WLAN oder VPN). ⇒ Only reachable in the company network (Multivac laptop, company Wi-Fi or VPN).
Maschinensoftware ⇒ Machine software
Machine Software Board – als Verlinkung. Anmeldung wie gewohnt im Software Board selbst, TechDesk speichert keine Zugangsdaten. ⇒ Machine Software Board – as a link. Sign in to the Software Board as usual; TechDesk stores no credentials.
Maschinennummer oder Suchbegriff ⇒ Machine number or search term
im Software Board ⇒ in the Software Board
Microsoft KI ⇒ Microsoft AI
Microsoft 365 Copilot – als Verlinkung. Anmeldung wie gewohnt mit dem Firmenkonto, TechDesk speichert keine Zugangsdaten. Firmendaten bleiben im Microsoft-365-Konto der Firma. ⇒ Microsoft 365 Copilot – as a link. Sign in with your company account as usual; TechDesk stores no credentials. Company data stays in the company's Microsoft 365 account.
Frage an Copilot ⇒ Question for Copilot
in Copilot ⇒ in Copilot
{}: {} geöffnet ⇒ {}: {} opened
{}: Suche gestartet ⇒ {}: search started
(Begriff zusätzlich kopiert) ⇒ (term also copied)
„{}“ kopiert – {} ins Suchfeld einfügen ⇒ “{}” copied – paste it into the {} search box
{} geöffnet – Begriff bitte dort eintippen ⇒ {} opened – please type the term there
Maschinennr. {} ⇒ Machine no. {}
Frage an MuKnows übergeben ⇒ Question passed to MuKnows
(zusätzlich kopiert) ⇒ (also copied)
Frage kopiert – in MuKnows ins Suchfeld einfügen ⇒ Question copied – paste it into the MuKnows search box
MuKnows geöffnet – Frage bitte dort eintippen ⇒ MuKnows opened – please type the question there
KI-Dokumentensuche ⇒ AI document search
Frag MuKnows, z. B. Wartungsplan R 245 ⇒ Ask MuKnows, e.g. maintenance plan R 245
MuKnows fragen ⇒ Ask MuKnows
„Fragen“ kopiert deine Frage und öffnet MuKnows – dort ins Suchfeld einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen). ⇒ “Ask” copies your question and opens MuKnows – paste it into the search box there (PC: Ctrl+V · phone: tap the field → Paste).
Im Machine Software Board suchen ⇒ Search in the Machine Software Board
Maschinennummer öffnet direkt die Maschinen-Seite. Anderen Suchtext kopiert TechDesk und öffnet das Board – dort einfügen. ⇒ A machine number opens the machine page directly. Other search text is copied and the board opens – paste it there.
Frag Copilot, z. B. Mail an Kunden formulieren ⇒ Ask Copilot, e.g. draft an email to a customer
Copilot fragen ⇒ Ask Copilot
„Fragen“ kopiert deine Frage und öffnet Copilot – dort ins Eingabefeld einfügen (PC: Strg+V · Handy: ins Feld tippen → Einsetzen). ⇒ “Ask” copies your question and opens Copilot – paste it into the input box there (PC: Ctrl+V · phone: tap the field → Paste).
Artikelnr. ⇒ Article no.
Artikelnummer(n), z. B. 1234567 ⇒ Article number(s), e.g. 1234567
Projektnr. ⇒ Project no.
Maschinenzeichnungen & Schaltpläne zum Projekt. ⇒ Machine drawings & wiring diagrams for the project.
Projektnummer ⇒ Project number
Maschinennr. ⇒ Machine no.
Maschinenzeichnungen & Schaltpläne zur Maschine. ⇒ Machine drawings & wiring diagrams for the machine.
Maschinennummer, z. B. 150374 ⇒ Machine number, e.g. 150374
Kundenauftrag ⇒ Sales order
Suche nach Kundenauftrag. ⇒ Search by sales order.
Kundenauftragsnummer ⇒ Sales order number
Fertigungsauftrag ⇒ Production order
Suche nach Fertigungsauftrag. ⇒ Search by production order.
Fertigungsauftragsnummer ⇒ Production order number
ZIP mit {} Artikeln wird angefordert ⇒ Requesting ZIP with {} articles
Dokumente: {} {} geöffnet ⇒ Documents: {} {} opened
Schaltpläne & 3D-Zeichnungen ⇒ Wiring diagrams & 3D drawings
Suchen nach ⇒ Search by
Dokumente: {} ⇒ Documents: {}
Version (optional) ⇒ Version (optional)
ZIP laden ⇒ Download ZIP
Formate ⇒ Formats
Mehrere Nummern → ZIP ⇒ Several numbers → ZIP
Nur im Firmennetz ⇒ Company network only
Such-Link braucht eine gültige Adresse und den Platzhalter {q} ⇒ The search link needs a valid address and the placeholder {q}
{} gespeichert ⇒ {} saved
Adresse ⇒ Address
Für die Suchleiste auf der Startseite. ⇒ For the search bar on the home page.
Nur falls ⇒ Only if
künftig einen Suchbegriff per Link annimmt (derzeit nicht): ⇒ accepts a search term via link in future (currently not):
steht für den Suchbegriff. Bis dahin wird die Frage kopiert und ⇒ stands for the search term. Until then the question is copied and
geöffnet. ⇒ opened.
{} Demo-Reisen entfernt ⇒ {} demo trips removed
Demo-Reisen entfernen ⇒ Remove demo trips
{} Demo-Reisen angelegt ⇒ {} demo trips created
Demo-Reisen anlegen ⇒ Create demo trips
Reisen – Demo ⇒ Travel – demo
Legt drei erfundene Reisen an, um Reiseplanung und Reisekostenabrechnung zu zeigen oder auszuprobieren: eine anstehende Reise nach Kanada, eine Dienstfahrt im Inland mit Privat-PKW und eine Reise über Frankreich und die Schweiz – mit Hotel, Buchungen, gestellten Mahlzeiten, Belegen in Fremdwährung und Kalendereinträgen. ⇒ Creates three made-up trips to show or try out travel planning and expense reports: an upcoming trip to Canada, a domestic business trip by private car and a trip via France and Switzerland – with hotel, bookings, provided meals, receipts in foreign currency and calendar entries.
Eigene Reisen bleiben unberührt. „Demo-Reisen entfernen“ löscht nur die Demo-Reisen und ihre Kalendereinträge. ⇒ Your own trips stay untouched. “Remove demo trips” deletes only the demo trips and their calendar entries.
Demo-Reisen auf diesem Gerät. ⇒ demo trips on this device.
Privat-PKW ⇒ Private car
Firmenwagen ⇒ Company car
Flug ⇒ Flight
Bahn ⇒ Train
Reise ⇒ Trip
Reiseplanung ⇒ Travel planning
+ Neue Reise ⇒ + New trip
Noch keine Reisen. Plane Anreise und Hotel und rechne Spesen & Verpflegungspauschalen automatisch. ⇒ No trips yet. Plan journey and hotel and calculate expenses & meal allowances automatically.
Anstehend ⇒ Upcoming
Vergangen ⇒ Past
Deutschland ⇒ Germany
Reise wird geladen … ⇒ Loading trip …
Route planen ⇒ Plan route
Hotels in der Nähe ⇒ Hotels nearby
Restaurants ⇒ Restaurants
Tankstellen ⇒ Petrol stations
Tankstelle ⇒ Petrol station
Wetter ⇒ Weather
Reise- & Sicherheitshinweise (AA) ⇒ Travel & safety advice (German Foreign Office)
DB Verbindung ⇒ DB connection
Reise {} ⇒ Trip {}
Hotel: {} ⇒ Hotel: {}
Buchungen: {} ⇒ Bookings: {}
Kontakt: {} ⇒ Contact: {}
Im Kalender eingetragen ⇒ Added to calendar
Beleg wird gelesen … ⇒ Reading receipt …
{}: Werte erkannt – bitte prüfen ⇒ {}: values recognised – please check
{}: gespeichert (Inhalt nicht lesbar – bitte Werte eintragen) ⇒ {}: saved (content not readable – please enter values)
{}: gespeichert, keine Werte erkannt ⇒ {}: saved, no values recognised
Texterkennung wird geladen … ⇒ Loading text recognition …
Werte aus dem Scan erkannt – bitte prüfen ⇒ Values recognised from the scan – please check
Texterkennung nicht möglich: ⇒ Text recognition not possible:
Betrag ⇒ Amount
Währung ⇒ Currency
Neue Reise ⇒ New trip
In Kalender eintragen ⇒ Add to calendar
Abrechnung kopieren ⇒ Copy expense report
Reisedaten ⇒ Trip details
z. B. Inbetriebnahme Kunde XY ⇒ e.g. commissioning customer XY
Zieladresse ⇒ Destination address
Straße, PLZ Ort ⇒ Street, postcode, city
Land (Ziel) ⇒ Country (destination)
z. B. USA ⇒ e.g. USA
Verkehrsmittel ⇒ Means of transport
Abfahrt ⇒ Departure
Rückkehr ⇒ Return
Gefahrene km (gesamt) ⇒ Kilometres driven (total)
Name, Adresse, Tel. ⇒ Name, address, phone
Buchungsnummern ⇒ Booking numbers
Flug, Hotel, Mietwagen ⇒ Flight, hotel, rental car
Ansprechpartner vor Ort ⇒ Contact on site
Gefahrene km ⇒ Kilometres driven
Reisedaten ändern ⇒ Edit trip details
Belege / Ausgaben ⇒ Receipts / expenses
Datei ⇒ File
Notiz / Anbieter ⇒ Note / vendor
Beleg ansehen/ändern ⇒ View/edit receipt
Beleg scannen oder hochladen ⇒ Scan or upload receipt
Beleg ⇒ Receipt
In Concur ⇒ In Concur
Aus dem Beleg erkannt: ⇒ Recognised from the receipt:
– bitte prüfen. ⇒ – please check.
Passt ⇒ OK
Beleg {} {} ⇒ Receipt {} {}
+ Beleg ⇒ + Receipt
⬆ Beleg hochladen ⇒ ⬆ Upload receipt
PDF, Word, E-Mail, Text oder Foto. TechDesk liest den Beleg auf dem Gerät aus und schlägt Datum, Betrag, Währung, Kategorie und Anbieter vor. ⇒ PDF, Word, email, text or photo. TechDesk reads the receipt on the device and suggests date, amount, currency, category and vendor.
Kostenübersicht ⇒ Cost overview
Frühstück gestellt ⇒ Breakfast provided
Mittagessen gestellt ⇒ Lunch provided
Abendessen gestellt ⇒ Dinner provided
Kürzung Mahlzeiten (alte Angabe) ⇒ Meal deduction (old entry)
Verpflegung ⇒ Meal allowance
Kilometer ( ⇒ Mileage (
Belege (EUR) ⇒ Receipts (EUR)
Belege in ⇒ Receipts in
(Umrechnung bei der Abrechnung) ⇒ (converted in the expense report)
Gesamt ⇒ Total
Keine Pauschale hinterlegt für ⇒ No allowance stored for
– bitte unter „Länder & Verpflegung“ den Betrag eintragen. ⇒ – please enter the amount under “Countries & meals”.
Ausland: BMF-Pauschalen 2026 je Land/Stadt. Inland: ⇒ Abroad: BMF allowances 2026 per country/city. Domestic:
Reise löschen? ⇒ Delete trip?
Reise löschen ⇒ Delete trip
kurz vor Abreise ausfüllen ⇒ fill in shortly before departure
Reiseadapter {} ⇒ Travel adapter {}
Nur Geräte für 100–240 V ({} V vor Ort) ⇒ Only devices for 100–240 V ({} V on site)
Einreise & Vor Ort · ⇒ Entry & on site ·
Visa-Kompass ⇒ Visa compass
Reise- oder Teilreisewarnung – ⇒ Travel warning or partial travel warning –
Hinweise des Auswärtigen Amts ⇒ advice of the German Foreign Office
lesen. ⇒ read.
Visum nur über Botschaft oder Konsulat. ⇒ Visa only via embassy or consulate.
Visumfrei für Kurzaufenthalte – keine Vorab-Anmeldung nötig. ⇒ Visa-free for short stays – no prior registration needed.
Land nicht im Visa-Kompass. Bitte beim ⇒ Country not in the visa compass. Please check with the
Auswärtigen Amt ⇒ German Foreign Office
prüfen. ⇒ .
Vor der Reise erledigen ⇒ To do before the trip
Inland ⇒ Domestic
BMF 2026 (Stadt) ⇒ BMF 2026 (city)
eigener Betrag ⇒ custom amount
nicht in Tabelle ⇒ not in table
Länder & Verpflegung ⇒ Countries & meals
Ab Abreise ⇒ From departure
übriges Land ⇒ rest of country
An/Ab € ⇒ Arr./dep. €
– Betrag eintragen ⇒ – enter amount
BMF-Wert verwenden ⇒ Use BMF value
Abschnitt entfernen ⇒ Remove segment
+ Weiteres Land ⇒ + Another country
geht als PDF an Concur ⇒ goes to Concur as PDF
geht als PDF (Textfassung) an Concur ⇒ goes to Concur as PDF (text version)
Original gespeichert ⇒ Original saved
Ansehen ⇒ View
Stattdessen scannen ⇒ Scan instead
Planung ⇒ Planning
Reisekostenabrechnung ⇒ Expense report
Belege ⇒ Receipts
· {} zu prüfen ⇒ · {} to check
Zur Reisekostenabrechnung → ⇒ To the expense report →
Noch keine Reisen. Lege unter Reiseplanung eine Reise an – hier rechnest du sie dann ab. ⇒ No trips yet. Create a trip under Travel planning – you then settle it here.
Noch nicht eingereicht ⇒ Not submitted yet
Belege zu prüfen ⇒ Receipts to check
{} Beleg{} prüfen ⇒ Check {} receipt{}
{} ohne Beleg ⇒ {} without receipt
Pauschale fehlt ⇒ Allowance missing
Kilometer ⇒ Mileage
Deine Reisedokumente ⇒ Your travel documents
Pass ⇒ Passport
und Visum ⇒ and visa
für diese Reise gültig. ⇒ valid for this trip.
Reisedokumente öffnen → ⇒ Open travel documents →
Visum für Service-Einsatz ⇒ Visa for service work
e-Visum ⇒ e-Visa
Einreiseformular ⇒ Arrival form
Kostenlos ⇒ Free
Ohne Antrag ⇒ No application
Meine Ziele ⇒ My destinations
Deutscher Reisepass · Service-Einsatz, Einreise, Steckdose, Sicherheit und Spesen pro Land (Stand 03.12.2026) ⇒ German passport · service work, entry, sockets, safety and allowances per country (as of 3 Dec 2026)
Land suchen, z. B. USA, Bali, Kenia ⇒ Search country, e.g. USA, Bali, Kenya
Land suchen ⇒ Search country
{} {} von {} ⇒ {} {} of {}
Eintrag ⇒ entry
Noch keine Ziele gemerkt. ⇒ No destinations saved yet.
Tippe bei einem Land auf den Stern. ⇒ Tap the star on a country.
: Reise- oder Teilreisewarnung. ⇒ : travel warning or partial travel warning.
Bitte zuerst die ⇒ Please first read the
: Visum über die Botschaft. ⇒ : visa via the embassy.
Kein Online-Portal für Touristen – Antrag bei Botschaft oder Konsulat. ⇒ No online portal for tourists – apply at the embassy or consulate.
: visumfrei für Besuche. ⇒ : visa-free for visits.
Für Montage oder Service kann trotzdem ein Visum nötig sein. Pass (teils Personalausweis) und ⇒ Installation or service work may still need a visa. Passport (sometimes ID card) and
Auswärtiges Amt ⇒ German Foreign Office
Kein Treffer. ⇒ No match.
Sicher geht es über das ⇒ The safe way is via the
→ Land → „Einreise und Zoll“. ⇒ → country → “Einreise und Zoll”.
Link prüfen ⇒ Check link
Link aus Google oder einer E-Mail einfügen. Er wird mit den offiziellen Portalen verglichen. ⇒ Paste a link from Google or an email. It is compared with the official portals.
z. B. https://esta-usa-online.com/apply ⇒ e.g. https://esta-usa-online.com/apply
Link zum Prüfen ⇒ Link to check
Prüfen ⇒ Check
Arbeiten im Ausland: Besuch ist nicht Montage ⇒ Working abroad: a visit is not installation work
„Visumfrei“ heißt fast überall nur: Tourismus und Geschäftsgespräche. ⇒ “Visa-free” almost everywhere only means: tourism and business meetings.
Montage, Inbetriebnahme, Reparatur und Wartung ⇒ Installation, commissioning, repair and maintenance
beim Kunden gelten in vielen Ländern als Arbeit und brauchen ein eigenes Visum oder eine Genehmigung. ⇒ at the customer count as work in many countries and need a separate visa or permit.
Geschäftsreise reicht ⇒ Business trip is enough
Service laut Kauf- oder Garantievertrag ist als Besucher erlaubt · ⇒ Service under a purchase or warranty contract is allowed as a visitor ·
Geschäfts- / Sondervisum nötig ⇒ Business / special visa needed
vorab beantragen · ⇒ apply in advance ·
Arbeitsvisum nötig ⇒ Work visa needed
Arbeitserlaubnis, meist über den Kunden · ⇒ work permit, usually via the customer ·
Unklar ⇒ Unclear
vor der Reise klären. ⇒ clarify before the trip.
Immer mitnehmen: ⇒ Always take along:
Einladung des Kunden, Kauf- bzw. Servicevertrag und eine Bestätigung, dass das Gehalt aus Deutschland kommt. In EU, EWR und Schweiz: A1-Bescheinigung und Entsendemeldung. ⇒ invitation from the customer, purchase or service contract and a confirmation that the salary is paid from Germany. In the EU, EEA and Switzerland: A1 certificate and posting notification.
Bei der Einreise den Zweck ehrlich angeben. Wer als Tourist einreist und arbeitet, riskiert Zurückweisung, Strafe und Einreisesperre. Die Einschätzung ersetzt keine Prüfung durch Reisestelle oder Personalabteilung. ⇒ State the purpose honestly at entry. Entering as a tourist and working risks refusal, fines and an entry ban. This assessment does not replace a check by the travel office or HR.
5 Regeln gegen Abzock-Seiten ⇒ 5 rules against rip-off sites
Bei Google nie auf Treffer mit ⇒ On Google never click results marked
„Anzeige“ ⇒ “Ad”
„Gesponsert“ ⇒ “Sponsored”
klicken – dort stehen fast immer Vermittler. ⇒ – these are almost always agents.
Auf die Endung achten: offiziell meist ⇒ Check the domain ending: official ones are usually
sind nicht offiziell. ⇒ are not official.
Preis vergleichen: Vermittler verlangen oft das 2- bis 10-fache (z. B. 80–150 USD für ESTA statt 40,27 USD). ⇒ Compare prices: agents often charge 2 to 10 times as much (e.g. 80–150 USD for ESTA instead of 40.27 USD).
Einreiseformulare wie TDAC (Thailand) oder MDAC (Malaysia) sind immer kostenlos. ⇒ Arrival forms such as TDAC (Thailand) or MDAC (Malaysia) are always free.
Im Zweifel über das ⇒ If in doubt, use the
Botschaftsvisum und Reisewarnungen ⇒ Embassy visas and travel warnings
Visum nur über die Botschaft: ⇒ Visa only via the embassy:
Reisewarnung: ⇒ Travel warning:
Teilreisewarnung: ⇒ Partial travel warning:
Die Lage ändert sich schnell. Vor jeder Reise das ⇒ The situation changes quickly. Before every trip read the
lesen und in die Krisenvorsorgeliste ⇒ and register in the crisis preparedness list
eintragen. ⇒ (Elefand).
Stecker, Spannung und Spesen – so liest du es ⇒ Plugs, voltage and allowances – how to read it
Deutschland: ⇒ Germany:
Typ C und F, 230 V. Steckdosen vom Typ C, E und F passen ohne Adapter. ⇒ Type C and F, 230 V. Sockets of type C, E and F fit without an adapter.
Nicht nötig ⇒ Not needed
alle Steckdosen passen · ⇒ all sockets fit ·
Empfohlen ⇒ Recommended
teils passend · ⇒ partly fitting ·
Nötig ⇒ Needed
ohne Adapter geht nichts. ⇒ nothing works without an adapter.
(USA, Kanada, Japan, Mexiko …): Ladegeräte mit „100–240 V“ funktionieren. Föhn, Lötkolben oder reine 230-V-Geräte brauchen einen Spannungswandler. ⇒ (USA, Canada, Japan, Mexico …): chargers marked “100–240 V” work. Hair dryers, soldering irons or 230 V-only devices need a voltage converter.
Spesen: ⇒ Allowances:
Verpflegungspauschalen ab 01.01.2026 laut BMF-Schreiben vom 05.12.2025. Gestelltes Frühstück −20 %, Mittag-/Abendessen je −40 % des 24-Std.-Satzes. Maßgeblich ist der Ort, den du vor 24 Uhr Ortszeit zuletzt erreichst. Die Firmenregelung kann abweichen. ⇒ Meal allowances from 1 Jan 2026 according to the BMF letter of 5 Dec 2025. Provided breakfast −20 %, lunch/dinner −40 % each of the 24-hour rate. The place you last reach before midnight local time is decisive. Company rules may differ.
Tipp für Werkzeug: ⇒ Tip for tools:
Weltreiseadapter mit USB-C plus kleine deutsche Mehrfachsteckdose. ⇒ universal travel adapter with USB-C plus a small German power strip.
Aus Meine Ziele entfernen ⇒ Remove from My destinations
Zu Meine Ziele hinzufügen ⇒ Add to My destinations
Service-Einsatz (Montage, Reparatur, Wartung) ⇒ Service work (installation, repair, maintenance)
Offizielle Quelle ↗ ⇒ Official source ↗
Einreise als Besucher ⇒ Entry as a visitor
Hinweise AA beachten ⇒ Follow Foreign Office advice
Offizielle Gebühr ⇒ Official fee
Vor Ort ⇒ On site
Steckdose ⇒ Socket
Spannung ⇒ Voltage
· nur 100–240-V-Geräte ⇒ · only 100–240 V devices
Sicherheit ⇒ Safety
Spesen 2026 (BMF) ⇒ Allowances 2026 (BMF)
· Rest des Landes ⇒ · rest of country
24 Std. ⇒ 24 h
Abweichend (8 / 24 Std.): ⇒ Different (8 / 24 h):
Pauschale ⇒ Allowance
Reisehinweise ↗ ⇒ Travel advice ↗
· Homeoffice ⇒ · home office
Gleitzeitstunden {} % (Auszahlung) ⇒ Flexitime hours {} % (payout)
Überstunden 25 % (Samstag) ⇒ Overtime 25 % (Saturday)
Nachtstunden {}–{}{} ⇒ Night hours {}–{}{}
Zeit ⇒ Time
Startseite ⇒ Home
Hauptnavigation ⇒ Main navigation
Speichern gerade nicht möglich – TechDesk ist noch in einem anderen Tab offen. ⇒ Saving not possible right now – TechDesk is still open in another tab.
Neu laden ⇒ Reload
Speichern auf diesem Gerät nicht möglich. ⇒ Saving on this device is not possible.
App neu laden ⇒ Reload app
In Zwischenablage kopiert – jetzt im FSM einfügen ⇒ Copied to clipboard – now paste it into FSM
Kopieren fehlgeschlagen ⇒ Copying failed
Zu viele Versuche – bitte {} s warten. ⇒ Too many attempts – please wait {} s.
Bitte Benutzername und Passwort eingeben. ⇒ Please enter user name and password.
Benutzername oder Passwort ist falsch. ⇒ User name or password is incorrect.
Anmelden, um fortzufahren ⇒ Sign in to continue
Benutzername ⇒ User name
Passwort ⇒ Password
Passwort verbergen ⇒ Hide password
Passwort anzeigen ⇒ Show password
Verbergen ⇒ Hide
Anzeigen ⇒ Show
Angemeldet bleiben ⇒ Stay signed in
Prüfe … ⇒ Checking …
Anmelden ⇒ Sign in
Testphase · Zugang über die Multivac-IT folgt ⇒ Test phase · access via Multivac IT to follow
Concur-Schnittstelle ist noch nicht eingerichtet (IT) ⇒ Concur interface is not set up yet (IT)
Concur ist nicht verbunden ⇒ Concur is not connected
Reise nicht gefunden ⇒ Trip not found
Live-Abgleich geht nur, wenn TechDesk in der SAP-FSM-App geöffnet ist ⇒ Live sync only works when TechDesk is opened in the SAP FSM app
FSM ist nicht verbunden ⇒ FSM is not connected
Bitte mit dem Microsoft-Firmenkonto anmelden ⇒ Please sign in with your Microsoft company account
Postfach-Import ist noch nicht eingerichtet (App-Registrierung der IT fehlt) ⇒ Mailbox import is not set up yet (IT app registration missing)
Kein Zugriff auf das Postfach – Freigabe „Mail.Read“ bei der IT anfragen ⇒ No access to the mailbox – ask IT for the “Mail.Read” permission
Microsoft Graph: Fehler {} ⇒ Microsoft Graph: error {}
Postfach-Import ist ausgeschaltet ⇒ Mailbox import is switched off
Postfach: {}{}{} ⇒ Mailbox: {}{}{}
{} {} angelegt ⇒ {} {} created
{} ergänzt ⇒ {} updated
Postfach: {} E-Mails geprüft, kein Flug erkannt ⇒ Mailbox: {} emails checked, no flight recognised
Postfach: keine neuen Tickets ⇒ Mailbox: no new tickets
{}: Datei ist größer als 15 MB ⇒ {}: file is larger than 15 MB
Bild wird gespeichert … ⇒ Saving image …
Beleg wird ausgelesen … ⇒ Reading receipt …
Auslesen nicht möglich: ⇒ Reading not possible:
Texterkennung … {} % ⇒ Text recognition … {} %
Anbieter ⇒ Vendor
Die App wurde aktualisiert und muss ihren Speicher einmal umstellen. Bitte ⇒ The app was updated and needs to convert its storage once. Please
alle anderen TechDesk-Tabs in Safari schließen ⇒ close all other TechDesk tabs in Safari
(Tab-Übersicht → ✕) und die installierte App, falls offen, nach oben wegwischen. Danach geht es hier automatisch weiter. ⇒ (tab overview → ✕) and swipe away the installed app if it is open. Then it continues here automatically.
Mögliche Ursachen: privater Modus in Safari, Speicher voll oder „Alle Cookies blockieren“ (Einstellungen → Safari). Fehler: ⇒ Possible causes: private mode in Safari, storage full or “Block all cookies” (Settings → Safari). Error:
Termin ⇒ Appointment
Ort ⇒ Place
Gleittag ⇒ Flexi day
Krank ⇒ Sick
Bereitschaft ⇒ Standby
Feiertag ⇒ Public holiday
Sonderurlaub ⇒ Special leave
Zeitausgleich / Gleittag ⇒ Time off in lieu / flexi day
Zeitausgleich ⇒ Time off in lieu
Einsatznachbereitung ⇒ Service call follow-up
Schulung ⇒ Training
Unterstützung helpdesk ⇒ Helpdesk support
Büro ⇒ Office
bezahlter Sonderurlaub ⇒ Paid special leave
Einsatzvorbereitung ⇒ Service call preparation
Verkaufsunterstützung ⇒ Sales support
Stand by ⇒ Standby
Unterstützung andere Abteilungen ⇒ Support for other departments
Mo ⇒ Mon
Di ⇒ Tue
Mi ⇒ Wed
Do ⇒ Thu
Fr ⇒ Fri
Sa ⇒ Sat
So ⇒ Sun
Januar ⇒ January
Februar ⇒ February
März ⇒ March
April ⇒ April
Mai ⇒ May
Juni ⇒ June
Juli ⇒ July
August ⇒ August
September ⇒ September
Oktober ⇒ October
November ⇒ November
Dezember ⇒ December
Arbeitszeit ⇒ Working time
Kundenbesuch ⇒ Customer visit
Bezahlter Sonderurlaub ⇒ Paid special leave
Remote-Support ⇒ Remote support
Büro / Werk ⇒ Office / plant
Privat ⇒ Private
Mietwagen ⇒ Rental car
Tanken ⇒ Fuel
Parken ⇒ Parking
Maut ⇒ Tolls
Taxi / ÖPNV ⇒ Taxi / public transport
Bewirtung ⇒ Hospitality
Bayern ⇒ Bavaria
kopieren & einfügen ⇒ copy & paste
eintragen ⇒ enter
Wissen öffnen ⇒ Open knowledge base
App öffnen ⇒ Open app
Miles & More öffnen ↗ ⇒ Open Miles & More ↗
Ablaufdaten von Pass, Ausweis und Visa sowie dein Miles-&-More-Status – ohne Fotos und ohne Impfungen. Gesendet wird nur, wenn du es selbst abschickst. ⇒ Expiry dates of passport, ID card and visas plus your Miles & More status – without photos and without vaccinations. Nothing is sent unless you send it yourself.
Darüber wird ausgezahlt. 0 = ohne Grenze. ⇒ Above this, hours are paid out. 0 = no limit.
Berichte & Präsentationen ⇒ Reports & presentations
Dokumenten-Download-Portal: Schaltpläne, Maschinenzeichnungen und 3D-Zeichnungen – als Verlinkung, Anmeldung wie gewohnt im Portal. ⇒ Document download portal: wiring diagrams, machine drawings and 3D drawings – as a link; sign in to the portal as usual.
. Testphase: Die Anmeldung sperrt nur die App-Oberfläche. Die Daten liegen weiter nur auf diesem Gerät; die Anmeldung über die Multivac-IT folgt. ⇒ . Test phase: the sign-in only locks the app interface. The data stays only on this device; sign-in via Multivac IT will follow.
Die Sicherungsdatei ist nicht verschlüsselt (Termine, Zeiten, Berichte, Reisen, Einstellungen inkl. Miles-&-More-Karte). Nur im eigenen OneDrive oder auf dem Firmen-Laptop ablegen, nicht per Mail verschicken. Reisedokumente sind nicht enthalten. ⇒ The backup file is not encrypted (appointments, times, reports, trips, settings incl. Miles & More card). Keep it only in your own OneDrive or on the company laptop, do not send it by email. Travel documents are not included.
Berechnung wie im SAP-Zeitnachweis: Abschnitte (Reisezeit, Kundenbesuch, Arbeit) ergeben die Anwesenheit; Lücken dazwischen gelten als Pause ⇒ Calculated as in the SAP time statement: segments (travel time, customer visit, work) make up the attendance; gaps between them count as a break
. Reisezeit ⇒ . Travel time
Gleitzeitkonto {} bis +{} Std.; was am Monatsende darüber liegt, wird mit {} % Zuschlag ausgezahlt. ⇒ Flexitime balance {} to +{} h; anything above at month end is paid out with a {} % premium.
Neujahr ⇒ New Year's Day
Heilige Drei Könige ⇒ Epiphany
Internationaler Frauentag ⇒ International Women's Day
Karfreitag ⇒ Good Friday
Ostersonntag ⇒ Easter Sunday
Ostermontag ⇒ Easter Monday
Tag der Arbeit ⇒ Labour Day
Christi Himmelfahrt ⇒ Ascension Day
Pfingstsonntag ⇒ Whit Sunday
Pfingstmontag ⇒ Whit Monday
Fronleichnam ⇒ Corpus Christi
Mariä Himmelfahrt ⇒ Assumption Day
Weltkindertag ⇒ World Children's Day
Tag der Deutschen Einheit ⇒ German Unity Day
Reformationstag ⇒ Reformation Day
Allerheiligen ⇒ All Saints' Day
Buß- und Bettag ⇒ Day of Repentance and Prayer
1. Weihnachtstag ⇒ Christmas Day
2. Weihnachtstag ⇒ Boxing Day
Hessen ⇒ Hesse
Mecklenburg-Vorpommern ⇒ Mecklenburg-Western Pomerania
Niedersachsen ⇒ Lower Saxony
Nordrhein-Westfalen ⇒ North Rhine-Westphalia
Rheinland-Pfalz ⇒ Rhineland-Palatinate
Sachsen ⇒ Saxony
Sachsen-Anhalt ⇒ Saxony-Anhalt
Thüringen ⇒ Thuringia
Österreich ⇒ Austria
Frankreich ⇒ France
Belgien ⇒ Belgium
Niederlande ⇒ Netherlands
Luxemburg ⇒ Luxembourg
Spanien ⇒ Spain
Italien ⇒ Italy
Griechenland ⇒ Greece
Zypern ⇒ Cyprus
Irland ⇒ Ireland
Dänemark ⇒ Denmark
Schweden ⇒ Sweden
Finnland ⇒ Finland
Polen ⇒ Poland
Tschechien ⇒ Czechia
Slowakei ⇒ Slovakia
Ungarn ⇒ Hungary
Slowenien ⇒ Slovenia
Kroatien ⇒ Croatia
Rumänien ⇒ Romania
Bulgarien ⇒ Bulgaria
Estland ⇒ Estonia
Lettland ⇒ Latvia
Litauen ⇒ Lithuania
Norwegen ⇒ Norway
Island ⇒ Iceland
Schweiz ⇒ Switzerland
Kanada ⇒ Canada
Großbritannien ⇒ United Kingdom
Australien ⇒ Australia
Neuseeland ⇒ New Zealand
Fidschi ⇒ Fiji
Südkorea ⇒ South Korea
Hongkong ⇒ Hong Kong
Indien ⇒ India
Indonesien / Bali ⇒ Indonesia / Bali
Singapur ⇒ Singapore
Philippinen ⇒ Philippines
Kambodscha ⇒ Cambodia
Malediven ⇒ Maldives
Mongolei ⇒ Mongolia
Türkei ⇒ Turkey
Ägypten ⇒ Egypt
Jordanien ⇒ Jordan
Saudi-Arabien ⇒ Saudi Arabia
VAE ⇒ UAE
Katar ⇒ Qatar
Aserbaidschan ⇒ Azerbaijan
Georgien ⇒ Georgia
Armenien ⇒ Armenia
Usbekistan ⇒ Uzbekistan
Kasachstan ⇒ Kazakhstan
Kirgisistan ⇒ Kyrgyzstan
Tadschikistan ⇒ Tajikistan
Moldau ⇒ Moldova
Albanien ⇒ Albania
Serbien ⇒ Serbia
Bosnien und Herzegowina ⇒ Bosnia and Herzegovina
Nordmazedonien ⇒ North Macedonia
Südafrika ⇒ South Africa
Kenia ⇒ Kenya
Tansania / Sansibar ⇒ Tanzania / Zanzibar
Mosambik ⇒ Mozambique
Marokko ⇒ Morocco
Tunesien ⇒ Tunisia
Ruanda ⇒ Rwanda
Äthiopien ⇒ Ethiopia
Simbabwe ⇒ Zimbabwe
Seychellen ⇒ Seychelles
Kap Verde ⇒ Cape Verde
Sambia ⇒ Zambia
Argentinien ⇒ Argentina
Brasilien ⇒ Brazil
Mexiko ⇒ Mexico
Kolumbien ⇒ Colombia
Bolivien ⇒ Bolivia
Kuba ⇒ Cuba
Dominikanische Republik ⇒ Dominican Republic
Jamaika ⇒ Jamaica
`;
export default DICT;
