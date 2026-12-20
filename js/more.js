// 집에서 더 일어나는 일. 임시 그림은 img 폴더의 같은 번호 파일을 바꾸면 됩니다.
const evt = (name, x, y, w, cls = '', into) => addProp(img(name), x, y, w, 'evt ' + cls, into);
Object.assign(TOOL, { thermo: img('M2'), steth: img('M3'), spoon: img('M4'), band: img('M5'), shower: img('E5') });
// 코큰이 몸을 문지르거나(need는 거리) 누르고 있기(hold는 초)
async function touchCat({ tool = 'pet', hint: h, need = 0, hold = 0, sec = 30, onBeat }) {
  let last = null, sum = 0, beat = 0, held = 0; meter(0);
  return hands({ hint: h, sec,
    down(x, y) { holdTool(tool, x, y); last = [x, y]; }, move(x, y) { if (!last) return; holdTool(tool, x, y); const d = Math.min(160, Math.hypot(x - last[0], y - last[1])); last = [x, y]; if (hold || !onCat(x, y)) return; sum += d; beat += d; meter(sum / need); if (beat > 240) { beat = 0; onBeat && onBeat(sum / need, x, y); } if (sum > need) this.end(true); },
    frame(dt) { if (!hold || !last || !onCat(...last)) return; held += dt; beat += dt; meter(held / hold); if (beat > .5) { beat = 0; onBeat && onBeat(held / hold, ...last); } if (held > hold) this.end(true); },
    up() { last = null; $('#tool').hidden = true; } });
}
// 흩어진 것을 모두 눌러 없애기
async function tapAll(list, h, sec, onTap) {
  const total = list.length; meter(0);
  return hands({ hint: h, sec, down(x, y) { const o = list.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!o || !near(x, y, o.x, o.y, 85)) return; list.splice(list.indexOf(o), 1); o.e.classList.add('flyoff'); setTimeout(() => o.e.remove(), 600); SOUND.pop(); onTap && onTap(o); meter(1 - list.length / total); if (!list.length) this.end(true); } });
}
const clean = list => list.forEach(o => (o.e || o).remove());
Object.assign(EVENTS, {
  async thunder() {
    document.body.classList.add('storm'); const rain = document.createElement('div'); rain.className = 'rain evt'; $('#outside').append(rain); const boom = () => { rain.classList.remove('flash'); void rain.offsetWidth; rain.classList.add('flash'); wait(.35).then(() => { tone(90, 38, .9, { type: 'triangle', vol: .3 }); hiss(.8, 180, .5); }); };
    say('비가 많이 온다…', 2); await goTo(...SPOT.center, 260); await wait(1); boom(); await wait(.4); pounce.n++; hop(); setPose('shock'); say('으앙, 천둥이야!', 2.5); await wait(.7); setPose('sad'); setAct('shake');
    const ok = await touchCat({ hint: '무서워해. 코큰이를 쓰다듬어 달래 줘', need: 2600, sec: 30, onBeat(v, x, y) { SOUND.purr(); burst('love', 1, x, y - 40); if (v > .45) { setAct(''); setPose('loaf'); } } });
    setAct(''); if (ok) { boom(); await wait(.8); setPose('hold'); say('네가 있으니까 안 무서워!', 3); S.needs.love = clamp(S.needs.love + 15); burst('love', 6); } await wait(2); document.body.classList.remove('storm'); rain.remove(); if (ok) { setPose('happy'); say('비가 그쳤다!', 2); await wait(1.5); }
  },
  async robot() {
    const b = evt('E1', floor.right(800) + 60, 800, 190, 'robot'); let bx = floor.right(800) + 60, by = 800, tx = bx, ty = by, n = 0, ride = false; SOUND.roll(); goTo(here().center[0] - 80, 780, 260).then(() => { cat.flip = 1; });
    const drive = (dt, v) => { const d = Math.hypot(tx - bx, ty - by), s = Math.min(d, v * dt); if (d > 1) { bx += (tx - bx) / d * s; by += (ty - by) / d * s; } place(b, bx, by, 190 * depth(by)); return d < 3; };
    tx = here().center[0] + 130; cat.look = tx - 70; say('윙윙? 저게 뭐지?', 3);
    let ok = await hands({ hint: '로봇청소기를 눌러 봐', sec: 20, frame(dt) { drive(dt, 190); }, down(x, y) { if (near(x, y, bx, by - 30, 130)) this.end(true); } });
    if (ok) { await goTo(bx - 90, by - 6, 380); hop(); await wait(.2); ride = true; cat.look = 0; setPose('loaf'); say('출발!', 1.5); meter(0);
      const on = () => { cat.x = bx; cat.y = by - 50 * depth(by); cat.front = Math.round(by) + 2; };
      ok = await hands({ hint: '바닥을 눌러 코큰이를 태워 줘', sec: 40, frame(dt) { const at = drive(dt, 330); on(); if (at && this.go) { this.go = false; n++; meter(n / 5); SOUND.tap(); if (n === 3) say('와, 달린다!', 1.5); if (n === 5) this.end(true); } }, down(x, y) { if (this.go) return; [tx, ty] = clampFloor(x, y); if (Math.hypot(tx - bx, ty - by) < 60) return; this.go = true; cat.flip = tx > bx ? 1 : -1; SOUND.roll(); } });
      cat.front = 0; cat.x = Math.max(floor.left(by), bx - 100); cat.y = by; hop(); setPose('happy'); say('또 태워 줘!', 2); S.needs.play = clamp(S.needs.play + 15); burst('love', 3); }
    b.classList.add('slow'); b.style.left = '1560px'; await wait(1.5); b.remove();
  },
  async tissue() {
    const [cx, cy] = here().center, r = evt('E2', cx + 95, cy, 78, 'drop'); await goTo(cx, cy - 6, 320); cat.flip = 1; setPose('reach'); say('돌돌돌… 이거 재밌다!', 2.5); const bits = []; cat.look = cx + 40;
    for (let i = 0; i < 8; i++) { setAct('poke'); SOUND.sand(); const a = i / 8 * 6.28, [x, y] = clampFloor(cx + 40 + Math.cos(a) * Math.min(rand(190, 280), innerWidth / K / 2 - 75), Math.min(835, cy + Math.sin(a) * rand(50, 90))), e = evt('E3', cx + 95, cy - 40, 76 * depth(y), 'toss'); bits.push({ e, x, y: y - 20 }); requestAnimationFrame(() => { place(e, x, y); e.style.rotate = rand(-40, 40) + 'deg'; }); await wait(.32); }
    setAct(''); setPose('loaf'); say('내가 안 그랬어…', 3);
    const ok = await tapAll(bits, '휴지를 모두 눌러 치워 줘', 35); clean(bits); r.remove(); setPose('happy'); if (ok) { say('깨끗해졌다! 미안해.', 2.5); S.needs.clean = clamp(S.needs.clean + 6); S.needs.love = clamp(S.needs.love + 5); SOUND.good(); burst('clean', 5); } await wait(2);
  },
  async bath() {
    const [x, y] = clampFloor(here().center[0], 830), tub = evt('E4', x, y + 34, 330, 'drop'); await goTo(x - 150, y, 320); say('목욕이야? 으음…', 2); await wait(1); hop(); await wait(.2); cat.x = x; cat.y = y - 34; cat.front = 1; cat.flip = 1; setPose('sit'); tub.style.zIndex = 990; const foam = [];
    let ok = await touchCat({ hint: '코큰이를 문질러 거품을 내 줘', need: 2400, onBeat(v, fx, fy) { SOUND.brush(); const e = document.createElement('i'); e.className = 'foam evt'; e.style.cssText = `left:${fx + rand(-30, 30)}px;top:${fy + rand(-30, 30)}px;width:${rand(40, 70)}px`; $('#top').append(e); foam.push(e); if (foam.length === 4) { setPose('happy'); say('보글보글!', 1.5); } } });
    if (ok) ok = await touchCat({ tool: 'shower', hint: '샤워기로 거품을 씻어 줘', need: 2200, onBeat() { SOUND.lap(); setPose('wet'); foam.splice(0, 2).forEach(e => e.remove()); burst('water', 2); } });
    clean(foam); cat.front = 0; cat.x = x - 170; cat.y = y; hop(); await wait(.3); tub.remove(); setPose('wet'); setAct('shake'); say('푸르르르!', 1.5); burst('water', 7); await wait(1); setAct(''); setPose('groom'); if (ok) { S.needs.clean = clamp(S.needs.clean + 40); say('뽀송뽀송해!', 2); burst('clean', 5); SOUND.good(); } await wait(2);
  },
  async stars() {
    await goTo(...SPOT.window, 260); document.body.dataset.part = 'night'; await wait(.8); setPose('window'); say('별똥별이다! 소원 빌자.', 3); let n = 0, t = .5; const all = []; meter(0);
    await hands({ hint: '별똥별을 눌러 소원을 빌어 봐', sec: 30, frame(dt) { t -= dt; if (t < 0 && all.length < 2) { t = 1.3; const e = document.createElement('div'); e.className = 'meteor evt'; $('#outside').append(e); all.push({ e, x: rand(520, 650), y: rand(80, 130), v: rand(90, 130) }); } for (const o of all.slice()) { o.x += o.v * dt; o.y += o.v * .28 * dt; o.e.style.left = o.x + 'px'; o.e.style.top = o.y + 'px'; if (o.x > 900) { o.e.remove(); all.splice(all.indexOf(o), 1); } } },
      down(x, y) { const o = all.find(o => near(x, y, o.x, o.y, 75)); if (!o) return; o.e.remove(); all.splice(all.indexOf(o), 1); n++; SOUND.good(); burst('clean', 3, o.x, o.y + 40); meter(n / 3); if (n === 3) this.end(true); } });
    clean(all); if (n) { setPose('happy'); say(pick(['내일도 같이 놀게 해 주세요!', '간식 많이 주세요!', '우리 오래오래 친구 해요!']), 3); burst('love', 4); S.needs.love = clamp(S.needs.love + 10); if (n === 3) keep('star'); } await wait(2.5); document.body.dataset.part = part;
  },
  async party() {
    S.today.party = true; const [x, y] = clampFloor(here().center[0], 810), c = evt('E6', x + 130, y + 20, 220, 'drop'); cat.look = x + 30; await goTo(x - 60, y, 340); cat.flip = 1; say('우리 만난 지 벌써 일주일!', 3); SOUND.box(); const fire = [-47, -2, 42].map((d, i) => { const e = document.createElement('i'); e.className = 'flame evt'; const o = { e, x: x + 130 + d, y: y - 146 }; e.style.left = o.x + 'px'; e.style.top = o.y + 'px'; $('#top').append(e); return o; }); await wait(.6);
    meter(0); const ok = await hands({ hint: '촛불을 눌러 후 불어 줘', sec: 25, down(px, py) { const o = fire.slice().sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0]; if (!o || !near(px, py, o.x, o.y, 70)) return; fire.splice(fire.indexOf(o), 1); o.e.remove(); hiss(.3, 700, .3); meter(1 - fire.length / 3); if (!fire.length) this.end(true); } });
    clean(fire); if (ok) { hop(); setPose('happy'); say('축하해! 앞으로도 잘 부탁해!', 3); for (let i = 0; i < 26; i++) { const e = document.createElement('i'); e.className = 'confetti evt'; e.style.cssText = `left:${rand(x - 420, x + 420)}px;background:${pick(['#c4472f', '#e8a92d', '#3f8f7c', '#3f83b5', '#f3a0a8'])};animation-delay:${rand(0, 1.2)}s`; $('#top').append(e); setTimeout(() => e.remove(), 4500); } burst('love', 6); S.needs.love = clamp(S.needs.love + 20); keep(newTreasure()); } await wait(3); c.remove();
  },
  async walk() {
    if (room !== 'living') await travel('living'); await goTo(430, 840, 320); setPose('scratch'); setAct('scratch'); SOUND.ask(); say('산책 가고 싶어!', 5); let go = false;
    await hands({ hint: '코큰이를 누르면 산책을 가', sec: 15, down(x, y) { if (near(x, y, cat.x, cat.y - 120, 190)) { go = true; this.end(true); } } }); setAct(''); if (go) await travel('out'); else { setPose('sad'); say('다음엔 꼭 가자…', 2); await wait(1.5); }
  }
});
// 언제 일어날 수 있는지. 적지 않은 것은 집 어디서나 일어납니다.
const WHEN = {
  bird: () => room === 'living', thunder: () => room === 'living', stars: () => room === 'living' && part === 'night', bath: () => S.needs.clean < 75,
  party: () => S.playDays % 7 === 0 && !S.today.party, walk: () => !S.today.walked && part !== 'night',
  squirrel: () => room === 'out', snow: () => room === 'out', gust: () => room === 'out'
};
const EV_NAMES = { box: '택배 상자', gift: '코큰이의 선물', butterfly: '나비', bird: '창밖의 새', chase: '꼬리 잡기', thunder: '천둥 치는 날', robot: '로봇청소기', tissue: '휴지 소동', bath: '거품 목욕', stars: '별똥별', party: '7일 파티', walk: '산책 조르기', squirrel: '다람쥐 (밖)', snow: '첫눈 (밖)', gust: '바람 (밖)', sick: '아픈 날' };
