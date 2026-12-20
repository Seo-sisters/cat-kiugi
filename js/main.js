// 하루의 흐름, 욕구, 버튼
const ACTIONS = [['food', '밥'], ['water', '물'], ['play', '놀이'], ['pet', '교감'], ['brush', '단장'], ['trick', '재주'], ['toilet', '화장실'], ['study', '공부']];
const NEEDS = [['hunger', '밥', 'food', 'food'], ['thirst', '물', 'water', 'water'], ['clean', '깨끗함', 'clean', 'brush'], ['toilet', '화장실', 'toilet', 'toilet'], ['play', '놀이', 'play', 'play'], ['love', '애정', 'love', 'pet']];
const TRAY = {
  food: [['dry', '사료', 'dry'], ['fish', '생선', 'fish'], ['chicken', '닭고기', 'chicken'], ['treat', '간식', 'treat']],
  get play() { return room === 'living' ? [['feather', '깃털', 'feather'], ['yarn', '털실', 'play'], ['bubbles', '비눗방울', 'bubble'], ['hide', '숨바꼭질', 'box']] : [['laser', '빛 잡기', 'laser'], ['blanket', '이불 까꿍', 'blanket'], ['paper', '종이공', 'paper'], ['music', '춤추기', 'music']]; },
  pet: [['head', '머리', 'face'], ['chin', '턱 긁기', 'chin'], ['belly', '배', 'belly'], ['butt', '궁디팡팡', 'butt'], ['hug', '안아주기', 'hug']],
  brush: [['comb', '빗질', 'brush'], ['face', '세수', 'towel'], ['nails', '발톱', 'nails'], ['teeth', '양치', 'teeth']],
  trick: [['sit', '앉아', 't_sit'], ['spin', '빙글', 't_spin'], ['jump', '점프', 't_jump'], ['dead', '빵!', 't_dead'], ['come', '이리 와', 't_come']],
  study: [['hangul', '한글', 'hangul'], ['english', '영어', 'english'], ['add', '덧셈', 'add']]
};
$('#needs').innerHTML = NEEDS.map(n => `<li id="n-${n[0]}" role="meter" aria-label="${n[1]}" aria-valuemin="0" aria-valuemax="100" title="${n[1]}">${I[n[2]]}<i><b></b></i></li>`).join('');
const drawActs = () => { $('#acts').innerHTML = (room === 'out' ? OUT_ACTS : ACTIONS).map(a => `<button id="a-${a[0]}" data-act="${a[0]}">${a[2] || I[a[0]]}<span>${a[1]}</span></button>`).join(''); }; drawActs();
$('#cat .flip').innerHTML = POSES.map(p => `<img src="img/cat_${p}.webp" data-p="${p}" alt="">`).join('');
$('#sound').innerHTML = I.sound; $('#gear').innerHTML = I.gear; $('#toAlbum').innerHTML = I.album;
place($('#food'), ...SPOT.food, 142); place($('#water'), ...SPOT.water, 138); place($('#litter'), ...SPOT.toilet, 172); place($('#bed'), SPOT.bed[0], SPOT.bed[1] + 30, 215);
$('#food').innerHTML = bowl('food', 0); $('#water').innerHTML = bowl('water', 0); $('#bed').innerHTML = bedArt; $('#rug').innerHTML = rugArt; $('#bed').style.zIndex = $('#rug').style.zIndex = 1;

