import {
  CELL_SIZE,
  CRIT_MULTIPLIER,
  ENEMY_DEFINITIONS,
  HERO_DEFINITIONS,
  QUIZ_BONUS_COINS,
  RECYCLE_REFUND_RATE,
  SAGE_BOONS,
  STARTING_COINS,
  STARTING_HEARTS,
  STORYBOOK_PALETTE,
  TOTAL_KANDAS,
  UPGRADE_COST_MULTIPLIER,
  WAVES_PER_KANDA,
} from './config.ts';
import { generateMap } from './mapGen.ts';
import { KANDAS } from './story.ts';
import type {
  BoonId,
  EnemyEntity,
  EnemyType,
  GameState,
  HeroType,
  HeroUnit,
  KandaData,
  Point,
  SageBoon,
  StoryWave,
  WaveSpawnEntry,
} from './types.ts';

let nextEntityId = 1;

function allocId(): number {
  return nextEntityId++;
}

export function cellCenter(col: number, row: number): Point {
  return {
    x: col * CELL_SIZE + CELL_SIZE / 2,
    y: row * CELL_SIZE + CELL_SIZE / 2,
  };
}

export function getCurrentKanda(state: GameState): KandaData {
  return KANDAS[state.kandaIndex] ?? KANDAS[0];
}

export function getCurrentWaveStory(state: GameState): StoryWave {
  const kanda = getCurrentKanda(state);
  return kanda.waves[state.waveIndex] ?? kanda.waves[0];
}

export function createInitialState(kandaIndex = 0, seed?: number): GameState {
  const clampedKanda = Math.max(0, Math.min(TOTAL_KANDAS - 1, kandaIndex));
  return {
    phase: 'build',
    kandaIndex: clampedKanda,
    waveIndex: 0,
    coins: STARTING_COINS,
    hearts: STARTING_HEARTS,
    maxHearts: STARTING_HEARTS,
    speedMultiplier: 1,
    map: generateMap(seed),
    heroes: [],
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    spawnQueue: [],
    spawnTimer: 0,
    elapsed: 0,
    selectedHeroToBuild: null,
    selectedHeroId: null,
    hoverCell: null,
    activeBoons: [],
    boonChoices: [],
    quizAnsweredThisWave: false,
    quizCorrectThisWave: false,
    dialogueIndex: 0,
    unlockedKandaMax: clampedKanda + 1,
  };
}

export function selectKanda(state: GameState, kandaIndex: number, seed?: number): void {
  const clamped = Math.max(0, Math.min(TOTAL_KANDAS - 1, kandaIndex));
  state.kandaIndex = clamped;
  state.waveIndex = 0;
  state.phase = 'build';
  state.coins = STARTING_COINS + clamped * 15;
  state.hearts = STARTING_HEARTS;
  state.map = generateMap(seed);
  state.heroes = [];
  state.enemies = [];
  state.projectiles = [];
  state.particles = [];
  state.floatingTexts = [];
  state.spawnQueue = [];
  state.spawnTimer = 0;
  state.selectedHeroId = null;
  state.selectedHeroToBuild = null;
  state.boonChoices = [];
  state.quizAnsweredThisWave = false;
  state.quizCorrectThisWave = false;
  state.dialogueIndex = 0;
  state.unlockedKandaMax = Math.max(state.unlockedKandaMax, clamped + 1);
}

export function canRerollMap(state: GameState): boolean {
  return state.waveIndex === 0 && state.phase === 'build';
}

export function rerollMap(state: GameState, seed?: number): boolean {
  if (!canRerollMap(state)) return false;
  state.map = generateMap(seed);
  state.heroes = [];
  state.enemies = [];
  state.projectiles = [];
  state.particles = [];
  state.floatingTexts = [];
  state.coins = STARTING_COINS + state.kandaIndex * 15;
  state.selectedHeroId = null;
  return true;
}

export interface EffectiveHeroStats {
  rangePx: number;
  rangeCells: number;
  fireRate: number;
  damage: number;
  critChance: number;
  aoeRadiusPx: number;
  slowAmount: number;
  slowDuration: number;
  knockbackPx: number;
}

