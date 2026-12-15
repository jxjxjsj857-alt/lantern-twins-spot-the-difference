// Game state and rules: levels, the clock, scoring, streaks, hints and mistakes.
// Rendering and input live elsewhere; this module only decides what a click means.

import { SCENES, LEVELS, levelDiffs } from './scenes.js';
import { prerenderPanels, spawnBurst, LEFT_X, RIGHT_X, PANEL_Y } from './render.js';
import * as sfx from './audio.js';

export function createGame() {
  return {
    phase: 'title', // title | playing | paused | levelclear | gameover | victory
    levelIndex: 0,
    scene: SCENES[0],
    diffs: [],
    panels: null,
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: 3,
    hint: null,
    secondsLeft: 0,
    secondsTotal: 1,
    lastTickSecond: -1,
    mouse: { x: 0, y: 0, inside: false },
    cursor: { px: 298, py: 280, visible: false },
    particles: [],
    ripples: [],
    floaters: [],
    shakeUntil: 0,
    levelStartedAt: 0,
  };
}

export function startRun(state) {
  state.score = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  startLevel(state, 0);
}

export function startLevel(state, levelIndex) {
  const level = LEVELS[levelIndex];
  state.levelIndex = levelIndex;
  state.scene = SCENES[level.scene];
  state.diffs = levelDiffs(levelIndex);
  state.panels = prerenderPanels(state.scene, state.diffs);
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.hintsLeft = 3;
  state.hint = null;
  state.secondsLeft = level.seconds;
  state.secondsTotal = level.seconds;
  state.lastTickSecond = -1;
  state.particles = [];
  state.ripples = [];
  state.floaters = [];
  state.phase = 'playing';
  state.levelStartedAt = performance.now();
}

export function remaining(state) {
  return state.diffs.length - state.found.size;
}

// A click (or keyboard mark) at panel coordinates. Returns 'found' | 'miss' | 'again'.
export function markAt(state, px, py, boardX, boardY, now) {
  if (state.phase !== 'playing') return 'again';
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of state.diffs) {
    const dist = Math.hypot(px - diff.x, py - diff.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
  }
  if (nearest && nearestDist <= Math.max(30, nearest.r)) {
    if (state.found.has(nearest.id)) return 'again';
    state.found.add(nearest.id);
    state.foundAt.set(nearest.id, now);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25 + Math.round(state.secondsLeft / 6);
    state.score += gained;
    if (state.hint && state.hint.diff.id === nearest.id) state.hint = null;
    spawnBurst(state, LEFT_X + nearest.x, PANEL_Y + nearest.y, now);
    spawnBurst(state, RIGHT_X + nearest.x, PANEL_Y + nearest.y, now);
    state.floaters.push({ x: boardX, y: boardY - 18, text: `+${gained}`, color: '#a8e6a1', at: now });
    sfx.playFound(state.streak);
    if (remaining(state) === 0) finishLevel(state);
    return 'found';
  }
  state.streak = 0;
  state.mistakes += 1;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.shakeUntil = now + 320;
  state.ripples.push({ x: boardX, y: boardY, at: now });
  state.floaters.push({ x: boardX, y: boardY - 18, text: '−5s', color: '#ff9a8a', at: now });
  sfx.playMiss();
  if (state.secondsLeft <= 0) gameOver(state);
  return 'miss';
}

export function useHint(state, now) {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return false;
  const unfound = state.diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return false;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hint = { diff, until: now + 2600 };
  sfx.playHint();
  return true;
}

export function tickClock(state, dtSeconds) {
  if (state.phase !== 'playing') return;
  state.secondsLeft -= dtSeconds;
  const whole = Math.ceil(state.secondsLeft);
  if (whole !== state.lastTickSecond) {
    state.lastTickSecond = whole;
    if (whole <= 10 && whole > 0) sfx.playTick();
  }
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    gameOver(state);
  }
}

function finishLevel(state) {
  const timeBonus = Math.round(state.secondsLeft) * 4;
  state.score += timeBonus;
  state.lastTimeBonus = timeBonus;
  state.phase = state.levelIndex >= LEVELS.length - 1 ? 'victory' : 'levelclear';
  sfx.playLevelClear();
}

function gameOver(state) {
  if (state.phase !== 'playing') return;
  state.phase = 'gameover';
  sfx.playGameOver();
}

export function starsFor(state) {
  if (state.mistakes === 0) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}
