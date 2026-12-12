// 一句话长成一片雪：每个字是一小段天气，冰晶从中心往外长的时候依次经过。
// 浏览器和 node 共用：node 里 require 得到 SnowLetter，浏览器里还会接管 #snow。
// 生长规则是 Reiter 2005 的六角格元胞自动机：紧挨着冰的格子只进不出，其余格子里的水汽照常扩散。
(function (root) {
  'use strict';

  var RADIUS = 90, EDGE = RADIUS - 8, MIN_BANDS = 8, VAPOR = 0.42;
  // 六个邻格，按逆时针排
  var DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

  // 同一个字永远是同一种天气：0（干）到 1（湿）
  function weather(ch) {
    var x = Math.imul(ch.codePointAt(0), 2654435761) >>> 0;
    x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
    return ((x ^ (x >>> 13)) >>> 0) / 4294967295;
  }

  // apart 为真时，六支各从这句话的不同位置读起，相当于各过各的天气
  function Crystal(text, apart) {
    var chars = Array.from(text.replace(/\s+/g, ''));
    if (!chars.length) chars = ['雪'];
    this.sky = chars.map(weather);
    // 枝尖每走完一段路就换下一个字；话太短就从头再念，免得整片只有一种天气
    this.bands = this.sky.length * Math.ceil(MIN_BANDS / this.sky.length);
    this.tip = [0, 0, 0, 0, 0, 0];
    this.apart = !!apart;
    this.time = 0;
    this.done = false;
    var R = RADIUS, W = 2 * R + 1, size = W * W;
    this.width = W;
    this.water = new Float64Array(size).fill(VAPOR);
    this.next = new Float64Array(size);
    this.frozenAt = new Int32Array(size).fill(-1);
    this.near = new Uint8Array(size);
    this.offsets = DIRS.map(function (d) { return d[1] * W + d[0]; });
    this.cells = [];
    this.arm = new Uint8Array(size);
    for (var r = -R + 1; r < R; r++) {
      for (var q = -R + 1; q < R; q++) {
        if (Math.abs(q + r) >= R) continue;
        var i = (r + R) * W + q + R;
        this.cells.push(i);
        var turn = Math.atan2(r * Math.sqrt(3) / 2, q + r / 2) / (Math.PI / 3);
        this.arm[i] = (Math.round(turn) + 6) % 6;
      }
    }
    this.freeze(R * W + R);
  }

  Crystal.prototype.freeze = function (i) {
    this.water[i] = Math.max(1, this.water[i]);
    this.frozenAt[i] = this.time;
    this.near[i] = 1;
    for (var k = 0; k < 6; k++) this.near[i + this.offsets[k]] = 1;
  };

  // 第 arm 支此刻读到的是第几个字
  Crystal.prototype.reading = function (arm) {
    var n = this.sky.length, shift = this.apart ? Math.round(arm * n / 6) : 0;
    return (Math.min(this.bands - 1, Math.floor(this.tip[arm] / EDGE * this.bands)) + shift) % n;
  };

  Crystal.prototype.step = function () {
    if (this.done) return;
    var s = this.water, t = this.next, near = this.near, o = this.offsets, gain = [], i, c, a;
    for (a = 0; a < 6; a++) {
      var wet = this.sky[this.reading(a)];
      // 五次方：多数字偏干，只长主枝；少数很湿的字才催出侧枝
      gain.push(0.00001 + 0.012 * Math.pow(wet, 5));
    }
    for (c = 0; c < this.cells.length; c++) {
      i = this.cells[c];
      var sum = 0;
      for (var k = 0; k < 6; k++) if (!near[i + o[k]]) sum += s[i + o[k]];
      t[i] = near[i] ? s[i] + gain[this.arm[i]] + sum / 12 : s[i] / 2 + sum / 12;
    }
    this.time++;
    var fresh = [];
    for (c = 0; c < this.cells.length; c++) {
      i = this.cells[c];
      s[i] = t[i];
      if (s[i] >= 1 && this.frozenAt[i] < 0) fresh.push(i);
    }
    for (c = 0; c < fresh.length; c++) {
      this.freeze(fresh[c]);
      var far = this.distance(fresh[c]), at = this.arm[fresh[c]];
      if (far > this.tip[at]) this.tip[at] = far;
      if (far >= EDGE) this.done = true;
    }
  };

  Crystal.prototype.axial = function (i) {
    return [i % this.width - RADIUS, Math.floor(i / this.width) - RADIUS];
  };

  Crystal.prototype.distance = function (i) {
    var p = this.axial(i);
    return Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[0] + p[1]));
  };

  var api = { Crystal: Crystal, weather: weather, RADIUS: RADIUS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.SnowLetter = api;

  var box = document.getElementById('snow');
  if (!box) return;
  var form = box.querySelector('form'), words = box.querySelector('[name=words]'), apart = box.querySelector('[name=apart]');
  var canvas = box.querySelector('canvas'), strip = box.querySelector('.sn-sky');
  var SIZE = 720, STEPS_PER_MS = 0.4;
  var g = canvas.getContext('2d'), image, owner, timer = 0, crystal;
  canvas.width = canvas.height = SIZE;
  image = g.createImageData(SIZE, SIZE);

  // 每个像素属于哪个格子，只算一次
  function assign(c) {
    var scale = SIZE / (2 * RADIUS);
    owner = new Int32Array(SIZE * SIZE).fill(-1);
    for (var y = 0; y < SIZE; y++) {
      for (var x = 0; x < SIZE; x++) {
        var r = (y + 0.5 - SIZE / 2) / scale / (Math.sqrt(3) / 2), q = (x + 0.5 - SIZE / 2) / scale - r / 2;
        var a = Math.round(q), b = Math.round(r), d = Math.round(-q - r);
        var da = Math.abs(a - q), db = Math.abs(b - r), dd = Math.abs(d + q + r);
        if (da > db && da > dd) a = -b - d; else if (db > dd) b = -a - d;
        if (Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) < RADIUS) owner[y * SIZE + x] = (b + RADIUS) * c.width + a + RADIUS;
      }
    }
  }

  function paint(c) {
    var px = image.data;
    for (var p = 0; p < owner.length; p++) {
      var i = owner[p], k = p * 4, ice = i >= 0 && c.frozenAt[i] >= 0;
      // 冰越厚越白
      var v = ice ? Math.min(1, Math.log(c.water[i]) / 2) : 0;
      px[k] = ice ? 120 + 135 * v : 22;
      px[k + 1] = ice ? 160 + 92 * v : 27;
      px[k + 2] = ice ? 225 + 30 * v : 48;
      px[k + 3] = 255;
    }
    g.putImageData(image, 0, 0);
  }

  function showSky(text) {
    strip.textContent = '';
    Array.from(text.replace(/\s+/g, '')).forEach(function (ch) {
      var cell = document.createElement('span'), bar = document.createElement('i');
      bar.style.height = Math.round(3 + 37 * weather(ch)) + 'px';
      cell.append(bar, ch);
      strip.append(cell);
    });
  }

  function grow() {
    cancelAnimationFrame(timer);
    var text = words.value.trim() || words.placeholder;
    showSky(text);
    crystal = new Crystal(text, apart.checked);
    if (!owner) assign(crystal);
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var start = performance.now();
    (function tick() {
      // 一片大约一千五百步；按时间而不是按帧数推进，帧率低的机器上也是几秒长完
      var due = still ? Infinity : 1 + (performance.now() - start) * STEPS_PER_MS;
      while (!crystal.done && crystal.time < due) crystal.step();
      paint(crystal);
      if (!crystal.done) timer = requestAnimationFrame(tick);
    })();
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); grow(); });
  apart.addEventListener('change', grow);
  box.querySelector('.sn-save').addEventListener('click', function () {
    var a = document.createElement('a');
    a.download = 'snow.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
  box.hidden = false;
  grow();
})(this);
