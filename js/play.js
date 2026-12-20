// 아이가 직접 하는 돌봄과 놀이
let mode = null;
// 손으로 하는 놀이 하나. 끝나면 true, 그만두면 false
function hands(m) {
  return new Promise(r => {
    mode = Object.assign({ left: m.sec || 25, end(ok) { if (mode !== this) return; mode = null; $('#hint').hidden = true; $('#tool').hidden = true; r(ok); } }, m);
    hint(m.hint);
  });
}
function hint(t) { $('#hintText').textContent = t; $('#hint').hidden = false; }
function meter(v) { $('#hint').style.setProperty('--v', Math.min(100, v * 100) + '%'); }
function holdTool(icon, x, y) { const t = $('#tool'); if (t.dataset.i !== icon) { t.innerHTML = TOOL[icon] || I[icon]; t.dataset.i = icon; } t.hidden = false; t.style.left = x + 'px'; t.style.top = y + 'px'; }
// 빠르게 움직여도 지나간 길을 모두 확인
const path = (a, b, f) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30)); for (let i = 1; i <= n; i++) f(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };
const near = (x, y, a, b, d) => Math.hypot(x - a, y - b) < d;

// 그릇에 가리지 않게 앞으로 나오기
async function stepOut() { stopCat(); offSofa(); if (room === 'living' ? cat.x > 860 || cat.y < 620 : cat.y < 720) await goTo(Math.min(cat.x, 760), 800, 420); cat.flip = 1; setPose('sit'); }
async function feed(kind, food) {
  const el = $('#' + kind), [x, y] = SPOT[kind];
  const gy = y - 60, gx = x - (kind === 'food' ? 84 : 92) * depth(gy); // 입이 그릇 안쪽에 오는 자리
  await goTo(gx, gy, 380); cat.flip = 1; cat.front = y + 1; setPose(kind === 'food' ? 'eat' : 'drink'); $('#cat').classList.add('nod');
  for (let i = 0; i < 5; i++) { (kind === 'food' ? SOUND.munch : SOUND.lap)(); if (i === 3) el.innerHTML = bowl(kind, kind === 'water' ? 1 : 0, food); await wait(.5); }
  cat.front = 0; $('#cat').classList.remove('nod'); el.innerHTML = bowl(kind, 0); setPose('happy');
}
const DO = {
  async food(choice) {
    if (choice === 'treat') {
      await stepOut(); let t = 0, n = 0; meter(0); const k = depth(cat.y);
      const ok = await hands({ hint: '간식을 코큰이 입에 대고 꾹 눌러 줘', sec: 25, down(x, y) { this.on = !!onCat(x, y) || near(x, y, cat.x + 60 * k, cat.y - 110 * k, 120); holdTool('treat', x, y); }, move(x, y) { if (pointerDown) { this.on = !!onCat(x, y); holdTool('treat', x, y); } }, up() { this.on = false; $('#tool').hidden = true; if (mode) { setPose('curious'); setAct(''); } },
        frame(dt) { if (!this.on) return; if (cat.pose !== 'drink') { setPose('drink'); setAct('lick'); } t += dt; n -= dt; if (n < 0) { n = .35; SOUND.lap(); } meter(t / 3); if (t > 3) this.end(true); } });
      setAct(''); if (!ok) return false; S.needs.hunger = clamp(S.needs.hunger + 15); S.needs.love = clamp(S.needs.love + 10); S.today.counts.food = (S.today.counts.food || 0) + 1; SOUND.good(); setPose('happy'); say(LINES.treat, 2.5); burst('love', 7); return;
    }
    $('#food').innerHTML = bowl('food', 3, choice); pop($('#food')); SOUND.munch();
    await feed('food', choice); give('food');
    if (choice === S.favorite) { S.needs.love = clamp(S.needs.love + 8); burst('love', 9); say(LINES.favorite, 3); } else burst('love', 3);
  },
  async water() {
    let n = 0; const b = $('#water'), [x, y] = SPOT.water; b.classList.add('here'); goTo(x - 230, y - 30, 380).then(() => { if (mode) { cat.flip = 1; setPose('curious'); } }); meter(0);
    const ok = await hands({ hint: '물그릇을 톡톡 눌러 물을 채워 줘', down(px, py) { if (!near(px, py, x, y - 35, 150)) return; n++; b.innerHTML = bowl('water', n); pop(b); SOUND.lap(); meter(n / 3); if (n === 3) this.end(true); } });
    b.classList.remove('here'); if (!ok) { b.innerHTML = bowl('water', 0); return false; }
    await feed('water'); give('water'); burst('water', 3);
  },
  async toilet() {
    goTo(SPOT.toilet[0] - 135, SPOT.toilet[1] + 25, 380).then(() => { cat.flip = 1; });
    const ok = await closeup({ cls: 'sand', hint: '덩어리를 모두 눌러서 치워 줘', item: 'lump', noise: SOUND.sand, at: Array.from({ length: 6 }, (_, i) => [12 + (i % 3) * 29 + rand(0, 10), 16 + Math.floor(i / 3) * 40 + rand(0, 12)]) });
    if (!ok) return false;
    give('toilet'); setPose('happy'); burst('clean', 6);
  },
  async pet(choice) { if (await TOUCH[choice]() === false) return false; give('pet'); say(pick(LINES[choice]), 2.2); setPose('happy'); burst('love', 8); },
  async brush(choice) { if (await GROOM[choice]() === false) return false; give('brush'); say(pick(LINES[choice]), 2.2); setPose('happy'); burst('clean', 7); },
  async trick(choice) {
    await stepOut(); say('음…', 1); setPose('curious'); await wait(.8); const lv = S.tricks[choice] || 0, ok = guideTrick[choice] || Math.random() < .45 + lv * .12;
    if (!ok) { guideTrick[choice] = true; await TRICKS[pick(Object.keys(TRICKS).filter(t => t !== choice))](); setPose('curious'); SOUND.no(); say(pick(LINES.confused), 2); hint('한 번 더 말해 주면 알아들을 거야'); await wait(1.800); return false; }
    guideTrick[choice] = false; await TRICKS[choice](); SOUND.good(); meter(0);
    const praised = await hands({ hint: '잘했어! 코큰이를 톡톡 칭찬해 줘', sec: 10, n: 0, down(x, y) { if (!onCat(x, y)) return; this.n++; hop(); SOUND.tap(); burst('love', 2); meter(this.n / 3); if (this.n === 3) this.end(true); } });
    if (praised) { S.tricks[choice] = Math.min(5, lv + 1); if (lv === 4) toast('재주를 완벽하게 익혔다!', I.trick); } give('trick'); setPose('happy');
  },
  async play(choice) { if (await (TOYS[choice] || TOYS.feather)() === false) return false; give('play'); setPose('happy'); burst('love', 4); },
  async study(choice) { return await quiz(choice); }
};
const guideTrick = {};
// 가까이 보기: 항목을 누르거나 문질러 모두 없애기
async function closeup({ cls, art = '', hint: h, item, noise, at, tool }) {
  const box = $('#sand'); let left = at.length; $('#close').className = cls; meter(0);
  box.innerHTML = `<div class="subject">${art}${at.map(([x, y, r = 0]) => `<button class="${item}" aria-label="누르기" style="left:${x}%;top:${y}%;rotate:${r}deg"></button>`).join('')}</div>${tool ? `<div class="held" hidden>${TOOL[tool]}</div>` : ''}`; const held = box.querySelector('.held');
  const follow = e => { if (!held) return; const r = box.getBoundingClientRect(); held.hidden = false; held.style.left = e.clientX - r.left + 'px'; held.style.top = e.clientY - r.top + 'px'; }; $('#close').hidden = false;
  const hit = e => { untouched = 0; const b = document.elementFromPoint(e.clientX, e.clientY); if (!b || !b.classList.contains(item) || b.classList.contains('gone')) return; b.classList.add('gone'); noise(); left--; meter(1 - left / at.length); if (!left) setTimeout(() => mode && mode.end(true), 350); };
  let on = false; box.onpointerdown = e => { on = true; follow(e); e.target.releasePointerCapture && e.target.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId); hit(e); }; box.onpointermove = e => { if (on || e.pointerType === 'mouse') follow(e); if (on) hit(e); }; box.onpointerup = box.onpointerleave = () => { on = false; };
  const ok = await hands({ hint: h, sec: 40 }); $('#close').hidden = true; return ok;
}
// 몸에 붙은 것 쓸어내기
async function sweepCat({ icon, hint: h, cls, at, noise }) {
  await stepOut(); setPose('sit'); await wait(.45); const k = depth(cat.y), tufts = []; meter(0);
  for (const a of at) { const t = document.createElement('i'); t.className = cls; t.style.cssText = `left:${cat.x + a[0] * SIZE * k * cat.flip}px;top:${cat.y + a[1] * SIZE * k}px;--k:${k};rotate:${rand(0, 180)}deg`; $('#top').append(t); tufts.push(t); }
  const total = tufts.length, sweep = (x, y) => { holdTool(icon, x, y); for (const t of tufts.slice()) if (near(x, y, parseFloat(t.style.left), parseFloat(t.style.top), cls === 'spot' ? 40 : 60)) { tufts.splice(tufts.indexOf(t), 1); t.classList.add('fly'); setTimeout(() => t.remove(), 700); noise(); meter(1 - tufts.length / total); if (!tufts.length) setTimeout(() => mode && mode.end(true), 250); } };
  const ok = await hands({ hint: h, sec: 30, down(x, y) { this.on = [x, y]; sweep(x, y); }, move(x, y) { if (this.on) { path(this.on, [x, y], sweep); this.on = [x, y]; } }, up() { this.on = null; $('#tool').hidden = true; } });
  tufts.forEach(t => t.remove()); return ok;
}
// 정해진 자리 문지르기
async function rub({ at, hint: h, need, onBeat, act, rest = 'sit', pose = 'happy' }) {
  await stepOut(); setPose(rest); await wait(.45); const k = depth(cat.y), mx = cat.x + at[0] * SIZE * k * cat.flip, my = cat.y + at[1] * SIZE * k, m = addProp('', mx, my, 120 * k, 'mark', '#top'); let last = null, sum = 0, beat = 0; meter(0);
  const ok = await hands({ hint: h, sec: 30, down(x, y) { last = [x, y]; holdTool('pet', x, y); }, move(x, y) {
    if (!last) return; holdTool('pet', x, y); const d = Math.min(160, Math.hypot(x - last[0], y - last[1])); last = [x, y]; if (!near(x, y, mx, my, 110 * k)) return; sum += d; beat += d; m.classList.add('off'); if (act && $('#cat').dataset.act !== act) setAct(act); setPose(pose); meter(sum / need);
    if (beat > 260) { beat = 0; SOUND.purr(); burst('love', 1, x, y - 40); onBeat && onBeat(sum / need); } if (sum > need) this.end(true); }, up() { last = null; $('#tool').hidden = true; if (mode) { m.classList.remove('off'); setAct(''); setPose(rest); } } });
  m.remove(); setAct(''); return ok;
}
const TOUCH = {
  head: () => rub({ at: [.05, -.53], hint: '머리를 살살 문질러 줘', need: 1900, act: 'nuzzle' }),
  chin: () => rub({ at: [.1, -.25], hint: '턱 밑을 긁어 줘', need: 1500, act: 'chin', pose: 'chin' }),
  belly: () => rub({ at: [.02, -.36], hint: '배를 조심조심 문질러 줘', need: 1700, rest: 'belly', pose: 'belly', act: 'wriggle', onBeat(v) { if (v > .5 && Math.random() < .6) { hop(); say(pick(LINES.belly), 1); } } }),
  async butt() { await stepOut(); const k = depth(cat.y), x = cat.x - .24 * SIZE * k * cat.flip, y = cat.y - .28 * SIZE * k, m = addProp('', x, y, 120 * k, 'mark', '#top'); let n = 0; meter(0); setPose('sit');
    const ok = await hands({ hint: '엉덩이를 팡팡 두드려 줘', sec: 25, down(px, py) { if (!near(px, py, x, y, 110 * k)) return; n++; holdTool('pet', px, py); setPose('happy'); setAct('butt'); tone(150, 90, .1, { vol: .25 }); meter(n / 10); if (n % 3 === 0) burst('love', 1); if (n === 10) this.end(true); }, up() { $('#tool').hidden = true; } }); m.remove(); setAct(''); return ok; },
  async hug() { await stepOut(); let t = 0, b = 0; meter(0); const ok = await hands({ hint: '코큰이를 꾹 누르고 안아 줘', sec: 25, down(x, y) { this.on = !!onCat(x, y); }, up() { this.on = false; }, frame(dt) { cat.big += ((this.on ? 1.28 : 1) - cat.big) * Math.min(1, dt * 5); if (!this.on) { if (cat.pose === 'hold') setPose('sit'); return; } setPose('hold'); t += dt; b -= dt; if (b < 0) { b = .7; SOUND.purr(); burst('love', 2); } meter(t / 3.500); if (t > 3.5) this.end(true); } }); cat.big = 1; return ok; }
};
const GROOM = {
  comb: () => sweepCat({ icon: 'brush', hint: '빗으로 엉킨 털을 쓸어 줘', cls: 'tuft', noise: SOUND.brush, at: [[-.2, -.35], [-.12, -.5], [-.2, -.18], [.02, -.22], [-.05, -.36], [.14, -.17], [.1, -.66]] }),
  face: () => sweepCat({ icon: 'towel', hint: '수건으로 얼굴을 닦아 줘', cls: 'spot', noise: SOUND.lap, at: [[-.01, -.31], [.16, -.36], [.05, -.5], [.09, -.27], [-.03, -.42]] }),
  nails: async () => { await stepOut(); setPose('curious'); return closeup({ cls: 'paw', art: pawArt, tool: 'nails', hint: '긴 발톱을 하나씩 눌러 깎아 줘', item: 'claw', noise: SOUND.snip, at: [[21, 13, -28], [49, 2, -4], [79, 8, 18], [95, 33, 48]] }); },
  teeth: async () => { await stepOut(); setPose('curious'); return closeup({ cls: 'mouth', art: mouthArt, tool: 'teeth', hint: '이와 혀에 묻은 간식을 문질러 닦아 줘', item: 'stain', noise: SOUND.brush, at: [[33, 43], [67, 43], [37, 70, 40], [63, 70, 80], [44, 39, 20], [56, 39, 60], [47, 56, 100], [57, 62, 10]] }); }
};
const TRICKS = {
  async sit() { hop(); setPose('sit'); say('앉았다!', 1.500); await wait(1.2); },
  async spin() { say('빙글빙글!', 1.800); SOUND.roll(); await turnRound(2); hop(); setPose('happy'); },
  async jump() { setPose('jump'); for (let i = 0; i < 3; i++) { setAct('leap'); SOUND.roll(); await wait(.6); } setAct(''); },
  async dead() { say('으윽…', 1.2); setAct('flop'); await wait(.3); setPose('belly'); await wait(2.2); setAct(''); hop(); setPose('sit'); },
  async come() { say('갈게!', 1.2); const p = clampFloor((camX + innerWidth / 2) / K, 830); await goTo(p[0], p[1], 480); for (let i = 0; i < 12; i++) { cat.big = 1 + i * .03; await wait(.03); } setPose('sit'); SOUND.meow(); await wait(1.2); cat.big = 1; }
};
// 손끝을 따라오는 장난감
async function follow(art, w, cls, hintText, total, start) {
  const f = addProp(art, ...start, w, cls, '#top'); let n = 0, cool = 0, [fx, fy] = start; meter(0); f.style.left = fx + 'px'; f.style.top = fy + 'px';
  const ok = await hands({ hint: hintText, sec: 35,
    down(x, y) { this.move(x, y); }, move(x, y) { if (!pointerDown) return; fx = x; fy = y; f.style.left = x + 'px'; f.style.top = y + 'px'; },
    frame(dt) {
      cool -= dt; const [tx, ty] = clampFloor(fx, Math.max(fy + 40, here().min + 15)), k = depth(cat.y), d = Math.hypot(fx - (cat.x + cat.flip * 70 * k), fy - (cat.y - 60 * k)); if (cool > 0) return;
      if (d < 120 * k) { cool = 1; cat.goal = null; cat.flip = fx >= cat.x ? 1 : -1; pounce(); SOUND.tap(); n++; meter(n / total); if (n % 2) say(pick(LINES.caught), 1); if (n === total) this.end(true); }
      else if (Math.hypot(tx - cat.x, ty - cat.y) > 45) { cat.goal = [tx - cat.flip * 55 * k, ty]; cat.speed = 460; cat.arrive = null; }
    } });
  f.remove(); cat.goal = null; return ok;
}
const TOYS = {
  laser: () => follow(dotArt, 46, 'dot', '빨간 빛을 끌어 봐. 코큰이가 잡으러 가!', 10, [560, 820]),
  async blanket() {
    await climb(1100, 640, .74, [840, 760]); await wait(.3); cat.hidden = true; $('#bubble').classList.remove('on'); let n = 0, t = 0, at = [1100, 640]; const b = addProp(lumpArt, ...at, 190, 'lumpy'), places = [[1010, 650], [1110, 555], [1160, 650], [1040, 580], [1085, 690], [1150, 600]]; b.style.zIndex = 900; meter(0);
    const next = v => { at = pick(places.filter(p => p !== at)); b.style.left = at[0] + 'px'; b.style.top = at[1] + 'px'; t = v; }; next(1.6);
    const ok = await hands({ hint: '이불 속에서 꼼지락! 볼록한 곳을 눌러 봐', sec: 35, frame(dt) { t -= dt; if (t < 0) next(Math.max(.9, 1.7 - n * .12)); }, down(x, y) { if (!near(x, y, at[0], at[1] - 50, 110)) return; n++; pop(b); SOUND.pop(); burst('love', 1, at[0], at[1] - 90); meter(n / 6); if (n === 6) this.end(true); else next(1.300); } });
    b.remove(); cat.hidden = false; cat.x = at[0]; cat.y = at[1]; setPose('happy'); hop(); if (ok) { say('까꿍!', 2); SOUND.good(); await wait(1.2); } return ok;
  },
  async paper() {
    const ball = addProp(paperArt, 600, 800, 62, 'ball'); let n = 0, flying = false, back = false, hx = 0, hy = 0; goTo(520, 820, 300); meter(0);
    const ok = await hands({ hint: '바닥을 눌러 종이공을 던져 줘', sec: 50, down: async function (x, y) {
      if (back) { if (!near(x, y, hx, hy - 25, 140)) return; back = false; n++; meter(n / 4); SOUND.good(); burst('love', 2); if (n === 4) return this.end(true); hint('고마워! 한 번 더 던져 줘'); return; }
      if (flying || y < 590) return; flying = true; [x, y] = clampFloor(x, Math.min(y, 800)); place(ball, x, y, 60 * depth(y)); ball.style.rotate = rand(300, 700) + 'deg'; SOUND.roll(); setPose('curious'); await wait(.35);
      await goTo(x + (cat.x < x ? -60 : 60) * depth(y), y - 3, 520); if (mode !== this) return; pounce(); SOUND.tap(); await wait(.5); ball.classList.add('off'); [hx, hy] = clampFloor((camX + innerWidth / 2) / K, 790); await goTo(hx - 90, hy - 4, 420); if (mode !== this) return; place(ball, hx, hy, 64); ball.classList.remove('off'); cat.flip = 1; setPose('sit'); say('물어 왔어!', 1.600); flying = false; back = true; hint('코큰이가 물어 온 공을 눌러 받아 줘'); } });
    ball.remove(); return ok;
  },
  async music() {
    await goTo(650, 720, 340); let n = 0; meter(0); $('#pads').hidden = false; setPose('sit');
    const ok = await hands({ hint: '소리판을 눌러 코큰이를 춤추게 해 봐', sec: 40, note(i) { SOUND.note(i); n++; meter(n / 16); if (i === 3) turnRound(1, .8); else { endSpin(); cat.flip = i % 2 ? 1 : -1; setPose(i > 2 ? 'happy' : ['walk1', 'walk2', 'sit'][i]); setAct(['sway', 'leap', 'sway', '', 'leap'][i]); } burst('music', 1); if (n === 16) setTimeout(() => mode && mode.end(true), 500); } });
    $('#pads').hidden = true; endSpin(); setAct(''); return ok;
  },
  async yarn() {
    const ball = addProp(yarnArt, 700, 760, 84, 'ball'); let n = 0, flying = false; goTo(500, 820, 300); meter(0);
    const ok = await hands({ hint: '바닥을 눌러 털실을 던져 줘', sec: 40, down: async function (x, y) {
      if (flying || y < 470) return; flying = true; [x, y] = clampFloor(x, y); place(ball, x, y, 84 * depth(y)); ball.style.rotate = (n + 1) * 400 + 'deg'; SOUND.roll(); setPose('curious'); await wait(.3);
      await goTo(x + (cat.x < x ? -80 : 80) * depth(y), y - 3, 520); if (mode !== this) return; pounce(); SOUND.tap(); say(pick(LINES.caught), 1.2); n++; meter(n / 5); flying = false; if (n === 5) { await wait(.6); this.end(true); } } });
    ball.remove(); return ok;
  },
  feather: () => follow(featherArt, 84, 'wand', '깃털을 끌고 다녀 봐. 코큰이가 따라와!', 8, [760, 620]),
  async bubbles() {
    let n = 0, born = 0, t = 0; const all = []; setPose('curious'); meter(0); stopCat();
    const make = () => { const w = rand(80, 130), e = document.createElement('button'); e.className = 'soap'; e.setAttribute('aria-label', '비눗방울'); e.style.width = w + 'px'; const lo = camX / K + 90, hi = (camX + innerWidth) / K - 90; const o = { e, x: rand(lo, hi), y: 820, v: rand(75, 130), s: rand(0, 6) }; all.push(o); born++; $('#top').append(e);
      e.onpointerdown = ev => { ev.stopPropagation(); if (!all.includes(o)) return; all.splice(all.indexOf(o), 1); e.classList.add('popped'); setTimeout(() => e.remove(), 250); SOUND.pop(); n++; meter(n / 12); cat.flip = o.x > cat.x ? 1 : -1; pounce(); untouched = 0; if (n % 3 === 0) say(pick(LINES.pop), 1); if (n === 12 && mode) mode.end(true); }; };
    const ok = await hands({ hint: '비눗방울을 톡톡 터뜨려 봐', sec: 45, frame(dt) { t -= dt; if (t < 0 && all.length < 6) { t = .55; make(); } for (const o of all.slice()) { o.y -= o.v * dt; o.s += dt * 2; o.e.style.left = o.x + Math.sin(o.s) * 26 + 'px'; o.e.style.top = o.y + 'px'; if (o.y < 60) { all.splice(all.indexOf(o), 1); o.e.remove(); } } } });
    all.forEach(o => o.e.remove()); return ok;
  },
  async hide() {
    const mid = Math.max(520, Math.min(900, (camX + innerWidth / 2) / K)), gap = Math.min(270, innerWidth / K / 3.3), xs = [mid - gap, mid, mid + gap], y = 820;
    const boxes = xs.map((x, i) => ({ slot: i, e: addProp(cartonShut, x, y, Math.min(240, gap * .94), 'carton') })); let good = 0, ok = true; meter(0); hint('코큰이가 어느 상자에 숨는지 잘 봐!');
    for (let round = 0; round < 3 && ok; round++) {
      let home = pick(boxes); await goTo(xs[home.slot], y - 6, 420); hop(); await wait(.25); cat.hidden = true; $('#bubble').classList.remove('on'); pop(home.e); SOUND.tap(); await wait(.5);
      for (let i = 0; i < 2 + round; i++) { const [a, b] = boxes.slice().sort(() => Math.random() - .5); [a.slot, b.slot] = [b.slot, a.slot]; a.e.style.left = xs[a.slot] + 'px'; b.e.style.left = xs[b.slot] + 'px'; SOUND.roll(); await wait(.62); }
      cat.x = xs[home.slot]; cat.y = y - 8; say(LINES.hide, 2);
      ok = await hands({ hint: '코큰이가 숨은 상자를 눌러 봐', sec: 25, t: 0, frame(dt) { this.t += dt; if (this.t > 5) { this.t = 2; pop(home.e); } },
        down(px, py) { const hit = boxes.find(b => Math.abs(px - xs[b.slot]) < gap * .45 && py > y - 220 && py < y + 30); if (!hit) return; if (hit === home) this.end(true); else { hit.e.classList.add('empty'); SOUND.no(); cat.x = xs[home.slot]; say(pick(LINES.empty), 1.2); } } });
      cat.hidden = false; cat.x = xs[home.slot]; cat.y = y + 4; boxes.forEach(b => b.e.classList.remove('empty'));
      if (ok) { good++; meter(good / 3); setPose('jump'); hop(); SOUND.good(); say(pick(LINES.found), 1.3); wait(.5).then(() => cat.pose === 'jump' && setPose('happy')); await wait(1.3); }
    }
    boxes.forEach(b => b.e.remove()); $('#hint').hidden = true; return ok;
  }
};
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