export function getEffectiveHeroStats(
  hero: HeroUnit,
  activeBoons: BoonId[] = [],
): EffectiveHeroStats {
  const def = HERO_DEFINITIONS[hero.type];
  const levelDamageMult = hero.level === 2 ? 1.35 : 1;
  const levelSpeedMult = hero.level === 2 ? 1.15 : 1;

  const padSpeedMult = hero.blessing === 'vayu_wind' ? 1.25 : 1;
  const padRangeMult = hero.blessing === 'lotus_light' ? 1.25 : 1;
  const padCritBonus = hero.blessing === 'lotus_light' ? 0.15 : 0;

  const boonSpeedMult = activeBoons.includes('vishwamitra_focus') ? 1.2 : 1;
  const boonRangeMult = activeBoons.includes('lakshmana_guard') ? 1.2 : 1;

  const ramaDmgMult =
    hero.type === 'rama' && activeBoons.includes('rama_radiance') ? 1.25 : 1;
  const ramaCritBonus =
    hero.type === 'rama' && activeBoons.includes('rama_radiance') ? 0.2 : 0;

  const hanumanDmgMult =
    hero.type === 'hanuman' && activeBoons.includes('hanuman_leap') ? 1.15 : 1;
  const hanumanAoeMult =
    hero.type === 'hanuman' && activeBoons.includes('hanuman_leap') ? 1.35 : 1;

  const jatayuSlow =
    hero.type === 'jatayu' && activeBoons.includes('jatayu_gale')
      ? 0.5
      : def.slowAmount;
  const jatayuKnockback =
    hero.type === 'jatayu' && activeBoons.includes('jatayu_gale') ? 12 : def.knockbackPx;

  const rangeCells = def.rangeCells * padRangeMult * boonRangeMult;
  return {
    rangeCells,
    rangePx: rangeCells * CELL_SIZE,
    fireRate: def.fireRate * levelSpeedMult * padSpeedMult * boonSpeedMult,
    damage: Math.round(def.damage * levelDamageMult * ramaDmgMult * hanumanDmgMult),
    critChance: padCritBonus + ramaCritBonus,
    aoeRadiusPx: def.aoeRadiusCells * CELL_SIZE * hanumanAoeMult,
    slowAmount: jatayuSlow,
    slowDuration: def.slowDuration,
    knockbackPx: jatayuKnockback,
  };
}

export function getUpgradeCost(hero: HeroUnit): number {
  const def = HERO_DEFINITIONS[hero.type];
  return Math.round(def.cost * UPGRADE_COST_MULTIPLIER);
}

export function getRecycleRefund(hero: HeroUnit): number {
  return Math.round(hero.totalSpent * RECYCLE_REFUND_RATE);
}

export function getHeroAt(state: GameState, col: number, row: number): HeroUnit | undefined {
  return state.heroes.find((h) => h.col === col && h.row === row);
}

export function placeHero(
  state: GameState,
  type: HeroType,
  col: number,
  row: number,
): { ok: boolean; reason?: string; hero?: HeroUnit } {
  if (state.phase !== 'build' && state.phase !== 'wave') {
    return { ok: false, reason: 'Finish the story screen first!' };
  }
  if (row < 0 || row >= state.map.rows || col < 0 || col >= state.map.cols) {
    return { ok: false, reason: 'Outside the garden map' };
  }
  const cell = state.map.cells[row][col];
  if (cell.kind !== 'buildable') {
    return { ok: false, reason: 'Heroes stand beside the path, not on it!' };
  }
  if (getHeroAt(state, col, row)) {
    return { ok: false, reason: 'A hero is already standing here!' };
  }

  const def = HERO_DEFINITIONS[type];
  if (state.coins < def.cost) {
    return { ok: false, reason: `Need ${def.cost} Lotus Coins` };
  }

  state.coins -= def.cost;
  const hero: HeroUnit = {
    id: allocId(),
    type,
    col,
    row,
    level: 1,
    totalSpent: def.cost,
    blessing: cell.blessing,
    cooldown: 0.1,
    aimAngle: 0,
    recoil: 0.6,
    animPhase: 0.8,
    pulseTimer: 0,
    blinkTimer: 1.5 + Math.random() * 3.0,
    blinkProgress: 0,
    calmedCount: 0,
  };
  state.heroes.push(hero);
  state.selectedHeroId = hero.id;
  state.selectedHeroToBuild = null;

  const center = cellCenter(col, row);
  spawnBurst(state, center.x, center.y, def.accentColor, 10, 'petal');
  return { ok: true, hero };
}

