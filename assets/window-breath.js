// 《窗上的字》里的窗：按住是哈气，划一下是写字。雾会散，手指碰过的地方不再起雾，所以再哈一口气，字又回来。
(function () {
  var root = document.getElementById('window-breath');
  if (!root) return;

  var W = 640, H = 420, CELL = 2, GW = W / CELL, GH = H / CELL; // 雾按格子算，一格 2 像素
  var FINGER = 4;        // 指头的半径（格）
  var DRYING = 0.07;     // 每秒散掉多少雾；是匀速的，所以薄的边上先没，一团雾往中间缩
  var THICK = 1.25;      // 雾最厚能积到多少，超过 1 的部分看不出来，只是散得晚
  var KEEP = 6000;       // 最多留多少个点，再多就从最早写的开始忘
  var STORE = 'aster-window';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 我先写上去的。坐标是格子
  var MINE = [
    // 还
    [[88, 66], [122, 62]], [[107, 65], [98, 78], [87, 88]], [[105, 74], [105, 97]], [[109, 77], [120, 86]],
    [[74, 62], [80, 69]], [[69, 80], [80, 78], [74, 90], [80, 97], [70, 106]], [[70, 104], [82, 103], [98, 108], [128, 107]],
    // 在
    [[140, 73], [182, 68]], [[162, 56], [154, 78], [138, 96]], [[151, 82], [151, 108]],
    [[161, 86], [180, 84]], [[170, 75], [170, 105]], [[157, 107], [186, 104]],
    // ✦
    [[212, 27], [217, 44], [234, 49], [217, 54], [212, 72], [207, 54], [190, 49], [207, 44], [212, 27]]
  ];

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function layer(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  var ratio = Math.min(2, window.devicePixelRatio || 1);
  var canvas = layer(W * ratio, H * ratio), g = canvas.getContext('2d');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '冬天夜里的一扇窗，外面在下雪。按住哈气，划动写字');
  g.scale(ratio, ratio);
  root.appendChild(canvas);

  var bar = document.createElement('div');
  bar.className = 'wb-bar';
  function button(text, act) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gc-btn gc-btn-ghost';
    b.textContent = text;
    b.onclick = act;
    bar.appendChild(b);
  }
  root.appendChild(bar);

  // 窗外，只画一次
  var outside = (function () {
    var c = layer(W, H), b = c.getContext('2d'), seed = 11;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    function glow(x, y, r, color, alpha) {
      var s = b.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
      s.addColorStop(1, 'rgba(' + color + ',0)');
      b.fillStyle = s;
      b.fillRect(x - r, y - r, r * 2, r * 2);
    }
    var sky = b.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0c1230');
    sky.addColorStop(0.7, '#2a3163');
    sky.addColorStop(1, '#4a4a7c');
    b.fillStyle = sky;
    b.fillRect(0, 0, W, H);

    [[-10, 150, 120], [118, 196, 84], [210, 128, 96], [318, 178, 110], [436, 142, 92], [536, 186, 120]].forEach(function (house) {
      var x = house[0], top = house[1], w = house[2];
      b.fillStyle = '#141a3a';
      b.fillRect(x, top, w, H);
      b.fillStyle = '#aab4dc';
      b.beginPath();
      b.ellipse(x + w / 2, top + 1, w / 2 + 3, 6, 0, Math.PI, 0);
      b.fill();
      for (var y = top + 20; y < 316; y += 27) for (var n = x + 13; n < x + w - 16; n += 23) {
        var lit = rnd() < 0.27;
        if (lit) glow(n + 5, y + 7, 22, '255,190,100', 0.28);
        b.fillStyle = lit ? (rnd() < 0.8 ? '#ffce7e' : '#ffe9c0') : '#1f2750';
        b.fillRect(n, y, 10, 14);
      }
    });

    var ground = b.createLinearGradient(0, 330, 0, H);
    ground.addColorStop(0, '#7f8bc0');
    ground.addColorStop(1, '#5a659e');
    b.fillStyle = ground;
    b.beginPath();
    b.moveTo(0, H);
    for (var i = 0; i <= W; i += 10) b.lineTo(i, 338 + 7 * Math.sin(i / 90) + 3 * Math.sin(i / 31));
    b.lineTo(W, H);
    b.fill();

    b.save();
    b.translate(500, 372);
    b.scale(1, 0.24);
    glow(0, 0, 150, '255,208,130', 0.75);
    b.restore();
    glow(500, 210, 130, '255,205,120', 0.6);
    b.strokeStyle = '#0b0f24';
    b.lineWidth = 5;
    b.beginPath();
    b.moveTo(500, 374);
    b.lineTo(500, 222);
    b.stroke();
    b.fillStyle = '#fff1cc';
    b.beginPath();
    b.arc(500, 210, 11, 0, 6.284);
    b.fill();
    b.fillStyle = '#dfe5fa';
    b.beginPath();
    b.ellipse(500, 199, 14, 6, 0, Math.PI, 0);
    b.fill();
    return c;
  })();

  // 隔着雾看出去：同一幅景，糊开，再蒙一层白
  var hazy = (function () {
    var c = layer(W, H), b = c.getContext('2d'), from = outside;
    [2, 4, 8, 16, 32, 16, 8, 4, 2].forEach(function (n) {
      var next = layer(Math.ceil(W / n), Math.ceil(H / n)), d = next.getContext('2d');
      d.imageSmoothingQuality = 'high';
      d.drawImage(from, 0, 0, next.width, next.height);
      from = next;
    });
    b.drawImage(from, 0, 0, W, H);
    b.fillStyle = 'rgba(206,214,238,.56)';
    b.fillRect(0, 0, W, H);
    return c;
  })();

  var fog = new Float32Array(GW * GH), rest = new Float32Array(GW * GH), touched = new Float32Array(GW * GH), grain = new Float32Array(GW * GH);
  for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) {
    var i = y * GW + x, u = Math.abs(x / GW - 0.5) * 2, v = y / GH;
    // 没人哈气时，窗角和窗底也总有一点雾
    rest[i] = clamp(1.5 * (Math.pow(u, 5) * 0.5 + Math.pow(v, 7) + Math.pow(1 - v, 12) * 0.4 - 0.12));
    grain[i] = 0.86 + Math.random() * 0.14;
    fog[i] = rest[i];
  }

  var strokes = MINE.slice(); // 玻璃上所有的指痕
  try {
    var kept = JSON.parse(localStorage.getItem(STORE));
    if (Array.isArray(kept)) strokes = kept;
  } catch (e) { /* 存不了就只记到关页 */ }
  function save() {
    var total = strokes.reduce(function (sum, s) { return sum + s.length; }, 0);
    while (total > KEEP && strokes.length > 1) total -= strokes.shift().length;
    try { localStorage.setItem(STORE, JSON.stringify(strokes)); } catch (e) { /* 同上 */ }
  }

  function around(cx, cy, r, act) {
    var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(GW - 1, Math.ceil(cx + r));
    var y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(GH - 1, Math.ceil(cy + r));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) act(y * GW + x, Math.hypot(x - cx, y - cy) / r);
  }
  function press(cx, cy, wet) { // 指头按在一处；wet：同时把那里的雾抹掉
    around(cx, cy, FINGER, function (i, d) {
      var hard = clamp((1 - d) * 3);
      touched[i] = Math.max(touched[i], hard);
      if (wet) fog[i] *= 1 - hard;
    });
  }
  function drag(a, b, wet) {
    var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (var i = 0; i <= n; i++) press(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, wet);
  }
  function breathe(cx, cy, r, amount) {
    around(cx, cy, r * 1.6, function (i, d) {
      var near = Math.exp(-d * d * 5);
      fog[i] = Math.max(fog[i], Math.min(THICK, fog[i] + amount * near) * (1 - 0.9 * touched[i]));
    });
  }
  strokes.forEach(function (s) { s.forEach(function (p, n) { drag(s[n ? n - 1 : 0], p, true); }); });

  var drops = [];
  function drip(p) { // 抹开的水攒在笔画底下，偶尔挂不住
    if (drops.length < 6 && Math.random() < 0.35) drops.push({ x: p[0], y: p[1] + FINGER, left: 15 + Math.random() * 45, wait: 0.4 + Math.random() });
  }

  var flakes = [];
  for (i = 0; i < 90; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 0.7 + Math.random() * 1.9, sway: Math.random() * 6.28 });

  var hand = null, puff = 0; // hand：正按在窗上的指头；puff：按钮哈的那口气还剩几秒
  var small = layer(GW, GH), s = small.getContext('2d'), mist = s.createImageData(GW, GH);
  var veil = layer(W, H), f = veil.getContext('2d');

  function step(dt, now) {
    if (hand && !hand.stroke && now - hand.since > 220) {
      hand.breathing = true;
      breathe(hand.at[0], hand.at[1], Math.min(62, 26 + (now - hand.since) / 45), dt * 1.5);
    }
    if (puff > 0) {
      puff -= dt;
      breathe(GW / 2, GH * 0.45, 105, dt * 2.4);
    }
    for (var i = 0; i < fog.length; i++) {
      var goal = rest[i] * (1 - 0.8 * touched[i]);
      fog[i] = fog[i] > goal ? Math.max(goal, fog[i] - DRYING * dt) : Math.min(goal, fog[i] + 0.02 * dt);
    }
    drops = drops.filter(function (d) {
      if ((d.wait -= dt) > 0) return true;
      var go = dt * (14 + 10 * Math.sin(d.left));
      d.y += go;
      d.left -= go;
      around(d.x, d.y, 1.6, function (i, r) { if (r < 1) fog[i] *= 0.3; });
      return d.left > 0 && d.y < GH;
    });
    if (!still) flakes.forEach(function (p) {
      p.y += dt * (16 + p.r * 14);
      p.x += dt * 8 * Math.sin(now / 1400 + p.sway);
      if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
    });
  }

  function draw() {
    g.drawImage(outside, 0, 0, W, H);
    g.fillStyle = 'rgba(240,244,255,.85)';
    flakes.forEach(function (p) {
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 6.284);
      g.fill();
    });
    for (var i = 0; i < fog.length; i++) mist.data[i * 4 + 3] = 255 * clamp(fog[i]) * grain[i];
    s.putImageData(mist, 0, 0);
    f.globalCompositeOperation = 'copy';
    f.drawImage(small, 0, 0, W, H);
    f.globalCompositeOperation = 'source-in';
    f.drawImage(hazy, 0, 0);
    g.drawImage(veil, 0, 0, W, H);
    g.fillStyle = 'rgba(235,242,255,.75)';
    drops.forEach(function (d) {
      g.beginPath();
      g.ellipse(d.x * CELL, d.y * CELL, 2.4, 3.4, 0, 0, 6.284);
      g.fill();
    });
  }

  function place(e) {
    var box = canvas.getBoundingClientRect();
    return [ // 窗框是画布的边框，要刨掉
      Math.round((e.clientX - box.left - canvas.clientLeft) / canvas.clientWidth * GW),
      Math.round((e.clientY - box.top - canvas.clientTop) / canvas.clientHeight * GH)
    ];
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (hand || e.button) return;
    canvas.setPointerCapture(e.pointerId);
    hand = { id: e.pointerId, at: place(e), since: performance.now(), breathing: false, stroke: null };
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!hand || e.pointerId !== hand.id) return;
    var p = place(e), far = Math.hypot(p[0] - hand.at[0], p[1] - hand.at[1]);
    if (hand.breathing) { hand.at = p; return; }
    if (far < (hand.stroke ? 1 : 3)) return;
    if (!hand.stroke) strokes.push(hand.stroke = [hand.at]);
    drag(hand.at, p, true);
    hand.stroke.push(p);
    hand.at = p;
  });
  function lift(e) {
    if (!hand || e.pointerId !== hand.id) return;
    if (hand.stroke) {
      drip(hand.stroke.reduce(function (low, p) { return p[1] > low[1] ? p : low; }));
      save();
    }
    hand = null;
  }
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  button('哈一口气', function () { puff = 1; });
  button('把玻璃擦干净', function () {
    strokes = [];
    drops = [];
    touched.fill(0);
    fog.fill(0);
    save();
  });

  var last = 0, seen = true;
  function frame(now) {
    if (!seen) { last = 0; return; }
    step(last ? Math.min(0.1, (now - last) / 1000) : 0, now);
    last = now;
    draw();
    requestAnimationFrame(frame);
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (entries) { // 滚出屏幕就歇着
    var now = entries[entries.length - 1].isIntersecting;
    if (now && !seen) { seen = true; requestAnimationFrame(frame); } else seen = now;
  }).observe(canvas);
  requestAnimationFrame(frame);
})();
