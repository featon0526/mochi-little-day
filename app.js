/* =========================================================
   Mochi's Little Day
   11 段素材：01/03/05/07/09/11 主场景（循环）
             02/04/06/08/10 过渡（接前后两幕）
   side / sides 的值来自对每段视频里猫咪位置的逐帧分析
   ========================================================= */

const SEGMENTS = [
  {
    file: '01.mp4', type: 'main', label: '上线', egg: 'star',
    eyebrow: '08:00 · 出门前',
    name: '小糯米，准备营业',
    text: '把前爪摆正，把尾巴收好。今天的第一件事，是让我先拍够三张。',
    side: 'left', bg: '#d6c2d8', bg2: '#e2d2e6',
    stats: [['可爱电量', 88], ['尾巴摆动', 24]]
  },
  {
    file: '02.mp4', type: 'transition', label: '目标',
    eyebrow: '过渡 · 目标',
    name: '目标，毛线球',
    text: '画面左侧滚过来一颗彩色毛线球，小糯米的眼神变了。',
    sides: [{ t: 0, side: 'left' }], bg: '#cfc6d2', bg2: '#d9cddb'
  },
  {
    file: '03.mp4', type: 'main', label: '玩耍', egg: 'ripple',
    eyebrow: '09:30 · 客厅',
    name: '毛线球警报响起',
    text: '毛线球一滚，全世界的注意力都归它了。',
    side: 'left', bg: '#c2e1ce', bg2: '#cbe6d3',
    stats: [['玩心值', 96], ['专注度', 92]]
  },
  {
    file: '04.mp4', type: 'transition', label: '转身',
    eyebrow: '过渡 · 转身',
    name: '转身也要有仪式感',
    text: '毛线球在身后，转身要带一点戏：尾巴先走，眼睛后到。',
    sides: [{ t: 0, side: 'left' }, { t: 2.2, side: 'right' }], bg: '#f5e9da', bg2: '#f3e9d9'
  },
  {
    file: '05.mp4', type: 'main', label: '可爱', egg: 'heart',
    eyebrow: '11:00 · 地毯边',
    name: '爪爪清洁，顺便营业',
    text: '舔完爪子还要偷看你一眼，洁癖和可爱可以同时完成。',
    side: 'right', bg: '#f7e8d9', bg2: '#f7e8d8',
    stats: [['好奇值', 95], ['清洁度', 99]]
  },
  {
    file: '06.mp4', type: 'transition', label: '寻找',
    eyebrow: '过渡 · 寻找',
    name: '纸箱入口出现',
    text: '沙发边多了一个纸箱。先闻一闻，再决定要不要进去。',
    sides: [{ t: 0, side: 'right' }, { t: 3.4, side: 'left' }], bg: '#aed9f0', bg2: '#afdcf5'
  },
  {
    file: '07.mp4', type: 'main', label: '纸箱', egg: 'sticker',
    eyebrow: '14:20 · 纸箱里',
    name: '纸箱宇宙已开启',
    text: '半个身子探进去，纸箱里就是另一个宇宙，只有它知道密码。',
    side: 'left', bg: '#add9f8', bg2: '#acd9f7',
    stats: [['领地占有', 98], ['冒险值', 87]]
  },
  {
    file: '08.mp4', type: 'transition', label: '回落',
    eyebrow: '过渡 · 回落',
    name: '从纸箱慢慢退场',
    text: '探险结束，先退后半步，再体面地走出来。',
    sides: [{ t: 0, side: 'left' }, { t: 2.1, side: 'right' }], bg: '#d6ddc5', bg2: '#cedacc'
  },
  {
    file: '09.mp4', type: 'main', label: '哈欠', egg: 'bubble',
    eyebrow: '20:10 · 灯下',
    name: '哈欠正在加载',
    text: '打哈欠的时候眼睛会先闭上，然后整个身子一起软下来。',
    side: 'right', bg: '#d9e3c6', bg2: '#dee8ce',
    stats: [['困意值', 78], ['电量剩余', 22]]
  },
  {
    file: '10.mp4', type: 'transition', label: '回窝',
    eyebrow: '过渡 · 回窝',
    name: '今日终点已确认',
    text: '步子慢下来，目的地是那块紫色软垫。',
    sides: [{ t: 0, side: 'right' }, { t: 2.4, side: 'left' }], bg: '#d5d6ca', bg2: '#dbd8d4'
  },
  {
    file: '11.mp4', type: 'main', label: '睡觉', egg: 'sleep',
    eyebrow: '23:00 · 睡前',
    name: '今日营业结束',
    text: '月亮出来了。今天攒下的所有精力，都拿去睡觉。',
    side: 'left', bg: '#d4c2dc', bg2: '#e0d0e9',
    stats: [['睡眠值', 100], ['梦游指数', 6]]
  }
];

