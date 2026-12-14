import './style.css';
import {
  BLESSING_PAD_META,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CELL_SIZE,
  GRID_COLS,
  GRID_ROWS,
  HERO_DEFINITIONS,
  QUIZ_BONUS_COINS,
  TOTAL_KANDAS,
  WAVES_PER_KANDA,
} from './config.ts';
import {
  advanceToNextKanda,
  answerQuiz,
  canRerollMap,
  createInitialState,
  getCurrentKanda,
  getCurrentWaveStory,
  getEffectiveHeroStats,
  getHeroAt,
  getRecycleRefund,
  getUpgradeCost,
  pickBoon,
  placeHero,
  recycleHero,
  rerollMap,
  selectKanda,
  startWave,
  stepSimulation,
  upgradeHero,
} from './engine.ts';
import { renderGame } from './renderer.ts';
import { CODEX_ENTRIES, KANDAS } from './story.ts';
import type { GameState, GridCoord, HeroType, HeroUnit, PortraitKey } from './types.ts';

const HERO_ORDER: HeroType[] = ['rama', 'hanuman', 'jatayu', 'lakshmana'];
const FIXED_DT = 1 / 60;

function mustGetEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required element #${id}`);
  }
  return el as T;
}

function portraitSrc(key: PortraitKey): string {
  return `/portraits/${key}.jpg`;
}

const canvas = mustGetEl<HTMLCanvasElement>('game-canvas');
const ctxOrNull = canvas.getContext('2d');
if (!ctxOrNull) {
  throw new Error('Could not initialize 2D canvas context');
}
const ctx: CanvasRenderingContext2D = ctxOrNull;

const hudCoins = mustGetEl<HTMLElement>('hud-coins');
const hudHearts = mustGetEl<HTMLElement>('hud-hearts');
const hudKanda = mustGetEl<HTMLElement>('hud-kanda');
const hudWave = mustGetEl<HTMLElement>('hud-wave');
const btnChapters = mustGetEl<HTMLButtonElement>('btn-chapters');
const btnCodex = mustGetEl<HTMLButtonElement>('btn-codex');
const btnSpeed = mustGetEl<HTMLButtonElement>('btn-speed');
const btnReroll = mustGetEl<HTMLButtonElement>('btn-reroll');
const btnStartWave = mustGetEl<HTMLButtonElement>('btn-start-wave');

const storyPortrait = mustGetEl<HTMLImageElement>('story-portrait');
const storyKandaPill = mustGetEl<HTMLElement>('story-kanda-pill');
const storyWaveTitle = mustGetEl<HTMLElement>('story-wave-title');
const storyDialogueText = mustGetEl<HTMLElement>('story-dialogue-text');
const btnReadAloud = mustGetEl<HTMLButtonElement>('btn-read-aloud');
const btnNextLine = mustGetEl<HTMLButtonElement>('btn-next-line');

const heroCardsEl = mustGetEl<HTMLElement>('hero-cards');
const inspectorBadge = mustGetEl<HTMLElement>('inspector-badge');
const inspectorBody = mustGetEl<HTMLElement>('inspector-body');
const statusHint = mustGetEl<HTMLElement>('status-hint');
const mapSeedLabel = mustGetEl<HTMLElement>('map-seed-label');

const boonOverlay = mustGetEl<HTMLElement>('boon-overlay');
const boonKandaTag = mustGetEl<HTMLElement>('boon-kanda-tag');
const boonTitle = mustGetEl<HTMLElement>('boon-title');
const quizQuestion = mustGetEl<HTMLElement>('quiz-question');
const quizOptions = mustGetEl<HTMLElement>('quiz-options');
const quizFeedback = mustGetEl<HTMLElement>('quiz-feedback');
const boonCards = mustGetEl<HTMLElement>('boon-cards');

const kandaOverlay = mustGetEl<HTMLElement>('kanda-overlay');
const kandaClearTitle = mustGetEl<HTMLElement>('kanda-clear-title');
const kandaClearSummary = mustGetEl<HTMLElement>('kanda-clear-summary');
const kandaQuizQuestion = mustGetEl<HTMLElement>('kanda-quiz-question');
const kandaQuizOptions = mustGetEl<HTMLElement>('kanda-quiz-options');
const kandaQuizFeedback = mustGetEl<HTMLElement>('kanda-quiz-feedback');
const btnNextKanda = mustGetEl<HTMLButtonElement>('btn-next-kanda');

