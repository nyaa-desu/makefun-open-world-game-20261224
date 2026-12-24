// Terrain rendering: biome tiles, river, lake, roads, bridges and scattered decor.
import { WORLD_W, WORLD_H, BIOMES, biomeAt, LAKE, RIVER, LANDMARKS } from './world-data.js';

export function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const ROADS = [
  [[2350, 1850], [2700, 1650], [3080, 1420]],
  [[2350, 1850], [2180, 2120], [1980, 2380], [1780, 2560], [1580, 2720]],
  [[2350, 1850], [1850, 1680], [1260, 1420], [980, 1180], [760, 960]],
  [[3080, 1420], [2920, 1080], [2760, 760], [3050, 600], [3380, 500]],
  [[3080, 1420], [3520, 1220], [3920, 1020]],
  [[3920, 1020], [4080, 1750], [4180, 2420], [4080, 2780], [3980, 3080]],
  [[2350, 1850], [2900, 2250], [3450, 2750], [3980, 3080]],
  [[1980, 2380], [2650, 2620], [3450, 2750]],
];
export const BRIDGES = [
  { x: 2240, y: 1680, a: -0.7 }, { x: 1900, y: 2050, a: -0.75 }, { x: 2950, y: 980, a: 0.5 },
];

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
export function distToPolyline(x, y, line) {
  let d = 1e9;
  for (let i = 0; i < line.length - 1; i++) d = Math.min(d, segDist(x, y, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]));
  return d;
}
export const distToRoad = (x, y) => Math.min(...ROADS.map((r) => distToPolyline(x, y, r)));
export const onRoad = (x, y) => distToRoad(x, y) < 52;
export function inLake(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  return dx * dx + dy * dy < 1;
}
export function isWater(x, y) {
  if (Math.hypot(x - 600, y - 2980) < 150) return false; // Gullrock island
  return inLake(x, y) || distToPolyline(x, y, RIVER) < 58;
}
export const onBridge = (x, y) => BRIDGES.some((b) => Math.hypot(x - b.x, y - b.y) < 105);

export function generateDecor(seed = 20261224) {
  const rand = mulberry(seed);
  const decor = [];
  let guard = 0;
  while (decor.length < 1150 && guard++ < 9000) {
    const x = 60 + rand() * (WORLD_W - 120), y = 60 + rand() * (WORLD_H - 120);
    if (isWater(x, y) || onRoad(x, y)) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 150)) continue;
    const biome = biomeAt(x, y);
    const r = rand();
    let kind = 'flower';
    if (biome === 'pine') kind = r < 0.72 ? 'pine' : r < 0.88 ? 'rock' : 'mushroom';
    else if (biome === 'desert') kind = r < 0.4 ? 'cactus' : r < 0.72 ? 'dune' : 'rock';
    else if (biome === 'snow') kind = r < 0.45 ? 'snowpine' : r < 0.75 ? 'rock' : 'crystal';
    else if (biome === 'marsh') kind = r < 0.45 ? 'reed' : r < 0.75 ? 'willow' : 'lily';
    else kind = r < 0.42 ? 'tree' : r < 0.62 ? 'flower' : r < 0.8 ? 'bush' : 'rock';
    decor.push({ kind, x, y, s: 0.75 + rand() * 0.7, hue: rand() });
  }
  return decor;
}

export function drawTerrainTiles(ctx, cam, viewW, viewH) {
  const tile = 120;
  const x0 = Math.max(0, Math.floor(cam.x / tile) * tile);
  const y0 = Math.max(0, Math.floor(cam.y / tile) * tile);
  for (let y = y0; y < cam.y + viewH + tile; y += tile) {
    for (let x = x0; x < cam.x + viewW + tile; x += tile) {
      const b = BIOMES[biomeAt(x + tile / 2, y + tile / 2)];
      ctx.fillStyle = hash2(x, y) > 0.5 ? b.ground : b.ground2;
      ctx.fillRect(x - cam.x, y - cam.y, tile + 1, tile + 1);
      ctx.fillStyle = b.speck;
      for (let i = 0; i < 7; i++) {
        const sx = x + hash2(x + i * 13, y) * tile, sy = y + hash2(x, y + i * 17) * tile;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(sx - cam.x, sy - cam.y, 5, 3);
      }
      ctx.globalAlpha = 1;
    }
  }
}

