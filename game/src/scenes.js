// The four picture pairs. Each scene paints itself twice: once plain, once with a set of
// "alt" difference ids switched on. Every difference is a designed detail — a colour, a
// count, a missing bulb, a clock hand — never a smudge, so a careful eye can always find it.
// Panel coordinates are 596 x 560. `subtle` 0 = obvious, 1 = fair, 2 = sneaky.

import {
  skyGradient, starField, moon, sun, cloud, lantern, stringLights, cat, bird,
  tree, signBoard, roundRect, crate, balloon, seededRandom,
} from './drawing.js';

export const PANEL_W = 596;
export const PANEL_H = 560;

/* ---------------------------------- Night Market ---------------------------------- */

function paintMarket(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [[0, '#1b1445'], [0.45, '#35256e'], [0.72, '#6d3a6e'], [1, '#2a1a3e']]);
  starField(ctx, PANEL_W, 300, 1234, 90);
  moon(ctx, 512, 72, 34, alt.has('moon'));                       // full moon -> crescent
  cloud(ctx, 120, 66, 0.8, 'rgba(70,55,120,0.85)');
  cloud(ctx, 330, 44, 0.6, 'rgba(70,55,120,0.7)');

  // Rooftop silhouette with lit windows.
  ctx.fillStyle = '#241a4a';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.lineTo(0, 210); ctx.lineTo(70, 178); ctx.lineTo(150, 210);
  ctx.lineTo(215, 168); ctx.lineTo(300, 205); ctx.lineTo(380, 176); ctx.lineTo(465, 208);
  ctx.lineTo(530, 182); ctx.lineTo(596, 214); ctx.lineTo(596, 300); ctx.closePath(); ctx.fill();
  const rnd = seededRandom(55);
  for (let i = 0; i < 26; i++) {
    const x = 14 + rnd() * 565, y = 222 + rnd() * 62;
    ctx.fillStyle = rnd() > 0.35 ? 'rgba(255,205,110,0.95)' : 'rgba(90,80,140,0.8)';
    ctx.fillRect(x, y, 11, 15);
  }
  // One window that goes dark in the twin.
  ctx.fillStyle = alt.has('window') ? '#4a3f78' : '#ffd97a';
  ctx.fillRect(404, 238, 14, 18);
  ctx.strokeStyle = '#241a4a'; ctx.lineWidth = 2;
  ctx.strokeRect(404, 238, 14, 18);
  ctx.beginPath(); ctx.moveTo(411, 238); ctx.lineTo(411, 256); ctx.stroke();

  // String lights across the street; the twin loses one bulb.
  stringLights(ctx, -6, 150, 300, 128, 66, 9, ['#ff5c5c', '#ffd97a', '#7be0a3', '#6bc5ff'], alt.has('bulb') ? 4 : -1);
  stringLights(ctx, 300, 128, 602, 156, 60, 9, ['#ffd97a', '#ff8ac2', '#7be0a3', '#ffb52e'], -1);

  // Ground: cobbled street with a puddle catching the lantern light.
  skyGradient(ctx, PANEL_W, 0, []); // no-op keeps gradient helper warm for bundlers
  const ground = ctx.createLinearGradient(0, 430, 0, 560);
  ground.addColorStop(0, '#4a3260'); ground.addColorStop(1, '#2c1e44');
  ctx.fillStyle = ground; ctx.fillRect(0, 430, PANEL_W, 130);
  ctx.strokeStyle = 'rgba(200,170,255,0.16)'; ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(36 + i * 66 + (row % 2) * 30, 452 + row * 30, 30, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,190,110,0.28)';
  ctx.beginPath(); ctx.ellipse(298, 516, 88, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,170,0.35)';
  ctx.beginPath(); ctx.ellipse(280, 512, 42, 7, 0, 0, Math.PI * 2); ctx.fill();

  stall(ctx, 18, 300, alt.has('awning') ? '#2e8b8b' : '#c0392b', '麺');
  stall(ctx, 392, 300, '#7d3c98', '茶');

  signBoard(ctx, 298, 318, 128, 44, '#8a3324', alt.has('sign') ? 'CAKES' : 'TEA · 餅');

  // Hanging lanterns; one changes colour and glyph, one vanishes.
  lantern(ctx, 96, 262, 30, '#e74c3c', '福');
  lantern(ctx, 196, 240, 24, alt.has('lantern-color') ? '#2ecc71' : '#f39c12', alt.has('lantern-color') ? '禄' : '寿');
  if (!alt.has('lantern-gone')) lantern(ctx, 298, 228, 27, '#e67e22', '喜');
  lantern(ctx, 400, 240, 24, '#e74c3c', '福');
  lantern(ctx, 500, 262, 30, '#f39c12', '寿');

  // Crates of fruit, and the market cat keeping watch.
  crate(ctx, 120, 508, 1.15, '#a4713b', alt.has('fruit') ? '#9b59b6' : '#e74c3c');
  crate(ctx, 176, 508, 1.15, '#96622f', '#f39c12');
  crate(ctx, 452, 508, 1.15, '#a4713b', '#7be0a3');
  cat(ctx, 452, 452, 1.05, '#3a3f5c', alt.has('collar') ? '#2ecc71' : '#e74c3c', !alt.has('tail'));

  // Balloons tied to the right stall; the twin has one fewer.
  balloon(ctx, 540, 352, 21, '#ff5c8a');
  balloon(ctx, 568, 330, 18, '#6bc5ff');
  if (!alt.has('balloon')) balloon(ctx, 516, 322, 17, '#ffd97a');

  // Bunting flags over the sign; one flag changes colour.
  const flagColors = ['#ff5c5c', '#ffd97a', '#7be0a3', '#6bc5ff', '#ff8ac2', '#ffb52e', '#7be0a3'];
  ctx.strokeStyle = 'rgba(30,20,40,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, 356); ctx.quadraticCurveTo(298, 388, 400, 356); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const x = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 298 + t * t * 400;
    const y = (1 - t) * (1 - t) * 356 + 2 * (1 - t) * t * 388 + t * t * 356;
    ctx.fillStyle = alt.has('flag') && i === 3 ? '#ffffff' : flagColors[i];
    ctx.beginPath();
    ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 26);
    ctx.closePath(); ctx.fill();
  }
}