// ---------- 공부 ----------
async function quiz(kind) {
  const spot = clampFloor((camX + innerWidth * .5) / K, 850); goTo(spot[0], spot[1], 380);
  const lv = S.quizLevel[kind] || 1, shuffle = a => a.slice().sort(() => Math.random() - .5); const used = [];
  for (let q = 0; q < 3; q++) {
    let pic, ask, right, opts;
    if (kind === 'add') {
      const max = lv > 1 ? 10 : 5, sum = 2 + Math.floor(Math.random() * (max - 1)), a = 1 + Math.floor(Math.random() * (sum - 1)), e = pick(QUIZ.counts);
      pic = `<span class="n">${e.repeat(a)}</span><em>+</em><span class="n">${e.repeat(sum - a)}</span>`; ask = `${a} + ${sum - a} = ?`; right = String(sum);
      opts = [sum, ...shuffle([sum - 1, sum + 1, sum + 2, sum - 2].filter(v => v > 0)).slice(0, 2)].map(String);
    } else {
      const list = QUIZ[kind], item = pick(list.filter(i => !used.includes(i))); used.push(item); pic = item[0]; right = item[1]; ask = kind === 'hangul' ? '이 그림은 뭘까?' : '영어로 뭘까?';
      opts = [right, ...shuffle(list.filter(i => i[1] !== right && i[0] !== pic).map(i => i[1])).slice(0, 2)];
      if (lv > 1) { const cut = w => w[0]; ask = '□' + right.slice(1); opts = [cut(right), ...shuffle([...new Set(list.map(i => cut(i[1])))].filter(c => c !== cut(right) && !list.some(i => i[1] === c + right.slice(1)))).slice(0, 2)]; right = cut(right); }
    }
    $('#qPic').innerHTML = pic; $('#qAsk').textContent = ask; $('#qOpts').innerHTML = shuffle(opts).map(o => `<button>${o}</button>`).join(''); $('#quiz').hidden = false; meter(q / 3);
    let miss = false;
    const ok = await hands({ hint: `${q + 1}번째 문제`, sec: 60, pick(b) {
      if (b.disabled) return; if (b.textContent === right) { b.classList.add('ok'); SOUND.good(); setPose('happy'); hop(); say(pick(LINES.right), 1.5); const me = this; setTimeout(() => me.end(true), 1100); this.pick = () => {}; }
      else { miss = true; b.disabled = true; SOUND.no(); setPose('curious'); say(pick(LINES.wrong), 1.6); } } });
    if (!ok) { $('#quiz').hidden = true; return false; }
    const run = S.quizRun[kind] = miss ? Math.min(0, S.quizRun[kind] || 0) - 1 : Math.max(0, S.quizRun[kind] || 0) + 1;
    if (run >= 5) { S.quizLevel[kind] = Math.min(2, lv + 1); S.quizRun[kind] = 0; } if (run <= -2) { S.quizLevel[kind] = Math.max(1, lv - 1); S.quizRun[kind] = 0; }
  }
  $('#quiz').hidden = true;
  if ((S.today.counts.study || 0) < 1) give('study'); else { S.today.counts.study++; SOUND.good(); speak(LINES.study, 'study'); }
  setPose('happy'); burst('clean', 6);
}
