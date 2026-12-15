// Mouse and keyboard input. The mouse carries the magnifier lens and clicks mark a
// difference on either panel; arrow keys move a twin crosshair shown on both panels
// and Enter (or Space) marks it, so the whole game is playable without a mouse.

import { panelAt, BOARD_W, BOARD_H, LEFT_X, PANEL_Y } from './render.js';
import { PANEL_W, PANEL_H } from './scenes.js';

export function attachInput(canvas, state, handlers) {
  const toBoard = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * BOARD_W,
      y: ((event.clientY - rect.top) / rect.height) * BOARD_H,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toBoard(event);
    state.mouse.x = x;
    state.mouse.y = y;
    state.mouse.inside = true;
    state.cursor.visible = false;
  });
  canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });
  canvas.addEventListener('click', (event) => {
    const { x, y } = toBoard(event);
    const hit = panelAt(x, y);
    if (hit) handlers.onMark(hit.px, hit.py, x, y);
  });
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    const { x, y } = toBoard(touch);
    const hit = panelAt(x, y);
    if (hit) handlers.onMark(hit.px, hit.py, x, y);
    event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 42 : 15;
    if (key.startsWith('arrow')) {
      state.cursor.visible = true;
      state.mouse.inside = false;
      if (key === 'arrowleft') state.cursor.px -= step;
      if (key === 'arrowright') state.cursor.px += step;
      if (key === 'arrowup') state.cursor.py -= step;
      if (key === 'arrowdown') state.cursor.py += step;
      state.cursor.px = Math.max(8, Math.min(PANEL_W - 8, state.cursor.px));
      state.cursor.py = Math.max(8, Math.min(PANEL_H - 8, state.cursor.py));
      event.preventDefault();
    } else if (key === 'enter' || key === ' ') {
      if (state.phase === 'playing' && state.cursor.visible) {
        handlers.onMark(
          state.cursor.px, state.cursor.py,
          LEFT_X + state.cursor.px, PANEL_Y + state.cursor.py,
        );
        event.preventDefault();
      } else {
        handlers.onConfirm();
      }
    } else if (key === 'h') handlers.onHint();
    else if (key === 'p' || key === 'escape') handlers.onPause();
    else if (key === 'm') handlers.onMute();
  });
}
