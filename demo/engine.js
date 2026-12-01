/* 栖灵概念演示 · 演出引擎
   读 story.js 里的剧本，一步一步演出来。只用原生 JS，没有依赖。 */

const $ = (s, root = document) => root.querySelector(s);
const stage = $('#stage'), layer = $('#layer');
const W = 1600, H = 900, FLOOR = 102, CHAR_W = 330, CHAR_H = 440;

/* 站位：x 是角色左边缘，s 是缩放 */
const POS = {
  left: { x: 170 }, right: { x: 1100 }, off: { x: -440 }, peek: { x: -120 }, edge: { x: 30, s: .92 },
  cl: { x: 500, s: .85 }, cr: { x: 790, s: .85 }, cvl: { x: 780 }, cvr: { x: 1110 }, laptop: { x: 20, s: .62 },
};

let page = 0, queue = [], done = [], waiting = false, current = null, ended = false;
const vars = {};

/* ── 工具 ─────────────────────────────────────────────── */
function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%,-50%) scale(${k})`;
}
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
const add = (e) => (layer.appendChild(e), e);
const clear = (sel) => layer.querySelectorAll(sel).forEach((e) => e.remove());
const val = (v) => (v && typeof v === 'object' && v.by ? v.v[vars[v.by] ?? 0] : v);
const P = () => PAGES[page];

/* ── 角色 ─────────────────────────────────────────────── */
function setPos(who, key) {
  const c = $('#' + who);
  if (key === 'hidden') { c.hidden = true; c.dataset.pos = 'hidden'; return; }
  const p = POS[key];
  c.hidden = false;
  c.dataset.pos = key;
  c.style.left = p.x + 'px';
  c.style.scale = p.s || 1;
}
function setCast(map) { Object.entries(map).forEach(([who, key]) => setPos(who, key)); }
function setFace(who, face) {
  if (!face || who === 'zhifou') return;
  const img = $(`#${who} img`), src = `assets/${who}/${face}.png`;
  if (img.getAttribute('src') === src) return;
  img.setAttribute('src', src);
  img.classList.remove('face-pop'); void img.offsetWidth; img.classList.add('face-pop');
  setTimeout(() => img.classList.remove('face-pop'), 200);
}
function motion(who, m) {
  const c = $('#' + who);
  c.classList.remove(m); void c.offsetWidth; c.classList.add(m);
  c.addEventListener('animationend', () => c.classList.remove(m), { once: true });
}
function box(who) {
  const c = $('#' + who), p = POS[c.dataset.pos] || { x: 0 }, s = p.s || 1;
  const w = who === 'zhifou' ? 300 : CHAR_W * s, h = who === 'zhifou' ? 300 : CHAR_H * s;
  const bottom = who === 'zhifou' ? 150 : FLOOR;
  return { x: p.x, w, h, bottom };
}

/* ── 气泡 ─────────────────────────────────────────────── */
function bubble(who, text, act, extra = '') {
  clear('.bubble');
  const name = `<span class="who">${CAST[who] || '你'}${act ? `<span class="act">${act}</span>` : ''}</span>`;
  const b = add(el('div', `bubble ${who} ${extra}`, name + text));
  if (who === 'you' || who === 'plush') return b;
  const { x, w, h, bottom } = box(who);
  if (x + w / 2 < W / 2) { b.style.left = x + w * .82 + 'px'; b.classList.add('tail-l'); }
  else { b.style.right = W - x - w * .12 + 'px'; b.classList.add('tail-r'); }
  b.style.bottom = bottom + h * .52 + 'px';
  return b;
}