const endOverlay = mustGetEl<HTMLElement>('end-overlay');
const endTag = mustGetEl<HTMLElement>('end-tag');
const endTitle = mustGetEl<HTMLElement>('end-title');
const endSummary = mustGetEl<HTMLElement>('end-summary');
const btnReplay = mustGetEl<HTMLButtonElement>('btn-replay');

const chaptersModal = mustGetEl<HTMLElement>('chapters-modal');
const chaptersGrid = mustGetEl<HTMLElement>('chapters-grid');
const btnCloseChapters = mustGetEl<HTMLButtonElement>('btn-close-chapters');

const codexModal = mustGetEl<HTMLElement>('codex-modal');
const codexGrid = mustGetEl<HTMLElement>('codex-grid');
const btnCloseCodex = mustGetEl<HTMLButtonElement>('btn-close-codex');

let state: GameState = createInitialState(0);
let transientHint: { text: string; until: number } | null = null;
let lastInspectorSnapshot = '';
let lastStorySnapshot = '';
let lastPhaseModalSnapshot = '';

const heroCardButtons = new Map<HeroType, HTMLButtonElement>();

function setTransientHint(text: string, durationSec = 2.4): void {
  transientHint = { text, until: performance.now() + durationSec * 1000 };
}

function speakText(text: string): void {
  if (!('speechSynthesis' in window)) {
    setTransientHint('Voice read-aloud is not available in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1.08;
  window.speechSynthesis.speak(utterance);
}

function buildHeroCards(): void {
  heroCardsEl.replaceChildren();
  for (const type of HERO_ORDER) {
    const def = HERO_DEFINITIONS[type];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hero-card';
    btn.dataset.heroType = type;

    const img = document.createElement('img');
    img.src = portraitSrc(def.portrait);
    img.alt = def.name;
    img.width = 46;
    img.height = 46;
    img.className = 'hero-portrait-thumb';

    const info = document.createElement('div');
    const top = document.createElement('div');
    top.className = 'hero-card-top';

    const nameEl = document.createElement('span');
    nameEl.className = 'hero-name';
    nameEl.textContent = def.name;

    const costEl = document.createElement('span');
    costEl.className = 'hero-cost';
    costEl.textContent = `${def.cost} Coins`;

    top.append(nameEl, costEl);

    const descEl = document.createElement('p');
    descEl.className = 'hero-desc';
    descEl.textContent = def.description;

    info.append(top, descEl);
    btn.append(img, info);

    btn.addEventListener('click', () => {
      state.selectedHeroId = null;
      state.selectedHeroToBuild = state.selectedHeroToBuild === type ? null : type;
      refreshUI(true);
    });

    heroCardButtons.set(type, btn);
    heroCardsEl.appendChild(btn);
  }
}

function createMiniStat(label: string, value: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'mini-stat';
  const lbl = document.createElement('span');
  lbl.textContent = label;
  const val = document.createElement('strong');
  val.textContent = value;
  box.append(lbl, val);
  return box;
}

function renderInspector(hero: HeroUnit | undefined): void {
  if (!hero) {
    if (lastInspectorSnapshot === 'empty') return;
    lastInspectorSnapshot = 'empty';
    inspectorBadge.textContent = 'None selected';
    const p = document.createElement('p');
    p.className = 'inspector-empty';
    p.textContent =
      'Click any hero on the map to preview their range, level them up, or rest them for 75% Coins.';
    inspectorBody.replaceChildren(p);
    return;
  }

  const def = HERO_DEFINITIONS[hero.type];
  const stats = getEffectiveHeroStats(hero, state.activeBoons);
  const upgradeCost = getUpgradeCost(hero);
  const refund = getRecycleRefund(hero);
  const canUpgrade = hero.level < 2 && state.coins >= upgradeCost;

  const snapshot = `${hero.id}:${hero.level}:${hero.calmedCount}:${state.coins}:${hero.blessing ?? 'none'}:${state.activeBoons.length}`;
  if (lastInspectorSnapshot === snapshot) return;
  lastInspectorSnapshot = snapshot;

  inspectorBadge.textContent = `Lv.${hero.level}`;

  const wrap = document.createElement('div');
  wrap.className = 'inspector-meta';

  const titleRow = document.createElement('div');
  titleRow.className = 'inspector-title-row';
  const titleEl = document.createElement('span');
  titleEl.className = 'inspector-name';
  titleEl.textContent = def.name;
  const posEl = document.createElement('span');
  posEl.className = 'panel-sub';
  posEl.textContent = def.roleTitle;
  titleRow.append(titleEl, posEl);
  wrap.appendChild(titleRow);

  if (hero.blessing) {
    const meta = BLESSING_PAD_META[hero.blessing];
    const chip = document.createElement('span');
    chip.className = `blessing-chip ${hero.blessing === 'vayu_wind' ? 'wind' : 'lotus'}`;
    chip.textContent = `${meta.label}: ${meta.bonusText}`;
    wrap.appendChild(chip);
  }

  const grid = document.createElement('div');
  grid.className = 'inspector-stats';
  grid.append(
    createMiniStat('Light Power', `${stats.damage}`),
    createMiniStat('Speed', `${stats.fireRate.toFixed(2)}/s`),
    createMiniStat('Reach', `${stats.rangeCells.toFixed(1)} tiles`),
    createMiniStat('Crit / Helped', `${Math.round(stats.critChance * 100)}% / ${hero.calmedCount}`),
  );
  wrap.appendChild(grid);

  const actions = document.createElement('div');
  actions.className = 'inspector-actions';

  const upgBtn = document.createElement('button');
  upgBtn.type = 'button';
  upgBtn.className = 'pill-btn pill-sky';
  upgBtn.textContent = hero.level >= 2 ? 'Max Lv.2' : `Level Up (${upgradeCost})`;
  upgBtn.disabled = !canUpgrade;
  upgBtn.addEventListener('click', () => {
    if (upgradeHero(state, hero.id)) {
      setTransientHint(`${def.shortName} leveled up to Lv.2!`);
      refreshUI(true);
    }
  });

  const recBtn = document.createElement('button');
  recBtn.type = 'button';
  recBtn.className = 'pill-btn pill-coral';
  recBtn.textContent = `Rest (+${refund})`;
  recBtn.addEventListener('click', () => {
    const gained = recycleHero(state, hero.id);
    if (gained > 0) {
      setTransientHint(`${def.shortName} is resting (+${gained} Coins returned).`);
      refreshUI(true);
    }
  });

  actions.append(upgBtn, recBtn);
  wrap.appendChild(actions);

  inspectorBody.replaceChildren(wrap);
}

function renderStoryStrip(): void {
  const kanda = getCurrentKanda(state);
  const waveStory = getCurrentWaveStory(state);
  const line =
    waveStory.dialogues[state.dialogueIndex % Math.max(1, waveStory.dialogues.length)];

  const snapshot = `${kanda.id}:${waveStory.waveNumber}:${state.dialogueIndex}`;
  if (lastStorySnapshot === snapshot) return;
  lastStorySnapshot = snapshot;

  storyKandaPill.textContent = `Kanda ${kanda.id}: ${kanda.name} • ${kanda.virtue}`;
  storyWaveTitle.textContent = `Event ${waveStory.waveNumber}/${WAVES_PER_KANDA}: ${waveStory.title}`;

  if (line) {
    storyPortrait.src = portraitSrc(line.portrait);
    storyPortrait.alt = `${line.speaker} portrait`;
    storyDialogueText.textContent = `${line.speaker}: "${line.text}"`;
  } else {
    storyPortrait.src = portraitSrc('rama');
    storyDialogueText.textContent = waveStory.summary;
  }

  btnNextLine.disabled = waveStory.dialogues.length <= 1;
  btnNextLine.textContent =
    waveStory.dialogues.length > 1
      ? `Next (${(state.dialogueIndex % waveStory.dialogues.length) + 1}/${waveStory.dialogues.length})`
      : 'Story';
}

function renderQuizInto(
  questionEl: HTMLElement,
  optionsEl: HTMLElement,
  feedbackEl: HTMLElement,
): void {
  const quiz = getCurrentWaveStory(state).quiz;
  questionEl.textContent = `Story Quiz (+${QUIZ_BONUS_COINS} Bonus Coins): ${quiz.question}`;
  optionsEl.replaceChildren();

  quiz.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option-btn';
    btn.textContent = optText;
    btn.disabled = state.quizAnsweredThisWave;

    if (state.quizAnsweredThisWave) {
      if (idx === quiz.correctIndex) {
        btn.classList.add('is-correct');
      } else if (!state.quizCorrectThisWave) {
        btn.classList.add('is-wrong');
      }
    }

    btn.addEventListener('click', () => {
      const correct = answerQuiz(state, idx);
      feedbackEl.classList.remove('hidden');
      feedbackEl.textContent = correct
        ? `Wonderful! +${QUIZ_BONUS_COINS} Bonus Coins! ${quiz.explanation}`
        : `Good try! ${quiz.explanation}`;
      refreshUI(true);
    });

    optionsEl.appendChild(btn);
  });

  if (state.quizAnsweredThisWave) {
    feedbackEl.classList.remove('hidden');
    feedbackEl.textContent = state.quizCorrectThisWave
      ? `Wonderful! +${QUIZ_BONUS_COINS} Bonus Coins! ${quiz.explanation}`
      : `Good try! ${quiz.explanation}`;
  } else {
    feedbackEl.classList.add('hidden');
    feedbackEl.textContent = '';
  }
}

