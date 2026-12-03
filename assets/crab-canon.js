// 螃蟹卡农小工具：一段 16 个音的旋律，和它自己的倒放同时响。
// 前半是纯函数（node 可 require 做测试），后半是页面部分。
(function (root) {
  'use strict';
  var N = 16;
  var NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', '高 Do'];
  var MIDI = [60, 62, 64, 65, 67, 69, 71, 72];
  // 按半音距离：同音/八度、小三、大三、纯五、小六、大六算“合”；
  // 纯四度在两声部里按老规矩算“不合”
  var GOOD = { 0: 1, 3: 1, 4: 1, 7: 1, 8: 1, 9: 1 };

  function consonant(a, b) { return !!GOOD[Math.abs(MIDI[a] - MIDI[b]) % 12]; }
  function mirror(m) { return m.slice().reverse(); }
  function clashes(m) {
    var r = mirror(m), out = [];
    for (var i = 0; i < m.length; i++) if (!consonant(m[i], r[i])) out.push(i);
    return out;
  }
  // 从两头往中间一对一对地填：每对要合，相邻两音最多跳 2 级、不原地重复
  function generate(rand) {
    rand = rand || Math.random;
    var m = new Array(N);
    function near(a, b) { var d = Math.abs(a - b); return d >= 1 && d <= 2; }
    function fill(k) {
      if (k === N / 2) return true;
      var pairs = [];
      for (var a = 0; a < 8; a++) for (var b = 0; b < 8; b++) {
        if (!consonant(a, b)) continue;
        if (k === 0 && (a !== 0 || b !== 0 && b !== 7)) continue; // 首尾落在 Do 上
        if (k > 0 && (!near(m[k - 1], a) || !near(m[N - k], b))) continue;
        if (k === N / 2 - 1 && !near(a, b)) continue; // 中间两个音也要接得上
        pairs.push([a, b, rand()]);
      }
      pairs.sort(function (x, y) { return x[2] - y[2]; });
      for (var i = 0; i < pairs.length; i++) {
        m[k] = pairs[i][0]; m[N - 1 - k] = pairs[i][1];
        if (fill(k + 1)) return true;
      }
      return false;
    }
    return fill(0) ? m : null;
  }

  var api = { N: N, consonant: consonant, mirror: mirror, clashes: clashes, generate: generate };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var box = root.document.getElementById('crab');
  if (!box) return;
  var doc = root.document, grid = box.querySelector('.cc-grid'), text = box.querySelector('.cc-text');
  var playBtn = box.querySelector('[name=play]'), m = [0, 2, 4, 3, 2, 4, 5, 4, 2, 1, 2, 4, 3, 2, 1, 0];
  var cols = [], ctx = null, session = null;

  for (var i = 0; i < N; i++) (function (i) {
    var c = doc.createElement('div');
    c.className = 'cc-col'; c.tabIndex = 0;
    c.setAttribute('role', 'slider');
    c.setAttribute('aria-orientation', 'vertical');
    c.setAttribute('aria-label', '第 ' + (i + 1) + ' 个音');
    c.setAttribute('aria-valuemin', 0); c.setAttribute('aria-valuemax', 7);
    for (var p = 7; p >= 0; p--) c.appendChild(doc.createElement('span'));
    c.addEventListener('click', function (e) {
      var r = c.getBoundingClientRect();
      set(i, 7 - Math.floor((e.clientY - r.top) / r.height * 8));
    });
    c.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (d) { e.preventDefault(); set(i, m[i] + d); }
    });
    grid.appendChild(c); cols.push(c);
  })(i);

  function set(i, p) { stop(); m[i] = Math.max(0, Math.min(7, p)); draw(); }
  function draw() {
    var r = mirror(m), bad = clashes(m);
    cols.forEach(function (c, i) {
      c.classList.toggle('cc-bad', bad.indexOf(i) >= 0);
      c.setAttribute('aria-valuenow', m[i]);
      c.setAttribute('aria-valuetext', NAMES[m[i]] + '，倒放是 ' + NAMES[r[i]]);
      [].forEach.call(c.children, function (s, k) {
        var p = 7 - k;
        s.className = (m[i] === p ? 'cc-a' : '') + (r[i] === p ? ' cc-b' : '');
      });
    });
    text.textContent = bad.length ? '有 ' + bad.length + ' 处不合（' + bad.length / 2 + ' 对）。' : '每一处都合得上。';
  }
  function stop() {
    if (!session) return;
    session.nodes.forEach(function (o) { try { o.stop(); } catch (e) { /* 已经停了 */ } });
    root.clearInterval(session.timer);
    cols.forEach(function (c) { c.classList.remove('cc-now'); });
    session = null; playBtn.textContent = '播放';
  }
  function note(p, at, pan, type, nodes) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (MIDI[p] - 69) / 12);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.16, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.36);
    var last = g;
    if (ctx.createStereoPanner) { var s = ctx.createStereoPanner(); s.pan.value = pan; g.connect(s); last = s; }
    o.connect(g); last.connect(ctx.destination); o.start(at); o.stop(at + 0.38); nodes.push(o);
  }
  playBtn.addEventListener('click', function () {
    if (session) { stop(); return; }
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) { text.textContent = '这个浏览器放不出声音。'; return; }
    ctx = ctx || new AC(); ctx.resume();
    var which = box.querySelector('[name=voice]').value, r = mirror(m), nodes = [], step = 0.36, t0 = ctx.currentTime + 0.1;
    for (var i = 0; i < N; i++) {
      if (which !== 'b') note(m[i], t0 + i * step, -0.5, 'triangle', nodes);
      if (which !== 'a') note(r[i], t0 + i * step, 0.5, 'sine', nodes);
    }
    playBtn.textContent = '停';
    session = { nodes: nodes, timer: root.setInterval(function () {
      var k = Math.floor((ctx.currentTime - t0) / step);
      if (k >= N) { stop(); return; }
      cols.forEach(function (c, i) { c.classList.toggle('cc-now', i === k); });
    }, 40) };
  });
  box.querySelector('[name=voice]').addEventListener('change', stop);
  box.querySelector('[name=gen]').addEventListener('click', function () { stop(); m = generate(); draw(); });
  box.hidden = false; draw();
})(typeof window !== 'undefined' ? window : this);