/* ── 导演便条：被选中的候选由一笔手绘圈出 ───────────── */
function slip(note, who, cls = '') {
  const s = el('div', `slip ${cls} ${note.pos || ''}`);
  const row = ([k, v]) => `<dt>${k}</dt><dd>${val(v)}</dd>`;
  const opts = note.options
    ? `<dt>${note.label || '候选'}</dt><dd><ol>${note.options.map((o, i) => `<li data-i="${i}">${'一二三'[i]}、${o}</li>`).join('')}</ol></dd>` : '';
  const curve = note.curve ? `<dt>关切</dt><dd><svg class="curve" width="300" height="70" viewBox="0 0 300 70">
      <line x1="0" y1="64" x2="300" y2="64" stroke="#AEB4BF" stroke-width="1"/>
      <path d="M2 62 C 70 62, 110 60, 150 46 S 230 10, 298 8"/>
      <text x="2" y="12">晚上</text><text x="262" y="30">此刻</text></svg></dd>` : '';
  s.innerHTML = `<h4>导演便条（${CAST[who]}）</h4><dl>${(note.fields || []).map(row).join('')}${curve}${opts}${(note.after || []).map(row).join('')}</dl>`;
  s.addEventListener('click', (e) => e.stopPropagation());
  add(s);
  [].concat(note.pick ?? []).forEach((i) => circle(s.querySelector(`li[data-i="${i}"]`)));
  s.querySelectorAll('svg.curve path').forEach((p) => p.style.setProperty('--len', p.getTotalLength()));
  return s;
}
function circle(li) {
  const w = li.offsetWidth + 24, h = li.offsetHeight + 12;
  const d = `M ${w * .1} ${h * .3} C ${w * .2} ${-h * .05}, ${w * .9} ${-h * .08}, ${w * .98} ${h * .45}
             S ${w * .7} ${h * 1.05}, ${w * .35} ${h * .98} S ${-w * .02} ${h * .6}, ${w * .16} ${h * .12}`;
  li.insertAdjacentHTML('beforeend', `<svg class="circle" width="${w}" height="${h}"><path d="${d}"/></svg>`);
  const p = li.querySelector('path');
  p.style.setProperty('--len', p.getTotalLength());
}
function thinkButton(step) {
  const b = add(el('button', 'think', '她在想什么'));
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (layer.querySelector('.slip')) return clear('.slip');
    slip(step.note, step.note.who || step.who);
  });
}

/* ── 卡片：每种信息有自己的材质 ───────────────────────── */
const dl = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const WHALE = `<svg class="doodle" viewBox="0 0 120 70" fill="none" stroke="#1F3F8F" stroke-width="2.4" stroke-linecap="round">
  <path d="M14 44 C 14 24, 40 16, 62 20 C 82 23, 96 34, 98 44 C 99 54, 86 60, 60 60 C 34 60, 14 56, 14 44 Z"/>
  <path d="M98 44 C 104 38, 110 34, 116 30 M98 44 C 104 48, 110 52, 116 56"/><circle cx="34" cy="38" r="2" fill="#1F3F8F"/>
  <path d="M46 14 C 44 8, 40 6, 36 6 M46 14 C 48 8, 52 6, 56 6"/><path d="M30 48 C 34 51, 38 51, 41 48"/></svg>`;

