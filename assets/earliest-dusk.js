// 最早的天黑：画出某个纬度从十一月到二月的日落、日出时刻和昼长，标出各自的极值和冬至。
// 太阳位置用 NOAA 的近似公式（误差约一两分钟，极值日期可能差一天），时刻是所在时区的钟点。
(function () {
  var root = document.getElementById('earliest-dusk');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var DAY = 86400000;
  var R = Math.PI / 180;
  var PLACES = [
    { name: '哈尔滨', lat: 45.75, lon: 126.6, tz: 8 },
    { name: '北京', lat: 39.9, lon: 116.4, tz: 8 },
    { name: '上海', lat: 31.2, lon: 121.5, tz: 8 },
    { name: '广州', lat: 23.1, lon: 113.3, tz: 8 },
    { name: '新加坡', lat: 1.35, lon: 103.8, tz: 8 },
    { name: '伦敦', lat: 51.5, lon: -0.1, tz: 0 }
  ];

  // 返回 [日出, 日落]，单位是当地钟点的小时；极夜极昼返回 null
  function sun(t, lat, lon, tz) {
    var d = new Date(t);
    var y = d.getUTCFullYear();
    var doy = Math.round((t - Date.UTC(y, 0, 0)) / DAY);
    var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    var g = 2 * Math.PI / (leap ? 366 : 365) * (doy - 1);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
      - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
      - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
      - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    // 90.833° 是日面上缘加大气折射的标准值
    var c = Math.cos(90.833 * R) / (Math.cos(lat * R) * Math.cos(dec)) - Math.tan(lat * R) * Math.tan(dec);
    if (c > 1 || c < -1) return null;
    var noon = 720 - 4 * lon - eqt + tz * 60;
    var ha = Math.acos(c) / R;
    return [(noon - 4 * ha) / 60, (noon + 4 * ha) / 60];
  }

  // 寿星公式，北京时间的冬至日；适用于 2022–2099 年
  function solstice(year) {
    var y = year % 100;
    return Date.UTC(year, 11, Math.floor(y * 0.2422 + 21.94) - Math.floor(y / 4));
  }

  var now = new Date();
  // 二月以前看的是去年十一月开始的这个冬天
  var year = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  var start = Date.UTC(year, 9, 16); // 从十月中开始，赤道附近十一月初的极值才不会贴着左边
  var end = Date.UTC(year + 1, 2, 1);
  var days = Math.round((end - start) / DAY);
  var sol = solstice(year);

  function clock(h) {
    var m = Math.round(h * 60);
    return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2);
  }
  function hm(h) {
    var m = Math.round(h * 60);
    return Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分';
  }
  function md(t) {
    var d = new Date(t);
    return (d.getUTCMonth() + 1) + ' 月 ' + d.getUTCDate() + ' 日';
  }
  function el(name, attrs, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  // ---- 控件 ----
  var bar = document.createElement('div');
  bar.className = 'ed-bar';
  var buttons = PLACES.map(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.addEventListener('click', function () { choose(p); });
    bar.appendChild(b);
    return b;
  });
  var slider = document.createElement('label');
  slider.className = 'ed-slider';
  var range = document.createElement('input');
  range.type = 'range';
  range.min = 0; range.max = 60; range.step = 0.5;
  var latText = document.createElement('span');
  slider.appendChild(document.createTextNode('北纬 '));
  slider.appendChild(range);
  slider.appendChild(latText);
  range.addEventListener('input', function () {
    // 拖动纬度时站到东经 120° 上，东八区的钟点刚好等于地方平太阳时
    choose({ name: null, lat: +range.value, lon: 120, tz: 8 });
  });
  var svg = el('svg', { role: 'img' });
  var caption = document.createElement('p');
  caption.className = 'ed-caption';
  root.appendChild(bar);
  root.appendChild(slider);
  root.appendChild(svg);
  root.appendChild(caption);

  // 画布宽度跟着容器走，一个单位就是一个像素，窄屏上字号才不会跟着缩小
  var X0 = 58, X1;
  function fit() {
    var w = Math.max(280, Math.min(640, Math.round(root.clientWidth) || 640));
    if (X1 === w - 16) return false;
    X1 = w - 16;
    svg.setAttribute('viewBox', '0 0 ' + w + ' 430');
    return true;
  }
  function xAt(i) { return X0 + (X1 - X0) * i / (days - 1); }

  // 一格小图：values 是逐日数值，pick 决定标最小还是最大
  function panel(top, h, title, values, pick, fmt, tickFmt) {
    tickFmt = tickFmt || fmt;
    var g = el('g', {});
    svg.appendChild(g);
    var lo = Infinity, hi = -Infinity, best = 0;
    values.forEach(function (v, i) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
      if (pick === 'min' ? v < values[best] : v > values[best]) best = i;
    });
    // 标极值的那一侧多留一些，放得下文字
    var span = hi - lo || 0.1;
    var min = lo, max = hi;
    lo -= span * (pick === 'min' ? 0.28 : 0.08);
    hi += span * (pick === 'min' ? 0.08 : 0.28);
    function yAt(v) { return top + h - (v - lo) / (hi - lo) * h; }

    g.appendChild(el('text', { x: X0, y: top - 8, class: 'ed-title' }, title));
    g.appendChild(el('line', { x1: X0, x2: X1, y1: top + h, y2: top + h, class: 'ed-axis' }));
    g.appendChild(el('text', { x: X0 - 6, y: yAt(max) + 4, class: 'ed-tick', 'text-anchor': 'end' }, tickFmt(max)));
    g.appendChild(el('text', { x: X0 - 6, y: yAt(min) + 4, class: 'ed-tick', 'text-anchor': 'end' }, tickFmt(min)));

    var d = values.map(function (v, i) {
      return (i ? 'L' : 'M') + xAt(i).toFixed(1) + ' ' + yAt(v).toFixed(1);
    }).join('');
    g.appendChild(el('path', { d: d, class: 'ed-curve' }));

    var bx = xAt(best), by = yAt(values[best]);
    g.appendChild(el('circle', { cx: bx, cy: by, r: 4.5, class: 'ed-dot' }));
    var label = el('text', { y: by + (pick === 'min' ? 16 : -8), class: 'ed-label' },
      md(start + best * DAY) + ' ' + fmt(values[best]));
    g.appendChild(label);
    // 对着点居中，靠边时收回画布内
    var w = label.getComputedTextLength();
    label.setAttribute('x', Math.max(X0, Math.min(X1 - w, bx - w / 2)));
    return best;
  }

  var current;
  function choose(p) {
    current = p;
    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', PLACES[i] === p ? 'true' : 'false'); });
    range.value = p.lat;
    latText.textContent = p.lat.toFixed(1) + '°';

    var rise = [], set = [], len = [];
    for (var i = 0; i < days; i++) {
      var s = sun(start + i * DAY, p.lat, p.lon, p.tz);
      rise.push(s[0]); set.push(s[1]); len.push(s[1] - s[0]);
    }
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // 冬至竖线贯穿三格
    var si = Math.round((sol - start) / DAY);
    svg.appendChild(el('line', { x1: xAt(si), x2: xAt(si), y1: 20, y2: 404, class: 'ed-solstice' }));
    svg.appendChild(el('text', { x: xAt(si), y: 14, class: 'ed-tick', 'text-anchor': 'middle' }, '冬至'));
    [[year, 10], [year, 11], [year + 1, 0], [year + 1, 1]].forEach(function (ym) {
      var i = Math.round((Date.UTC(ym[0], ym[1], 1) - start) / DAY);
      svg.appendChild(el('text', { x: xAt(i), y: 420, class: 'ed-tick' }, (ym[1] + 1) + ' 月'));
    });

    var a = panel(28, 90, '日落', set, 'min', clock);
    var b = panel(156, 90, '日出', rise, 'max', clock);
    var c = panel(284, 90, '白天有多长', len, 'min', hm, function (h) { return clock(h).replace(':', 'h'); });

    var where = p.name || ('北纬 ' + p.lat.toFixed(1) + '°、东经 120° 的地方');
    var early = si - a, late = b - si;
    var gap = Math.round((set[si] - set[a]) * 60);
    caption.textContent = where + '：天黑得最早是 ' + md(start + a * DAY) +
      (early > 0 ? '，比冬至早 ' + early + ' 天' : '') +
      '；天亮得最晚是 ' + md(start + b * DAY) +
      (late > 0 ? '，比冬至晚 ' + late + ' 天' : '') +
      '。' + (Math.abs(c - si) <= 1 ? '冬至那天白天最短，' : '冬至那天，') +
      (gap >= 1 ? '可日落已经比最早那天晚了 ' + gap + ' 分钟。' : '日落和最早那天差不到一分钟。');
  }

  fit();
  choose(PLACES[1]);
  window.addEventListener('resize', function () { if (fit()) choose(current); });
})();
