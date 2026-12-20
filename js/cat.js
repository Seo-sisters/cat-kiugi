// 코큰이의 위치, 포즈, 움직임, 화면 이동
const $ = s => document.querySelector(s);
const pick = a => a[Math.floor(Math.random() * a.length)];
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const rand = (a, b) => a + Math.random() * (b - a);
const POSES = ['sit', 'blink', 'curious', 'walk1', 'walk2', 'eat', 'drink', 'happy', 'sleep', 'scratch', 'reach', 'belly', 'stretch', 'groom', 'run', 'jump', 'window', 'loaf', 'knead', 'chin', 'hold', 'sad', 'turn', 'front', 'front34', 'back34', 'back', 'ill', 'shock', 'wet'];
const TALL = { sleep: .62, ill: .62, front: .9, front34: .9, back: .92, back34: .84, shock: .88, loaf: .66, belly: .78, run: .76, stretch: .88, scratch: .94, hold: .9, window: .9 }; // 말풍선 높이
const SIZE = 330, RW = 1402, RH = 1026;
// 방마다 걸을 수 있는 바닥과 자리
const ROOMS = {
  living: { name: '거실', min: 505, max: 890, size: 1, depth: y => lerp(.56, 1.02, (y - 490) / 390),
    left: y => y > 780 ? 300 : lerp(550, 470, (y - 500) / 280), right: y => lerp(930, 1190, (y - 500) / 340),
    bed: [610, 545], window: [740, 515], center: [700, 800], door: [1150, 800],
    glints: [[1060, 700], [420, 780], [1230, 790], [560, 620], [900, 560], [800, 870], [240, 780], [330, 500], [1150, 620]] },
  my: { name: '내 방', min: 650, max: 900, size: .95, depth: y => lerp(.66, 1.02, (y - 620) / 280),
    left: y => lerp(490, 320, (y - 640) / 260), right: y => lerp(790, 860, (y - 640) / 260),
    bed: [840, 800], window: [735, 665], center: [600, 800], door: [380, 880],
    glints: [[200, 480], [530, 600], [705, 560], [790, 720], [420, 850], [960, 470], [1200, 760], [190, 700], [880, 940]] }
};
let room = 'living';
const here = () => ROOMS[room], depth = y => here().depth(y) * here().size;
const floor = { left: y => here().left(y), right: y => here().right(y) };
const SPOT = { food: [1010, 880], water: [1165, 845], toilet: [985, 535], get bed() { return here().bed; }, get window() { return here().window; }, get center() { return here().center; } };
const cat = { x: 700, y: 800, flip: 1, pose: 'sit', goal: null, speed: 130, step: 0, blinkIn: 3, blink: 0, perch: null, hidden: false, big: 1 };
let K = 1, camX = null, pointerDown = false;
const clampFloor = (x, y) => { y = Math.max(here().min, Math.min(here().max, y)); return [Math.max(floor.left(y), Math.min(floor.right(y), x)), y]; };

