// ============================================================================
// NEWS DATA BLOCK — the only file that changes when the news is refreshed.
// Every story below was verified against wire reporting (Reuters, AP, CNN,
// USA Today, NASA, UN, IOM, Australian Bureau of Meteorology, S&P Global,
// Spotify) on 3 December 2026. Date discipline, copied from the reference
// edition the reader asked for: every story happened, was first reported,
// or was confirmed overnight into Thursday 3 December 2026 (UTC). Stories
// from other days are deliberately left out and named in the DATE CHECK
// box. To refresh: replace the strings in this file and re-run main.ts.
// ============================================================================

export type Badge = 'CONFIRMED' | 'REPORTED' | 'CLAIM' | 'OFFICIAL';

export interface PanelStory {
  /** panel number, 1-10, also the map pin number */
  n: number;
  /** scene id drawn by src/scenes.ts (pictured panels only) */
  scene?: string;
  /** big text on the scene caption bar (pictured) or the top mini-bar */
  bar: string;
  region: string;
  field: string;
  dateline: string;
  badge: Badge;
  headline: string;
  summary: string;
  /** "why it matters" line — wide top-row panels only */
  why?: string;
  source: string;
  /** map pin position, [lon, lat] */
  pin: [number, number];
}

export interface AlsoItem {
  n: number;
  text: string;
  source: string;
}

export const HEADER = {
  title: 'THE WORLD IN ONE DAY',
  stats: '28 DATED STORIES · 9 REGIONS · 16 FIELDS · ALL FROM THURSDAY 3 DECEMBER 2026',
  dateLine: '3 DECEMBER 2026',
  strap: 'KYIV EMBASSY HIT · KIM LEAVES BEIJING · BRENT NEARS $96 AS THE YEN SLIDES PAST 160',
};

export const STATS: Array<{ num: string; cap: string }> = [
  { num: '10', cap: 'DEAD IN KYIV; 50+ HURT' },
  { num: '$95.70', cap: 'BRENT CRUDE, PER BARREL' },
  { num: '160.8', cap: 'YEN TO THE DOLLAR' },
  { num: '816', cap: 'SEATS IN THE NEW LOK SABHA' },
  { num: '46°C', cap: "AUSTRALIA'S INTERIOR" },
  { num: '3,200 KM', cap: "CLIPPER'S CLOSEST PASS" },
];

export const REGIONS: Array<{ name: string; count: number; color: [number, number, number] }> = [
  { name: 'EUROPE', count: 8, color: [37, 84, 166] },
  { name: 'MIDDLE EAST', count: 3, color: [196, 132, 42] },
  { name: 'EAST ASIA', count: 2, color: [198, 44, 44] },
  { name: 'S. & C. ASIA', count: 2, color: [112, 62, 152] },
  { name: 'SE ASIA', count: 1, color: [38, 138, 122] },
  { name: 'N. AMERICA', count: 4, color: [52, 110, 58] },
  { name: 'LATIN AM.', count: 3, color: [206, 96, 32] },
  { name: 'AFRICA', count: 3, color: [146, 96, 38] },
  { name: 'OCEANIA', count: 2, color: [32, 116, 160] },
];

export const TIMELINE: Array<{ time: string; text: string }> = [
  { time: '00:35', text: 'JAPAN PMI 50.9' },
  { time: '03:00', text: 'SYDNEY TOPS 40°C' },
  { time: '05:30', text: 'RAJYA SABHA VOTES' },
  { time: '13:15', text: 'US ADP JOBS DUE' },
  { time: '20:14', text: 'CLIPPER FLIES BY' },
];