export function upgradeHero(state: GameState, heroId: number): boolean {
  const hero = state.heroes.find((h) => h.id === heroId);
  if (!hero || hero.level >= 2) return false;
  const cost = getUpgradeCost(hero);
  if (state.coins < cost) return false;

  state.coins -= cost;
  hero.level = 2;
  hero.totalSpent += cost;
  hero.recoil = 0.9;
  const center = cellCenter(hero.col, hero.row);
  spawnBurst(state, center.x, center.y, STORYBOOK_PALETTE.gold, 14, 'heart');
  state.floatingTexts.push({
    x: center.x,
    y: center.y - 18,
    vy: -36,
    text: 'LV.2!',
    color: STORYBOOK_PALETTE.gold,
    life: 0.95,
    maxLife: 0.95,
    scale: 1.15,
  });
  return true;
}

export function recycleHero(state: GameState, heroId: number): number {
  const idx = state.heroes.findIndex((h) => h.id === heroId);
  if (idx === -1) return 0;
  const hero = state.heroes[idx];
  const refund = getRecycleRefund(hero);
  state.coins += refund;
  state.heroes.splice(idx, 1);
  if (state.selectedHeroId === heroId) {
    state.selectedHeroId = null;
  }

  const center = cellCenter(hero.col, hero.row);
  spawnBurst(state, center.x, center.y, STORYBOOK_PALETTE.gold, 10, 'petal');
  state.floatingTexts.push({
    x: center.x,
    y: center.y - 12,
    vy: -40,
    text: `+${refund} Coins`,
    color: STORYBOOK_PALETTE.gold,
    life: 0.95,
    maxLife: 0.95,
    scale: 1.05,
  });
  return refund;
}

function buildSpawnQueue(state: GameState): WaveSpawnEntry[] {
  const waveStory = getCurrentWaveStory(state);
  const flatTypes: EnemyType[] = [];

  // Interleave enemy types gently so waves feel varied
  const buckets = waveStory.spawnMix.map((entry) => ({
    type: entry.type,
    remaining: entry.count,
  }));
  let added = true;
  while (added) {
    added = false;
    for (const bucket of buckets) {
      if (bucket.remaining > 0) {
        flatTypes.push(bucket.type);
        bucket.remaining -= 1;
        added = true;
      }
    }
  }

  const globalWaveFactor = state.kandaIndex * 0.25 + state.waveIndex * 0.05;
  const baseDelay = Math.max(0.45, 0.96 - globalWaveFactor * 0.14);

  return flatTypes.map((type, idx) => ({
    type,
    delayAfterPrev: idx === 0 ? 0.25 : baseDelay,
  }));
}

export function startWave(state: GameState): boolean {
  if (state.phase !== 'build') return false;
  state.phase = 'wave';
  state.spawnQueue = buildSpawnQueue(state);
  state.spawnTimer = state.spawnQueue[0]?.delayAfterPrev ?? 0;
  return true;
}

function spawnEnemy(state: GameState, type: EnemyType): void {
  const def = ENEMY_DEFINITIONS[type];
  const startCell = state.map.path[0];
  const pos = cellCenter(startCell.col, startCell.row);
  const hpScale = 1 + state.kandaIndex * 0.28 + state.waveIndex * 0.14;
  const maxHp = Math.round(def.baseHp * hpScale);

  state.enemies.push({
    id: allocId(),
    type,
    x: pos.x,
    y: pos.y,
    waypointIndex: 1,
    progressOnPath: 0,
    hp: maxHp,
    maxHp,
    speed: def.baseSpeed,
    rewardCoins: def.rewardCoins,
    slowFactor: 0,
    slowTimer: 0,
    hitFlash: 0,
    bobPhase: Math.random() * Math.PI * 2,
    radius: def.radius,
  });
}