function stall(ctx, x, y, awning, glyph) {
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(x + 8, y + 60, 10, 96); ctx.fillRect(x + 168, y + 60, 10, 96);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x, y + 118, 186, 16);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x + 4, y + 134, 178, 62);
  ctx.strokeStyle = 'rgba(60,35,12,0.6)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + 4 + i * 36, y + 134); ctx.lineTo(x + 4 + i * 36, y + 196); ctx.stroke();
  }
  // Striped awning with a scalloped edge.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#f6ecd9' : awning;
    ctx.beginPath();
    ctx.moveTo(x - 6 + i * 25, y + 62);
    ctx.lineTo(x + 12 + i * 25, y + 6);
    ctx.lineTo(x + 37 + i * 25, y + 6);
    ctx.lineTo(x + 19 + i * 25, y + 62);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6 + i * 25, y + 62, 12.5, 0, Math.PI); ctx.fill();
  }
  // Goods on the counter: jars and bowls.
  const rnd = seededRandom(x);
  for (let i = 0; i < 6; i++) {
    const gx = x + 22 + i * 29, gy = y + 118;
    ctx.fillStyle = ['#e67e22', '#c0392b', '#f1c40f', '#27ae60', '#8e44ad', '#d35400'][i];
    roundRect(ctx, gx - 10, gy - 24 - rnd() * 8, 20, 24 + rnd() * 8, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(gx - 6, gy - 20, 4, 14);
  }
  lantern(ctx, x + 93, y + 88, 17, '#e74c3c', glyph);
}

/* ---------------------------------- Harbor Dawn ----------------------------------- */

function paintHarbor(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [[0, '#7fb2e0'], [0.4, '#f6c177'], [0.62, '#f29b7a'], [1, '#3d6e9e']]);
  sun(ctx, 298, 300, alt.has('sun') ? 30 : 44, '#ffe3a3');
  cloud(ctx, 110, 84, 1.0, 'rgba(255,240,230,0.92)');
  cloud(ctx, 452, 64, 0.8, 'rgba(255,240,230,0.85)');
  if (alt.has('cloud')) cloud(ctx, 300, 120, 0.7, 'rgba(255,244,235,0.9)');

  // Far headland.
  ctx.fillStyle = '#5b7fa6';
  ctx.beginPath();
  ctx.moveTo(0, 330); ctx.quadraticCurveTo(120, 262, 250, 322);
  ctx.lineTo(596, 330); ctx.lineTo(596, 356); ctx.lineTo(0, 356); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#47688e';
  ctx.beginPath();
  ctx.moveTo(380, 330); ctx.quadraticCurveTo(500, 278, 596, 318);
  ctx.lineTo(596, 356); ctx.lineTo(380, 356); ctx.closePath(); ctx.fill();

  // Sea with sun glitter.
  const sea = ctx.createLinearGradient(0, 340, 0, 560);
  sea.addColorStop(0, '#e8907a'); sea.addColorStop(0.25, '#5d8fb8'); sea.addColorStop(1, '#2e5a86');
  ctx.fillStyle = sea; ctx.fillRect(0, 340, PANEL_W, 220);
  const rnd = seededRandom(9);
  ctx.strokeStyle = 'rgba(255,225,170,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const y = 352 + rnd() * 190, spread = 26 + (y - 340) * 0.55;
    const x = 298 + (rnd() - 0.5) * 2 * spread, len = 12 + rnd() * 30;
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 580, y = 356 + rnd() * 195;
    ctx.beginPath(); ctx.arc(x, y, 12 + rnd() * 16, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  }

  lighthouse(ctx, 84, 356, alt);
  boat(ctx, 238, 428, 1.0, alt.has('sail') ? '#7be0a3' : '#f6ecd9', alt.has('flag'));
  if (!alt.has('boat-gone')) boat(ctx, 448, 462, 0.72, '#ffd9c2', false);
  boat(ctx, 540, 402, 0.5, '#ffffff', false);

  // Buoys bobbing in the foreground.
  buoy(ctx, 140, 512, alt.has('buoy') ? '#2ecc71' : '#e74c3c');
  buoy(ctx, 368, 528, '#f39c12');
  buoy(ctx, 520, 500, '#e74c3c');

  // Gulls; the twin has one extra.
  bird(ctx, 180, 130, 1.1, '#33506e');
  bird(ctx, 232, 104, 0.85, '#33506e');
  bird(ctx, 408, 148, 1.0, '#33506e', true);
  if (alt.has('gull')) bird(ctx, 462, 112, 0.8, '#33506e', true);

  // Quay in the near corner with barrels and a coiled rope.
  ctx.fillStyle = '#6b5138';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(0, 486); ctx.lineTo(210, 486); ctx.lineTo(258, 560); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,34,16,0.55)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(0, 500 + i * 15); ctx.lineTo(214 + i * 9, 500 + i * 15); ctx.stroke();
  }
  barrel(ctx, 52, 492, '#8a5a30');
  barrel(ctx, 96, 492, alt.has('barrel') ? '#5d8fb8' : '#7a4a26');
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  for (const r of [20, 14, 8]) { ctx.beginPath(); ctx.arc(168, 516, r, 0, Math.PI * 2); ctx.stroke(); }
  cat(ctx, 150, 472, 0.8, '#8a8fa8', '#33506e', true);
}

