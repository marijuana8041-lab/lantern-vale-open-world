// Lantern Vale — a small open world you cross on foot or by lantern cart.
// One valley, five landmarks, a chain of deliveries before nightfall.
import { sfx } from './audio.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 3600, H = 2600;
const shot = new URLSearchParams(location.search).get('shot');
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const LANDMARKS = [
  { id: 'market', name: 'Ember Market', x: 700, y: 1900, color: '#e07840' },
  { id: 'windmill', name: 'Windmill Hill', x: 900, y: 650, color: '#d9c27a' },
  { id: 'shrine', name: 'Pine Shrine', x: 1900, y: 500, color: '#7ab87a' },
  { id: 'harbor', name: 'Tide Harbor', x: 3050, y: 2050, color: '#5a9ec9' },
  { id: 'lighthouse', name: 'Lantern Lighthouse', x: 3150, y: 450, color: '#e8e3d0' },
];
const QUESTS = [
  { from: 'market', to: 'windmill', text: 'Carry flour lanterns to Windmill Hill' },
  { from: 'windmill', to: 'shrine', text: 'Take pine incense to the Pine Shrine' },
  { from: 'shrine', to: 'harbor', text: 'Bring shrine salt down to Tide Harbor' },
  { from: 'harbor', to: 'lighthouse', text: 'Deliver lamp oil to the Lighthouse before dark' },
];
const trees = [], rocks = [], flowers = [], houses = [], npcs = [], fireflies = [];
for (let i = 0; i < 420; i++) trees.push({ x: rnd() * W, y: rnd() * H, s: .7 + rnd() * .8, pine: rnd() > .45 });
for (let i = 0; i < 90; i++) rocks.push({ x: rnd() * W, y: rnd() * H, s: .5 + rnd() });
for (let i = 0; i < 500; i++) flowers.push({ x: rnd() * W, y: rnd() * H, c: ['#e88bb0', '#f2d06b', '#b49ae0', '#ffffff'][i % 4] });
for (const lm of LANDMARKS) for (let i = 0; i < 6; i++)
  houses.push({ x: lm.x + (rnd() - .5) * 520, y: lm.y + (rnd() - .5) * 420, w: 70 + rnd() * 50, c: ['#c96f4a', '#a85f7a', '#5f7fa8', '#7a9a5f'][i % 4] });
