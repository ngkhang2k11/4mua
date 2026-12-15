/**
 * Season world definitions. Each season is a standalone world with its
 * own palette and terrain-generation parameters — not a color filter.
 */
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonPalette {
  plainLight: string;
  plainDark: string;
  plainAccent: string;
  shore: string;
  water: string;
  waterDark: string;
  ice: string;
  iceCrack: string;
  treeTrunk: string;
  treeLeaves: string;
  treeLeavesDark: string;
  /** Snow tips drawn over leaves (winter). */
  treeSnow: string | null;
  rock: string;
  rockDark: string;
  /** Special-region decoration colors. */
  special: string;
  specialAlt: string;
}

export type WeatherKind = 'petals' | 'heat' | 'leaves' | 'snow';

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  /** Elevation below this is water (or ice when waterFreezes). */
  waterLevel: number;
  shoreWidth: number;
  /** Moisture above this forms dense forest. */
  forestLevel: number;
  /** Tree probability inside forest. */
  forestDensity: number;
  /** Base decor probability outside forest. */
  decorDensity: number;
  /** Special-region noise threshold and decor density inside it. */
  specialLevel: number;
  specialDensity: number;
  /** Winter: lakes freeze into walkable ice with water holes. */
  waterFreezes: boolean;
  palette: SeasonPalette;
  weather: WeatherKind;
  weatherCount: number;
}

export const SPRING: SeasonConfig = {
  id: 'spring',
  label: 'Spring World',
  waterLevel: 0.34,
  shoreWidth: 0.07,
  forestLevel: 0.62,
  forestDensity: 0.34,
  decorDensity: 0.09,
  specialLevel: 0.72,
  specialDensity: 0.5,
  waterFreezes: false,
  palette: {
    plainLight: '#8fd45e',
    plainDark: '#7cc04e',
    plainAccent: '#a5e072',
    shore: '#e8d59b',
    water: '#5aa9e6',
    waterDark: '#3f87c9',
    ice: '#bcd8ea',
    iceCrack: '#dceef8',
    treeTrunk: '#7a5230',
    treeLeaves: '#f2a0c0',
    treeLeavesDark: '#d47d9e',
    treeSnow: null,
    rock: '#9a9a9a',
    rockDark: '#7c7c7c',
    special: '#fff3a0',
    specialAlt: '#ffb7d0',
  },
  weather: 'petals',
  weatherCount: 30,
};

export const SUMMER: SeasonConfig = {
  id: 'summer',
  label: 'Summer World',
  waterLevel: 0.3,
  shoreWidth: 0.1,
  forestLevel: 0.6,
  forestDensity: 0.3,
  decorDensity: 0.11,
  specialLevel: 0.7,
  specialDensity: 0.45,
  waterFreezes: false,
  palette: {
    plainLight: '#58b368',
    plainDark: '#47a058',
    plainAccent: '#6cc47a',
    shore: '#f0d68a',
    water: '#2fa3d9',
    waterDark: '#1f7fb0',
    ice: '#bcd8ea',
    iceCrack: '#dceef8',
    treeTrunk: '#6e4a2a',
    treeLeaves: '#2f7d3a',
    treeLeavesDark: '#215e2c',
    treeSnow: null,
    rock: '#a3a3a3',
    rockDark: '#828282',
    special: '#ffd23f',
    specialAlt: '#e8a72a',
  },
  weather: 'heat',
  weatherCount: 14,
};

export const AUTUMN: SeasonConfig = {
  id: 'autumn',
  label: 'Autumn World',
  waterLevel: 0.36,
  shoreWidth: 0.08,
  forestLevel: 0.58,
  forestDensity: 0.36,
  decorDensity: 0.1,
  specialLevel: 0.71,
  specialDensity: 0.4,
  waterFreezes: false,
  palette: {
    plainLight: '#e0a458',
    plainDark: '#c98a45',
    plainAccent: '#edb877',
    shore: '#d9c08f',
    water: '#4a7ba6',
    waterDark: '#38608a',
    ice: '#bcd8ea',
    iceCrack: '#dceef8',
    treeTrunk: '#5f4023',
    treeLeaves: '#d95f2b',
    treeLeavesDark: '#a8441f',
    treeSnow: null,
    rock: '#8d8577',
    rockDark: '#6f6a5e',
    special: '#c9463d',
    specialAlt: '#e8b5a0',
  },
  weather: 'leaves',
  weatherCount: 26,
};

export const WINTER: SeasonConfig = {
  id: 'winter',
  label: 'Winter World',
  waterLevel: 0.42,
  shoreWidth: 0.06,
  forestLevel: 0.55,
  forestDensity: 0.3,
  decorDensity: 0.07,
  specialLevel: 0.7,
  specialDensity: 0.3,
  waterFreezes: true,
  palette: {
    plainLight: '#eef3f7',
    plainDark: '#e0e9f0',
    plainAccent: '#f8fbfe',
    shore: '#d5dee6',
    water: '#4a7ba6',
    waterDark: '#35608a',
    ice: '#bcd8ea',
    iceCrack: '#e4f2fa',
    treeTrunk: '#4a3a2e',
    treeLeaves: '#3e6d54',
    treeLeavesDark: '#2c5040',
    treeSnow: '#ffffff',
    rock: '#b8c2cc',
    rockDark: '#93a0ab',
    special: '#9fd8ef',
    specialAlt: '#ffffff',
  },
  weather: 'snow',
  weatherCount: 46,
};

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  spring: SPRING,
  summer: SUMMER,
  autumn: AUTUMN,
  winter: WINTER,
};

export const SEASON_IDS: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
