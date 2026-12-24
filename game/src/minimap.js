// Minimap and full world map: biomes, roads, river, twelve pins, dashed quest route.
import { WORLD_W, WORLD_H, BIOMES, biomeAt, LAKE, RIVER, LANDMARKS } from './world-data.js';
import { ROADS } from './terrain.js';
import { labelPill } from './render-world.js';

function drawMapBase(ctx, x, y, w, h, detailed) {
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + (wy / WORLD_H) * h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
  const cols = detailed ? 48 : 24, rows = detailed ? 36 : 18;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    ctx.fillStyle = BIOMES[biomeAt(((c + 0.5) / cols) * WORLD_W, ((r + 0.5) / rows) * WORLD_H)].ground;
    ctx.fillRect(x + (c / cols) * w, y + (r / rows) * h, w / cols + 1, h / rows + 1);
  }
  // Lake and river.
  ctx.fillStyle = '#3d87a8';
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD_W) * w, (LAKE.ry / WORLD_H) * h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8fae6b';
  ctx.beginPath(); ctx.ellipse(sx(600), sy(2980), (150 / WORLD_W) * w, (105 / WORLD_H) * h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d87a8'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = detailed ? 13 : 6;
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => { i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry)); });
  ctx.stroke();
  // Roads.
  ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = detailed ? 7 : 3.5;
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => { i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry)); });
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,220,150,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  return { sx, sy };
}

function drawPinsAndRoute(ctx, proj, hero, objective, t, detailed) {
  const { sx, sy } = proj;
  if (objective) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = detailed ? 6 : 4; ctx.lineCap = 'round';
    ctx.setLineDash([13, 11]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath(); ctx.moveTo(sx(hero.x), sy(hero.y));
    ctx.quadraticCurveTo((sx(hero.x) + sx(objective.x)) / 2, (sy(hero.y) + sy(objective.y)) / 2 - (detailed ? 46 : 22), sx(objective.x), sy(objective.y));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    const px = sx(lm.x), py = sy(lm.y);
    const isTarget = objective && objective.name === lm.name;
    ctx.fillStyle = isTarget ? '#ffd166' : '#fff6e0';
    ctx.beginPath(); ctx.arc(px, py, detailed ? 13 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#5a3a10'; ctx.font = `bold ${detailed ? 15 : 10}px system-ui`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lm.icon, px, py + 1);
    if (detailed) labelPill(ctx, px, py - 30, lm.name, isTarget ? 'rgba(120,80,10,0.92)' : 'rgba(27,32,48,0.85)', 'bold 16px system-ui, sans-serif');
  }
  // Hero arrow.
  const hx = sx(hero.x), hy = sy(hero.y);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(hero.angle);
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
  labelPill(ctx, hx, hy + (detailed ? 34 : 24), 'Wren', 'rgba(120,40,70,0.9)', `bold ${detailed ? 16 : 13}px system-ui, sans-serif`);
}

export function drawMinimap(ctx, hero, objective, t) {
  const w = 312, h = 234, x = 1280 - w - 18, y = 720 - h - 18;
  ctx.fillStyle = 'rgba(27,32,48,0.78)';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 40, w + 16, h + 50, 18); ctx.fill();
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🗺 Emberfall Vale · M = full map', x, y - 20);
  const proj = drawMapBase(ctx, x, y, w, h, false);
  drawPinsAndRoute(ctx, proj, hero, objective, t, false);
}

export function drawFullMap(ctx, hero, objective, questText, t) {
  ctx.fillStyle = 'rgba(18,22,38,0.97)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 38px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🗺  Map of Emberfall Vale', 640, 42);
  ctx.font = 'bold 18px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('5 biomes · 12 named landmarks · dashed gold route = current quest · M to close', 640, 78);
  const proj = drawMapBase(ctx, 70, 104, 820, 560, true);
  drawPinsAndRoute(ctx, proj, hero, objective, t, true);
  // Legend and quest panel on the right.
  const px = 918, py = 104;
  ctx.fillStyle = 'rgba(255,246,224,0.96)';
  ctx.beginPath(); ctx.roundRect(px, py, 292, 560, 18); ctx.fill();
  ctx.fillStyle = '#3a2a20'; ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillText('Legend', px + 22, py + 36);
  const legend = [
    ['#7fae56', 'Ember Meadow'], ['#4d7d4a', 'Pinewatch Forest'], ['#dfb96f', 'Cinder Dunes'],
    ['#dfe9ef', 'Frostcap Peaks'], ['#6f9a6a', 'Mirelight Marsh'], ['#3d87a8', 'Lake & river'],
    ['#e8d9a8', 'Roads (cart is fast here)'], ['#ffd166', 'Quest route & target'],
  ];
  legend.forEach(([color, name], i) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(px + 22, py + 62 + i * 34, 26, 20, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.5)'; ctx.stroke();
    ctx.fillStyle = '#3a2a20'; ctx.font = 'bold 16.5px system-ui';
    ctx.fillText(name, px + 60, py + 73 + i * 34);
  });
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillText('Current task', px + 22, py + 348);
  ctx.font = '16.5px system-ui'; ctx.fillStyle = '#5a4632';
  wrapText(ctx, questText, px + 22, py + 378, 248, 22);
  ctx.font = 'bold 16.5px system-ui'; ctx.fillStyle = '#8a5a10';
  wrapText(ctx, 'Cross on foot, by horse or cart, or sail the lake. Every landmark is reachable.', px + 22, py + 486, 248, 22);
}

export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, cy); line = word; cy += lineH; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

export const MAP_PIN_COUNT = LANDMARKS.length;