function lighthouse(ctx, x, y, alt) {
  ctx.fillStyle = '#5d6b7a';
  ctx.beginPath();
  ctx.moveTo(x - 56, y + 6); ctx.lineTo(x - 30, y - 26); ctx.lineTo(x + 34, y - 26);
  ctx.lineTo(x + 58, y + 6); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? (alt.has('lighthouse') ? '#2e8b8b' : '#c0392b') : '#f6ecd9';
    const wTop = 21 - i * 1.6, wBot = 23 - i * 1.6, yy = y - 26 - i * 34;
    ctx.beginPath();
    ctx.moveTo(x - wBot, yy); ctx.lineTo(x - wTop, yy - 34);
    ctx.lineTo(x + wTop, yy - 34); ctx.lineTo(x + wBot, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33506e';
  ctx.fillRect(x - 17, y - 208, 34, 14);
  ctx.fillStyle = alt.has('beam') ? '#8a97a8' : '#ffe9ad';
  ctx.fillRect(x - 12, y - 230, 24, 22);
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 2.4; ctx.strokeRect(x - 12, y - 230, 24, 22);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(x - 18, y - 230); ctx.lineTo(x, y - 256); ctx.lineTo(x + 18, y - 230); ctx.closePath(); ctx.fill();
  if (!alt.has('beam')) {
    const beam = ctx.createLinearGradient(x, y - 219, x + 240, y - 250);
    beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 226); ctx.lineTo(x + 248, y - 262); ctx.lineTo(x + 248, y - 188);
    ctx.lineTo(x + 12, y - 212); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33506e';
  roundRect(ctx, x - 7, y - 62, 14, 30, 6); ctx.fill();
}

function boat(ctx, x, y, s, sailColor, flagAlt) {
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y + 26 * s, 62 * s, 8 * s, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.moveTo(x - 58 * s, y); ctx.lineTo(x + 58 * s, y);
  ctx.lineTo(x + 40 * s, y + 24 * s); ctx.lineTo(x - 40 * s, y + 24 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 58 * s, y - 6 * s, 116 * s, 7 * s);
  ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 4.4 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 104 * s); ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(x + 5 * s, y - 100 * s); ctx.lineTo(x + 5 * s, y - 12 * s); ctx.lineTo(x + 50 * s, y - 12 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.beginPath();
  ctx.moveTo(x + 5 * s, y - 100 * s); ctx.lineTo(x + 5 * s, y - 12 * s); ctx.lineTo(x + 26 * s, y - 12 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2d8b8';
  ctx.beginPath();
  ctx.moveTo(x - 5 * s, y - 92 * s); ctx.lineTo(x - 5 * s, y - 12 * s); ctx.lineTo(x - 42 * s, y - 12 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = flagAlt ? '#2ecc71' : '#e74c3c';
  ctx.beginPath();
  ctx.moveTo(x, y - 104 * s); ctx.lineTo(x + 26 * s, y - 97 * s); ctx.lineTo(x, y - 90 * s);
  ctx.closePath(); ctx.fill();
}

function buoy(ctx, x, y, color) {
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y + 12, 30, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 12); ctx.lineTo(x - 8, y - 22); ctx.lineTo(x + 8, y - 22); ctx.lineTo(x + 17, y + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6ecd9'; ctx.fillRect(x - 13, y - 8, 26, 9);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x, y - 28, 6, 0, Math.PI * 2); ctx.fill();
}

function barrel(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y - 52, 21, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 21, y - 52, 42, 52);
  ctx.beginPath(); ctx.ellipse(x, y, 21, 7, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,10,0.8)'; ctx.lineWidth = 4;
  for (const yy of [y - 42, y - 12]) {
    ctx.beginPath(); ctx.moveTo(x - 21, yy); ctx.lineTo(x + 21, yy); ctx.stroke();
  }
}

/* --------------------------------- Alpine Village --------------------------------- */

function paintAlpine(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [[0, '#6fb7e8'], [0.55, '#bfe6f7'], [1, '#e8f7ee']]);
  sun(ctx, 84, 76, 34);
  cloud(ctx, 250, 70, 0.95);
  cloud(ctx, 486, 104, 0.75);
  bird(ctx, 372, 66, 0.9, '#33506e');
  bird(ctx, 416, 88, 0.7, '#33506e');

  // Peaks; the middle one loses its snow cap in the twin.
  peak(ctx, 96, 330, 190, 250, true);
  peak(ctx, 300, 336, 230, 300, !alt.has('snowcap'));
  peak(ctx, 508, 330, 180, 235, true);

  // Meadow.
  const meadow = ctx.createLinearGradient(0, 330, 0, 560);
  meadow.addColorStop(0, '#7cc46a'); meadow.addColorStop(1, '#4d9a52');
  ctx.fillStyle = meadow; ctx.fillRect(0, 330, PANEL_W, 230);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.ellipse(160, 392, 210, 34, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(470, 430, 200, 36, 0.05, 0, Math.PI * 2); ctx.fill();

  // Winding path to the church door.
  ctx.fillStyle = '#e6d3a8';
  ctx.beginPath();
  ctx.moveTo(282, 560); ctx.quadraticCurveTo(300, 480, 296, 424);
  ctx.lineTo(330, 424); ctx.quadraticCurveTo(336, 490, 356, 560);
  ctx.closePath(); ctx.fill();

  chalet(ctx, 108, 452, 1.0, alt.has('roof') ? '#2e8b8b' : '#a33b2e', alt.has('smoke'));
  chalet(ctx, 478, 466, 0.86, '#7a4a26', false);
  church(ctx, 312, 428, alt);

  // Pines; one is missing in the twin, one turns autumn gold.
  pine(ctx, 36, 470, 1.1, '#2e6e4e');
  if (!alt.has('pine-gone')) pine(ctx, 196, 486, 0.9, '#2e6e4e');
  pine(ctx, 408, 492, 1.0, alt.has('pine-color') ? '#d98e2b' : '#2e6e4e');
  pine(ctx, 556, 452, 1.2, '#27603f');
  pine(ctx, 238, 430, 0.62, '#35795a');

  // Fence along the meadow; the twin drops a rail post's pennant.
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, 520); ctx.lineTo(252, 506); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 536); ctx.lineTo(252, 522); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const x = 26 + i * 44, y = 518 - i * 2.6;
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(x - 3, y - 14, 7, 40);
  }
  if (!alt.has('pennant')) {
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.moveTo(114, 490); ctx.lineTo(140, 497); ctx.lineTo(114, 504); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(114, 488); ctx.lineTo(114, 514); ctx.stroke();
  }

  // Flower drifts; one drift changes colour.
  flowers(ctx, 90, 540, alt.has('flowers') ? '#b678e8' : '#ff8ac2', 26, 31);
  flowers(ctx, 470, 536, '#ffd97a', 24, 47);
  flowers(ctx, 520, 500, '#ffffff', 16, 63);

  // Sheep on the right pasture; the twin has one fewer.
  sheep(ctx, 428, 508, 1.0);
  sheep(ctx, 496, 532, 0.85);
  if (!alt.has('sheep')) sheep(ctx, 380, 532, 0.78);
}

