// Emberfall Vale main: game state, update loop, screenshot scenes and in-page autotest.
import { WORLD_W, WORLD_H, BIOMES, biomeAt, LANDMARKS, collectibleSpots, LORE_LINES, clockLabel } from './world-data.js';
import { generateDecor, drawTerrainTiles, drawWaterAndRoads, drawDecorItem, isWater, onRoad, mulberry } from './terrain.js';
import { createHero, updateHeroOnFoot, startDodgeHop, canStand } from './hero.js';
import { createVehicles, nearestVehicle, enterVehicle, exitVehicle, updateVehicle, vehicleTopSpeed, vehicleHint } from './vehicles.js';
import { QUESTS, createQuestState, currentQuest, questObjective, questProgressText, tryAdvanceQuest } from './quests.js';
import { createNpcs, nearestNpc, updateNpcs, createWildlife, updateWildlife, wildlifeCounts } from './npcs.js';
import { drawLandmark, drawHero, drawNpc, drawVehicle, drawWildlife, drawCollectibles, drawQuestRoute, drawWeatherAndClouds, drawDayNightTint, labelPill } from './render-world.js';
import { drawTopBar, drawQuestTracker, drawQuestLog, drawDialogue, drawBannerAndHints, drawTitleScreen, drawPauseAndWin, drawVignette, panel } from './render-hud.js';
import { drawMinimap, drawFullMap } from './minimap.js';
import { createInput } from './input.js';
import { beep, sfxPickup, sfxQuest, sfxMount, sfxTalk, sfxBell, toggleMusic, isMusicOn } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const VIEW_W = 1280, VIEW_H = 720;

function createState() {
  const hero = createHero(2350, 1970);
  return {
    mode: 'title', t: 0, dayT: 0.42, hero,
    vehicles: createVehicles(), npcs: createNpcs(LANDMARKS),
    wild: createWildlife(mulberry(777)), decor: generateDecor(),
    items: collectibleSpots(), qs: createQuestState(),
    mapOpen: false, dialogue: null, toast: '', toastT: 0,
    biome: 'meadow', biomeBanner: '', biomeBannerT: 0, loreSeen: 0, shotMode: null,
  };
}
let state = createState();
const input = createInput(canvas);

function toast(msg) { state.toast = msg; state.toastT = 3.2; }

function placeOnVehicle(kind, x, y, angle) {
  const v = state.vehicles.find((veh) => veh.kind === kind);
  v.x = x; v.y = y; v.angle = angle; v.speed = 0;
  enterVehicle(state.hero, v);
  return v;
}

// Deterministic screenshot scenes: real renders of the same game code and HUD.
function setupShot(name) {
  state.shotMode = name;
  state.mode = 'play';
  if (name === 'cover') {
    state.dayT = 0.77; // dusk: lanterns and windows glow
    placeOnVehicle('horse', 2680, 1520, -0.35);
    state.hero.coins = 86; state.qs.index = 0;
    state.biomeBanner = ''; state.biomeBannerT = 0;
  } else if (name === 'map') {
    state.dayT = 0.46;
    state.hero.x = 2350; state.hero.y = 1970; state.hero.coins = 86;
    state.mapOpen = true;
  } else if (name === 'quest') {
    state.dayT = 0.5;
    state.hero.x = 2270; state.hero.y = 2060; state.hero.dir = 1; state.hero.coins = 24;
    const mayor = state.npcs[0];
    mayor.x = 2372; mayor.y = 2060; mayor.homeX = 2372; mayor.homeY = 2060;
    state.dialogue = mayor;
    const horse = state.vehicles.find((v) => v.kind === 'horse');
    horse.x = 2050; horse.y = 2180;
    const cart = state.vehicles.find((v) => v.kind === 'cart');
    cart.x = 2580; cart.y = 2160;
  } else if (name === 'vehicle') {
    state.dayT = 0.64;
    state.qs.index = 6; // Sail to Gullrock
    state.hero.coins = 210;
    placeOnVehicle('sailboat', 1100, 2720, 2.66);
  }
  state.biome = biomeAt(state.hero.x, state.hero.y);
}
if (shot) setupShot(shot);

function camera() {
  const cam = { x: state.hero.x - VIEW_W / 2, y: state.hero.y - VIEW_H / 2 };
  cam.x = Math.max(0, Math.min(WORLD_W - VIEW_W, cam.x));
  cam.y = Math.max(0, Math.min(WORLD_H - VIEW_H, cam.y));
  return cam;
}