function spawnBurst(
  state: GameState,
  x: number,
  y: number,
  color: string,
  count: number,
  shape: 'circle' | 'petal' | 'heart' | 'sparkle',
): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 35 + Math.random() * 110;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 14,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: shape === 'heart' ? 7 : 3.5 + Math.random() * 3,
      color,
      shape,
    });
  }
}

function nudgeEnemyBackward(state: GameState, enemy: EnemyEntity, knockbackPx: number): void {
  if (knockbackPx <= 0 || enemy.waypointIndex <= 0) return;
  const prevCoord = state.map.path[Math.max(0, enemy.waypointIndex - 1)];
  const prevPos = cellCenter(prevCoord.col, prevCoord.row);
  const dx = prevPos.x - enemy.x;
  const dy = prevPos.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) return;
  const step = Math.min(knockbackPx, dist * 0.65);
  enemy.x += (dx / dist) * step;
  enemy.y += (dy / dist) * step;
  enemy.progressOnPath = Math.max(0, enemy.progressOnPath - step / CELL_SIZE);
}

function calmEnemy(
  state: GameState,
  enemy: EnemyEntity,
  rawDamage: number,
  isCrit: boolean,
  sourceHeroId?: number,
): void {
  const finalDamage = isCrit ? Math.round(rawDamage * CRIT_MULTIPLIER) : rawDamage;
  enemy.hp -= finalDamage;
  enemy.hitFlash = 1;

  if (isCrit) {
    state.floatingTexts.push({
      x: enemy.x + (Math.random() - 0.5) * 14,
      y: enemy.y - 16,
      vy: -40,
      text: `${finalDamage}!`,
      color: STORYBOOK_PALETTE.gold,
      life: 0.7,
      maxLife: 0.7,
      scale: 1.15,
    });
    spawnBurst(state, enemy.x, enemy.y, STORYBOOK_PALETTE.lotusPink, 4, 'petal');
  }

  if (enemy.hp <= 0) {
    const coinMult = state.activeBoons.includes('sita_lotus') ? 1.15 : 1;
    const reward = Math.round(enemy.rewardCoins * coinMult);
    state.coins += reward;

    if (sourceHeroId !== undefined) {
      const hero = state.heroes.find((h) => h.id === sourceHeroId);
      if (hero) hero.calmedCount += 1;
    }

    const def = ENEMY_DEFINITIONS[enemy.type];
    spawnBurst(state, enemy.x, enemy.y, STORYBOOK_PALETTE.gold, 8, 'sparkle');
    spawnBurst(state, enemy.x, enemy.y, def.bodyColor, 5, 'petal');
    state.floatingTexts.push({
      x: enemy.x,
      y: enemy.y - 10,
      vy: -30,
      text: `+${reward}`,
      color: STORYBOOK_PALETTE.gold,
      life: 0.65,
      maxLife: 0.65,
      scale: 0.95,
    });
  }
}

function updateEnemies(state: GameState, dt: number): void {
  const path = state.map.path;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hp <= 0) {
      state.enemies.splice(i, 1);
      continue;
    }

    e.bobPhase += dt * 7.5;
    e.hitFlash = Math.max(0, e.hitFlash - dt * 6);
    if (e.slowTimer > 0) {
      e.slowTimer -= dt;
      if (e.slowTimer <= 0) {
        e.slowFactor = 0;
      }
    }

    const effectiveSpeed = e.speed * (1 - e.slowFactor);
    let remainingMove = effectiveSpeed * dt;

    while (remainingMove > 0 && e.waypointIndex < path.length) {
      const targetCoord = path[e.waypointIndex];
      const targetPos = cellCenter(targetCoord.col, targetCoord.row);
      const dx = targetPos.x - e.x;
      const dy = targetPos.y - e.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= remainingMove) {
        e.x = targetPos.x;
        e.y = targetPos.y;
        e.progressOnPath += dist / CELL_SIZE;
        remainingMove -= dist;
        e.waypointIndex += 1;
      } else {
        e.x += (dx / dist) * remainingMove;
        e.y += (dy / dist) * remainingMove;
        e.progressOnPath += remainingMove / CELL_SIZE;
        remainingMove = 0;
      }
    }

    if (e.waypointIndex >= path.length) {
      state.hearts = Math.max(0, state.hearts - 1);
      spawnBurst(state, e.x, e.y, STORYBOOK_PALETTE.coral, 10, 'petal');
      state.floatingTexts.push({
        x: e.x - 14,
        y: e.y - 16,
        vy: -34,
        text: '-1 ♥',
        color: STORYBOOK_PALETTE.coral,
        life: 0.85,
        maxLife: 0.85,
        scale: 1.1,
      });
      state.enemies.splice(i, 1);

      if (state.hearts <= 0) {
        state.phase = 'gameover';
        return;
      }
    }
  }
}

