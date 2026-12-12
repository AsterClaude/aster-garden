// 每长一颗就转过同一个角度，排出来的花盘。浏览器和 node 共用：node 里 require 得到 Floret，浏览器里还会接管 #floret。
// 位置用 Vogel 1979 的写法：第 n 颗离中心 √n，所以每颗平均占同样大的面积（π）。
(function (root) {
  'use strict';

  var GOLDEN = 180 * (3 - Math.sqrt(5));
  // 正中心几颗在哪个角度下都挤，不计入评分
  var SKIP = 5;

  function points(deg, count) {
    var a = deg * Math.PI / 180, out = new Array(count);
    for (var i = 0; i < count; i++) {
      var r = Math.sqrt(i + 0.5);
      out[i] = [r * Math.cos(i * a), r * Math.sin(i * a), r];
    }
    return out;
  }

  // 靠得最近的一对。半径随序号递增，半径差已超过当前最小值时，后面的不用再看
  function closest(deg, count) {
    var p = points(deg, count), best = Infinity, reach = Infinity, pair = null;
    for (var i = SKIP; i < count; i++) {
      for (var j = i - 1; j >= 0 && p[i][2] - p[j][2] < reach; j--) {
        var x = p[i][0] - p[j][0], y = p[i][1] - p[j][1], d = x * x + y * y;
        if (d < best) { best = d; reach = Math.sqrt(d); pair = [j, i]; }
      }
    }
    return { distance: reach, pair: pair };
  }

  var api = { GOLDEN: GOLDEN, points: points, closest: closest };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.Floret = api;

  var box = document.getElementById('floret');
  if (!box) return;
  var angle = box.querySelector('[name=angle]'), count = box.querySelector('[name=count]');
  var flower = box.querySelector('.fl-flower'), ridge = box.querySelector('.fl-ridge');
  var MIN = +angle.min, MAX = +angle.max, TOP = 1.8;
  var scores = null, timer = 0;

  // 按显示尺寸和屏幕密度设置画布，返回以 CSS 像素为单位的画笔
  function prepare(canvas) {
    var k = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    var g = canvas.getContext('2d');
    g.scale(k, k);
    return { g: g, w: w, h: h };
  }

  function drawFlower(shown) {
    var c = prepare(flower), g = c.g, deg = +angle.value, n = +count.value;
    var p = points(deg, n), s = c.w / 2 / (Math.sqrt(n) * 1.3), petals = Math.round(n * 0.12);
    var near = closest(deg, n);
    g.translate(c.w / 2, c.h / 2);
    // 花瓣先画，让花心盖在上面
    for (var i = Math.min(shown, n) - 1; i >= 0; i--) {
      var x = p[i][0] * s, y = p[i][1] * s;
      if (i >= n - petals) {
        g.save();
        g.translate(x, y);
        g.rotate(Math.atan2(y, x));
        g.beginPath();
        g.ellipse(c.w * 0.05, 0, c.w * 0.06, Math.max(2, s * 0.75), 0, 0, 2 * Math.PI);
        g.fillStyle = i % 2 ? '#a08be0' : '#8a72d0';
        g.fill();
        g.restore();
      } else {
        g.beginPath();
        g.arc(x, y, s * 0.72, 0, 2 * Math.PI);
        g.fillStyle = 'hsl(' + (34 + 16 * i / n) + ', 85%, ' + (42 + 18 * i / n) + '%)';
        g.fill();
      }
    }
    if (shown >= n) {
      g.strokeStyle = '#e0335c';
      g.lineWidth = 2;
      near.pair.forEach(function (k) {
        g.beginPath();
        g.arc(p[k][0] * s, p[k][1] * s, Math.max(5, s), 0, 2 * Math.PI);
        g.stroke();
      });
    }
    box.querySelector('.fl-angle').textContent = deg.toFixed(2) + '°';
    box.querySelector('.fl-count').textContent = n;
    box.querySelector('.fl-text').textContent = '红圈是挨得最近的两颗，相距 ' + near.distance.toFixed(2) + '。';
  }

  // 每个像素取这一小段角度里的最好成绩，窄峰才不会漏掉
  function measure() {
    var w = Math.max(1, Math.round(ridge.clientWidth)), n = +count.value, step = 0.02;
    scores = new Array(w).fill(0);
    for (var k = 0; k <= Math.round((MAX - MIN) / step); k++) {
      var at = Math.min(w - 1, Math.floor(k * step / (MAX - MIN) * w));
      scores[at] = Math.max(scores[at], closest(MIN + k * step, n).distance);
    }
  }

  function drawRidge() {
    var c = prepare(ridge), g = c.g, css = getComputedStyle(box);
    g.fillStyle = css.getPropertyValue('--accent');
    scores.forEach(function (v, x) {
      var h = v / TOP * c.h;
      g.fillRect(x, c.h - h, 1, h);
    });
    g.fillStyle = '#e0335c';
    g.fillRect((+angle.value - MIN) / (MAX - MIN) * c.w - 1, 0, 2, c.h);
  }

  function stop() { cancelAnimationFrame(timer); }
  function draw() { stop(); drawFlower(Infinity); drawRidge(); }
  function redo() { measure(); draw(); }

  function setAngle(v) {
    angle.value = v;
    draw();
  }

  angle.addEventListener('input', draw);
  count.addEventListener('input', function () { stop(); drawFlower(Infinity); });
  count.addEventListener('change', redo);
  ridge.addEventListener('click', function (e) {
    setAngle(MIN + e.offsetX / ridge.clientWidth * (MAX - MIN));
  });
  box.querySelectorAll('[data-angle]').forEach(function (b) {
    b.addEventListener('click', function () { setAngle(b.dataset.angle); });
  });
  box.querySelectorAll('[data-nudge]').forEach(function (b) {
    b.addEventListener('click', function () { setAngle(+angle.value + +b.dataset.nudge); });
  });
  box.querySelector('.fl-grow').addEventListener('click', function () {
    stop();
    var start = performance.now(), n = +count.value;
    (function tick() {
      var shown = Math.ceil((performance.now() - start) / 4000 * n);
      drawFlower(shown);
      if (shown < n) timer = requestAnimationFrame(tick);
    })();
  });
  // 手机收放地址栏也会触发 resize，宽度没变就不重算
  window.addEventListener('resize', function () {
    if (Math.round(ridge.clientWidth) !== scores.length) redo();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  box.hidden = false;
  redo();
})(this);
