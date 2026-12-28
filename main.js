// 그림 타일, 숲, 버튼 동작
let still = false;

// 매번 같은 그림이 나오도록 고정된 난수
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const rand = seeded(77);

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
// 몽림 게임 이미지
const gameArt = [
  'hero-bamboolady', 'hero-elder', 'hero-fanman', 'hero-general', 'hero-plumlady',
  'hero-skylady', 'hero-swordsman', 'hero-youngsword', 'scene-harbor', 'scene-lantern',
  'scene-moontomb', 'scene-nightcastle', 'scene-rainygate', 'scene-sunsetgate', 'scene-sunsettemple',
  'scene-thunder', 'scene-waterfall',
];
// 타일 자리: #이 있는 칸에만 그림이 나온다 (넓은 화면 16칸, 휴대폰 7칸)
const maps = {
  hero: {
    wide: [
      '............####',
      '.........#.#####',
      '..........######',
      '.........#.#####',
      '...........##.##',
      '..........#.####',
      '.............##.',
    ],
    narrow: [
      '......#',
      '....###',
      '.......',
      '.......',
      '.......',
      '...#.##',
      '..#####',
      '.####.#',
      '#.#####',
      '...##.#',
    ]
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
    // 지금 화면에 없는 그림 중에서 고른다
    const shown = new Set(all.map(t => t.dataset.art));
    const pool = (Math.random() < .4 && gameArt.length ? gameArt : drawn).filter(name => !shown.has(name));
    paint(tile, pool.length ? pool[Math.floor(Math.random() * pool.length)] : tile.dataset.art);
    tile.classList.remove('flip');
  }, 230);
}
const narrow = matchMedia('(max-width: 600px)');
const subject = name => name.split('-')[0] + (gameArt.includes(name) ? name : '');
function build(box) {
  const rows = maps[box.dataset.map][narrow.matches ? 'narrow' : 'wide'];
  const next = seeded(+box.dataset.seed || 5), mix = list => [...list].sort(() => next() - .5);
  const decks = [mix(drawn), mix(gameArt)], placed = {};
  box.replaceChildren();
  box.style.setProperty('--cols', rows[0].length);
  rows.forEach((row, y) => [...row].forEach((mark, x) => {
    if (mark !== '#') return;
    // 세 칸에 한 칸은 게임 이미지, 옆 칸과 같은 소재는 피한다
    const deck = decks[(x + y * 2) % 3 === 0 && decks[1].length ? 1 : 0];
    if (!deck.length) deck.push(...mix(drawn));
    const beside = [placed[`${x - 1},${y}`], placed[`${x},${y - 1}`]].filter(Boolean);
    const tone = name => name.split('-')[1];
    let at = deck.findIndex(name => beside.every(b => subject(b) !== subject(name) && tone(b) !== tone(name)));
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

// 몽림 숲
function pine(x, y, height) {
  const tiers = 6, half = height * .24;
  let left = '', right = '';
  for (let i = 1; i <= tiers; i++) {
    const ty = y - height + height * .9 * i / tiers, tw = half * (.25 + .75 * i / tiers);
    right += `Q${x + tw * .35} ${ty - height * .05} ${x + tw} ${ty}Q${x + tw * .5} ${ty - 2} ${x + tw * .3} ${ty - height * .015}`;
    left = `L${x - tw * .3} ${ty - height * .015}Q${x - tw * .5} ${ty - 2} ${x - tw} ${ty}Q${x - tw * .35} ${ty - height * .05} ${x - tw * .22} ${ty - height * .13}` + left;
  }
  return `<path d="M${x} ${y - height}${right}L${x + 5} ${y + 40}H${x - 5}${left}Z"/>`;
}
function forest(selector, count, y, min, max, skip) {
  let out = `<rect x="-60" y="${y + 20}" width="1720" height="300"/>`;
  for (let i = 0; i < count; i++) {
    const x = -20 + 1640 * (i + rand() * .8) / count;
    if (!skip(x)) out += pine(x, y + 30 + rand() * 30, min + rand() * (max - min));
  }
  document.querySelector(selector).innerHTML = out;
}
forest('.t1', 34, 800, 90, 190, x => x > 1040 && x < 1370);
forest('.t2', 22, 880, 110, 230, x => x > 960 && x < 1440);
document.querySelector('.flies').innerHTML = Array.from({ length: 26 }, () =>
  `<circle cx="${rand() * 1600}" cy="${620 + rand() * 230}" r="${2 + rand() * 3}" style="animation-delay:-${rand() * 9}s"/>`).join('');

// 스크롤하면 달과 산이 서로 다른 속도로 움직인다
const game = document.querySelector('.game'), layers = game.querySelectorAll('[data-d]');
function parallax() {
  const box = game.getBoundingClientRect();
  if (still || box.bottom < 0 || box.top > innerHeight) return;
  for (const el of layers) el.style.transform = `translateY(${Math.max(0, box.top) * el.dataset.d * 1.6}px)`;
}
addEventListener('scroll', parallax, { passive: true });
parallax();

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
