// 산책과 동물병원
ROOMS.out = { name: '산책길', min: 800, max: 875, size: 1, depth: y => lerp(.42, .84, (y - 680) / 195), left: () => 130, right: () => 1270,
  bed: [420, 850], window: [690, 815], center: [430, 850], door: [235, 850], glints: [[330, 840], [1120, 850], [930, 830], [160, 850], [1250, 840], [560, 850]] };
ROOMS.clinic = { name: '동물병원', min: 800, max: 930, size: 1, depth: () => .95, left: () => 200, right: () => 1250, bed: [660, 860], window: [660, 860], center: [660, 860], door: [300, 860], glints: [[300, 900]] };
const OUT_ACTS = [['sniff', '꽃 냄새', img('O9')], ['leaves', '낙엽', img('O2')], ['pigeon', '비둘기', img('O3')], ['friend', '친구', img('F1')], ['cross', '길 건너기', img('O7')], ['snack', '간식', img('ic_H4')]];
Object.assign(LINES, { signalOut: ['집에 가고 싶어.', '이제 집에 가자!'], walk: ['산책은 최고야!', '바깥은 신기해!', '또 나오자!'], friend: ['치즈야, 놀자!', '나 잡아 봐라!', '빠르다!'],
  sick: { cold: ['에취! 몸이 으슬으슬해…', '콧물이 나…'], tummy: ['배가 살살 아파…', '배에서 꾸르륵해…'], paw: ['발이 따끔따끔해…', '걸을 때 아파…'] } });
