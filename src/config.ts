import type { EnemyType, HeroDefinition, HeroType, SageBoon } from './types.ts';

export const GRID_COLS = 16;
export const GRID_ROWS = 10;
export const CELL_SIZE = 60;
export const CANVAS_WIDTH = GRID_COLS * CELL_SIZE; // 960
export const CANVAS_HEIGHT = GRID_ROWS * CELL_SIZE; // 600

export const STARTING_COINS = 150;
export const STARTING_HEARTS = 20;
export const WAVES_PER_KANDA = 5;
export const TOTAL_KANDAS = 7;
export const RECYCLE_REFUND_RATE = 0.75;
export const UPGRADE_COST_MULTIPLIER = 0.8;
export const CRIT_MULTIPLIER = 2.0;
export const QUIZ_BONUS_COINS = 25;

export const STORYBOOK_PALETTE = {
  gold: '#f6c453',
  saffron: '#ff9f43',
  lotusPink: '#f472b6',
  skyBlue: '#60a5fa',
  emerald: '#34d399',
  cream: '#fff8e7',
  parchment: '#f3e5c3',
  coral: '#fb7185',
  indigoDeep: '#1d1b38',
  plum: '#6d4aff',
} as const;

export const HERO_DEFINITIONS: Record<HeroType, HeroDefinition> = {
  rama: {
    type: 'rama',
    name: 'Little Rama',
    shortName: 'Rama',
    roleTitle: 'Sunbeam Archer',
    cost: 50,
    rangeCells: 3.3,
    fireRate: 2.15,
    damage: 16,
    aoeRadiusCells: 0,
    slowAmount: 0,
    slowDuration: 0,
    knockbackPx: 0,
    projectileSpeed: 640,
    accentColor: STORYBOOK_PALETTE.skyBlue,
    portrait: 'rama',
    description: 'Fires fast golden light-arrows with calm precision.',
  },
  hanuman: {
    type: 'hanuman',
    name: 'Little Hanuman',
    shortName: 'Hanuman',
    roleTitle: 'Wind Leaper',
    cost: 75,
    rangeCells: 3.9,
    fireRate: 0.78,
    damage: 34,
    aoeRadiusCells: 1.4,
    slowAmount: 0,
    slowDuration: 0,
    knockbackPx: 0,
    projectileSpeed: 310,
    accentColor: STORYBOOK_PALETTE.saffron,
    portrait: 'hanuman',
    description: 'Lobs playful golden mace shockwaves that splash nearby sprites.',
  },
  jatayu: {
    type: 'jatayu',
    name: 'Jatayu',
    shortName: 'Jatayu',
    roleTitle: 'Sky Guardian',
    cost: 60,
    rangeCells: 2.7,
    fireRate: 1.15,
    damage: 9,
    aoeRadiusCells: 2.7,
    slowAmount: 0.35,
    slowDuration: 2.1,
    knockbackPx: 0,
    projectileSpeed: 0,
    accentColor: STORYBOOK_PALETTE.emerald,
    portrait: 'jatayu',
    description: 'Flaps gentle wind gusts that slow mischief-makers by 35%.',
  },
  lakshmana: {
    type: 'lakshmana',
    name: 'Lakshmana',
    shortName: 'Lakshmana',
    roleTitle: 'Lotus Defender',
    cost: 70,
    rangeCells: 2.9,
    fireRate: 1.4,
    damage: 21,
    aoeRadiusCells: 0,
    slowAmount: 0.15,
    slowDuration: 1.2,
    knockbackPx: 14,
    projectileSpeed: 470,
    accentColor: STORYBOOK_PALETTE.lotusPink,
    portrait: 'lakshmana',
    description: 'Throws spinning lotus shields that lightly boop troublemakers back.',
  },
};

export interface EnemyDefinition {
  type: EnemyType;
  name: string;
  baseHp: number;
  baseSpeed: number;
  rewardCoins: number;
  radius: number;
  bodyColor: string;
  accentColor: string;
}

