// 《朝北的窗》：烟花在看的人背后放，画面里只有对面楼的玻璃。
// 先在一张看不见的画布上放一朵完整的，再按每块玻璃各自的歪斜，从里头裁一小块贴上去。
(function () {
  var root = document.getElementById('facing-north');
  if (!root) return;

  var W = 480, H = 600;                 // 画面用的坐标，实际大小跟着页面缩放
  var COLS = 7, ROWS = 8;
  var LEFT = 27, TOP = 62, STEP_X = 61, STEP_Y = 63, WIN_W = 46, WIN_H = 40;
  var TRAIL = 9;                        // 火星拖几截尾巴
  var KID = 3 * COLS + 4;               // 会挥手的小孩住哪扇窗
  var COLORS = ['255,120,104', '255,204,112', '126,214,255', '198,156,255', '140,240,176', '255,158,206'];
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'button');
  canvas.setAttribute('aria-label', '夜里对面的一栋楼。按一下，背后放一朵烟花，映在它的玻璃上');
  canvas.style.cssText = 'display:block;width:100%;max-width:480px;margin:28px auto;border-radius:6px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
  root.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var wall = document.createElement('canvas'), wtx = wall.getContext('2d');
  var sky = document.createElement('canvas'), stx = sky.getContext('2d');
  var scale = 1;

  // 楼是固定的：同一扇窗每次来都亮着同一盏灯
  var seed = 1231;
  function fixed() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  var wins = [];
  for (var i = 0; i < COLS * ROWS; i++) {
    var home = fixed() < 0.42 || i === KID;
    wins.push({
      x: LEFT + (i % COLS) * STEP_X,
      y: TOP + Math.floor(i / COLS) * STEP_Y,
      lit: home,
      warm: fixed(),
      curtain: fixed(),
      person: i === KID || (home && fixed() < 0.8),
      side: 0.3 + fixed() * 0.4,
      patience: 1 + Math.floor(fixed() * 5),   // 响过几朵才肯过来看
      size: 4.9 + fixed() * 1.6,
      up: 0,
      tilt: [0, 1].map(function () { return { x: (fixed() - 0.5) * 30, y: (fixed() - 0.5) * 26 }; })
    });
  }

  function paintWall() {
    var g = wtx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#090b18'); g.addColorStop(1, '#151830');
    wtx.fillStyle = g; wtx.fillRect(0, 0, W, H);
    wtx.fillStyle = '#1c2036'; wtx.fillRect(12, 34, W - 24, H - 34);
    wtx.fillStyle = '#272c47'; wtx.fillRect(7, 29, W - 14, 7);
    wtx.fillStyle = '#1c2036'; wtx.fillRect(330, 12, 46, 18);
    wtx.fillStyle = 'rgba(0,0,0,.16)';
    for (var r = 0; r < ROWS; r++) wtx.fillRect(12, TOP + r * STEP_Y + 51, W - 24, 1.5);
    wins.forEach(function (w) {
      wtx.fillStyle = '#0c0e1b'; wtx.fillRect(w.x - 2, w.y - 2, WIN_W + 4, WIN_H + 4);
      if (w.lit) {
        var light = wtx.createLinearGradient(0, w.y, 0, w.y + WIN_H);
        light.addColorStop(0, 'hsl(' + (34 + w.warm * 12) + ',62%,' + (48 + w.warm * 10) + '%)');
        light.addColorStop(1, 'hsl(' + (26 + w.warm * 12) + ',48%,30%)');
        wtx.fillStyle = light;
      } else wtx.fillStyle = '#0e1122';
      wtx.fillRect(w.x, w.y, WIN_W, WIN_H);
      if (w.lit && w.curtain > 0.45) {
        wtx.fillStyle = 'rgba(70,32,30,.5)';
        wtx.fillRect(w.x, w.y, 6, WIN_H); wtx.fillRect(w.x + WIN_W - 6, w.y, 6, WIN_H);
      }
      wtx.fillStyle = '#30354f'; wtx.fillRect(w.x - 4, w.y + WIN_H + 2, WIN_W + 8, 3);
    });
  }

  var shells = [], glow = { c: COLORS[1], a: 0 }, heard = 0, quiet = 0, next = 1.2;

  function burst(x, y) {
    var c = COLORS[Math.floor(Math.random() * COLORS.length)];
    var kind = Math.random(), willow = kind < 0.25, ring = kind > 0.8;
    if (willow) c = COLORS[1];
    var sparks = [], n = willow ? 64 : ring ? 46 : 84, turn = Math.random() * 6.28;
    for (var i = 0; i < n; i++) {
      var a = turn + i / n * Math.PI * 2;
      var v = (willow ? 200 : 270) * (ring ? 1 : Math.sqrt(0.08 + 0.92 * Math.random()));
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, past: [] });
    }
    shells.push({ x: x, y: y, c: c, t: 0, life: willow ? 3.4 : 2.3, fall: willow ? 62 : 38, sparks: sparks });
    glow = { c: c, a: 1 };
    heard++; quiet = 0;
  }

  function step(dt) {
    shells.forEach(function (s) {
      s.t += dt;
      var drag = Math.exp(-1.9 * dt);
      s.sparks.forEach(function (p) {
        p.past.push([p.x, p.y]); if (p.past.length > TRAIL) p.past.shift();
        p.vx *= drag; p.vy = p.vy * drag + s.fall * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      });
    });
    shells = shells.filter(function (s) { return s.t < s.life; });
    glow.a *= Math.exp(-1.7 * dt);
    quiet += dt;
    wins.forEach(function (w) {
      if (!w.person) return;
      var here = heard >= w.patience && quiet < 9;
      w.up += ((here ? 1 : 0) - w.up) * Math.min(1, dt * (here ? 2.6 : 0.9));
    });
  }

  function drawSky() {
    stx.clearRect(0, 0, W, H);
    stx.globalCompositeOperation = 'lighter';
    stx.lineCap = 'round';
    shells.forEach(function (s) {
      var left = 1 - s.t / s.life, a = Math.min(1, left * 1.7);
      if (s.t < 0.22) {
        var r = 60, k = 1 - s.t / 0.22, g = stx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
        g.addColorStop(0, 'rgba(255,250,235,' + 0.6 * k + ')'); g.addColorStop(1, 'rgba(' + s.c + ',0)');
        stx.fillStyle = g; stx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
      }
      [[4.5, 0.2, s.c], [1.5, 0.95, s.t < 0.14 ? '255,244,222' : s.c]].forEach(function (pen) {
        stx.lineWidth = pen[0];
        stx.strokeStyle = 'rgba(' + pen[2] + ',' + pen[1] * a + ')';
        stx.beginPath();
        s.sparks.forEach(function (p) {
          var tail = p.past[0] || [p.x, p.y];
          stx.moveTo(tail[0], tail[1]); stx.lineTo(p.x + 0.01, p.y);
        });
        stx.stroke();
      });
    });
  }

  function drawPerson(w, i, now) {
    if (w.up < 0.02) return;
    var kid = i === KID, size = kid ? 4.6 : w.size;
    var x = w.x + WIN_W * (kid ? 0.3 : w.side);
    var y = w.y + WIN_H - (kid ? 17 : w.size * 3.9) * w.up + (kid && !still ? Math.abs(Math.sin(now * 5)) * -2.5 : 0);
    ctx.fillStyle = ctx.strokeStyle = '#1a1220';
    ctx.beginPath(); ctx.arc(x, y, size, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + size * 3.1, size * 1.75, size * 2.2, 0, 0, 6.3); ctx.fill();
    if (kid) {
      var wave = still ? 0.3 : Math.sin(now * 8) * 0.45;
      ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 5, y + 9);
      ctx.lineTo(x + 11 + wave * 5, y - 5); ctx.stroke();
    }
  }

  function draw(now) {
    drawSky();
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(wall, 0, 0, W, H);
    wins.forEach(function (w, i) {
      ctx.save();
      ctx.beginPath(); ctx.rect(w.x, w.y, WIN_W, WIN_H); ctx.clip();
      drawPerson(w, i, now);
      ctx.restore();
    });
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(' + glow.c + ',' + 0.085 * glow.a + ')';
    ctx.fillRect(12, 29, W - 24, H - 29);
    wins.forEach(function (w) {
      w.tilt.forEach(function (t, k) {
        var x = w.x + k * WIN_W / 2, pw = WIN_W / 2;
        ctx.globalAlpha = w.lit ? 0.42 : 1;
        ctx.save();
        ctx.beginPath(); ctx.rect(x, w.y, pw, WIN_H); ctx.clip();
        ctx.drawImage(sky, -t.x, -t.y, W, H);
        ctx.restore();
      });
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0c0e1b';
    wins.forEach(function (w) { ctx.fillRect(w.x + WIN_W / 2 - 1, w.y, 2, WIN_H); });
  }

  // 平时隔几秒一朵；新年头十分钟，放得停不下来
  function gap() {
    var d = new Date();
    var midnight = d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() < 10;
    return midnight ? 0.35 + Math.random() * 0.5 : 3.5 + Math.random() * 4;
  }

  var visible = false, last = 0, frame = 0;
  function tick(ms) {
    frame = 0;
    if (!visible) return;
    var dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
    step(dt);
    next -= dt;
    if (next <= 0) { burst(70 + Math.random() * 340, 110 + Math.random() * 270); next = gap(); }
    draw(ms / 1000);
    frame = requestAnimationFrame(tick);
  }

  function launch(x, y) {
    if (shells.length > 7) shells.shift();
    if (still) { // 不要动画的人，一次给一朵已经开好的
      shells = []; burst(x, y);
      for (var i = 0; i < 24; i++) step(0.03);
      draw(0);
    } else { burst(x, y); next = Math.max(next, 2.5); }
  }

  canvas.addEventListener('click', function (e) {
    var b = canvas.getBoundingClientRect();
    launch((e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H);
  });
  canvas.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    launch(90 + Math.random() * 300, 130 + Math.random() * 240);
  });

  function fit() {
    var width = Math.min(480, root.clientWidth || 480);
    scale = width / W * Math.min(2, window.devicePixelRatio || 1);
    [canvas, wall, sky].forEach(function (c) { c.width = Math.round(W * scale); c.height = Math.round(H * scale); });
    [ctx, wtx, stx].forEach(function (c) { c.setTransform(scale, 0, 0, scale, 0, 0); });
    paintWall(); draw(0);
  }
  window.addEventListener('resize', fit);
  fit();

  if (still) return;
  function wake(on) {
    visible = on;
    if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  if (!('IntersectionObserver' in window)) return wake(true);
  new IntersectionObserver(function (seen) { wake(seen[seen.length - 1].isIntersecting); }).observe(canvas);
})();
