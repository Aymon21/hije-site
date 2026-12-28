// 그림 타일, 게임 배경, 버튼 동작
let still = false;

// 매번 같은 그림이 나오도록 고정된 난수
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// 누르거나 가만히 두면 그림이 바뀌는 타일 (그림 파일: tiles 폴더)
// 새로 그린 그림
const drawn = [
  'sword-night', 'sword-paper', 'warrior-ember', 'warrior-ink', 'pavilion-paper',
  'pavilion-night', 'crane-ink', 'crane-ember', 'bamboo-night', 'bamboo-paper',
  'plum-ember', 'plum-ink', 'fan-paper', 'fan-night', 'gourd-ink',
  'gourd-ember', 'pine-night', 'pine-paper', 'wave-ember', 'wave-ink',
  'planet-paper', 'planet-night', 'ship-ink', 'ship-ember', 'knight-night',
  'knight-paper', 'rabbit-ember', 'rabbit-ink', 'whale-paper', 'whale-night',
  'mark-ink', 'mark-ember', 'ridge-night', 'ridge-ember', 'ridge-paper',
  'ridge-ink',
];
// 게임 게임 배경
const scenes = [
  'scene-blossomroad', 'scene-cloudfalls', 'scene-forestbridge', 'scene-forestpavilion',
  'scene-harbor', 'scene-lantern', 'scene-mistbridge', 'scene-mistpavilion',
  'scene-moontomb', 'scene-moontree', 'scene-nightcastle', 'scene-nightstreet',
  'scene-pinefall', 'scene-pinehouse', 'scene-plumsunset', 'scene-rainygate',
  'scene-sunsetgate', 'scene-sunsettemple', 'scene-templegate', 'scene-thunder',
  'scene-thunderpeak', 'scene-watchtower', 'scene-waterfall',
];
// 게임 인물을 타일 화풍으로 다시 그린 그림
const people = [
  'person-bamboolady', 'person-elder', 'person-fanman', 'person-general',
  'person-plumlady', 'person-skylady', 'person-swordsman', 'person-youngsword',
];
// 몬스터와 보스
const foes = [
  'foe-assassin', 'foe-bandit', 'foe-bear', 'foe-beastking',
  'foe-bloodlord', 'foe-bloodplum', 'foe-boar', 'foe-fanlord',
  'foe-general', 'foe-ghostfire', 'foe-goldguard', 'foe-imugi',
  'foe-jiangshi', 'foe-necro', 'foe-pirate', 'foe-poison',
  'foe-redarmor', 'foe-rider', 'foe-saber', 'foe-snake',
  'foe-spider', 'foe-swordghost', 'foe-tiger', 'foe-wolf',
  'foe-wolfking',
];
// 기연 장면
const fates = [
  'fate-beggar', 'fate-drunkard', 'fate-farewell', 'fate-healer',
  'fate-herbalist', 'fate-lake', 'fate-plum',
];
const groups = [drawn, scenes, people, foes, fates];
// 타일 자리: #이 있는 칸에만 그림이 나온다 (넓은 화면 20칸, 휴대폰 7칸)
const maps = {
  hero: {
    wide: Array(9).fill('..........##########'),
    narrow: [...Array(4).fill('.......'), ...Array(5).fill('#######')]
  },
  strip: { wide: ['################'], narrow: ['#######'] }
};
const all = [];

function paint(tile, name) {
  tile.dataset.art = name;
  tile.innerHTML = `<img src="tiles/${name}.webp" alt="" width="400" height="400">`;
}
function flip(tile) {
  if (tile.classList.contains('flip')) return;
  tile.classList.add('flip');
  setTimeout(() => {
    if (!tile.isConnected) return;
    // 같은 묶음에 없는 그림 중에서 고른다
    const shown = new Set([...tile.parentNode.children].map(t => t.dataset.art));
    const pool = groups.flat().filter(name => !shown.has(name));
    paint(tile, pool[Math.floor(Math.random() * pool.length)]);
    tile.classList.remove('flip');
  }, 230);
}
const narrow = matchMedia('(max-width: 600px)');
const subject = name => name.split('-')[0];
function build(box) {
  const rows = maps[box.dataset.map][narrow.matches ? 'narrow' : 'wide'];
  const next = seeded(+box.dataset.seed || 5), mix = list => [...list].sort(() => next() - .5);
  const decks = groups.map(mix), left = deck => deck.length / groups[decks.indexOf(deck)].length, placed = {};
  box.replaceChildren();
  box.style.setProperty('--cols', rows[0].length);
  rows.forEach((row, y) => [...row].forEach((mark, x) => {
    if (mark !== '#') return;
    // 옆 칸과 다른 묶음에서, 많이 남은 묶음부터 고른다. 같은 소재와 색도 피한다
    const beside = [placed[`${x - 1},${y}`], placed[`${x},${y - 1}`]].filter(Boolean);
    const group = name => groups.findIndex(list => list.includes(name)), tone = name => name.split('-')[1];
    const order = decks.filter(deck => deck.length).sort((a, b) => left(b) - left(a));
    const deck = order.find(deck => beside.every(b => group(b) !== decks.indexOf(deck)))
      || order.find(deck => deck !== decks[group(beside[0])]) || order[0];
    const at = deck.findIndex(name => beside.every(b => subject(b) !== subject(name) && tone(b) !== tone(name)));
    const name = placed[`${x},${y}`] = deck.splice(Math.max(at, 0), 1)[0];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.tabIndex = -1;
    tile.style.gridArea = `${y + 1} / ${x + 1}`;
    paint(tile, name);
    tile.addEventListener('click', () => flip(tile));
    tile.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') flip(tile); });
    box.append(tile);
    all.push(tile);
  }));
}
function buildAll() {
  all.length = 0;
  document.querySelectorAll('.tiles').forEach(build);
}
narrow.addEventListener('change', buildAll);
buildAll();
setInterval(() => { if (!still && !document.hidden) flip(all[Math.floor(Math.random() * all.length)]); }, 1100);

// 게임 배경: 작은 그림을 누르면 바뀌고, 가만히 두면 차례로 넘어간다
const views = [...document.querySelectorAll('.views img')], picks = [...document.querySelectorAll('.picks button')];
let view = 0, picked = 0;
function show(n) {
  view = n;
  views.forEach((img, i) => { if (i === n) img.loading = 'eager'; img.classList.toggle('on', i === n); });
  picks.forEach((button, i) => button.setAttribute('aria-pressed', i === n));
}
picks.forEach((button, i) => button.addEventListener('click', () => { picked = Date.now(); show(i); }));
setInterval(() => { if (!still && !document.hidden && Date.now() - picked > 15000) show((view + 1) % views.length); }, 6000);

const motion = document.getElementById('motion');
motion.addEventListener('click', () => {
  still = !still;
  document.documentElement.classList.toggle('still', still);
  motion.textContent = still ? '움직임 켜기' : '움직임 멈추기';
  motion.setAttribute('aria-pressed', still);
});

const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('contact@hije.co.kr');
    copy.textContent = '복사했어요';
  } catch {
    copy.textContent = '복사하지 못했어요. 주소를 길게 눌러 주세요';
  }
  setTimeout(() => { copy.textContent = '주소 복사'; }, 2500);
});