function renderPhaseModals(): void {
  const snapshot = `${state.phase}:${state.kandaIndex}:${state.waveIndex}:${state.quizAnsweredThisWave}:${state.boonChoices.map((b) => b.id).join(',')}`;
  if (lastPhaseModalSnapshot === snapshot) return;
  lastPhaseModalSnapshot = snapshot;

  boonOverlay.classList.toggle('hidden', state.phase !== 'boon');
  kandaOverlay.classList.toggle('hidden', state.phase !== 'kanda_clear');
  endOverlay.classList.toggle(
    'hidden',
    state.phase !== 'victory' && state.phase !== 'gameover',
  );

  const kanda = getCurrentKanda(state);
  const waveStory = getCurrentWaveStory(state);

  if (state.phase === 'boon') {
    boonKandaTag.textContent = `${kanda.name.toUpperCase()} • EVENT ${waveStory.waveNumber} COMPLETE`;
    boonTitle.textContent = waveStory.title;
    renderQuizInto(quizQuestion, quizOptions, quizFeedback);

    boonCards.replaceChildren();
    for (const boon of state.boonChoices) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'boon-card';

      const head = document.createElement('div');
      head.className = 'boon-card-head';
      const img = document.createElement('img');
      img.src = portraitSrc(boon.portrait);
      img.alt = boon.sage;
      img.className = 'boon-portrait';
      const meta = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = boon.title;
      const small = document.createElement('small');
      small.textContent = boon.sage;
      meta.append(strong, small);
      head.append(img, meta);

      const desc = document.createElement('p');
      desc.textContent = boon.description;

      card.append(head, desc);
      card.addEventListener('click', () => {
        pickBoon(state, boon.id);
        setTransientHint(`Received ${boon.title}!`);
        refreshUI(true);
      });
      boonCards.appendChild(card);
    }
  } else if (state.phase === 'kanda_clear') {
    const nextKanda = KANDAS[state.kandaIndex + 1];
    kandaClearTitle.textContent = `${kanda.name} Complete!`;
    kandaClearSummary.textContent = `${kanda.englishTitle} (${kanda.virtue}) finished! ${waveStory.summary}`;
    renderQuizInto(kandaQuizQuestion, kandaQuizOptions, kandaQuizFeedback);
    btnNextKanda.textContent = nextKanda
      ? `Continue to Kanda ${nextKanda.id}: ${nextKanda.name}`
      : 'Finish Story';
  } else if (state.phase === 'victory') {
    endTag.textContent = 'ALL 7 KANDAS COMPLETE!';
    endTitle.textContent = 'Dharma Shines Across Ayodhya!';
    endSummary.textContent = `You completed all 35 Ramayana story events with ${state.hearts} Lotus Hearts!`;
  } else if (state.phase === 'gameover') {
    endTag.textContent = 'LET US TRY AGAIN!';
    endTitle.textContent = 'The Sanctuary Needs More Helpers';
    endSummary.textContent = `Reached ${kanda.name} (Event ${waveStory.waveNumber}/${WAVES_PER_KANDA}). Call more heroes near bends and Blessing Pads!`;
  }
}

