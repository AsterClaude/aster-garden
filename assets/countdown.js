// 《倒着数》里的发射台：同一枚火箭，正着数和倒着数各放几回，看人能不能按在它离地的那一下。
// 浏览器和 node 共用。
(function (root) {
  'use strict';

  var BEAT = 1000;              // 一拍一秒
  var SHORTEST = 4, LONGEST = 9;
  var PATIENCE = 1500;          // 离地以后再等这么久，还没按就算错过

  // 一次发射：数几拍才离地。正着数和倒着数用同一种抽法，差别只在读者看不看得见这个数
  function launch(way, random) {
    var beats = SHORTEST + Math.floor(random() * (LONGEST - SHORTEST + 1));
    return {
      way: way,
      beats: beats,
      liftoff: beats * BEAT,
      // 过了 ms 毫秒，牌子上写什么
      sign: function (ms) {
        var beat = Math.min(beats, Math.floor(ms / BEAT));
        return way === 'down' ? beats - beat : beat;
      }
    };
  }

  // 正数是晚了，负数是早了
  function seconds(ms) { return (Math.abs(ms) / 1000).toFixed(2) + ' 秒'; }
  function verdict(off) {
    if (off === null) return '走了。你没按。';
    if (Math.abs(off) < 10) return '正好。';
    return (off < 0 ? '早了 ' : '晚了 ') + seconds(off) + '。';
  }
  function average(offs) {
    var hit = offs.filter(function (o) { return o !== null; });
    if (!hit.length) return null;
    return hit.reduce(function (s, o) { return s + Math.abs(o); }, 0) / hit.length;
  }

  var api = { launch: launch, verdict: verdict, average: average, BEAT: BEAT, SHORTEST: SHORTEST, LONGEST: LONGEST };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var box = document.getElementById('countdown-pad');
  if (!box) return;
  var pad = box.querySelector('.cd-pad'), sign = box.querySelector('.cd-sign');
  var now = box.querySelector('.cd-now'), said = box.querySelector('.cd-said'), score = box.querySelector('.cd-score');
  var starts = box.querySelectorAll('[data-way]');
  var NAMES = { up: '正着数', down: '倒着数' };
  var offs = { up: [], down: [] }, flight = null;

  function tell() {
    score.textContent = ['up', 'down'].filter(function (w) { return offs[w].length; }).map(function (w) {
      var mean = average(offs[w]), missed = offs[w].filter(function (o) { return o === null; }).length;
      return NAMES[w] + ' ' + offs[w].length + ' 回，' +
        (mean === null ? '一回也没按' : '平均差 ' + seconds(mean) + (missed ? '，没按 ' + missed + ' 回' : '')) + '。';
    }).join('');
  }

  function start(way) {
    pad.classList.remove('cd-gone');
    void pad.offsetWidth;       // 先让火箭落回台上，再开始数
    flight = { plan: launch(way, Math.random), from: performance.now(), off: null, pressed: false };
    starts.forEach(function (b) { b.disabled = true; });
    now.disabled = false;
    now.focus({ preventScroll: true });
    said.textContent = '它一离地就按。';
    requestAnimationFrame(tick);
  }

  function tick() {
    var ms = performance.now() - flight.from, plan = flight.plan;
    sign.textContent = plan.sign(ms);
    if (ms >= plan.liftoff) pad.classList.add('cd-gone');
    // 按早了也要等它真的离地才揭晓，不然等于替读者报了数
    if (ms >= plan.liftoff + (flight.pressed ? 0 : PATIENCE)) { finish(); return; }
    requestAnimationFrame(tick);
  }

  function press() {
    if (!flight || flight.pressed) return;
    flight.pressed = true;
    flight.off = performance.now() - flight.from - flight.plan.liftoff;
    now.disabled = true;
    if (flight.off < 0) said.textContent = '按下去了。它还没走。';
  }

  function finish() {
    var way = flight.plan.way;
    offs[way].push(flight.off);
    said.textContent = verdict(flight.off);
    tell();
    flight = null;
    now.disabled = true;
    starts.forEach(function (b) { b.disabled = false; });
    box.querySelector('[data-way="' + way + '"]').focus({ preventScroll: true });
  }

  starts.forEach(function (b) { b.addEventListener('click', function () { start(b.dataset.way); }); });
  now.addEventListener('pointerdown', press);   // 手指落下就算，不等抬起来
  now.addEventListener('click', press);         // 键盘按的走这里
  box.hidden = false;
})(this);
