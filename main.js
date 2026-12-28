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
// 처음 배치 (왼쪽 위부터)
const plan = [
  'whale-paper', 'wave-ink', 'hero-youngsword', 'ridge-night', 'scene-waterfall',
  'mark-ember', 'pine-paper', 'ship-ember', 'scene-moontomb', 'bamboo-paper',
  'hero-fanman', 'sword-paper', 'ridge-paper', 'ridge-ink', 'bamboo-night',
  'scene-rainygate', 'crane-ink', 'knight-night', 'ship-ink', 'scene-sunsetgate',
  'mark-ink', 'plum-ember', 'fan-night', 'wave-ember', 'sword-night',
  'warrior-ember', 'hero-elder', 'crane-ember', 'scene-thunder', 'pine-night',
  'hero-plumlady', 'rabbit-ink', 'whale-night', 'pavilion-night', 'pavilion-paper',
  'hero-swordsman', 'plum-ink', 'scene-nightcastle', 'planet-paper', 'scene-sunsettemple',
  'scene-harbor', 'ridge-ember', 'hero-general', 'hero-bamboolady', 'scene-lantern',
  'rabbit-ember', 'warrior-ink', 'knight-paper', 'hero-skylady', 'gourd-ink',
];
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
document.querySelectorAll('.tiles').forEach(box => {
  for (let i = 0; i < +box.dataset.count; i++) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.tabIndex = -1;
    paint(tile, plan[(i * (+box.dataset.step || 1)) % plan.length]);
    tile.addEventListener('click', () => flip(tile));
    tile.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') flip(tile); });
    box.append(tile);
    all.push(tile);
  }
});
setInterval(() => { if (!still && !document.hidden) flip(all[Math.floor(Math.random() * all.length)]); }, 700);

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