function card(step) {
  const k = step.kind || 'list';
  if (k !== 'table' || step.stage === 0) clear('.card,.book,.diaries,.polaroid');
  switch (k) {
    case 'list': case 'sense':
      return add(el('div', `card ${k}`, `<h3>${step.title}</h3>${dl(step.rows)}${step.src ? `<div class="src">${step.src}</div>` : ''}`));
    case 'video':
      return add(el('div', 'card video', `<h3>${step.title}</h3><div class="thumb"></div>
        <div class="title">${step.video}</div><div class="meta">${step.meta}</div><div class="src">${step.src}</div>`));
    case 'diary':
      return add(el('div', 'book mm', `<h3>${step.owner}<small>${step.sub}</small></h3>${step.lines.map((l) => `<p>${l}</p>`).join('')}`));
    case 'diaries':
      return add(el('div', 'diaries', `
        <div class="book mm"><h3>绵绵的日记</h3><p>12月1日。主人改笔记到很晚。青璃今天很安静。</p></div>
        <div class="book ql"><h3>青璃的日记</h3>${WHALE}<p>黑心棉今天叫我青璃了！！（有点吓人）</p></div>`));
    case 'travel-out':
      return add(el('div', 'book', `<h3>青璃的旅行簿<small>去程：想分享的故事</small></h3>
        <ul>${TRAVEL_OUT.map((t, i) => `<li class="on" data-i="${i}">${t}</li>`).join('')}</ul>`));
    case 'travel-peek':
      return add(el('div', 'book plain', `<h3>常老师翻开了旅行簿<small>返程：旅行见闻（还在写）</small></h3>
        <ul><li>「知否说常老师家的猫超胖！」</li><li><span class="ink">「一起看视频，知否看哭了」</span></li></ul>`));
    case 'travel-back':
      return add(el('div', 'book plain', `<h3>青璃的旅行簿<small>返程：旅行见闻</small></h3>
        <div class="thumbphoto"><img src="assets/misc/photo.jpg" alt="和知否的合影"></div>
        <ul><li>「知否说常老师家的猫超胖！」</li><li><span class="ink done" aria-label="被涂黑的一行">「一起看视频，知否看哭了」</span></li>
        <li>「临走前被常老师偷看了！」</li></ul>`));
    case 'photo':
      clear('.bubble');
      return add(el('figure', 'polaroid', `<img src="assets/misc/photo.jpg" alt="青璃、知否和一只胖猫的合影">
        <figcaption>和知否，还有一只胖猫</figcaption>
        <div class="src">常老师的绘图 Agent 绘制。素材：未涂黑的见闻、两人的皮套、常老师放进信息框的「我家的猫」。已去除元数据。</div>`));
    case 'qi': {
      const cols = QI.map((c) => `<div><h4>${c.h}</h4><ul>${c.items.map(([n, p]) =>
        `<li>${n}<button class="chip" data-go="${p}">第 ${p} 页</button></li>`).join('')}</ul></div>`).join('');
      const e = add(el('div', 'card qi', `<h3>器皆可栖</h3><div class="qi-cols">${cols}</div>
        <div class="qi-foot">性情和记忆属于灵，存在本地；器尽可更替。</div>`));
      e.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); start(+b.dataset.go); }));
      return e;
    }
    case 'table': return table(step.stage);
  }
}

/* 牌桌：每只栖灵只露牌背；你的牌正面朝上 */
function table(n) {
  const backs = (k) => `<span class="backs">${'<i></i>'.repeat(k)}</span>`;
  const pc = (v) => `<span class="pc ${/[♥♦]|大王/.test(v) ? 'r' : ''}">${v.replace(/[♠♥♣♦]/, '')}</span>`;
  const straight = ['3', '4', '5', '6', '7'].map(pc).join('');
  const pile = n === 0 ? '<span class="label">桌面</span>'
    : n === 1 ? `<span class="label">绵绵出牌：顺子</span>${straight}`
    : `<span class="label">青璃出牌：炸弹！</span><span style="opacity:.35;display:flex;gap:6px">${straight}</span>
       <span class="bomb">${['9', '9', '9', '9'].map(pc).join('')}</span>`;
  const hand = ['3', '5', '5♥', '8', '10♦', 'J', 'Q♥', 'K', 'A', '2', '大王'].map(pc).join('');
  const html = `<div class="table-row"><span class="seat">青璃 ${backs(6)} ${n === 2 ? 13 : 17} 张</span>
      <span class="seat">绵绵 ${backs(6)} ${n === 0 ? 17 : 12} 张</span></div>
    <div class="pile">${pile}</div><div class="table-row"><span class="seat">你（地主）</span><span class="hand">${hand}</span></div>`;
  let e = layer.querySelector('.card.table');
  if (!e) e = add(el('div', 'card table'));
  else e.style.animation = 'none';
  e.innerHTML = html;
  if (n === 2) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  return e;
}

