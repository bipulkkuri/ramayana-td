import {
  BLESSING_PAD_META,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CELL_SIZE,
  ENEMY_DEFINITIONS,
  GRID_COLS,
  GRID_ROWS,
  HERO_DEFINITIONS,
  STORYBOOK_PALETTE,
} from './config.ts';
import { cellCenter, getCurrentKanda, getEffectiveHeroStats, getHeroAt } from './engine.ts';
import type {
  BlessingPadType,
  EnemyEntity,
  GameState,
  HeroType,
  KandaTheme,
  Projectile,
} from './types.ts';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.beginPath();
  const topY = cy - size * 0.35;
  ctx.moveTo(cx, cy + size * 0.48);
  ctx.bezierCurveTo(
    cx - size * 0.75,
    cy + size * 0.05,
    cx - size * 0.65,
    topY - size * 0.3,
    cx,
    topY + size * 0.15,
  );
  ctx.bezierCurveTo(
    cx + size * 0.65,
    topY - size * 0.3,
    cx + size * 0.75,
    cy + size * 0.05,
    cx,
    cy + size * 0.48,
  );
  ctx.closePath();
}

function drawLotusIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  for (const angle of [-0.5, 0, 0.5]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -4, 3.3, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGardenBackground(ctx: CanvasRenderingContext2D, theme: KandaTheme): void {
  ctx.fillStyle = theme.bgDeep;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Checkerboard garden tiles for clear visual grid
  ctx.fillStyle = theme.bgGarden;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  ctx.strokeStyle = theme.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 0; c <= GRID_COLS; c++) {
    const x = c * CELL_SIZE + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
  }
  for (let r = 0; r <= GRID_ROWS; r++) {
    const y = r * CELL_SIZE + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
  }
  ctx.stroke();

  // Subtle decorative blossom dots at selected intersections
  ctx.fillStyle = 'rgba(255, 248, 231, 0.08)';
  for (let r = 1; r < GRID_ROWS; r += 2) {
    for (let c = 1; c < GRID_COLS; c += 2) {
      ctx.beginPath();
      ctx.arc(c * CELL_SIZE, r * CELL_SIZE, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawStoryPath(ctx: CanvasRenderingContext2D, state: GameState, theme: KandaTheme): void {
  const path = state.map.path;
  if (path.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const tracePath = () => {
    ctx.beginPath();
    path.forEach((coord, idx) => {
      const p = cellCenter(coord.col, coord.row);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
  };

  // Soft outer rim
  tracePath();
  ctx.strokeStyle = theme.pathBorder;
  ctx.lineWidth = CELL_SIZE * 0.78;
  ctx.stroke();

  // Main sandstone / bridge road
  tracePath();
  ctx.strokeStyle = theme.pathFill;
  ctx.lineWidth = CELL_SIZE * 0.66;
  ctx.stroke();

  // Animated gentle lantern-sparkle trail
  tracePath();
  ctx.strokeStyle = theme.pathPulse;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 24]);
  ctx.lineDashOffset = -state.elapsed * 42;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Direction petals along the road
  ctx.fillStyle = theme.pathPulse;
  for (let i = 1; i < path.length - 1; i += 3) {
    const cur = cellCenter(path[i].col, path[i].row);
    const next = cellCenter(path[i + 1].col, path[i + 1].row);
    const angle = Math.atan2(next.y - cur.y, next.x - cur.x);
    ctx.save();
    ctx.translate(cur.x, cur.y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawBlessingPads(ctx: CanvasRenderingContext2D, state: GameState): void {
  const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 2.8);

  for (const pad of state.map.blessingPads) {
    const x = pad.coord.col * CELL_SIZE;
    const y = pad.coord.row * CELL_SIZE;
    const cx = x + CELL_SIZE / 2;
    const cy = y + CELL_SIZE / 2;
    const isWind = pad.type === 'vayu_wind';
    const meta = BLESSING_PAD_META[pad.type];

    ctx.save();
    ctx.fillStyle = isWind
      ? `rgba(52, 211, 153, ${0.12 + pulse * 0.08})`
      : `rgba(244, 114, 182, ${0.12 + pulse * 0.08})`;
    drawRoundedRect(ctx, x + 5, y + 5, CELL_SIZE - 10, CELL_SIZE - 10, 12);
    ctx.fill();

    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    drawRoundedRect(ctx, x + 6, y + 6, CELL_SIZE - 12, CELL_SIZE - 12, 11);
    ctx.stroke();
    ctx.setLineDash([]);

    if (isWind) {
      // Cute breeze swirl lines
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 6);
      ctx.quadraticCurveTo(cx + 2, cy - 11, cx + 9, cy - 5);
      ctx.moveTo(cx - 8, cy + 1);
      ctx.quadraticCurveTo(cx + 4, cy - 2, cx + 10, cy + 3);
      ctx.stroke();
    } else {
      drawLotusIcon(ctx, cx, cy - 2, 1.0, meta.color);
    }

    ctx.fillStyle = meta.color;
    ctx.font = '700 9.5px "Nunito", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.shortTag, cx, cy + 17);
    ctx.restore();
  }
}

function drawGateAndSanctuary(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  theme: KandaTheme,
): void {
  const path = state.map.path;
  if (path.length < 2) return;

  const start = cellCenter(path[0].col, path[0].row);
  const end = cellCenter(path[path.length - 1].col, path[path.length - 1].row);

  // Start Torana Archway
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.fillStyle = 'rgba(246, 196, 83, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = STORYBOOK_PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -2, 16, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(-16, 10, 3.5, 0, Math.PI * 2);
  ctx.arc(16, 10, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = STORYBOOK_PALETTE.cream;
  ctx.font = '800 9px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PATH', 0, 25);
  ctx.restore();

  // Sanctuary Pavilion (Cozy Ashram / Palace)
  ctx.save();
  const bob = Math.sin(state.elapsed * 2.5) * 1.2;
  ctx.translate(end.x, end.y + bob * 0.4);

  // Temple dome roof
  ctx.fillStyle = STORYBOOK_PALETTE.saffron;
  ctx.strokeStyle = STORYBOOK_PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-21, -8);
  ctx.quadraticCurveTo(0, -27, 21, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Base pavilion
  ctx.fillStyle = '#fff3d6';
  ctx.strokeStyle = STORYBOOK_PALETTE.gold;
  drawRoundedRect(ctx, -17, -8, 34, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Glowing Lotus Heart
  ctx.fillStyle = state.hearts > 5 ? STORYBOOK_PALETTE.lotusPink : STORYBOOK_PALETTE.coral;
  drawHeartShape(ctx, 0, 4, 13 + bob * 0.3);
  ctx.fill();

  ctx.fillStyle = STORYBOOK_PALETTE.cream;
  ctx.font = '800 9px "Nunito", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theme.sanctuaryLabel, 0, 26);
  ctx.restore();
}

function drawChibiEyes(
  ctx: CanvasRenderingContext2D,
  blinkProgress: number,
  yOffset: number,
  spacing: number,
  radius: number,
): void {
  const isBlinking = blinkProgress > 0 && blinkProgress < 1;
  ctx.strokeStyle = '#2d1e12';
  ctx.fillStyle = '#2d1e12';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';

  for (const side of [-1, 1]) {
    const ex = side * spacing;
    if (isBlinking) {
      ctx.beginPath();
      ctx.arc(ex, yOffset + 1, radius * 1.05, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, yOffset, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - radius * 0.3, yOffset - radius * 0.3, radius * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d1e12';
    }
  }
}

export function drawChibiHero(
  ctx: CanvasRenderingContext2D,
  type: HeroType,
  x: number,
  y: number,
  options: {
    aimAngle: number;
    recoil: number;
    animPhase: number;
    pulseTimer: number;
    blinkProgress: number;
    level: 1 | 2;
    alpha?: number;
    elapsed: number;
    blessing?: BlessingPadType | null;
  },
): void {
  ctx.save();
  if (options.alpha !== undefined) {
    ctx.globalAlpha = options.alpha;
  }

  const idleBob = Math.sin(options.elapsed * 3.2 + x * 0.04) * 1.3;
  const scaleX = 1 + options.recoil * 0.13;
  const scaleY = 1 - options.recoil * 0.13;
  ctx.translate(x, y + idleBob);
  ctx.scale(scaleX, scaleY);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 17, 15, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (type === 'rama') {
    // Golden Bow rotating toward target
    ctx.save();
    ctx.rotate(options.aimAngle);
    ctx.strokeStyle = STORYBOOK_PALETTE.gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(8 - options.recoil * 3, 0, 13, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.restore();

    // Saffron-yellow silk body
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -11, 5, 22, 12, 6);
    ctx.fill();
    ctx.stroke();

    // Chibi sky-blue head
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -3, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute hair curls & golden crown with peacock feather
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -7, 12.5, Math.PI, 0);
    ctx.fill();

    // Crown
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-8, -13);
    ctx.lineTo(-4, -20);
    ctx.lineTo(0, -15);
    ctx.lineTo(4, -20);
    ctx.lineTo(8, -13);
    ctx.closePath();
    ctx.fill();

    // Tiny peacock feather
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(4, -22, 3, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(4.5, -22, 1.5, 0, Math.PI * 2);
    ctx.fill();

    drawChibiEyes(ctx, options.blinkProgress, -3, 5, 2.3);
    // Warm smile
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 1.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (type === 'hanuman') {
    // Swinging Golden Gada (Mace)
    ctx.save();
    ctx.rotate(-0.4 + options.recoil * 0.9);
    ctx.strokeStyle = STORYBOOK_PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(17, -11);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(18, -13, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Saffron dhoti body
    ctx.fillStyle = '#fb923c';
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -12, 4, 24, 13, 6);
    ctx.fill();
    ctx.stroke();

    // Cute monkey ears
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(-14, -4, 4.5, 0, Math.PI * 2);
    ctx.arc(14, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(0, -4, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Cream monkey face mask
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, -1, 10.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny golden crown
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    drawRoundedRect(ctx, -6, -19, 12, 5, 2);
    ctx.fill();

    drawChibiEyes(ctx, options.blinkProgress, -4, 4.5, 2.3);
    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.arc(-8, 1, 2.4, 0, Math.PI * 2);
    ctx.arc(8, 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'jatayu') {
    const wingFlap = Math.sin(options.pulseTimer * Math.PI * 3) * 0.45;

    // Fluffy Eagle Wings
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 14, 1);
      ctx.rotate(side * (0.3 + wingFlap));
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 3, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Wind gust arcs when pulsing
    if (options.pulseTimer > 0.05) {
      ctx.strokeStyle = `rgba(52, 211, 153, ${options.pulseTimer})`;
      ctx.lineWidth = 2;
      for (let r = 8; r <= 14; r += 6) {
        ctx.beginPath();
        ctx.arc(0, -18, r, Math.PI * 1.2, Math.PI * 1.8);
        ctx.stroke();
      }
    }

    // Round bird body
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm cream chest
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 5, 10, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute golden crest
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(0, -21);
    ctx.lineTo(4, -14);
    ctx.closePath();
    ctx.fill();

    drawChibiEyes(ctx, options.blinkProgress, -4, 5, 2.3);

    // Gentle smiling beak
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-3.5, 0);
    ctx.lineTo(3.5, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
  } else {
    // Lakshmana (Emerald & Gold + Lotus Shield)
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -11, 5, 22, 12, 6);
    ctx.fill();
    ctx.stroke();

    // Warm peach skin face
    ctx.fillStyle = '#fde6c4';
    ctx.strokeStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(0, -3, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair & golden headband
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(0, -7, 12.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    drawRoundedRect(ctx, -10, -14, 20, 4, 2);
    ctx.fill();

    drawChibiEyes(ctx, options.blinkProgress, -3, 5, 2.3);

    // Round Lotus Shield on side
    ctx.save();
    ctx.translate(13 - options.recoil * 3, 5);
    ctx.fillStyle = STORYBOOK_PALETTE.lotusPink;
    ctx.strokeStyle = STORYBOOK_PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Level 2 golden star badge
  if (options.level === 2) {
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    ctx.strokeStyle = '#2d1e12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(13, -14, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2d1e12';
    ctx.font = '800 8px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2', 13, -13.5);
  }

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, enemy: EnemyEntity): void {
  const def = ENEMY_DEFINITIONS[enemy.type];
  const bounce = Math.abs(Math.sin(enemy.bobPhase)) * 3.2;

  ctx.save();
  ctx.translate(enemy.x, enemy.y - bounce);

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, enemy.radius + bounce - 1, enemy.radius * 0.8, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const fill = enemy.hitFlash > 0.25 ? '#ffffff' : def.bodyColor;

  if (enemy.type === 'sprite') {
    // Puffy mischievous Cloud Sprite
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#ede9fe';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-6, 2, 8.5, 0, Math.PI * 2);
    ctx.arc(6, 2, 8.5, 0, Math.PI * 2);
    ctx.arc(0, -4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2e1065';
    ctx.fillRect(-5, -3, 3, 4);
    ctx.fillRect(2, -3, 3, 4);
  } else if (enemy.type === 'deer') {
    // Sparkly Golden Illusion Deer
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(-8, -17);
    ctx.moveTo(4, -10);
    ctx.lineTo(8, -17);
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.strokeStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(-4, -2, 2, 0, Math.PI * 2);
    ctx.arc(4, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.type === 'rakshasa') {
    // Cute Grumpy Imp
    ctx.fillStyle = '#fde68a';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 4, -11);
      ctx.lineTo(side * 9, -18);
      ctx.lineTo(side * 10, -8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(5, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(-4.5, -2, 1.7, 0, Math.PI * 2);
    ctx.arc(5.5, -2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.type === 'giant') {
    // Sleepy Pajama Giant
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#e0e7ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleepy closed eyes
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.lineTo(-3, -3);
    ctx.moveTo(3, -3);
    ctx.lineTo(9, -3);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '800 10px "Nunito", system-ui, sans-serif';
    ctx.fillText('zZ', 13, -14);
  } else {
    // Chibi 10-Headed Ravana Boss (cute central head + playful side crowns!)
    for (const offset of [-18, -11, 11, 18]) {
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(offset, -4, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = STORYBOOK_PALETTE.gold;
      ctx.fillRect(offset - 3, -12, 6, 3);
    }

    ctx.fillStyle = fill;
    ctx.strokeStyle = STORYBOOK_PALETTE.gold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall golden crown
    ctx.fillStyle = STORYBOOK_PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-9, -14);
    ctx.lineTo(-5, -24);
    ctx.lineTo(0, -17);
    ctx.lineTo(5, -24);
    ctx.lineTo(9, -14);
    ctx.closePath();
    ctx.fill();

    // Funny mustache + wide cartoon eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5, -3, 3.5, 0, Math.PI * 2);
    ctx.arc(5, -3, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(-5, -3, 1.7, 0, Math.PI * 2);
    ctx.arc(5, -3, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.quadraticCurveTo(-4, 1, 0, 4);
    ctx.quadraticCurveTo(4, 1, 8, 4);
    ctx.stroke();
  }

  if (enemy.slowTimer > 0) {
    ctx.strokeStyle = STORYBOOK_PALETTE.emerald;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius + 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (enemy.hp < enemy.maxHp) {
    const barW = Math.max(26, enemy.radius * 1.8);
    const ratio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = 'rgba(29, 27, 56, 0.85)';
    drawRoundedRect(ctx, -barW / 2, -enemy.radius - 12, barW, 5, 2.5);
    ctx.fill();
    ctx.fillStyle =
      ratio > 0.5
        ? STORYBOOK_PALETTE.emerald
        : ratio > 0.25
          ? STORYBOOK_PALETTE.gold
          : STORYBOOK_PALETTE.coral;
    drawRoundedRect(
      ctx,
      -barW / 2 + 1,
      -enemy.radius - 11,
      Math.max(2, (barW - 2) * ratio),
      3,
      1.5,
    );
    ctx.fill();
  }

  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile): void {
  ctx.save();
  if (p.kind === 'arrow') {
    const angle = Math.atan2(p.targetY - p.y, p.targetX - p.x);
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    ctx.strokeStyle = STORYBOOK_PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(8, 0);
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(5, -4);
    ctx.lineTo(5, 4);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'chakram') {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.strokeStyle = STORYBOOK_PALETTE.lotusPink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    drawLotusIcon(ctx, 0, 0, 0.55, STORYBOOK_PALETTE.gold);
  } else {
    const t = Math.min(1, p.progress);
    const groundX = p.startX + (p.targetX - p.startX) * t;
    const groundY = p.startY + (p.targetY - p.startY) * t;
    ctx.fillStyle = 'rgba(246, 196, 83, 0.28)';
    ctx.beginPath();
    ctx.ellipse(groundX, groundY + 6, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = STORYBOOK_PALETTE.saffron;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(p.x - 2, p.y - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticlesAndText(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pt.shape === 'ring') {
      const progress = 1 - alpha;
      const radius = 10 + (pt.maxRadius ?? 60) * progress;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3 * alpha;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pt.shape === 'heart') {
      ctx.fillStyle = pt.color;
      drawHeartShape(ctx, pt.x, pt.y, pt.size);
      ctx.fill();
    } else if (pt.shape === 'petal') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, pt.size * 0.7, pt.size * 0.4, pt.vx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const ft of state.floatingTexts) {
    const alpha = Math.min(1, ft.life / (ft.maxLife * 0.5));
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = `800 ${Math.round(13 * ft.scale)}px "Nunito", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#1b1626';
    ctx.lineWidth = 3.5;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function drawRangeRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusPx: number,
  color: string,
  valid = true,
): void {
  ctx.save();
  ctx.fillStyle = valid ? 'rgba(246, 196, 83, 0.1)' : 'rgba(251, 113, 133, 0.1)';
  ctx.beginPath();
  ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = valid ? color : STORYBOOK_PALETTE.coral;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawSelectionAndHover(ctx: CanvasRenderingContext2D, state: GameState): void {
  if (state.selectedHeroId !== null) {
    const selected = state.heroes.find((h) => h.id === state.selectedHeroId);
    if (selected) {
      const center = cellCenter(selected.col, selected.row);
      const stats = getEffectiveHeroStats(selected, state.activeBoons);
      const def = HERO_DEFINITIONS[selected.type];
      drawRangeRing(ctx, center.x, center.y, stats.rangePx, def.accentColor, true);

      ctx.save();
      ctx.strokeStyle = STORYBOOK_PALETTE.gold;
      ctx.lineWidth = 2.5;
      drawRoundedRect(
        ctx,
        selected.col * CELL_SIZE + 3,
        selected.row * CELL_SIZE + 3,
        CELL_SIZE - 6,
        CELL_SIZE - 6,
        10,
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  if (!state.hoverCell) return;
  const { col, row } = state.hoverCell;
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

  const cell = state.map.cells[row][col];
  const existing = getHeroAt(state, col, row);
  const center = cellCenter(col, row);

  if (!state.selectedHeroToBuild && existing && existing.id !== state.selectedHeroId) {
    const stats = getEffectiveHeroStats(existing, state.activeBoons);
    const def = HERO_DEFINITIONS[existing.type];
    drawRangeRing(ctx, center.x, center.y, stats.rangePx, def.accentColor, true);
    return;
  }

  if (state.selectedHeroToBuild) {
    const def = HERO_DEFINITIONS[state.selectedHeroToBuild];
    const canBuildHere = cell.kind === 'buildable' && !existing;
    const canAfford = state.coins >= def.cost;
    const valid = canBuildHere && canAfford;

    const padMult = cell.blessing === 'lotus_light' ? 1.25 : 1;
    const boonMult = state.activeBoons.includes('lakshmana_guard') ? 1.2 : 1;
    drawRangeRing(
      ctx,
      center.x,
      center.y,
      def.rangeCells * padMult * boonMult * CELL_SIZE,
      def.accentColor,
      valid,
    );

    ctx.save();
    ctx.fillStyle = valid ? 'rgba(52, 211, 153, 0.16)' : 'rgba(251, 113, 133, 0.2)';
    ctx.strokeStyle = valid ? STORYBOOK_PALETTE.emerald : STORYBOOK_PALETTE.coral;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, col * CELL_SIZE + 4, row * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawChibiHero(ctx, state.selectedHeroToBuild, center.x, center.y, {
      aimAngle: 0,
      recoil: 0,
      animPhase: 0,
      pulseTimer: 0,
      blinkProgress: 0,
      level: 1,
      alpha: valid ? 0.85 : 0.4,
      elapsed: state.elapsed,
      blessing: cell.blessing,
    });
  }
}

export function renderGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  const kanda = getCurrentKanda(state);
  drawGardenBackground(ctx, kanda.theme);
  drawStoryPath(ctx, state, kanda.theme);
  drawBlessingPads(ctx, state);
  drawGateAndSanctuary(ctx, state, kanda.theme);

  drawSelectionAndHover(ctx, state);

  for (const hero of state.heroes) {
    const center = cellCenter(hero.col, hero.row);
    drawChibiHero(ctx, hero.type, center.x, center.y, {
      aimAngle: hero.aimAngle,
      recoil: hero.recoil,
      animPhase: hero.animPhase,
      pulseTimer: hero.pulseTimer,
      blinkProgress: hero.blinkProgress,
      level: hero.level,
      elapsed: state.elapsed,
      blessing: hero.blessing,
    });
  }

  const sortedEnemies = [...state.enemies].sort((a, b) => a.y - b.y);
  for (const enemy of sortedEnemies) {
    drawEnemy(ctx, enemy);
  }

  for (const proj of state.projectiles) {
    drawProjectile(ctx, proj);
  }

  drawParticlesAndText(ctx, state);
}