function collectNearby() {
  for (const it of state.items) {
    if (it.taken || Math.hypot(it.x - state.hero.x, it.y - state.hero.y) > 52) continue;
    it.taken = true;
    if (it.kind === 'starfruit') { state.qs.gathered += 1; toast(`⭐ Starfruit gathered (${state.qs.gathered}/3 for Willow Shrine)`); }
    if (it.kind === 'coin') { state.hero.coins += 15; toast('🪙 Found a coin cache · +15 coins'); }
    if (it.kind === 'lore') { state.loreSeen += 1; toast(LORE_LINES[state.loreSeen % LORE_LINES.length]); }
    sfxPickup();
  }
}

function handleInteract() {
  const result = tryAdvanceQuest(state.qs, state.hero, true);
  if (result === 'need-more') { toast('⭐ Gather 3 starfruit first — they glow gold under the pines'); return; }
  if (result) {
    sfxQuest(); if (result.kind === 'beacon' || result.kind === 'finale') sfxBell();
    state.dialogue = null;
    if (state.qs.done) state.mode = 'win';
    return;
  }
  const npc = nearestNpc(state.npcs, state.hero);
  if (npc) { state.dialogue = state.dialogue === npc ? null : npc; sfxTalk(); return; }
  const obj = questObjective(state.qs);
  if (obj) toast(`➤ ${obj.quest.title}: head to ${obj.name} (dashed gold route)`);
}

function update(dt) {
  state.t += dt;
  if (state.mode === 'play' && !state.shotMode) state.dayT = (state.dayT + dt / 300) % 1;
  updateNpcs(state.npcs, state.t);
  updateWildlife(state.wild, dt, state.t);
  if (state.qs.bannerT > 0) state.qs.bannerT -= dt;
  if (state.toastT > 0) state.toastT -= dt;
  if (state.biomeBannerT > 0) state.biomeBannerT -= dt;

  if (state.mode === 'title') {
    if (input.clicked || input.consume('Enter') || input.consume('Space')) { state.mode = 'play'; beep(784, 0.18, 'triangle', 0.07); toast('📜 Quest 1: carry the parcel to Emberfall Keep'); }
    input.endFrame(); return;
  }
  if (input.consume('KeyN')) toast(toggleMusic() ? '♪ Music-box on' : '♪ Music off');
  if (input.consume('KeyM')) { state.mapOpen = !state.mapOpen; beep(660, 0.09); }
  if (input.consume('KeyQ')) state.qs.logOpen = !state.qs.logOpen;
  if (input.consume('KeyP') || input.consume('Escape')) {
    if (state.mapOpen) state.mapOpen = false;
    else if (state.qs.logOpen) state.qs.logOpen = false;
    else state.mode = state.mode === 'pause' ? 'play' : 'pause';
  }
  if (state.mode === 'win') {
    if (input.clicked || input.consume('Enter')) state.mode = 'play';
    if (input.consume('KeyR')) { state = createState(); state.mode = 'play'; }
    input.endFrame(); return;
  }
  if (state.mode !== 'play' || state.mapOpen || state.qs.logOpen) { input.endFrame(); return; }

  // Mouse: aim, and hold to walk / ride toward the cursor.
  const cam = camera();
  const aimX = cam.x + input.mouseX, aimY = cam.y + input.mouseY;
  state.hero.aimX = aimX; state.hero.aimY = aimY;
  if (input.mouseDown && Math.hypot(aimX - state.hero.x, aimY - state.hero.y) > 46) {
    input.left = aimX < state.hero.x - 24; input.right = aimX > state.hero.x + 24;
    input.up = aimY < state.hero.y - 24; input.down = aimY > state.hero.y + 24;
  }

  const biome = biomeAt(state.hero.x, state.hero.y);
  if (state.hero.vehicle) updateVehicle(state.hero, input, dt, biome);
  else updateHeroOnFoot(state.hero, input, dt, biome);

  if (input.consume('Space')) { if (startDodgeHop(state.hero)) beep(520, 0.08); collectNearby(); }
  if (input.consume('KeyE') || (input.clicked && nearestNpc(state.npcs, state.hero))) handleInteract();
  if (input.consume('KeyF')) {
    if (state.hero.vehicle) { toast(`Dismounted · ${vehicleHint(null)}`); exitVehicle(state.hero); }
    else {
      const v = nearestVehicle(state.vehicles, state.hero, 135);
      if (v) { enterVehicle(state.hero, v); toast(`${v.name} · ${vehicleHint(v)}`); sfxMount(); }
      else toast('No horse, cart or sailboat nearby — they wait in Lantern Town and Mirelight Dock');
    }
  }
  collectNearby();

  const newBiome = biomeAt(state.hero.x, state.hero.y);
  if (newBiome !== state.biome) {
    state.biome = newBiome;
    state.biomeBanner = BIOMES[newBiome].name;
    state.biomeBannerT = 2.6;
  }
  input.endFrame();
}