function peak(ctx, x, baseY, w, h, snow) {
  ctx.fillStyle = '#7d93ad';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY); ctx.lineTo(x, baseY - h); ctx.lineTo(x + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(40,60,90,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, baseY - h); ctx.lineTo(x + w / 2, baseY); ctx.lineTo(x + w * 0.08, baseY);
  ctx.closePath(); ctx.fill();
  if (snow) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.17, baseY - h * 0.72);
    ctx.lineTo(x, baseY - h);
    ctx.lineTo(x + w * 0.17, baseY - h * 0.72);
    ctx.lineTo(x + w * 0.07, baseY - h * 0.79);
    ctx.lineTo(x, baseY - h * 0.7);
    ctx.lineTo(x - w * 0.08, baseY - h * 0.8);
    ctx.closePath(); ctx.fill();
  }
}

function chalet(ctx, x, y, s, roofColor, noSmoke) {
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(x - 62 * s, y - 72 * s, 124 * s, 72 * s);
  ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 2 * s;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 62 * s, y - i * 18 * s); ctx.lineTo(x + 62 * s, y - i * 18 * s); ctx.stroke();
  }
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 78 * s, y - 68 * s); ctx.lineTo(x, y - 122 * s); ctx.lineTo(x + 78 * s, y - 68 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(x - 78 * s, y - 68 * s); ctx.lineTo(x, y - 122 * s); ctx.lineTo(x + 78 * s, y - 68 * s);
  ctx.lineTo(x + 64 * s, y - 68 * s); ctx.lineTo(x, y - 112 * s); ctx.lineTo(x - 64 * s, y - 68 * s);
  ctx.closePath(); ctx.fill();
  // Chimney with curling smoke (unless the twin's fire is out).
  ctx.fillStyle = '#9a8a7a'; ctx.fillRect(x + 34 * s, y - 118 * s, 16 * s, 30 * s);
  if (!noSmoke) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy, r] of [[42, -128, 8], [50, -142, 11], [62, -158, 14]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const dx of [-38, 0, 38]) {
    ctx.fillStyle = '#ffe9ad';
    ctx.fillRect(x + (dx - 11) * s, y - 56 * s, 22 * s, 24 * s);
    ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2.6 * s;
    ctx.strokeRect(x + (dx - 11) * s, y - 56 * s, 22 * s, 24 * s);
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 56 * s); ctx.lineTo(x + dx * s, y - 32 * s);
    ctx.stroke();
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x + (dx - 13) * s, y - 31 * s, 26 * s, 6 * s);
  }
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, x - 12 * s, y - 30 * s, 24 * s, 30 * s, 8 * s); ctx.fill();
}

