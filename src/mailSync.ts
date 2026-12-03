/**
 * Postfach-Import: Tickets des Reisebüros aus Outlook (Microsoft 365) holen und als Reise anlegen.
 *
 * Ohne TechDesk-Server: Die App meldet sich mit dem Firmen-Login bei Microsoft an (App-Registrierung der IT,
 * Recht „Mail.Read“) und liest über Microsoft Graph nur E-Mails der eingetragenen Absender. Die E-Mails gehen
 * direkt von Microsoft auf dieses Gerät; gespeichert werden nur die erkannten Reisedaten. Anleitung: docs/MAIL_IMPORT.md
 */
import { db, getMeta, setMeta } from './db';
import { addDays, todayISO } from './lib/dates';
import { demoMails, isTicketMail, planMailImport, type MailAttachment, type MailMessage } from './lib/mailTickets';
import type { Settings } from './lib/types';

export const MAIL_CLIENT_ID: string = import.meta.env.VITE_MS_CLIENT_ID || '';
export const MAIL_TENANT_ID: string = import.meta.env.VITE_MS_TENANT_ID || '';
const SCOPES = ['Mail.Read'];
const GRAPH = 'https://graph.microsoft.com/v1.0';

export class MailLoginError extends Error {
  constructor() { super('Bitte mit dem Microsoft-Firmenkonto anmelden'); }
}

export const mailConfig = (s: Settings) => ({ clientId: s.mailClientId.trim() || MAIL_CLIENT_ID, tenantId: s.mailTenantId.trim() || MAIL_TENANT_ID });
export const mailReady = (s: Settings) => !!mailConfig(s).clientId;
export const senderList = (s: Settings) => s.mailSenders.split(/[,;\s]+/).filter(Boolean);

/* ---------- Anmeldung (MSAL, erst bei Bedarf geladen) ---------- */

type Msal = import('@azure/msal-browser').IPublicClientApplication;
let msal: { key: string; app: Promise<Msal> } | undefined;
function app(s: Settings): Promise<Msal> {
  const { clientId, tenantId } = mailConfig(s);
  if (!clientId) throw new Error('Postfach-Import ist noch nicht eingerichtet (App-Registrierung der IT fehlt)');
  const key = clientId + '|' + tenantId;
  if (msal?.key !== key) {
    msal = {
      key,
      app: import('@azure/msal-browser').then(({ createStandardPublicClientApplication }) => createStandardPublicClientApplication({
        auth: { clientId, authority: `https://login.microsoftonline.com/${tenantId || 'organizations'}`, redirectUri: new URL('auth.html', location.href).href },
        cache: { cacheLocation: 'localStorage' },
      })),
    };
  }
  return msal.app;
}

/** Token ohne Rückfrage; wirft MailLoginError, wenn eine Anmeldung nötig ist */
async function token(s: Settings): Promise<string> {
  const a = await app(s);
  const account = a.getActiveAccount() ?? a.getAllAccounts()[0];
  if (!account) throw new MailLoginError();
  try {
    return (await a.acquireTokenSilent({ scopes: SCOPES, account })).accessToken;
  } catch {
    throw new MailLoginError();
  }
}

/** Anmeldung im Microsoft-Fenster – nur aus einem Klick heraus aufrufen (Popup-Blocker) */
export async function mailLogin(s: Settings): Promise<string> {
  const a = await app(s);
  const r = await a.loginPopup({ scopes: SCOPES, prompt: 'select_account' });
  a.setActiveAccount(r.account);
  return r.account.username;
}

export async function mailAccount(s: Settings): Promise<string | undefined> {
  if (!mailReady(s)) return undefined;
  try { const a = await app(s); return (a.getActiveAccount() ?? a.getAllAccounts()[0])?.username; } catch { return undefined; }
}

export async function mailLogout(s: Settings): Promise<void> {
  const a = await app(s);
  const account = a.getActiveAccount() ?? a.getAllAccounts()[0];
  if (account) await a.clearCache({ account });
}

/* ---------- Microsoft Graph ---------- */

interface GraphMessage { id: string; subject: string; receivedDateTime: string; hasAttachments: boolean; from?: { emailAddress?: { name?: string; address?: string } }; body?: { content?: string } }
interface GraphAttachment { '@odata.type': string; name: string; contentType: string; size: number; contentBytes?: string }

async function graph<T>(tok: string, url: string, fetchFn: typeof fetch): Promise<T> {
  const res = await fetchFn(url.startsWith('http') ? url : GRAPH + url, { headers: { authorization: `Bearer ${tok}`, prefer: 'outlook.body-content-type="text"' } });
  if (res.status === 401) throw new MailLoginError();
  if (res.status === 403) throw new Error('Kein Zugriff auf das Postfach – Freigabe „Mail.Read“ bei der IT anfragen');
  if (!res.ok) throw new Error(`Microsoft Graph: Fehler ${res.status}`);
  return res.json() as Promise<T>;
}

