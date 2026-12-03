/** Rückkehrseite der Microsoft-Anmeldung (Popup): Ergebnis an TechDesk übergeben, Fenster schließt sich dann */
import { broadcastResponseToMainFrame } from '@azure/msal-browser/redirect-bridge';

broadcastResponseToMainFrame().catch(() => {
  document.body.innerHTML = '<p>Anmeldung fehlgeschlagen. Fenster schließen und in TechDesk erneut versuchen.</p>';
});
