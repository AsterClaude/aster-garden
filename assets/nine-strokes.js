// 写字的消寒图：九个空心字，一天描一笔。“垂”连着写只有八笔，三九的最后一天没有笔可描；
// 照宫里的写法把中间那一横断成两截，就是九笔。
// 笔画轮廓取自 hanzi-writer-data（许可见 nine-strokes-LICENSE.txt），“垂（断）”是我改出来的。
(function () {
  var root = document.getElementById('nine-strokes');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  var TEXT = '亭前垂柳珍重待春風';
  var CELL = 200;
  var CHUI = TEXT.indexOf('垂');
  var src = document.currentScript.src;

  function svgEl(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }
  function htmlEl(name, cls, parent) {
    var n = document.createElement(name);
    n.className = cls;
    parent.appendChild(n);
    return n;
  }

  fetch(src.replace(/\.js(\?.*)?$/, '.json')).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(build).catch(function () {
    root.textContent = '笔画没取到，刷新再试一次。';
  });

  function build(glyphs) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 600');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', TEXT + '，九个空心字');
    root.appendChild(svg);

    // 竖排，从右往左，三个字一列
    var days = []; // days[i] 是第 i+1 天的那一笔，没有就是 null
    var cells = TEXT.split('').map(function (ch, i) {
      var x = (2 - Math.floor(i / 3)) * CELL, y = (i % 3) * CELL;
      var g = svgEl('g', { transform: 'translate(' + x + ' ' + y + ')' }, svg);
      var cell = {};
      cell.frame = svgEl('rect', { x: 4, y: 4, width: CELL - 8, height: CELL - 8, rx: 6, 'class': 'ns-frame' }, g);
      // 字形数据是 1024 见方、y 轴朝上、基线在 900
      cell.ink = svgEl('g', { transform: 'translate(16 14) scale(.164 -.164) translate(0 -900)' }, g);
      write(cell, i, glyphs[ch]);
      return cell;
    });

    function write(cell, i, strokes) {
      cell.ink.textContent = '';
      for (var s = 0; s < 9; s++) {
        days[i * 9 + s] = strokes[s] ? svgEl('path', { d: strokes[s], 'class': 'ns-stroke' }, cell.ink) : null;
      }
    }

    var bar = htmlEl('div', 'ns-bar', root);
    var range = htmlEl('input', 'ns-range', bar);
    range.type = 'range';
    range.min = 0;
    range.max = 81;
    range.value = Math.max(0, Math.min(81, NineDays.current));
    range.setAttribute('aria-label', '数到第几天');
    var play = htmlEl('button', 'ns-play', bar);
    play.type = 'button';
    var cut = htmlEl('button', 'ns-play', bar);
    cut.type = 'button';
    cut.textContent = '断开“垂”的长横';
    cut.setAttribute('aria-pressed', 'false');
    var note = htmlEl('p', 'ns-note', root);
    note.setAttribute('aria-live', 'polite');
    var timer = 0;

    function stop() {
      clearTimeout(timer);
      timer = 0;
      render();
    }
    function step() {
      range.value = +range.value + 1;
      if (+range.value >= 81) return stop();
      // 空着的那一天多停一会儿
      timer = setTimeout(step, days[range.value - 1] ? 110 : 2200);
      render();
    }
    range.addEventListener('input', stop);
    play.addEventListener('click', function () {
      if (timer) return stop();
      range.value = 0;
      step();
    });

    cut.addEventListener('click', function () {
      var on = cut.getAttribute('aria-pressed') !== 'true';
      cut.setAttribute('aria-pressed', String(on));
      write(cells[CHUI], CHUI, glyphs[on ? '垂（断）' : '垂']);
      range.value = CHUI * 9 + 9; // 直接翻到差一笔的那天，看它补没补上
      stop();
    });

    function render() {
      var day = +range.value;
      var cell = Math.floor((day - 1) / 9);
      days.forEach(function (p, i) {
        if (!p) return;
        p.classList.toggle('is-inked', i < day);
        p.classList.toggle('is-last', i === day - 1);
      });
      cells.forEach(function (c, i) {
        c.frame.classList.toggle('is-here', i === cell);
        c.frame.classList.toggle('is-empty', i === cell && !days[day - 1]);
      });
      play.textContent = timer ? '停' : '从头数一遍';
      var text = '还没开始。';
      if (day) {
        text = NineDays.dateText(day) + '，' + NineDays.dayName(day) + '，“' + TEXT[cell] + '”';
        text += days[day - 1] ? '第 ' + ((day - 1) % 9 + 1) + ' 笔。' : '已经写完了。今天没有笔可以描。';
      }
      range.setAttribute('aria-valuetext', text);
      // 连着数的时候不让读屏一天一报，停下来再报
      note.setAttribute('aria-live', timer ? 'off' : 'polite');
      note.textContent = text;
    }
    render();
  }
})();
