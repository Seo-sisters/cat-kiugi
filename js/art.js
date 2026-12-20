// 그림 연결. 파일을 바꾸려면 img 폴더의 같은 이름을 바꾸면 됩니다.
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
const img = (name, cls = '') => `<img class="pic ${cls}" src="img/${name}.webp" alt="" draggable="false">`;
// 버튼과 작은 아이콘
const I = {
  food: img('ic_I1'),
  water: img('ic_I2'),
  play: img('ic_I3'),
  pet: img('ic_I4'),
  brush: img('ic_I5'),
  trick: img('ic_I6'),
  toilet: img('ic_I7'),
  study: img('ic_I8'),
  clean: img('ic_I9'),
  love: img('ic_I10'),
  dry: img('ic_I11'),
  fish: img('ic_I12'),
  chicken: img('ic_I13'),
  bubble: img('ic_I14'),
  laser: img('ic_I15'),
  music: img('ic_I16'),
  face: img('ic_I17'),
  chin: img('ic_I18'),
  belly: img('ic_I19'),
  butt: img('ic_I20'),
  hug: img('ic_I21'),
  t_sit: img('ic_I22'),
  t_spin: img('ic_I23'),
  t_jump: img('ic_I24'),
  t_dead: img('ic_I25'),
  t_come: img('ic_I26'),
  feather: img('ic_T1'),
  paper: img('ic_T3'),
  box: img('ic_T7'),
  blanket: img('ic_T9'),
  towel: img('ic_H3'),
  treat: img('ic_H4'),
  nails: img('ic_H5'),
  teeth: img('ic_H6'),
  sound: svg(24, 24, '<path d="M3 9v6h4l6 5V4L7 9z" fill="#3a2a20"/><path class="wave" d="M16 8.5c2 2 2 5 0 7M18.5 6c3.5 3.500 3.500 8.500 0 12" stroke="#3a2a20" stroke-width="2" fill="none"/><path class="mute" d="m16 9 6 6m0-6-6 6" stroke="#3a2a20" stroke-width="2"/>'),
  gear: svg(24, 24, '<path d="M3 6h18M3 12h18M3 18h18" stroke="#3a2a20" stroke-width="2"/><path d="M7 3.500h3v5H7zM14 9.500h3v5h-3zM8 15.500h3v5H8z" fill="#3a2a20"/>'),
  album: svg(24, 24, '<path d="M2 5h20v15H2z" fill="#3a2a20"/><path d="M4 7h16v11H4z" fill="#fffaf0"/><path d="m4 17 5-6 4 4 2-2 5 4v1H4z" fill="#3a2a20"/>'),
  hangul: '<b class="glyph">가</b>',
  english: '<b class="glyph">A</b>',
  add: '<b class="glyph">1+2</b>',
};
// 손에 들고 쓰는 도구
const TOOL = { pet: img('H1'), brush: img('H2'), towel: img('H3'), treat: img('H4'), nails: img('H5'), teeth: img('H6') };
// 방 안 소품
const bowl = (kind, level, food) => img(kind === 'water' ? (level ? 'P10' : 'P9') : level ? { fish: 'P7', chicken: 'P8' }[food] || 'P6' : 'P5');
const litter = dirty => img(dirty ? 'P4' : 'P3');
const rugArt = img('P1'), bedArt = img('P2'), featherArt = img('T1'), yarnArt = img('T2'), paperArt = img('T3'), bookArt = img('T4'), toyArt = img('T5'), pencilArt = img('T6');
const cartonShut = img('T7'), cartonBack = img('T8'), cartonFront = img('T8f'), lumpArt = img('T9'), butterflyArt = img('T10', 'wing'), birdArt = img('T11'), pawArt = img('Z1'), mouthArt = img('Z2');
const dotArt = svg(40, 40, '<circle cx="20" cy="20" r="18" fill="#ff3b2f" opacity=".25"/><circle cx="20" cy="20" r="9" fill="#ff3b2f"/><circle cx="20" cy="20" r="4" fill="#fff"/>');
const TREASURES = {
  button: ['단추', img('B1')],
  shell: ['조개', img('B2')],
  leaf: ['나뭇잎', img('B3')],
  bell: ['방울', img('B4')],
  acorn: ['도토리', img('B5')],
  marble: ['구슬', img('B6')],
  ribbon: ['리본', img('B7')],
  star: ['별 조각', img('B8')],
};
// 처음 쓸 때 깜빡이지 않게 미리 불러오기
for (const html of [...Object.values(I), ...Object.values(TOOL), ...Object.values(TREASURES).map(t => t[1]), bowl('food', 1), bowl('food', 1, 'fish'), bowl('food', 1, 'chicken'), bowl('water', 1), litter(true), featherArt, yarnArt, paperArt, bookArt, toyArt, pencilArt, cartonShut, cartonBack, cartonFront, lumpArt, butterflyArt, birdArt, pawArt, mouthArt]) { const m = /src="([^"]+)/.exec(html); if (m) new Image().src = m[1]; }
