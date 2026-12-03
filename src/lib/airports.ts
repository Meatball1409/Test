/** Flughäfen (IATA-Code → Stadt, Land) für die Ticketerkennung. Ländernamen wie im Visa-Kompass. */
const RAW = `
FRA Frankfurt Deutschland|MUC München Deutschland|DUS Düsseldorf Deutschland|HAM Hamburg Deutschland|BER Berlin Deutschland|STR Stuttgart Deutschland|CGN Köln/Bonn Deutschland|HAJ Hannover Deutschland|NUE Nürnberg Deutschland|LEJ Leipzig Deutschland|DRS Dresden Deutschland|BRE Bremen Deutschland|FMM Memmingen Deutschland|FDH Friedrichshafen Deutschland|DTM Dortmund Deutschland|PAD Paderborn Deutschland|FKB Karlsruhe/Baden-Baden Deutschland|SCN Saarbrücken Deutschland|MSR Münster/Osnabrück Deutschland|FMO Münster/Osnabrück Deutschland|NRN Weeze Deutschland|HHN Hahn Deutschland
VIE Wien Österreich|SZG Salzburg Österreich|INN Innsbruck Österreich|GRZ Graz Österreich|LNZ Linz Österreich|ZRH Zürich Schweiz|GVA Genf Schweiz|BSL Basel Schweiz|BRN Bern Schweiz
CDG Paris Frankreich|ORY Paris Frankreich|LYS Lyon Frankreich|NCE Nizza Frankreich|MRS Marseille Frankreich|TLS Toulouse Frankreich|NTE Nantes Frankreich|BOD Bordeaux Frankreich|SXB Straßburg Frankreich|RNS Rennes Frankreich|LIL Lille Frankreich
AMS Amsterdam Niederlande|EIN Eindhoven Niederlande|RTM Rotterdam Niederlande|BRU Brüssel Belgien|CRL Charleroi Belgien|LUX Luxemburg Luxemburg
MAD Madrid Spanien|BCN Barcelona Spanien|VLC Valencia Spanien|AGP Málaga Spanien|BIO Bilbao Spanien|SVQ Sevilla Spanien|PMI Palma Spanien|LIS Lissabon Portugal|OPO Porto Portugal
FCO Rom Italien|MXP Mailand Italien|LIN Mailand Italien|BGY Bergamo Italien|VCE Venedig Italien|BLQ Bologna Italien|TRN Turin Italien|NAP Neapel Italien|VRN Verona Italien|FLR Florenz Italien|PSA Pisa Italien|BRI Bari Italien|CTA Catania Italien|PMO Palermo Italien
ATH Athen Griechenland|SKG Thessaloniki Griechenland|MLA Malta Malta|LCA Larnaka Zypern|DUB Dublin Irland|ORK Cork Irland
CPH Kopenhagen Dänemark|BLL Billund Dänemark|AAL Aalborg Dänemark|ARN Stockholm Schweden|GOT Göteborg Schweden|MMX Malmö Schweden|HEL Helsinki Finnland|OSL Oslo Norwegen|BGO Bergen Norwegen|TRD Trondheim Norwegen|SVG Stavanger Norwegen|KEF Reykjavík Island
WAW Warschau Polen|KRK Krakau Polen|GDN Danzig Polen|WRO Breslau Polen|POZ Posen Polen|KTW Kattowitz Polen|PRG Prag Tschechien|BRQ Brünn Tschechien|BTS Bratislava Slowakei|BUD Budapest Ungarn|LJU Ljubljana Slowenien|ZAG Zagreb Kroatien|SPU Split Kroatien|OTP Bukarest Rumänien|CLJ Cluj Rumänien|SOF Sofia Bulgarien|TLL Tallinn Estland|RIX Riga Lettland|VNO Vilnius Litauen
LHR London Großbritannien|LGW London Großbritannien|STN London Großbritannien|LCY London Großbritannien|LTN London Großbritannien|MAN Manchester Großbritannien|BHX Birmingham Großbritannien|EDI Edinburgh Großbritannien|GLA Glasgow Großbritannien|BRS Bristol Großbritannien|NCL Newcastle Großbritannien|LBA Leeds Großbritannien|ABZ Aberdeen Großbritannien|BFS Belfast Großbritannien
IST Istanbul Türkei|SAW Istanbul Türkei|ESB Ankara Türkei|ADB Izmir Türkei|AYT Antalya Türkei|BEG Belgrad Serbien|SKP Skopje Nordmazedonien|TIA Tirana Albanien|SJJ Sarajevo Bosnien und Herzegowina|TGD Podgorica Montenegro|KIV Chișinău Moldau|TBS Tiflis Georgien|EVN Jerewan Armenien|GYD Baku Aserbaidschan
JFK New York USA|EWR Newark USA|LGA New York USA|BOS Boston USA|ORD Chicago USA|ATL Atlanta USA|IAD Washington USA|DCA Washington USA|PHL Philadelphia USA|CLT Charlotte USA|MIA Miami USA|MCO Orlando USA|DFW Dallas USA|IAH Houston USA|DEN Denver USA|PHX Phoenix USA|LAX Los Angeles USA|SFO San Francisco USA|SEA Seattle USA|SAN San Diego USA|LAS Las Vegas USA|MSP Minneapolis USA|DTW Detroit USA|STL St. Louis USA|MCI Kansas City USA|CVG Cincinnati USA|CLE Cleveland USA|PIT Pittsburgh USA|BNA Nashville USA|RDU Raleigh USA|MKE Milwaukee USA|IND Indianapolis USA|SLC Salt Lake City USA|PDX Portland USA|AUS Austin USA|SAT San Antonio USA|OMA Omaha USA|DSM Des Moines USA|GRR Grand Rapids USA|BWI Baltimore USA|TPA Tampa USA|SJC San José USA|OAK Oakland USA|SMF Sacramento USA|BUF Buffalo USA|CMH Columbus USA|MEM Memphis USA|SDF Louisville USA|ATW Appleton USA|GSP Greenville USA|BOI Boise USA|ANC Anchorage USA|HNL Honolulu USA
YYZ Toronto Kanada|YUL Montréal Kanada|YVR Vancouver Kanada|YYC Calgary Kanada|YEG Edmonton Kanada|YOW Ottawa Kanada|YWG Winnipeg Kanada|YHZ Halifax Kanada|YQB Québec Kanada|YXE Saskatoon Kanada
MEX Mexiko-Stadt Mexiko|GDL Guadalajara Mexiko|MTY Monterrey Mexiko|QRO Querétaro Mexiko|CUN Cancún Mexiko|BJX León Mexiko|PTY Panama-Stadt Panama|SJO San José Costa Rica|GUA Guatemala-Stadt Guatemala|SAL San Salvador El Salvador|HAV Havanna Kuba|SDQ Santo Domingo Dominikanische Republik|PUJ Punta Cana Dominikanische Republik|KIN Kingston Jamaika|MBJ Montego Bay Jamaika|BGI Bridgetown Barbados|NAS Nassau Bahamas|CUR Willemstad Curaçao|AUA Oranjestad Aruba
GRU São Paulo Brasilien|GIG Rio de Janeiro Brasilien|CNF Belo Horizonte Brasilien|POA Porto Alegre Brasilien|CWB Curitiba Brasilien|VCP Campinas Brasilien|BSB Brasília Brasilien|REC Recife Brasilien|FLN Florianópolis Brasilien|EZE Buenos Aires Argentinien|AEP Buenos Aires Argentinien|COR Córdoba Argentinien|MDZ Mendoza Argentinien|SCL Santiago de Chile Chile|PMC Puerto Montt Chile|LIM Lima Peru|BOG Bogotá Kolumbien|MDE Medellín Kolumbien|CLO Cali Kolumbien|UIO Quito Ecuador|GYE Guayaquil Ecuador|MVD Montevideo Uruguay|ASU Asunción Paraguay|VVI Santa Cruz Bolivien|LPB La Paz Bolivien|PBM Paramaribo Suriname
PEK Peking China|PKX Peking China|PVG Shanghai China|SHA Shanghai China|CAN Guangzhou China|SZX Shenzhen China|CTU Chengdu China|TFU Chengdu China|CKG Chongqing China|HGH Hangzhou China|NKG Nanjing China|TAO Qingdao China|XIY Xi'an China|WUH Wuhan China|TSN Tianjin China|SHE Shenyang China|DLC Dalian China|XMN Xiamen China|KMG Kunming China|HKG Hongkong Hongkong|MFM Macau Macau|TPE Taipeh Taiwan|KHH Kaohsiung Taiwan
NRT Tokio Japan|HND Tokio Japan|KIX Osaka Japan|ITM Osaka Japan|NGO Nagoya Japan|FUK Fukuoka Japan|CTS Sapporo Japan|ICN Seoul Südkorea|GMP Seoul Südkorea|PUS Busan Südkorea
BKK Bangkok Thailand|DMK Bangkok Thailand|HKT Phuket Thailand|CNX Chiang Mai Thailand|SIN Singapur Singapur|KUL Kuala Lumpur Malaysia|PEN Penang Malaysia|CGK Jakarta Indonesien|SUB Surabaya Indonesien|DPS Denpasar Indonesien|MNL Manila Philippinen|CEB Cebu Philippinen|SGN Ho-Chi-Minh-Stadt Vietnam|HAN Hanoi Vietnam|DAD Da Nang Vietnam|PNH Phnom Penh Kambodscha|VTE Vientiane Laos|RGN Yangon Myanmar|KTM Kathmandu Nepal|CMB Colombo Sri Lanka|MLE Malé Malediven|ULN Ulaanbaatar Mongolei|ALA Almaty Kasachstan|NQZ Astana Kasachstan|TAS Taschkent Usbekistan|FRU Bischkek Kirgisistan|DYU Duschanbe Tadschikistan
DEL Delhi Indien|BOM Mumbai Indien|BLR Bengaluru Indien|MAA Chennai Indien|HYD Hyderabad Indien|CCU Kolkata Indien|AMD Ahmedabad Indien|PNQ Pune Indien|COK Kochi Indien|KHI Karatschi Pakistan|LHE Lahore Pakistan|ISB Islamabad Pakistan
DXB Dubai VAE|DWC Dubai VAE|AUH Abu Dhabi VAE|SHJ Sharjah VAE|DOH Doha Katar|BAH Manama Bahrain|MCT Maskat Oman|RUH Riad Saudi-Arabien|JED Dschidda Saudi-Arabien|DMM Dammam Saudi-Arabien|AMM Amman Jordanien|TLV Tel Aviv Israel|CAI Kairo Ägypten|HRG Hurghada Ägypten|SSH Scharm El-Scheich Ägypten
CMN Casablanca Marokko|RAK Marrakesch Marokko|TUN Tunis Tunesien|JNB Johannesburg Südafrika|CPT Kapstadt Südafrika|DUR Durban Südafrika|NBO Nairobi Kenia|MBA Mombasa Kenia|DAR Daressalam Tansania|ZNZ Sansibar Tansania|JRO Kilimandscharo Tansania|ADD Addis Abeba Äthiopien|EBB Entebbe Uganda|KGL Kigali Ruanda|WDH Windhoek Namibia|HRE Harare Simbabwe|LUN Lusaka Sambia|GBE Gaborone Botswana|MPM Maputo Mosambik|LAD Luanda Angola|DSS Dakar Senegal|BJL Banjul Gambia|MRU Mauritius Mauritius|SEZ Mahé Seychellen|RAI Praia Kap Verde|SID Sal Kap Verde
SYD Sydney Australien|MEL Melbourne Australien|BNE Brisbane Australien|PER Perth Australien|ADL Adelaide Australien|AKL Auckland Neuseeland|CHC Christchurch Neuseeland|WLG Wellington Neuseeland|NAN Nadi Fidschi
`;

