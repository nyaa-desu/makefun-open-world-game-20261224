// World rendering: landmark buildings, characters, vehicles, wildlife, route and weather.
import { HOUSE_OFFSETS, HOUSE_COLORS, ROOF_COLORS } from './world-data.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
export function labelPill(ctx, x, y, text, fill = 'rgba(27,32,48,0.82)', font = 'bold 17px system-ui, sans-serif') {
  ctx.font = font;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill; roundRectPath(ctx, x - w / 2, y - 15, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  return w;
}

function house(ctx, x, y, i, dusk) {
  const w = 74, h = 56;
  ctx.fillStyle = 'rgba(40,50,30,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + h / 2 + 6, w * 0.62, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = HOUSE_COLORS[i % HOUSE_COLORS.length];
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = ROOF_COLORS[i % ROOF_COLORS.length];
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 10, y - h / 2 + 4); ctx.lineTo(x, y - h / 2 - 40); ctx.lineTo(x + w / 2 + 10, y - h / 2 + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dusk > 0.25 ? '#ffd166' : '#7fb3c8';
  ctx.fillRect(x - 26, y - 12, 16, 18); ctx.fillRect(x + 12, y - 12, 16, 18);
  ctx.strokeStyle = 'rgba(90,60,40,0.7)'; ctx.lineWidth = 2;
  ctx.strokeRect(x - 26, y - 12, 16, 18); ctx.strokeRect(x + 12, y - 12, 16, 18);
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 8, y + 2, 16, 26);
  if (dusk > 0.25) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 62);
    g.addColorStop(0, 'rgba(255,190,90,0.4)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, Math.PI * 2); ctx.fill();
  }
}

function towerBody(ctx, x, y, w, h, stone, roof) {
  ctx.fillStyle = 'rgba(40,50,30,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 8, w * 0.8, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = stone; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x + w / 6, y - h, w / 3, h);
  for (let i = 0; i < 4; i++) ctx.fillRect(x - w / 2 + i * (w / 3.4), y - h - 16, w / 5, 18);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 12, y - h - 12); ctx.lineTo(x, y - h - 78); ctx.lineTo(x + w / 2 + 12, y - h - 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - h - 78); ctx.lineTo(x, y - h - 112); ctx.stroke();
  ctx.fillStyle = '#e86a3c';
  ctx.beginPath(); ctx.moveTo(x, y - h - 112); ctx.lineTo(x + 34, y - h - 102); ctx.lineTo(x, y - h - 92); ctx.closePath(); ctx.fill();
}