function church(ctx, x, y, alt) {
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(x - 46, y - 92, 92, 92);
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath();
  ctx.moveTo(x - 56, y - 88); ctx.lineTo(x, y - 132); ctx.lineTo(x + 56, y - 88);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fdf6e3';
  ctx.fillRect(x - 17, y - 196, 34, 78);
  ctx.fillStyle = '#33506e';
  ctx.beginPath();
  ctx.moveTo(x - 23, y - 192); ctx.lineTo(x, y - 248); ctx.lineTo(x + 23, y - 192);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 262); ctx.lineTo(x, y - 244); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 8, y - 256); ctx.lineTo(x + 8, y - 256); ctx.stroke();
  // Clock face; the twin tells a different time.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y - 164, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 2.6; ctx.stroke();
  const hourAngle = alt.has('clock') ? Math.PI * 0.9 : -Math.PI / 3;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 164);
  ctx.lineTo(x + Math.sin(hourAngle) * 8, y - 164 - Math.cos(hourAngle) * 8); ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x, y - 164); ctx.lineTo(x, y - 176); ctx.stroke();
  // Arched stained-glass window.
  ctx.fillStyle = alt.has('glass') ? '#7be0a3' : '#6bc5ff';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 34); ctx.lineTo(x - 12, y - 66);
  ctx.arc(x, y - 66, 12, Math.PI, 0);
  ctx.lineTo(x + 12, y - 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, x - 13, y - 32, 26, 32, 10); ctx.fill();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(x - 4 * s, y - 22 * s, 8 * s, 22 * s);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 13) * s, yy = y - 18 * s - i * 30 * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy); ctx.lineTo(x, yy - 44 * s); ctx.lineTo(x + w / 2, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y - 96 * s); ctx.lineTo(x, y - 112 * s); ctx.lineTo(x + 9 * s, y - 96 * s);
  ctx.closePath(); ctx.fill();
}

function flowers(ctx, x, y, color, count, seed) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + (rnd() - 0.5) * 150, fy = y + (rnd() - 0.5) * 30;
    ctx.strokeStyle = '#35795a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, fy + 7); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = color;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

