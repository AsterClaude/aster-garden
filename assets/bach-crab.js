// 巴赫《音乐的奉献》BWV 1079 第一首卡农（Canon a 2 cancrizans）的卷帘谱。
// 只存一条声部，另一条是它的倒放。音符取自 Tobis Notenarchiv 的 MIDI（BWV_1079_04_01.mid），
// 时值按起点差取整到八分音符；数字是 MIDI 音高（60 = 中央 C），/n 是占几个八分，- 是休止。
// 前半是纯函数（node 可 require），后半是页面部分。
(function (root) {
  'use strict';
  var SRC = '60/4 63/4 67/4 68/4 59/4 -/2 67/4 66/4 65/4 64/4 63/4 62/2 61/2 60/2 59/2 55/2 60/2 65/2 ' +
    '63/4 62/4 60/4 63/4 67 65 67 72 67 63 62 63 65 67 69 71 72 63 65 67 68 62 63 65 67 65 63 62 63 65 ' +
    '67 68 70 68 67 65 67 68 70 72 73 70 68 67 69 71 72 74 75 72 71 69 71 72 74 75 77 74 67 74 72 74 75 ' +
    '77 75 74 72 71 72/2 67/2 63/2 60/2';
  // 和螃蟹卡农那篇同一套“合”：同音/八度、三度、五度、六度；四度算不合
  var GOOD = { 0: 1, 3: 1, 4: 1, 7: 1, 8: 1, 9: 1 };

  function parse(s) {
    return s.split(/\s+/).map(function (t) {
      var p = t.split('/');
      return [p[0] === '-' ? null : +p[0], p[1] ? +p[1] : 1];
    });
  }
  function retro(v) { return v.slice().reverse(); }
  // 摊成每个八分音符一格：[音高, 是否是音头]
  function slots(v) {
    var o = [];
    v.forEach(function (n) { for (var k = 0; k < n[1]; k++) o.push([n[0], k === 0]); });
    return o;
  }
  // 每一格两声部的音程（半音数，模 12）；有一边休止记 null
  function intervals(v) {
    var a = slots(v), b = slots(retro(v));
    return a.map(function (x, i) {
      return x[0] === null || b[i][0] === null ? null : Math.abs(x[0] - b[i][0]) % 12;
    });
  }
  function bad(iv) { return iv !== null && !GOOD[iv]; }

  var VOICE = parse(SRC);
  var api = { VOICE: VOICE, parse: parse, retro: retro, slots: slots, intervals: intervals, bad: bad };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var box = root.document.getElementById('bach-crab');
  if (!box) return;
  var NS = 'http://www.w3.org/2000/svg', doc = root.document;
  var A = slots(VOICE), B = slots(retro(VOICE)), IV = intervals(VOICE), T = A.length;
  var LO = 54, HI = 78, W = 6, H = 7;
  var svg = doc.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + T * W + ' ' + (HI - LO + 1) * H);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '卷帘谱：横轴是时间，144 个八分音符；纵轴是音高。实心是正着的声部，空心是倒着的声部。');
  function el(tag, at) { var e = doc.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; }
  var marks = [];
  IV.forEach(function (iv, i) {
    if (bad(iv)) marks.push(el('rect', { x: i * W, y: 0, width: W, height: (HI - LO + 1) * H, class: 'bc-bad' }));
  });
  for (var bar = 1; bar < 18; bar++) el('line', { x1: bar * 8 * W, x2: bar * 8 * W, y1: 0, y2: (HI - LO + 1) * H, class: bar === 9 ? 'bc-mirror' : 'bc-bar' });
  function voice(s, cls) {
    s.forEach(function (x, i) {
      if (x[0] === null || !x[1]) return;
      var len = 1; while (i + len < T && s[i + len][0] === x[0] && !s[i + len][1]) len++;
      el('rect', { x: i * W + 0.8, y: (HI - x[0]) * H + 1, width: len * W - 1.6, height: H - 2, rx: 2, class: cls });
    });
  }
  voice(A, 'bc-a'); voice(B, 'bc-b');
  var head = el('line', { x1: 0, x2: 0, y1: 0, y2: (HI - LO + 1) * H, class: 'bc-head' });
  head.style.display = 'none';
  box.querySelector('.bc-roll').appendChild(svg);

  var playBtn = box.querySelector('[name=play]'), text = box.querySelector('.bc-text');
  var showBad = box.querySelector('[name=bad]');
  var ctx = null, session = null, STEP = 0.2;
  function stop() {
    if (!session) return;
    session.nodes.forEach(function (o) { try { o.stop(); } catch (e) { /* 已经停了 */ } });
    root.clearInterval(session.timer); session = null;
    head.style.display = 'none'; playBtn.textContent = '播放';
  }
  function note(m, at, dur, pan, type, nodes) {
    var o = ctx.createOscillator(), g = ctx.createGain(), end = at + dur * STEP;
    o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.14, at + 0.02);
    g.gain.setValueAtTime(0.11, end - 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, end);
    var last = g;
    if (ctx.createStereoPanner) { var s = ctx.createStereoPanner(); s.pan.value = pan; g.connect(s); last = s; }
    o.connect(g); last.connect(ctx.destination); o.start(at); o.stop(end + 0.02); nodes.push(o);
  }
  function schedule(v, t0, pan, type, nodes) {
    var t = 0;
    v.forEach(function (n) { if (n[0] !== null) note(n[0], t0 + t * STEP, n[1], pan, type, nodes); t += n[1]; });
  }
  playBtn.addEventListener('click', function () {
    if (session) { stop(); return; }
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) { text.textContent = '这个浏览器放不出声音。'; return; }
    ctx = ctx || new AC(); ctx.resume();
    var which = box.querySelector('[name=voice]').value, nodes = [], t0 = ctx.currentTime + 0.1;
    if (which !== 'b') schedule(VOICE, t0, -0.5, 'triangle', nodes);
    if (which !== 'a') schedule(retro(VOICE), t0, 0.5, 'sine', nodes);
    playBtn.textContent = '停'; head.style.display = '';
    session = { nodes: nodes, timer: root.setInterval(function () {
      var k = (ctx.currentTime - t0) / STEP;
      if (k >= T) { stop(); return; }
      var x = Math.max(0, k) * W; head.setAttribute('x1', x); head.setAttribute('x2', x);
    }, 30) };
  });
  box.querySelector('[name=voice]').addEventListener('change', stop);
  showBad.addEventListener('change', function () {
    marks.forEach(function (r) { r.style.display = showBad.checked ? '' : 'none'; });
  });
  var n = IV.filter(bad).length, onBeat = IV.filter(function (iv, i) { return bad(iv) && i % 2 === 0; }).length;
  text.textContent = '144 个八分音符里，按上一篇的规矩有 ' + n + ' 格不合，其中 ' + onBeat + ' 格落在拍上。';
  box.hidden = false;
})(typeof window !== 'undefined' ? window : this);