export function drawLandmark(ctx, lm, cam, dusk, t) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -420 || y < -420 || x > 1720 || y > 1180) return;
  if (lm.kind === 'town' || lm.kind === 'bazaar') {
    const n = lm.kind === 'town' ? 12 : 8;
    for (let i = 0; i < n; i++) house(ctx, x + HOUSE_OFFSETS[i][0], y + HOUSE_OFFSETS[i][1], i + (lm.kind === 'bazaar' ? 3 : 0), dusk);
    // Market stalls with striped awnings in the square.
    for (let i = 0; i < 4; i++) {
      const sx = x - 120 + i * 82, sy = y + 168;
      ctx.fillStyle = '#8a5a34'; ctx.fillRect(sx - 32, sy, 64, 34);
      for (let s = 0; s < 4; s++) { ctx.fillStyle = s % 2 ? '#f6ead2' : (i % 2 ? '#c94f6d' : '#e08a3c'); ctx.fillRect(sx - 38 + s * 19, sy - 26, 19, 26); }
      ctx.fillStyle = ['#e86a7a', '#f2c14e', '#7fb069', '#b388eb'][i];
      for (let f = 0; f < 5; f++) { ctx.beginPath(); ctx.arc(sx - 22 + f * 11, sy + 12, 6, 0, Math.PI * 2); ctx.fill(); }
    }
    // Lantern poles.
    for (let i = 0; i < 6; i++) {
      const lx = x - 200 + i * 82, ly = y + 96 + (i % 2) * 130;
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - 62); ctx.stroke();
      ctx.fillStyle = dusk > 0.2 ? '#ffd166' : '#f2c14e';
      ctx.beginPath(); ctx.arc(lx, ly - 70, 11, 0, Math.PI * 2); ctx.fill();
      if (dusk > 0.2) { const g = ctx.createRadialGradient(lx, ly - 70, 2, lx, ly - 70, 58); g.addColorStop(0, 'rgba(255,200,100,0.55)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly - 70, 58, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (lm.kind === 'castle') {
    towerBody(ctx, x - 105, y + 40, 86, 190, '#b8b2a4', '#7a4a6b');
    towerBody(ctx, x + 105, y + 40, 86, 190, '#b8b2a4', '#7a4a6b');
    ctx.fillStyle = '#a8a294'; ctx.fillRect(x - 105, y - 92, 210, 132);
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 105 + i * 31, y - 112, 18, 22);
    ctx.fillStyle = '#5a4632';
    ctx.beginPath(); ctx.arc(x, y + 40, 34, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 34, y + 6, 68, 34);
    ctx.fillStyle = dusk > 0.25 ? '#ffd166' : '#7fb3c8';
    [[-70, -60], [55, -60], [-18, -30]].forEach(([wx, wy]) => ctx.fillRect(x + wx, y + wy, 15, 22));
  } else if (lm.kind === 'tower' || lm.kind === 'observatory') {
    towerBody(ctx, x, y + 46, 92, 235, lm.kind === 'tower' ? '#e6d3ac' : '#c9c2d8', lm.kind === 'tower' ? '#e08a3c' : '#4a4a7a');
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 268, 13, 0, Math.PI * 2); ctx.fill();
    if (lm.kind === 'observatory') { ctx.strokeStyle = '#3a3a5a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 20, y - 190); ctx.lineTo(x + 86, y - 252); ctx.stroke(); }
  } else if (lm.kind === 'lighthouse') {
    ctx.fillStyle = 'rgba(40,50,30,0.25)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 52, 70, 14, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#d1495b' : '#f6ead2'; const w = 76 - i * 8; ctx.fillRect(x - w / 2, y + 44 - (i + 1) * 52, w, 52); }
    ctx.fillStyle = '#3a3a4a'; ctx.fillRect(x - 26, y - 244, 52, 34);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 227, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d1495b'; ctx.beginPath(); ctx.moveTo(x - 34, y - 244); ctx.lineTo(x, y - 288); ctx.lineTo(x + 34, y - 244); ctx.closePath(); ctx.fill();
    const beam = ctx.createLinearGradient(x, y - 227, x + 430, y - 300);
    beam.addColorStop(0, `rgba(255,220,130,${0.1 + dusk * 0.4})`); beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(x, y - 227); ctx.lineTo(x + 440, y - 330 + Math.sin(t * 0.5) * 40); ctx.lineTo(x + 440, y - 160 + Math.sin(t * 0.5) * 40); ctx.closePath(); ctx.fill();
  } else if (lm.kind === 'mill') {
    house(ctx, x, y + 30, 2, dusk);
    ctx.save(); ctx.translate(x, y - 58); ctx.rotate(t * 0.55);
    ctx.fillStyle = '#f6ead2';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-7, -96, 14, 92); ctx.fillRect(-7, -96, 30, 40); }
    ctx.restore();
    ctx.fillStyle = '#7a4a2b'; ctx.beginPath(); ctx.arc(x, y - 58, 11, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === 'dock') {
    ctx.fillStyle = '#8a5a34';
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 150 + i * 8, y + 40 + i * 26, 190, 20);
    for (let i = 0; i < 4; i++) house(ctx, x + HOUSE_OFFSETS[i][0] * 0.8, y - 70 + HOUSE_OFFSETS[i][1] * 0.5, i + 1, dusk);
    ctx.fillStyle = '#b06a35';
    [[-120, 10], [-70, 24], [90, 6]].forEach(([bx, by]) => { ctx.fillRect(x + bx, y + by, 36, 36); ctx.strokeStyle = '#7a4a2b'; ctx.strokeRect(x + bx, y + by, 36, 36); });
  } else if (lm.kind === 'mine') {
    ctx.fillStyle = '#8a6a52';
    ctx.beginPath(); ctx.moveTo(x - 150, y + 60); ctx.lineTo(x - 60, y - 110); ctx.lineTo(x + 70, y - 130); ctx.lineTo(x + 160, y + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath(); ctx.arc(x, y + 58, 52, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 52, y + 6, 104, 52);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 12; ctx.strokeRect(x - 58, y - 6, 116, 66);
    ctx.fillStyle = '#e86a3c';
    [[-110, 30], [95, 42], [130, 10]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(x + cx, y + cy, 10, 0, Math.PI * 2); ctx.fill(); });
  } else if (lm.kind === 'gate') {
    ctx.fillStyle = '#aebfcc';
    ctx.fillRect(x - 130, y - 150, 52, 200); ctx.fillRect(x + 78, y - 150, 52, 200);
    ctx.fillRect(x - 130, y - 178, 260, 36);
    ctx.fillStyle = '#eef4f7';
    ctx.beginPath(); ctx.moveTo(x - 140, y - 178); ctx.lineTo(x, y - 238); ctx.lineTo(x + 140, y - 178); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 118, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a2b'; ctx.lineWidth = 4; ctx.stroke();
  } else if (lm.kind === 'shrine') {
    ctx.fillStyle = '#e8e3c8'; ctx.fillRect(x - 70, y - 20, 140, 66);
    ctx.fillStyle = '#7fb069';
    ctx.beginPath(); ctx.moveTo(x - 92, y - 20); ctx.lineTo(x, y - 96); ctx.lineTo(x + 92, y - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y + 8, 15, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#e86a7a'; ctx.beginPath(); ctx.arc(x - 90 + i * 26, y + 66, 7, 0, Math.PI * 2); ctx.fill(); }
  } else if (lm.kind === 'camp') {
    for (let i = 0; i < 4; i++) {
      const tx = x - 110 + i * 74, ty = y + (i % 2) * 56;
      ctx.fillStyle = ['#c96f4a', '#7fb069', '#5b7fb8', '#e0a458'][i];
      ctx.beginPath(); ctx.moveTo(tx - 42, ty + 34); ctx.lineTo(tx, ty - 48); ctx.lineTo(tx + 42, ty + 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.moveTo(tx - 14, ty + 34); ctx.lineTo(tx, ty - 8); ctx.lineTo(tx + 14, ty + 34); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e86a3c'; ctx.beginPath(); ctx.arc(x, y + 88, 16 + Math.sin(t * 7) * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y + 88, 8, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawPerson(ctx, x, y, opts) {
  const { coat, skin = '#f2c29b', hair = '#5a3a22', dir = 1, step = 0, hop = 0, hat = null, scale = 1 } = opts;
  const bob = Math.abs(Math.sin(step)) * 4 + hop * 26;
  ctx.fillStyle = 'rgba(40,50,30,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 26 * scale, 17 * scale, 6 * scale, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(dir * scale, scale);
  const legSwing = Math.sin(step) * 10;
  ctx.strokeStyle = '#4a3a5a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(legSwing, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-legSwing, 26); ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.roundRect(-13, -22, 26, 34, 9); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(-13, 2, 26, 6);
  ctx.strokeStyle = coat; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(10, -14); ctx.lineTo(20, 2 + Math.sin(step) * 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(-19, 2 - Math.sin(step) * 6); ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -34, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -39, 13, Math.PI, 0); ctx.fill();
  ctx.fillRect(-13, -39, 6, 20);
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.ellipse(0, -44, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-11, -60, 22, 17, 6); ctx.fill();
  }
  ctx.fillStyle = '#2b2b3a'; ctx.beginPath(); ctx.arc(6, -34, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawHero(ctx, hero, cam, t) {
  if (hero.vehicle) return; // drawn seated on the vehicle
  const x = hero.x - cam.x, y = hero.y - cam.y;
  // Aim indicator toward the mouse.
  ctx.strokeStyle = 'rgba(255,240,200,0.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 7]);
  ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + Math.cos(hero.angle) * 52, y - 18 + Math.sin(hero.angle) * 52); ctx.stroke();
  ctx.setLineDash([]);
  drawPerson(ctx, x, y, { coat: '#c94f6d', hair: '#3a2a4a', dir: hero.dir, step: hero.step, hop: hero.hop, hat: '#e08a3c', scale: 1.12 });
  labelPill(ctx, x, y - 96, '★ Wren · courier', 'rgba(120,40,70,0.85)', 'bold 16px system-ui, sans-serif');
}

export function drawNpc(ctx, npc, cam, t, near) {
  const x = npc.x - cam.x, y = npc.y - cam.y;
  if (x < -80 || y < -120 || x > 1360 || y > 840) return;
  drawPerson(ctx, x, y, { coat: npc.color, dir: npc.dir, step: t * 3 + npc.phase, scale: 1 });
  labelPill(ctx, x, y - 82, npc.name, 'rgba(27,32,48,0.78)', 'bold 15px system-ui, sans-serif');
  if (near) {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y - 118 + Math.sin(t * 5) * 4, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a10'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('E', x, y - 117 + Math.sin(t * 5) * 4);
  }
}

export function drawVehicle(ctx, v, cam, hero, t) {
  const x = v.x - cam.x, y = v.y - cam.y;
  if (x < -220 || y < -220 || x > 1500 || y > 940) return;
  const ridden = hero.vehicle === v;
  ctx.save(); ctx.translate(x, y); ctx.rotate(v.angle);
  ctx.fillStyle = 'rgba(40,50,30,0.28)';
  ctx.beginPath(); ctx.ellipse(4, 16, 58, 15, 0, 0, Math.PI * 2); ctx.fill();
  if (v.kind === 'horse') {
    const gallop = Math.sin(hero.step * 1.6) * (v.speed > 10 ? 12 : 2);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    [[30, 12, gallop], [30, -10, -gallop], [-32, 12, -gallop], [-32, -10, gallop]].forEach(([lx, ly, sw]) => {
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + sw, ly + 34); ctx.stroke();
    });
    ctx.fillStyle = v.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 54, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(46, -12); ctx.rotate(-0.55);
    ctx.beginPath(); ctx.ellipse(16, 0, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(-8, -16, 30, 9);
    ctx.fillStyle = '#2b2b3a'; ctx.beginPath(); ctx.arc(26, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-52, -6); ctx.quadraticCurveTo(-74, 8, -68, 30); ctx.stroke();
    ctx.fillStyle = '#c94f6d'; ctx.beginPath(); ctx.roundRect(-20, -24, 38, 26, 8); ctx.fill();
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(-20, -6, 38, 6);
  } else if (v.kind === 'cart') {
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-58, -34, 116, 68, 10); ctx.fill();
    ctx.fillStyle = '#a06a3c'; ctx.beginPath(); ctx.roundRect(-50, -27, 100, 54, 8); ctx.fill();
    ctx.fillStyle = '#f6ead2';
    ctx.beginPath(); ctx.arc(-18, -8, 30, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -8, 26, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e08a3c'; ctx.fillRect(-48, -38, 96, 12);
    ctx.fillStyle = '#ffd166';
    [[-52, -30], [52, -30]].forEach(([lx, ly]) => { ctx.beginPath(); ctx.arc(lx, ly, 8, 0, Math.PI * 2); ctx.fill(); });
    const spin = t * (v.speed * 0.02) + hero.step;
    [[-38, 40], [38, 40], [-38, -40], [38, -40]].forEach(([wx, wy]) => {
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(spin);
      ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(17, 0); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.stroke();
      ctx.restore();
    });
    // Little pony pulling the cart.
    ctx.fillStyle = '#a9744f';
    ctx.beginPath(); ctx.ellipse(96, 0, 34, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(128, -10, 17, 10, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 7;
    [[112, 10], [112, -8], [80, 10], [80, -8]].forEach(([lx, ly], i) => {
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.sin(hero.step * 1.5 + i * 1.7) * (v.speed > 10 ? 9 : 1), ly + 26); ctx.stroke();
    });
  } else { // sailboat
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-70, 14); ctx.quadraticCurveTo(-120, 26, -170, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70, -14); ctx.quadraticCurveTo(-120, -26, -170, -12); ctx.stroke();
    ctx.fillStyle = v.color;
    ctx.beginPath(); ctx.moveTo(-72, -26); ctx.lineTo(58, -26); ctx.lineTo(88, 0); ctx.lineTo(58, 26); ctx.lineTo(-72, 26); ctx.lineTo(-88, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a06a3c';
    ctx.beginPath(); ctx.moveTo(-60, -18); ctx.lineTo(50, -18); ctx.lineTo(72, 0); ctx.lineTo(50, 18); ctx.lineTo(-60, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-78, 0, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (v.kind === 'sailboat') {
    // Mast and sails stay upright whatever heading the hull takes.
    const billow = Math.sin(t * 2.2) * 10;
    const sailDir = Math.cos(v.angle) >= 0 ? 1 : -1;
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 138); ctx.stroke();
    ctx.fillStyle = '#f6ead2';
    ctx.beginPath(); ctx.moveTo(x + 4 * sailDir, y - 134);
    ctx.quadraticCurveTo(x + (72 + billow) * sailDir, y - 80, x + 8 * sailDir, y - 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,52,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e86a3c';
    ctx.beginPath(); ctx.moveTo(x - 3 * sailDir, y - 110);
    ctx.quadraticCurveTo(x - (44 + billow) * sailDir, y - 68, x - 5 * sailDir, y - 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f6d';
    ctx.beginPath(); ctx.moveTo(x, y - 122); ctx.lineTo(x + 30 * sailDir, y - 113); ctx.lineTo(x, y - 104); ctx.closePath(); ctx.fill();
  }
  if (ridden) drawPerson(ctx, x, y - (v.kind === 'sailboat' ? 6 : 34), { coat: '#c94f6d', hair: '#3a2a4a', dir: hero.dir, step: 0, hat: '#e08a3c', scale: 1.05 });
  labelPill(ctx, x, y - (v.kind === 'sailboat' ? 152 : 104), `${v.kind === 'horse' ? '🐴' : v.kind === 'cart' ? '🛒' : '⛵'} ${v.name}${ridden ? ' · F to dismount' : ' · F to ride'}`, 'rgba(27,32,48,0.8)', 'bold 15px system-ui, sans-serif');
}

export function drawWildlife(ctx, wild, cam, t) {
  for (const f of wild.fish) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -40 || y < -40 || x > 1320 || y > 760) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(f.a);
    ctx.fillStyle = 'rgba(240,180,90,0.85)';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-21, -7); ctx.lineTo(-21, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const d of wild.deer) {
    const x = d.x - cam.x, y = d.y - cam.y;
    if (x < -70 || y < -70 || x > 1350 || y > 790) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(d.a) < 0 ? -1 : 1, 1);
    ctx.fillStyle = 'rgba(40,50,30,0.22)'; ctx.beginPath(); ctx.ellipse(0, 20, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    [[16, 8], [16, -6], [-16, 8], [-16, -6]].forEach(([lx, ly], i) => {
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.sin(t * 6 + d.phase + i * 1.8) * 7, ly + 20); ctx.stroke();
    });
    ctx.fillStyle = '#b07a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6ead2';
    [[-12, -4], [2, 3], [14, -5]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill(); });
    ctx.save(); ctx.translate(28, -12); ctx.rotate(-0.5);
    ctx.fillStyle = '#b07a4a'; ctx.beginPath(); ctx.ellipse(10, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(-4, -22); ctx.moveTo(-4, -16); ctx.lineTo(-12, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -7); ctx.lineTo(6, -24); ctx.moveTo(6, -18); ctx.lineTo(0, -26); ctx.stroke();
    ctx.restore(); ctx.restore();
  }
  for (const b of wild.birds) {
    const x = b.x - cam.x, y = b.y - cam.y - b.h;
    if (x < -40 || y < -40 || x > 1320 || y > 760) continue;
    const flap = Math.sin(t * 9 + b.phase) * 8;
    ctx.strokeStyle = 'rgba(43,43,58,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - flap); ctx.quadraticCurveTo(x - 5, y + 3, x, y);
    ctx.quadraticCurveTo(x + 5, y + 3, x + 15, y - flap);
    ctx.stroke();
  }
}

export function drawCollectibles(ctx, items, cam, t) {
  for (const it of items) {
    if (it.taken) continue;
    const x = it.x - cam.x, y = it.y - cam.y + Math.sin(t * 3 + it.x * 0.01) * 5;
    if (x < -50 || y < -50 || x > 1330 || y > 770) continue;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
    glow.addColorStop(0, it.kind === 'starfruit' ? 'rgba(255,210,90,0.65)' : 'rgba(255,240,180,0.45)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    if (it.kind === 'starfruit') {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 17;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7fb069'; ctx.fillRect(x - 2, y - 24, 4, 8);
    } else if (it.kind === 'coin') {
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9962e'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#8a6a10'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('¢', x, y + 1);
    } else {
      ctx.fillStyle = '#9a958c';
      ctx.beginPath(); ctx.roundRect(x - 13, y - 26, 26, 42, 10); ctx.fill();
      ctx.fillStyle = '#b388eb'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✦', x, y - 6);
    }
  }
}

export function drawQuestRoute(ctx, hero, objective, cam, t) {
  if (!objective) return;
  const hx = hero.x - cam.x, hy = hero.y - cam.y;
  const ox = objective.x - cam.x, oy = objective.y - cam.y;
  ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 46;
  ctx.beginPath(); ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo((hx + ox) / 2, (hy + oy) / 2 - 60, ox, oy);
  ctx.stroke(); ctx.setLineDash([]);
  // Pulsing objective beacon, clamped to screen edge when far away.
  const cx = Math.max(46, Math.min(1234, ox)), cy = Math.max(96, Math.min(640, oy));
  const pulse = 1 + Math.sin(t * 4.5) * 0.14;
  ctx.fillStyle = 'rgba(255,209,102,0.3)';
  ctx.beginPath(); ctx.arc(cx, cy, 34 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(cx, cy, 17 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a10'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5a3a10'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', cx, cy + 1);
  const dist = Math.round(Math.hypot(objective.x - hero.x, objective.y - hero.y) / 10);
  labelPill(ctx, cx, cy - 46, `➤ ${objective.name} · ${dist}m`, 'rgba(120,80,10,0.88)', 'bold 16px system-ui, sans-serif');
}

export function drawWeatherAndClouds(ctx, biome, t, w, h) {
  // Drifting storybook clouds: small and translucent so landmarks stay readable.
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 397 + t * (12 + i * 3)) % (w + 360)) - 180;
    const cy = 30 + (i * 131) % 380;
    ctx.fillStyle = 'rgba(60,70,50,0.08)';
    ctx.beginPath(); ctx.ellipse(cx + 18, cy + 86, 66, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,252,245,0.5)';
    [[0, 0, 36], [30, 5, 26], [-31, 6, 25], [5, -15, 27]].forEach(([ox, oy, r]) => {
      ctx.beginPath(); ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); ctx.fill();
    });
  }
  // Biome particles: snow, marsh rain, desert sand, meadow pollen, pine leaves.
  const conf = {
    snow: ['rgba(255,255,255,0.95)', 90, 3.4], marsh: ['rgba(170,210,235,0.8)', 80, 2.2],
    desert: ['rgba(240,205,140,0.85)', 70, 2.6], meadow: ['rgba(255,240,170,0.9)', 46, 2.8],
    pine: ['rgba(160,220,150,0.85)', 52, 2.8],
  }[biome] || ['rgba(255,255,255,0.8)', 40, 2.5];
  ctx.fillStyle = conf[0];
  for (let i = 0; i < conf[1]; i++) {
    const fall = biome === 'marsh' ? 330 : biome === 'snow' ? 62 : 34;
    const px = ((i * 173 + t * (biome === 'desert' ? 150 : 26)) % (w + 40)) - 20;
    const py = ((i * 211 + t * fall) % (h + 30)) - 15;
    ctx.beginPath(); ctx.arc(px + Math.sin(t * 2 + i) * 9, py, conf[2], 0, Math.PI * 2); ctx.fill();
  }
}

export function drawDayNightTint(ctx, dayT, w, h) {
  // 0.25 dawn, 0.5 noon, 0.75 dusk, 0/1 midnight.
  const sun = Math.sin((dayT - 0.25) * Math.PI * 2); // -1 night .. 1 noon
  const dark = Math.max(0, -sun);
  const duskGlow = Math.max(0, 1 - Math.abs(sun) * 2.6);
  if (duskGlow > 0.02) { ctx.fillStyle = `rgba(255,140,70,${duskGlow * 0.16})`; ctx.fillRect(0, 0, w, h); }
  if (dark > 0.02) { ctx.fillStyle = `rgba(18,24,58,${dark * 0.42})`; ctx.fillRect(0, 0, w, h); }
  return Math.max(dark, duskGlow * 0.8);
}