function findBestTarget(state: GameState, hero: HeroUnit, rangePx: number): EnemyEntity | null {
  const origin = cellCenter(hero.col, hero.row);
  let best: EnemyEntity | null = null;
  let bestProgress = -1;

  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    const dist = Math.hypot(enemy.x - origin.x, enemy.y - origin.y);
    if (dist <= rangePx && enemy.progressOnPath > bestProgress) {
      best = enemy;
      bestProgress = enemy.progressOnPath;
    }
  }
  return best;
}

function updateHeroes(state: GameState, dt: number): void {
  for (const hero of state.heroes) {
    hero.blinkTimer -= dt;
    if (hero.blinkTimer <= 0) {
      hero.blinkProgress += dt * 7.5;
      if (hero.blinkProgress >= 1) {
        hero.blinkProgress = 0;
        hero.blinkTimer = 2.4 + Math.random() * 3.4;
      }
    }

    hero.recoil = Math.max(0, hero.recoil - dt * 5.0);
    hero.animPhase = Math.max(0, hero.animPhase - dt * 3.8);
    hero.pulseTimer = Math.max(0, hero.pulseTimer - dt * 1.9);
    hero.cooldown = Math.max(0, hero.cooldown - dt);

    if (state.phase !== 'wave') continue;

    const stats = getEffectiveHeroStats(hero, state.activeBoons);
    const origin = cellCenter(hero.col, hero.row);
    const target = findBestTarget(state, hero, stats.rangePx);
    if (!target) continue;

    hero.aimAngle = Math.atan2(target.y - origin.y, target.x - origin.x);
    if (hero.cooldown > 0) continue;

    hero.cooldown = 1 / stats.fireRate;
    hero.recoil = 1;
    hero.animPhase = 1;
    const isCrit = Math.random() < stats.critChance;

    if (hero.type === 'rama') {
      state.projectiles.push({
        id: allocId(),
        kind: 'arrow',
        x: origin.x + Math.cos(hero.aimAngle) * 14,
        y: origin.y + Math.sin(hero.aimAngle) * 14,
        startX: origin.x,
        startY: origin.y,
        targetX: target.x,
        targetY: target.y,
        targetId: target.id,
        sourceHeroId: hero.id,
        speed: HERO_DEFINITIONS.rama.projectileSpeed,
        damage: stats.damage,
        isCrit,
        aoeRadiusPx: 0,
        knockbackPx: 0,
        progress: 0,
        totalDist: Math.hypot(target.x - origin.x, target.y - origin.y),
        spin: hero.aimAngle,
        color: STORYBOOK_PALETTE.gold,
      });
    } else if (hero.type === 'hanuman') {
      const dist = Math.max(20, Math.hypot(target.x - origin.x, target.y - origin.y));
      state.projectiles.push({
        id: allocId(),
        kind: 'orb',
        x: origin.x,
        y: origin.y - 10,
        startX: origin.x,
        startY: origin.y - 10,
        targetX: target.x,
        targetY: target.y,
        targetId: null,
        sourceHeroId: hero.id,
        speed: HERO_DEFINITIONS.hanuman.projectileSpeed,
        damage: stats.damage,
        isCrit,
        aoeRadiusPx: stats.aoeRadiusPx,
        knockbackPx: 0,
        progress: 0,
        totalDist: dist,
        spin: 0,
        color: STORYBOOK_PALETTE.saffron,
      });
    } else if (hero.type === 'lakshmana') {
      state.projectiles.push({
        id: allocId(),
        kind: 'chakram',
        x: origin.x + Math.cos(hero.aimAngle) * 12,
        y: origin.y + Math.sin(hero.aimAngle) * 12,
        startX: origin.x,
        startY: origin.y,
        targetX: target.x,
        targetY: target.y,
        targetId: target.id,
        sourceHeroId: hero.id,
        speed: HERO_DEFINITIONS.lakshmana.projectileSpeed,
        damage: stats.damage,
        isCrit,
        aoeRadiusPx: 0,
        knockbackPx: HERO_DEFINITIONS.lakshmana.knockbackPx,
        progress: 0,
        totalDist: Math.hypot(target.x - origin.x, target.y - origin.y),
        spin: 0,
        color: STORYBOOK_PALETTE.lotusPink,
      });
    } else {
      // Jatayu: Gentle Wind Gust Ring
      hero.pulseTimer = 1;
      state.particles.push({
        x: origin.x,
        y: origin.y,
        vx: 0,
        vy: 0,
        life: 0.48,
        maxLife: 0.48,
        size: 16,
        color: STORYBOOK_PALETTE.emerald,
        shape: 'ring',
        maxRadius: stats.rangePx,
      });

      for (const enemy of state.enemies) {
        if (enemy.hp <= 0) continue;
        const d = Math.hypot(enemy.x - origin.x, enemy.y - origin.y);
        if (d <= stats.rangePx) {
          enemy.slowFactor = Math.max(enemy.slowFactor, stats.slowAmount);
          enemy.slowTimer = Math.max(enemy.slowTimer, stats.slowDuration);
          if (stats.knockbackPx > 0) {
            nudgeEnemyBackward(state, enemy, stats.knockbackPx);
          }
          calmEnemy(state, enemy, stats.damage, isCrit, hero.id);
        }
      }
    }
  }
}