Object.assign(LINES.move, { out: '산책 가자!', living: '거실로 가자!' }); Object.assign(LINES.diary, { walk: '밖에 나가 신나게 산책한 날', clinic: '병원에서 씩씩하게 치료받은 날' });
function giveWalk(id) { S.needs.play = clamp(S.needs.play + 22); S.needs.love = clamp(S.needs.love + 8); S.needs.thirst = clamp(S.needs.thirst - 4); S.today.counts.walk = (S.today.counts.walk || 0) + 1; SOUND.good(); setPose('happy'); speak(LINES.walk, 'walk'); burst('love', 5); }
// 함께 나오는 동물
function actor(x, y) {
  const e = evt('F1', x, y, 300, 'friend'), o = { e, x, y, tx: x, ty: y, v: 0, show: '', flip: 1 };
  o.look = n => { if (o.show !== n) { o.show = n; e.innerHTML = img(n); } }; o.draw = () => { place(e, o.x, o.y + 8, SIZE * depth(o.y)); e.firstChild.style.transform = `scaleX(${o.flip})`; };
  o.step = dt => { const d = Math.hypot(o.tx - o.x, o.ty - o.y), s = Math.min(d, o.v * depth(o.y) * dt); if (d > 2) { if (Math.abs(o.tx - o.x) > 4) o.flip = o.tx > o.x ? 1 : -1; o.x += (o.tx - o.x) / d * s; o.y += (o.ty - o.y) / d * s; o.look('F2'); } else o.look('F1'); o.draw(); return d <= 2; }; o.draw(); return o;
}
Object.assign(DO, {
  snack: () => DO.food('treat'),
  async sniff() {
    const spots = [[560, 735, 490, 808, 1], [1215, 690, 1105, 808, 1], [80, 700, 215, 812, -1]].map(s => ({ s, m: addProp('', s[0], s[1], 110, 'mark evt', '#top') })); let n = 0, moving = false; const aim = () => { if (spots[0]) cat.look = spots[0].s[0]; }; aim(); const prize = Math.floor(Math.random() * 3); meter(0);
    const ok = await hands({ hint: '꽃을 눌러 코큰이와 냄새를 맡아 봐', sec: 45, async down(x, y) { const o = spots.find(o => near(x, y, o.s[0], o.s[1], 120)); if (moving || !o) return; moving = true; spots.splice(spots.indexOf(o), 1); o.m.remove(); cat.look = 0; await goTo(o.s[2], o.s[3], 420); if (mode !== this) return; cat.flip = o.s[4]; setPose('drink'); setAct('lick'); for (let i = 0; i < 3; i++) { hiss(.1, 1200, .12); await wait(.35); } if (mode !== this) return; setAct(''); burst('flower', 3, o.s[0], o.s[1]); if (n === prize) { keep(newTreasure()); setPose('happy'); } else if (n === 1) { hop(); setPose('jump'); say('에취!', 1.2); SOUND.no(); } else { setPose('happy'); say('향기 좋다!', 1.5); } n++; meter(n / 3); await wait(1); moving = false; aim(); if (n === 3 && mode === this) this.end(true); } });
    spots.forEach(o => o.m.remove()); if (!ok) return false; giveWalk('sniff');
  },
  async leaves() {
    const x = 790, y = 840, p = evt('O1', x, y, 150, 'pile'); cat.look = 700; goTo(580, 842, 380).then(() => { cat.flip = 1; }); let n = 0; meter(0);
    let ok = await hands({ hint: '낙엽을 톡톡 눌러 크게 모아 줘', sec: 25, down(px, py) { if (!near(px, py, x, y - 60, 190)) return; n++; pop(p); SOUND.sand(); burst('leaf', 2, x, y - 90); p.style.width = 150 + n * 42 + 'px'; meter(n / 5); if (n === 5) this.end(true); } });
    if (ok) { say('간다, 얍!', 1.2); await wait(.6); await goTo(x - 130, y - 8, 620); hop(); setPose('jump'); await wait(.25); cat.x = x; cat.y = y - 12; cat.hidden = true; $('#bubble').classList.remove('on'); for (let i = 0; i < 2; i++) burst('leaf', 12, x, y - 90); SOUND.sand(); hiss(.4, 1800, .2); p.classList.add('wiggle'); await wait(.5);
      ok = await hands({ hint: '코큰이가 낙엽 속에 숨었어! 눌러서 찾아 줘', sec: 25, down(px, py) { if (near(px, py, x, y - 60, 200)) this.end(true); } }); cat.hidden = false; cat.front = y - 1; p.classList.remove('wiggle'); p.style.width = '300px'; cat.y = y - 42; hop(); setPose('happy'); say('까꿍! 바스락바스락!', 2.5); burst('leaf', 10, x, y - 120); await wait(2); }
    cat.front = 0; cat.y = 845; cat.x = x - 190; p.remove(); if (!ok) return false; giveWalk('leaves');
  },
  async pigeon() {
    const slim = innerWidth / K < 900, start = slim ? 560 : 260; if (slim) cat.look = 740; await goTo(start, 835, 420); cat.flip = 1; const birds = [[850, 815], [960, 850], [1060, 810]].map(([x, y], i) => { const e = evt('O4', x + 260, 380 - i * 40, 92, 'pigeon'); requestAnimationFrame(() => place(e, x, y)); return { e, x, y }; }); await wait(.9); birds.forEach(b => b.e.innerHTML = img('O3')); SOUND.chirp(); say('쉿, 살금살금…', 2);
    const bx = 850; let look = false, t = 2, on = false, warn = 0; meter(0); const bang = document.createElement('b'); bang.className = 'bang evt'; bang.textContent = '!'; $('#top').append(bang); bang.hidden = true; bang.style.left = '945px'; bang.style.top = '690px';
    const ok = await hands({ hint: '꾹 누르면 살금살금. !가 뜨면 손을 떼!', sec: 60, down() { on = true; }, up() { on = false; }, frame(dt) { t -= dt; warn -= dt; if (t < 0) { look = !look; t = look ? rand(1.1, 1.6) : rand(1.5, 2.6); warn = .6; bang.hidden = !look; birds.forEach(b => b.e.classList.toggle('back', look)); if (look) SOUND.ask(); }
      if (on && look && warn < 0) { on = false; cat.x = Math.max(start, cat.x - 110); hop(); setPose('curious'); say('들킬 뻔했다!', 1.2); SOUND.no(); return; }
      if (on && !look) { cat.x += 105 * dt; cat.step += dt * 2.5; setPose(Math.floor(cat.step) % 2 ? 'walk1' : 'walk2'); } else if (cat.pose !== 'loaf') setPose('loaf'); meter((cat.x - start) / (bx - 130 - start)); if (cat.x > bx - 130) this.end(true); } });
    bang.remove(); if (ok) { cat.x += 50; pounce(); await wait(.25); } SOUND.chirp(); hiss(.5, 900, .2); birds.forEach((b, i) => { b.e.innerHTML = img('O4'); b.e.classList.remove('back'); b.e.style.left = 900 + i * 260 + 'px'; b.e.style.top = '60px'; b.e.style.opacity = 0; }); await wait(1); clean(birds); if (!ok) return false; say('우와, 날아간다!', 2); await wait(1.2); giveWalk('pigeon');
  },
  async friend() {
    const slim = innerWidth / K < 900, far = slim ? [410, 560, 700, 850] : [180, 500, 900, 1220]; if (slim) cat.look = 630; const f = actor(slim ? 1000 : 1400, 840); f.v = 420; f.tx = slim ? 750 : 780; goTo(slim ? 500 : 540, 840, 340).then(() => { cat.flip = 1; }); say('어? 저기 치즈다!', 2.5); let n = 0, run = false; meter(0); const c = vetSay('안녕, 코큰아!', 0, 0); c.hidden = true;
    const ok = await hands({ hint: '치즈를 눌러 잡아 봐', sec: 45, frame(dt) { const there = f.step(dt); if (there && !run) { c.hidden = false; c.style.left = f.x + 'px'; c.style.top = f.y - 265 * depth(f.y) + 'px'; } else c.hidden = true; if (run) { const gx = f.x - f.flip * 150, gy = f.y; if (Math.hypot(gx - cat.x, gy - cat.y) > 40) { cat.goal = clampFloor(gx, gy); cat.speed = 560; cat.arrive = null; } if (there) { [f.tx, f.ty] = clampFloor(rand(far[0], far[3]), rand(805, 865)); } } },
      down(x, y) { if (!near(x, y, f.x, f.y - 110 * depth(f.y), 135)) return; n++; run = true; f.v = 380 + n * 25; SOUND.pop(); burst('love', 1, f.x, f.y - 150); if (n % 2 === 0) speak(LINES.friend, 'friend'); [f.tx, f.ty] = clampFloor(f.x > (far[1] + far[2]) / 2 ? rand(far[0], far[1]) : rand(far[2], far[3]), rand(805, 865)); meter(n / 6); if (n === 6) this.end(true); } });
    cat.goal = null; c.hidden = true; if (ok) { f.x = Math.min(1080, Math.max(420, f.x)); f.y = 840; f.look('F3'); f.flip = -1; f.draw(); await goTo(f.x - 175, 838, 420); cat.flip = 1; setPose('happy'); say('치즈야, 또 놀자!', 2.5); burst('love', 6, f.x - 80, 700); await wait(2.5); }
    f.v = 520; f.tx = 1480; for (let i = 0; i < 40 && f.x < 1450; i++) { f.step(.05); await wait(.04); } f.e.remove(); c.remove(); if (!ok) return false; giveWalk('friend');
  },
  async cross() {
    cat.look = 290; const l = evt('O6', 470, 700, 74); await goTo(118, 728, 420); cat.flip = 1; let green = false, t = rand(2.5, 4), done = 0, going = false; setPose('sit'); say('초록불이면 건너는 거야!', 3); meter(0);
    const set = g => { green = g; l.innerHTML = img(g ? 'O7' : 'O6'); if (g) { tone(880, 880, .12, { vol: .1 }); tone(880, 880, .12, { vol: .1, at: .25 }); hint('초록불이야! 코큰이를 눌러 건너자'); } else hint('빨간불이야. 멈춰서 기다려'); };
    set(false); const ok = await hands({ hint: '빨간불이야. 멈춰서 기다려', sec: 60, frame(dt) { if (going) return; t -= dt; if (t < 0) { set(!green); t = green ? 6 : rand(2.5, 4); } }, async down(x, y) { if (going || !near(x, y, cat.x, cat.y - 60, 130)) return; if (!green) { hop(); SOUND.no(); setPose('turn'); say('아직 빨간불이야!', 1.5); return; } going = true; say('왼쪽, 오른쪽 보고!', 1.2); cat.flip = -1; await wait(.5); cat.flip = 1; await wait(.5); if (mode !== this) return; await goTo(done ? 118 : 395, done ? 728 : 722, 190); if (mode !== this) return; done++; meter(done / 2); SOUND.good(); setPose('happy'); say(done === 2 ? '안전하게 건넜다!' : '잘 건넜다! 한 번 더', 2); await wait(1.2); if (done === 2) return this.end(true); cat.flip = -1; going = false; set(false); t = rand(2.5, 4); } });
    l.remove(); goTo(300, 840, 340); await wait(1.5); if (!ok) return false; giveWalk('cross');
  }
});
Object.assign(I, { flower: img('O9'), leaf: img('O2'), snow: img('O8') });
Object.assign(EVENTS, {
  async squirrel() {
    cat.look = 560; const q = evt('O5', -60, 850, 96, 'runner'); SOUND.chirp(); requestAnimationFrame(() => q.style.left = '420px'); goTo(660, 835, 300).then(() => { cat.flip = -1; setPose('curious'); }); say('다람쥐다!', 2); await wait(1.5); const a = addProp(TREASURES.acorn[1], 500, 852, 46, 'evt drop');
    const ok = await hands({ hint: '다람쥐가 도토리를 주네! 눌러서 받아 줘', sec: 20, down(x, y) { if (near(x, y, 500, 835, 100)) this.end(true); } }); a.remove(); if (ok) { keep('acorn'); say('고마워, 다람쥐야!', 2.5); hop(); setPose('happy'); } await wait(1); q.style.left = '-120px'; await wait(1.4); q.remove();
  },
  async snow() {
    document.body.classList.add('snowy'); say('눈이다! 첫눈이야!', 2.5); let n = 0, t = 0; const all = []; stopCat(); setPose('window'); meter(0); const lo = () => Math.max(60, camX / K + 50), hi = () => Math.min(1340, (camX + innerWidth) / K - 50);
    const ok = await hands({ hint: '떨어지는 눈송이를 톡톡 잡아 봐', sec: 45, frame(dt) { t -= dt; if (t < 0 && all.length < 9) { t = .35; const w = rand(54, 86), e = evt('O8', -99, 900, w, 'flake', '#top'); all.push({ e, x: rand(lo(), hi()), y: 120, v: rand(90, 160), s: rand(0, 6) }); } for (const o of all.slice()) { o.y += o.v * dt; o.s += dt * 2; o.px = o.x + Math.sin(o.s) * 30; o.e.style.left = o.px + 'px'; o.e.style.top = o.y + 'px'; if (o.y > 930) { o.e.remove(); all.splice(all.indexOf(o), 1); } } },
      down(x, y) { const o = all.find(o => near(x, y, o.px, o.y, 70)); if (!o) return; o.e.remove(); all.splice(all.indexOf(o), 1); n++; SOUND.pop(); meter(n / 12); cat.flip = o.px > cat.x ? 1 : -1; pounce(); if (n % 4 === 0) say(pick(['앗, 차가워!', '녹아 버렸다!', '혀로 잡았다!']), 1.2); if (n === 12) this.end(true); } });
    clean(all); setPose('happy'); if (ok) { S.needs.play = clamp(S.needs.play + 15); say('눈 오는 날 좋아!', 2); burst('snow', 8); } await wait(2); document.body.classList.remove('snowy');
  },
  async gust() {
    say('휘이잉, 바람이다!', 2); hiss(1.5, 500, .3); let n = 0, t = 0; const all = []; meter(0); stopCat(); setPose('curious');
    const ok = await hands({ hint: '날아가는 단풍잎을 눌러 잡아 줘', sec: 35, frame(dt) { t -= dt; if (t < 0 && all.length < 6) { t = .6; const x0 = camX / K - 40, e = evt('O2', x0, 500, rand(64, 92), 'flake', '#top'); all.push({ e, x: x0, y: rand(420, 800), v: rand(170, 280), s: rand(0, 6) }); } for (const o of all.slice()) { o.x += o.v * dt; o.s += dt * 2.4; o.py = o.y + Math.sin(o.s) * 55; o.e.style.left = o.x + 'px'; o.e.style.top = o.py + 'px'; o.e.style.rotate = o.s * 60 + 'deg'; if (o.x > (camX + innerWidth) / K + 60) { o.e.remove(); all.splice(all.indexOf(o), 1); } } },
      down(x, y) { const o = all.find(o => near(x, y, o.x, o.py, 85)); if (!o) return; o.e.remove(); all.splice(all.indexOf(o), 1); n++; SOUND.pop(); meter(n / 8); cat.flip = o.x > cat.x ? 1 : -1; pounce(); if (n === 8) this.end(true); } });
    clean(all); setPose('happy'); if (ok) { S.needs.play = clamp(S.needs.play + 12); keep('leaf'); } await wait(1.5);
  }
});
Object.assign(HABITS, {
  deer: { room: 'out', name: '사슴에게 인사', async run(ok) { await goTo(560, 808, 260); if (!ok()) return; setPose('window'); say('안녕, 사슴아!', 2.5); await wait(2); if (!ok()) return; setPose('reach'); setAct('poke'); await wait(.6); if (!ok()) return; say('왜 대답을 안 하지?', 2.5); setPose('curious'); await wait(3); } },
  lamp: { room: 'out', name: '가로등에 비비기', async run(ok) { await goTo(1190, 806, 280); if (!ok()) return; cat.flip = 1; setPose('happy'); setAct('nuzzle'); say('이건 내 가로등이야!', 2.5); for (let i = 0; i < 5 && ok(); i++) { SOUND.purr(); await wait(.8); } } },
  lap: { room: 'out', name: '광장 한 바퀴', async run(ok) { say('한 바퀴 돌자!', 2); for (const [x, y] of [[1180, 830], [1080, 870], [400, 872], [200, 820], [430, 850]]) { if (!ok()) return; await goTo(x, y, 900); if (ok()) SOUND.roll(); } if (ok()) { setPose('happy'); say('헥헥, 상쾌하다!', 2); await wait(2); } } },
  bask: { room: 'out', name: '따뜻한 바닥에 뒹굴', async run(ok) { await goTo(900, 850, 240); if (!ok()) return; setPose('belly'); setAct('wriggle'); say('바닥이 따끈따끈해!', 2.5); await wait(5); } }
});

