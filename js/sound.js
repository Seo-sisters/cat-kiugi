// 임시 소리. 녹음 파일이 생기면 이 파일만 바꾸면 됩니다.
let AC = null;
function soundOn() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); }
function tone(f1, f2, dur, { type = 'sine', vol = .12, at = 0 } = {}) {
  if (!AC || !S.sound) return;
  const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
}
function hiss(dur, freq, vol = .1, at = 0) {
  if (!AC || !S.sound) return;
  const t = AC.currentTime + at, n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(AC.destination); s.start(t);
}
const SOUND = {
  tap() { tone(520, 760, .09, { vol: .08 }); },
  meow() { tone(560, 880, .14, { type: 'triangle' }); tone(880, 480, .26, { type: 'triangle', at: .13 }); },
  ask() { tone(520, 760, .3, { type: 'triangle', vol: .1 }); },
  no() { tone(420, 330, .2, { type: 'triangle', vol: .08 }); },
  munch() { hiss(.08, 1500, .25); hiss(.07, 1100, .2, .13); },
  lap() { tone(700, 1050, .06, { vol: .07 }); tone(650, 980, .06, { vol: .06, at: .15 }); },
  purr() { for (let i = 0; i < 9; i++) hiss(.05, 160, .5, i * .07); },
  sand() { hiss(.25, 2600, .14); },
  brush() { hiss(.2, 3400, .08); },
  roll() { tone(380, 640, .12, { vol: .07 }); },
  pop() { tone(900, 1500, .06, { vol: .1 }); },
  chirp() { [0, .16, .4].forEach(a => tone(2100, 2900, .09, { vol: .05, at: a })); },
  scratch() { hiss(.16, 900, .22); },
  snip() { tone(1800, 2600, .04, { vol: .09 }); hiss(.04, 4000, .15); },
  note(i) { const f = [523, 587, 659, 784, 880][i]; tone(f, f, .5, { type: 'triangle', vol: .14 }); },
  box() { [4, 2, 3, 1, 2, 0, 4, 3].forEach((n, i) => { const f = [523, 587, 659, 784, 880][n] * 2; tone(f, f, .5, { vol: .05, at: i * .32 }); }); },
  good() { [660, 830, 990].forEach((f, i) => tone(f, f, .16, { vol: .08, at: i * .09 })); },
  sleep() { [523, 440, 392, 330].forEach((f, i) => tone(f, f, .5, { vol: .07, at: i * .38 })); }
};
