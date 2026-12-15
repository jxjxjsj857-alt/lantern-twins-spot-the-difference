// Small canvas painters shared by every scene: skies, lights, critters and props.
// Each helper draws at (x, y) in panel coordinates (596 x 560) and takes plain options,
// so a scene can flip one detail — a colour, a count, a missing ear — for the twin panel.

export function skyGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function starField(ctx, w, h, seed, count, color = '#fff7d6') {
  const rnd = seededRandom(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (r > 2.1) { // a four-point sparkle on the brightest stars
      ctx.fillRect(x - r * 3, y - 0.7, r * 6, 1.4);
      ctx.fillRect(x - 0.7, y - r * 3, 1.4, r * 6);
    }
  }
  ctx.globalAlpha = 1;
}

export function moon(ctx, x, y, r, crescent = false) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,240,190,0.55)');
  glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf3c4';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(214,190,120,0.5)';
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.16], [0.25, 0.35, 0.12], [0.4, -0.35, 0.09]]) {
    ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2); ctx.fill();
  }
  if (crescent) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x + r * 0.55, y - r * 0.25, r * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function sun(ctx, x, y, r, color = '#ffd97a') {
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3);
  glow.addColorStop(0, 'rgba(255,205,110,0.65)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function cloud(ctx, x, y, s, color = 'rgba(255,255,255,0.9)') {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 7, 20], [-12, -10, 20], [14, -8, 17]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillRect(x - 44 * s, y, 88 * s, 14 * s);
}

export function lantern(ctx, x, y, r, color, glyph = '') {
  ctx.strokeStyle = 'rgba(40,25,10,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.9); ctx.lineTo(x, y - r * 0.95); ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.1);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.45)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) < 0.01 ? 1.5 : r * 0.82 * Math.sqrt(1 - f * f) * 0.98, r * 0.99, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c3a12';
  ctx.fillRect(x - r * 0.34, y - r * 1.12, r * 0.68, r * 0.2);
  ctx.fillRect(x - r * 0.34, y + r * 0.92, r * 0.68, r * 0.2);
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + r * 1.12); ctx.lineTo(x, y + r * 1.55); ctx.stroke();
  if (glyph) {
    ctx.fillStyle = 'rgba(255,244,200,0.95)';
    ctx.font = `bold ${Math.round(r * 0.95)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 1);
  }
}

export function stringLights(ctx, x1, y1, x2, y2, sag, bulbs, colors, missing = -1) {
  ctx.strokeStyle = 'rgba(30,20,40,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    if (i === missing) continue;
    const t = (i + 0.5) / bulbs;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const color = colors[i % colors.length];
    const glow = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 17);
    glow.addColorStop(0, 'rgba(255,220,150,0.75)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y + 7, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y + 7, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(x - 1.6, y + 5.2, 1.7, 0, Math.PI * 2); ctx.fill();
  }
}

export function cat(ctx, x, y, s, fur = '#3a3f5c', collar = '#e74c3c', tailUp = true) {
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(x + 24 * s, y - 14 * s, 14 * s, 0, Math.PI * 2); ctx.fill(); // head
  for (const dx of [14, 32]) { // ears
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y - 24 * s);
    ctx.lineTo(x + (dx + 4) * s, y - 38 * s);
    ctx.lineTo(x + (dx + 10) * s, y - 25 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 2 * s);
  if (tailUp) ctx.quadraticCurveTo(x - 44 * s, y - 26 * s, x - 36 * s, y - 44 * s);
  else ctx.quadraticCurveTo(x - 46 * s, y + 8 * s, x - 30 * s, y + 14 * s);
  ctx.stroke();
  ctx.fillStyle = collar;
  ctx.fillRect(x + 12 * s, y - 6 * s, 22 * s, 5 * s);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(x + 26 * s, y + 2 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); // bell
  ctx.fillStyle = '#ffe9ad';
  for (const dx of [19, 30]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 16 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill(); }
}

export function bird(ctx, x, y, s, color = '#22304d', flip = false) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  const d = flip ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s * d, y);
  ctx.quadraticCurveTo(x - 5 * s * d, y - 9 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s * d, y - 9 * s, x + 14 * s * d, y);
  ctx.stroke();
}

export function tree(ctx, x, y, s, leaf = '#2e7d4f', trunk = '#5c3a21', fruit = null, fruitCount = 0) {
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y); ctx.lineTo(x - 3 * s, y - 52 * s);
  ctx.lineTo(x + 3 * s, y - 52 * s); ctx.lineTo(x + 7 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = trunk; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 44 * s); ctx.lineTo(x - 24 * s, y - 68 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 48 * s); ctx.lineTo(x + 25 * s, y - 72 * s); ctx.stroke();
  ctx.fillStyle = leaf;
  for (const [dx, dy, r] of [[0, -92, 40], [-34, -70, 29], [34, -72, 30], [-14, -112, 27], [18, -110, 25]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.arc(x - 14 * s, y - 104 * s, 22 * s, 0, Math.PI * 2); ctx.fill();
  if (fruit) {
    const rnd = seededRandom(77);
    ctx.fillStyle = fruit;
    for (let i = 0; i < fruitCount; i++) {
      const a = rnd() * Math.PI * 2, rr = (14 + rnd() * 30) * s;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * rr, y - 88 * s + Math.sin(a) * rr * 0.8, 4.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function signBoard(ctx, x, y, w, h, bg, text, fg = '#fff3d6') {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, x - w / 2 + 3, y - h / 2 + 4, w, h, 8); ctx.fill();
  ctx.fillStyle = bg;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,190,0.8)'; ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 6); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `bold ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function crate(ctx, x, y, s, color = '#a4713b', contents = null) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 24 * s, y - 30 * s, 48 * s, 30 * s);
  ctx.strokeStyle = 'rgba(70,42,14,0.75)'; ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x - 24 * s, y - 30 * s, 48 * s, 30 * s);
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 15 * s); ctx.lineTo(x + 24 * s, y - 15 * s);
  ctx.moveTo(x - 24 * s, y - 30 * s); ctx.lineTo(x + 24 * s, y);
  ctx.moveTo(x + 24 * s, y - 30 * s); ctx.lineTo(x - 24 * s, y);
  ctx.stroke();
  if (contents) {
    ctx.fillStyle = contents;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y - 33 * s, 8.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (const dx of [-17, -3, 11]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y - 36 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function balloon(ctx, x, y, r, color) {
  ctx.strokeStyle = 'rgba(60,50,80,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.15);
  ctx.quadraticCurveTo(x + 7, y + r * 1.9, x - 3, y + r * 2.7);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.84, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 4, y + r * 0.98); ctx.lineTo(x + 4, y + r * 0.98); ctx.lineTo(x, y + r * 1.18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.36, r * 0.2, r * 0.34, -0.5, 0, Math.PI * 2); ctx.fill();
}
