// Named villagers with dialogue, plus wandering wildlife: deer, birds and fish.
export const NPC_DATA = [
  ['Mayor Tamsin', 'town', '#c94f6d', 'Wren! The Keep parcel first — the dashed route on your map shows the road.'],
  ['Baker Odo', 'town', '#e0a458', 'Fresh ember buns! Ride the cart, it flies on good roads.'],
  ['Captain Rusk', 'keep', '#5b7fb8', 'From the Keep you can see Sunspire east and Frostgate north.'],
  ['Sister Willow', 'shrine', '#7fb069', 'Starfruit glows gold under the pines. Gather three for the shrine.'],
  ['Shepherd Pell', 'camp', '#a98467', 'I chased a lamb too far. Walk me back toward Lantern Town?'],
  ['Ferrywoman Sable', 'dock', '#4a90a4', 'My sailboat crosses Mirelight Lake. F to board, mind the lighthouse rocks.'],
  ['Miner Joss', 'mine', '#bc6c25', 'Ember ore, still warm. The bazaar pays double for it.'],
  ['Spice Aunt Mira', 'bazaar', '#d1495b', 'Cinder ore and dune spice — the festival will taste of both.'],
  ['Keeper Bram', 'lighthouse', '#457b9d', 'Gullrock light guides every boat home. You sailed well, courier.'],
  ['Astronomer Vale', 'observatory', '#6d597a', 'Starfall tonight. Press M — the whole vale fits on one map.'],
];

export function createNpcs(landmarks) {
  return NPC_DATA.map(([name, at, color, line], i) => {
    const lm = landmarks.find((l) => l.id === at);
    return { name, x: lm.x + 70 + (i % 3) * 36, y: lm.y + 86, homeX: lm.x + 70, homeY: lm.y + 86, color, line, phase: i * 1.7, dir: 1 };
  });
}

export function nearestNpc(npcs, hero, maxDist = 130) {
  let best = null, bd = maxDist;
  for (const n of npcs) { const d = Math.hypot(n.x - hero.x, n.y - hero.y); if (d < bd) { bd = d; best = n; } }
  return best;
}

export function updateNpcs(npcs, t) {
  for (const n of npcs) {
    n.x = n.homeX + Math.sin(t * 0.35 + n.phase) * 46;
    n.y = n.homeY + Math.cos(t * 0.27 + n.phase) * 22;
    n.dir = Math.cos(t * 0.35 + n.phase) >= 0 ? 1 : -1;
  }
}

export function createWildlife(rand) {
  const deer = [], birds = [], fish = [];
  for (let i = 0; i < 16; i++) deer.push({ x: 500 + rand() * 3800, y: 800 + rand() * 2400, a: rand() * 6.28, phase: rand() * 9 });
  for (let i = 0; i < 22; i++) birds.push({ x: rand() * 4800, y: rand() * 3600, a: rand() * 6.28, phase: rand() * 9, h: 30 + rand() * 50 });
  for (let i = 0; i < 18; i++) fish.push({ x: 400 + rand() * 1100, y: 2600 + rand() * 700, a: rand() * 6.28, phase: rand() * 9 });
  return { deer, birds, fish };
}

export function updateWildlife(wild, dt, t) {
  for (const d of wild.deer) { d.a += Math.sin(t * 0.4 + d.phase) * dt * 0.7; d.x += Math.cos(d.a) * 26 * dt; d.y += Math.sin(d.a) * 26 * dt; }
  for (const b of wild.birds) { b.x += Math.cos(b.a) * 85 * dt; b.y += Math.sin(b.a) * 85 * dt; if (b.x < 0) b.x += 4800; if (b.x > 4800) b.x -= 4800; if (b.y < 0) b.y += 3600; if (b.y > 3600) b.y -= 3600; }
  for (const f of wild.fish) { f.a += Math.sin(t + f.phase) * dt; f.x += Math.cos(f.a) * 34 * dt; f.y += Math.sin(f.a) * 34 * dt; }
}

export const NPC_COUNT = NPC_DATA.length;
export function wildlifeCounts(wild) {
  return { deer: wild.deer.length, birds: wild.birds.length, fish: wild.fish.length };
}