/* ── 演出每一步 ───────────────────────────────────────── */
function play(step) {
  clear('.think,.slip,.hint');
  if (step.t !== 'sheet') clear('.sheet:not(.end)');
  current = step;
  switch (step.t) {
    case 'sheet':
      if (step.kind === 'chapter') add(el('div', 'sheet chapter-sheet', `<div class="n">${step.n}</div><div class="t">${step.title}</div><div class="s">${step.sub}</div>`));
      else {
        const e = add(el('div', 'sheet end', `<div class="t">器日新，灵常在。</div>
          <div class="s">${EDITION.end}</div>
          <button class="again">从头再看</button><div class="credit">${EDITION.credit}</div>`));
        $('.again', e).addEventListener('click', (ev) => { ev.stopPropagation(); start(0); });
      }
      break;
    case 'scene':
      if (step.clear) clear('.card,.book,.diaries,.polaroid,.bubble,.narr,.ghost,.lamp');
      if (step.light) setLight(step.light, P().mode);
      if (step.clock != null) $('#clock').textContent = step.clock;
      if (step.cast) setCast(step.cast);
      if (step.ghost) add(el('div', 'ghost', step.ghost));
      break;
    case 'narr':
      clear('.narr,.bubble');
      add(el('div', 'narr', step.text));
      break;
    case 'poke':
      clear('.narr,.bubble');
      add(el('div', 'narr', step.text));
      $('#' + step.who).classList.add('poke');
      waiting = 'poke';
      break;
    case 'say':
      if (step.move) setPos(step.who, step.move);
      setFace(step.who, step.face);
      clear('.narr');
      bubble(step.who, val(step.text), step.act);
      if (step.motion) motion(step.who, step.motion);
      break;
    case 'dream': {
      clear('.card,.book,.diaries,.narr');
      setFace(step.who, 'sleep');
      const b = bubble(step.who, step.text, '', 'dream');
      b.querySelector('.who').remove();
      const { x, w, h, bottom } = box(step.who);
      b.classList.remove('tail-l', 'tail-r');
      b.style.left = x + w * .35 + 'px'; b.style.bottom = bottom + h * .98 + 'px';
      const z = add(el('div', 'zzz', 'z'));
      z.style.left = x + w * .2 + 'px'; z.style.bottom = bottom + h * .9 + 'px';
      break;
    }
    case 'card': card(step); break;
    case 'notes':
      clear('.card,.book');
      step.pair.forEach((n, i) => slip(n, n.who, i ? 'pair-r' : 'pair-l'));
      break;
    case 'pipe': {
      const pipe = layer.querySelector('.pipe') || add(el('div', 'pipe'));
      pipe.appendChild(el('div', `panel ${step.cloud ? 'cloud' : ''}`,
        `<h4>${'①②③④'[step.i]} ${step.h}</h4><div class="where">在${step.where}</div>${step.body.map((p) => `<p>${val(p)}</p>`).join('')}`));
      break;
    }
    case 'reply': {
      clear('.bubble');
      waiting = 'reply';
      const box = add(el('div', 'replies'));
      step.options.forEach((o, i) => {
        const b = box.appendChild(el('button', 'reply', `<kbd>${i + 1}</kbd>${o.label}`));
        b.addEventListener('click', (e) => { e.stopPropagation(); choose(i); });
      });
      break;
    }
    case 'fx':
      Object.entries(step.add || {}).forEach(([w, c]) => $('#' + w).classList.add(c));
      Object.entries(step.remove || {}).forEach(([w, c]) => $('#' + w).classList.remove(c));
      Object.entries(step.faces || {}).forEach(([w, f]) => setFace(w, f));
      if (step.lamp === true) {
        const { x, w, bottom, h } = box('qingli');
        const l = add(el('div', 'lamp'));
        l.style.left = x + w * .86 + 'px'; l.style.bottom = bottom + h * 1.02 + 'px';
      } else if (step.lamp === false) clear('.lamp');
      break;
    case 'zhupi':
      if (!layer.querySelector('.zhupi')) add(el('div', 'zhupi', P().zhupi));
      break;
    case 'goto':
      queue = [];
      setTimeout(() => start(step.page), 0);
      break;
  }
  if (step.note && step.autoNote) slip(step.note, step.note.who || step.who);
  else if (step.note) thinkButton(step);
}