let running = false, busy = false, speed = 1, job = 0, idleFor = 0, untouched = 0, signalIn = 4, saveIn = 10, lowFor = {}, timers = [], part = '', ending = false, guide = null, queued = null, tray = null, litterState = null;
const last = {};
const clamp = v => Math.max(0, Math.min(100, v));
const progress = () => S.today.playedSec / (S.dayMinutes * 60);
const wait = sec => new Promise(r => timers.push({ left: sec, r })); // 게임이 멈추면 함께 멈춤
function speak(list, key) {
  const used = last[key] || [], left = list.filter(t => !used.includes(t)), t = pick(left.length ? left : list);
  last[key] = [t, ...used].slice(0, Math.min(2, list.length - 1)); say(t);
}
function drawUI() {
  for (const [id, , , act] of NEEDS) {
    const v = S.needs[id], li = $('#n-' + id); li.querySelector('b').style.width = v + '%'; li.setAttribute('aria-valuenow', Math.round(v)); li.classList.toggle('low', v < BALANCE.signalAt);
    $('#a-' + act)?.classList.toggle('want', running && !busy && (guide ? guide === act : v < BALANCE.signalAt));
  }
  const c = Math.min(BALANCE.clockEnd * 60, BALANCE.clockStart * 60 + progress() * (BALANCE.clockEnd - BALANCE.clockStart) * 60);
  $('#clock').textContent = `${Math.max(1, S.playDays)}일째 ${Math.floor(c / 60)}:${String(Math.floor(c % 60 / 10) * 10).padStart(2, '0')}`;
  $('#sickbar').hidden = !(S.sick && running && !busy && !mode && !tray); if (S.sick && !$('#sickbar').hidden) $('#sickText').textContent = '코큰이가 ' + SICK[S.sick];
  const dirty = S.needs.toilet < 45; if (dirty !== litterState) { litterState = dirty; $('#litter').innerHTML = litter(dirty); }
}
function setPart(name, quiet) { if (part === name) return; part = name; document.body.dataset.part = name; if (!quiet && LINES.part[name] && !busy) say(LINES.part[name]); }

// ---------- 버튼 ----------
function closeTray() { tray = null; $('#tray').hidden = true; document.querySelectorAll('#acts button').forEach(b => b.classList.remove('on')); }
function press(id) {
  if (!running || ending) return; untouched = 0; SOUND.tap();
  if (mode) { queued = id; mode.end(false); return; }
  if (busy) { queued = id; return; }
  if (tray === id) return closeTray();
  closeTray(); if (!TRAY[id]) return act(id);
  if (BALANCE.refuse.includes(id) && S.needs[BALANCE.actions[id].main] >= BALANCE.refuseAt) return act(id);
  tray = id; $('#a-' + id).classList.add('on'); $('#tray').innerHTML = TRAY[id].map(t => `<button data-pick="${t[0]}">${I[t[2]]}<span>${t[1]}</span>${id === 'trick' ? `<em aria-label="${S.tricks[t[0]] || 0}단계">${'<i class="y"></i>'.repeat(S.tricks[t[0]] || 0)}${'<i></i>'.repeat(5 - (S.tricks[t[0]] || 0))}</em>` : ''}</button>`).join(''); $('#tray').hidden = false;
}
async function act(id, choice) {
  if (!running || busy || ending) return;
  newJob(); busy = true; stopCat(); closeTray(); $('#bubble').classList.remove('on'); cat.pose === 'sleep' && setPose('sit');
  if (BALANCE.refuse.includes(id) && S.needs[BALANCE.actions[id].main] >= BALANCE.refuseAt) { setPose('turn'); hop(); SOUND.no(); speak(LINES.refuse[id], 'no' + id); await wait(1.2); }
  else { hop(); if (room !== 'living' && ['food', 'water', 'toilet'].includes(id) && choice !== 'treat') { say(LINES.toLiving, 1.5); await wait(.8); await travel('living'); } const r = await DO[id](choice); if (r !== false) { await wait(1.5); if (guide === id) nextGuide(); } }
  finish();
}
function finish() {
  if (ending) return; cat.hidden = false; cat.big = 1; cat.front = cat.look = 0; endSpin(); setAct(''); $('#pads').hidden = true; $('#cat').classList.remove('nod'); if (!cat.goal) setPose('sit'); busy = false; idleFor = 2.5; signalIn = Math.max(signalIn, 5); $('#hint').hidden = true; writeSave();
  if (queued) { const q = queued; queued = null; q.startsWith('door:') ? changeRoom(q.slice(5)) : press(q); }
}
function give(id) {
  for (const [k, v] of Object.entries(BALANCE.actions[id].add)) S.needs[k] = clamp(S.needs[k] + v);
  S.today.counts[id] = (S.today.counts[id] || 0) + 1; SOUND.good(); speak(LINES[id], id);
}

