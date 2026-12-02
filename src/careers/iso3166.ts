/** ISO 3166-1 alpha-2. Nome em inglês; a interface traduz com Intl.DisplayNames. */
const RAW = `
AD|Andorra|EUR|ca
AE|United Arab Emirates|AED|ar
AF|Afghanistan|AFN|fa
AG|Antigua and Barbuda|XCD|en
AI|Anguilla|XCD|en
AL|Albania|ALL|sq
AM|Armenia|AMD|hy
AO|Angola|AOA|pt
AQ|Antarctica|USD|en
AR|Argentina|ARS|es
AS|American Samoa|USD|en
AT|Austria|EUR|de
AU|Australia|AUD|en
AW|Aruba|AWG|nl
AX|Åland Islands|EUR|sv
AZ|Azerbaijan|AZN|az
BA|Bosnia and Herzegovina|BAM|bs
BB|Barbados|BBD|en
BD|Bangladesh|BDT|bn
BE|Belgium|EUR|nl
BF|Burkina Faso|XOF|fr
BG|Bulgaria|BGN|bg
BH|Bahrain|BHD|ar
BI|Burundi|BIF|fr
BJ|Benin|XOF|fr
BL|Saint Barthélemy|EUR|fr
BM|Bermuda|BMD|en
BN|Brunei|BND|ms
BO|Bolivia|BOB|es
BQ|Caribbean Netherlands|USD|nl
BR|Brazil|BRL|pt
BS|Bahamas|BSD|en
BT|Bhutan|BTN|dz
BV|Bouvet Island|NOK|no
BW|Botswana|BWP|en
BY|Belarus|BYN|ru
BZ|Belize|BZD|en
CA|Canada|CAD|en
CC|Cocos Islands|AUD|en
CD|DR Congo|CDF|fr
CF|Central African Republic|XAF|fr
CG|Congo|XAF|fr
CH|Switzerland|CHF|de
CI|Côte d'Ivoire|XOF|fr
CK|Cook Islands|NZD|en
CL|Chile|CLP|es
CM|Cameroon|XAF|fr
CN|China|CNY|zh
CO|Colombia|COP|es
CR|Costa Rica|CRC|es
CU|Cuba|CUP|es
CV|Cabo Verde|CVE|pt
CW|Curaçao|ANG|nl
CX|Christmas Island|AUD|en
CY|Cyprus|EUR|el
CZ|Czechia|CZK|cs
DE|Germany|EUR|de
DJ|Djibouti|DJF|fr
DK|Denmark|DKK|da
DM|Dominica|XCD|en
DO|Dominican Republic|DOP|es
DZ|Algeria|DZD|ar
EC|Ecuador|USD|es
EE|Estonia|EUR|et
EG|Egypt|EGP|ar
EH|Western Sahara|MAD|ar
ER|Eritrea|ERN|ti
ES|Spain|EUR|es
ET|Ethiopia|ETB|am
FI|Finland|EUR|fi
FJ|Fiji|FJD|en
FK|Falkland Islands|FKP|en
FM|Micronesia|USD|en
FO|Faroe Islands|DKK|fo
FR|France|EUR|fr
GA|Gabon|XAF|fr
GB|United Kingdom|GBP|en
GD|Grenada|XCD|en
GE|Georgia|GEL|ka
GF|French Guiana|EUR|fr
GG|Guernsey|GBP|en
GH|Ghana|GHS|en
GI|Gibraltar|GIP|en
GL|Greenland|DKK|kl
GM|Gambia|GMD|en
GN|Guinea|GNF|fr
GP|Guadeloupe|EUR|fr
GQ|Equatorial Guinea|XAF|es
GR|Greece|EUR|el
GS|South Georgia|GBP|en
GT|Guatemala|GTQ|es
GU|Guam|USD|en
GW|Guinea-Bissau|XOF|pt
GY|Guyana|GYD|en
HK|Hong Kong|HKD|zh
HM|Heard Island|AUD|en
HN|Honduras|HNL|es
HR|Croatia|EUR|hr
HT|Haiti|HTG|fr
HU|Hungary|HUF|hu
ID|Indonesia|IDR|id
IE|Ireland|EUR|en
IL|Israel|ILS|he
IM|Isle of Man|GBP|en
IN|India|INR|hi
IO|British Indian Ocean Territory|USD|en
IQ|Iraq|IQD|ar
IR|Iran|IRR|fa
IS|Iceland|ISK|is
IT|Italy|EUR|it
JE|Jersey|GBP|en
JM|Jamaica|JMD|en
JO|Jordan|JOD|ar
JP|Japan|JPY|ja
KE|Kenya|KES|en
KG|Kyrgyzstan|KGS|ru
KH|Cambodia|KHR|km
KI|Kiribati|AUD|en
KM|Comoros|KMF|ar
KN|Saint Kitts and Nevis|XCD|en
KP|North Korea|KPW|ko
KR|South Korea|KRW|ko
KW|Kuwait|KWD|ar
KY|Cayman Islands|KYD|en
KZ|Kazakhstan|KZT|ru
LA|Laos|LAK|lo
LB|Lebanon|LBP|ar
LC|Saint Lucia|XCD|en
LI|Liechtenstein|CHF|de
LK|Sri Lanka|LKR|si
LR|Liberia|LRD|en
LS|Lesotho|LSL|en
LT|Lithuania|EUR|lt
LU|Luxembourg|EUR|fr
LV|Latvia|EUR|lv
LY|Libya|LYD|ar
MA|Morocco|MAD|ar
MC|Monaco|EUR|fr
MD|Moldova|MDL|ro
ME|Montenegro|EUR|sr
MF|Saint Martin|EUR|fr
MG|Madagascar|MGA|fr
MH|Marshall Islands|USD|en
MK|North Macedonia|MKD|mk
ML|Mali|XOF|fr
MM|Myanmar|MMK|my
MN|Mongolia|MNT|mn
MO|Macao|MOP|zh
MP|Northern Mariana Islands|USD|en
MQ|Martinique|EUR|fr
MR|Mauritania|MRU|ar
MS|Montserrat|XCD|en
MT|Malta|EUR|mt
MU|Mauritius|MUR|en
MV|Maldives|MVR|dv
MW|Malawi|MWK|en
MX|Mexico|MXN|es
MY|Malaysia|MYR|ms
MZ|Mozambique|MZN|pt
NA|Namibia|NAD|en
NC|New Caledonia|XPF|fr
NE|Niger|XOF|fr
NF|Norfolk Island|AUD|en
NG|Nigeria|NGN|en
NI|Nicaragua|NIO|es
NL|Netherlands|EUR|nl
NO|Norway|NOK|no
NP|Nepal|NPR|ne
NR|Nauru|AUD|en
NU|Niue|NZD|en
NZ|New Zealand|NZD|en
OM|Oman|OMR|ar
PA|Panama|PAB|es
PE|Peru|PEN|es
PF|French Polynesia|XPF|fr
PG|Papua New Guinea|PGK|en
PH|Philippines|PHP|tl
PK|Pakistan|PKR|ur
PL|Poland|PLN|pl
PM|Saint Pierre and Miquelon|EUR|fr
PN|Pitcairn|NZD|en
PR|Puerto Rico|USD|es
PS|Palestine|ILS|ar
PT|Portugal|EUR|pt
PW|Palau|USD|en
PY|Paraguay|PYG|es
QA|Qatar|QAR|ar
RE|Réunion|EUR|fr
RO|Romania|RON|ro
RS|Serbia|RSD|sr
RU|Russia|RUB|ru
RW|Rwanda|RWF|en
SA|Saudi Arabia|SAR|ar
SB|Solomon Islands|SBD|en
SC|Seychelles|SCR|en
SD|Sudan|SDG|ar
SE|Sweden|SEK|sv
SG|Singapore|SGD|en
SH|Saint Helena|SHP|en
SI|Slovenia|EUR|sl
SJ|Svalbard and Jan Mayen|NOK|no
SK|Slovakia|EUR|sk
SL|Sierra Leone|SLE|en
SM|San Marino|EUR|it
SN|Senegal|XOF|fr
SO|Somalia|SOS|so
SR|Suriname|SRD|nl
SS|South Sudan|SSP|en
ST|São Tomé and Príncipe|STN|pt
SV|El Salvador|USD|es
SX|Sint Maarten|ANG|nl
SY|Syria|SYP|ar
SZ|Eswatini|SZL|en
TC|Turks and Caicos Islands|USD|en
TD|Chad|XAF|fr
TF|French Southern Territories|EUR|fr
TG|Togo|XOF|fr
TH|Thailand|THB|th
TJ|Tajikistan|TJS|ru
TK|Tokelau|NZD|en
TL|Timor-Leste|USD|pt
TM|Turkmenistan|TMT|tk
TN|Tunisia|TND|ar
TO|Tonga|TOP|en
TR|Türkiye|TRY|tr
TT|Trinidad and Tobago|TTD|en
TV|Tuvalu|AUD|en
TW|Taiwan|TWD|zh
TZ|Tanzania|TZS|sw
UA|Ukraine|UAH|uk
UG|Uganda|UGX|en
UM|US Minor Outlying Islands|USD|en
US|United States|USD|en
UY|Uruguay|UYU|es
UZ|Uzbekistan|UZS|uz
VA|Vatican City|EUR|it
VC|Saint Vincent and the Grenadines|XCD|en
VE|Venezuela|VES|es
VG|British Virgin Islands|USD|en
VI|US Virgin Islands|USD|en
VN|Vietnam|VND|vi
VU|Vanuatu|VUV|en
WF|Wallis and Futuna|XPF|fr
WS|Samoa|WST|en
YE|Yemen|YER|ar
YT|Mayotte|EUR|fr
ZA|South Africa|ZAR|en
ZM|Zambia|ZMW|en
ZW|Zimbabwe|ZWG|en
`.trim();

export type IsoCountry = {
  code: string;
  name: string;
  currency: string;
  language: string;
};

export const ISO_COUNTRIES: IsoCountry[] = RAW.split("\n").map((line) => {
  const [code, name, currency, language] = line.split("|");
  return { code, name, currency, language };
});

export const SPECIAL_COUNTRY_CODES = ["GLOBAL", "REMOTE"] as const;

export function flagEmoji(code: string) {
  if (code === "GLOBAL") return "🌐";
  if (code === "REMOTE") return "✈";
  if (!/^[A-Z]{2}$/.test(code)) return "•";
  return code.replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

export function countryName(code: string, locale: string, fallback: string) {
  if (code === "GLOBAL" || code === "REMOTE") return fallback;
  try {
    const label = new Intl.DisplayNames([locale === "pt" ? "pt-BR" : locale], { type: "region" }).of(code);
    return label || fallback;
  } catch {
    return fallback;
  }
}
