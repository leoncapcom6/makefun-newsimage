// ============================================================================
// NEWS DATA BLOCK — the only file that changes when the news is refreshed.
// Every story below was verified against wire reporting (Reuters, AP, CNN,
// NASA, UN OHCHR, IOM, Australian Bureau of Meteorology, ESPNcricinfo) on
// 3 December 2026. To refresh before submitting: replace the strings in this
// file with the final 3 December stories and re-run main.ts. Nothing else in
// the program needs to change.
// ============================================================================

export interface Story {
  /** scene id drawn by src/scenes.ts */
  scene: string;
  /** region + beat tag, e.g. "EUROPE · WAR" */
  tag: string;
  /** dateline shown on the panel, e.g. "KYIV, UKRAINE" */
  dateline: string;
  headline: string;
  summary: string;
}

export const MASTHEAD = {
  kicker: 'THE DAY THE WORLD WOKE UP TO — ON ONE PAGE',
  weekday: 'THURSDAY',
  dateLine: '3 DECEMBER 2026',
  strap: '12 STORIES · 9 REGIONS · ALL REPORTED 1–3 DECEMBER 2026',
};

export const LEAD: Story = {
  scene: 'kyiv',
  tag: 'EUROPE · WAR',
  dateline: 'KYIV, UKRAINE',
  headline: 'RUSSIAN DRONE SWARM POUNDS CENTRAL KYIV',
  summary:
    'Waves of jet-powered drones struck the historic centre: at least 10 dead in Kyiv, about 21 across Ukraine. The German embassy and the National Opera were damaged; an orchestra musician was killed. Zelensky: "deliberate, brazen, vile terror."',
};

export const LEAD_SUB = 'KHARKIV — 6 KILLED AT A BUS STATION';

export const PANELS_TOP: Story[] = [
  {
    scene: 'beijing',
    tag: 'ASIA · DIPLOMACY',
    dateline: 'BEIJING, CHINA',
    headline: 'KIM ENDS FIRST STATE VISIT TO CHINA',
    summary: 'Kim leaves Beijing after talks with Xi, KCNA reports — a first since 1982.',
  },
  {
    scene: 'un',
    tag: 'MIDDLE EAST · RIGHTS',
    dateline: 'GENEVA',
    headline: 'UN FINDS WAR CRIMES BY BOTH SIDES',
    summary: 'UN report: war crimes by Israel and Hezbollah, likely crimes against humanity.',
  },
  {
    scene: 'heat',
    tag: 'OCEANIA · WEATHER',
    dateline: 'SYDNEY',
    headline: 'EXTREME HEATWAVE GRIPS AUSTRALIA',
    summary: 'NSW bakes: Sydney’s west hits 40–41°C, the interior 46°C; extreme fire danger.',
  },
];

export const PANELS_BOTTOM: Story[] = [
  {
    scene: 'clipper',
    tag: 'SCIENCE · SPACE',
    dateline: 'ABOVE WEST AFRICA',
    headline: 'EUROPA CLIPPER FLIES BY EARTH TODAY',
    summary: 'Gravity assist at 20:14 UTC, 3,200 km up.',
  },
  {
    scene: 'satweapon',
    tag: 'DEFENSE · SPACE',
    dateline: 'WASHINGTON, US',
    headline: 'CHINA TESTED A WEAPON IN ORBIT',
    summary: 'Anti-satellite test; Pentagon confirms.',
  },
  {
    scene: 'parliament',
    tag: 'ASIA · POLITICS',
    dateline: 'NEW DELHI, INDIA',
    headline: 'INDIA VOTES ON A BIGGER PARLIAMENT',
    summary: '543 to 816 seats; 33% women from 2029.',
  },
];

export const BRIEFS: string[] = [
  'OMAHA · DEC 1 — WARREN BUFFETT DIES AT 96',
  'ATLANTIC — 224 MIGRANTS FEARED DEAD AT SEA',
  'DEC 1 · CHRISTCHURCH — INDIA–NZ DRAWN 0–0',
  'AHEAD — G20 MIAMI DEC 14–15: XI–TRUMP TALKS',
];

export const SOURCES_LINE =
  'SOURCES: REUTERS · AP · CNN · NASA · UN OHCHR · IOM · BUREAU OF METEOROLOGY · ESPNCRICINFO';