function sheep(ctx, x, y, s) {
  ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[0, 0, 21], [-17, 3, 15], [17, 3, 15], [-8, -11, 15], [9, -11, 14]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4a4238';
  ctx.beginPath(); ctx.ellipse(x + 27 * s, y - 4 * s, 9 * s, 7 * s, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  for (const dx of [-13, 12]) {
    ctx.beginPath(); ctx.moveTo(x + dx * s, y + 14 * s); ctx.lineTo(x + dx * s, y + 27 * s); ctx.stroke();
  }
}

/* -------------------------------- Garden Tea House -------------------------------- */

function paintGarden(ctx, alt) {
  skyGradient(ctx, PANEL_W, PANEL_H, [[0, '#2c2a5e'], [0.5, '#7a4a7e'], [0.78, '#e8907a'], [1, '#3a2a52']]);
  starField(ctx, PANEL_W, 210, 777, 60);
  moon(ctx, 92, 78, 30, false);
  cloud(ctx, 430, 70, 0.8, 'rgba(90,60,110,0.8)');

  // Distant hills and bamboo grove.
  ctx.fillStyle = '#3f3568';
  ctx.beginPath();
  ctx.moveTo(0, 320); ctx.quadraticCurveTo(150, 246, 320, 306);
  ctx.quadraticCurveTo(470, 352, 596, 300); ctx.lineTo(596, 360); ctx.lineTo(0, 360);
  ctx.closePath(); ctx.fill();
  bamboo(ctx, 536, 420, alt.has('bamboo') ? 4 : 6);
  bamboo(ctx, 40, 430, 5);

  // Ground and pond.
  const ground = ctx.createLinearGradient(0, 350, 0, 560);
  ground.addColorStop(0, '#3e6e4e'); ground.addColorStop(1, '#274a36');
  ctx.fillStyle = ground; ctx.fillRect(0, 350, PANEL_W, 210);
  const pond = ctx.createRadialGradient(300, 492, 30, 300, 492, 240);
  pond.addColorStop(0, '#4a7fae'); pond.addColorStop(1, '#2c4a78');
  ctx.fillStyle = pond;
  ctx.beginPath(); ctx.ellipse(298, 496, 238, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.lineWidth = 2.2;
  for (const [x, y, r] of [[180, 486, 34], [420, 508, 42], [300, 522, 26]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Koi; one changes colour, one swims away.
  koi(ctx, 196, 498, 1.0, alt.has('koi-color') ? '#7be0a3' : '#f27d3a', 0.3);
  koi(ctx, 392, 484, 0.85, '#f6ecd9', -0.4);
  if (!alt.has('koi-gone')) koi(ctx, 300, 518, 0.75, '#e74c3c', 0.15);
  // Lily pads; one carries a lotus bloom.
  lily(ctx, 140, 520, alt.has('lotus'));
  lily(ctx, 462, 522, false);
  lily(ctx, 340, 472, false);

  teaHouse(ctx, 298, 392, alt);
  tree(ctx, 96, 452, 1.08, alt.has('blossom') ? '#f6ecd9' : '#f2a7c3', '#4a3226',
    alt.has('blossom') ? '#f2a7c3' : '#ffffff', 20);
  tree(ctx, 508, 448, 1.05, '#3e7d52', '#4a3226', alt.has('fruit') ? '#b678e8' : '#f27d3a', 14);

  // Arched bridge over the pond's left arm; its rail changes colour.
  ctx.strokeStyle = alt.has('bridge') ? '#2e8b8b' : '#c0392b';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(150, 512, 74, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(150, 524, 74, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.2 + i * 0.15);
    ctx.beginPath();
    ctx.moveTo(150 + Math.cos(a) * 74, 524 + Math.sin(a) * 74);
    ctx.lineTo(150 + Math.cos(a) * 74, 512 + Math.sin(a) * 74);
    ctx.stroke();
  }

  // Stone lanterns; one is unlit in the twin.
  stoneLantern(ctx, 196, 452, true);
  stoneLantern(ctx, 404, 452, !alt.has('stone-lantern'));

  // Tea table with cups; the twin is missing a cup.
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(448, 478, 92, 9);
  ctx.fillRect(458, 487, 8, 30); ctx.fillRect(522, 487, 8, 30);
  teapot(ctx, 478, 478);
  cup(ctx, 508, 478);
  if (!alt.has('cup')) cup(ctx, 528, 478);
  cat(ctx, 486, 540, 0.85, '#2e2a3e', '#ffd97a', true);

  // Fireflies drifting over the garden; the twin has fewer.
  const rnd = seededRandom(4242);
  const flies = alt.has('fireflies') ? 5 : 11;
  for (let i = 0; i < flies; i++) {
    const x = 40 + rnd() * 516, y = 300 + rnd() * 190;
    const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 11);
    glow.addColorStop(0, 'rgba(255,240,150,0.95)');
    glow.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7c4';
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function teaHouse(ctx, x, y, alt) {
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(x - 96, y - 8, 192, 12);
  ctx.fillStyle = '#5c3a21';
  for (const dx of [-84, -30, 30, 84]) ctx.fillRect(x + dx - 5, y - 96, 10, 92);
  ctx.fillStyle = alt.has('screens') ? '#bfe3f2' : '#f7e8c8';
  ctx.fillRect(x - 84, y - 94, 168, 86);
  ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 84 + i * 42, y - 94); ctx.lineTo(x - 84 + i * 42, y - 8); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 84, y - 51); ctx.lineTo(x + 84, y - 51); ctx.stroke();
  // Silhouette of a guest taking tea behind the screen.
  ctx.fillStyle = 'rgba(90,55,30,0.55)';
  ctx.beginPath(); ctx.arc(x - 42, y - 58, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - 42, y - 30, 17, 20, 0, Math.PI, 0); ctx.fill();
  if (!alt.has('guest')) {
    ctx.beginPath(); ctx.arc(x + 44, y - 58, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 44, y - 30, 17, 20, 0, Math.PI, 0); ctx.fill();
  }
  // Two-tier tiled roof with upturned eaves.
  roofTier(ctx, x, y - 94, 236, 44, '#3a4a6e');
  ctx.fillStyle = '#f7e8c8'; ctx.fillRect(x - 44, y - 150, 88, 26);
  ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 2.6; ctx.strokeRect(x - 44, y - 150, 88, 26);
  roofTier(ctx, x, y - 148, 150, 38, alt.has('roof') ? '#7d3c98' : '#3a4a6e');
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x, y - 196, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 189); ctx.lineTo(x, y - 178); ctx.stroke();
  lantern(ctx, x - 104, y - 66, 15, '#e74c3c', '茶');
  lantern(ctx, x + 104, y - 66, 15, '#f39c12', '月');
}

function roofTier(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h * 0.25);
  ctx.quadraticCurveTo(x - w / 2 + 16, y + 4, x - w / 2 + 34, y);
  ctx.lineTo(x + w / 2 - 34, y);
  ctx.quadraticCurveTo(x + w / 2 - 16, y + 4, x + w / 2, y - h * 0.25);
  ctx.quadraticCurveTo(x, y - h * 1.25, x - w / 2, y - h * 0.25);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * (w / 8), y - h * 0.72);
    ctx.quadraticCurveTo(x + i * (w / 7.4), y - h * 0.3, x + i * (w / 6.8), y - 2);
    ctx.stroke();
  }
}

