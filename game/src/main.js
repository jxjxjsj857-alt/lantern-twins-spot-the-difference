// Lantern Twins — boot, HUD sync, overlay flow and the animation loop.
// Five picture pairs, each with more and sneakier differences than the last:
// click what changed, keep your streak alive, and beat the lantern clock.

import { LEVELS } from './scenes.js';
import { drawBoard, LEFT_X, RIGHT_X, PANEL_Y } from './render.js';
import {
  createGame, startRun, startLevel, markAt, useHint, tickClock, remaining, starsFor,
} from './game.js';
import { attachInput } from './input.js';
import { toggleMute } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const state = createGame();
let shotFreeze = false;

startLevel(state, 0);
state.phase = 'title';
showOverlay(
  '🏮 Lantern Twins',
  'Two pictures, almost twins. Somewhere between them, details have quietly changed —\n' +
  'a lantern recoloured, a sheep wandered off, a clock telling another time.\n\n' +
  'Find every difference before the clock runs out. Wrong clicks cost 5 seconds.\n' +
  'Five scenes await: the night market, the harbor, the alpine village,\n' +
  'the tea garden — and the market again, at its sneakiest.',
  'Start hunting',
  'Mouse magnifier · arrow keys + Enter · H hint · P pause',
);

function showOverlay(title, text, button, small = '', stars = '') {
  el('overlayTitle').textContent = title;
  el('overlayText').textContent = text;
  el('overlayBtn').textContent = button;
  el('overlaySmall').textContent = small;
  el('overlayStars').textContent = stars;
  el('overlay').classList.remove('hidden');
}

function hideOverlay() {
  el('overlay').classList.add('hidden');
}

function onConfirm() {
  if (state.phase === 'title' || state.phase === 'gameover' || state.phase === 'victory') {
    startRun(state);
    hideOverlay();
  } else if (state.phase === 'levelclear') {
    startLevel(state, state.levelIndex + 1);
    hideOverlay();
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    hideOverlay();
  }
  syncHud();
}

function onMark(px, py, boardX, boardY) {
  const before = state.phase;
  markAt(state, px, py, boardX, boardY, performance.now());
  if (state.phase !== before) announcePhase();
  syncHud();
}

function announcePhase() {
  if (state.phase === 'levelclear') {
    const next = LEVELS[state.levelIndex + 1];
    showOverlay(
      `${state.scene.name} — cleared!`,
      `Every difference found, with ${Math.ceil(state.secondsLeft)} seconds to spare ` +
      `(+${state.lastTimeBonus} time bonus).\nScore so far: ${state.score} · best streak ×${state.bestStreak}`,
      `Next: level ${state.levelIndex + 2}`,
      `${next.count} differences hide in the next picture.`,
      '★'.repeat(starsFor(state)) + '☆'.repeat(3 - starsFor(state)),
    );
  } else if (state.phase === 'victory') {
    showOverlay(
      '🏆 Master of Twins!',
      `All five scenes cleared. Final score: ${state.score}\n` +
      `Best streak ×${state.bestStreak} · ${state.mistakes} wrong clicks along the way.`,
      'Play again',
      'The lanterns bow to your eyes.',
      '★★★',
    );
  } else if (state.phase === 'gameover') {
    showOverlay(
      'The lanterns dim…',
      `Time ran out in ${state.scene.name} with ${remaining(state)} ` +
      `difference${remaining(state) === 1 ? '' : 's'} still hiding.\nScore: ${state.score}`,
      'Try again',
      'Hint: the magnifier follows your mouse; H pulses a hiding place.',
    );
  }
}

function onPause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    showOverlay('Paused', 'The twins wait patiently.', 'Resume', 'P or Esc also resumes.');
  } else if (state.phase === 'paused') {
    onConfirm();
  }
}

attachInput(canvas, state, {
  onMark,
  onConfirm,
  onHint: () => { useHint(state, performance.now()); syncHud(); },
  onPause,
  onMute: () => { el('muteBtn').textContent = toggleMute() ? '🔇' : '🔊'; },
});
el('overlayBtn').addEventListener('click', onConfirm);
el('hintBtn').addEventListener('click', () => { useHint(state, performance.now()); syncHud(); });
el('pauseBtn').addEventListener('click', onPause);
el('muteBtn').addEventListener('click', () => {
  el('muteBtn').textContent = toggleMute() ? '🔇' : '🔊';
});

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  el('levelName').textContent = `Level ${state.levelIndex + 1} · ${state.scene.name}`;
  el('counter').textContent = `Found ${state.found.size} of ${state.diffs.length}`;
  const left = remaining(state);
  el('remain').textContent = left === 0
    ? 'All differences found!'
    : `${left} difference${left === 1 ? '' : 's'} remain`;
  el('pips').innerHTML = state.diffs
    .map((d) => `<span class="pip${state.found.has(d.id) ? ' found' : ''}"></span>`)
    .join('');
  el('score').textContent = `Score ${state.score}`;
  el('streak').textContent = state.streak > 1 ? `Streak ×${state.streak} 🔥` : `Streak ×${state.streak}`;
  el('hintCount').textContent = state.hintsLeft;
  el('hintBtn').disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
  syncTimer();
}

function syncTimer() {
  el('timerText').textContent = formatClock(state.secondsLeft);
  const frac = Math.max(0, state.secondsLeft / state.secondsTotal);
  el('timerFill').style.width = `${frac * 100}%`;
  const low = state.secondsLeft <= 20 && state.phase === 'playing';
  el('timerText').classList.toggle('low', low);
  el('timerFill').classList.toggle('low', low);
}

// Deterministic poses for the entry screenshots: real gameplay states, clock frozen.
function setupShot(name) {
  const poses = {
    cover: { level: 0, found: 2, seconds: 107, score: 385, streak: 2, mouse: [LEFT_X + 522, PANEL_Y + 368] },
    harbor: { level: 1, found: 3, seconds: 96, score: 1240, streak: 3, mouse: [RIGHT_X + 240, PANEL_Y + 380] },
    alpine: { level: 2, found: 4, seconds: 88, score: 2130, streak: 4, hint: true, mouse: [LEFT_X + 448, PANEL_Y + 492] },
    garden: { level: 3, found: 5, seconds: 121, score: 3260, streak: 5, mouse: [RIGHT_X + 492, PANEL_Y + 462] },
  };
  const pose = poses[name];
  if (!pose) return;
  shotFreeze = true;
  startLevel(state, pose.level);
  const now = performance.now();
  for (const diff of state.diffs.slice(0, pose.found)) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now - 900);
  }
  state.secondsLeft = pose.seconds;
  state.score = pose.score;
  state.streak = pose.streak;
  state.bestStreak = pose.streak;
  state.mouse = { x: pose.mouse[0], y: pose.mouse[1], inside: true };
  if (pose.hint) {
    const target = state.diffs[pose.found];
    state.hint = { diff: target, until: now + 60000 };
    state.hintsLeft = 2;
  }
  hideOverlay();
  syncHud();
}

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) setupShot(shotName);
syncHud();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shotFreeze) {
    const before = state.phase;
    tickClock(state, dt);
    if (state.phase !== before) announcePhase();
    if (state.phase === 'playing') syncTimer();
  }
  drawBoard(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
