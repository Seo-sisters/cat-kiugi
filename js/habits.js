// 방마다 다른 코큰이의 버릇. 저절로 하거나, 방 안의 물건을 누르면 합니다.
let tapCat = null;
function clearTemp() { document.querySelectorAll('.temp').forEach(e => e.remove()); tapCat = null; cat.big = 1; if (!busy) cat.hidden = false; setAct(''); }
function newJob() { clearTemp(); return ++job; }
// 잠깐 나타나는 물건. 누르면 f 실행
function thing(art, x, y, w, label, f) {
  const e = document.createElement('button'); e.className = 'prop temp thing'; e.setAttribute('aria-label', label); e.innerHTML = art; place(e, x, y, w); $('#floor').append(e);
  e.onpointerdown = ev => { ev.stopPropagation(); if (!running || busy) return; untouched = 0; f && f(e); }; return e;
}
const tidy = (e, line) => { SOUND.good(); burst('clean', 3, parseFloat(e.style.left), parseFloat(e.style.top) - 30); e.remove(); hop(); say(line, 2); S.needs.love = clamp(S.needs.love + 3); };
const HABITS = {
  // 거실
  scratch: { room: 'living', name: '소파 긁기', async run(ok) { await goTo(478, 770, 240); if (!ok()) return; cat.flip = -1; setPose('scratch'); setAct('scratch'); say('벅벅벅!', 2.500); tapCat = () => { tapCat = null; setAct(''); hop(); cat.flip = 1; setPose('sit'); SOUND.no(); say('앗, 들켰다!', 2); idleFor = 3; }; for (let i = 0; i < 12 && ok() && tapCat; i++) { SOUND.scratch(); await wait(.4); } } },
  chatter: { room: 'living', name: '새 보고 깍깍', async run(ok) { visitBird(); await goTo(...SPOT.window, 280); if (!ok()) return; setPose('window'); setAct('shake'); say('깍깍깍깍!', 2.500); for (let i = 0; i < 7 && ok(); i++) { tone(900, 700, .06, { vol: .06 }); await wait(.3); } if (ok()) { setAct(''); speak(LINES.window, 'window'); await wait(3); } } },
  sun: { room: 'living', name: '햇볕 쬐기', async run(ok) { await goTo(850, 545, 200); if (!ok()) return; setPose('loaf'); say('노릇노릇…', 2.500); await wait(8); } },
  zoom: { room: 'living', name: '우다다 달리기', async run(ok) { say('우다다다다!', 2); SOUND.meow(); for (let i = 0; i < 6 && ok(); i++) { const y = rand(620, 880); await goTo(i % 2 ? floor.left(y) + 40 : floor.right(y) - 60, y, 1050); if (ok()) SOUND.roll(); } if (ok()) { setPose('happy'); say('헥헥, 신난다!', 2); await wait(2); } } },
  book: { room: 'living', name: '책 떨어뜨리기', async run(ok) { await goTo(1075, 770, 220); if (!ok()) return; cat.flip = 1; setPose('curious'); say('이건 뭐지?', 1.600); await wait(1.2); if (!ok()) return; setPose('reach'); setAct('poke'); await wait(.4); if (!ok()) return; const e = thing(bookArt, 1205, 690, 84, '책 꽂아 주기', b => { tidy(b, '고마워, 헤헤.'); idleFor = 2; }); requestAnimationFrame(() => { e.style.top = '815px'; e.style.rotate = '24deg'; }); await wait(.35); if (!ok()) return; tone(160, 80, .15, { vol: .2 }); setAct(''); say('툭! 떨어졌네?', 3); await wait(7); } },
  roll: { room: 'living', name: '러그에서 뒹굴기', async run(ok) { await goTo(700, 690, 220); if (!ok()) return; setPose('belly'); setAct('wriggle'); say('데굴데굴!', 2.500); tapCat = () => { hop(); SOUND.meow(); burst('love', 3); say('배는 간지러워!', 1.6); }; await wait(5); if (ok()) { setAct(''); setPose('happy'); await wait(2); } } },
  sofa: { room: 'living', name: '소파 차지하기', async run(ok) { await climb(345, 520, .66, [480, 640]); if (!ok()) return; setPose('loaf'); speak(LINES.sofa, 'sofa'); await wait(7); } },
  wash: { room: 'living', name: '앞발로 세수', async run(ok) { await goTo(...SPOT.bed, 220); if (!ok()) return; setPose('groom'); setAct('lick'); say('할짝할짝', 2.500); for (let i = 0; i < 6 && ok(); i++) { SOUND.lap(); await wait(.6); } } },
  // 내 방
  knead: { room: 'my', name: '이불 꾹꾹이', async run(ok) { await climb(1095, 640, .74, [840, 760]); if (!ok()) return; setPose('knead'); setAct('knead'); say('꾹꾹꾹꾹…', 3); for (let i = 0; i < 8 && ok(); i++) { SOUND.purr(); await wait(.8); } } },
  cave: { room: 'my', name: '이불 속 숨기', async run(ok) { await climb(1095, 640, .74, [840, 760]); await wait(.3); if (!ok()) return; cat.hidden = true; const b = thing(lumpArt, 1095, 650, 195, '이불 들춰 보기', e => { e.remove(); cat.hidden = false; hop(); setPose('happy'); SOUND.meow(); say('까꿍! 어떻게 알았어?', 2.500); burst('love', 4); idleFor = 4; }); b.style.zIndex = 900; b.classList.add('wiggle'); say('나 없다…', 3); await wait(9); if (ok() && cat.hidden) { b.remove(); cat.hidden = false; hop(); setPose('sit'); say('아무도 못 찾았지!', 2); await wait(2); } } },
  pillow: { room: 'my', name: '베개 베고 낮잠', async run(ok) { await climb(1090, 492, .57, [840, 700]); if (!ok()) return; setPose('sleep'); say('네 냄새 난다… 쿨쿨', 3); await wait(9); } },
  watch: { room: 'my', name: '창밖 구경', async run(ok) { await goTo(...SPOT.window, 260); if (!ok()) return; setPose('window'); say(pick(['저 집에도 고양이가 살까?', '나무가 손 흔든다!', '누가 지나간다!']), 2.800); await wait(5); } },
  knock: { room: 'my', name: '장난감 톡 떨어뜨리기', async run(ok) { await goTo(570, 672, 240); if (!ok()) return; cat.flip = -1; const e = thing(toyArt, 462, 550, 54, '장난감 올려 주기', b => { tidy(b, '또 떨어뜨려야지!'); idleFor = 2; }); setPose('curious'); say('(빤히)', 1.500); await wait(1.5); if (!ok()) return; for (let i = 0; i < 3 && ok(); i++) { setPose('reach'); setAct('poke'); e.style.left = 462 - i * 9 + 'px'; SOUND.tap(); await wait(.5); } if (!ok()) return; e.style.top = '715px'; e.style.left = '432px'; e.style.rotate = '100deg'; await wait(.35); tone(220, 110, .14, { vol: .2 }); setAct(''); say('툭!', 2.500); await wait(7); } },
  orgel: { room: 'my', name: '오르골 듣기', async run(ok) { await goTo(640, 690, 260); if (!ok()) return; cat.flip = -1; setPose('happy'); setAct('sway'); SOUND.box(); for (let i = 0; i < 7 && ok(); i++) { burst('music', 1, 535, 470); await wait(.6); } if (ok()) { say('한 번 더 듣고 싶어.', 2); await wait(1.500); } } },
  stretch: { room: 'my', name: '매트에서 쭉쭉', async run(ok) { await goTo(430, 800, 220); if (!ok()) return; setPose('stretch'); setAct('stretch'); say('쭈우우욱!', 2.500); await wait(3); if (ok()) { setAct(''); setPose('happy'); say('시원하다!', 2); await wait(2); } } },
  pencil: { room: 'my', name: '색연필 굴리기', async run(ok) { await goTo(400, 780, 240); if (!ok()) return; cat.flip = 1; const e = thing(pencilArt, 470, 800, 58, '색연필 주워 주기', b => { tidy(b, '더 굴릴래!'); idleFor = 2; }); for (const x of [600, 730, 520]) { if (!ok()) return; setPose('reach'); setAct('poke'); SOUND.roll(); e.style.left = x + 'px'; e.style.top = rand(770, 860) + 'px'; e.style.rotate = rand(300, 800) + 'deg'; await wait(.3); if (!ok()) return; await goTo(x + (cat.x < x ? -90 : 90), parseFloat(e.style.top) - 8, 420); if (ok()) pounce(); await wait(.5); } if (ok()) { setPose('happy'); say('데구루루, 재밌다!', 2.500); await wait(5); } } }
};
let lastHabit = '';
async function habit(id) {
  const h = HABITS[id]; if (!h || busy || h.room !== room) return; const j = newJob(), ok = () => j === job && running && !busy; idleFor = 99; lastHabit = id;
  if (!S.seen[id]) toast(`새 버릇 발견: ${h.name}`, I.clean); S.seen[id] = (S.seen[id] || 0) + 1;
  await h.run(ok); if (ok()) { setAct(''); tapCat = null; if (!cat.hidden && cat.pose !== 'sleep') setPose('sit'); idleFor = rand(2, 4); }
}
function anyHabit() { const ids = Object.keys(HABITS).filter(k => HABITS[k].room === room && k !== lastHabit && !(part === 'morning' && k === 'pillow')), fresh = ids.filter(k => !S.seen[k]); return pick(fresh.length && Math.random() < .6 ? fresh : ids); }

