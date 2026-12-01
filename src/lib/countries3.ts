/** ISO-3166 alpha-3 (wie in der maschinenlesbaren Zone) → deutscher Ländername wie in der Visa-Liste, dazu englische Namen für E-Visa-PDFs */
const C: [string, string, string][] = [
  ['AFG', 'Afghanistan', 'Afghanistan'], ['EGY', 'Ägypten', 'Egypt'], ['ALB', 'Albanien', 'Albania'], ['DZA', 'Algerien', 'Algeria'],
  ['AGO', 'Angola', 'Angola'], ['ARG', 'Argentinien', 'Argentina'], ['ARM', 'Armenien', 'Armenia'], ['ABW', 'Aruba', 'Aruba'],
  ['AZE', 'Aserbaidschan', 'Azerbaijan'], ['ETH', 'Äthiopien', 'Ethiopia'], ['AUS', 'Australien', 'Australia'], ['BHS', 'Bahamas', 'Bahamas'],
  ['BHR', 'Bahrain', 'Bahrain'], ['BRB', 'Barbados', 'Barbados'], ['BLR', 'Belarus', 'Belarus'], ['BEL', 'Belgien', 'Belgium'],
  ['BLZ', 'Belize', 'Belize'], ['BEN', 'Benin', 'Benin'], ['BTN', 'Bhutan', 'Bhutan'], ['BOL', 'Bolivien', 'Bolivia'],
  ['BIH', 'Bosnien und Herzegowina', 'Bosnia'], ['BWA', 'Botswana', 'Botswana'], ['BRA', 'Brasilien', 'Brazil'], ['BGR', 'Bulgarien', 'Bulgaria'],
  ['BFA', 'Burkina Faso', 'Burkina Faso'], ['BDI', 'Burundi', 'Burundi'], ['CHL', 'Chile', 'Chile'], ['CHN', 'China', 'China'],
  ['CRI', 'Costa Rica', 'Costa Rica'], ['CUW', 'Curaçao', 'Curacao'], ['DNK', 'Dänemark', 'Denmark'], ['D', 'Deutschland', 'Germany'],
  ['DEU', 'Deutschland', 'Germany'], ['DOM', 'Dominikanische Republik', 'Dominican Republic'], ['COD', 'DR Kongo', 'Democratic Republic of the Congo'],
  ['ECU', 'Ecuador', 'Ecuador'], ['SLV', 'El Salvador', 'El Salvador'], ['CIV', 'Elfenbeinküste', "Cote d'Ivoire"], ['ERI', 'Eritrea', 'Eritrea'],
  ['EST', 'Estland', 'Estonia'], ['FJI', 'Fidschi', 'Fiji'], ['FIN', 'Finnland', 'Finland'], ['FRA', 'Frankreich', 'France'],
  ['GMB', 'Gambia', 'Gambia'], ['GEO', 'Georgien', 'Georgia'], ['GHA', 'Ghana', 'Ghana'], ['GRC', 'Griechenland', 'Greece'],
  ['GBR', 'Großbritannien', 'United Kingdom'], ['GTM', 'Guatemala', 'Guatemala'], ['HTI', 'Haiti', 'Haiti'], ['HND', 'Honduras', 'Honduras'],
  ['HKG', 'Hongkong', 'Hong Kong'], ['IND', 'Indien', 'India'], ['IDN', 'Indonesien / Bali', 'Indonesia'], ['IRQ', 'Irak', 'Iraq'],
  ['IRN', 'Iran', 'Iran'], ['IRL', 'Irland', 'Ireland'], ['ISL', 'Island', 'Iceland'], ['ISR', 'Israel', 'Israel'],
  ['ITA', 'Italien', 'Italy'], ['JAM', 'Jamaika', 'Jamaica'], ['JPN', 'Japan', 'Japan'], ['YEM', 'Jemen', 'Yemen'],
  ['JOR', 'Jordanien', 'Jordan'], ['KHM', 'Kambodscha', 'Cambodia'], ['CMR', 'Kamerun', 'Cameroon'], ['CAN', 'Kanada', 'Canada'],
  ['CPV', 'Kap Verde', 'Cabo Verde'], ['KAZ', 'Kasachstan', 'Kazakhstan'], ['QAT', 'Katar', 'Qatar'], ['KEN', 'Kenia', 'Kenya'],
  ['KGZ', 'Kirgisistan', 'Kyrgyzstan'], ['COL', 'Kolumbien', 'Colombia'], ['HRV', 'Kroatien', 'Croatia'], ['CUB', 'Kuba', 'Cuba'],
  ['LAO', 'Laos', 'Laos'], ['LVA', 'Lettland', 'Latvia'], ['LBN', 'Libanon', 'Lebanon'], ['LBR', 'Liberia', 'Liberia'],
  ['LBY', 'Libyen', 'Libya'], ['LTU', 'Litauen', 'Lithuania'], ['LUX', 'Luxemburg', 'Luxembourg'], ['MAC', 'Macau', 'Macao'],
  ['MYS', 'Malaysia', 'Malaysia'], ['MDV', 'Malediven', 'Maldives'], ['MLI', 'Mali', 'Mali'], ['MLT', 'Malta', 'Malta'],
  ['MAR', 'Marokko', 'Morocco'], ['MRT', 'Mauretanien', 'Mauritania'], ['MUS', 'Mauritius', 'Mauritius'], ['MEX', 'Mexiko', 'Mexico'],
  ['MDA', 'Moldau', 'Moldova'], ['MNG', 'Mongolei', 'Mongolia'], ['MNE', 'Montenegro', 'Montenegro'], ['MOZ', 'Mosambik', 'Mozambique'],
  ['MMR', 'Myanmar', 'Myanmar'], ['NAM', 'Namibia', 'Namibia'], ['NRU', 'Nauru', 'Nauru'], ['NPL', 'Nepal', 'Nepal'],
  ['NZL', 'Neuseeland', 'New Zealand'], ['NIC', 'Nicaragua', 'Nicaragua'], ['NLD', 'Niederlande', 'Netherlands'], ['NER', 'Niger', 'Niger'],
  ['NGA', 'Nigeria', 'Nigeria'], ['PRK', 'Nordkorea', 'North Korea'], ['MKD', 'Nordmazedonien', 'North Macedonia'], ['NOR', 'Norwegen', 'Norway'],
  ['OMN', 'Oman', 'Oman'], ['AUT', 'Österreich', 'Austria'], ['PAK', 'Pakistan', 'Pakistan'], ['PSE', 'Palästinensische Gebiete', 'Palestine'],
  ['PAN', 'Panama', 'Panama'], ['PRY', 'Paraguay', 'Paraguay'], ['PER', 'Peru', 'Peru'], ['PHL', 'Philippinen', 'Philippines'],
  ['POL', 'Polen', 'Poland'], ['PRT', 'Portugal', 'Portugal'], ['COG', 'Republik Kongo', 'Republic of the Congo'], ['RWA', 'Ruanda', 'Rwanda'],
  ['ROU', 'Rumänien', 'Romania'], ['RUS', 'Russland', 'Russia'], ['ZMB', 'Sambia', 'Zambia'], ['SAU', 'Saudi-Arabien', 'Saudi Arabia'],
  ['SWE', 'Schweden', 'Sweden'], ['CHE', 'Schweiz', 'Switzerland'], ['SEN', 'Senegal', 'Senegal'], ['SRB', 'Serbien', 'Serbia'],
  ['SYC', 'Seychellen', 'Seychelles'], ['ZWE', 'Simbabwe', 'Zimbabwe'], ['SGP', 'Singapur', 'Singapore'], ['SVK', 'Slowakei', 'Slovakia'],
  ['SVN', 'Slowenien', 'Slovenia'], ['SOM', 'Somalia', 'Somalia'], ['ESP', 'Spanien', 'Spain'], ['LKA', 'Sri Lanka', 'Sri Lanka'],
  ['ZAF', 'Südafrika', 'South Africa'], ['SDN', 'Sudan', 'Sudan'], ['KOR', 'Südkorea', 'Korea'], ['SSD', 'Südsudan', 'South Sudan'],
  ['SUR', 'Suriname', 'Suriname'], ['SYR', 'Syrien', 'Syria'], ['TJK', 'Tadschikistan', 'Tajikistan'], ['TWN', 'Taiwan', 'Taiwan'],
  ['TZA', 'Tansania / Sansibar', 'Tanzania'], ['THA', 'Thailand', 'Thailand'], ['TGO', 'Togo', 'Togo'], ['TCD', 'Tschad', 'Chad'],
  ['CZE', 'Tschechien', 'Czech'], ['TUN', 'Tunesien', 'Tunisia'], ['TUR', 'Türkei', 'Turkey'], ['TKM', 'Turkmenistan', 'Turkmenistan'],
  ['UGA', 'Uganda', 'Uganda'], ['UKR', 'Ukraine', 'Ukraine'], ['HUN', 'Ungarn', 'Hungary'], ['URY', 'Uruguay', 'Uruguay'],
  ['USA', 'USA', 'United States'], ['UZB', 'Usbekistan', 'Uzbekistan'], ['ARE', 'VAE', 'United Arab Emirates'], ['VEN', 'Venezuela', 'Venezuela'],
  ['VNM', 'Vietnam', 'Vietnam'], ['CAF', 'Zentralafrikanische Republik', 'Central African Republic'], ['CYP', 'Zypern', 'Cyprus'],
];

const BY3 = new Map(C.map(([a, de]) => [a, de]));
export const countryFromIso3 = (code: string): string => BY3.get(code.replace(/</g, '')) ?? code.replace(/</g, '');

/** Land in einem Freitext (E-Visum, ESTA, eTA …) finden – deutsch oder englisch */
export function countryInText(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/\besta\b/.test(t)) return 'USA';
  if (/\bk-?eta\b/.test(t)) return 'Südkorea';
  if (/\betias\b/.test(t)) return undefined;
  let best: { de: string; i: number } | undefined;
  for (const [, de, en] of C) {
    for (const name of [de.split(' / ')[0], en]) {
      const i = t.indexOf(name.toLowerCase());
      if (i >= 0 && name !== 'Germany' && name !== 'Deutschland' && (!best || i < best.i)) best = { de, i };
    }
  }
  return best?.de;
}
