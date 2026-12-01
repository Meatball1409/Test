/** Machine Software Board: Maschinen-Seite direkt öffnen – Adresse …/machine/{Maschinennummer} */
export function msbLink(base: string, q: string): string | null {
  const root = base.trim().replace(/\/+$/, '');
  const n = q.trim().replace(/\s+/g, '');
  if (!/^https:\/\//.test(root) || !/^\d{4,10}$/.test(n)) return null;
  return `${root}/machine/${n}`;
}
