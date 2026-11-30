/**
 * Dokumenten-Download-Portal (intern, mu-pdmweb): Such- und Download-Links.
 * Alle Formulare des Portals arbeiten mit GET – Suchen lassen sich daher direkt als Link öffnen.
 */

export type PdmKind = 'artikel' | 'projekt' | 'maschine' | 'kundenauftrag' | 'fertigungsauftrag';
export const PDM_FORMATS = [
  { id: 'PDF', label: 'PDF' }, { id: 'STEP', label: 'STEP' }, { id: 'EASM', label: 'E-Drawing' },
  { id: 'Dxf', label: 'DXF' }, { id: 'GEO', label: 'GEO' }, { id: 'XV3', label: 'XV3' },
] as const;
export type PdmFormat = (typeof PDM_FORMATS)[number]['id'];

const SEARCH_FIELD: Record<Exclude<PdmKind, 'artikel'>, string> = {
  projekt: 'ProjectNumber', maschine: 'MachineNumber', kundenauftrag: 'OrderNumber', fertigungsauftrag: 'ProductionOrderNumber',
};

/** Artikelnummern aus einer Eingabe (getrennt durch Leerzeichen, Komma oder Strichpunkt) */
export const splitNumbers = (v: string) => v.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);

/** Link ins Portal; base = Startadresse, z. B. https://mu-pdmweb/DocumentDownloadPortal */
export function pdmLink(base: string, kind: PdmKind, value: string, opts: { version?: string; formats?: PdmFormat[]; archived?: boolean } = {}): string | null {
  const root = base.replace(/\/+$/, '');
  const v = value.trim();
  if (!root || !v) return null;
  const qs = (pairs: [string, string][]) => pairs.map(([k, x]) => `${k}=${encodeURIComponent(x)}`).join('&');
  if (kind === 'artikel') {
    const items = splitNumbers(v);
    if (items.length > 1) {
      const formats = opts.formats?.length ? opts.formats : (['PDF'] as PdmFormat[]);
      return `${root}/Home/MassDownload?${qs([['MassDownloadItemNumbers', items.join(';')], ...formats.map((f): [string, string] => ['DownloadFormat', f])])}`;
    }
    return `${root}?${qs([['ItemNumber', items[0]], ['ItemVersion', opts.version?.trim() ?? '']])}`;
  }
  const fields = Object.values(SEARCH_FIELD).map((f): [string, string] => [f, f === SEARCH_FIELD[kind] ? v : '']);
  if (opts.archived) fields.push(['agreecheckbox', 'on']);
  return `${root}/Home/NewSearch?${qs(fields)}`;
}
