// Three ways to cross the vale: horse on land, cart that loves roads, sailboat on water.
import { moveWithCollision } from './hero.js';
import { onRoad } from './terrain.js';

export function createVehicles() {
  return [
    { kind: 'horse', name: 'Bramble the Horse', x: 2240, y: 2020, angle: -0.4, speed: 0, color: '#8a5a34' },
    { kind: 'cart', name: 'Lantern Cart', x: 2480, y: 1990, angle: 0.3, speed: 0, color: '#b06a35' },
    { kind: 'sailboat', name: 'Mirelight Sailboat', x: 1330, y: 2860, angle: Math.PI, speed: 0, color: '#7a4a2b' },
  ];
}

export function vehicleTopSpeed(vehicle, biome) {
  if (vehicle.kind === 'horse') return biome === 'snow' ? 430 : 545;
  if (vehicle.kind === 'cart') return onRoad(vehicle.x, vehicle.y) ? 505 : 265;
  return 470; // sailboat, wind does the work
}

export function nearestVehicle(vehicles, hero, maxDist = 120) {
  let best = null, bd = maxDist;
  for (const v of vehicles) {
    const d = Math.hypot(v.x - hero.x, v.y - hero.y);
    if (d < bd) { bd = d; best = v; }
  }
  return best;
}

export function enterVehicle(hero, vehicle) {
  hero.vehicle = vehicle;
  hero.x = vehicle.x; hero.y = vehicle.y;
  return vehicle.name;
}

export function exitVehicle(hero) {
  const v = hero.vehicle;
  if (!v) return null;
  hero.vehicle = null;
  hero.x = v.x + Math.cos(v.angle + Math.PI / 2) * 58;
  hero.y = v.y + Math.sin(v.angle + Math.PI / 2) * 58;
  v.speed = 0;
  return v.name;
}

export function updateVehicle(hero, input, dt, biome) {
  const v = hero.vehicle;
  if (!v) return;
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my);
  const top = vehicleTopSpeed(v, biome) * (input.sprint ? 1.22 : 1);
  if (len > 0) {
    mx /= len; my /= len;
    const target = Math.atan2(my, mx);
    let diff = target - v.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    v.angle += diff * Math.min(1, dt * (v.kind === 'sailboat' ? 2.2 : 5));
    v.speed = Math.min(top, v.speed + top * dt * 1.7);
  } else {
    v.speed = Math.max(0, v.speed - top * dt * 1.25);
  }
  moveWithCollision(v, Math.cos(v.angle) * v.speed * dt, Math.sin(v.angle) * v.speed * dt, v.kind);
  hero.x = v.x; hero.y = v.y; hero.angle = v.angle; hero.dir = Math.cos(v.angle) < 0 ? -1 : 1;
  hero.step += dt * v.speed * 0.035;
}

export const VEHICLE_KINDS = ['horse', 'cart', 'sailboat'];
export function vehicleHint(vehicle) {
  if (!vehicle) return 'F near a horse, cart or sailboat to ride';
  if (vehicle.kind === 'cart') return 'Cart: fast on pale roads, slow off them';
  if (vehicle.kind === 'sailboat') return 'Sailboat: water only — steer with WASD';
  return 'Horse: fast everywhere except deep snow';
}