// ---------- 아픈 날과 동물병원 ----------
const SICK = { cold: '감기에 걸렸어요', tummy: '배탈이 났어요', paw: '발에 가시가 박혔어요' };
EVENTS.sick = async function () {
  S.sick = pick(Object.keys(SICK)); S.today.sick = true; writeSave(); if (room === 'out') await travel('living'); await goTo(...here().center, 130); setPose('sad'); setAct('shake'); SOUND.no(); say(LINES.sick[S.sick][0], 4); toast(`코큰이가 ${SICK[S.sick]}`, img('M2')); await wait(3); setAct(''); setPose('ill'); await wait(1.5);
};
async function feelSick(ok) { const c = here().center; await goTo(c[0] + rand(-90, 60), c[1] + rand(-20, 30), 90); if (!ok()) return; setPose(Math.random() < .6 ? 'ill' : 'sad'); if (cat.pose === 'sad') setAct('shake'); speak(LINES.sick[S.sick], 'sick' + S.sick); await wait(2); if (ok()) { setAct(''); idleFor = rand(3, 5); } }
function vetSay(text, x = 950, y = 480) { const b = document.createElement('div'); b.className = 'bub2 evt'; b.textContent = text; b.style.left = x + 'px'; b.style.top = y + 'px'; $('#top').append(b); return b; }
async function goClinic() {
  if (!running || busy || ending || !S.sick) return; busy = true; newJob(); closeTray(); SOUND.tap(); untouched = 0; const home = room, kind = S.sick;
  const c = clampFloor((camX + innerWidth / 2) / K, 830), m = evt('M1', c[0] + 110, c[1] + 20, 260, 'drop'); cat.look = c[0] + 10; goTo(c[0] - 110, c[1], 260).then(() => { cat.flip = 1; setPose('sad'); }); say('병원… 무서운데…', 3); meter(0); await wait(.5);
  let n = 0; const ok = await hands({ hint: '괜찮아! 이동장을 톡톡 두드려 줘', sec: 25, down(x, y) { if (!near(x, y, c[0] + 110, c[1] - 70, 170)) return; n++; pop(m); SOUND.tap(); meter(n / 3); if (n === 3) this.end(true); } });
  if (!ok) { m.remove(); setPose('sad'); return finish(); }
  await goTo(c[0] + 20, c[1], 260); hop(); await wait(.25); cat.hidden = true; cat.look = 0; pop(m); $('#bubble').classList.remove('on'); await wait(.7); $('#fade').classList.add('on'); SOUND.roll(); await wait(.5); m.remove();
  setRoom('clinic'); cat.perch = { k: .9, from: [940, 880] }; cat.x = 560; cat.y = 705; cat.flip = 1; cat.hidden = false; setPose('sad'); const slim = innerWidth / K < 1000, v = slim ? evt('V1', 560 + innerWidth / K / 2 - 100, 850, 300, 'vet') : evt('V1', 1010, 875, 420, 'vet'); let vb = slim ? vetSay('어서 와! 냥냥 동물병원이야.', 560, 375) : vetSay('어서 와! 냥냥 동물병원이야.'); const vet = t => { vb.textContent = t; pop(v); SOUND.meow(); }; $('#fade').classList.remove('on'); await wait(2.4);
  // 1. 체온
  vet('먼저 열을 재 볼까?'); await touchCat({ tool: 'thermo', hint: '체온계를 코큰이에게 대고 꾹 눌러 줘', hold: 2.5, sec: 25, onBeat(p) { SOUND.tap(); hint(`${(36 + p * (kind === 'cold' ? 3.4 : 2.4)).toFixed(1)}도…`); } }); vet(kind === 'cold' ? '열이 조금 있네.' : '열은 없구나. 잘했어!'); await wait(2);
  // 2. 청진기
  vet('이번엔 콩닥콩닥 소리를 듣자.'); await touchCat({ tool: 'steth', hint: '청진기를 코큰이 몸에 대고 꾹 눌러 줘', hold: 3, sec: 25, onBeat(p, x, y) { tone(75, 50, .12, { vol: .35 }); tone(65, 45, .12, { vol: .3, at: .16 }); burst('love', 1, x, y - 30); } }); await wait(.4);
  // 3. 아픈 곳마다 다른 치료
  if (kind === 'paw') {
    vet('발에 가시가 있네! 뽑아 주자.'); await wait(1.4); await closeup({ cls: 'paw', art: pawArt, hint: '가시를 하나씩 눌러 뽑아 줘', item: 'thorn', noise: SOUND.snip, at: [[34, 40, 25], [63, 30, -15], [52, 66, 35]] });
    vet('이제 붕대를 감아 주자.'); let b; await hands({ hint: '코큰이를 눌러 붕대를 감아 줘', sec: 20, down(x, y) { if (!onCat(x, y)) return; b = evt('M5', cat.x - 82, cat.y + 14, 74, '', '#top'); pop(b); SOUND.good(); this.end(true); } }); await wait(1.2);
  } else {
    if (kind === 'tummy') { vet('배를 살살 문질러 주면 좋아져.'); setPose('belly'); await touchCat({ hint: '코큰이 배를 살살 문질러 줘', need: 1900, onBeat(p, x, y) { SOUND.purr(); burst('love', 1, x, y - 40); } }); setPose('sit'); await wait(.4); }
    vet('약을 먹으면 금방 나을 거야.'); let k = 0; meter(0); await hands({ hint: '숟가락을 코큰이 입에 톡톡 대 줘', sec: 30, cool: 0, frame(dt) { this.cool -= dt; }, down(x, y) { holdTool('spoon', x, y); if (!onCat(x, y) || this.cool > 0) return; this.cool = .5; k++; SOUND.lap(); hop(); setPose('drink'); wait(.45).then(() => cat.pose === 'drink' && setPose(k > 1 ? 'sit' : 'turn')); say(['으, 쓰다!', '음… 딸기 맛?', '다 먹었다!'][k - 1], 1.5); meter(k / 3); if (k === 3) this.end(true); }, up() { $('#tool').hidden = true; } }); await wait(1);
  }
  setPose('happy'); hop(); vet('정말 씩씩하다! 이제 다 나았어.'); const s = evt('M7', cat.x + 24, cat.y - 22, 74, 'drop', '#top'); SOUND.good(); burst('clean', 7); burst('love', 5); say('하나도 안 무서웠어!', 3); await wait(3.6);
  $('#fade').classList.add('on'); await wait(.5); S.sick = null; S.stickers = (S.stickers || 0) + 1; S.today.counts.clinic = 9; for (const k of ['love', 'play']) S.needs[k] = clamp(S.needs[k] + 25); document.querySelectorAll('.evt').forEach(e => e.remove());
  cat.perch = null; setRoom(home === 'my' ? 'my' : 'living'); [cat.x, cat.y] = here().center; setPose('happy'); drawCat(); await wait(.2); $('#fade').classList.remove('on'); say('집이다! 고마워.', 3); toast(`씩씩 스티커 ${S.stickers}개`, img('M7')); await wait(2); finish();
}
// 보호자 화면에서 이벤트 바로 보기
async function showEvent(id) { if (busy || !running || ending) return; if (id === 'sick' && S.sick) S.sick = null; const out = ['squirrel', 'snow', 'gust'].includes(id); if (out !== (room === 'out')) { busy = true; newJob(); closeTray(); await travel(out ? 'out' : 'living'); busy = false; } runEvent(id); }
for (const n of ['V1', 'F1', 'F2', 'F3', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6']) new Image().src = `img/${n}.webp`;