function bamboo(ctx, x, y, stalks) {
  for (let i = 0; i < stalks; i++) {
    const bx = x + (i - stalks / 2) * 13, h = 150 + (i % 3) * 34;
    ctx.strokeStyle = i % 2 ? '#3e8e5a' : '#2e7d4f';
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + (i % 2 ? 8 : -6), y - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,60,35,0.7)'; ctx.lineWidth = 2.4;
    for (let j = 1; j < 5; j++) {
      const yy = y - (h / 5) * j;
      ctx.beginPath(); ctx.moveTo(bx - 4, yy); ctx.lineTo(bx + 4, yy); ctx.stroke();
    }
    ctx.fillStyle = '#4da86a';
    for (let j = 0; j < 4; j++) {
      const ly = y - h + 12 + j * 26, dir = j % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.ellipse(bx + dir * 16, ly, 17, 5, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function koi(ctx, x, y, s, color, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 26 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-24 * s, 0); ctx.lineTo(-40 * s, -11 * s); ctx.lineTo(-38 * s, 0); ctx.lineTo(-40 * s, 11 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(8 * s, -2 * s, 9 * s, 5 * s, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22304d';
  ctx.beginPath(); ctx.arc(19 * s, -3 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function lily(ctx, x, y, bloom) {
  ctx.fillStyle = '#3e8e5a';
  ctx.beginPath(); ctx.ellipse(x, y, 30, 11, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,70,40,0.6)'; ctx.lineWidth = 1.8;
  for (const a of [-0.7, 0, 0.7]) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a + Math.PI) * 26, y + Math.sin(a) * 8); ctx.stroke();
  }
  if (bloom) {
    ctx.fillStyle = '#ff8ac2';
    for (const [dx, dy, r] of [[0, -12, 10], [-11, -6, 8], [11, -6, 8]]) {
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r * 0.62, r, dx * 0.03, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x, y - 8, 4.4, 0, Math.PI * 2); ctx.fill();
  }
}

function stoneLantern(ctx, x, y, lit) {
  ctx.fillStyle = '#8a8fa0';
  ctx.fillRect(x - 6, y - 34, 12, 34);
  ctx.fillRect(x - 17, y - 40, 34, 8);
  ctx.fillStyle = lit ? '#ffe9ad' : '#5c6070';
  ctx.fillRect(x - 12, y - 62, 24, 22);
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 51, 2, x, y - 51, 42);
    glow.addColorStop(0, 'rgba(255,220,150,0.65)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 51, 42, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#767b8c';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 60); ctx.lineTo(x, y - 82); ctx.lineTo(x + 22, y - 60);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 86, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 19, y - 4, 38, 6);
}

function teapot(ctx, x, y) {
  ctx.fillStyle = '#33506e';
  ctx.beginPath(); ctx.ellipse(x, y - 12, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 16); ctx.lineTo(x + 27, y - 24); ctx.lineTo(x + 28, y - 18); ctx.lineTo(x + 16, y - 9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33506e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 18, y - 13, 8, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x, y - 25, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 28);
  ctx.quadraticCurveTo(x + 32, y - 38, x + 26, y - 48);
  ctx.stroke();
}

function cup(ctx, x, y) {
  ctx.fillStyle = '#f6ecd9';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 13); ctx.lineTo(x + 9, y - 13); ctx.lineTo(x + 6, y); ctx.lineTo(x - 6, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c97b3a';
  ctx.beginPath(); ctx.ellipse(x, y - 13, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
}

/* ----------------------------------- Catalogue ------------------------------------ */

export const SCENES = [
  {
    id: 'market', name: 'Night Market', paint: paintMarket,
    diffs: [
      { id: 'moon', x: 512, y: 72, r: 44, subtle: 0, label: 'the moon turns crescent' },
      { id: 'awning', x: 110, y: 336, r: 52, subtle: 0, label: 'the noodle stall awning changes colour' },
      { id: 'sign', x: 298, y: 318, r: 52, subtle: 0, label: 'the sign reads something else' },
      { id: 'lantern-gone', x: 298, y: 228, r: 40, subtle: 1, label: 'a lantern is missing' },
      { id: 'balloon', x: 516, y: 322, r: 36, subtle: 1, label: 'a balloon drifts away' },
      { id: 'lantern-color', x: 196, y: 240, r: 36, subtle: 1, label: 'a lantern changes colour and glyph' },
      { id: 'fruit', x: 120, y: 472, r: 40, subtle: 1, label: 'the crate fruit changes colour' },
      { id: 'collar', x: 478, y: 446, r: 34, subtle: 2, label: 'the cat wears a different collar' },
      { id: 'window', x: 411, y: 247, r: 30, subtle: 2, label: 'one window goes dark' },
      { id: 'bulb', x: 149, y: 196, r: 34, subtle: 2, label: 'one string-light bulb is out' },
      { id: 'flag', x: 298, y: 386, r: 34, subtle: 2, label: 'one bunting flag turns white' },
      { id: 'tail', x: 414, y: 424, r: 38, subtle: 2, label: "the cat's tail droops" },
    ],
  },
  {
    id: 'harbor', name: 'Harbor at Dawn', paint: paintHarbor,
    diffs: [
      { id: 'sun', x: 298, y: 300, r: 52, subtle: 0, label: 'the sun shrinks' },
      { id: 'lighthouse', x: 84, y: 214, r: 48, subtle: 0, label: 'the lighthouse stripes change colour' },
      { id: 'sail', x: 266, y: 372, r: 48, subtle: 0, label: 'the big sail changes colour' },
      { id: 'boat-gone', x: 448, y: 430, r: 48, subtle: 1, label: 'a boat has sailed away' },
      { id: 'cloud', x: 300, y: 120, r: 52, subtle: 1, label: 'an extra cloud drifts in' },
      { id: 'buoy', x: 140, y: 500, r: 38, subtle: 1, label: 'a buoy changes colour' },
      { id: 'beam', x: 180, y: 132, r: 52, subtle: 1, label: 'the lighthouse beam goes out' },
      { id: 'gull', x: 462, y: 112, r: 36, subtle: 2, label: 'an extra gull joins the flock' },
      { id: 'flag', x: 252, y: 330, r: 34, subtle: 2, label: "the boat's flag changes colour" },
      { id: 'barrel', x: 96, y: 466, r: 38, subtle: 2, label: 'a barrel is painted blue' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', paint: paintAlpine,
    diffs: [
      { id: 'snowcap', x: 300, y: 96, r: 52, subtle: 0, label: 'the great peak loses its snow' },
      { id: 'roof', x: 108, y: 356, r: 52, subtle: 0, label: 'the chalet roof changes colour' },
      { id: 'pine-color', x: 408, y: 420, r: 46, subtle: 1, label: 'a pine turns autumn gold' },
      { id: 'sheep', x: 380, y: 528, r: 40, subtle: 1, label: 'a sheep wanders off' },
      { id: 'smoke', x: 160, y: 318, r: 42, subtle: 1, label: 'the chimney smoke stops' },
      { id: 'flowers', x: 90, y: 540, r: 52, subtle: 1, label: 'the flower drift changes colour' },
      { id: 'pine-gone', x: 196, y: 430, r: 44, subtle: 2, label: 'a pine is missing' },
      { id: 'clock', x: 312, y: 264, r: 34, subtle: 2, label: 'the church clock tells another time' },
      { id: 'glass', x: 312, y: 376, r: 36, subtle: 2, label: 'the stained glass changes colour' },
      { id: 'pennant', x: 126, y: 496, r: 34, subtle: 2, label: 'the fence pennant is gone' },
    ],
  },
  {
    id: 'garden', name: 'Garden Tea House', paint: paintGarden,
    diffs: [
      { id: 'blossom', x: 96, y: 338, r: 56, subtle: 0, label: 'the cherry tree turns white' },
      { id: 'roof', x: 298, y: 226, r: 52, subtle: 0, label: 'the top roof changes colour' },
      { id: 'bridge', x: 150, y: 452, r: 48, subtle: 1, label: 'the bridge rail changes colour' },
      { id: 'koi-gone', x: 300, y: 518, r: 42, subtle: 1, label: 'a koi swims away' },
      { id: 'guest', x: 342, y: 348, r: 42, subtle: 1, label: 'a tea guest leaves' },
      { id: 'stone-lantern', x: 404, y: 402, r: 40, subtle: 1, label: 'a stone lantern goes dark' },
      { id: 'screens', x: 298, y: 344, r: 52, subtle: 2, label: 'the paper screens turn blue' },
      { id: 'koi-color', x: 196, y: 498, r: 40, subtle: 2, label: 'a koi changes colour' },
      { id: 'cup', x: 528, y: 472, r: 32, subtle: 2, label: 'a teacup is missing' },
      { id: 'bamboo', x: 536, y: 340, r: 48, subtle: 2, label: 'two bamboo stalks are cut' },
      { id: 'lotus', x: 140, y: 508, r: 38, subtle: 2, label: 'a lotus blooms on the lily pad' },
      { id: 'fireflies', x: 298, y: 390, r: 60, subtle: 2, label: 'most fireflies drift away' },
    ],
  },
];

// Five levels: more differences, sneakier ones, a tighter clock each time.
export const LEVELS = [
  { scene: 0, count: 5, seconds: 150 },
  { scene: 1, count: 6, seconds: 160 },
  { scene: 2, count: 7, seconds: 170 },
  { scene: 3, count: 9, seconds: 190 },
  { scene: 0, count: 12, seconds: 210 },
];

export function levelDiffs(levelIndex) {
  const level = LEVELS[levelIndex];
  const scene = SCENES[level.scene];
  return [...scene.diffs]
    .sort((a, b) => a.subtle - b.subtle)
    .slice(0, level.count);
}
