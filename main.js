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
// 무림 그림: var(--back)은 타일 바탕색
const murim = {
  sword: '<g transform="rotate(40 50 50)"><path d="M50 -4L57 8V64H43V8z"/><path d="M50 10V60" stroke="var(--back)" stroke-width="2.5"/><path d="M30 64H70L66 73H34z"/><rect x="45.5" y="73" width="9" height="17"/><circle cx="50" cy="94" r="6"/></g>',
  hat: '<path d="M50 10Q60 28 97 46Q50 60 3 46Q40 28 50 10z"/><path d="M28 56Q50 63 72 56V62Q68 78 50 80Q32 78 28 62z"/><path d="M27 64Q50 72 73 64" fill="none" stroke="var(--back)" stroke-width="3"/><path d="M4 100Q10 80 34 79L50 93L66 79Q90 80 96 100z"/>',
  taegeuk: '<circle cx="50" cy="50" r="40"/><path d="M50 14A36 36 0 0 1 50 86A18 18 0 0 1 50 50A18 18 0 0 0 50 14z" fill="var(--back)"/><circle cx="50" cy="32" r="6" fill="var(--back)"/><circle cx="50" cy="68" r="6"/>',
  pavilion: '<circle cx="50" cy="13" r="5"/><path d="M8 38Q32 36 38 18H62Q68 36 92 38L86 47H14z"/><path d="M28 50H72V59H28z"/><path d="M0 76Q24 74 30 60H70Q76 74 100 76L93 85H7z"/><path d="M16 85h9v15h-9zM45.5 85h9v15h-9zM75 85h9v15h-9z"/>',
  bamboo: '<path d="M18 0h13v28H18zM18 32h13v34H18zM18 70h13v30H18zM66 0h13v14H66zM66 18h13v36H66zM66 58h13v42H66z"/><path d="M31 36Q44 18 60 26Q50 42 31 36zM31 72Q48 60 62 74Q46 84 31 72zM66 56Q50 60 42 48Q56 40 66 56z"/>',
  fan: '<path d="M50 88L6 42A62 62 0 0 1 94 42z"/><path d="M50 88L20 30M50 88L39 22M50 88L61 22M50 88L80 30" stroke="var(--back)" stroke-width="3"/><path d="M29 66A30 30 0 0 1 71 66" fill="none" stroke="var(--back)" stroke-width="3"/><circle cx="50" cy="88" r="6"/>',
  gourd: '<path d="M44 6h12v12H44z"/><circle cx="50" cy="34" r="18"/><circle cx="50" cy="68" r="27"/><path d="M30 49Q50 56 70 49" fill="none" stroke="var(--back)" stroke-width="5"/>'
};
const every = { ...art, ...murim };
const names = Object.keys(art), murimNames = Object.keys(murim);
// 처음 배치 (무림 그림은 세 칸에 한 칸 정도)
const plan = [
  'quarter ko', 'half wk', 'hat ow', 'wave bw', 'pad bw', 'ridge wo', 'taegeuk kw', 'dots ok', 'mark ok', 'wave wb',
  'pavilion wo', 'sun bo', 'star ko', 'rings bo', 'sword bw', 'rings bo', 'fan ow', 'rings ko', 'sun wb', 'bamboo kw',
  'play bw', 'quarter wb', 'gourd ow', 'comma kw', 'pavilion bw', 'quarter ko', 'half wk', 'sword kw', 'wave bw', 'pad bw',
  'ridge ow', 'bamboo wb', 'star wo', 'dots ok', 'taegeuk wb', 'half ow', 'rabbit bw', 'quarter bw', 'hat ko', 'ridge kb',
  'taegeuk bw', 'sun wo', 'rings ko', 'sword ow', 'star ko', 'play bw', 'gourd wo', 'leaf ko', 'comma kw', 'quarter wb'
];
const all = [];

function paint(tile, name, pair) {
  tile.dataset.art = name;
  tile.style.background = inks[pair[0]];
  tile.style.setProperty('--back', inks[pair[0]]);
  tile.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor" style="color:${inks[pair[1]]}">${every[name]}</svg>`;
}
function flip(tile) {
  if (tile.classList.contains('flip')) return;
  tile.classList.add('flip');
  setTimeout(() => {
    const pool = (Math.random() < .3 ? murimNames : names).filter(name => name !== tile.dataset.art);
    paint(tile, pool[Math.floor(Math.random() * pool.length)], pairs[Math.floor(Math.random() * pairs.length)]);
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