function updateProjectiles(state: GameState, dt: number): void {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    p.spin += dt * 14;

    if (p.kind === 'arrow' || p.kind === 'chakram') {
      const tracked =
        p.targetId !== null
          ? state.enemies.find((e) => e.id === p.targetId && e.hp > 0)
          : undefined;
      if (tracked) {
        p.targetX = tracked.x;
        p.targetY = tracked.y;
      }

      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (dist <= step || dist < 6) {
        if (tracked) {
          if (p.kind === 'chakram') {
            tracked.slowFactor = Math.max(tracked.slowFactor, 0.15);
            tracked.slowTimer = Math.max(tracked.slowTimer, 1.2);
            nudgeEnemyBackward(state, tracked, p.knockbackPx);
          }
          calmEnemy(state, tracked, p.damage, p.isCrit, p.sourceHeroId);
        }
        spawnBurst(state, p.targetX, p.targetY, p.color, 5, 'sparkle');
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    } else {
      p.progress += (p.speed * dt) / p.totalDist;
      const t = Math.min(1, p.progress);
      const arcHeight = Math.min(72, Math.max(28, p.totalDist * 0.28));
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t - Math.sin(t * Math.PI) * arcHeight;

      if (p.progress >= 1) {
        state.particles.push({
          x: p.targetX,
          y: p.targetY,
          vx: 0,
          vy: 0,
          life: 0.34,
          maxLife: 0.34,
          size: 12,
          color: STORYBOOK_PALETTE.saffron,
          shape: 'ring',
          maxRadius: p.aoeRadiusPx,
        });
        spawnBurst(state, p.targetX, p.targetY, STORYBOOK_PALETTE.gold, 10, 'petal');

        for (const enemy of state.enemies) {
          if (enemy.hp <= 0) continue;
          const dist = Math.hypot(enemy.x - p.targetX, enemy.y - p.targetY);
          if (dist <= p.aoeRadiusPx + enemy.radius * 0.5) {
            calmEnemy(state, enemy, p.damage, p.isCrit, p.sourceHeroId);
          }
        }
        state.projectiles.splice(i, 1);
      }
    }
  }
}

function updateEffects(state: GameState, dt: number): void {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dt;
  }
}

