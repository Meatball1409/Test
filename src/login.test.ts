import { describe, expect, it } from 'vitest';
import { checkLogin } from './Login';

describe('Anmeldung (Testphase)', () => {
  it('Test / Test, Benutzername ohne Groß-/Kleinschreibung', async () => {
    expect(await checkLogin('Test', 'Test')).toBe(true);
    expect(await checkLogin(' test ', 'Test')).toBe(true);
    expect(await checkLogin('Test', 'test')).toBe(false);
    expect(await checkLogin('Admin', 'Test')).toBe(false);
  });
});
