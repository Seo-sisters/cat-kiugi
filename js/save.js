// 저장과 날짜. 기록은 이 기기의 브라우저에만 남습니다.
const KEY = 'cotton-save-v1';
function dateKey(now = new Date()) {
  const d = new Date(now.getTime() - BALANCE.newDayHour * 3600e3);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function freshNeeds() {
  return Object.fromEntries(Object.entries(BALANCE.needs).map(([k, v]) => [k, v.start]));
}
function newSave() {
  return { version: 1, slot: 1, playDays: 0, stage: 'baby', met: false,
    today: { date: '', playedSec: 0, done: false, neglect: 0, counts: {} },
    needs: freshNeeds(), personality: [], sadStreak: 0, away: false,
    quizLevel: { hangul: 1, english: 1, add: 1 }, album: [], sound: true, dayMinutes: BALANCE.dayMinutes, treasures: {}, seen: {}, tricks: {}, room: 'living', favorite: ['dry', 'fish', 'chicken'][Math.floor(Math.random() * 3)], quizRun: {} };
}
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === 1) { const n = Object.assign(newSave(), s); if (!s.dayMinutes && n.today) n.today.playedSec *= BALANCE.dayMinutes / 20; if (!BALANCE.dayPace[n.dayMinutes]) n.dayMinutes = BALANCE.dayMinutes; return n; } } catch (e) {}
  return newSave();
}
function writeSave() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let S = loadSave();
function startDay() {
  S.today = { date: dateKey(), playedSec: 0, done: false, neglect: 0, counts: {} };
  S.needs = freshNeeds(); S.playDays++; writeSave();
}