/* ---------------- dom ---------------- */

const stageEl   = document.getElementById('stage');
const fxEl      = document.getElementById('fx');
const copyEl    = document.getElementById('copy');
const eyebrowEl = document.getElementById('eyebrow');
const nameEl    = document.getElementById('name');
const textEl    = document.getElementById('text');
const indexEl   = document.getElementById('index');
const navEl     = document.getElementById('nav');
const timelineEl= document.getElementById('timeline');
const statusEl  = document.getElementById('status');
const statItems = document.getElementById('statusItems');
const progressEl= document.getElementById('progress');
const progWrap  = document.getElementById('progress-wrap');
const hintEl    = document.getElementById('hint');
const replayEl  = document.getElementById('replay');
const bootEl    = document.getElementById('boot');

const scenes = [0, 1].map((n) => {
  const root = document.getElementById('s' + n);
  return { root, main: root.querySelector('.main'), back: root.querySelector('.back') };
});

let active = 0;
let index = -1;
let busy = false;
let swapSeq = 0;
let currentSide = '';
let wheelAcc = 0;
let wheelLockAt = 0;
let statusAt = 0;
let firstReady = false;

const videoUrl  = (i) => `./assets/videos/${SEGMENTS[i].file}`;
const posterUrl = (i) => `./assets/posters/${SEGMENTS[i].file.replace('.mp4', '.jpg')}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- build ui ---------------- */

function buildNav(){
  navEl.innerHTML = '';
  SEGMENTS.forEach((seg, i) => {
    if (seg.type !== 'main') return;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = seg.label;
    b.dataset.target = String(i);
    b.addEventListener('click', () => { hideHint(); go(i); });
    navEl.appendChild(b);
  });
}

function buildTimeline(){
  timelineEl.innerHTML = '';
  SEGMENTS.forEach((seg, i) => {
    const b = document.createElement('button');
    b.className = 'node' + (seg.type === 'transition' ? ' node--transit' : '');
    b.type = 'button';
    b.dataset.target = String(i);
    b.innerHTML = `<span class="node__dot"></span><span class="node__label">${seg.label}</span>`;
    b.addEventListener('click', () => { hideHint(); go(i); });
    timelineEl.appendChild(b);
  });
}

function renderActiveStates(i){
  navEl.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.target) === i);
  });
  timelineEl.querySelectorAll('.node').forEach((b) => {
    const t = Number(b.dataset.target);
    b.classList.toggle('is-current', t === i);
    b.classList.toggle('is-past', t < i);
  });
}

function sideAt(seg, t){
  if (!seg.sides) return seg.side;
  let side = seg.sides[0].side;
  for (const s of seg.sides) if (t >= s.t) side = s.side;
  return side;
}

function applySide(side){
  if (side === currentSide) return;
  currentSide = side;
  copyEl.dataset.side = side;
}

function renderCopy(seg, i){
  copyEl.classList.toggle('is-transit', seg.type === 'transition');
  eyebrowEl.textContent = seg.eyebrow;
  nameEl.textContent = seg.name;
  textEl.textContent = seg.text;
  indexEl.textContent = seg.type === 'main'
    ? `${String(i + 1).padStart(2, '0')} / ${String(SEGMENTS.length).padStart(2, '0')} · ${seg.label}`
    : '';

  currentSide = '';
  applySide(sideAt(seg, 0));

  // 轻微淡入，避免文案硬切
  copyEl.style.opacity = '0';
  requestAnimationFrame(() => { copyEl.style.opacity = ''; });

  statusEl.classList.toggle('is-hidden', seg.type !== 'main');
  if (seg.type === 'main') renderStats(seg, 0);
}

function renderStats(seg, t){
  statItems.innerHTML = '';
  seg.stats.forEach(([k, base], i) => {
    const value = clamp(Math.round(base + Math.sin(t * 1.3 + i * 2.1) * 2.4), 0, 100);
    const row = document.createElement('div');
    row.className = 'stat';
    row.innerHTML =
      `<span class="stat__k">${k}</span>` +
      `<span class="stat__bar"><i style="width:${value}%"></i></span>` +
      `<span class="stat__v">${k === '梦游指数' ? String(value).padStart(2, '0') : value + '%'}</span>`;
    statItems.appendChild(row);
  });
}

function updateStats(seg, t){
  const rows = statItems.children;
  seg.stats.forEach(([k, base], i) => {
    const row = rows[i];
    if (!row) return;
    const value = clamp(Math.round(base + Math.sin(t * 1.3 + i * 2.1) * 2.4), 0, 100);
    const bar = row.querySelector('.stat__bar i');
    const num = row.querySelector('.stat__v');
    if (bar) bar.style.width = value + '%';
    if (num) num.textContent = k === '梦游指数' ? String(value).padStart(2, '0') : value + '%';
  });
}

/* ---------------- playback ---------------- */

function firstFrame(video){
  return new Promise((resolve) => {
    if (video.readyState >= 2) return resolve();
    let settled = false;
    const fin = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener('loadeddata', fin);
      resolve();
    };
    video.addEventListener('loadeddata', fin);
    setTimeout(fin, 900);
  });
}

async function go(i){
  if (busy) return;
  i = clamp(i, 0, SEGMENTS.length - 1);
  if (i === index) return;

  busy = true;
  const seg = SEGMENTS[i];
  const isMain = seg.type === 'main';
  const incoming = scenes[1 - active];
  const outgoing = scenes[active];

  try {
    // 1. 准备新的一段：主画面 + 同源模糊衬底，先把第一帧解码好，避免露出白底
    incoming.main.pause();
    incoming.back.pause();
    incoming.main.loop = isMain;
    incoming.back.loop = isMain;
    incoming.main.poster = posterUrl(i);
    incoming.main.src = videoUrl(i);
    incoming.back.src = videoUrl(i);
    incoming.main.load();
    incoming.back.load();

    await firstFrame(incoming.main);
    const playing = incoming.main.play().catch(() => {});
    incoming.back.play().catch(() => {});
    await Promise.race([playing, sleep(420)]);

    // 2. 交叉切换：新画面淡入，旧画面保持可见直到淡入完成
    incoming.root.classList.add('is-active');
    outgoing.root.classList.remove('is-active');
    document.documentElement.style.setProperty('--bg', seg.bg);
    document.documentElement.style.setProperty('--bg2', seg.bg2 || seg.bg);

    index = i;
    active = 1 - active;

    renderCopy(seg, i);
    renderActiveStates(i);
    progWrap.classList.toggle('is-transit', seg.type === 'transition');

    // 3. 淡出结束后再释放旧解码器（若期间又开始新的切换则跳过）
    const mySeq = ++swapSeq;
    setTimeout(() => {
      if (mySeq !== swapSeq) return;
      outgoing.main.pause();
      outgoing.back.pause();
      outgoing.main.removeAttribute('src');
      outgoing.back.removeAttribute('src');
      try { outgoing.main.load(); outgoing.back.load(); } catch (e) {}
    }, 700);

    // 4. 预热下一段
    warm(i + 1);
    warm(i + 2);

    if (!firstReady) {
      firstReady = true;
      bootEl.classList.add('is-done');
    }
  } finally {
    setTimeout(() => { busy = false; }, 620);
  }
}

const cache = new Map();
function warm(i){
  if (i < 0 || i >= SEGMENTS.length || cache.has(i)) return;
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = videoUrl(i);
  v.load();
  cache.set(i, v);
  if (cache.size > 3) {
    const oldest = cache.keys().next().value;
    if (oldest !== i) {
      const el = cache.get(oldest);
      if (el) { el.removeAttribute('src'); try { el.load(); } catch (e) {} }
      cache.delete(oldest);
    }
  }
}

/* 过渡播放结束 -> 自动进入下一幕主场景 */
scenes.forEach((s) => {
  s.main.addEventListener('ended', () => {
    if (s !== scenes[active]) return;
    const seg = SEGMENTS[index];
    if (seg && seg.type === 'transition') go(index + 1);
  });
});

/* ---------------- loop ---------------- */

function tick(now){
  const seg = SEGMENTS[index];
  const v = scenes[active].main;

  if (seg && v && v.duration) {
    const t = v.currentTime;
    progressEl.style.width = clamp((t / v.duration) * 100, 0, 100) + '%';

    if (seg.type === 'transition') {
      applySide(sideAt(seg, t));
    }

    if (seg.type === 'main' && now - statusAt > 140) {
      statusAt = now;
      updateStats(seg, t);
    }
  }
  requestAnimationFrame(tick);
}

/* ---------------- navigation ---------------- */

function hideHint(){ hintEl.classList.add('is-hidden'); }

function isTransition(){ return SEGMENTS[index] && SEGMENTS[index].type === 'transition'; }

function step(dir){
  if (busy || isTransition()) return;
  if (dir > 0) {
    if (index >= SEGMENTS.length - 1) return;
    go(index + 1);
  } else {
    let i = index - 1;
    while (i >= 0 && SEGMENTS[i].type === 'transition') i--;
    if (i >= 0) go(i);
  }
}

function requestStep(dir){
  const now = performance.now();
  if (now - wheelLockAt < 780) return;
  wheelLockAt = now;
  hideHint();
  step(dir);
}

window.addEventListener('wheel', (e) => {
  if (busy || isTransition()) return;
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) < 34) return;
  const dir = wheelAcc > 0 ? 1 : -1;
  wheelAcc = 0;
  requestStep(dir);
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) {
    e.preventDefault();
    requestStep(1);
  } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    requestStep(-1);
  }
});

let touchY = null;
window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchend', (e) => {
  if (touchY === null) return;
  const dy = touchY - e.changedTouches[0].clientY;
  touchY = null;
  if (Math.abs(dy) > 42) requestStep(dy > 0 ? 1 : -1);
}, { passive: true });

replayEl.addEventListener('click', () => {
  hideHint();
  if (index === 0) {
    const v = scenes[active].main;
    if (v) { v.currentTime = 0; v.play().catch(() => {}); }
    return;
  }
  go(0);
});

/* ---------------- easter eggs ---------------- */

let fxSeq = 0;
function spawn(cls, text, x, y, opts = {}){
  const node = document.createElement(text ? 'span' : 'span');
  node.className = 'fx-item ' + cls;
  if (text) node.textContent = text;
  node.style.left = x + 'px';
  node.style.top = y + 'px';
  if (opts.dx) node.style.setProperty('--dx', opts.dx + 'px');
  if (opts.dy) node.style.setProperty('--dy', opts.dy + 'px');
  if (opts.scale) node.style.setProperty('--scale', opts.scale);
  if (opts.rot) node.style.setProperty('--rot', opts.rot + 'deg');
  if (opts.delay) node.style.animationDelay = opts.delay + 'ms';
  if (opts.size) node.style.fontSize = opts.size + 'px';
  fxEl.appendChild(node);
  fxSeq += 1;
  const life = opts.life || 1300;
  setTimeout(() => node.remove(), life);
  return node;
}

function eggStar(x, y){
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI * 2 * k) / 6 + Math.random() * 0.5;
    const r = 30 + Math.random() * 40;
    spawn('fx-star', '✦', x, y, {
      dx: Math.cos(a) * r, dy: Math.sin(a) * r,
      size: 10 + Math.random() * 8, delay: k * 22
    });
  }
}

function eggRipple(x, y){
  for (let k = 0; k < 2; k++) {
    const n = document.createElement('span');
    n.className = 'fx-item fx-ripple';
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    n.style.animationDelay = (k * 130) + 'ms';
    fxEl.appendChild(n);
    setTimeout(() => n.remove(), 1400);
  }
}

function eggHeart(x, y){
  for (let k = 0; k < 4; k++) {
    spawn('fx-heart', '♥', x + (k - 1.5) * 16, y, {
      dx: (k - 1.5) * 14, dy: -60 - Math.random() * 30,
      size: 12 + Math.random() * 8, delay: k * 60
    });
  }
}

function eggSticker(x, y){
  const n = document.createElement('span');
  n.className = 'fx-item fx-sticker';
  n.textContent = '秘密基地 +1';
  n.style.left = x + 'px';
  n.style.top = y + 'px';
  fxEl.appendChild(n);
  setTimeout(() => n.remove(), 1300);
}

function eggBubble(x, y){
  for (let k = 0; k < 4; k++) {
    spawn('fx-bubble', '', x + (k - 1.5) * 12, y, {
      dx: (k - 1.5) * 8, dy: -50 - Math.random() * 40,
      scale: 1.6, delay: k * 90
    });
  }
}

function eggSleep(x, y){
  for (let k = 0; k < 5; k++) {
    spawn('fx-sleep', '✧', x + (Math.random() - 0.5) * 30, y, {
      dx: (Math.random() - 0.3) * 50, dy: -40 - Math.random() * 40,
      size: 10 + Math.random() * 8, delay: k * 70
    });
  }
}

const EGGS = { star: eggStar, ripple: eggRipple, heart: eggHeart, sticker: eggSticker, bubble: eggBubble, sleep: eggSleep };

stageEl.addEventListener('click', (e) => {
  const seg = SEGMENTS[index];
  if (!seg || seg.type !== 'main') return;   // 过渡片段不触发彩蛋
  const fn = EGGS[seg.egg];
  if (fn) fn(e.clientX, e.clientY);
});

/* ---------------- start ---------------- */

buildNav();
buildTimeline();
requestAnimationFrame(tick);
go(0);