const catScale = () => (cat.perch ? cat.perch.k : depth(cat.y)) * cat.big;
function setPose(p) { cat.pose = p; }
function setAct(a) { const c = $('#cat'); c.dataset.act = ''; void c.offsetWidth; c.dataset.act = a || ''; }
function drawCat() {
  const shown = cat.pose === 'sit' && cat.blink > 0 ? 'blink' : cat.pose === 'walk' ? (cat.way || (Math.floor(cat.step) % 2 ? 'walk2' : cat.speed >= 450 ? 'run' : 'walk1')) : cat.pose;
  const el = $('#cat'), k = catScale(), bob = cat.pose === 'walk' ? Math.abs(Math.sin(cat.step * Math.PI)) * -8 : 0;
  if (el.dataset.pose !== shown) { el.querySelectorAll('img').forEach(i => i.classList.toggle('on', i.dataset.p === shown)); el.dataset.pose = shown; }
  el.style.transform = `translate(${cat.x - SIZE / 2}px,${cat.y - SIZE * .94}px) scale(${k})`;
  el.style.zIndex = cat.front || Math.round(cat.y); el.style.opacity = cat.hidden ? 0 : 1;
  el.querySelector('.flip').style.transform = `translateY(${bob}px) rotate(${cat.pose === 'walk' && cat.way ? Math.sin(cat.step * Math.PI) * 2.5 : 0}deg) scaleX(${cat.pose === 'walk' && /^(front|back)$/.test(cat.way) ? (Math.floor(cat.step) % 2 ? 1 : -1) : cat.flip})`;
  const b = $('#bubble');
  b.style.left = cat.x + 55 * k * cat.flip + 'px'; b.style.top = cat.y - SIZE * k * (TALL[cat.pose] || .86) + 'px';
}
function camera(dt) {
  const w = innerWidth, h = innerHeight; K = Math.max(w / RW, h / RH);
  const over = RW * K - w, want = Math.max(0, Math.min(over, (cat.look || cat.x) * K - w / 2)); // look: 놀이할 때 비출 곳
  if (camX === null) camX = want; else if (!pointerDown) camX += (want - camX) * Math.min(1, dt * 2.2);
  camX = Math.max(0, Math.min(over, camX));
  const y = (h - RH * K) * .92;
  $('#room').style.transform = `translate(${-camX}px,${y}px) scale(${K})`;
  $('#room').style.setProperty('--up', 1 / K);
  // 말풍선이 화면 밖으로 나가지 않게
  const b = $('#bubble'), half = b.offsetWidth / 2 + 8, sx = parseFloat(b.style.left) * K - camX, fix = Math.max(half, Math.min(w - half, sx)) - sx;
  b.style.setProperty('--fix', fix + 'px');
}
function toRoom(e) { const r = $('#room').getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; }
function onCat(x, y) { const k = catScale(), dx = (x - cat.x) / (SIZE * k), dy = (y - cat.y) / (SIZE * k); return dx > -.42 && dx < .42 && dy > -.86 && dy < .04 ? [dx * cat.flip, dy] : null; }
// 작은 원을 그리며 진짜로 한 바퀴 돌기. 옆, 비스듬, 앞, 뒤 그림을 도는 방향에 맞춰 바꿉니다.
// [포즈, 좌우] 오른쪽부터 시계 방향으로 45도씩
const ROUND = [['walk1', 1], ['front34', 1], ['front', 1], ['front34', -1], ['walk2', -1], ['back34', -1], ['back', 1], ['back34', 1]];
function turnRound(turns = 2, sec = .95, wide = 62) { stopCat(); return new Promise(r => { cat.spin = { t: 0, dur: turns * sec, turns, wide, x: cat.x, y: cat.y, r }; }); }
function endSpin() { const s = cat.spin; if (!s) return; cat.spin = null; cat.x = s.x; cat.y = s.y; cat.flip = 1; setPose('sit'); s.r(); }
function moveCat(dt) {
  if (cat.spin) {
    const s = cat.spin, k = depth(s.y); s.t += dt; const p = Math.min(1, s.t / s.dur), e = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), a = e * .35 * s.turns + p * .65 * s.turns, h = a * Math.PI * 2, near = Math.min(1, s.t * 5, (s.dur - s.t) * 5);
    if (p >= 1) return endSpin(); const [pose, flip] = ROUND[Math.round(a * 8) % 8];
    cat.x = s.x + Math.sin(h) * s.wide * k * near; cat.y = s.y - Math.cos(h) * s.wide * .34 * k * near; setPose(pose); cat.flip = flip; return;
  }
  if (cat.goal) {
    const [gx, gy] = cat.goal, dx = gx - cat.x, dy = gy - cat.y, d = Math.hypot(dx, dy), s = cat.speed * depth(cat.y) * dt;
    if (Math.abs(dx) > 5) cat.flip = dx > 0 ? 1 : -1;
    if (d <= s || d < 2) { cat.x = gx; cat.y = gy; const r = cat.arrive; cat.goal = null; setPose('sit'); r && r(); }
    else { cat.x += dx / d * s; cat.y += dy / d * s; cat.step += dt * (cat.speed > 200 ? 7 : 4.2); cat.pose = 'walk'; const tilt = Math.abs(dy) * 2.2 / (Math.abs(dx) + 1), end = dy > 0 ? 'front' : 'back'; cat.way = tilt > 2.6 ? end : tilt > .9 ? end + '34' : ''; /* 위아래로 걸을 때는 앞모습과 뒷모습 */ }
  }
  cat.blink -= dt; cat.blinkIn -= dt;
  if (cat.blinkIn < 0) { cat.blink = .15; cat.blinkIn = rand(2.5, 6); }
}
// 침대나 소파에 오르고 내리기
async function climb(x, y, k, from) { await goTo(...from, 300); hop(); cat.perch = { k, from }; cat.x = x; cat.y = y; }
function offSofa() { if (cat.perch) { [cat.x, cat.y] = cat.perch.from; cat.perch = null; hop(); } }
function stopCat() { setAct(''); endSpin(); const a = cat.arrive; cat.arrive = null; cat.goal = null; a && a(); }
function goTo(x, y, speed = 150) { stopCat(); offSofa(); return new Promise(r => { cat.goal = [x, y]; cat.speed = speed; cat.arrive = () => { cat.arrive = null; r(); }; }); }
function hop() { const h = $('#cat .hop'); h.classList.remove('jump'); void h.offsetWidth; h.classList.add('jump'); }
// 펄쩍 뛰어 덮치고 앞발로 누르기
function pounce() { hop(); setPose('jump'); const p = ++pounce.n; wait(.36).then(() => { if (p === pounce.n && cat.pose === 'jump') setPose('reach'); }); }
pounce.n = 0;
function say(text, sec = 2.6) { const b = $('#bubble'); b.textContent = text; b.classList.add('on'); say.left = sec; }
function burst(kind, n = 5, x = cat.x, y = cat.y - 130 * depth(cat.y)) {
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.innerHTML = I[kind]; e.className = 'burst';
    e.style.cssText = `left:${x + rand(-80, 80)}px;top:${y + rand(-60, 40)}px;width:${rand(26, 42)}px;animation-delay:${i * .09}s`;
    $('#top').append(e); setTimeout(() => e.remove(), 1900);
  }
}
function place(el, x, y, w) { el.style.left = x + 'px'; el.style.top = y + 'px'; if (w) el.style.width = w + 'px'; el.style.zIndex = Math.round(y); }
function addProp(html, x, y, w, cls = '', into = '#floor') { const e = document.createElement('div'); e.className = 'prop ' + cls; e.innerHTML = html; place(e, x, y, w); $(into).append(e); return e; }
