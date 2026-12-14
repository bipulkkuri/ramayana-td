import { GRID_COLS, GRID_ROWS } from './config.ts';
import type { BlessingPadType, GeneratedMap, GridCell, GridCoord } from './types.ts';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function pickTurnColumns(turnCount: number, rng: () => number): number[] {
  const minCol = 2;
  const maxCol = GRID_COLS - 3;
  const span = maxCol - minCol;
  const cols: number[] = [];

  for (let i = 0; i < turnCount; i++) {
    const bucketStart = minCol + Math.floor((i * (span + 1)) / turnCount);
    const bucketEnd = Math.min(
      maxCol - (turnCount - 1 - i) * 2,
      minCol + Math.floor(((i + 1) * (span + 1)) / turnCount) - 1,
    );
    const prevLimit = cols.length > 0 ? cols[cols.length - 1] + 2 : minCol;
    const low = Math.max(prevLimit, bucketStart);
    const high = Math.max(low, bucketEnd);
    cols.push(randInt(rng, low, high));
  }

  return cols;
}

function buildWindingPath(rng: () => number): { path: GridCoord[]; verticalTurns: number } {
  const verticalTurns = rng() < 0.5 ? 4 : 5;
  const turnCols = pickTurnColumns(verticalTurns, rng);
  const path: GridCoord[] = [];

  let currentRow = randInt(rng, 2, GRID_ROWS - 3);
  let goDownNext = currentRow <= Math.floor(GRID_ROWS / 2);
  let currentCol = 0;

  path.push({ col: currentCol, row: currentRow });

  const stepTo = (targetCol: number, targetRow: number) => {
    while (currentCol !== targetCol) {
      currentCol += currentCol < targetCol ? 1 : -1;
      path.push({ col: currentCol, row: currentRow });
    }
    while (currentRow !== targetRow) {
      currentRow += currentRow < targetRow ? 1 : -1;
      path.push({ col: currentCol, row: currentRow });
    }
  };

  for (const turnCol of turnCols) {
    stepTo(turnCol, currentRow);
    const targetRow = goDownNext
      ? randInt(rng, Math.max(currentRow + 3, GRID_ROWS - 4), GRID_ROWS - 2)
      : randInt(rng, 1, Math.min(currentRow - 3, 3));
    stepTo(turnCol, targetRow);
    goDownNext = !goDownNext;
  }

  stepTo(GRID_COLS - 1, currentRow);
  return { path, verticalTurns };
}

function isNearPath(coord: GridCoord, pathSet: Set<string>, maxDist: number): boolean {
  for (let dc = -maxDist; dc <= maxDist; dc++) {
    for (let dr = -maxDist; dr <= maxDist; dr++) {
      if (Math.abs(dc) + Math.abs(dr) > maxDist) continue;
      if (pathSet.has(`${coord.col + dc},${coord.row + dr}`)) {
        return true;
      }
    }
  }
  return false;
}

export function generateMap(seed = Date.now() ^ Math.floor(Math.random() * 0xffffff)): GeneratedMap {
  const rng = createRng(seed);
  const { path, verticalTurns } = buildWindingPath(rng);

  const pathSet = new Set<string>(path.map((p) => `${p.col},${p.row}`));
  const spawn = path[0];
  const sanctuary = path[path.length - 1];

  const cells: GridCell[][] = [];
  const tacticalCandidates: GridCoord[] = [];
  const fallbackCandidates: GridCoord[] = [];

  for (let row = 0; row < GRID_ROWS; row++) {
    const rowCells: GridCell[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      const key = `${col},${row}`;
      let kind: GridCell['kind'] = 'buildable';
      if (col === spawn.col && row === spawn.row) {
        kind = 'spawn';
      } else if (col === sanctuary.col && row === sanctuary.row) {
        kind = 'sanctuary';
      } else if (pathSet.has(key)) {
        kind = 'path';
      } else {
        const coord = { col, row };
        if (isNearPath(coord, pathSet, 2)) {
          tacticalCandidates.push(coord);
        } else {
          fallbackCandidates.push(coord);
        }
      }

      rowCells.push({
        col,
        row,
        kind,
        blessing: null,
      });
    }
    cells.push(rowCells);
  }

  const padCount = rng() < 0.5 ? 4 : 5;
  const pool = [...shuffle(tacticalCandidates, rng), ...shuffle(fallbackCandidates, rng)];
  const padTypes: BlessingPadType[] =
    padCount === 4
      ? ['vayu_wind', 'vayu_wind', 'lotus_light', 'lotus_light']
      : rng() < 0.5
        ? ['vayu_wind', 'vayu_wind', 'vayu_wind', 'lotus_light', 'lotus_light']
        : ['vayu_wind', 'vayu_wind', 'lotus_light', 'lotus_light', 'lotus_light'];
  const shuffledTypes = shuffle(padTypes, rng);

  const blessingPads: Array<{ coord: GridCoord; type: BlessingPadType }> = [];
  for (let i = 0; i < Math.min(padCount, pool.length); i++) {
    const coord = pool[i];
    const type = shuffledTypes[i];
    cells[coord.row][coord.col].blessing = type;
    blessingPads.push({ coord, type });
  }

  return {
    seed,
    cols: GRID_COLS,
    rows: GRID_ROWS,
    cells,
    path,
    blessingPads,
    verticalTurns,
  };
}
