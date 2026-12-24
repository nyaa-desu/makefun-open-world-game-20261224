// Wren the courier: on-foot movement, sprint stamina, dodge hop and terrain rules.
import { WORLD_W, WORLD_H } from './world-data.js';
import { isWater, onBridge, onRoad } from './terrain.js';

export function createHero(x = 2350, y = 1960) {
  return {
    name: 'Wren', x, y, vx: 0, vy: 0, dir: 1, angle: -Math.PI / 2,
    hearts: 5, maxHearts: 5, stamina: 100, coins: 24, hop: 0, step: 0,
    vehicle: null, aimX: x, aimY: y - 100,
  };
}

export function terrainSpeedFactor(hero, biome) {
  if (onRoad(hero.x, hero.y)) return 1.18;
  if (biome === 'snow') return 0.78;
  if (biome === 'marsh') return 0.82;
  if (biome === 'desert') return 0.88;
  return 1;
}

export function canStand(x, y, vehicleKind) {
  if (x < 50 || y < 50 || x > WORLD_W - 50 || y > WORLD_H - 50) return false;
  const water = isWater(x, y);
  if (vehicleKind === 'sailboat') return water || Math.hypot(x - 600, y - 2980) < 190;
  if (water && !onBridge(x, y)) return false;
  return true;
}

export function updateHeroOnFoot(hero, input, dt, biome) {
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my) || 1;
  mx /= len; my /= len;
  const wantSprint = input.sprint && hero.stamina > 1 && (mx || my);
  const speed = (wantSprint ? 355 : 225) * terrainSpeedFactor(hero, biome);
  if (wantSprint) hero.stamina = Math.max(0, hero.stamina - 26 * dt);
  else hero.stamina = Math.min(100, hero.stamina + 17 * dt);
  moveWithCollision(hero, mx * speed * dt, my * speed * dt, null);
  if (mx || my) { hero.angle = Math.atan2(my, mx); hero.dir = mx < 0 ? -1 : 1; hero.step += dt * (wantSprint ? 13 : 9); }
  if (hero.hop > 0) hero.hop = Math.max(0, hero.hop - dt * 2.6);
  return wantSprint;
}

export function moveWithCollision(body, dx, dy, vehicleKind) {
  if (canStand(body.x + dx, body.y, vehicleKind)) body.x += dx;
  if (canStand(body.x, body.y + dy, vehicleKind)) body.y += dy;
}

export function startDodgeHop(hero) {
  if (hero.hop > 0 || hero.stamina < 12) return false;
  hero.hop = 1; hero.stamina -= 12;
  moveWithCollision(hero, Math.cos(hero.angle) * 74, Math.sin(hero.angle) * 74, hero.vehicle?.kind);
  return true;
}

export function heroSummary(hero) {
  return `${hero.name} · ❤️${hero.hearts} · 🪙${hero.coins} · ${hero.vehicle ? hero.vehicle.name : 'on foot'}`;
}