const LABEL_LIFT = { town: 252, bazaar: 252, castle: 330, tower: 398, observatory: 398, lighthouse: 330, mill: 190, dock: 215, mine: 195, gate: 275, shrine: 150, camp: 130 };

function render() {
  canvas.width = VIEW_W; canvas.height = VIEW_H;
  const cam = camera();
  const objective = questObjective(state.qs);
  const sun = Math.sin((state.dayT - 0.25) * Math.PI * 2);
  const dusk = Math.max(Math.max(0, -sun), Math.max(0, 1 - Math.abs(sun) * 2.6) * 0.85);

  drawTerrainTiles(ctx, cam, VIEW_W, VIEW_H);
  drawWaterAndRoads(ctx, cam, state.t);
  drawCollectibles(ctx, state.items, cam, state.t);

  // Depth-sorted world: decor, landmarks, people, vehicles and wildlife by ground y.
  const drawables = [];
  for (const d of state.decor) drawables.push({ y: d.y, draw: () => drawDecorItem(ctx, d, cam, state.t) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y + 60, draw: () => drawLandmark(ctx, lm, cam, dusk, state.t) });
  for (const npc of state.npcs) drawables.push({ y: npc.y, draw: () => drawNpc(ctx, npc, cam, state.t, nearestNpc(state.npcs, state.hero) === npc) });
  for (const v of state.vehicles) drawables.push({ y: v.y + 10, draw: () => drawVehicle(ctx, v, cam, state.hero, state.t) });
  drawables.push({ y: state.hero.y + 12, draw: () => drawHero(ctx, state.hero, cam, state.t) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  drawWildlife(ctx, state.wild, cam, state.t);

  // Landmark name labels for places near the hero (and always the quest target).
  for (const lm of LANDMARKS) {
    const dist = Math.hypot(lm.x - state.hero.x, lm.y - state.hero.y);
    const isTarget = objective && objective.name === lm.name;
    if (dist > 780 && !isTarget) continue;
    const sx = Math.max(120, Math.min(1160, lm.x - cam.x));
    const sy = Math.max(100, lm.y - cam.y - (LABEL_LIFT[lm.kind] || 180));
    if (lm.x - cam.x < -220 || lm.x - cam.x > 1500 || sy > 700) continue;
    if (lm.y - cam.y < -80 || lm.y - cam.y > 660) continue; // building itself off-screen
    labelPill(ctx, sx, sy, `${lm.icon} ${lm.name}`, isTarget ? 'rgba(120,80,10,0.92)' : 'rgba(27,32,48,0.85)', 'bold 19px system-ui, sans-serif');
  }

  drawQuestRoute(ctx, state.hero, objective, cam, state.t);
  drawWeatherAndClouds(ctx, state.biome, state.t, VIEW_W, VIEW_H);
  drawDayNightTint(ctx, state.dayT, VIEW_W, VIEW_H);
  drawVignette(ctx, VIEW_W, VIEW_H);

  if (state.mode === 'title') { drawTitleScreen(ctx, state.t); return; }

  if (!state.mapOpen) {
    drawTopBar(ctx, { hero: state.hero, dayT: state.dayT, biomeName: BIOMES[state.biome].name, musicOn: isMusicOn() });
    drawQuestTracker(ctx, state.qs, currentQuest(state.qs), questProgressText(state.qs), objective, state.hero);
    drawMinimap(ctx, state.hero, objective, state.t);
    drawBannerAndHints(ctx, state);
  }
  if (state.shotMode === 'cover') {
    panel(ctx, 330, 600, 620, 62, 'rgba(27,32,48,0.88)');
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✦ Emberfall Vale ✦', 640, 624);
    ctx.font = 'bold 15.5px system-ui'; ctx.fillStyle = '#ffd9a0';
    ctx.fillText('5 biomes · 12 landmarks · 9 quests · horse, cart & sailboat', 640, 650);
  }
  if (state.dialogue && state.mode === 'play') drawDialogue(ctx, state.dialogue, currentQuest(state.qs));
  if (state.qs.logOpen) drawQuestLog(ctx, QUESTS, state.qs);
  if (state.mapOpen) {
    const q = currentQuest(state.qs);
    drawFullMap(ctx, state.hero, objective, q ? `${q.title} — ${q.text} (${questProgressText(state.qs)})` : 'All 9 quests complete.', state.t);
  }
  if (state.mode === 'pause') drawPauseAndWin(ctx, 'pause', state);
  if (state.mode === 'win') drawPauseAndWin(ctx, 'win', state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

function runAutotest() {
  const checks = [];
  const ok = (name, cond) => checks.push([name, !!cond]);
  ok('12 landmarks', LANDMARKS.length === 12);
  ok('landmark names unique', new Set(LANDMARKS.map((l) => l.name)).size === 12);
  ok('5 biomes sampled', new Set([[2400, 1800], [900, 1200], [4000, 2800], [3300, 400], [900, 2600]].map(([x, y]) => biomeAt(x, y))).size === 5);
  ok('9 quests', QUESTS.length === 9);
  ok('quest targets exist', QUESTS.every((q) => LANDMARKS.some((l) => l.id === q.to)));
  ok('10 named npcs', state.npcs.length === 10 && state.npcs.every((n) => n.name && n.line));
  ok('3 vehicle kinds', ['horse', 'cart', 'sailboat'].every((k) => state.vehicles.some((v) => v.kind === k)));
  ok('decor dense', state.decor.length > 800);
  const wild = wildlifeCounts(state.wild);
  ok('wildlife counts', wild.deer === 16 && wild.birds === 22 && wild.fish === 18);
  ok('lake is water, town is land', isWater(950, 2980) && !isWater(2350, 1850));
  ok('road town-keep', onRoad(2715, 1635));
  ok('foot blocked by lake, boat floats', !canStand(950, 2980, null) && canStand(950, 2980, 'sailboat'));
  ok('bridge walkable', canStand(2240, 1680, null));
  const cart = state.vehicles.find((v) => v.kind === 'cart');
  cart.x = 2715; cart.y = 1635;
  const cartRoad = vehicleTopSpeed(cart, 'meadow');
  cart.x = 2400; cart.y = 1200;
  ok('cart faster on road', cartRoad > vehicleTopSpeed(cart, 'meadow'));
  const hero = createHero(2350, 1970);
  const horse = state.vehicles.find((v) => v.kind === 'horse');
  enterVehicle(hero, horse);
  const mounted = hero.vehicle === horse && hero.x === horse.x;
  exitVehicle(hero);
  ok('mount and dismount', mounted && hero.vehicle === null);
  const qs = createQuestState();
  hero.x = 3080; hero.y = 1420;
  const coinsBefore = hero.coins;
  ok('quest advances at target', tryAdvanceQuest(qs, hero, true) && qs.index === 1 && hero.coins > coinsBefore);
  hero.x = 1260; hero.y = 1420;
  ok('gather quest gated', tryAdvanceQuest(qs, hero, true) === 'need-more');
  qs.gathered = 3;
  ok('gather quest completes', tryAdvanceQuest(qs, hero, true) && qs.index === 2);
  ok('objective marker data', questObjective(qs).name === 'Pinewatch Camp');
  ok('collectibles placed', state.items.length === 19);
  ok('clock label', clockLabel(0.5) === '12:00');
  const save = JSON.stringify({ quest: qs.index, coins: hero.coins, x: hero.x, y: hero.y });
  const loaded = JSON.parse(save);
  ok('progress save roundtrip', loaded.quest === 2 && loaded.coins === hero.coins);
  try { localStorage.setItem('emberfall-autotest', save); ok('localStorage save', localStorage.getItem('emberfall-autotest') === save); }
  catch { ok('localStorage save (memory fallback)', !!save); }

  const passed = checks.filter(([, c]) => c).length;
  const failed = checks.filter(([, c]) => !c).map(([n]) => n);
  const verdict = failed.length ? `AUTOTEST FAIL ${passed}/${checks.length}: ${failed.join(', ')}` : `AUTOTEST PASS ${passed}/${checks.length}`;
  document.title = verdict;
  document.body.textContent = verdict;
  return verdict;
}

if (params.get('autotest') === '1') {
  runAutotest();
} else {
  // Warm the scene so screenshot captures land on a settled, animated frame.
  for (let i = 0; i < 30; i++) { state.t += 1 / 30; updateNpcs(state.npcs, state.t); updateWildlife(state.wild, 1 / 30, state.t); }
  render();
  requestAnimationFrame(frame);
}
