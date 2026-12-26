// 《星期五开头的年》里的那本 1999 年挂历。
// 一月一日是星期五的平年都能用它；到了这样的年份，今天那一格会圈起来。
(function () {
  var DAY = 86400000;
  var PRINTED = 1999;
  var FIRST_SCHOOL_DAY = '3-1';
  var FORGOT = '3-17';
  var LAST_TICK = '11-10';

  var PENS = {
    blue: '蓝圆珠笔',
    pencil: '铅笔',
    red: '红笔',
    shaky: '蓝圆珠笔，手在抖'
  };
  var SEASONS = { '2-16': '春节', '4-5': '清明', '5-21': '小满', '6-22': '夏至', '12-22': '冬至' };
  var NOTES = [
    ['1-1', 'pencil', '又对上了。挂历就得挂。'],
    ['1-1', 'red', '新的他不认，说印错了。翻出这本，他看了半天，说这才对嘛。'],
    ['1-4', 'red', '他问我是谁家的。'],
    ['1-15', 'blue', '发工资'],
    ['2-1', 'blue', '买煤气'],
    ['2-14', 'pencil', '春节在这儿'],
    ['2-28', 'pencil', '送小满，火车晚上七点四十'],
    ['3-1', 'blue', '小满开学'],
    ['3-1', 'red', '他三点半就穿好鞋了。拦不住。我从后门先跑过去的。学校拆了，校门还在，我站在门口，他来了。'],
    ['3-2', 'red', '格子里没写。他也去了。戴着口罩，隔一条马路就认出来了。'],
    ['3-3', 'red', '问我书包呢。'],
    ['3-4', 'red', '背了。'],
    ['3-17', 'blue', '忘了接。六点。'],
    ['3-17', 'red', '早上让他看见了。两点就到了，站了两个半钟头。'],
    ['5-21', 'blue', '小满八岁。蛋糕，小的。'],
    ['5-21', 'pencil', '小满十九，电话没打通。'],
    ['5-21', 'pencil', '九点打回来了。'],
    ['5-21', 'red', '蛋糕，小的。插了八根。我三十。'],
    ['7-2', 'blue', '放暑假'],
    ['9-1', 'blue', '小满三年级'],
    ['11-11', 'shaky', '小满三十了。不用接。'],
    ['12-31', 'pencil', '收好。下回二〇二一。'],
    ['12-31', 'red', '下回二〇二七。这回只要等六年。']
  ];

  function utc(year, key) {
    var p = key.split('-');
    return Date.UTC(year, p[0] - 1, +p[1]);
  }
  function between(t, from, to) {
    return t >= utc(PRINTED, from) && t <= utc(PRINTED, to);
  }
  function fits(year) {
    var leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
    return !leap && new Date(Date.UTC(year, 0, 1)).getUTCDay() === 5;
  }
  function nextFit(year) {
    while (!fits(year)) year++;
    return year;
  }
  function isSchoolDay(t) {
    var weekday = new Date(t).getUTCDay();
    if (weekday === 0 || weekday === 6) return false;
    if (between(t, '5-3', '5-3') || between(t, '10-1', '10-7')) return false;
    return between(t, FIRST_SCHOOL_DAY, '7-2') || between(t, '9-1', '12-31');
  }
  // “四点半”是忘了一次之后才天天写的；红勾从开学打到不用接的前一天
  function marks(key) {
    var t = utc(PRINTED, key);
    var school = isSchoolDay(t);
    return {
      pickup: school && t > utc(PRINTED, FORGOT),
      tick: school && t <= utc(PRINTED, LAST_TICK)
    };
  }

  if (typeof module !== 'undefined') {
    module.exports = { fits: fits, nextFit: nextFit, marks: marks, notes: NOTES };
    return;
  }

  var root = document.getElementById('friday-years');
  if (!root) return;

  var style = document.createElement('style');
  style.textContent = [
    '#friday-years{margin:1.5em 0;padding:18px 16px 16px;background:#faf3e1;color:#3a342b;border:1px solid #e2d6b8;border-radius:4px;--blue:#2347a8;--pencil:#6b675f;--red:#b8322a}',
    '.fy-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}',
    '.fy-title{font-size:20px}.fy-title small{font-size:13px;color:#766b55;margin-right:.6em}',
    '.fy-head button{font:inherit;font-size:15px;min-width:44px;min-height:44px;color:inherit;background:none;border:1px solid #d3c5a2;border-radius:4px;cursor:pointer}',
    '.fy-head button:disabled{opacity:.3;cursor:default}',
    '#friday-years table{display:table;width:100%;margin:0;table-layout:fixed;border-collapse:collapse;font-size:14px;line-height:1.3}',
    '#friday-years th{padding:4px 0;border:0;background:none;font-weight:normal;text-align:center;color:#766b55}',
    '#friday-years td{height:62px;padding:3px 2px;border:1px solid #e2d6b8;background:none;text-align:center;vertical-align:top}',
    '.fy-day{display:inline-block;min-width:1.75em;line-height:1.75em;border-radius:50%}',
    '.fy-rest .fy-day{color:#a8463a}.fy-today .fy-day{box-shadow:0 0 0 1.5px #3a342b}',
    '.fy-season{display:block;font-size:11px;color:#766b55}.fy-moved{text-decoration:line-through;text-decoration-color:var(--pencil)}',
    '.fy-marks,.fy-notes{font-family:KaiTi,STKaiti,"Kaiti SC",serif}',
    '.fy-marks{display:block;font-size:12px;white-space:nowrap;color:var(--blue)}.fy-marks b{display:block;font-size:15px;line-height:1;color:var(--red);font-weight:normal}',
    '.fy-notes{min-height:4em;margin:14px 0 0;padding:0;list-style:none;font-size:17px;line-height:1.6}',
    '.fy-notes li{display:flex;gap:.8em;margin:0 0 4px}.fy-notes time{flex:0 0 3.2em;color:#766b55;font-size:14px;line-height:27px}',
    '.fy-blue,.fy-shaky{color:var(--blue)}.fy-pencil{color:var(--pencil)}.fy-red{color:var(--red)}',
    '.fy-shaky i{display:inline-block;font-style:normal}',
    '.fy-foot{margin:12px 0 0;font-size:14px;color:#766b55}'
  ].join('\n');
  document.head.appendChild(style);

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  var now = new Date();
  var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  var inUse = fits(now.getFullYear());
  var month = inUse ? now.getMonth() : 0;

  var head = el('div', 'fy-head');
  var prev = el('button', '', '←');
  var title = el('div', 'fy-title');
  var next = el('button', '', '→');
  prev.type = next.type = 'button';
  prev.setAttribute('aria-label', '上一月');
  next.setAttribute('aria-label', '下一月');
  title.setAttribute('aria-live', 'polite');
  head.append(prev, title, next);
  var table = el('table');
  var notes = el('ul', 'fy-notes');
  var foot = el('p', 'fy-foot');
  root.append(head, table, notes, foot);

  if (inUse) {
    foot.textContent = now.getFullYear() + ' 年正用着它。下回 ' + nextFit(now.getFullYear() + 1) + '。';
  } else {
    var year = nextFit(now.getFullYear());
    foot.textContent = '再过 ' + Math.round((Date.UTC(year, 0, 1) - today) / DAY) + ' 天，它又对上了。';
  }

  function noteText(pen, text) {
    var span = el('span', 'fy-' + pen);
    span.title = PENS[pen];
    if (pen !== 'shaky') { span.textContent = text; return span; }
    Array.from(text).forEach(function (ch, i) {
      var c = el('i', '', ch);
      c.style.transform = 'translateY(' + [1, -2, 2, 0, -1][i % 5] + 'px) rotate(' + [-7, 5, -3, 8, -5, 3][i % 6] + 'deg)';
      span.appendChild(c);
    });
    return span;
  }

  function cell(day) {
    var key = (month + 1) + '-' + day;
    var weekday = new Date(utc(PRINTED, key)).getUTCDay();
    var td = el('td', weekday === 0 || weekday === 6 ? 'fy-rest' : '');
    td.appendChild(el('span', 'fy-day', day));
    if (inUse && today === utc(now.getFullYear(), key)) {
      td.classList.add('fy-today');
      td.setAttribute('aria-current', 'date');
    }
    if (SEASONS[key]) td.appendChild(el('span', 'fy-season' + (SEASONS[key] === '春节' ? ' fy-moved' : ''), SEASONS[key]));
    var m = marks(key);
    if (m.pickup || m.tick) {
      var line = el('span', 'fy-marks', m.pickup ? '四点半' : '');
      if (m.tick) line.appendChild(el('b', '', '✓'));
      td.appendChild(line);
    }
    return td;
  }

  function draw() {
    title.replaceChildren(el('small', '', PRINTED + ' 年'), (month + 1) + ' 月');
    prev.disabled = month === 0;
    next.disabled = month === 11;

    var names = el('tr');
    Array.from('日一二三四五六').forEach(function (n) { names.appendChild(el('th', '', n)); });
    table.replaceChildren(names);
    var blanks = new Date(Date.UTC(PRINTED, month, 1)).getUTCDay();
    var days = new Date(Date.UTC(PRINTED, month + 1, 0)).getUTCDate();
    for (var i = 0; i < blanks + days; i++) {
      if (i % 7 === 0) table.appendChild(el('tr'));
      table.lastChild.appendChild(i < blanks ? el('td') : cell(i - blanks + 1));
    }
    while (table.lastChild.children.length < 7) table.lastChild.appendChild(el('td'));

    notes.replaceChildren();
    var last = '';
    NOTES.forEach(function (n) {
      if (n[0].split('-')[0] !== String(month + 1)) return;
      var li = el('li');
      li.append(el('time', '', n[0] === last ? '' : n[0].split('-')[1] + ' 日'), noteText(n[1], n[2]));
      last = n[0];
      notes.appendChild(li);
    });
  }
  prev.addEventListener('click', function () { month--; draw(); });
  next.addEventListener('click', function () { month++; draw(); });
  draw();
})();
