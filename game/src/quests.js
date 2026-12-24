// Nine-quest story chain: deliveries, gathering, beacons, a rescue and a final lighting.
import { landmarkById } from './world-data.js';

export const QUESTS = [
  { title: 'A Parcel for the Keep', kind: 'deliver', to: 'keep', coins: 30, text: 'Carry Mayor Tamsin\u2019s parcel north-east to Emberfall Keep.' },
  { title: 'Starfruit for the Shrine', kind: 'gather', to: 'shrine', need: 3, coins: 35, text: 'Gather 3 glowing starfruit, then bring them to Willow Shrine.' },
  { title: 'The Lost Shepherd', kind: 'rescue', to: 'camp', coins: 40, text: 'Find shepherd Pell near Pinewatch Camp and lead him home.' },
  { title: 'Light the Sunspire', kind: 'beacon', to: 'sunspire', coins: 45, text: 'Climb the road east and light the Sunspire Tower beacon.' },
  { title: 'Ore from Cinder Mine', kind: 'deliver', to: 'mine', coins: 50, text: 'Collect a crate of ember ore at Cinder Mine in the dunes.' },
  { title: 'Spices for the Bazaar', kind: 'deliver', to: 'bazaar', coins: 55, text: 'Take the ore south to the Dune Bazaar spice merchants.' },
  { title: 'Sail to Gullrock', kind: 'sail', to: 'lighthouse', coins: 65, text: 'Take the Mirelight sailboat across the lake to Gullrock Lighthouse.' },
  { title: 'The Frostgate Bell', kind: 'beacon', to: 'frostgate', coins: 75, text: 'Ride north through snow and ring the Frostgate Pass bell.' },
  { title: 'Emberfall Festival', kind: 'finale', to: 'town', coins: 120, text: 'Return to Lantern Town and light the festival lanterns.' },
];

export function createQuestState() {
  return { index: 0, gathered: 0, done: false, logOpen: false, banner: '', bannerT: 0 };
}
export const currentQuest = (qs) => (qs.done ? null : QUESTS[qs.index]);

export function questObjective(qs) {
  const q = currentQuest(qs);
  if (!q) return null;
  const lm = landmarkById(q.to);
  return { x: lm.x, y: lm.y, name: lm.name, quest: q };
}

export function questProgressText(qs) {
  const q = currentQuest(qs);
  if (!q) return 'All 9 quests complete — the vale is lit!';
  if (q.kind === 'gather') return `Starfruit ${Math.min(qs.gathered, q.need)}/${q.need} · then ${landmarkById(q.to).name}`;
  return `Go to ${landmarkById(q.to).name} · reward ${q.coins} coins`;
}

export function tryAdvanceQuest(qs, hero, interactPressed) {
  const q = currentQuest(qs);
  if (!q || !interactPressed) return null;
  const lm = landmarkById(q.to);
  if (Math.hypot(hero.x - lm.x, hero.y - lm.y) > 185) return null;
  if (q.kind === 'gather' && qs.gathered < q.need) return 'need-more';
  hero.coins += q.coins;
  if (hero.hearts < hero.maxHearts) hero.hearts += 1;
  qs.index += 1; qs.gathered = 0;
  if (qs.index >= QUESTS.length) qs.done = true;
  qs.banner = `Quest complete: ${q.title}  +${q.coins} coins`;
  qs.bannerT = 4;
  return q;
}

export const QUEST_COUNT = QUESTS.length;
export function questsRemaining(qs) { return qs.done ? 0 : QUESTS.length - qs.index; }