function renderChaptersModal(): void {
  chaptersGrid.replaceChildren();
  for (let i = 0; i < KANDAS.length; i++) {
    const k = KANDAS[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chapter-card${i === state.kandaIndex ? ' is-current' : ''}`;

    const num = document.createElement('span');
    num.className = 'chapter-num';
    num.textContent = `KANDA ${k.id} • ${k.virtue.toUpperCase()}`;

    const name = document.createElement('strong');
    name.textContent = `${k.name} (${k.englishTitle})`;

    const preview = document.createElement('p');
    preview.textContent = `5 Events: ${k.waves[0].title} → ${k.waves[4].title}`;

    btn.append(num, name, preview);
    btn.addEventListener('click', () => {
      selectKanda(state, i);
      chaptersModal.classList.add('hidden');
      setTransientHint(`Jumped to Kanda ${k.id}: ${k.name}!`);
      refreshUI(true);
    });
    chaptersGrid.appendChild(btn);
  }
}

function renderCodexModal(): void {
  codexGrid.replaceChildren();
  for (const entry of CODEX_ENTRIES) {
    const card = document.createElement('div');
    card.className = 'codex-card';

    const head = document.createElement('div');
    head.className = 'codex-head';

    const img = document.createElement('img');
    img.src = portraitSrc(entry.portrait);
    img.alt = entry.name;
    img.className = 'codex-portrait';

    const meta = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = entry.name;
    const role = document.createElement('span');
    role.className = 'codex-role';
    role.textContent = `${entry.role} • ${entry.virtue}`;
    meta.append(title, role);
    head.append(img, meta);

    const bio = document.createElement('p');
    bio.className = 'codex-bio';
    bio.textContent = entry.kidBio;

    card.append(head, bio);
    codexGrid.appendChild(card);
  }
}

function getDefaultHint(): string {
  const kanda = getCurrentKanda(state);
  const waveStory = getCurrentWaveStory(state);
  if (state.selectedHeroToBuild) {
    const def = HERO_DEFINITIONS[state.selectedHeroToBuild];
    return `Placing ${def.name} (${def.cost} Coins) — click a garden tile or right-click to cancel.`;
  }
  if (state.phase === 'build') {
    return `${kanda.name} Event ${waveStory.waveNumber}: ${waveStory.summary}`;
  }
  if (state.phase === 'wave') {
    return `Playing "${waveStory.title}" — you can still call or level up heroes!`;
  }
  return waveStory.summary;
}

function refreshUI(forceAll = false): void {
  if (forceAll) {
    lastInspectorSnapshot = '';
    lastStorySnapshot = '';
    lastPhaseModalSnapshot = '';
  }

  const kanda = getCurrentKanda(state);
  hudCoins.textContent = `${state.coins}`;
  hudHearts.textContent = `${state.hearts} / ${state.maxHearts}`;
  hudKanda.textContent = `${kanda.id} / ${TOTAL_KANDAS}`;
  hudWave.textContent = `${state.waveIndex + 1} / ${WAVES_PER_KANDA}`;

  btnSpeed.textContent = `Speed: ${state.speedMultiplier}x`;
  btnSpeed.setAttribute('aria-pressed', String(state.speedMultiplier === 2));

  btnReroll.disabled = !canRerollMap(state);
  btnStartWave.disabled = state.phase !== 'build';
  btnStartWave.textContent =
    state.phase === 'wave' ? 'Story Active...' : `Start Event ${state.waveIndex + 1}`;

  const hexSeed = (state.map.seed & 0xffff).toString(16).toUpperCase().padStart(4, '0');
  mapSeedLabel.textContent = `${kanda.name} • Map #${hexSeed} • ${state.map.blessingPads.length} Blessing Pads`;

  for (const type of HERO_ORDER) {
    const btn = heroCardButtons.get(type);
    if (!btn) continue;
    const def = HERO_DEFINITIONS[type];
    btn.classList.toggle('is-selected', state.selectedHeroToBuild === type);
    btn.classList.toggle('is-unaffordable', state.coins < def.cost);
  }

  const selectedHero =
    state.selectedHeroId !== null
      ? state.heroes.find((h) => h.id === state.selectedHeroId)
      : undefined;
  renderInspector(selectedHero);
  renderStoryStrip();
  renderPhaseModals();

  if (transientHint && performance.now() < transientHint.until) {
    statusHint.textContent = transientHint.text;
  } else {
    transientHint = null;
    statusHint.textContent = getDefaultHint();
  }
}

function getGridCoordFromEvent(event: MouseEvent): GridCoord | null {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  const col = Math.floor(x / CELL_SIZE);
  const row = Math.floor(y / CELL_SIZE);
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return { col, row };
}

canvas.addEventListener('mousemove', (event) => {
  state.hoverCell = getGridCoordFromEvent(event);
});

canvas.addEventListener('mouseleave', () => {
  state.hoverCell = null;
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (state.selectedHeroToBuild || state.selectedHeroId !== null) {
    state.selectedHeroToBuild = null;
    state.selectedHeroId = null;
    refreshUI(true);
  }
});

canvas.addEventListener('click', (event) => {
  const coord = getGridCoordFromEvent(event);
  if (!coord) return;

  if (state.selectedHeroToBuild) {
    const result = placeHero(state, state.selectedHeroToBuild, coord.col, coord.row);
    if (result.ok && result.hero) {
      const def = HERO_DEFINITIONS[result.hero.type];
      const padMsg = result.hero.blessing
        ? ` on ${BLESSING_PAD_META[result.hero.blessing].label}!`
        : '!';
      setTransientHint(`${def.name} joined${padMsg}`);
    } else if (result.reason) {
      setTransientHint(result.reason);
    }
    refreshUI(true);
    return;
  }

  const existing = getHeroAt(state, coord.col, coord.row);
  state.selectedHeroId = existing ? existing.id : null;
  refreshUI(true);
});

btnSpeed.addEventListener('click', () => {
  state.speedMultiplier = state.speedMultiplier === 1 ? 2 : 1;
  refreshUI();
});

btnReroll.addEventListener('click', () => {
  if (rerollMap(state)) {
    setTransientHint('Created a fresh winding garden path and Blessing Pads!');
    refreshUI(true);
  }
});

btnStartWave.addEventListener('click', () => {
  if (startWave(state)) {
    const waveStory = getCurrentWaveStory(state);
    setTransientHint(`Starting Event ${waveStory.waveNumber}: ${waveStory.title}!`);
    refreshUI(true);
  }
});

btnNextLine.addEventListener('click', () => {
  state.dialogueIndex += 1;
  refreshUI(true);
});

btnReadAloud.addEventListener('click', () => {
  const waveStory = getCurrentWaveStory(state);
  const line =
    waveStory.dialogues[state.dialogueIndex % Math.max(1, waveStory.dialogues.length)];
  const speech = line ? `${line.speaker} says: ${line.text}` : waveStory.summary;
  speakText(speech);
});

btnNextKanda.addEventListener('click', () => {
  if (advanceToNextKanda(state)) {
    const nextK = getCurrentKanda(state);
    setTransientHint(`Welcome to Kanda ${nextK.id}: ${nextK.name}!`);
    refreshUI(true);
  }
});

btnReplay.addEventListener('click', () => {
  state = createInitialState(0);
  transientHint = null;
  refreshUI(true);
});

btnChapters.addEventListener('click', () => {
  renderChaptersModal();
  chaptersModal.classList.remove('hidden');
});

btnCloseChapters.addEventListener('click', () => {
  chaptersModal.classList.add('hidden');
});

btnCodex.addEventListener('click', () => {
  renderCodexModal();
  codexModal.classList.remove('hidden');
});

btnCloseCodex.addEventListener('click', () => {
  codexModal.classList.add('hidden');
});

window.addEventListener('keydown', (event) => {
  if (event.key === '1') {
    state.selectedHeroId = null;
    state.selectedHeroToBuild = 'rama';
    refreshUI(true);
  } else if (event.key === '2') {
    state.selectedHeroId = null;
    state.selectedHeroToBuild = 'hanuman';
    refreshUI(true);
  } else if (event.key === '3') {
    state.selectedHeroId = null;
    state.selectedHeroToBuild = 'jatayu';
    refreshUI(true);
  } else if (event.key === '4') {
    state.selectedHeroId = null;
    state.selectedHeroToBuild = 'lakshmana';
    refreshUI(true);
  } else if (event.key === 'Escape') {
    state.selectedHeroToBuild = null;
    state.selectedHeroId = null;
    chaptersModal.classList.add('hidden');
    codexModal.classList.add('hidden');
    refreshUI(true);
  } else if (event.key === ' ') {
    if (state.phase === 'build' && chaptersModal.classList.contains('hidden') && codexModal.classList.contains('hidden')) {
      event.preventDefault();
      startWave(state);
      refreshUI(true);
    }
  }
});

buildHeroCards();
refreshUI(true);

let lastTime = performance.now();
let accumulator = 0;

function gameLoop(now: number): void {
  const frameDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += frameDt;

  while (accumulator >= FIXED_DT) {
    stepSimulation(state, FIXED_DT);
    accumulator -= FIXED_DT;
  }

  renderGame(ctx, state);
  refreshUI();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
