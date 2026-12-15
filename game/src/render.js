// Board rendering: the two pre-painted panels in gilt frames, found markers on both,
// hint pulses, miss ripples, sparkle bursts, floating score text and the magnifier lens.

import { PANEL_W, PANEL_H } from './scenes.js';

export const BOARD_W = 1280;
export const BOARD_H = 600;
export const PANEL_Y = 26;
export const LEFT_X = 22;
export const RIGHT_X = BOARD_W - 22 - PANEL_W;
const FRAME = 7;

export function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 'left', px: x - LEFT_X, py: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 'right', px: x - RIGHT_X, py: y - PANEL_Y };
  return null;
}

export function prerenderPanels(scene, diffs) {
  const make = (alt) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W; c.height = PANEL_H;
    scene.paint(c.getContext('2d'), alt);
    return c;
  };
  return {
    left: make(new Set()),
    right: make(new Set(diffs.map((d) => d.id))),
  };
}

export function drawBoard(ctx, state, now) {
  ctx.clearRect(0, 0, BOARD_W, BOARD_H);
  const bg = ctx.createLinearGradient(0, 0, 0, BOARD_H);
  bg.addColorStop(0, '#241a4c'); bg.addColorStop(1, '#171233');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  ctx.save();
  if (state.shakeUntil > now) {
    const t = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 7 * t, Math.cos(now / 23) * 4 * t);
  }
  drawPanel(ctx, state.panels.left, LEFT_X, 'Original');
  drawPanel(ctx, state.panels.right, RIGHT_X, 'Twin');
  for (const diff of state.diffs) {
    if (!state.found.has(diff.id)) continue;
    drawMarker(ctx, LEFT_X + diff.x, PANEL_Y + diff.y, diff.r, state.foundAt.get(diff.id), now);
    drawMarker(ctx, RIGHT_X + diff.x, PANEL_Y + diff.y, diff.r, state.foundAt.get(diff.id), now);
  }
  if (state.hint && state.hint.until > now) {
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    for (const ox of [LEFT_X, RIGHT_X]) {
      ctx.strokeStyle = 'rgba(255,217,122,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -now / 40;
      ctx.beginPath();
      ctx.arc(ox + state.hint.diff.x, PANEL_Y + state.hint.diff.y, state.hint.diff.r * 1.25 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const ripple of state.ripples) {
    const age = (now - ripple.at) / 550;
    if (age > 1) continue;
    ctx.strokeStyle = `rgba(255,90,80,${1 - age})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 10 + age * 34, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    const s = 11;
    ctx.beginPath();
    ctx.moveTo(ripple.x - s, ripple.y - s); ctx.lineTo(ripple.x + s, ripple.y + s);
    ctx.moveTo(ripple.x + s, ripple.y - s); ctx.lineTo(ripple.x - s, ripple.y + s);
    ctx.stroke();
  }
  drawParticles(ctx, state, now);
  if (state.cursor.visible) drawCursor(ctx, state.cursor);
  if (state.mouse.inside && state.phase === 'playing') drawLens(ctx, state);
  drawFloaters(ctx, state, now);
  ctx.restore();
}

function drawPanel(ctx, image, x, label) {
  ctx.fillStyle = '#c9a24b';
  roundRectPath(ctx, x - FRAME, PANEL_Y - FRAME, PANEL_W + FRAME * 2, PANEL_H + FRAME * 2, 14);
  ctx.fill();
  ctx.fillStyle = '#8a5c14';
  roundRectPath(ctx, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 10);
  ctx.fill();
  ctx.save();
  roundRectPath(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 7);
  ctx.clip();
  ctx.drawImage(image, x, PANEL_Y);
  ctx.restore();
  // Corner label tab.
  ctx.fillStyle = 'rgba(23,18,51,0.82)';
  roundRectPath(ctx, x + 12, PANEL_Y + 10, 104, 30, 9);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.6;
  roundRectPath(ctx, x + 12, PANEL_Y + 10, 104, 30, 9);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 64, PANEL_Y + 26);
}

function drawMarker(ctx, x, y, r, foundAt, now) {
  const age = Math.min(1, (now - (foundAt || 0)) / 380);
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const radius = Math.max(24, r * 0.92) * pop;
  ctx.strokeStyle = 'rgba(46,204,113,0.28)';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#2ecc71';
  ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#eafff2';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, radius - 4, 0, Math.PI * 2); ctx.stroke();
  // Check badge at the ring's top right.
  const bx = x + radius * 0.72, by = y - radius * 0.72;
  ctx.fillStyle = '#2ecc71';
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5.5);
  ctx.stroke();
}

export function spawnBurst(state, x, y, now) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      at: now, life: 620 + Math.random() * 420,
      color: ['#ffd97a', '#2ecc71', '#ff8ac2', '#ffffff'][i % 4],
      r: 2.4 + Math.random() * 3.2,
    });
  }
}

function drawParticles(ctx, state, now) {
  state.particles = state.particles.filter((p) => now - p.at < p.life);
  for (const p of state.particles) {
    const t = (now - p.at) / 1000;
    const alpha = 1 - (now - p.at) / p.life;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 190 * t * t, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLens(ctx, state) {
  const { x, y } = state.mouse;
  const hit = panelAt(x, y);
  if (!hit) return;
  const R = 86, ZOOM = 2.1;
  const source = hit.side === 'left' ? state.panels.left : state.panels.right;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#171233';
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(x, y, R - 5, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(
    source,
    hit.px - R / ZOOM, hit.py - R / ZOOM, (R * 2) / ZOOM, (R * 2) / ZOOM,
    x - R, y - R, R * 2, R * 2,
  );
  // Found markers inside the lens, magnified with the picture.
  for (const diff of state.diffs) {
    if (!state.found.has(diff.id)) continue;
    const mx = x + (diff.x - hit.px) * ZOOM;
    const my = y + (diff.y - hit.py) * ZOOM;
    ctx.strokeStyle = '#2ecc71'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(mx, my, Math.max(24, diff.r * 0.92) * ZOOM, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, R - 9, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#8a5c14'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.68, y + R * 0.68);
  ctx.lineTo(x + R * 1.12, y + R * 1.12);
  ctx.stroke();
  // Centre reticle.
  ctx.strokeStyle = 'rgba(255,217,122,0.9)'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 13, y); ctx.lineTo(x - 4, y);
  ctx.moveTo(x + 4, y); ctx.lineTo(x + 13, y);
  ctx.moveTo(x, y - 13); ctx.lineTo(x, y - 4);
  ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 13);
  ctx.stroke();
}

function drawCursor(ctx, cursor) {
  for (const ox of [LEFT_X, RIGHT_X]) {
    const x = ox + cursor.px, y = PANEL_Y + cursor.py;
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 32, y); ctx.lineTo(x - 14, y);
    ctx.moveTo(x + 14, y); ctx.lineTo(x + 32, y);
    ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 32);
    ctx.stroke();
  }
}

function drawFloaters(ctx, state, now) {
  state.floaters = state.floaters.filter((f) => now - f.at < 1250);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of state.floaters) {
    const t = (now - f.at) / 1250;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = '800 27px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(23,18,51,0.85)';
    const y = f.y - t * 64;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