function strokeLine(ctx, cam, line, width, color, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  line.forEach(([x, y], i) => { const sx = x - cam.x, sy = y - cam.y; i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
  ctx.stroke(); ctx.setLineDash([]);
}

export function drawWaterAndRoads(ctx, cam, t) {
  // Lake with shimmering shore.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(LAKE.x - cam.x, LAKE.y - cam.y, 80, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx);
  grad.addColorStop(0, '#4f9db8'); grad.addColorStop(0.75, '#357d9c'); grad.addColorStop(1, '#2b6a89');
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 16; ctx.strokeStyle = '#e8d9a8'; ctx.stroke();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const wx = LAKE.x - LAKE.rx + hash2(i, 7) * LAKE.rx * 2 + Math.sin(t * 0.8 + i) * 14;
    const wy = LAKE.y - LAKE.ry + hash2(3, i) * LAKE.ry * 2;
    ctx.beginPath(); ctx.moveTo(wx - cam.x, wy - cam.y); ctx.lineTo(wx - cam.x + 44, wy - cam.y); ctx.stroke();
  }
  ctx.restore();
  // Gullrock island.
  ctx.fillStyle = '#8fae6b';
  ctx.beginPath(); ctx.ellipse(600 - cam.x, 2980 - cam.y, 150, 105, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = 10; ctx.stroke();
  // River.
  strokeLine(ctx, cam, RIVER, 118, '#e8d9a8');
  strokeLine(ctx, cam, RIVER, 96, '#3d87a8');
  strokeLine(ctx, cam, RIVER, 60, '#55a3c2');
  // Roads: pale dirt with darker ruts.
  for (const road of ROADS) {
    strokeLine(ctx, cam, road, 74, '#c9a86a');
    strokeLine(ctx, cam, road, 58, '#dcbf85');
    strokeLine(ctx, cam, road, 5, 'rgba(150,115,70,0.55)', [26, 30]);
  }
  // Wooden bridges over the river.
  for (const b of BRIDGES) {
    ctx.save(); ctx.translate(b.x - cam.x, b.y - cam.y); ctx.rotate(b.a);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(-95, -42, 190, 84);
    ctx.fillStyle = '#a06a3c';
    for (let i = -4; i <= 4; i++) ctx.fillRect(i * 21 - 8, -42, 16, 84);
    ctx.fillStyle = '#6e4525'; ctx.fillRect(-95, -50, 190, 10); ctx.fillRect(-95, 40, 190, 10);
    ctx.restore();
  }
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(40,50,30,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 6, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawDecorItem(ctx, d, cam, t) {
  const x = d.x - cam.x, y = d.y - cam.y, s = d.s;
  if (x < -90 || y < -120 || x > 1400 || y > 900) return;
  if (d.kind === 'pine' || d.kind === 'snowpine') {
    shadow(ctx, x, y, 26 * s, 9 * s);
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
    const greens = d.kind === 'snowpine' ? ['#3f6b57', '#4d7d66', '#e8f1f4'] : ['#2f5d3a', '#3a7048', '#478354'];
    greens.forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath();
      const w = (34 - i * 8) * s, top = y - (58 + i * 26) * s, bot = y - (8 + i * 22) * s;
      ctx.moveTo(x - w, bot); ctx.lineTo(x + w, bot); ctx.lineTo(x, top); ctx.closePath(); ctx.fill();
    });
  } else if (d.kind === 'tree' || d.kind === 'willow') {
    shadow(ctx, x, y, 30 * s, 10 * s);
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - 5 * s, y - 30 * s, 10 * s, 32 * s);
    const cols = d.kind === 'willow' ? ['#7fae56', '#93bd63', '#a8cc7a'] : ['#4d8a45', '#5fa053', '#74b564'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.arc(x + (i - 1) * 18 * s, y - (52 + (i % 2) * 14) * s, (30 - i * 4) * s, 0, Math.PI * 2); ctx.fill();
    });
    if (d.hue > 0.6) { ctx.fillStyle = '#e86a7a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * 24 * s, y - 52 * s + Math.cos(i * 2.4) * 18 * s, 4 * s, 0, Math.PI * 2); ctx.fill(); } }
  } else if (d.kind === 'cactus') {
    shadow(ctx, x, y, 18 * s, 7 * s);
    ctx.fillStyle = '#4d8a5a';
    ctx.beginPath(); ctx.roundRect(x - 9 * s, y - 58 * s, 18 * s, 60 * s, 9 * s); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - 26 * s, y - 42 * s, 12 * s, 26 * s, 6 * s); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 15 * s, y - 50 * s, 12 * s, 30 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#e86a7a'; ctx.beginPath(); ctx.arc(x, y - 60 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  } else if (d.kind === 'rock' || d.kind === 'crystal') {
    shadow(ctx, x, y, 22 * s, 8 * s);
    ctx.fillStyle = d.kind === 'crystal' ? '#9fd8e8' : '#9a958c';
    ctx.beginPath();
    ctx.moveTo(x - 24 * s, y); ctx.lineTo(x - 10 * s, y - 30 * s); ctx.lineTo(x + 12 * s, y - 36 * s); ctx.lineTo(x + 26 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(x - 10 * s, y - 30 * s); ctx.lineTo(x + 12 * s, y - 36 * s); ctx.lineTo(x + 4 * s, y); ctx.closePath(); ctx.fill();
  } else if (d.kind === 'flower' || d.kind === 'mushroom') {
    const cols = ['#e86a7a', '#f2c14e', '#ffffff', '#b388eb'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = d.kind === 'mushroom' ? '#d1495b' : cols[(i + Math.floor(d.hue * 4)) % 4];
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1 + d.hue * 9) * 20 * s, y + Math.cos(i * 1.7) * 10 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (d.kind === 'reed' || d.kind === 'lily') {
    ctx.strokeStyle = '#4d7d4a'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 7 * s, y); ctx.quadraticCurveTo(x + i * 9 * s, y - 26 * s, x + i * 12 * s + Math.sin(t * 1.4 + i) * 4, y - 44 * s); ctx.stroke(); }
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 3, y - 50 * s, 6, 14 * s);
  } else if (d.kind === 'dune') {
    ctx.strokeStyle = 'rgba(180,140,80,0.6)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 44 * s, Math.PI * 1.08, Math.PI * 1.75); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 16 * s, y + 8 * s, 30 * s, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  } else { // bush
    shadow(ctx, x, y, 24 * s, 8 * s);
    ctx.fillStyle = '#5b8a52';
    ctx.beginPath(); ctx.arc(x - 14 * s, y - 12 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 12 * s, y - 16 * s, 21 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e86a7a';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 16 * s + i * 11 * s, y - 22 * s + (i % 2) * 9 * s, 3.5, 0, Math.PI * 2); ctx.fill(); }
  }
}