// ---------- 방 옮기기 ----------
function setRoom(name) {
  room = name; S.room = name === 'my' ? 'my' : 'living'; if (name === 'out') S.today.walked = true; drawActs(); document.body.dataset.room = name; document.querySelectorAll('.glint').forEach(g => g.remove()); if (critter) { critter.remove(); critter = null; } camX = null;
  $('#door').innerHTML = name === 'living' ? '내 방 <b>▶</b>' : name === 'out' ? '<b>◀</b> 집으로' : '<b>◀</b> 거실'; $('#door').setAttribute('aria-label', name === 'living' ? '내 방으로 가기' : name === 'out' ? '집으로 가기' : '거실로 가기');
}
async function travel(to) {
  if (to === room) return; const from = room; stopCat(); offSofa(); cat.hidden = false; const front = [440, 850]; say(from === 'out' ? '집에 가자!' : LINES.move[to], 1.5); await goTo(...(to === 'out' ? front : here().door), 520); $('#fade').classList.add('on'); SOUND.roll(); await wait(.32);
  setRoom(to); [cat.x, cat.y] = from === 'out' ? front : here().door; cat.flip = to === 'my' || to === 'out' || from === 'out' ? 1 : -1; setPose('sit'); drawCat(); await wait(.12); $('#fade').classList.remove('on'); await goTo(...here().center, 360); writeSave();
}
async function changeRoom(to) { if (!ROOMS[to]) to = room === 'living' ? 'my' : 'living'; if (!running || ending) return; untouched = 0; SOUND.tap(); if (mode) { queued = 'door:' + to; mode.end(false); return; } if (busy) { queued = 'door:' + to; return; } busy = true; newJob(); closeTray(); if (to === 'out' && S.sick) { setPose('sad'); say('아파서 못 나가겠어…', 2); await wait(1.5); } else await travel(to); finish(); idleFor = 1; }
