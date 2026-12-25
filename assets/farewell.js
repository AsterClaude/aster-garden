// 《少了一个音》里的小播放器：同一支曲子的前八小节，波士顿、新潟、长亭三种唱法。
// 波士顿的音符抄自 1868 年 G. D. Russell 版乐谱；后两种是《旅愁》通行的唱法。都移到同一个调上，三首都在公有领域。
(function () {
  var root = document.getElementById('farewell');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var BEAT = 0.68, TONIC = 293.66; // D4
  var PER_ROW = 2, BAR = 180, ROW = 116, STEP = 5, BASE = 76; // 一行几小节、一小节的宽、一行的高、半音的高、主音的位置

  // [离主音几个半音, 几拍]，每行一个小节，空出来的拍子就是休止
  var ORDWAY = [
    [[7, 1], [4, 0.5], [7, 0.5], [12, 2]],
    [[9, 1], [12, 1], [7, 2]],
    [[7, 1], [0, 0.5], [2, 0.5], [4, 1], [2, 0.5], [0, 0.5]],
    [[4, 0.5], [2, 1.5]],
    [[7, 1], [4, 0.5], [7, 0.5], [12, 1.5], [11, 0.5]],
    [[9, 1], [12, 1], [7, 1], [7, 0.5], [7, 0.5]],
    [[7, 1], [2, 0.5], [4, 0.5], [5, 1.5], [-1, 0.5]],
    [[2, 0.5], [0, 1.5]]
  ];
  var RYOSHU = ORDWAY.slice();
  RYOSHU[3] = [[2, 3]];
  RYOSHU[5] = [[9, 1], [12, 1], [7, 2]];
  RYOSHU[7] = [[0, 3]];

  var PLACES = [
    { name: '波士顿', lang: 'en', bars: ORDWAY, words: ['Dreaming of home,', 'dear old home!', 'Home of my childhood and', 'Mother;', 'Oft when I wake ’tis', 'sweet to find, I’ve been', 'dreaming of home and', 'Mother.'] },
    { name: '新潟', lang: 'ja', bars: RYOSHU, words: ['更けゆく', '秋の夜', '旅の空', 'の', 'わびしき', '思ひに', 'ひとりなや', 'む'] },
    { name: '长亭', lang: 'zh', bars: RYOSHU, words: ['长亭外', '古道边', '芳草碧连', '天', '晚风拂柳', '笛声残', '夕阳山外', '山'] }
  ];

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }

  var tabs = document.createElement('div');
  tabs.className = 'fw-tabs';
  root.appendChild(tabs);
  var svg = el('svg', { viewBox: '0 0 ' + BAR * PER_ROW + ' ' + ROW * ORDWAY.length / PER_ROW, role: 'img' }, root);
  var stage = el('g', {}, svg);

  var place = null, notes = [], audio = null, play = null;

  function isEnd(bar) { return bar % 4 === 3; }
  function box(bar, at, note, cls) {
    return el('rect', {
      x: (bar % PER_ROW) * BAR + at * BAR / 4 + 2, y: Math.floor(bar / PER_ROW) * ROW + BASE - note[0] * STEP - 5,
      width: note[1] * BAR / 4 - 4, height: 10, rx: 5, 'class': cls
    }, stage);
  }
  function show(next) {
    stop();
    place = next;
    stage.textContent = '';
    notes = [];
    svg.setAttribute('aria-label', next.name + '的唱法：' + next.words.join(' '));
    next.bars.forEach(function (bar, i) {
      var x = (i % PER_ROW) * BAR, y = Math.floor(i / PER_ROW) * ROW, at = 0;
      if (i % PER_ROW) el('path', { d: 'M' + x + ' ' + (y + 8) + 'V' + (y + 86), 'class': 'fw-bar' }, stage);
      // 被抹平的那个短音，留一个空壳
      if (bar !== ORDWAY[i] && isEnd(i)) box(i, 0, ORDWAY[i][0], 'fw-ghost');
      bar.forEach(function (n) {
        notes.push({ at: i * 4 + at, beats: n[1], semitone: n[0], node: box(i, at, n, isEnd(i) ? 'fw-note fw-end' : 'fw-note') });
        at += n[1];
      });
      var word = el('text', { x: x + 4, y: y + 102, lang: next.lang, 'class': 'fw-word' + (isEnd(i) ? ' fw-end' : '') }, stage);
      word.textContent = next.words[i];
    });
    PLACES.forEach(function (p) { p.button.setAttribute('aria-pressed', p === next); });
  }

  function start() {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    var out = audio.createGain(), begin = audio.currentTime + 0.15;
    out.gain.value = 0.22;
    out.connect(audio.destination);
    notes.forEach(function (n) {
      var t = begin + n.at * BEAT, end = t + n.beats * BEAT;
      [[1, 1], [2, 0.28], [3, 0.1]].forEach(function (part) {
        var osc = audio.createOscillator(), g = audio.createGain();
        osc.frequency.value = TONIC * Math.pow(2, n.semitone / 12) * part[0];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(part[1], t + 0.03);
        g.gain.setTargetAtTime(part[1] * 0.45, t + 0.03, 0.5);
        g.gain.setTargetAtTime(0, end - 0.06, 0.05);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(end + 0.4);
      });
    });
    play = { out: out, begin: begin };
    frame();
  }
  function stop() {
    if (!play) return;
    var out = play.out;
    cancelAnimationFrame(play.raf);
    out.gain.setTargetAtTime(0, audio.currentTime, 0.04);
    setTimeout(function () { out.disconnect(); }, 400);
    play = null;
    notes.forEach(function (n) { n.node.classList.remove('fw-on'); });
  }
  function frame() {
    var beat = (audio.currentTime - play.begin) / BEAT;
    notes.forEach(function (n) { n.node.classList.toggle('fw-on', beat >= n.at && beat < n.at + n.beats); });
    if (beat > 32) { stop(); return; }
    play.raf = requestAnimationFrame(frame);
  }

  // 点一处就唱那一处，正唱着再点一次就停
  PLACES.forEach(function (p) {
    p.button = document.createElement('button');
    p.button.type = 'button';
    p.button.className = 'gc-btn gc-btn-ghost';
    p.button.textContent = p.name;
    p.button.onclick = function () {
      if (play && place === p) { stop(); return; }
      show(p);
      start();
    };
    tabs.appendChild(p.button);
  });
  show(PLACES[0]);
})();
