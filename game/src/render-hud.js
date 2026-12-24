// HUD: hearts, stamina, coins, clock, quest tracker, dialogue, title / pause / win screens.
import { TITLE, SUBTITLE, clockLabel, phaseName } from './world-data.js';
import { CONTROLS_HINT } from './input.js';
import { wrapText } from './minimap.js';

export function panel(ctx, x, y, w, h, fill = 'rgba(27,32,48,0.82)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawTopBar(ctx, state) {
  const { hero, dayT, biomeName, musicOn } = state;
  panel(ctx, 16, 14, 560, 58);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = '24px system-ui';
  let hearts = '';
  for (let i = 0; i < hero.maxHearts; i++) hearts += i < hero.hearts ? '❤️' : '🤍';
  ctx.fillText(hearts, 30, 44);
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(196, 34, 118, 16, 8); ctx.fill();
  ctx.fillStyle = hero.stamina > 25 ? '#7fb069' : '#e86a3c';
  ctx.beginPath(); ctx.roundRect(196, 34, 118 * (hero.stamina / 100), 16, 8); ctx.fill();
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 19px system-ui';
  ctx.fillText(`🪙 ${hero.coins}`, 330, 44);
  ctx.fillText(`${phaseName(dayT) === 'Night' ? '🌙' : phaseName(dayT) === 'Dusk' ? '🌇' : '☀️'} ${clockLabel(dayT)}`, 420, 44);
  panel(ctx, 592, 14, 360, 58);
  ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`📍 ${biomeName}`, 772, 44);
  panel(ctx, 968, 14, 296, 58);
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 17px system-ui';
  ctx.fillText(hero.vehicle ? `${hero.vehicle.kind === 'horse' ? '🐴' : hero.vehicle.kind === 'cart' ? '🛒' : '⛵'} ${hero.vehicle.name}` : '🚶 On foot · F to ride', 1116, 36);
  ctx.font = '14.5px system-ui'; ctx.fillStyle = '#cfd8ea';
  ctx.fillText(musicOn ? '♪ music on (N)' : '♪ music off (N)', 1116, 58);
}

export function drawQuestTracker(ctx, qs, quest, progress, objective, hero) {
  panel(ctx, 16, 86, 430, quest ? 142 : 92);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 16px system-ui';
  ctx.fillText(`📜 QUEST ${Math.min(qs.index + 1, 9)}/9${quest ? ' · ' + quest.kind.toUpperCase() : ''}`, 34, 110);
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(quest ? quest.title : 'Emberfall Festival!', 34, 140);
  ctx.font = '16.5px system-ui'; ctx.fillStyle = '#e8e0cc';
  if (quest) wrapText(ctx, quest.text, 34, 164, 396, 20);
  ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 16px system-ui';
  const dist = objective ? ` · ${Math.round(Math.hypot(objective.x - hero.x, objective.y - hero.y) / 10)}m` : '';
  ctx.fillText(`➤ ${progress}${dist}`, 34, quest ? 210 : 172);
}

export function drawQuestLog(ctx, quests, qs) {
  panel(ctx, 330, 96, 620, 520, 'rgba(27,32,48,0.94)');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('📜 Quest Log — the Emberfall Chain', 362, 136);
  quests.forEach((q, i) => {
    const y = 182 + i * 46;
    const state = i < qs.index || qs.done ? '✅' : i === qs.index ? '➤' : '·';
    ctx.fillStyle = i === qs.index && !qs.done ? '#ffd166' : '#cfd8ea';
    ctx.font = 'bold 19px system-ui';
    ctx.fillText(`${state} ${i + 1}. ${q.title}`, 362, y);
    ctx.font = '15.5px system-ui'; ctx.fillStyle = '#9fb0cc';
    ctx.fillText(`${q.kind} · +${q.coins} coins`, 760, y);
  });
  ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 16px system-ui';
  ctx.fillText('Q to close · follow the dashed gold route', 362, 596);
}

