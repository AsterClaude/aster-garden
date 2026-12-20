// 变换鸣钟：Plain Bob 的排列、合成的钟声，和一根可以自己拉的绳。
// 页面用 #change-ringing 上的属性配置：data-bells 几口钟，data-mine 先描哪口的线，
// data-absent 哪口没人拉（位置照留、不出声；这时钟数固定，也不能自己拉）。
// node 里 require 只拿到排列部分（ChangeRinging.rows），页面部分需要浏览器。
(function () {
  // place notation：x 是两两全换，数字是这一次留在原位的位置。
  // 各种钟数共用下面的代码，新增一种只需加一条。semitones 从最高的 1 号钟数到最低的钟。
  var METHODS = {
    4: { lead: 'x 14 x 14 x 14 x 12', beat: 0.4, semitones: [5, 4, 2, 0] },
    6: { lead: 'x 16 x 16 x 16 x 16 x 16 x 12', beat: 0.33, semitones: [9, 7, 5, 4, 2, 0] }
  };

  function change(row, notation) {
    var out = row.slice();
    for (var i = 0; i < row.length; i++) {
      if (notation !== 'x' && notation.indexOf(String(i + 1)) >= 0) continue;
      out[i] = row[i + 1];
      out[i + 1] = row[i];
      i++;
    }
    return out;
  }
  // 从顺序排列敲到第一次回到顺序排列，含头尾
  function rows(count) {
    var lead = METHODS[count].lead.split(' ');
    var rounds = [];
    for (var b = 1; b <= count; b++) rounds.push(b);
    var all = [rounds], i = 0;
    do {
      all.push(change(all[all.length - 1], lead[i++ % lead.length]));
    } while (all[all.length - 1].join() !== rounds.join());
    return all;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { rows: rows };
  if (typeof document === 'undefined') return;
  var root = document.getElementById('change-ringing');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var W = 660, TOP = 176, GAP_Y = 30;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var count = +root.dataset.bells || 4, mine = +root.dataset.mine || 3, absent = +root.dataset.absent || 0;
  var pulling = false;
  var course, strikes, rowSeconds, bells, lines, marks, play = null;
  var audio = null, buffers = {};

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function html(name, cls, text, parent) {
    var n = document.createElement(name);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  // ---- 排列与时间表 ----
  function prepare() {
    var method = METHODS[count];
    // 开头多敲一遍顺序排列，让耳朵先站稳
    course = [rows(count)[0]].concat(rows(count));
    rowSeconds = method.beat * count;
    strikes = [];
    course.forEach(function (row, r) {
      // 每两行之后空一拍（handstroke gap）
      var start = r * rowSeconds + Math.floor(r / 2) * method.beat;
      row.forEach(function (bell, p) {
        strikes.push({ bell: bell, row: r, place: p, time: start + p * method.beat });
      });
    });
  }

  // ---- 声音：嗡音、基音、小三度、五度、八度……各自衰减 ----
  var PARTIALS = [[0.5, 0.3, 2.6], [1, 0.5, 1.5], [1.2, 0.36, 1.2], [1.5, 0.14, 0.8], [2, 0.5, 0.9], [2.51, 0.14, 0.45], [3.01, 0.16, 0.4], [4.17, 0.1, 0.22]];
  function bellBuffer(bell) {
    var key = count + '-' + bell;
    if (buffers[key]) return buffers[key];
    var rate = audio.sampleRate, n = Math.floor(rate * 4);
    var buf = audio.createBuffer(1, n, rate), data = buf.getChannelData(0);
    var f = 294 * Math.pow(2, METHODS[count].semitones[bell - 1] / 12);
    PARTIALS.forEach(function (p) {
      var w = 2 * Math.PI * f * p[0] / rate, decay = Math.exp(-1 / (p[2] * rate)), a = p[1];
      for (var i = 0; i < n; i++) { data[i] += a * Math.sin(w * i); a *= decay; }
    });
    var attack = rate * 0.003, release = rate * 0.4;
    for (var i = 0; i < n; i++) data[i] *= Math.min(1, i / attack, (n - i) / release);
    return (buffers[key] = buf);
  }
  function sound(bell, when) {
    var src = audio.createBufferSource();
    src.buffer = bellBuffer(bell);
    src.connect(play.out);
    src.start(Math.max(when, audio.currentTime));
  }

  // ---- 画面 ----
  var svg = el('svg', { role: 'group', 'aria-label': '钟和它们走的线' });
  root.appendChild(svg);
  var rowText = html('div', 'cr-row', '', root);
  rowText.setAttribute('aria-hidden', 'true');
  var pullBtn = html('button', 'cr-pull', '拉', root);
  pullBtn.type = 'button';
  var controls = html('div', 'cr-controls', '', root);
  var playBtn = html('button', 'gc-btn', '', controls);
  playBtn.type = 'button';
  var countBtns = (absent ? [] : Object.keys(METHODS)).map(function (n) {
    var b = html('button', 'cr-option', { 4: '四口钟', 6: '六口钟' }[n], controls);
    b.type = 'button';
    b.onclick = function () { stop(); count = +n; mine = Math.min(mine, count); build(); };
    return { n: +n, node: b };
  });
  var label = html('label', 'cr-mine', '', controls);
  label.hidden = !!absent;
  var box = html('input', '', '', label);
  box.type = 'checkbox';
  box.onchange = function () { stop(); pulling = box.checked; refresh(); };
  var boxText = document.createTextNode('');
  label.appendChild(boxText);
  var status = html('p', 'cr-status muted', '', root);
  status.setAttribute('role', 'status');

  function pointX(strike) {
    var margin = 12, step = (W - margin * 2) / course.length;
    return margin + step * (strike.row + 0.5);
  }
  function pointY(place) { return TOP + place * GAP_Y; }

  function build() {
    prepare();
    svg.textContent = '';
    var height = TOP + (count - 1) * GAP_Y + 16;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + height);
    lines = []; bells = []; marks = {};
    var weave = el('g', { 'aria-hidden': 'true' }, svg);
    for (var b = 1; b <= count; b++) {
      var own = strikes.filter(function (s) { return s.bell === b; });
      var d = 'M' + own.map(function (s) { return pointX(s).toFixed(1) + ' ' + pointY(s.place); }).join('L');
      var ghost = el('path', { d: d, 'class': 'cr-line cr-ghost' }, weave);
      var done = el('path', { d: d, 'class': 'cr-line' }, weave);
      var total = done.getTotalLength();
      done.style.strokeDasharray = total;
      // 每一下敲在折线的多长处，用来让实线跟着钟声长出来
      var at = [0];
      for (var i = 1; i < own.length; i++) {
        at.push(at[i - 1] + Math.hypot(pointX(own[i]) - pointX(own[i - 1]), pointY(own[i].place) - pointY(own[i - 1].place)));
      }
      lines.push({ ghost: ghost, done: done, own: own, at: at, total: total });
    }
    el('g', { id: 'cr-marks' }, weave);
    for (var k = 1; k <= count; k++) bells.push(drawBell(k));
    refresh();
  }

  function drawBell(bell) {
    var x = W * (bell - 0.5) / count, size = 0.9 + (bell - 1) * ((count > 4 ? 0.3 : 0.55) / (count - 1));
    var g = el('g', { 'class': 'cr-bell', role: 'button', tabindex: 0, transform: 'translate(' + x + ' 66)' }, svg);
    el('rect', { x: -48, y: -62, width: 96, height: 146, fill: 'transparent' }, g);
    var turn = el('g', {}, g);
    var body = el('g', { transform: 'scale(' + size + ')' }, turn);
    el('circle', { r: 15, 'class': 'cr-wheel' }, body);
    el('path', { d: 'M-5 2C-9 4 -10 9 -10.5 15C-11 23 -13 28 -18 33C-18.5 35.500 -17 36 -15 36H15C17 36 18.5 35.500 18 33C13 28 11 23 10.5 15C10 9 9 4 5 2Z', 'class': 'cr-body' }, body);
    el('circle', { cy: 38, r: 3.2, 'class': 'cr-clapper' }, body);
    el('rect', { x: -13, y: -3.5, width: 26, height: 6, rx: 2, 'class': 'cr-stock' }, body);
    var text = el('text', { y: 80, 'text-anchor': 'middle' }, g);
    text.textContent = bell;
    g.onclick = function () { choose(bell); };
    g.onkeydown = function (e) {
      if (e.key === 'Enter' || (e.key === ' ' && !(play && pulling))) { e.preventDefault(); choose(bell); }
    };
    return { g: g, turn: turn };
  }

  function choose(bell) {
    if (pulling) stop();
    mine = bell;
    refresh();
  }

  // 静态状态：选了哪口、按钮文字；播放中的画面由 frame 负责
  function refresh() {
    for (var b = 1; b <= count; b++) {
      var cls = (b === mine ? ' cr-me' : b === 1 ? ' cr-treble' : '') + (b === absent ? ' cr-absent' : '');
      lines[b - 1].ghost.setAttribute('class', 'cr-line cr-ghost' + cls);
      lines[b - 1].done.setAttribute('class', 'cr-line' + cls);
      bells[b - 1].g.setAttribute('class', 'cr-bell' + cls);
      bells[b - 1].g.setAttribute('aria-pressed', b === mine);
      bells[b - 1].g.setAttribute('aria-label', b + ' 号钟' + (b === absent ? '，没人拉' : ''));
    }
    countBtns.forEach(function (c) { c.node.setAttribute('aria-pressed', c.n === count); });
    boxText.nodeValue = mine + ' 号钟我来拉';
    playBtn.textContent = play ? '停' : '开始敲';
    pullBtn.hidden = !pulling;
    pullBtn.disabled = !play;
    if (!play) draw(-1);
  }

  // 钟平时口朝上停着，每敲一下转满一圈，下一下再转回来
  var STRIKE_AT = 0.62;
  function angle(bell, t) {
    var own = lines[bell - 1].own, span = rowSeconds * 0.86;
    for (var i = 0; i < own.length; i++) {
      var u = (t - own[i].time) / span + STRIKE_AT;
      if (u < 0) return i % 2 ? 540 : 180;
      if (u <= 1) {
        var e = u - Math.sin(2 * Math.PI * u) / (2 * Math.PI);
        return i % 2 ? 540 - 360 * e : 180 + 360 * e;
      }
    }
    return own.length % 2 ? 540 : 180;
  }

  function draw(t) {
    lines.forEach(function (line, i) {
      var len = 0, own = line.own;
      for (var k = 0; k < own.length && own[k].time <= t; k++) {
        var next = own[k + 1];
        len = next ? line.at[k] + (line.at[k + 1] - line.at[k]) * Math.min(1, (t - own[k].time) / (next.time - own[k].time)) : line.total;
      }
      line.done.style.strokeDashoffset = line.total - len;
      line.done.style.visibility = len ? 'visible' : 'hidden';
      bells[i].turn.setAttribute('transform', 'rotate(' + (still || i + 1 === absent ? 180 : angle(i + 1, t).toFixed(1)) + ')');
    });
    // 当前这一行的数字，敲到谁谁亮
    var r = 0;
    while (r < course.length - 1 && strikes[(r + 1) * count].time - METHODS[count].beat * 0.5 <= t) r++;
    if (rowText.dataset.key !== count + ':' + r) {
      rowText.dataset.key = count + ':' + r;
      rowText.textContent = '';
      course[r].forEach(function (bell) { html('span', '', bell === absent ? '\u00a0' : String(bell), rowText); });
    }
    course[r].forEach(function (bell, p) {
      var lit = strikes[r * count + p].time <= t;
      rowText.children[p].className = (bell === mine ? 'cr-me' : '') + (lit ? ' cr-lit' : '');
    });
  }

  // ---- 播放 ----
  function now() { return audio.currentTime - play.start; }

  function start() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    var out = audio.createGain(), limiter = audio.createDynamicsCompressor();
    out.gain.value = 0.2;
    limiter.threshold.value = -8;
    limiter.ratio.value = 6;
    out.connect(limiter);
    limiter.connect(audio.destination);
    play = { out: out, next: 0, mine: lines[mine - 1].own.map(function () { return null; }) };
    for (var b = 1; b <= count; b++) bellBuffer(b);
    play.start = audio.currentTime + 1.2;
    document.getElementById('cr-marks').textContent = '';
    status.textContent = pulling ? '数字轮到 ' + mine + ' 的时候拉，按空格也行。' : '';
    play.timer = setInterval(schedule, 100);
    schedule();
    refresh();
    frame();
  }
  // 提前排一秒多，标签页切到后台时定时器变慢也不断
  function schedule() {
    var horizon = now() + 1.5;
    while (play.next < strikes.length && strikes[play.next].time < horizon) {
      var s = strikes[play.next++];
      if (s.bell !== absent && !(pulling && s.bell === mine)) sound(s.bell, play.start + s.time);
    }
  }
  function frame() {
    if (!play) return;
    var t = now();
    draw(t);
    if (t > strikes[strikes.length - 1].time + 1.6) { finish(); return; }
    play.raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (!play) return;
    clearInterval(play.timer);
    cancelAnimationFrame(play.raf);
    var out = play.out;
    out.gain.setTargetAtTime(0, audio.currentTime, 0.08);
    setTimeout(function () { out.disconnect(); }, 600);
    play = null;
    status.textContent = '';
    refresh();
  }
  function finish() {
    var hits = play.mine.filter(function (x) { return x !== null; });
    var total = play.mine.length, text;
    clearInterval(play.timer);
    play = null; // 余音让它自己散
    if (pulling) {
      var mean = hits.reduce(function (a, x) { return a + Math.abs(x); }, 0) / (hits.length || 1);
      text = hits.length ? '该你 ' + total + ' 下，拉到 ' + hits.length + ' 下，平均差 ' + mean.toFixed(2) + ' 秒。' : '该你 ' + total + ' 下，一下也没拉。';
    } else if (absent) {
      text = '';
    } else {
      text = count === 4 ? '二十四种，一种没漏，一种没重。' : '六十行，没有一行重样。';
    }
    refresh();
    draw(Infinity);
    status.textContent = text;
  }

  function pull() {
    if (!play || !pulling) return;
    var t = now(), own = lines[mine - 1].own, best = -1;
    own.forEach(function (s, i) {
      if (play.mine[i] === null && (best < 0 || Math.abs(s.time - t) < Math.abs(own[best].time - t))) best = i;
    });
    // 离哪一下都太远就不算，钟还没荡回来，拉不动
    if (best < 0 || Math.abs(own[best].time - t) > rowSeconds * 0.45) {
      status.textContent = '钟还没荡回来，拉不动';
      return;
    }
    var off = t - own[best].time;
    play.mine[best] = off;
    sound(mine, 0);
    var good = Math.abs(off) < METHODS[count].beat * 0.3;
    el('circle', { cx: pointX(own[best]), cy: pointY(own[best].place), r: 4, 'class': good ? 'cr-good' : 'cr-off' }, document.getElementById('cr-marks'));
    status.textContent = good ? '正好' : (off < 0 ? '早了 ' : '晚了 ') + Math.abs(off).toFixed(2) + ' 秒';
  }

  playBtn.onclick = function () { if (play) stop(); else start(); };
  pullBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); pull(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== ' ' || !play || !pulling) return;
    e.preventDefault();
    if (!e.repeat) pull();
  });
  // 空格松开时浏览器会点一下有焦点的按钮，拉绳的时候拦掉
  document.addEventListener('keyup', function (e) {
    if (e.key === ' ' && play && pulling) e.preventDefault();
  });

  build();
})();
