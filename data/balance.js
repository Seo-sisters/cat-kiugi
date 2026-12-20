// 모든 수치는 여기서 바꿉니다.
const BALANCE = {
  version: 2,
  dayMinutes: 10,              // 처음 하루 길이(실제 분)
  dayPace: { 5: 0.6, 10: 0.8, 20: 1 }, // 고를 수 있는 길이와 하루 동안 줄어드는 욕구의 양(20분 하루 = 1)
  clockStart: 7, clockEnd: 22, // 화면 시계
  parts: [                     // 하루 안에서의 비율
    { name: 'morning', until: 0.25 },
    { name: 'day', until: 0.65 },
    { name: 'evening', until: 0.90 },
    { name: 'night', until: 1 }
  ],
  newDayHour: 4,               // 새 하루가 열리는 시각
  idlePauseSec: 60,           // 터치가 없으면 멈추는 시간
  signalAt: 30, urgentAt: 10, refuseAt: 85, refuse: ['food', 'water', 'toilet', 'brush'], eventEverySec: [70, 120], treasureEverySec: [45, 80], signalEverySec: 20,
  sickChance: 0.1, sickWhenLow: 0.5, // 이벤트 때 아플 확률: 보통 날, 욕구를 오래 못 채운 날
  needs: {                     // start: 아침 시작값, drop: 20분 하루에서 1분당 감소
    hunger: { start: 55, drop: 5 },
    thirst: { start: 60, drop: 6 },
    clean:  { start: 75, drop: 3 },
    toilet: { start: 70, drop: 4 },
    play:   { start: 60, drop: 5 },
    love:   { start: 65, drop: 3 }
  },
  actions: {                   // main: 85 이상이면 거절하는 기준 욕구
    food:   { main: 'hunger', add: { hunger: 45, toilet: -8 } },
    water:  { main: 'thirst', add: { thirst: 50, toilet: -5 } },
    toilet: { main: 'toilet', add: { toilet: 80, clean: 5 } },
    play:   { main: 'play',   add: { play: 30, love: 5, hunger: -4, thirst: -5 } },
    pet:    { main: 'love',   add: { love: 20 } },
    brush:  { main: 'clean',  add: { clean: 35, love: 3 } },
    trick:  { main: 'love',   add: { love: 8, play: 12 } },
    study:  { main: 'love',   add: { love: 10, play: 12 } }
  }
};