export function drawDialogue(ctx, npc, quest) {
  panel(ctx, 190, 520, 640, 168, 'rgba(255,246,224,0.97)');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = npc.color;
  ctx.beginPath(); ctx.arc(248, 576, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(248, 566, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a20'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(npc.name, 296, 556);
  ctx.font = '18px system-ui'; ctx.fillStyle = '#5a4632';
  wrapText(ctx, `“${npc.line}”`, 296, 590, 500, 24);
  if (quest) {
    ctx.fillStyle = '#8a5a10'; ctx.font = 'bold 16.5px system-ui';
    ctx.fillText(`📜 Task: ${quest.title} — press E at the gold marker`, 222, 656);
  }
}

export function drawBannerAndHints(ctx, state) {
  const { qs, toast, toastT, biomeBanner, biomeBannerT } = state;
  if (biomeBannerT > 0) {
    ctx.globalAlpha = Math.min(1, biomeBannerT);
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10;
    ctx.fillText(biomeBanner, 640, 128);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
  if (qs.bannerT > 0) {
    panel(ctx, 340, 238, 600, 56, 'rgba(120,80,10,0.92)');
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 21px system-ui';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`🎉 ${qs.banner}`, 640, 267);
  }
  if (toastT > 0 && toast) {
    panel(ctx, 390, 646, 500, 46);
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 17px system-ui';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(toast, 640, 670);
  }
  panel(ctx, 16, 676, 700, 34, 'rgba(27,32,48,0.66)');
  ctx.fillStyle = '#e8e0cc'; ctx.font = 'bold 14.5px system-ui';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(CONTROLS_HINT, 30, 694);
}

export function drawTitleScreen(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, 'rgba(27,32,58,0.62)'); g.addColorStop(0.55, 'rgba(27,32,48,0.3)'); g.addColorStop(1, 'rgba(27,32,48,0.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 24px system-ui';
  ctx.fillText('✦  AN OPEN-WORLD COURIER ADVENTURE  ✦', 640, 168);
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 92px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16;
  ctx.fillText(TITLE, 640, 248);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 25px system-ui'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText(SUBTITLE, 640, 316);
  ctx.font = '19px system-ui'; ctx.fillStyle = '#e8e0cc';
  ctx.fillText('Wren the courier must light the vale: 9 quests across meadow, pine forest, dunes, snowcap and marsh.', 640, 358);
  const pulse = 1 + Math.sin(t * 3.4) * 0.03;
  ctx.save(); ctx.translate(640, 452); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath(); ctx.roundRect(-190, -36, 380, 72, 36); ctx.fill();
  ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 27px system-ui';
  ctx.fillText('▶  Click or press Enter to play', 0, 2);
  ctx.restore();
  ctx.font = 'bold 17px system-ui'; ctx.fillStyle = '#cfd8ea';
  ctx.fillText(CONTROLS_HINT, 640, 548);
  ctx.font = '16px system-ui';
  ctx.fillText('Follow the dashed gold route · talk with E · ride horse, cart or sailboat with F · M opens the world map', 640, 582);
}

export function drawPauseAndWin(ctx, mode, state) {
  ctx.fillStyle = 'rgba(18,22,38,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (mode === 'pause') {
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('⏸ Paused', 640, 280);
    ctx.font = 'bold 21px system-ui'; ctx.fillStyle = '#ffd9a0';
    ctx.fillText('P or Esc to resume · M map · Q quest log · N music', 640, 352);
    ctx.font = '18px system-ui'; ctx.fillStyle = '#e8e0cc';
    ctx.fillText(CONTROLS_HINT, 640, 402);
  } else {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px system-ui';
    ctx.fillText('🎆  ALL 9 QUESTS COMPLETE  🎆', 640, 196);
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText('The Vale Is Lit!', 640, 272);
    ctx.font = 'bold 23px system-ui'; ctx.fillStyle = '#ffd9a0';
    ctx.fillText(`Wren lit every lantern from Frostgate to Gullrock · 🪙 ${state.hero.coins} coins · ❤️ ${state.hero.hearts}`, 640, 348);
    ctx.font = '19px system-ui'; ctx.fillStyle = '#e8e0cc';
    ctx.fillText('Keep exploring the five biomes, or press R to start a new delivery run.', 640, 402);
    ctx.fillStyle = '#c94f6d';
    ctx.beginPath(); ctx.roundRect(470, 446, 340, 64, 32); ctx.fill();
    ctx.fillStyle = '#fff6e0'; ctx.font = 'bold 24px system-ui';
    ctx.fillText('▶  Keep exploring', 640, 479);
  }
}

export function drawVignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(20,16,30,0)');
  g.addColorStop(1, 'rgba(20,16,30,0.34)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
