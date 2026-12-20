// 저절로 일어나는 일과 보물
let eventIn = 50, treasureIn = 25, lastEvent = '', critter = null;
function newTreasure() { const keys = Object.keys(TREASURES), fresh = keys.filter(k => !S.treasures[k]); return pick(fresh.length ? fresh : keys); }
function keep(key) { S.treasures[key] = (S.treasures[key] || 0) + 1; SOUND.good(); toast(`${TREASURES[key][0]} 찾았다!`, TREASURES[key][1]); writeSave(); }
function toast(text, art) { const t = $('#toast'); t.innerHTML = art; t.append(text); t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2800); }
function hideTreasure() {
  if ($('.glint')) return;
  const [x, y] = pick(here().glints), key = newTreasure();
  const e = document.createElement('button'); e.className = 'glint'; e.setAttribute('aria-label', '반짝이는 것'); e.innerHTML = I.clean; e.style.cssText = `left:${x}px;top:${y}px`; $('#top').append(e);
  e.onpointerdown = ev => { ev.stopPropagation(); untouched = 0; e.remove(); burst('clean', 4, x, y); keep(key); if (!busy) { hop(); say(LINES.treasure, 1.8); } };
}
const EVENTS = {
  async box() {
    const x = 560, y = 840, b = addProp(cartonShut, x, y, 270, 'carton drop'); SOUND.tap(); goTo(x + 210, y - 10, 350).then(() => { cat.flip = -1; }); say(LINES.box, 4); let n = 0;
    const ok = await hands({ hint: '택배 상자를 톡톡 열어 봐', sec: 25, down(px, py) { if (near(px, py, x, y - 90, 160)) { n++; pop(b); SOUND.sand(); meter(n / 4); if (n === 4) this.end(true); } } });
    if (ok) { b.innerHTML = cartonBack; b.style.width = '310px'; b.style.zIndex = y - 2; const f = addProp(cartonFront, x, y, 310, 'carton'); f.style.zIndex = y + 2; keep(newTreasure()); await goTo(x, y - 14, 350); cat.y = y - 62; cat.x = x; b.style.zIndex = y - 70; hop(); setPose('happy'); say(LINES.inbox, 3); S.needs.play = clamp(S.needs.play + 10); await wait(5); hop(); cat.y = y + 4; f.remove(); }
    b.remove();
  },
  async butterfly() {
    const e = addProp(butterflyArt, 300, 300, 74, 'fly', '#top'); let t = 0, n = 0, bx = 300, by = 400; say(LINES.butterfly, 2);
    await hands({ hint: '나비를 눌러서 방 안을 날게 해 봐', sec: 16, ox: 0, frame(dt) { t += dt; bx = 720 + Math.sin(t * .7 + this.ox) * 380; by = 500 + Math.sin(t * 1.9) * 130; e.style.left = bx + 'px'; e.style.top = by + 'px'; const g = clampFloor(bx, by + 260); if (Math.hypot(g[0] - cat.x, g[1] - cat.y) > 60) { cat.goal = g; cat.speed = 280; cat.arrive = null; } else if (Math.random() < dt * 1.3) pounce(); }, down(x, y) { if (near(x, y, bx, by, 130)) { this.ox += 1.6; n++; SOUND.pop(); hop(); if (n === 4) this.end(true); } } });
    cat.goal = null; e.style.transition = 'top 1.5s'; e.style.top = '-120px'; setTimeout(() => e.remove(), 1600); S.needs.play = clamp(S.needs.play + 8); setPose('happy'); say('또 놀러 와!', 2);
  },
  async bird() { visitBird(); await goTo(...SPOT.window, 260); setPose('window'); say(LINES.bird, 3); await wait(5); },
  async gift() {
    const key = newTreasure(); await goTo(...clampFloor(1180, 620), 300); await wait(.8); const [x, y] = clampFloor((camX + innerWidth / 2) / K, 860); await goTo(x, y, 300);
    const g = addProp(TREASURES[key][1], x + 120, y + 8, 64, 'drop'); say(LINES.gift, 4); hop(); SOUND.meow();
    await hands({ hint: '코큰이의 선물을 눌러 봐', sec: 15, down(px, py) { if (near(px, py, x + 120, y - 25, 110)) this.end(true); } }); g.remove(); keep(key); setPose('happy');
  },
  async chase() { say(LINES.chase, 2); SOUND.roll(); await turnRound(4, .72, 70); setPose('curious'); say('어지러워…', 2); await wait(2); }
};
function visitBird() {
  if (critter) return; const b = critter = addProp(birdArt, 980, 120, 66, 'bird', '#outside'); requestAnimationFrame(() => { b.style.left = rand(660, 860) + 'px'; b.style.top = '246px'; }); SOUND.chirp();
  setTimeout(shooBird, 14000);
}
function shooBird() { if (!critter) return; const b = critter; critter = null; SOUND.chirp(); b.style.left = '430px'; b.style.top = '80px'; setTimeout(() => b.remove(), 1300); }
async function runEvent(want) {
  if (S.sick && !want) return;
  const ill = room !== 'out' && !S.today.sick && S.playDays > 1 && Math.random() < (S.today.neglect > 1 ? BALANCE.sickWhenLow : BALANCE.sickChance);
  const id = want || (ill ? 'sick' : pick(Object.keys(EVENTS).filter(k => k !== lastEvent && k !== 'sick' && (WHEN[k] ? WHEN[k]() : room !== 'out') && (room !== 'out' || WHEN[k])))); lastEvent = id; busy = true; newJob(); stopCat(); closeTray();
  meter(0); $('#bubble').classList.remove('on'); await EVENTS[id](); finish();
}
