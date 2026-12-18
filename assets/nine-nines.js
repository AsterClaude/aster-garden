// 九九消寒图：九朵梅花，每朵外五内四共九瓣，从冬至起一天染一瓣。
// 染过的瓣只存在读者自己的浏览器里（localStorage），按冬至所在年份分开存。
(function () {
  var root = document.getElementById('nine-nines');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var DAY = 86400000;
  var WEATHER = [
    { key: 'sun', name: '晴', color: '#c8475a' },
    { key: 'cloud', name: '阴', color: '#dba5ae' },
    { key: 'wind', name: '风', color: '#e3a184' },
    { key: 'rain', name: '雨', color: '#8f86ae' },
    { key: 'snow', name: '雪', color: '#bfd3e4' }
  ];
  var DIGITS = '一二三四五六七八九';

  // 日期一律折成“当天零点的 UTC 毫秒”，只比日历日，不受时区和夏令时影响
  function today() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  // 寿星公式，北京时间的冬至日；适用于 2022–2099 年
  function solstice(year) {
    var y = year % 100;
    return Date.UTC(year, 11, Math.floor(y * 0.2422 + 21.94) - Math.floor(y / 4));
  }
  // 出九之后图还挂着，到十一月才换新的一张
  function seasonYear(now) {
    var d = new Date(now);
    return d.getUTCMonth() >= 10 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
  }

  var now = today();
  var year = seasonYear(now);
  var start = solstice(year);
  var current = Math.round((now - start) / DAY) + 1; // 冬至当天是第 1 天
  var storeKey = 'nine-nines-' + year;
  var dyed = load();
  var brush = WEATHER[0];
  var peeking = false;

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(storeKey));
      return v && typeof v === 'object' ? v : {};
    } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(storeKey, JSON.stringify(dyed)); return true; } catch (e) { return false; }
  }

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function weatherOf(key) {
    return WEATHER.filter(function (w) { return w.key === key; })[0];
  }
  function dateText(day) {
    var d = new Date(start + (day - 1) * DAY);
    return (d.getUTCMonth() + 1) + ' 月 ' + d.getUTCDate() + ' 日';
  }
  function dayName(day) {
    return DIGITS[Math.floor((day - 1) / 9)] + '九第' + DIGITS[(day - 1) % 9] + '天';
  }

  // 固定种子，枝子的毛边每次都长一样
  var seed = 81;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  // 一段由粗到细的枝：沿三次贝塞尔取点，两侧各留一点不匀的边
  function limb(p, w0, w1, parent) {
    var left = [], right = [], n = 26;
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      var x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6];
      var y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
      var dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]);
      var dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]);
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var w = (w0 + (w1 - w0) * t) / 2;
      var a = w * (0.88 + rand() * 0.24), b = w * (0.88 + rand() * 0.24);
      left.push((x - dy / len * a).toFixed(1) + ' ' + (y + dx / len * a).toFixed(1));
      right.unshift((x + dy / len * b).toFixed(1) + ' ' + (y - dx / len * b).toFixed(1));
    }
    el('path', { d: 'M' + left.concat(right).join('L') + 'Z' }, parent);
  }

  // 花的次序沿枝从老干到枝梢：[x, y, 大小, 转角]
  var FLOWERS = [
    [150, 372, 43, 10], [98, 262, 38, -24], [232, 268, 45, 30],
    [322, 344, 40, -8], [338, 208, 43, 16], [272, 118, 36, -30],
    [446, 258, 39, 40], [468, 138, 42, 4], [580, 76, 35, 22]
  ];
  // 从花心朝上长的一瓣，半径为 1。梅花瓣顶端是圆的，带缺口的是樱花
  var PETAL = 'M0 -.08C-.3 -.16 -.6 -.42 -.57 -.7C-.54 -.96 -.26 -1.04 0 -1.04C.26 -1.04 .54 -.96 .57 -.7C.6 -.42 .3 -.16 0 -.08Z';

  var svg = el('svg', { viewBox: '0 0 660 470', role: 'group', 'aria-label': '九九消寒图，九朵梅花共八十一瓣' });
  var wood = el('g', { 'class': 'nn-wood', 'aria-hidden': 'true' }, svg);
  limb([-30, 500, 70, 410, 150, 345, 232, 312], 25, 15, wood);
  limb([228, 314, 310, 280, 360, 214, 468, 182], 15, 7, wood);
  limb([466, 183, 520, 166, 548, 120, 580, 76], 7, 2.5, wood);
  limb([112, 382, 124, 330, 96, 310, 98, 262], 9, 3, wood);
  limb([214, 318, 238, 300, 226, 290, 232, 268], 7, 3, wood);
  limb([240, 310, 280, 312, 300, 326, 322, 344], 7, 2.5, wood);
  limb([300, 271, 300, 210, 262, 180, 272, 118], 8, 2.5, wood);
  limb([318, 260, 336, 246, 330, 230, 338, 208], 6, 3, wood);
  limb([398, 211, 420, 220, 434, 236, 446, 258], 5, 2.5, wood);
  limb([446, 190, 464, 176, 462, 160, 468, 138], 5, 2.5, wood);
  limb([520, 152, 560, 150, 590, 160, 628, 146], 4, 1.2, wood);
  limb([60, 428, 44, 390, 52, 366, 34, 336], 8, 1.5, wood);

  var petals = [];
  FLOWERS.forEach(function (f, fi) {
    var g = el('g', { transform: 'translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[3] + ')' }, svg);
    for (var i = 0; i < 9; i++) {
      var outer = i < 5;
      var angle = outer ? i * 72 : 36 + (i - 5) * 90;
      var size = outer ? f[2] : f[2] * 0.6;
      var p = el('path', {
        d: PETAL,
        'class': 'nn-petal',
        transform: 'rotate(' + angle + ') scale(' + size + ')'
      }, g);
      el('title', {}, p);
      petals.push(p);
      bind(p, fi * 9 + i + 1);
    }
    var heart = el('g', { 'class': 'nn-heart', 'aria-hidden': 'true' }, g);
    for (var s = 0; s < 9; s++) {
      var r = f[2] * (s % 2 ? 0.2 : 0.27), a = s * 40 * Math.PI / 180;
      var sx = (Math.cos(a) * r).toFixed(1), sy = (Math.sin(a) * r).toFixed(1);
      el('line', { x1: 0, y1: 0, x2: sx, y2: sy }, heart);
      el('circle', { cx: sx, cy: sy, r: 1.5 }, heart);
    }
  });

  var bar = document.createElement('div');
  bar.className = 'nn-bar';
  var brushes = document.createElement('div');
  brushes.className = 'nn-brushes';
  brushes.setAttribute('role', 'group');
  brushes.setAttribute('aria-label', '天气');
  WEATHER.forEach(function (w) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = w.name;
    b.style.setProperty('--c', w.color);
    b.addEventListener('click', function () { brush = w; render(); });
    w.button = b;
    brushes.appendChild(b);
  });
  var peek = document.createElement('button');
  peek.type = 'button';
  peek.className = 'nn-peek';
  peek.addEventListener('click', function () { peeking = !peeking; render(); });
  bar.appendChild(brushes);
  bar.appendChild(peek);
  var note = document.createElement('p');
  note.className = 'nn-note';
  note.setAttribute('aria-live', 'polite');

  root.appendChild(svg);
  root.appendChild(bar);
  root.appendChild(note);

  function bind(p, day) {
    function dye() {
      if (peeking || day > current) return;
      if (dyed[day] === brush.key) delete dyed[day]; else dyed[day] = brush.key;
      var kept = save();
      render();
      if (!kept) note.textContent = '这个浏览器不让存，关掉页面颜色就没了。';
    }
    p.addEventListener('click', dye);
    p.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dye(); }
    });
  }

  function status() {
    if (peeking) return dateText(81) + '，九九数尽。颜色是随便猜的，真的那张得你自己染。';
    if (current < 1) return '离冬至还有 ' + (1 - current) + ' 天。' + dateText(1) + '染第一瓣。';
    var count = Object.keys(dyed).length;
    if (current > 81) return '已经出九了。这一冬你染了 ' + count + ' 瓣。';
    return '今天是' + dayName(current) + '。' + (dyed[current] ? '染过了，明天再来。' : '挑今天的天气，点描金边的那一瓣。');
  }

  function render() {
    petals.forEach(function (p, i) {
      var day = i + 1;
      var w = peeking ? WEATHER[[0, 0, 1, 0, 2, 0, 3, 1, 0, 4, 0][(day * 7) % 11]] : weatherOf(dyed[day]);
      var open = !peeking && day <= current;
      p.style.fill = w ? w.color : '';
      p.classList.toggle('is-today', !peeking && day === current && !dyed[day]);
      p.classList.toggle('is-open', open);
      var label = dayName(day) + '，' + dateText(day) + (w && !peeking ? '，' + w.name : '');
      p.firstChild.textContent = label;
      if (open) {
        p.setAttribute('role', 'button');
        p.setAttribute('tabindex', '0');
        p.setAttribute('aria-label', label);
      } else {
        ['role', 'tabindex', 'aria-label'].forEach(function (a) { p.removeAttribute(a); });
      }
    });
    WEATHER.forEach(function (w) { w.button.setAttribute('aria-pressed', String(w === brush)); });
    brushes.hidden = current < 1 || peeking;
    peek.hidden = current > 81;
    peek.textContent = peeking ? '回到今天' : '偷看一眼春天';
    note.textContent = status();
  }
  render();
})();
