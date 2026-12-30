// 《特别聪明》里的印花板：在干叶子上缝线，铺上树皮布，拿刷子刷。鼓起来的地方吃颜色，底下的花样就上来了。
(function () {
  var root = document.getElementById('leaf-board');
  if (!root) return;

  var W = 640, H = 480, STEP = 40, SCALE = 2;  // 针眼排在 STEP 的格子上，四周各空一格
  var CORD = 7;                                // 椰子纤维搓的线有多粗
  var BRUSH = 46;                              // 刷子的半径
  var INK = '#5b2a17';

  // 一针是 [x1, y1, x2, y2]，以针眼计。左右上下对称，所以一针会变成四针
  var MINE = [
    [1, 1, 8, 1], [1, 1, 1, 6],                                              // 边框
    [2, 2, 5, 2], [2, 2, 2, 5], [5, 2, 2, 5], [4, 2, 2, 4], [3, 2, 2, 3],    // 四个角
    [6, 2, 2, 6],                                                            // 围着星的大菱形
    [8, 2, 7, 5], [7, 5, 4, 6]                                               // 中间的四角星
  ];
  var stitches = MINE.slice(), covered = false, from = null, to = null, last = null;

  var seed = 7;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }

  function layer(w, h) {
    var c = document.createElement('canvas');
    c.width = w * SCALE;
    c.height = h * SCALE;
    c.pen = c.getContext('2d');
    c.pen.scale(SCALE, SCALE);
    c.pen.lineCap = 'round';
    return c;
  }
  function wipe(c) { c.pen.clearRect(0, 0, W, H); }

  var canvas = layer(W, H), g = canvas.pen;
  canvas.setAttribute('role', 'img');
  root.appendChild(canvas);
  var bar = document.createElement('div');
  bar.className = 'wb-bar';
  root.appendChild(bar);
  function button(act) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gc-btn gc-btn-ghost';
    b.onclick = act;
    bar.appendChild(b);
    return b;
  }

  // 干叶子：中间一根主脉，侧脉往两边斜出去，边上有点残
  var leaf = layer(W, H);
  (function (p) {
    var mid = H / 2, i, x, y, r;
    function vein(x, side, color, width) {
      p.strokeStyle = color;
      p.lineWidth = width;
      p.beginPath();
      p.moveTo(x, mid);
      p.quadraticCurveTo(x + 70, mid + side * 90, x + 190, mid + side * (mid + 10));
      p.stroke();
    }
    p.fillStyle = '#7d5f3a';
    p.fillRect(0, 0, W, H);
    for (i = 0; i < 46; i++) {                   // 干得不匀，一块深一块浅
      x = rnd() * W; y = rnd() * H; r = 40 + rnd() * 90;
      var c = rnd() < 0.5 ? '58,40,20' : '176,136,78', s = p.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, 'rgba(' + c + ',.3)');
      s.addColorStop(1, 'rgba(' + c + ',0)');
      p.fillStyle = s;
      p.fillRect(x - r, y - r, r * 2, r * 2);
    }
    [-1, 1].forEach(function (side) {
      for (x = -190; x < W; x += 4) vein(x + rnd() * 3, side, rnd() < 0.5 ? 'rgba(48,30,14,.16)' : 'rgba(214,176,112,.13)', 0.8);
      for (x = -190; x < W; x += 34) {
        vein(x + 1.5, side, 'rgba(40,24,10,.2)', 2);
        vein(x, side, 'rgba(206,166,102,.26)', 1.2);
      }
    });
    p.fillStyle = 'rgba(40,24,10,.45)';
    p.fillRect(0, mid + 2, W, 2);
    p.fillStyle = '#94703f';
    p.fillRect(0, mid - 2, W, 4);
    p.globalCompositeOperation = 'destination-out';
    for (i = 0; i < 150; i++) {
      var t = rnd() * 2 * (W + H), far = rnd() < 0.5;
      x = t < 2 * W ? t / 2 : (far ? W : 0);
      y = t < 2 * W ? (far ? H : 0) : (t - 2 * W) / 2;
      p.beginPath();
      p.ellipse(x, y, 6 + rnd() * 22, 0.5 + rnd() * 2.5, t < 2 * W ? 0 : 1.571, 0, 6.283);
      p.fill();
    }
    p.globalCompositeOperation = 'source-over';
  })(leaf.pen);

  // 树皮布：米白，纤维横七竖八
  var bark = layer(W, H);
  (function (p) {
    p.fillStyle = '#efe4cf';
    p.fillRect(0, 0, W, H);
    for (var i = 0; i < 1500; i++) {
      var x = rnd() * W, y = rnd() * H, a = rnd() * 0.7 - 0.35 + (rnd() < 0.25 ? 1.57 : 0), n = 10 + rnd() * 46;
      p.strokeStyle = rnd() < 0.5 ? 'rgba(150,118,76,.08)' : 'rgba(255,252,242,.24)';
      p.lineWidth = 0.5 + rnd();
      p.beginPath();
      p.moveTo(x, y);
      p.lineTo(x + Math.cos(a) * n, y + Math.sin(a) * n);
      p.stroke();
    }
  })(bark.pen);

  // 刷子：一团毛，中间密边上疏
  var brush = layer(BRUSH * 2, BRUSH * 2);
  (function (p) {
    p.fillStyle = INK;
    for (var i = 0; i < 900; i++) {
      var r = Math.sqrt(rnd()) * BRUSH, a = rnd() * 6.283;
      p.globalAlpha = 0.5 * (1 - r / BRUSH);
      p.beginPath();
      p.arc(BRUSH + r * Math.cos(a), BRUSH + r * Math.sin(a), 0.8 + rnd() * 2, 0, 6.283);
      p.fill();
    }
  })(brush.pen);

  var relief = layer(W, H), print = layer(W, H), dab = layer(BRUSH * 2, BRUSH * 2);

  function mirrored(s) {
    var c = W / STEP, r = H / STEP;
    var all = [s, [c - s[0], s[1], c - s[2], s[3]], [s[0], r - s[1], s[2], r - s[3]], [c - s[0], r - s[1], c - s[2], r - s[3]]];
    var seen = {};
    return all.filter(function (t) {             // 压在对称轴上的那几针会重合，只留一份
      var key = [t.slice(0, 2).join(), t.slice(2).join()].sort().join('|');
      return seen[key] ? false : (seen[key] = true);
    });
  }
  function line(p, s, dx, dy) {
    p.beginPath();
    p.moveTo(s[0] * STEP + dx, s[1] * STEP + dy);
    p.lineTo(s[2] * STEP + dx, s[3] * STEP + dy);
    p.stroke();
  }
  function cord(p, s) {
    p.strokeStyle = 'rgba(30,14,4,.45)';
    p.lineWidth = CORD + 1;
    line(p, s, 2, 3);
    p.strokeStyle = '#b98c50';
    p.lineWidth = CORD;
    line(p, s, 0, 0);
    var x = s[0] * STEP, y = s[1] * STEP, dx = s[2] * STEP - x, dy = s[3] * STEP - y, n = Math.hypot(dx, dy);
    dx /= n;
    dy /= n;
    for (var d = 2; d < n; d += 5) {             // 搓出来的斜纹
      var cx = x + dx * d, cy = y + dy * d;
      p.strokeStyle = d % 2 ? 'rgba(88,54,22,.75)' : 'rgba(240,206,146,.8)';
      p.lineWidth = 1.2;
      p.beginPath();
      p.moveTo(cx - dx * 2 - dy * 3, cy - dy * 2 + dx * 3);
      p.lineTo(cx + dx * 2 + dy * 3, cy + dy * 2 - dx * 3);
      p.stroke();
    }
  }

  function press() {                             // 把缝好的线变成“鼓起来的地方”
    wipe(relief);
    wipe(print);
    var p = relief.pen;
    p.strokeStyle = '#000';
    p.lineWidth = CORD + 2;
    stitches.forEach(function (s) { mirrored(s).forEach(function (t) { line(p, t, 0, 0); }); });
    p.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < 5000; i++) {             // 布不平，总有些小点没沾上
      p.globalAlpha = rnd() * 0.7;
      p.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.4, 0.6 + rnd());
    }
    p.globalAlpha = 1;
    p.globalCompositeOperation = 'source-over';
  }
  function touch(x, y) {
    var p = dab.pen, size = BRUSH * 2;
    p.clearRect(0, 0, size, size);
    p.drawImage(brush, 0, 0, size, size);
    p.globalCompositeOperation = 'destination-in';
    p.drawImage(relief, BRUSH - x, BRUSH - y, W, H);
    p.globalCompositeOperation = 'source-over';
    print.pen.globalAlpha = 0.5;
    print.pen.drawImage(dab, x - BRUSH, y - BRUSH, size, size);
    print.pen.globalAlpha = 0.012;               // 没鼓起来的地方也蹭上一点点
    print.pen.save();
    print.pen.translate(x, y);
    print.pen.rotate(rnd() * 6.283);             // 每下转个角度，免得刷毛印出规律来
    print.pen.drawImage(brush, -BRUSH, -BRUSH, size, size);
    print.pen.restore();
    print.pen.globalAlpha = 1;
  }
  function sweep(a, b) {
    var n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 9));
    for (var i = 1; i <= n; i++) touch(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n);
  }

  function draw() {
    if (covered) {
      g.drawImage(bark, 0, 0, W, H);
      g.globalAlpha = 0.07;                      // 布底下隐约鼓着
      g.drawImage(relief, 1, 1.5, W, H);
      g.globalAlpha = 1;
      g.drawImage(print, 0, 0, W, H);
      return;
    }
    g.clearRect(0, 0, W, H);
    g.drawImage(leaf, 0, 0, W, H);
    g.fillStyle = 'rgba(38,20,8,.55)';
    for (var x = STEP; x < W; x += STEP) for (var y = STEP; y < H; y += STEP) {
      g.beginPath();
      g.arc(x, y, 1.8, 0, 6.283);
      g.fill();
    }
    stitches.forEach(function (s) { mirrored(s).forEach(function (t) { cord(g, t); }); });
    if (from) {
      if (to && (to.x !== from.x || to.y !== from.y)) {
        g.globalAlpha = 0.65;
        mirrored([from.x, from.y, to.x, to.y]).forEach(function (t) { cord(g, t); });
        g.globalAlpha = 1;
      }
      g.strokeStyle = '#f6dfae';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(from.x * STEP, from.y * STEP, 8, 0, 6.283);
      g.stroke();
    }
  }

  function at(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  function pin(p) {
    return {
      x: Math.max(1, Math.min(W / STEP - 1, Math.round(p.x / STEP))),
      y: Math.max(1, Math.min(H / STEP - 1, Math.round(p.y / STEP)))
    };
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    if (covered) {
      last = at(e);
      touch(last.x, last.y);
    } else from = to = pin(at(e));
    draw();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (covered && last) {
      var p = at(e);
      sweep(last, p);
      last = p;
    } else if (from) to = pin(at(e));
    else return;
    draw();
  });
  function lift(keep) {
    if (keep && from && (to.x !== from.x || to.y !== from.y)) stitches.push([from.x, from.y, to.x, to.y]);
    from = to = last = null;
    refresh();
  }
  canvas.addEventListener('pointerup', function () { lift(true); });
  canvas.addEventListener('pointercancel', function () { lift(false); });

  var cover = button(function () {
    covered = !covered;
    if (covered) press();
    refresh();
  });
  var second = button(function () {
    if (covered) {
      for (var y = 20; y < H + BRUSH; y += 30) sweep({ x: 0, y: y }, { x: W, y: y });
    } else stitches.pop();
    refresh();
  });
  var third = button(function () {
    if (covered) press();
    else stitches = [];
    refresh();
  });
  function refresh() {
    cover.textContent = covered ? '揭开，接着缝' : '铺上树皮布';
    second.textContent = covered ? '一口气刷满' : '拆一针';
    third.textContent = covered ? '换一块布' : '全拆了';
    cover.disabled = second.disabled = third.disabled = false;
    if (!covered) cover.disabled = second.disabled = third.disabled = !stitches.length;
    canvas.setAttribute('aria-label', covered ? '一块树皮布，铺在缝好的花样上。来回刷，花样会显出来' : '一片厚厚的干叶子，上面有针眼。从一个针眼拖到另一个，就是一针');
    draw();
  }
  refresh();
})();
