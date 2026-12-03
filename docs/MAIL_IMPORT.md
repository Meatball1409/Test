# Postfach-Import: Tickets vom Reisebüro aus Outlook

TechDesk liest Flugtickets und Reisepläne, die das Reisebüro per E-Mail schickt, aus dem Outlook-Postfach des Technikers
und legt daraus unter **Reisen** eine Reise an (Flüge, Termine, Zielort, Land, Buchungscode, Ticketnummer, Hotel).
Ist für den Zeitraum schon eine Reise angelegt, wird sie ergänzt. Eine Umbuchung mit demselben Buchungscode aktualisiert die Reise.

## So funktioniert es

- **Kein TechDesk-Server.** Die App meldet sich direkt bei Microsoft an (OAuth 2.0 mit PKCE, Bibliothek MSAL) und ruft
  Microsoft Graph vom Gerät aus auf. E-Mails gehen nur von Microsoft auf das Gerät des Technikers.
- **Nur das eigene Postfach**, nur mit dem delegierten Recht `Mail.Read`. Kein Zugriff auf fremde Postfächer, kein Senden, kein Löschen.
- **Nur E-Mails des Reisebüros:** TechDesk holt die E-Mails der letzten 45 Tage und wertet nur die aus, deren Absender
  in den Einstellungen eingetragen ist (z. B. `@reisebuero.de`). Ohne Eintrag nur Betreffe wie „E-Ticket“, „Reiseplan“, „Itinerary“.
- **Gespeichert werden nur die erkannten Reisedaten** (lokal in IndexedDB), nicht die E-Mails oder Anhänge.
  Verarbeitete Nachrichten-IDs werden gemerkt, damit nichts doppelt importiert wird.
- Die Erkennung läuft komplett auf dem Gerät (Textmuster, PDF-Text mit pdf.js). Es wird keine KI und kein externer Dienst genutzt.
- Beim Öffnen von **Reisen** prüft TechDesk automatisch, höchstens alle 30 Minuten. Zusätzlich gibt es den Knopf „Postfach prüfen“.

## Einrichtung durch die IT (Microsoft Entra ID)

1. **Entra ID → App-Registrierungen → Neue Registrierung**
   - Name: `TechDesk`
   - Kontotypen: *Nur Konten in diesem Organisationsverzeichnis*
   - Umleitungs-URI: Plattform **Single-Page-Anwendung (SPA)**, URI `https://techdesk-service.github.io/Test/auth.html`
2. **API-Berechtigungen:** Microsoft Graph → *Delegierte Berechtigungen* → `Mail.Read` (sowie `openid`, `profile`, `offline_access`, sind Standard).
   Optional *Administratorzustimmung erteilen*, dann fragt Microsoft die Techniker nicht einzeln.
3. **Kein geheimer Schlüssel nötig** (öffentlicher Client, PKCE).
4. Werte an TechDesk übergeben – eine der beiden Möglichkeiten:
   - beim Build als Umgebungsvariablen `VITE_MS_CLIENT_ID` (Anwendungs-ID) und `VITE_MS_TENANT_ID` (Verzeichnis-ID), z. B. als
     Repository-Variablen im Deploy-Workflow, oder
   - in der App unter **Einstellungen → Postfach-Import → Für die IT: App-Registrierung** eintragen (nur für dieses Gerät).
5. Optional per *Bedingtem Zugriff* auf verwaltete Geräte beschränken.

## Datenschutz und Mitbestimmung

Vor dem Live-Betrieb mit Datenschutz und gegebenenfalls Betriebsrat abstimmen: Die App erhält Lesezugriff auf das
Postfach des angemeldeten Mitarbeiters. Ausgewertet und gespeichert werden aber nur Reisedaten aus E-Mails des Reisebüros,
nur auf dem Gerät des Mitarbeiters und nur nach eigener Anmeldung. Abmelden geht jederzeit unter Einstellungen.

## Erkannte Formate

- Reisepläne aus Buchungssystemen (Amadeus, Sabre, Galileo), deutsch und englisch, als Mailtext oder PDF-Anhang
- E-Tickets der Airlines (Lufthansa-Gruppe, Turkish, Emirates, United usw.)
- Flugzeilen wie `LH 430 14DEC MUC 10:25 ORD 13:05` oder `Abflug: Frankfurt (FRA) 11:40 Uhr`

Die Werte sind Vorschläge. Die Reise wird mit dem Hinweis „Aus E-Mail“ markiert, Kunde und Hotel ergänzt der Techniker.
Neue Vorlagen eines Reisebüros lassen sich mit einer (geschwärzten) Beispiel-Mail in `src/lib/mailTickets.ts` ergänzen.