const NPC_LINES = ['The cart is faster on the road!', 'Fireflies gather near the shrine.', 'Night falls fast in the vale.', 'Follow the golden marker, courier.', 'Lovely lanterns you carry!'];
for (let i = 0; i < 14; i++) { const lm = LANDMARKS[i % 5]; npcs.push({ x: lm.x + (rnd() - .5) * 400, y: lm.y + (rnd() - .5) * 320, a: rnd() * 6.28, c: ['#d96a6a', '#6a8ad9', '#6ad98a', '#d9b46a'][i % 4], line: NPC_LINES[i % 5], t: rnd() * 9 }); }
for (let i = 0; i < 60; i++) fireflies.push({ x: rnd() * W, y: rnd() * H, p: rnd() * 6.28 });
const state = { screen: 'title', t: 0, day: 0.32, px: 700, py: 2050, face: 1, walk: 0, stamina: 1,
  cart: { x: 820, y: 1980, a: 0 }, driving: false, quest: 0, carrying: false, coins: 0, msg: '', msgT: 0, done: false, time: 0 };
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (['arrowup', 'arrowdown', ' '].includes(e.key.toLowerCase())) e.preventDefault(); onKey(e.key.toLowerCase()); });
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('pointerdown', () => { if (state.screen === 'title') start(); else if (state.done) location.reload(); });
function say(m) { state.msg = m; state.msgT = 4; statusEl.textContent = m; }
function start() { state.screen = 'play'; say(QUESTS[0].text + ' — press E at Ember Market to pick up.'); }
function onKey(k) {
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) start();
  if (k === 'r') location.reload();
  if (k !== 'e' || state.screen !== 'play') return;
  if (state.driving) { state.driving = false; state.px = state.cart.x + 40; say('You hop off the lantern cart.'); sfx.cart(); return; }
  const q = QUESTS[state.quest];
  if (q) {
    const from = LANDMARKS.find(l => l.id === q.from), to = LANDMARKS.find(l => l.id === q.to);
    if (!state.carrying && Math.hypot(state.px - from.x, state.py - from.y) < 150) {
      state.carrying = true; sfx.pickup(); say('Picked up! Deliver to ' + to.name + ' — follow the golden marker.'); return;
    }
    if (state.carrying && Math.hypot(state.px - to.x, state.py - to.y) < 150) {
      state.carrying = false; state.quest++; state.coins += 25; sfx.quest();
      if (state.quest >= QUESTS.length) { state.done = true; sfx.win(); say('The lighthouse blazes! The whole vale is lit. You win!'); }
      else say('Delivered! +25 coins. Next: ' + QUESTS[state.quest].text);
      return;
    }
  }
  if (Math.hypot(state.px - state.cart.x, state.py - state.cart.y) < 90) { state.driving = true; sfx.cart(); say('Driving the lantern cart — WASD to steer, E to hop off.'); return; }
  for (const n of npcs) if (Math.hypot(state.px - n.x, state.py - n.y) < 70) { say('“' + n.line + '”'); return; }
}
function update(dt) {
  state.t += dt;
  if (state.screen !== 'play' || state.done) return;
  state.time += dt; state.day = Math.min(1, 0.32 + state.time / 420);
  if (state.msgT > 0) state.msgT -= dt;
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dy = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
  const sprint = keys['shift'] && state.stamina > 0.02;
  if (sprint && (dx || dy)) state.stamina = Math.max(0, state.stamina - dt * .3);
  else state.stamina = Math.min(1, state.stamina + dt * .18);
  const speed = state.driving ? 460 : sprint ? 330 : 205;
  if (dx || dy) { state.face = dx < 0 ? -1 : dx > 0 ? 1 : state.face; state.walk += dt * (state.driving ? 4 : 10); }
  state.px = Math.max(40, Math.min(W - 40, state.px + dx * speed * dt));
  state.py = Math.max(40, Math.min(H - 40, state.py + dy * speed * dt));
  if (state.driving) { state.cart.x = state.px; state.cart.y = state.py; if (dx || dy) state.cart.a = Math.atan2(dy, dx); }
  for (const n of npcs) { n.t += dt; n.x += Math.cos(n.a) * 22 * dt; n.y += Math.sin(n.a) * 22 * dt; if (n.t > 4) { n.t = 0; n.a = Math.random() * 6.28; } }
}
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();
function drawPerson(x, y, color, bob, face, isPlayer) {
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 26, 20, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a4a6b'; ctx.fillRect(x - 13, y + 4 + Math.abs(bob) * .4, 10, 22); ctx.fillRect(x + 3, y + 4 + Math.abs(bob) * .4, 10, 22);
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - 17, y - 30 + bob * .3, 34, 40, 10); ctx.fill();
  ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(x, y - 44 + bob * .3, 15, 0, 7); ctx.fill();
  ctx.fillStyle = isPlayer ? '#c94a4a' : '#5a4632'; ctx.beginPath(); ctx.arc(x, y - 50 + bob * .3, 16, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 18, y - 52 + bob * .3, 36, 6);
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(x + face * 6, y - 43 + bob * .3, 2.6, 0, 7); ctx.fill();
}
function drawCart(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 26, 52, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-46, -24, 92, 48, 10); ctx.fill();
  ctx.fillStyle = '#a8743f'; ctx.beginPath(); ctx.roundRect(-46, -24, 92, 16, 8); ctx.fill();
  ctx.fillStyle = '#333'; for (const [wx, wy] of [[-30, 28], [30, 28], [-30, -28], [30, -28]]) { ctx.beginPath(); ctx.arc(wx, wy, 13, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, -52); ctx.stroke();
  const rg = ctx.createRadialGradient(30, -58, 2, 30, -58, 70); rg.addColorStop(0, 'rgba(255,225,140,.9)'); rg.addColorStop(1, 'rgba(255,225,140,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(30, -58, 70, 0, 7); ctx.fill();
  ctx.font = '26px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', 30, -48);
  if (state.driving) drawPerson(0, -6, '#e8a33d', 0, 1, true);
  ctx.restore();
}
function draw() {
  const vw = canvas.width, vh = canvas.height;
  const camX = Math.max(0, Math.min(W - vw, state.px - vw / 2));
  const camY = Math.max(0, Math.min(H - vh, state.py - vh / 2));
  const night = state.day;
  const g = ctx.createLinearGradient(0, 0, 0, vh);
  g.addColorStop(0, night > .8 ? '#1d2b33' : '#79b264'); g.addColorStop(1, night > .8 ? '#16222a' : '#5d9a52');
  ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  ctx.save(); ctx.translate(-camX, -camY);
  ctx.strokeStyle = '#5a9ec9'; ctx.lineWidth = 90; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(1500, -50); ctx.bezierCurveTo(1700, 700, 1300, 1400, 2100, 2000); ctx.bezierCurveTo(2500, 2350, 2900, 2400, 3300, 2650); ctx.stroke();
  ctx.fillStyle = '#6db3d9'; ctx.beginPath(); ctx.ellipse(3050, 2250, 420, 200, 0, 0, 7); ctx.fill();
  const route = LANDMARKS;
  ctx.strokeStyle = '#c9b083'; ctx.lineWidth = 46; ctx.beginPath();
  route.forEach((l, i) => i ? ctx.lineTo(l.x, l.y) : ctx.moveTo(l.x, l.y)); ctx.stroke();
  ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 4; ctx.setLineDash([26, 22]); ctx.beginPath();
  route.forEach((l, i) => i ? ctx.lineTo(l.x, l.y) : ctx.moveTo(l.x, l.y)); ctx.stroke(); ctx.setLineDash([]);
  for (const f of flowers) { ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill(); }
  for (const r of rocks) { ctx.fillStyle = '#8b8f94'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 26 * r.s, 18 * r.s, 0, 0, 7); ctx.fill(); }
  for (const h of houses) {
    ctx.fillStyle = '#e8dcc4'; ctx.fillRect(h.x - h.w / 2, h.y - 30, h.w, 60);
    ctx.fillStyle = h.c; ctx.beginPath(); ctx.moveTo(h.x - h.w / 2 - 8, h.y - 28); ctx.lineTo(h.x, h.y - 78); ctx.lineTo(h.x + h.w / 2 + 8, h.y - 28); ctx.fill();
    ctx.fillStyle = night > .65 ? '#ffd97a' : '#5a4632'; ctx.fillRect(h.x - 9, h.y - 6, 18, 36);
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(lm.x, lm.y + 46, 90, 22, 0, 0, 7); ctx.fill();
    if (lm.id === 'lighthouse') {
      ctx.fillStyle = '#f2ede0'; ctx.fillRect(lm.x - 26, lm.y - 190, 52, 230);
      ctx.fillStyle = '#c94a4a'; ctx.fillRect(lm.x - 26, lm.y - 150, 52, 34); ctx.fillRect(lm.x - 26, lm.y - 80, 52, 34);
      if (state.done || night > .6) { const rg = ctx.createRadialGradient(lm.x, lm.y - 205, 4, lm.x, lm.y - 205, 340); rg.addColorStop(0, 'rgba(255,230,150,.85)'); rg.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(lm.x, lm.y - 205, 340, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(lm.x, lm.y - 205, 20, 0, 7); ctx.fill();
    } else if (lm.id === 'windmill') {
      ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.moveTo(lm.x - 42, lm.y + 44); ctx.lineTo(lm.x - 20, lm.y - 110); ctx.lineTo(lm.x + 20, lm.y - 110); ctx.lineTo(lm.x + 42, lm.y + 44); ctx.fill();
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 9;
      for (let i = 0; i < 4; i++) { const a = state.t * .7 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(lm.x, lm.y - 110); ctx.lineTo(lm.x + Math.cos(a) * 105, lm.y - 110 + Math.sin(a) * 105); ctx.stroke(); }
    } else if (lm.id === 'shrine') {
      ctx.fillStyle = '#b03a3a'; ctx.fillRect(lm.x - 80, lm.y - 120, 160, 16); ctx.fillRect(lm.x - 64, lm.y - 88, 128, 12);
      ctx.fillRect(lm.x - 58, lm.y - 120, 16, 164); ctx.fillRect(lm.x + 42, lm.y - 120, 16, 164);
    } else if (lm.id === 'harbor') {
      ctx.fillStyle = '#8a6a42'; ctx.fillRect(lm.x - 150, lm.y + 30, 300, 26);
      ctx.fillStyle = '#a85f3a'; ctx.beginPath(); ctx.moveTo(lm.x - 70, lm.y + 95); ctx.lineTo(lm.x + 80, lm.y + 95); ctx.lineTo(lm.x + 45, lm.y + 140); ctx.lineTo(lm.x - 40, lm.y + 140); ctx.fill();
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lm.x, lm.y + 95); ctx.lineTo(lm.x, lm.y - 30); ctx.stroke();
      ctx.fillStyle = '#f2ede0'; ctx.beginPath(); ctx.moveTo(lm.x, lm.y - 30); ctx.lineTo(lm.x + 62, lm.y + 80); ctx.lineTo(lm.x, lm.y + 80); ctx.fill();
    } else {
      for (let i = -1; i <= 1; i++) { ctx.fillStyle = '#8a6a42'; ctx.fillRect(lm.x + i * 110 - 44, lm.y - 10, 88, 54); ctx.fillStyle = ['#e07840', '#c94a7a', '#4a8ac9'][i + 1]; ctx.beginPath(); ctx.moveTo(lm.x + i * 110 - 54, lm.y - 8); ctx.lineTo(lm.x + i * 110, lm.y - 62); ctx.lineTo(lm.x + i * 110 + 54, lm.y - 8); ctx.fill(); }
    }
    ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,26,20,.55)'; const tw = ctx.measureText(lm.name).width + 24;
    ctx.beginPath(); ctx.roundRect(lm.x - tw / 2, lm.y + 58, tw, 38, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(lm.name, lm.x, lm.y + 85);
  }
  for (const t of trees) {
    if (t.x < camX - 80 || t.x > camX + vw + 80 || t.y < camY - 120 || t.y > camY + vh + 80) continue;
    ctx.fillStyle = '#6a4a2e'; ctx.fillRect(t.x - 5 * t.s, t.y, 10 * t.s, 26 * t.s);
    if (t.pine) { ctx.fillStyle = '#2e6b3e'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(t.x - (44 - i * 11) * t.s, t.y + 6 - i * 30 * t.s); ctx.lineTo(t.x, t.y - (58 + i * 28) * t.s); ctx.lineTo(t.x + (44 - i * 11) * t.s, t.y + 6 - i * 30 * t.s); ctx.fill(); } }
    else { ctx.fillStyle = '#3f8a4e'; ctx.beginPath(); ctx.arc(t.x, t.y - 34 * t.s, 40 * t.s, 0, 7); ctx.fill(); ctx.fillStyle = '#55a868'; ctx.beginPath(); ctx.arc(t.x - 16 * t.s, t.y - 50 * t.s, 26 * t.s, 0, 7); ctx.fill(); }
  }
  for (const n of npcs) drawPerson(n.x, n.y, n.c, Math.sin(state.t * 6 + n.x) * 3, 1);
  drawCart(state.cart.x, state.cart.y, state.cart.a);
  const q = QUESTS[state.quest];
  if (q && state.screen === 'play' && !state.done) {
    const target = LANDMARKS.find(l => l.id === (state.carrying ? q.to : q.from));
    const bob = Math.sin(state.t * 4) * 10;
    ctx.fillStyle = '#ffd23e'; ctx.strokeStyle = '#8a6a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(target.x, target.y - 150 + bob); ctx.lineTo(target.x - 26, target.y - 205 + bob); ctx.lineTo(target.x + 26, target.y - 205 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', target.x, target.y - 215 + bob);
  }
  if (!state.driving) drawPerson(state.px, state.py, '#e8a33d', Math.sin(state.walk) * 5, state.face, true);
  if (state.carrying) { ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', state.px + 30, state.py - 46 + Math.sin(state.t * 5) * 4); }
  if (night > .55) for (const f of fireflies) { const a = .35 + .65 * Math.abs(Math.sin(state.t * 2 + f.p)); ctx.fillStyle = `rgba(255,240,150,${a})`; ctx.beginPath(); ctx.arc(f.x + Math.sin(state.t + f.p) * 30, f.y + Math.cos(state.t * .8 + f.p) * 20, 3.4, 0, 7); ctx.fill(); }
  ctx.restore();
  if (night > .5) { ctx.fillStyle = `rgba(24,28,64,${(night - .5) * .55})`; ctx.fillRect(0, 0, vw, vh); }
  drawHUD(vw, vh);
  if (state.screen === 'title') drawTitle(vw, vh);
  if (state.done) drawWin(vw, vh);
}
function drawHUD(vw, vh) {
  if (state.screen !== 'play') return;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(16,22,18,.72)'; ctx.beginPath(); ctx.roundRect(16, 16, 500, 96, 14); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 21px system-ui';
  const q = QUESTS[state.quest];
  ctx.fillText(state.done ? '🏮 The vale is lit!' : `Quest ${Math.min(state.quest + 1, 4)}/4 — ${state.carrying ? 'deliver to ' + LANDMARKS.find(l => l.id === q.to).name : 'pick up at ' + LANDMARKS.find(l => l.id === q.from).name}`, 32, 48);
  ctx.fillStyle = '#fff'; ctx.font = '18px system-ui';
  ctx.fillText(q && !state.done ? q.text : 'Every lantern delivered before dark.', 32, 76);
  ctx.fillText(`🪙 ${state.coins}   ${state.driving ? '🛒 driving' : '🚶 on foot'}   ${state.day > .85 ? '🌙 night' : state.day > .6 ? '🌆 dusk' : '☀️ day'}`, 32, 100);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.roundRect(16, 122, 180, 12, 6); ctx.fill();
  ctx.fillStyle = '#8ad96a'; ctx.beginPath(); ctx.roundRect(16, 122, 180 * state.stamina, 12, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '15px system-ui';
  ctx.fillText('WASD move · Shift sprint · E interact / cart · R restart', 16, vh - 18);
  if (state.msg && state.msgT > 0) {
    ctx.font = 'bold 21px system-ui'; const w = ctx.measureText(state.msg).width + 44;
    ctx.fillStyle = 'rgba(16,22,18,.82)'; ctx.beginPath(); ctx.roundRect(vw / 2 - w / 2, vh - 86, w, 46, 12); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.fillText(state.msg, vw / 2, vh - 56); ctx.textAlign = 'left';
  }
  const mw = 230, mh = 168, mx = vw - mw - 16, my = 16;
  ctx.fillStyle = 'rgba(24,38,28,.85)'; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 12); ctx.fill();
  ctx.strokeStyle = '#c9b083'; ctx.lineWidth = 3; ctx.beginPath();
  LANDMARKS.forEach((l, i) => { const x = mx + l.x / W * mw, y = my + l.y / H * mh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.stroke();
  for (const l of LANDMARKS) { ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(mx + l.x / W * mw, my + l.y / H * mh, 6, 0, 7); ctx.fill(); }
  if (q && !state.done) { const t = LANDMARKS.find(l => l.id === (state.carrying ? q.to : q.from)); ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(mx + t.x / W * mw, my + t.y / H * mh, 9 + Math.sin(state.t * 5) * 2, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(mx + state.px / W * mw, my + state.py / H * mh, 7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.fillText('LANTERN VALE', mx + 12, my + 22);
}
function drawTitle(vw, vh) {
  ctx.fillStyle = 'rgba(14,20,26,.45)'; ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center';
  ctx.font = '64px system-ui'; ctx.fillText('🏮', vw / 2, vh / 2 - 150);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 72px Georgia, serif'; ctx.fillText('Lantern Vale', vw / 2, vh / 2 - 70);
  ctx.font = '24px system-ui'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Cross the open valley on foot or by lantern cart.', vw / 2, vh / 2 - 28);
  ctx.fillText('Deliver four lanterns — market, windmill, shrine, harbor — and light the lighthouse before dark.', vw / 2, vh / 2 + 6);
  ctx.fillStyle = '#e8a33d'; ctx.beginPath(); ctx.roundRect(vw / 2 - 150, vh / 2 + 44, 300, 58, 16); ctx.fill();
  ctx.fillStyle = '#23180a'; ctx.font = 'bold 26px system-ui'; ctx.fillText('▶  Start the route', vw / 2, vh / 2 + 82);
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '18px system-ui';
  ctx.fillText('WASD / arrows move · Shift sprint · E pick up, deliver, drive the cart', vw / 2, vh / 2 + 140);
}
function drawWin(vw, vh) {
  ctx.fillStyle = 'rgba(14,20,40,.5)'; ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center'; ctx.font = '72px system-ui'; ctx.fillText('🗼🏮✨', vw / 2, vh / 2 - 90);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 58px Georgia, serif'; ctx.fillText('The Vale Is Lit!', vw / 2, vh / 2);
  ctx.font = '24px system-ui'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`All four deliveries done in ${Math.floor(state.time / 60)}:${String(Math.floor(state.time % 60)).padStart(2, '0')} · 🪙 ${state.coins} coins`, vw / 2, vh / 2 + 48);
  ctx.fillText('Press R to walk the route again.', vw / 2, vh / 2 + 92);
}
if (shot === 'play') { start(); state.px = 1500; state.py = 1250; state.carrying = true; state.quest = 1; state.coins = 25; state.day = .55; state.cart.x = 1620; state.cart.y = 1330; say('Picked up! Deliver to Pine Shrine — follow the golden marker.'); }
if (shot === 'map') { start(); state.px = 3050; state.py = 700; state.carrying = true; state.quest = 3; state.coins = 75; state.day = .78; state.driving = true; state.cart.x = state.px; state.cart.y = state.py; say('Driving the lantern cart — WASD to steer, E to hop off.'); }
if (shot === 'end') { start(); state.px = 3000; state.py = 650; state.quest = 4; state.coins = 100; state.day = .95; state.done = true; state.time = 312; }
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
statusEl.textContent = 'Lantern Vale: press Enter to start.';