// ---------- 스스로 움직이기 ----------
async function idle() {
  if (S.sick) { const j = newJob(); idleFor = 99; return feelSick(() => j === job && running && !busy); }
  if (Math.random() < .62) return habit(anyHabit());
  const j = newJob(), ok = () => j === job && running && !busy;
  if (Math.random() < .7) { const y = rand(here().min + 60, here().max - 10); await goTo(lerp(floor.left(y) + 30, floor.right(y) - 40, Math.random()), y); if (ok()) idleFor = rand(2, 5); }
  else { setPose(pick(['curious', 'sit', 'loaf', 'groom'])); idleFor = rand(3, 5); }
}
async function signal([id]) {
  if (room === 'out') { hop(); SOUND.ask(); return speak(LINES.signalOut, 'out'); }
  const j = newJob(), v = S.needs[id], at = room !== 'living' ? SPOT.center : { hunger: [SPOT.food[0] - 110, SPOT.food[1] - 12], thirst: [SPOT.water[0] - 120, SPOT.water[1] - 10], toilet: [SPOT.toilet[0] - 135, SPOT.toilet[1] + 25] }[id] || SPOT.center;
  idleFor = 9; await goTo(...at, 210); if (j !== job || busy) return;
  cat.flip = 1; setPose(v < BALANCE.urgentAt ? 'sad' : 'sit'); hop(); SOUND.ask(); speak(LINES.signal[id], 's' + id);
}

// ---------- 매 순간 ----------
function tick(dt) {
  const g = dt * speed, T = S.today, pace = 20 / S.dayMinutes * BALANCE.dayPace[S.dayMinutes]; T.playedSec += g; untouched += dt; saveIn -= dt;
  for (const [id] of NEEDS) {
    S.needs[id] = clamp(S.needs[id] - BALANCE.needs[id].drop * pace / 60 * g);
    if (S.needs[id] < BALANCE.urgentAt) { lowFor[id] = (lowFor[id] || 0) + g; if (lowFor[id] /* 하루의 1/20 */ >= S.dayMinutes * 3) { T.neglect++; lowFor[id] = 0; } } else lowFor[id] = 0;
  }
  setPart((BALANCE.parts.find(p => progress() < p.until) || BALANCE.parts[3]).name);
  if (mode) { mode.frame && mode.frame(dt); if (mode) { mode.left -= dt; if (mode.left <= 0) mode.end(false); } }
  if (!busy && !ending) {
    signalIn -= dt; if (!cat.goal) idleFor -= dt; if (!guide) { eventIn -= dt; treasureIn -= dt; }
    const low = NEEDS.filter(n => S.needs[n[0]] < BALANCE.signalAt).sort((a, b) => S.needs[a[0]] - S.needs[b[0]])[0];
    if (progress() >= 1) endDay();
    else if (treasureIn <= 0) { treasureIn = rand(...BALANCE.treasureEverySec); hideTreasure(); }
    else if (low && signalIn <= 0 && !guide) { signalIn = BALANCE.signalEverySec; signal(low); }
    else if (eventIn <= 0 && !tray) { eventIn = rand(...BALANCE.eventEverySec); runEvent(); }
    else if (idleFor <= 0 && !cat.goal && !guide) { idleFor = 99; idle(); }
  }
  if (saveIn < 0) { saveIn = 10; writeSave(); }
  if (untouched > BALANCE.idlePauseSec && !busy && !ending) pause(true);
}
let before = performance.now();
function frame(now) {
  const dt = Math.min(.1, (now - before) / 1000); before = now;
  if (running || ending) {
    for (const t of timers.slice()) { t.left -= dt; if (t.left <= 0) { timers.splice(timers.indexOf(t), 1); t.r(); } }
    moveCat(dt); if (say.left > 0 && (say.left -= dt) <= 0) $('#bubble').classList.remove('on');
  }
  if (running) tick(dt); if (running || ending) drawUI();
  drawCat(); camera(dt); requestAnimationFrame(frame);
}