function choose(i) {
  if (waiting !== 'reply') return;
  const step = current, o = step.options[i];
  waiting = false;
  vars['p' + P().no] = i;
  done[done.length - 1] = { ...step, picked: i };
  clear('.replies');
  bubble('you', o.label);
  if (o.untick != null) layer.querySelector(`.book li[data-i="${o.untick}"]`)?.classList.replace('on', 'off');
  queue.unshift(...o.then);
}

function unpoke() {
  layer.ownerDocument.querySelectorAll('.poke').forEach((e) => e.classList.remove('poke'));
  waiting = false;
}

function endOfPage() {
  ended = true;
  clear('.think,.slip');
  if (P().zhupi && !layer.querySelector('.zhupi')) add(el('div', 'zhupi', P().zhupi));
  if (page < PAGES.length - 1) add(el('div', 'hint', '本页完，点击继续'));
}

function next() {
  if (waiting === 'reply') return;
  if (waiting === 'poke') unpoke();
  if (!queue.length) {
    if (!ended) return endOfPage();
    if (page < PAGES.length - 1) start(page + 1);
    return;
  }
  const step = queue.shift();
  done.push(step);
  play(step);
}

/* 后退：重置本页，瞬间重放到上一步（沿用之前的回复）；在页首则回到上一页 */
function back() {
  const n = done.length - 1;
  if (n < 0) { if (page > 0) start(page - 1); return; }
  const picks = done.filter((s) => s.t === 'reply' && s.picked != null).map((s) => s.picked);
  start(page);
  stage.classList.add('instant');
  while (done.length < n) {
    if (waiting === 'reply') { choose(picks.shift() ?? 0); continue; }
    next();
  }
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('instant')));
}

/* ── 翻页 ─────────────────────────────────────────────── */
function setLight(light, mode) {
  stage.dataset.light = light;
  stage.dataset.mode = mode || 'desk';
  stage.classList.toggle('dark', ['night', 'backstage', 'sky'].includes(light) && mode !== 'photo');
}
function drawChapters(no) {
  $('#chapters').innerHTML = CHAPTERS.map((c) => {
    const ticks = c.pages.map((p) => `<button class="tick ${p < no ? 'done' : p === no ? 'now' : ''}" data-go="${p}" aria-label="第 ${p} 页"></button>`).join('');
    return `<span class="chapter ${c.pages.includes(no) ? 'on' : ''}">${c.name}<span class="ticks">${ticks}</span></span>`;
  }).join('');
}
function start(i) {
  page = i;
  const p = P();
  queue = [...p.steps]; done = []; waiting = false; current = null; ended = false;
  layer.innerHTML = '';
  document.querySelectorAll('.char').forEach((c) => c.className = c.className.replace(/\b(sway|phone|hush|poke|jump|shake)\b/g, '').trim());
  setLight(p.light, p.mode);
  $('#clock').textContent = p.clock;
  drawChapters(p.no);
  setCast(p.cast || HOME);
  setFace('qingli', 'neutral'); setFace('mianmian', 'neutral');
  if (p.mode === 'cover') {
    add(el('div', 'cover-title', `<h1>栖灵</h1><div class="en">SeekLink</div><div class="motto">器日新，灵常在。</div>`));
    add(el('div', 'cover-foot', EDITION.label));
    add(el('div', 'hint', '点击或按空格开始'));
  }
}

/* ── 输入 ─────────────────────────────────────────────── */
stage.addEventListener('click', () => { if (waiting !== 'poke') next(); });
$('#qingli').addEventListener('click', (e) => { if (waiting === 'poke') { e.stopPropagation(); next(); } });
$('#chapters').addEventListener('click', (e) => {
  const t = e.target.closest('[data-go]');
  if (t) { e.stopPropagation(); start(+t.dataset.go); }
});
addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
    if (document.activeElement?.tagName === 'BUTTON' && e.key !== 'ArrowRight') return;
    e.preventDefault(); next();
  } else if (e.key === 'ArrowLeft') back();
  else if (e.key === 'Escape') clear('.slip');
  else if (waiting === 'reply' && /^[1-3]$/.test(e.key) && +e.key <= current.options.length) choose(+e.key - 1);
});
addEventListener('resize', fit);
fit();
start(0);
