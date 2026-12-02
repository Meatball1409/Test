/**
 * Vorläufige Anmeldung für die Testphase – bis die Anmeldung über die IT (Firmenkonto) kommt.
 * Wichtig: Das ist eine Zugangssperre in der App, kein Schutz der Daten. Die Daten liegen weiter nur auf dem Gerät.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** SHA-256 von „techdesk:<benutzer klein>:<passwort>“ – Testzugang Test / Test */
const ACCOUNTS = ['54f98b999875d04bd9c63de535edbb767a1068dee533a21961e81d1642bf063f'];
const KEY = 'techdesk-login';
const MAX_TRIES = 5, LOCK_MS = 30_000;

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export async function checkLogin(user: string, pw: string): Promise<boolean> {
  return ACCOUNTS.includes(await sha256(`techdesk:${user.trim().toLowerCase()}:${pw}`));
}

const read = (): string | null => { try { return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY); } catch { return null; } };
export function logout() {
  try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* egal */ }
  location.reload();
}
export const currentUser = () => read();

export function LoginGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(read);
  if (user) return <>{children}</>;
  return <LoginScreen onLogin={setUser} />;
}

function LoginScreen({ onLogin }: { onLogin: (u: string) => void }) {
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const tries = useRef(0), lockedUntil = useRef(0);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = setTimeout(() => nameRef.current?.focus(), 2500); return () => clearTimeout(t); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (Date.now() < lockedUntil.current) { setErr(`Zu viele Versuche – bitte ${Math.ceil((lockedUntil.current - Date.now()) / 1000)} s warten.`); return; }
    if (!name.trim() || !pw) { setErr('Bitte Benutzername und Passwort eingeben.'); setShake((x) => x + 1); return; }
    setBusy(true);
    const ok = await checkLogin(name, pw).catch(() => false);
    setBusy(false);
    if (!ok) {
      tries.current++;
      if (tries.current >= MAX_TRIES) { lockedUntil.current = Date.now() + LOCK_MS; tries.current = 0; }
      setErr('Benutzername oder Passwort ist falsch.'); setShake((x) => x + 1); setPw('');
      return;
    }
    const u = name.trim();
    try { (keep ? localStorage : sessionStorage).setItem(KEY, u); } catch { /* privat */ }
    onLogin(u);
  }

  return (
    <div className="login">
      <div className="login-glow" aria-hidden="true" />
      <main className="login-box">
        <img src="icon.svg" alt="" className="login-logo" />
        <h1>TechDesk</h1>
        <p className="login-sub">Anmelden, um fortzufahren</p>
        <form key={shake} className={`login-form${shake ? ' shake' : ''}`} onSubmit={submit} noValidate>
          <label><span>Benutzername</span>
            <input ref={nameRef} value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next" />
          </label>
          <label><span>Passwort</span>
            <div className="login-pw">
              <input aria-label="Passwort" type={show ? 'text' : 'password'} value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} autoComplete="current-password" enterKeyHint="go" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Passwort verbergen' : 'Passwort anzeigen'}>{show ? 'Verbergen' : 'Anzeigen'}</button>
            </div>
          </label>
          <label className="login-keep"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Angemeldet bleiben</label>
          {err && <p className="login-err" role="alert">{err}</p>}
          <button className="login-btn" disabled={busy}>{busy ? 'Prüfe …' : 'Anmelden'}</button>
        </form>
        <p className="login-note">Testphase · Zugang über die Multivac-IT folgt</p>
      </main>
      <small className="login-foot">MULTIVAC SERVICE</small>
    </div>
  );
}