// ---------- 하루의 시작과 끝 ----------
function show(id) { document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id); document.body.classList.toggle('covered', !!id); }
function nextGuide() { guide = { food: 'water', water: 'pet', pet: null }[guide]; if (guide) say(guide === 'water' ? '이제 물도 줄래?' : '교감을 눌러 쓰다듬어 줘!', 6); else { S.met = true; say('이제 같이 놀자!', 4); eventIn = 25; } writeSave(); }
function begin() {
  soundOn(); if (S.today.date !== dateKey()) startDay(); if (S.today.done) return showSleeping();
  show(''); running = true; ending = false; untouched = 0; idleFor = 4; signalIn = 8; before = performance.now(); SOUND.meow(); hop();
  if (!S.met) { guide = 'food'; say(LINES.hello[0], 3); setTimeout(() => { if (guide === 'food' && !busy && running) say('배고파! 밥을 눌러 줘.', 8); }, 3200); } else speak(LINES.again, 'again');
}
async function endDay() {
  if (ending) return; ending = true; newJob(); busy = true; cat.hidden = false; stopCat(); closeTray(); guide = null; document.querySelectorAll('.glint').forEach(g => g.remove()); say(LINES.part.night);
  if (room === 'out') await travel('living'); say(LINES.part.night);
  if (room === 'my') await climb(...MYBED); else await goTo(...SPOT.bed, 260); setPose('sleep'); say(LINES.sleep, 4); SOUND.sleep(); document.body.classList.add('asleep');
  const top = Object.entries(S.today.counts).sort((a, b) => b[1] - a[1])[0], scene = top ? top[0] : 'none';
  S.today.done = true; S.sadStreak = S.today.neglect >= 10 ? S.sadStreak + 1 : 0; S.album.push({ day: S.playDays, date: S.today.date, stage: S.stage, scene, room, text: LINES.diary[scene] }); writeSave();
  await wait(3.2); running = false; ending = false; busy = false; timers = []; openAlbum(true);
}
const MYBED = [1095, 640, .74, [840, 760]];
function showSleeping() { running = false; clearTemp(); document.body.classList.add('asleep'); setPart('night', true); stopCat(); if (room === 'my') { cat.perch = { k: MYBED[2], from: MYBED[3] }; [cat.x, cat.y] = MYBED; } else { cat.perch = null; [cat.x, cat.y] = SPOT.bed; } setPose('sleep'); $('#bubble').classList.remove('on'); drawUI(); show('sleeping'); }
const PHOTO = { food: 'eat', water: 'drink', play: 'run', pet: 'hold', brush: 'groom', toilet: 'curious', study: 'sit', trick: 'jump', walk: 'run', clinic: 'hold', none: 'sit' };
const photo = a => `<figure><div class="shot">${a.scene === 'walk' ? '<img class="r sky" src="img/room_out.webp" alt="">' : a.scene === 'clinic' ? '<img class="r" src="img/R1.webp" alt="">' : a.room === 'my' ? '<img class="r" src="img/room_my.webp" alt="">' : '<img class="v" src="img/window_day.webp" alt=""><img class="r" src="img/room.webp" alt="">'}<img class="c" src="img/cat_${PHOTO[a.scene] || 'sit'}.webp" alt="코큰이"></div><figcaption>${Number(a.day)}일째. ${LINES.diary[a.scene] || ''}</figcaption></figure>`;
function openAlbum(today) {
  $('#album h2').textContent = today ? '오늘의 사진' : '코큰이 앨범'; $('#photos').innerHTML = (today ? S.album.slice(-1) : S.album.slice().reverse()).map(photo).join('') || '<p>하루를 마치면 사진이 생겨요.</p>';
  $('#found').innerHTML = Object.entries(TREASURES).map(([k, [n, art]]) => `<li class="${S.treasures[k] ? '' : 'no'}">${art}<span>${S.treasures[k] ? n : '?'}</span></li>`).join('');
  $('#habits').innerHTML = ['living', 'my', 'out'].map(rm => { const h = Object.entries(HABITS).filter(([, v]) => v.room === rm); return `<li><b>${ROOMS[rm].name} ${h.filter(([k]) => S.seen[k]).length}/${h.length}</b>${h.map(([k, v]) => `<span class="${S.seen[k] ? '' : 'no'}">${S.seen[k] ? v.name : '?'}</span>`).join('')}</li>`; }).join(''); show('album');
}
function pause(idleStop) { if (!running || ending) return; running = false; writeSave(); $('#pause p').textContent = idleStop ? '코큰이가 기다리고 있어!' : '잠깐 쉬는 중이야!'; show('pause'); }
function resume() { soundOn(); untouched = 0; before = performance.now(); running = true; show(''); }

