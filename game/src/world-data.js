// Emberfall Vale world data: five biomes, twelve named landmarks, roads, river and lake.
export const WORLD_W = 4800;
export const WORLD_H = 3600;
export const TITLE = 'Emberfall Vale';
export const SUBTITLE = '5 Biomes · 12 Landmarks · 9 Quests · Horse, Cart & Sailboat';

export const BIOMES = {
  meadow: { name: 'Ember Meadow', ground: '#7fae56', ground2: '#93bd63', speck: '#6b9a48' },
  pine: { name: 'Pinewatch Forest', ground: '#4d7d4a', ground2: '#5b8a52', speck: '#3d6a3e' },
  desert: { name: 'Cinder Dunes', ground: '#dfb96f', ground2: '#ecc987', speck: '#cda356' },
  snow: { name: 'Frostcap Peaks', ground: '#dfe9ef', ground2: '#eef4f7', speck: '#c3d4de' },
  marsh: { name: 'Mirelight Marsh', ground: '#6f9a6a', ground2: '#7fae77', speck: '#59855c' },
};

export function biomeAt(x, y) {
  if (y < 700) return 'snow';
  if (x > 3350 && y > 2050) return 'desert';
  if (x < 1650 && y > 2250) return 'marsh';
  if (x < 1750 && y < 1950) return 'pine';
  return 'meadow';
}

export const LAKE = { x: 950, y: 2980, rx: 780, ry: 470 };
export const RIVER = [
  [3350, 420], [3050, 820], [2720, 1180], [2380, 1520],
  [2050, 1920], [1720, 2320], [1400, 2680], [1150, 2920],
];

export const LANDMARKS = [
  { id: 'town', name: 'Lantern Town', kind: 'town', x: 2350, y: 1850, icon: '⌂' },
  { id: 'keep', name: 'Emberfall Keep', kind: 'castle', x: 3080, y: 1420, icon: '♜' },
  { id: 'sunspire', name: 'Sunspire Tower', kind: 'tower', x: 3920, y: 1020, icon: '▲' },
  { id: 'dock', name: 'Mirelight Dock', kind: 'dock', x: 1580, y: 2720, icon: '⚓' },
  { id: 'frostgate', name: 'Frostgate Pass', kind: 'gate', x: 3380, y: 500, icon: '❄' },
  { id: 'mine', name: 'Cinder Mine', kind: 'mine', x: 4180, y: 2420, icon: '⛏' },
  { id: 'shrine', name: 'Willow Shrine', kind: 'shrine', x: 1260, y: 1420, icon: '✿' },
  { id: 'lighthouse', name: 'Gullrock Lighthouse', kind: 'lighthouse', x: 600, y: 2980, icon: '✦' },
  { id: 'camp', name: 'Pinewatch Camp', kind: 'camp', x: 760, y: 960, icon: '⛺' },
  { id: 'bazaar', name: 'Dune Bazaar', kind: 'bazaar', x: 3980, y: 3080, icon: '☀' },
  { id: 'mill', name: 'Bramble Mill', kind: 'mill', x: 1980, y: 2380, icon: '✳' },
  { id: 'observatory', name: 'Starfall Observatory', kind: 'observatory', x: 2760, y: 760, icon: '★' },
];
export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Houses cluster around settlements; offsets are shared by render and collision flavour.
export const HOUSE_OFFSETS = [
  [-150, -70], [-70, -120], [30, -130], [130, -80], [-170, 30], [160, 20],
  [-110, 110], [90, 120], [0, -40], [-40, 60], [190, -150], [-210, -140],
];
export const HOUSE_COLORS = ['#f2d8a7', '#f6c6a5', '#e8e3c8', '#f3b8b0', '#d9e6c3', '#f7e3b4'];
export const ROOF_COLORS = ['#b5523c', '#9c4a5a', '#c46a3a', '#7a5a8c', '#a63d40', '#8c5a2b'];

export function collectibleSpots() {
  const spots = [];
  const starfruit = [[1050, 1250], [1420, 1580], [900, 1080], [1650, 1250], [1180, 1720], [700, 1350]];
  starfruit.forEach(([x, y], i) => spots.push({ kind: 'starfruit', x, y, taken: false, id: 'sf' + i }));
  const coins = [[2600, 1720], [2900, 1550], [2100, 2050], [1800, 2450], [3600, 1300], [4100, 2000], [3300, 2550], [1500, 1900]];
  coins.forEach(([x, y], i) => spots.push({ kind: 'coin', x, y, taken: false, id: 'cn' + i }));
  const stones = [[2760, 900], [3920, 1180], [3380, 640], [600, 3120], [4180, 2580]];
  stones.forEach(([x, y], i) => spots.push({ kind: 'lore', x, y, taken: false, id: 'lr' + i }));
  return spots;
}

export const LORE_LINES = [
  'Lore stone: the vale was lit by one ember, carried by a courier.',
  'Lore stone: Sunspire watches the dunes; Frostgate watches the snow.',
  'Lore stone: every road in Emberfall leads to a lantern.',
  'Lore stone: Gullrock light has never gone out. Not once.',
  'Lore stone: the festival begins when the ninth quest ends.',
];

export function clockLabel(dayT) {
  const mins = Math.floor(dayT * 24 * 60) % (24 * 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
export function phaseName(dayT) {
  if (dayT < 0.22) return 'Night';
  if (dayT < 0.32) return 'Dawn';
  if (dayT < 0.68) return 'Day';
  if (dayT < 0.8) return 'Dusk';
  return 'Night';
}
