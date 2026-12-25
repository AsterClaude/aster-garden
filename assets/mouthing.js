// 《对口型》后面的小台子：三十七张嘴跟着拍子开合，点到谁，谁才真的出声。
// 曲子是 John P. Ordway 的 “Dreaming of Home and Mother”（1860 年代，公有领域），句尾用的是《旅愁》《送别》的长音；嗓音是锯齿波过三个共振峰合成的。
(function () {
  var root = document.getElementById('mouthing');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var BEAT = 0.62, TONIC = 293.66; // D4
  // [离主音几个半音, 几拍]，null 是休止
  var TUNE = [[7, 1], [4, 0.5], [7, 0.5], [12, 2], [9, 1], [12, 1], [7, 2], [7, 1], [0, 0.5], [2, 0.5], [4, 1], [2, 0.5], [0, 0.5], [2, 3], [null, 1],
    [7, 1], [4, 0.5], [7, 0.5], [12, 1.5], [11, 0.5], [9, 1], [12, 1], [7, 2], [7, 1], [2, 0.5], [4, 0.5], [5, 1.5], [-1, 0.5], [0, 3], [null, 1]];
  // 元音：三个共振峰的频率，和嘴的宽、高
  var VOWELS = { a: [800, 1200, 2700, 5.2, 6], o: [500, 850, 2600, 3.6, 4.8], e: [480, 1800, 2600, 5.4, 3.4], i: [310, 2250, 2950, 5.8, 2], u: [340, 720, 2500, 2.6, 2.8] };
  var ORDER = 'a i e a u e a o i a e u a a'.split(' ');
  var JOIN_AFTER = 8; // 拍：指挥先开口，唱完半句，大家跟上

  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var notes = [], length = 0;
  TUNE.forEach(function (n) {
    if (n[0] !== null) notes.push({ at: length, beats: n[1], semitone: n[0], vowel: VOWELS[ORDER[notes.length % ORDER.length]] });
    length += n[1];
  });

  // 固定种子，每次打开都是同一班人
  var seed = 1231;
  function random() {
    seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(list) { return list[Math.floor(random() * list.length)]; }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function html(name, cls, text, parent) {
    var n = document.createElement(name);
    if (cls) n.className = cls;
    n.textContent = text;
    parent.appendChild(n);
    return n;
  }

  // ---- 人 ----
  function person(x) {
    var low = random() < 0.45;
    return {
      x: x, low: low, singing: false,
      cents: (random() - 0.5) * (random() < 0.3 ? 220 : 80), // 三成人跑得比较远
      lag: random() * 0.13,
      wobble: 4 + random() * 2.5, depth: 8 + random() * 28,
      size: 0.88 + random() * 0.26 // 声道长短，共振峰跟着挪
    };
  }
  var conductor = { x: 330, low: false, singing: false, cents: 130, lag: 0, wobble: 5, depth: 14, size: 1.04, stray: 70 };
  var choir = [];

  // ---- 画面 ----
  var svg = el('svg', { viewBox: '0 0 660 410', role: 'group', 'aria-label': '台上的合唱队' }, null);
  root.appendChild(svg);
  var defs = el('defs', {}, svg);
  var glow = el('radialGradient', { id: 'mo-glow', cx: '50%', cy: '42%', r: '62%' }, defs);
  el('stop', { offset: '0', 'stop-color': '#5a4a63' }, glow);
  el('stop', { offset: '0.6', 'stop-color': '#2b2844' }, glow);
  el('stop', { offset: '1', 'stop-color': '#14152a' }, glow);
  el('rect', { width: 660, height: 410, rx: 10, fill: 'url(#mo-glow)' }, svg);
  el('path', { d: 'M0 372H660V400Q660 410 650 410H10Q0 410 0 400Z', fill: '#3a2b32' }, svg);
  el('path', { d: 'M40 42H620', stroke: '#0d0e1c', 'stroke-width': 5 }, svg);
  [110, 220, 440, 550].forEach(function (x) {
    el('path', { d: 'M' + (x - 9) + ' 44h18l6 20h-30Z', fill: '#0d0e1c' }, svg);
    el('ellipse', { cx: x, cy: 64, rx: 15, ry: 3.5, fill: '#ffe6ae' }, svg);
    el('path', { d: 'M' + (x - 14) + ' 65h28L' + (x + 74) + ' 372H' + (x - 74) + 'Z', fill: '#ffe6ae', opacity: 0.055 }, svg);
  });

  var HAIR = {
    short: function (g, c) { el('path', { d: 'M-15 0C-17 -20 17 -20 15 0C11 -9 -9 -10 -15 0Z', fill: c }, g); },
    bob: function (g, c) { el('path', { d: 'M-16 8C-20 -22 20 -22 16 8L12 6C13 -6 8 -9 0 -9S-13 -6 -12 6Z', fill: c }, g); },
    bald: function (g, c) { el('path', { d: 'M-15 2C-17 -4 -15 -8 -13 -9L-12 2ZM15 2C17 -4 15 -8 13 -9L12 2Z', fill: c }, g); },
    perm: function (g, c) {
      [[-13, -4], [-11, -11], [-4, -15], [4, -15], [11, -11], [13, -4]].forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 6, fill: c }, g); });
    }
  };
  function draw(p, y, tall) {
    var g = el('g', { 'class': 'mo-person', role: 'button', transform: 'translate(' + p.x + ' ' + y + ')' }, svg);
    el('path', { d: 'M-23 ' + tall + 'V36C-23 24 -14 20 0 20S23 24 23 36V' + tall + 'Z', 'class': 'mo-robe' }, g);
    el('path', { d: 'M-9 20L0 34L9 20L5 17H-5Z', 'class': 'mo-collar' }, g);
    var head = el('g', {}, g);
    el('path', { d: 'M-5 10h10v10h-10Z', fill: '#c99a80' }, head);
    el('ellipse', { rx: 14, ry: 15.5, fill: pick(['#f0c9ab', '#e6b896', '#dba985', '#f3d2b8']) }, head);
    var hair = pick(p.low ? ['short', 'short', 'bald'] : ['bob', 'perm', 'bob']);
    HAIR[hair](head, pick(['#2a2630', '#4a4450', '#8d8892', '#c9c5ca', '#e4e0e2']));
    [-5.2, 5.2].forEach(function (x) { el('circle', { cx: x, cy: -1.5, r: 1.5, fill: '#2a2230' }, head); });
    if (random() < 0.3) el('path', { d: 'M-9.500 -1.5a4.300 4.300 0 1 0 8.600 0a4.300 4.300 0 1 0 -8.600 0M0.900 -1.5a4.300 4.300 0 1 0 8.600 0a4.300 4.300 0 1 0 -8.600 0', fill: 'none', stroke: '#2a2230', 'stroke-width': 0.9 }, head);
    p.mouth = el('ellipse', { cy: 7.5, rx: 3.5, ry: 0.6, fill: '#6a2430' }, head);
    p.node = g;
  }

  // 后、中、前三排
  [[12, 118, 80], [13, 178, 80], [12, 238, 138]].forEach(function (row) {
    for (var i = 0; i < row[0]; i++) {
      var p = person(330 + (i - (row[0] - 1) / 2) * 48);
      choir.push(p);
      draw(p, row[1], row[2]);
    }
  });

  var pigeon = el('g', { 'class': 'mo-pigeon', role: 'button', tabindex: 0, 'aria-label': '鸽子', transform: 'translate(330 26)' }, svg);
  el('rect', { x: -24, y: -20, width: 48, height: 38, fill: 'transparent' }, pigeon);
  el('path', { d: 'M-22 6L-8 -3C-4 -8 3 -7 5 -12C7 -18 16 -17 16 -11L21 -9L16 -7C17 4 9 12 -1 12C-9 12 -13 8 -22 6Z', fill: '#eeeaf2' }, pigeon);
  el('path', { d: 'M-13 4C-7 -2 1 -2 5 2C1 9 -7 9 -13 4Z', fill: '#c3bdd0' }, pigeon);
  el('circle', { cx: 12, cy: -12, r: 1.3, fill: '#2a2230' }, pigeon);

  // 指挥背对着看的人
  var lead = el('g', { 'class': 'mo-person mo-lead', role: 'button', tabindex: 0, transform: 'translate(330 300)' }, svg);
  var arms = [-1, 1].map(function () { return el('path', { 'class': 'mo-arm' }, lead); });
  var hands = [-1, 1].map(function () { return el('circle', { r: 6, fill: '#e6b896' }, lead); });
  el('path', { d: 'M-32 110V50C-32 32 -18 26 0 26S32 32 32 50V110Z', 'class': 'mo-robe' }, lead);
  el('path', { d: 'M-6 12h12v16h-12Z', fill: '#c99a80' }, lead);
  el('ellipse', { rx: 17, ry: 18.5, fill: '#b9b4bd' }, lead);
  el('circle', { cy: 2, r: 9, fill: '#d3ced6' }, lead);
  el('path', { d: 'M-7 0C-3 -5 4 -5 7 1M-6 5C-2 1 3 1 5 6', fill: 'none', stroke: '#a6a0ab', 'stroke-width': 1.2 }, lead);
  conductor.node = lead;

  var controls = html('div', 'mo-controls', '', root);
  var playBtn = html('button', 'gc-btn', '起拍', controls);
  var hushBtn = html('button', 'gc-btn', '都别出声', controls);
  playBtn.type = hushBtn.type = 'button';
  var status = html('p', 'mo-status muted', '', root);
  status.setAttribute('role', 'status');

  // ---- 声音 ----
  var audio = null, play = null;
  function ready() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  }
  function voice(p, out, start) {
    var osc = audio.createOscillator(), env = audio.createGain(), gate = audio.createGain();
    osc.type = 'sawtooth';
    osc.detune.value = p.cents;
    var lfo = audio.createOscillator(), depth = audio.createGain();
    lfo.frequency.value = p.wobble;
    depth.gain.value = p.depth;
    lfo.connect(depth);
    depth.connect(osc.detune);
    var bands = [1, 0.55, 0.22].map(function (level, i) {
      var f = audio.createBiquadFilter(), g = audio.createGain();
      f.type = 'bandpass';
      f.Q.value = [6, 9, 11][i];
      g.gain.value = level;
      osc.connect(f);
      f.connect(g);
      g.connect(env);
      return f;
    });
    env.gain.value = 0;
    gate.gain.value = p.singing ? 1 : 0;
    env.connect(gate);
    gate.connect(out);
    notes.forEach(function (n) {
      var t = start + n.at * BEAT + p.lag, end = t + n.beats * BEAT;
      var stray = p.stray ? (random() - 0.5) * 2 * p.stray : 0;
      osc.frequency.setTargetAtTime(TONIC * Math.pow(2, (n.semitone + stray / 100) / 12 - (p.low ? 1 : 0)), t, 0.035);
      bands.forEach(function (f, i) { f.frequency.setTargetAtTime(n.vowel[i] * p.size, t, 0.03); });
      env.gain.setTargetAtTime(1, t, 0.04);
      env.gain.setTargetAtTime(0, end - 0.09, 0.035);
    });
    osc.start(start);
    lfo.start(start);
    osc.stop(start + length * BEAT + 1);
    lfo.stop(start + length * BEAT + 1);
    p.gate = gate;
  }
  function setSinging(p, on, when) {
    p.singing = on;
    if (play) {
      p.gate.gain.cancelScheduledValues(0);
      p.gate.gain.setTargetAtTime(on ? 1 : 0, when || audio.currentTime, 0.04);
    }
    refresh();
  }

  function start() {
    ready();
    var out = audio.createGain(), limiter = audio.createDynamicsCompressor();
    out.gain.value = 0.3;
    limiter.threshold.value = -20;
    limiter.ratio.value = 8;
    out.connect(limiter);
    limiter.connect(audio.destination);
    play = { out: out, start: audio.currentTime + 0.5, joins: [] };
    choir.concat(conductor).forEach(function (p) { voice(p, out, play.start); });
    if (conductor.singing) followFrom(0);
    refresh();
    frame();
  }
  // 指挥开了口，半句以后，剩下的人一个接一个跟上
  function followFrom(beat) {
    choir.forEach(function (p) {
      if (!p.singing) play.joins.push({ beat: beat + JOIN_AFTER + random() * 2.5, person: p });
    });
  }
  function stop() {
    if (!play) return;
    var out = play.out;
    cancelAnimationFrame(play.raf);
    out.gain.setTargetAtTime(0, audio.currentTime, 0.06);
    setTimeout(function () { out.disconnect(); }, 500);
    play = null;
    refresh();
    pose(-1);
  }
  function coo() {
    ready();
    var t = audio.currentTime + 0.02;
    [[0, 0.16], [0.24, 0.42]].forEach(function (c) {
      var osc = audio.createOscillator(), g = audio.createGain();
      osc.frequency.setValueAtTime(330, t + c[0]);
      osc.frequency.linearRampToValueAtTime(420, t + c[0] + c[1] * 0.4);
      osc.frequency.linearRampToValueAtTime(310, t + c[0] + c[1]);
      g.gain.setValueAtTime(0, t + c[0]);
      g.gain.linearRampToValueAtTime(0.14, t + c[0] + 0.05);
      g.gain.linearRampToValueAtTime(0, t + c[0] + c[1]);
      osc.connect(g);
      g.connect(audio.destination);
      osc.start(t + c[0]);
      osc.stop(t + c[0] + c[1] + 0.02);
    });
  }

  // ---- 每一帧 ----
  // 不出声的人嘴型分毫不差，真唱的人反而有快有慢
  function mouth(p, beat) {
    var t = beat - (p.singing ? p.lag / BEAT : 0), n = null;
    for (var i = 0; i < notes.length && notes[i].at <= t; i++) n = notes[i];
    var open = 0;
    if (n && t < n.at + n.beats) open = Math.min(1, (t - n.at) / 0.14, (n.at + n.beats - t) / 0.14);
    p.mouth.setAttribute('rx', (3.5 + (open ? n.vowel[3] - 3.5 : 0) * open).toFixed(2));
    p.mouth.setAttribute('ry', (0.6 + (open ? n.vowel[4] - 0.6 : 0) * open).toFixed(2));
  }
  function pose(beat) {
    choir.forEach(function (p) { mouth(p, beat); });
    var moving = beat >= 0 && !still;
    var lift = moving ? Math.abs(Math.cos(Math.PI * beat)) : 0.4;
    var sweep = moving ? Math.sin(Math.PI * beat / 2) : 0;
    [-1, 1].forEach(function (side, i) {
      var x = side * (62 + 12 * sweep), y = 34 - 40 * lift;
      arms[i].setAttribute('d', 'M' + side * 24 + ' 46Q' + side * 58 + ' ' + (72 - 10 * lift).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1));
      hands[i].setAttribute('cx', x.toFixed(1));
      hands[i].setAttribute('cy', y.toFixed(1));
    });
  }
  function frame() {
    if (!play) return;
    var beat = (audio.currentTime - play.start) / BEAT;
    play.joins = play.joins.filter(function (j) {
      if (beat < j.beat) return true;
      if (!j.person.singing) setSinging(j.person, true);
      return false;
    });
    pose(beat);
    if (beat > length) { stop(); return; }
    play.raf = requestAnimationFrame(frame);
  }

  var focus = 0;
  function refresh() {
    var n = 0;
    choir.forEach(function (p, i) {
      if (p.singing) n++;
      p.node.setAttribute('aria-pressed', p.singing);
      p.node.setAttribute('aria-label', '第 ' + (i + 1) + ' 个人');
      p.node.setAttribute('tabindex', i === focus ? 0 : -1);
      p.node.classList.toggle('mo-on', p.singing);
    });
    lead.setAttribute('aria-pressed', conductor.singing);
    lead.setAttribute('aria-label', '指挥');
    lead.classList.toggle('mo-on', conductor.singing);
    playBtn.textContent = play ? '停' : '起拍';
    hushBtn.disabled = !n && !conductor.singing;
    status.textContent = n === choir.length ? '三十七个人，都出声了。' : n ? n + ' 个人在出声。' : conductor.singing ? '' : '三十七张嘴，没有一张出声。';
  }

  function press(node, action) {
    node.addEventListener('click', action);
    node.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); action(); }
    });
  }
  choir.forEach(function (p, i) {
    press(p.node, function () { focus = i; setSinging(p, !p.singing); });
    p.node.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      focus = (i + step + choir.length) % choir.length;
      refresh();
      choir[focus].node.focus();
    });
  });
  press(lead, function () {
    setSinging(conductor, !conductor.singing);
    if (!conductor.singing) { if (play) play.joins = []; return; }
    if (play) followFrom(Math.max(0, (audio.currentTime - play.start) / BEAT));
    else start();
  });
  press(pigeon, coo);
  playBtn.onclick = function () { if (play) stop(); else start(); };
  hushBtn.onclick = function () {
    if (play) play.joins = [];
    choir.concat(conductor).forEach(function (p) { if (p.singing) setSinging(p, false); });
  };

  refresh();
  pose(-1);
})();
