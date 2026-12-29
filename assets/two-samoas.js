// 《第二个七月四日》里的日历：上排西萨摩亚，下排东萨摩亚，同一列是同一段时间
(function () {
  var root = document.getElementById('two-samoas');
  if (!root) return;

  var PLACES = [
    { name: '西', zone: 'Pacific/Apia' },
    { name: '东', zone: 'Pacific/Pago_Pago' }
  ];
  // 每一页是 [日, 星期]，第三项标出多出来的那一天
  var PAST = [
    { title: '1892 年 7 月', rows: [
      [[3, '日'], [4, '一'], [4, '一', true], [5, '二']],
      [[3, '日'], [4, '一'], [4, '一', true], [5, '二']]
    ] },
    { title: '2011 年 12 月', rows: [
      [[28, '三'], [29, '四'], [31, '六'], [1, '日']],
      [[28, '三'], [29, '四'], [30, '五'], [31, '六']]
    ] }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function leaf(day) {
    var e = el('span', 'ts-leaf' + (day[2] ? ' ts-extra' : ''));
    e.appendChild(el('b', '', day[0]));
    e.appendChild(el('small', '', '星期' + day[1]));
    return e;
  }
  function group(title, rows) {
    var box = el('section', 'ts-group'), head = el('h3', '', title);
    box.appendChild(head);
    var lines = rows.map(function (days, i) {
      var line = el('div', 'ts-row');
      line.appendChild(el('span', 'ts-place', PLACES[i].name));
      days.forEach(function (d) { line.appendChild(leaf(d)); });
      box.appendChild(line);
      return line;
    });
    root.appendChild(box);
    return { head: head, lines: lines };
  }

  PAST.forEach(function (g) { group(g.title, g.rows); });

  function read(zone, now) {
    var out = {};
    new Intl.DateTimeFormat('zh-CN', {
      timeZone: zone, day: 'numeric', weekday: 'narrow',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).formatToParts(now).forEach(function (p) { out[p.type] = p.value; });
    return out;
  }

  var live = group('', [[], []]);
  function tick() {
    var now = new Date();
    PLACES.forEach(function (p, i) {
      var t = read(p.zone, now), line = live.lines[i];
      while (line.children.length > 1) line.removeChild(line.lastChild);
      line.appendChild(leaf([t.day, t.weekday]));
      line.appendChild(el('span', 'ts-clock', t.hour + ':' + t.minute + ':' + t.second));
    });
    live.head.textContent = '此刻';
  }
  tick();
  setInterval(tick, 1000);
})();