// ---------- 누르기와 끌기 ----------
const HOT = { // 방 안에서 누를 수 있는 곳 [[x1, y1, x2, y2], 하는 일]
  living: [
    [[465, 45, 950, 410], () => critter ? shooBird() : habit('chatter')], [[170, 110, 270, 380], () => { running = false; openAlbum(false); }],
    [[110, 590, 400, 755], () => habit('scratch')], [[130, 320, 475, 620], () => habit('sofa')], [[1025, 235, 1305, 785], () => habit('book')], [[500, 480, 720, 580], () => habit('wash')],
    [[900, 470, 1070, 560], () => press('toilet')], [[940, 815, 1080, 900], () => press('food')], [[1095, 780, 1235, 870], () => press('water')]],
  my: [
    [[890, 330, 1190, 425], () => habit('pillow')], [[870, 425, 1320, 900], () => habit(lastHabit === 'knead' ? 'cave' : 'knead')], [[430, 0, 1020, 360], () => habit('watch')], [[105, 110, 205, 380], () => { running = false; openAlbum(false); }],
    [[425, 385, 635, 540], () => habit('orgel')], [[425, 540, 635, 620], () => habit('knock')], [[638, 425, 775, 620], () => press('study')], [[140, 260, 405, 780], () => habit('pencil')], [[66, 540, 245, 925], () => habit('knock')]]
};
HOT.out = [[[585, 600, 735, 750], () => habit('deer')], [[1195, 525, 1280, 790], () => habit('lamp')], [[490, 700, 900, 790], () => press('sniff')], [[1170, 650, 1402, 780], () => press('sniff')], [[0, 630, 145, 770], () => press('sniff')], [[155, 625, 440, 715], () => press('cross')], [[0, 290, 300, 520], () => press('leaves')], [[1270, 440, 1402, 620], () => press('leaves')]];
HOT.clinic = [];
const stage = $('#stage');
stage.addEventListener('pointerdown', e => {
  if (!running || ending) return; e.preventDefault(); untouched = 0; pointerDown = true; const [x, y] = toRoom(e); try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  if (mode) { mode.down && mode.down(x, y); return; } if (busy) return; closeTray(); if (guide) return;
  if (!cat.hidden && onCat(x, y)) { if (tapCat) return tapCat(); hop(); SOUND.meow(); if (cat.pose === 'sleep') setPose('sit'); burst('love', 1); speak(LINES.touch, 'touch'); S.needs.love = clamp(S.needs.love + 1); return; }
  const h = HOT[room].find(([r]) => x > r[0] && x < r[2] && y > r[1] && y < r[3]); if (h) { SOUND.tap(); return h[1](); }
  if (y > here().min - 15) { const j = newJob(), g = clampFloor(x, y); idleFor = 99; goTo(...g, 260).then(() => { if (j === job) idleFor = 4; }); }
});
stage.addEventListener('pointermove', e => { if (running && mode && mode.move) mode.move(...toRoom(e)); });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { pointerDown = false; if (mode && mode.up) mode.up(); }));
$('#acts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.act); });
$('#tray').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SOUND.tap(); untouched = 0; act(tray, b.dataset.pick); } });
$('#qOpts').addEventListener('click', e => { const b = e.target.closest('button'); untouched = 0; if (b && mode && mode.pick) mode.pick(b); });
$('#door').onclick = () => changeRoom(); $('#walk').onclick = () => changeRoom('out'); $('#toClinic').onclick = goClinic;
$('#evList').innerHTML = Object.entries(EV_NAMES).map(([k, n]) => `<button data-e="${k}">${n}</button>`).join(''); $('#evList').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (S.today.date !== dateKey()) startDay(); if (S.today.done) { wake(); startDay(); } S.met = true; guide = null; $('#title').dataset.first = ''; resume(); wait(.3).then(() => showEvent(b.dataset.e)); };
$('#pads').addEventListener('pointerdown', e => { const b = e.target.closest('button'); untouched = 0; if (b && mode && mode.note) mode.note(+b.dataset.n); });
$('#stop').onclick = () => mode && mode.end(false);
$('#start').onclick = begin; $('#resume').onclick = resume; $('#seePhotos').onclick = () => openAlbum(false);
$('#toAlbum').onclick = () => { if (ending || mode) return; running = false; openAlbum(false); };
const goBack = () => { if (S.today.done && S.today.date === dateKey()) showSleeping(); else if (S.today.date === dateKey() && !$('#title').dataset.first) resume(); else show('title'); };
$('#albumClose').onclick = goBack;
function drawSound() { $('#sound').setAttribute('aria-pressed', S.sound); $('#sound').setAttribute('aria-label', S.sound ? '소리 끄기' : '소리 켜기'); }
$('#sound').onclick = () => { S.sound = !S.sound; soundOn(); drawSound(); SOUND.tap(); writeSave(); };
let hold; const gear = $('#gear');
gear.onpointerdown = () => { gear.classList.add('hold'); hold = setTimeout(() => { gear.classList.remove('hold'); openParent(); }, 1500); };
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => gear.addEventListener(t, () => { clearTimeout(hold); gear.classList.remove('hold'); }));
gear.oncontextmenu = e => e.preventDefault(); gear.onkeydown = e => { if (e.key === 'Enter') openParent(); };
let resetArmed = false, wasRunning = false;
const speedText = () => { $('#speed').textContent = speed === 1 ? '빠른 하루 켜기 (1분)' : '빠른 하루 끄기'; document.querySelectorAll('#length button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === S.dayMinutes)); };
function openParent() { if (ending) return; wasRunning = running; running = false; resetArmed = false; $('#reset').textContent = '처음부터 다시'; speedText(); show('parent'); }
$('#parentClose').onclick = () => { if (S.today.done && S.today.date === dateKey()) showSleeping(); else if (wasRunning) resume(); else show('title'); };
$('#speed').onclick = () => { speed = speed === 1 ? S.dayMinutes : 1; speedText(); };
$('#length').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = +b.dataset.m; S.today.playedSec *= m / S.dayMinutes; S.dayMinutes = m; if (speed !== 1) speed = m; speedText(); writeSave(); };
function wake() { document.body.classList.remove('asleep'); newJob(); if (mode) mode.end(false); timers = []; document.body.classList.remove('storm', 'snowy'); $('#fade').classList.remove('on'); cat.front = cat.look = 0; cat.spin = null; if (room === 'out' || room === 'clinic') setRoom('living'); document.querySelectorAll('.carton,.ball,.wand,.soap,.tuft,.fly,.evt').forEach(e => e.remove()); $('#quiz').hidden = $('#close').hidden = $('#hint').hidden = true; queued = null; busy = false; ending = false; guide = null; cat.hidden = false; cat.perch = null; $('#pads').hidden = true; stopCat(); [cat.x, cat.y] = SPOT.center; setPose('sit'); setPart('morning', true); eventIn = 40; treasureIn = 20; }
$('#nextDay').onclick = $('#again').onclick = () => { wake(); startDay(); begin(); };
$('#reset').onclick = () => { if (!resetArmed) { resetArmed = true; $('#reset').textContent = '한 번 더 누르면 모두 지워져요'; return; } { const m = S.dayMinutes; S = newSave(); S.dayMinutes = m; if (speed !== 1) speed = m; } setRoom('living'); writeSave(); wake(); drawUI(); show('title'); };
// 패드에서 빠르게 두드리거나 두 손가락을 대도 화면이 커지거나 밀리지 않게
const inCard = e => e.target.closest && e.target.closest('.card'); let lastTap = 0;
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!inCard(e) || e.touches.length > 1) e.cancelable && e.preventDefault(); }, { passive: false });
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTap < 400 && e.target.closest && e.target.closest('#stage,#close')) e.cancelable && e.preventDefault(); lastTap = n; }, { passive: false });
addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(false); });
addEventListener('pagehide', writeSave); document.addEventListener('dragstart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());

setRoom(ROOMS[S.room] ? S.room : 'living'); drawSound();
if (S.today.date === dateKey() && S.today.done) showSleeping();
else { setPart(S.today.date === dateKey() ? BALANCE.parts.find(p => progress() < p.until)?.name || 'night' : 'morning', true); drawUI(); cat.x = room === 'my' ? 640 : 700; cat.y = room === 'my' ? 700 : 650; show('title'); }
requestAnimationFrame(frame);