export interface Airport { code: string; city: string; country: string }
export const AIRPORTS: Record<string, Airport> = Object.fromEntries(
  RAW.split(/[|\n]/).map((s) => s.trim()).filter(Boolean).map((s) => {
    const [code, ...rest] = s.split(' ');
    // Stadt = alles bis auf das Land; Länder mit Leerzeichen bzw. Mehrwort-Namen zuerst prüfen
    const multi = ['Bosnien und Herzegowina', 'Dominikanische Republik', 'Costa Rica', 'El Salvador', 'Sri Lanka', 'Kap Verde'].find((c) => rest.join(' ').endsWith(' ' + c));
    const country = multi ?? rest[rest.length - 1];
    const city = rest.join(' ').slice(0, -(country.length + 1));
    return [code, { code, city, country }];
  }),
);
/** Stadtnamen (deutsch/englisch, Großbuchstaben) → Flughafen – für Tickets ohne Codes in Klammern */
const CITY_ALIASES: Record<string, string> = {
  FRANKFURT: 'FRA', MUNICH: 'MUC', MUENCHEN: 'MUC', MÜNCHEN: 'MUC', DUSSELDORF: 'DUS', DUESSELDORF: 'DUS', DÜSSELDORF: 'DUS', HAMBURG: 'HAM', BERLIN: 'BER', STUTTGART: 'STR',
  COLOGNE: 'CGN', KOELN: 'CGN', KÖLN: 'CGN', HANNOVER: 'HAJ', HANOVER: 'HAJ', NUREMBERG: 'NUE', NUERNBERG: 'NUE', NÜRNBERG: 'NUE', MEMMINGEN: 'FMM', FRIEDRICHSHAFEN: 'FDH',
  VIENNA: 'VIE', WIEN: 'VIE', ZURICH: 'ZRH', ZUERICH: 'ZRH', ZÜRICH: 'ZRH', GENEVA: 'GVA', GENF: 'GVA', PARIS: 'CDG', LYON: 'LYS', AMSTERDAM: 'AMS', BRUSSELS: 'BRU', BRUESSEL: 'BRU', BRÜSSEL: 'BRU',
  MADRID: 'MAD', BARCELONA: 'BCN', LISBON: 'LIS', LISSABON: 'LIS', ROME: 'FCO', ROM: 'FCO', MILAN: 'MXP', MAILAND: 'MXP', LONDON: 'LHR', MANCHESTER: 'MAN', DUBLIN: 'DUB',
  COPENHAGEN: 'CPH', KOPENHAGEN: 'CPH', STOCKHOLM: 'ARN', OSLO: 'OSL', HELSINKI: 'HEL', WARSAW: 'WAW', WARSCHAU: 'WAW', PRAGUE: 'PRG', PRAG: 'PRG', BUDAPEST: 'BUD', ISTANBUL: 'IST',
  'NEW YORK': 'JFK', CHICAGO: 'ORD', ATLANTA: 'ATL', DALLAS: 'DFW', HOUSTON: 'IAH', 'LOS ANGELES': 'LAX', 'SAN FRANCISCO': 'SFO', TORONTO: 'YYZ', MONTREAL: 'YUL', VANCOUVER: 'YVR',
  'MEXICO CITY': 'MEX', 'SAO PAULO': 'GRU', 'BUENOS AIRES': 'EZE', SANTIAGO: 'SCL', LIMA: 'LIM', BOGOTA: 'BOG', BEIJING: 'PEK', PEKING: 'PEK', SHANGHAI: 'PVG', 'HONG KONG': 'HKG',
  TOKYO: 'NRT', TOKIO: 'NRT', SEOUL: 'ICN', BANGKOK: 'BKK', SINGAPORE: 'SIN', SINGAPUR: 'SIN', 'KUALA LUMPUR': 'KUL', JAKARTA: 'CGK', MANILA: 'MNL', DELHI: 'DEL', 'NEW DELHI': 'DEL', MUMBAI: 'BOM',
  DUBAI: 'DXB', 'ABU DHABI': 'AUH', DOHA: 'DOH', RIYADH: 'RUH', RIAD: 'RUH', CAIRO: 'CAI', KAIRO: 'CAI', JOHANNESBURG: 'JNB', 'CAPE TOWN': 'CPT', KAPSTADT: 'CPT', NAIROBI: 'NBO',
  SYDNEY: 'SYD', MELBOURNE: 'MEL', AUCKLAND: 'AKL',
};
export function airportByCity(name: string): Airport | undefined {
  const n = name.toUpperCase().replace(/\s+/g, ' ').trim();
  const code = CITY_ALIASES[n];
  return code ? AIRPORTS[code] : undefined;
}
export const CITY_NAMES = Object.keys(CITY_ALIASES).sort((a, b) => b.length - a.length);