/** Row A — three wide pictured panels. */
export const ROW_A: PanelStory[] = [
  {
    n: 1,
    scene: 'kyiv',
    bar: '10 DEAD IN KYIV · 50+ HURT',
    region: 'EUROPE',
    field: 'WAR',
    dateline: 'KYIV, UKRAINE',
    badge: 'REPORTED',
    headline: 'EMBASSY HIT AS DRONES POUND KYIV',
    summary:
      'The German embassy and National Opera were damaged; 19 died across Ukraine in the day-long barrage.',
    why: "Berlin's mission hit; Berlin stays.",
    source: 'REUTERS · FOX NEWS',
    pin: [30.5, 50.4],
  },
  {
    n: 2,
    scene: 'beijing',
    bar: 'FIRST STATE VISIT SINCE 1982',
    region: 'EAST ASIA',
    field: 'DIPLOMACY',
    dateline: 'BEIJING, CHINA',
    badge: 'CONFIRMED',
    headline: 'KIM LEAVES BEIJING AFTER SUMMIT WITH XI',
    summary:
      'KCNA says Kim has left for Tianjin after talks and a banquet with Xi — a first state visit since 1982.',
    why: 'China courts Kim as would-be mediator.',
    source: 'KCNA · AP',
    pin: [116.4, 39.9],
  },
  {
    n: 3,
    scene: 'heat',
    bar: "46°C IN THE INTERIOR",
    region: 'OCEANIA',
    field: 'WEATHER',
    dateline: 'SYDNEY, AUSTRALIA',
    badge: 'CONFIRMED',
    headline: "EXTREME HEAT GRIPS AUSTRALIA'S EAST",
    summary:
      "A severe-to-extreme heatwave sits over New South Wales: Sydney's west at 40–41°C, the interior at 46°C.",
    why: 'Fire danger is extreme across the east.',
    source: 'BOM · WEATHERZONE',
    pin: [151.2, -33.9],
  },
];

/** Row B — four text panels with mini-bars. */
export const ROW_B: PanelStory[] = [
  {
    n: 4,
    bar: '543 → 816 SEATS',
    region: 'S. & C. ASIA',
    field: 'POLITICS',
    dateline: 'NEW DELHI, INDIA',
    badge: 'REPORTED',
    headline: 'RAJYA SABHA VOTES ON 816-SEAT PLAN',
    summary:
      "Delimitation plus a 33% women's quota from 2029; state shares frozen to 2051. The lower house passed it 363–166.",
    source: 'AP · JAGRAN JOSH',
    pin: [77.2, 28.6],
  },
  {
    n: 5,
    bar: '419–4, THEN UNANIMOUS',
    region: 'N. AMERICA',
    field: 'POLITICS',
    dateline: 'WASHINGTON, US',
    badge: 'CONFIRMED',
    headline: "EPSTEIN FILES BILL LANDS ON TRUMP'S DESK",
    summary:
      'The second transparency act lets survivors, state attorneys and lawmakers sue the Justice Department for withheld files.',
    source: 'AP · USA TODAY',
    pin: [-77.0, 38.9],
  },
  {
    n: 6,
    bar: 'BRENT $95.70 · YEN 160.8',
    region: 'GLOBAL',
    field: 'ECONOMY',
    dateline: 'GLOBAL MARKETS',
    badge: 'REPORTED',
    headline: 'OIL CLIMBS, DOLLAR SURGES, YEN SLIDES',
    summary:
      'Brent rose about 1% as Hormuz shipping attacks stoked supply fears; the dollar hit a 21-month high.',
    source: 'REUTERS',
    pin: [-74.0, 40.7],
  },
  {
    n: 7,
    bar: 'PMI 50.9 · SIX-MONTH LOW',
    region: 'EAST ASIA',
    field: 'ECONOMY',
    dateline: 'TOKYO, JAPAN',
    badge: 'CONFIRMED',
    headline: "JAPAN'S SERVICES GROWTH SLOWS DOWN",
    summary:
      'The final services PMI eased to 50.9 in November; business confidence is at its lowest since the early pandemic.',
    source: 'REUTERS · S&P GLOBAL',
    pin: [139.7, 35.7],
  },
];