export const ENEMY_DEFINITIONS: Record<EnemyType, EnemyDefinition> = {
  sprite: {
    type: 'sprite',
    name: 'Cloud Sprite',
    baseHp: 40,
    baseSpeed: 72,
    rewardCoins: 11,
    radius: 14,
    bodyColor: '#c4b5fd',
    accentColor: '#fde68a',
  },
  deer: {
    type: 'deer',
    name: 'Golden Illusion Deer',
    baseHp: 34,
    baseSpeed: 108,
    rewardCoins: 14,
    radius: 13,
    bodyColor: '#fcd34d',
    accentColor: '#fb7185',
  },
  rakshasa: {
    type: 'rakshasa',
    name: 'Grumpy Imp',
    baseHp: 86,
    baseSpeed: 54,
    rewardCoins: 17,
    radius: 16,
    bodyColor: '#f472b6',
    accentColor: '#34d399',
  },
  giant: {
    type: 'giant',
    name: 'Sleepy Giant',
    baseHp: 210,
    baseSpeed: 38,
    rewardCoins: 30,
    radius: 20,
    bodyColor: '#818cf8',
    accentColor: '#fef08a',
  },
  ravana: {
    type: 'ravana',
    name: 'Chibi Ravana',
    baseHp: 420,
    baseSpeed: 36,
    rewardCoins: 60,
    radius: 22,
    bodyColor: '#9333ea',
    accentColor: '#fbbf24',
  },
};

export const BLESSING_PAD_META = {
  vayu_wind: {
    label: 'Vayu Wind Pad',
    shortTag: '+25% SPD',
    bonusText: '+25% Attack Speed',
    color: STORYBOOK_PALETTE.emerald,
  },
  lotus_light: {
    label: 'Lotus Light Pad',
    shortTag: '+25% RNG',
    bonusText: '+25% Range & +15% Crit',
    color: STORYBOOK_PALETTE.lotusPink,
  },
} as const;

export const SAGE_BOONS: SageBoon[] = [
  {
    id: 'vishwamitra_focus',
    title: "Vishwamitra's Calm Focus",
    sage: 'Sage Vishwamitra',
    portrait: 'rama',
    description: 'All heroes attack 20% faster with peaceful concentration.',
    accentColor: STORYBOOK_PALETTE.gold,
  },
  {
    id: 'hanuman_leap',
    title: "Hanuman's Wind Leap",
    sage: 'Vayu Blessing',
    portrait: 'hanuman',
    description: "Hanuman's splash radius grows +35% and deals +15% damage.",
    accentColor: STORYBOOK_PALETTE.saffron,
  },
  {
    id: 'rama_radiance',
    title: "Rama's Sunbeam Arrows",
    sage: 'Surya Blessing',
    portrait: 'rama',
    description: 'Rama deals +25% damage and gains +20% Critical Hit chance.',
    accentColor: STORYBOOK_PALETTE.skyBlue,
  },
  {
    id: 'jatayu_gale',
    title: "Jatayu's Gentle Gale",
    sage: 'Sky Blessing',
    portrait: 'jatayu',
    description: 'Jatayu slows sprites by 50% and nudges them gently backward.',
    accentColor: STORYBOOK_PALETTE.emerald,
  },
  {
    id: 'sita_lotus',
    title: "Sita's Lotus Kindness",
    sage: 'Princess Sita',
    portrait: 'sita',
    description: 'Restores +4 Lotus Hearts now and grants +15% bonus Coins.',
    accentColor: STORYBOOK_PALETTE.lotusPink,
  },
  {
    id: 'lakshmana_guard',
    title: "Lakshmana's Golden Shield",
    sage: 'Guardian Blessing',
    portrait: 'lakshmana',
    description: 'All heroes gain +20% Range to watch over the path.',
    accentColor: STORYBOOK_PALETTE.emerald,
  },
];
