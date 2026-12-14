export type HeroType = 'rama' | 'hanuman' | 'jatayu' | 'lakshmana';

export type EnemyType = 'sprite' | 'deer' | 'rakshasa' | 'giant' | 'ravana';

export type BlessingPadType = 'vayu_wind' | 'lotus_light';

export type CellKind = 'buildable' | 'path' | 'spawn' | 'sanctuary';

export type GamePhase = 'build' | 'wave' | 'boon' | 'kanda_clear' | 'victory' | 'gameover';

export type PortraitKey = 'rama' | 'sita' | 'lakshmana' | 'hanuman' | 'jatayu' | 'ravana';

export type BoonId =
  | 'vishwamitra_focus'
  | 'hanuman_leap'
  | 'rama_radiance'
  | 'jatayu_gale'
  | 'sita_lotus'
  | 'lakshmana_guard';

export interface GridCoord {
  col: number;
  row: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface GridCell {
  col: number;
  row: number;
  kind: CellKind;
  blessing: BlessingPadType | null;
}

export interface GeneratedMap {
  seed: number;
  cols: number;
  rows: number;
  cells: GridCell[][];
  path: GridCoord[];
  blessingPads: Array<{ coord: GridCoord; type: BlessingPadType }>;
  verticalTurns: number;
}

export interface HeroDefinition {
  type: HeroType;
  name: string;
  shortName: string;
  roleTitle: string;
  cost: number;
  rangeCells: number;
  fireRate: number;
  damage: number;
  aoeRadiusCells: number;
  slowAmount: number;
  slowDuration: number;
  knockbackPx: number;
  projectileSpeed: number;
  accentColor: string;
  portrait: PortraitKey;
  description: string;
}

export interface HeroUnit {
  id: number;
  type: HeroType;
  col: number;
  row: number;
  level: 1 | 2;
  totalSpent: number;
  blessing: BlessingPadType | null;
  cooldown: number;
  aimAngle: number;
  recoil: number;
  animPhase: number;
  pulseTimer: number;
  blinkTimer: number;
  blinkProgress: number;
  calmedCount: number;
}

export interface EnemyEntity {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  waypointIndex: number;
  progressOnPath: number;
  hp: number;
  maxHp: number;
  speed: number;
  rewardCoins: number;
  slowFactor: number;
  slowTimer: number;
  hitFlash: number;
  bobPhase: number;
  radius: number;
}

export interface Projectile {
  id: number;
  kind: 'arrow' | 'orb' | 'chakram';
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetId: number | null;
  sourceHeroId: number;
  speed: number;
  damage: number;
  isCrit: boolean;
  aoeRadiusPx: number;
  knockbackPx: number;
  progress: number;
  totalDist: number;
  spin: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'circle' | 'petal' | 'heart' | 'ring' | 'sparkle';
  maxRadius?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface WaveSpawnEntry {
  type: EnemyType;
  delayAfterPrev: number;
}

export interface DialogueLine {
  speaker: string;
  portrait: PortraitKey;
  text: string;
}

export interface StoryQuiz {
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface StoryWave {
  waveNumber: number;
  title: string;
  summary: string;
  dialogues: DialogueLine[];
  quiz: StoryQuiz;
  spawnMix: Array<{ type: EnemyType; count: number }>;
}

export interface KandaTheme {
  bgDeep: string;
  bgGarden: string;
  gridLine: string;
  pathFill: string;
  pathBorder: string;
  pathPulse: string;
  sanctuaryLabel: string;
  badgeColor: string;
}

export interface KandaData {
  id: number;
  name: string;
  englishTitle: string;
  virtue: string;
  theme: KandaTheme;
  waves: StoryWave[];
}

export interface SageBoon {
  id: BoonId;
  title: string;
  sage: string;
  portrait: PortraitKey;
  description: string;
  accentColor: string;
}

export interface CodexEntry {
  id: string;
  name: string;
  role: string;
  virtue: string;
  portrait: PortraitKey;
  unlockKanda: number;
  kidBio: string;
}

export interface GameState {
  phase: GamePhase;
  kandaIndex: number; // 0..6
  waveIndex: number; // 0..4
  coins: number;
  hearts: number;
  maxHearts: number;
  speedMultiplier: 1 | 2;
  map: GeneratedMap;
  heroes: HeroUnit[];
  enemies: EnemyEntity[];
  projectiles: Projectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  spawnQueue: WaveSpawnEntry[];
  spawnTimer: number;
  elapsed: number;
  selectedHeroToBuild: HeroType | null;
  selectedHeroId: number | null;
  hoverCell: GridCoord | null;
  activeBoons: BoonId[];
  boonChoices: SageBoon[];
  quizAnsweredThisWave: boolean;
  quizCorrectThisWave: boolean;
  dialogueIndex: number;
  unlockedKandaMax: number;
}