/** Row C — two text panels, the Clipper scene panel, then the map panel. */
export const ROW_C: PanelStory[] = [
  {
    n: 8,
    scene: 'clipper',
    bar: 'FLYBY 20:14 UTC',
    region: 'SCIENCE',
    field: 'SPACE',
    dateline: 'WEST AFRICA, ABOVE',
    badge: 'CONFIRMED',
    headline: 'EUROPA CLIPPER SWINGS BY EARTH TODAY',
    summary: 'Closest approach 20:14 UTC, about 3,200 km up; nine instruments on. Jupiter in 2030.',
    source: 'NASA · EARTHSKY',
    pin: [-2, 12],
  },
  {
    n: 9,
    bar: '6 DEAD · 13 HURT',
    region: 'EUROPE',
    field: 'WAR',
    dateline: 'KHARKIV, UKRAINE',
    badge: 'REPORTED',
    headline: 'SIX KILLED AT A KHARKIV BUS STATION',
    summary: 'A Russian strike hit a crowded bus station in the northeast, in the same wave as Kyiv.',
    source: 'REUTERS',
    pin: [36.2, 50.0],
  },
  {
    n: 10,
    bar: 'MINISTERS IN BRUSSELS',
    region: 'EUROPE',
    field: 'DIPLOMACY',
    dateline: 'BRUSSELS, BELGIUM',
    badge: 'REPORTED',
    headline: 'BERLIN VOWS: WE WILL NOT BE INTIMIDATED',
    summary: "NATO ministers weigh more support as Wadephul says the embassy strike shows Putin 'wants to keep bombing'.",
    source: 'REUTERS',
    pin: [4.35, 50.85],
  },
];

export const ALSO: AlsoItem[] = [
  { n: 11, text: "Ukraine's drones hit Russian oil plants; gasoline output down 24%", source: 'Wire reports' },
  { n: 12, text: 'London: two arrested on suspicion of aiding Iranian intelligence', source: 'AP' },
  { n: 13, text: 'Romania and Bulgaria hold Black Sea security talks after drone deaths', source: 'AP' },
  { n: 14, text: 'Arabian Sea: EU releases flagless shadow-fleet tanker Soufia 1', source: 'AP' },
  { n: 15, text: 'Paris: poverty reaches record levels ahead of the presidential election', source: 'AP' },
  { n: 16, text: 'UAE quits the US-led Sudan peace group, citing a lack of consensus', source: 'AP' },
  { n: 17, text: 'Beirut extradites ex-Assad adviser to France over 2013 sarin attacks', source: 'Reuters' },
  { n: 18, text: "Pope Leo condemns Israeli settlers' attacks on West Bank churches", source: 'AP' },
  { n: 19, text: 'Islamabad: Khan allies warn province plan grows army power', source: 'Wire reports' },
  { n: 20, text: 'Papua: six dead as attackers burn buildings in separatist region', source: 'Wire reports' },
  { n: 21, text: "Nvidia's Jensen Huang endures a 12-hour grilling on Capitol Hill", source: 'AP' },
  { n: 22, text: "Bad Bunny is Spotify's most-streamed artist for a record fifth year", source: 'Spotify' },
  { n: 23, text: 'Haiti opens a new public hospital, a triumph over the violent gangs', source: 'AP' },
  { n: 24, text: 'Paraguay charges its former first lady with laundering $350,000', source: 'AP' },
  { n: 25, text: 'Mexico City: opposition lawmakers camp inside the electoral authority', source: 'Reuters' },
  { n: 26, text: 'Kenya starts commercial oil production in Turkana, 20,000 barrels a day', source: 'AP' },
  { n: 27, text: 'Congo: Ebola vaccine trial aims to halt a 6,000-death outbreak', source: 'Wire reports' },
  { n: 28, text: 'Canberra: David Hore awarded the Victoria Cross', source: 'Guardian' },
];

export const DATE_CHECK =
  "CONFIRMED: an official count or several outlets · REPORTED: one outlet or witnesses · CLAIM/SAID: one side's word. " +
  'Every story happened, was first reported, or was confirmed overnight into Thursday 3 December 2026 (UTC). ' +
  "Left out as other days' news: Buffett's death (Tue), the UN's Lebanon findings and the Pentagon's space-weapon " +
  "confirmation (1 Dec), November's record heat (data out 2 Dec). Kyiv's toll is disputed (19–25); we print Reuters' " +
  '19. Tanker-mine reports off Hormuz are unconfirmed and not printed as fact. Still to come: the Rajya Sabha ' +
  'result, the 20:14 UTC flyby, and Thursday in the Americas. Scenes are drawings, not photographs.';