function dealBoonChoices(state: GameState): SageBoon[] {
  const remaining = SAGE_BOONS.filter((b) => !state.activeBoons.includes(b.id));
  const pool = remaining.length >= 3 ? [...remaining] : [...SAGE_BOONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, 3);
}

export function answerQuiz(state: GameState, optionIndex: number): boolean {
  if (state.quizAnsweredThisWave) return state.quizCorrectThisWave;
  const quiz = getCurrentWaveStory(state).quiz;
  state.quizAnsweredThisWave = true;
  state.quizCorrectThisWave = optionIndex === quiz.correctIndex;
  if (state.quizCorrectThisWave) {
    state.coins += QUIZ_BONUS_COINS;
  }
  return state.quizCorrectThisWave;
}

export function pickBoon(state: GameState, boonId: BoonId): boolean {
  if (state.phase !== 'boon') return false;
  if (!state.activeBoons.includes(boonId)) {
    state.activeBoons.push(boonId);
  }
  if (boonId === 'sita_lotus') {
    state.hearts = Math.min(state.maxHearts, state.hearts + 4);
  }

  const waveReward = state.activeBoons.includes('sita_lotus') ? 29 : 25;
  state.coins += waveReward;
  state.waveIndex += 1;
  state.phase = 'build';
  state.boonChoices = [];
  state.quizAnsweredThisWave = false;
  state.quizCorrectThisWave = false;
  state.dialogueIndex = 0;
  return true;
}

export function advanceToNextKanda(state: GameState): boolean {
  if (state.phase !== 'kanda_clear') return false;
  if (state.kandaIndex >= TOTAL_KANDAS - 1) {
    state.phase = 'victory';
    return true;
  }

  state.kandaIndex += 1;
  state.waveIndex = 0;
  state.phase = 'build';
  state.unlockedKandaMax = Math.max(state.unlockedKandaMax, state.kandaIndex + 1);
  state.map = generateMap();
  state.heroes = [];
  state.enemies = [];
  state.projectiles = [];
  state.particles = [];
  state.floatingTexts = [];
  state.selectedHeroId = null;
  state.selectedHeroToBuild = null;
  state.coins = Math.max(STARTING_COINS + state.kandaIndex * 15, state.coins + 45);
  state.hearts = Math.min(state.maxHearts, state.hearts + 3);
  state.quizAnsweredThisWave = false;
  state.quizCorrectThisWave = false;
  state.dialogueIndex = 0;
  return true;
}

export function stepSimulation(state: GameState, rawDt: number): void {
  const dt = rawDt * state.speedMultiplier;
  state.elapsed += dt;

  if (state.phase === 'wave') {
    if (state.spawnQueue.length > 0) {
      state.spawnTimer -= dt;
      while (state.spawnQueue.length > 0 && state.spawnTimer <= 0) {
        const entry = state.spawnQueue.shift();
        if (entry) {
          spawnEnemy(state, entry.type);
          const next = state.spawnQueue[0];
          state.spawnTimer += next ? next.delayAfterPrev : 0;
        }
      }
    }

    updateEnemies(state, dt);
    updateHeroes(state, dt);
    updateProjectiles(state, dt);
    updateEffects(state, dt);

    if (
      state.phase === 'wave' &&
      state.spawnQueue.length === 0 &&
      state.enemies.length === 0
    ) {
      const sanctuary = state.map.path[state.map.path.length - 1];
      const pos = cellCenter(sanctuary.col, sanctuary.row);
      spawnBurst(state, pos.x, pos.y, STORYBOOK_PALETTE.gold, 16, 'heart');

      if (state.waveIndex >= WAVES_PER_KANDA - 1) {
        if (state.kandaIndex >= TOTAL_KANDAS - 1) {
          state.phase = 'victory';
        } else {
          state.unlockedKandaMax = Math.max(state.unlockedKandaMax, state.kandaIndex + 2);
          state.phase = 'kanda_clear';
        }
      } else {
        state.boonChoices = dealBoonChoices(state);
        state.phase = 'boon';
      }
    }
  } else {
    updateHeroes(state, dt);
    updateEffects(state, dt);
  }
}