const b64ToBlob = (b64: string, type: string) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type });

/** E-Mails der Absender seit einem Datum – inklusive Text der PDF-Anhänge */
export async function graphMails(s: Settings, since: string, fetchFn: typeof fetch = (...a) => fetch(...a)): Promise<MailMessage[]> {
  const tok = await token(s);
  const senders = senderList(s);
  const select = '$select=id,subject,from,receivedDateTime,hasAttachments,body';
  let url: string | undefined = `/me/messages?$filter=receivedDateTime ge ${since}T00:00:00Z&$orderby=receivedDateTime desc&$top=50&${select}`;
  const found: GraphMessage[] = [];
  for (let page = 0; url && page < 4; page++) {
    const r: { value: GraphMessage[]; '@odata.nextLink'?: string } = await graph(tok, url, fetchFn);
    found.push(...r.value.filter((m) => isTicketMail({ from: `${m.from?.emailAddress?.name ?? ''} <${m.from?.emailAddress?.address ?? ''}>`, subject: m.subject ?? '' }, senders)));
    url = r['@odata.nextLink'];
  }
  const out: MailMessage[] = [];
  for (const m of found) {
    const attachments: MailAttachment[] = [];
    if (m.hasAttachments) {
      const r: { value: GraphAttachment[] } = await graph(tok, `/me/messages/${encodeURIComponent(m.id)}/attachments`, fetchFn);
      for (const a of r.value) {
        if (!a.contentBytes || a.size > 8_000_000 || !(a.contentType === 'application/pdf' || /\.pdf$/i.test(a.name))) continue;
        try {
          const { pdfLines } = await import('./lib/pdfText');
          attachments.push({ name: a.name, type: 'application/pdf', text: (await pdfLines(b64ToBlob(a.contentBytes, 'application/pdf'))).join('\n') });
        } catch { /* unlesbares PDF überspringen */ }
      }
    }
    out.push({ id: m.id, from: m.from?.emailAddress?.address ?? '', subject: m.subject ?? '', received: m.receivedDateTime, body: m.body?.content ?? '', attachments });
  }
  return out;
}

/* ---------- Abgleich ---------- */

export interface MailSyncResult { checked: number; created: number; updated: number; skipped: number }
const SEEN = 'mail-seen';
export const LAST = 'mail-last-check';

/** Neue Ticket-Mails holen und als Reise anlegen bzw. ergänzen. Schon verarbeitete Mails werden übersprungen. */
export async function syncMail(s: Settings): Promise<MailSyncResult> {
  if (s.mailMode === 'aus') throw new Error('Postfach-Import ist ausgeschaltet');
  const demo = s.mailMode === 'demo';
  const mails = demo ? demoMails(todayISO()) : await graphMails(s, addDays(todayISO(), -45));
  const seen = new Set((await getMeta<string[]>(SEEN)) ?? []);
  const fresh = mails.filter((m) => !seen.has(m.id)).sort((a, b) => a.received.localeCompare(b.received));
  const now = new Date().toISOString();
  let plan = { created: 0, updated: 0, skipped: 0 };
  await db.transaction('rw', [db.trips, db.events, db.meta], async () => {
    const p = planMailImport(await db.trips.toArray(), fresh, now, demo);
    await db.trips.bulkPut(p.put);
    await db.events.bulkPut(p.events);
    plan = p;
    await setMeta(SEEN, [...seen, ...fresh.map((m) => m.id)].slice(-500));
    await setMeta(LAST, now);
  });
  return { checked: fresh.length, ...plan };
}

/** Demo zurücksetzen: verarbeitete Demo-Mails vergessen, damit sie erneut importiert werden können */
export async function resetMailDemo(): Promise<void> {
  const seen = ((await getMeta<string[]>(SEEN)) ?? []).filter((id) => !id.startsWith('demo-msg-'));
  await setMeta(SEEN, seen);
}

export const mailMessage = (r: MailSyncResult) =>
  r.created || r.updated
    ? `Postfach: ${r.created ? `${r.created} ${r.created === 1 ? 'Reise' : 'Reisen'} angelegt` : ''}${r.created && r.updated ? ' · ' : ''}${r.updated ? `${r.updated} ergänzt` : ''}`
    : r.checked ? `Postfach: ${r.checked} E-Mails geprüft, kein Flug erkannt` : 'Postfach: keine neuen Tickets';
