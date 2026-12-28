// 그림 타일, 숲, 버튼 동작
let still = false;

// 매번 같은 그림이 나오도록 고정된 난수
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const rand = seeded(77);

// 누르거나 가만히 두면 그림이 바뀌는 타일
const inks = { o: '#ff5314', b: '#1440ff', k: '#0b0a0a', w: '#fff' };
const pairs = ['ow', 'bw', 'ko', 'wb', 'ok', 'wo', 'kw', 'bo', 'wk', 'kb'];
const art = {
  sun: '<circle cx="50" cy="50" r="32"/>',
  quarter: '<path d="M0 0H100A100 100 0 0 1 0 100Z"/>',
  half: '<path d="M0 100a50 50 0 0 1 100 0zM0 50a50 50 0 0 1 100 0z"/>',
  ridge: '<path d="M0 100V72L24 40L44 62L72 22L100 58V100z"/>',
  pad: '<path d="M38 16h24v22h22v24H62v22H38V62H16V38h22z"/>',
  dots: '<circle cx="50" cy="24" r="13"/><circle cx="50" cy="76" r="13"/><circle cx="24" cy="50" r="13"/><circle cx="76" cy="50" r="13"/>',
  play: '<path d="M30 20v60l52-30z"/>',
  star: '<path d="M50 6Q54 46 94 50Q54 54 50 94Q46 54 6 50Q46 46 50 6z"/>',
  rings: '<g fill="none" stroke="currentColor" stroke-width="9"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="22"/></g><circle cx="50" cy="50" r="7"/>',
  leaf: '<path d="M0 0H50A50 50 0 0 1 100 50V100H50A50 50 0 0 1 0 50z"/>',
  comma: '<path d="M50 14a28 28 0 0 1 28 28c0 24-14 40-36 48l-5-10c10-5 14-9 17-14A28 28 0 1 1 50 14z"/>',
  mark: '<g fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M27 18V82M75 18V82M27 62L41 48L49 56L61 40L75 54"/></g><circle cx="52" cy="24" r="6"/>',
  wave: '<g fill="none" stroke="currentColor" stroke-width="9"><path d="M0 26q25-24 50 0t50 0M0 52q25-24 50 0t50 0M0 78q25-24 50 0t50 0"/></g>',
  rabbit: '<g transform="translate(14 6)"><ellipse cx="30" cy="22" rx="6" ry="20" transform="rotate(-10 30 22)"/><ellipse cx="46" cy="22" rx="6" ry="20" transform="rotate(10 46 22)"/><ellipse cx="38" cy="54" rx="24" ry="20"/><path d="M2 100a36 30 0 0 1 72 0z"/></g>'
};
const names = Object.keys(art);
const plan = ['quarter ko', 'sun wb', 'ridge ow', 'pad bw', 'leaf wo', 'rings bo', 'mark ok', 'half wk', 'star ko', 'quarter bw', 'ridge wo', 'comma kw', 'sun bo', 'wave wb', 'dots ok', 'play bw', 'leaf ko', 'rabbit ow', 'quarter wb', 'rings ko', 'half ow', 'wave bw', 'star wo', 'ridge kb', 'pad ok'];
const all = [];

function paint(tile, name, pair) {
  tile.dataset.art = name;
  tile.style.background = inks[pair[0]];
  tile.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" style="color:${inks[pair[1]]}">${art[name]}</svg>`;
}
function flip(tile) {
  if (tile.classList.contains('flip')) return;
  tile.classList.add('flip');
  setTimeout(() => {
    const next = names[(names.indexOf(tile.dataset.art) + 1 + Math.floor(Math.random() * 5)) % names.length];
    paint(tile, next, pairs[Math.floor(Math.random() * pairs.length)]);
    tile.classList.remove('flip');
  }, 230);
}
document.querySelectorAll('.tiles').forEach(box => {
  for (let i = 0; i < +box.dataset.count; i++) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.tabIndex = -1;
    paint(tile, ...plan[(i * (+box.dataset.step || 1)) % plan.length].split(' '));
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
