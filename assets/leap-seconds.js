// 《七点五十九分六十秒》里的钟和二十七道刻度。
// 日期都是北京时间：闰秒加在协调世界时的午夜，北京是早上 07:59:60。
(function () {
  // 出处：IERS 的 leap-seconds.list
  var LEAPS = [
    '1972-07-01', '1973-01-01', '1974-01-01', '1975-01-01', '1976-01-01', '1977-01-01', '1978-01-01',
    '1979-01-01', '1980-01-01', '1981-07-01', '1982-07-01', '1983-07-01', '1985-07-01', '1988-01-01',
    '1990-01-01', '1991-01-01', '1992-07-01', '1993-07-01', '1994-07-01', '1996-01-01', '1997-07-01',
    '1999-01-01', '2006-01-01', '2009-01-01', '2012-07-01', '2015-07-01', '2017-01-01'
  ];
  var NONE = '2027-01-01'; // IERS 公报 C 72：2026 年 12 月底不加

  // 从 07:59:55 走到 08:00:02
  function faces(hasLeap) {
    var list = ['55', '56', '57', '58', '59'].map(function (s) { return '07:59:' + s; });
    if (hasLeap) list.push('07:59:60');
    return list.concat('08:00:00', '08:00:01', '08:00:02');
  }
  // 生日当天早上那一秒算不算，要看几点生的，单独列出
  function lived(birthday) {
    return {
      sure: LEAPS.filter(function (d) { return d > birthday; }),
      sameDay: LEAPS.indexOf(birthday) >= 0
    };
  }

  if (typeof module !== 'undefined') {
    module.exports = { leaps: LEAPS, faces: faces, lived: lived };
    return;
  }

  var root = document.getElementById('leap-seconds');
  if (!root) return;

  var style = document.createElement('style');
  style.textContent = [
    '#leap-seconds{margin:1.8em 0;padding:22px 16px 18px;background:#171b2e;color:#e9e4d6;border-radius:6px;text-align:center}',
    '.ls-date{font-size:15px;color:#aaa9b8}',
    '.ls-clock{margin:6px 0 14px;font:300 clamp(40px,13vw,68px)/1.2 ui-monospace,Consolas,Menlo,monospace;font-variant-numeric:tabular-nums}',
    '.ls-clock.ls-extra{color:#f0bd58}',
    '.ls-line{position:relative;height:56px;margin:0 6px 4px;border-bottom:1px solid #4a506b}',
    '.ls-tick{position:absolute;bottom:0;width:3px;margin-left:-1.5px;height:20px;background:#7b809b;border-radius:2px 2px 0 0;transition:height .3s,background .3s}',
    '.ls-tick.ls-mine{height:36px;background:#f0bd58}',
    '.ls-tick.ls-on{height:52px}',
    '.ls-tick.ls-none{background:none;border:1px dashed #7b809b;border-bottom:0;width:5px;margin-left:-2.5px;box-sizing:border-box}',
    '.ls-years{display:flex;justify-content:space-between;font-size:13px;color:#aaa9b8}',
    '.ls-row{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:16px}',
    '#leap-seconds button,#leap-seconds input{box-sizing:border-box;min-height:44px;min-width:44px;padding:0 14px;font:inherit;font-size:16px;color:inherit;background:#232942;border:1px solid #4a506b;border-radius:4px}',
    '#leap-seconds button{cursor:pointer}#leap-seconds input{color-scheme:dark}',
    '#leap-seconds :focus-visible{outline:2px solid #f0bd58;outline-offset:2px}',
    '.ls-row label{display:flex;align-items:center;gap:10px;font-size:16px}',
    '.ls-answer{min-height:3.2em;margin:14px 0 0;font-size:16px;line-height:1.6}'
  ].join('\n');
  document.head.appendChild(style);

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function button(text, label, onClick) {
    var b = el('button', '', text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }
  function sayDate(iso) {
    var p = iso.split('-').map(Number);
    var weekday = '日一二三四五六'[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
    return p[0] + ' 年 ' + p[1] + ' 月 ' + p[2] + ' 日，星期' + weekday;
  }

  var stops = LEAPS.concat(NONE);
  var at = stops.length - 2;
  var timer = null;

  var date = el('div', 'ls-date');
  date.setAttribute('aria-live', 'polite');
  var clock = el('div', 'ls-clock');
  var line = el('div', 'ls-line');
  line.setAttribute('aria-hidden', 'true');
  var start = Date.parse(stops[0]);
  var span = Date.parse(NONE) - start;
  var ticks = stops.map(function (iso) {
    var t = el('span', 'ls-tick' + (iso === NONE ? ' ls-none' : ''));
    t.style.left = (Date.parse(iso) - start) / span * 100 + '%';
    line.appendChild(t);
    return t;
  });
  var years = el('div', 'ls-years');
  years.append(el('span', '', '1972'), el('span', '', '2027'));

  function show(face) {
    clock.textContent = face;
    clock.classList.toggle('ls-extra', face === '07:59:60');
  }
  function play() {
    clearInterval(timer);
    var list = faces(stops[at] !== NONE);
    var i = 0;
    show(list[0]);
    timer = setInterval(function () {
      show(list[++i]);
      if (i === list.length - 1) clearInterval(timer);
    }, 1000);
  }
  function go(to) {
    clearInterval(timer);
    at = (to + stops.length) % stops.length;
    date.textContent = sayDate(stops[at]);
    ticks.forEach(function (t, i) { t.classList.toggle('ls-on', i === at); });
    show(stops[at] === NONE ? '08:00:00' : '07:59:60');
  }

  var controls = el('div', 'ls-row');
  controls.append(
    button('←', '上一个早晨', function () { go(at - 1); }),
    button('走一遍', '', play),
    button('→', '下一个早晨', function () { go(at + 1); })
  );

  var ask = el('div', 'ls-row');
  var label = el('label', '', '生日');
  var input = el('input');
  input.type = 'date';
  input.min = '1900-01-01';
  label.appendChild(input);
  ask.appendChild(label);
  var answer = el('p', 'ls-answer');
  answer.setAttribute('aria-live', 'polite');

  input.addEventListener('input', function () {
    var ok = input.value && input.validity.valid;
    var mine = ok ? lived(input.value) : { sure: [], sameDay: false };
    ticks.forEach(function (t, i) { t.classList.toggle('ls-mine', mine.sure.indexOf(stops[i]) >= 0); });
    if (!ok) { answer.textContent = ''; return; }
    var n = mine.sure.length;
    var text = n ? '你赶上过 ' + n + ' 秒。' : '一秒也没赶上。';
    if (mine.sameDay) text += '出生那天早上还有一秒，八点以前生的，就再加上它。';
    answer.textContent = text;
  });

  root.append(date, clock, line, years, controls, ask, answer);
  go(at);
})();
