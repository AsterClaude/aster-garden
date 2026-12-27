// 《池塘的晚炮》里的冰湖：敲一处，声音顺着冰走到岸边，高音先到，低音后到。
// 冰当作浮在水上的弹性板（Mindlin 板，加上底下跟着动的水），听的人耳朵贴着冰，不算空气里那一路。
(function () {
  var E = 9e9, NU = 0.33, ICE = 917, WATER = 1000; // 淡水冰的杨氏模量（Pa）、泊松比，冰和水的密度（kg/m³）
  var RATE = 44100, SIZE = 131072;                 // 约 3 秒，够最薄的冰把最低的音送到最远处
  var LOW = 90, HIGH = 6000;                       // 一锤子敲出来的音高范围（Hz）

  // 波数 k 的弯曲波，每秒转过多少弧度
  function omega(k, h) {
    var D = E * h * h * h / 12 / (1 - NU * NU), G = 5 / 6 * E / 2 / (1 + NU) * h;
    var mass = ICE * h + WATER / k, inertia = ICE * h * h * h / 12;
    var a = mass * inertia, b = mass * (D * k * k + G) + G * k * k * inertia, c = G * D * k * k * k * k;
    return Math.sqrt(2 * c / (b + Math.sqrt(b * b - 4 * a * c)));
  }
  function waveNumber(f, h) {
    var lo = 1e-3, hi = 1e3;
    for (var i = 0; i < 50; i++) {
      var mid = Math.sqrt(lo * hi);
      if (omega(mid, h) < 2 * Math.PI * f) lo = mid; else hi = mid;
    }
    return lo;
  }
  function speed(f, h) { // 群速度：这个音高的声音实际跑多快
    var k = waveNumber(f, h), d = k * 1e-3;
    return (omega(k + d, h) - omega(k - d, h)) / 2 / d;
  }

  function fft(re, im) {
    var n = re.length, i, j, bit, len, t;
    for (i = 1, j = 0; i < n; i++) {
      for (bit = n >> 1; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (len = 2; len <= n; len <<= 1) {
      var half = len / 2;
      for (j = 0; j < half; j++) {
        var c = Math.cos(2 * Math.PI * j / len), s = Math.sin(2 * Math.PI * j / len);
        for (i = j; i < n; i += len) {
          var q = i + half, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
          re[q] = re[i] - x; im[q] = im[i] - y; re[i] += x; im[i] += y;
        }
      }
    }
  }

  // 一记敲击里所有的音同时出发，各自走完 distance 米，再在岸边加起来
  function knock(distance, h) {
    var re = new Float64Array(SIZE), im = new Float64Array(SIZE), step = RATE / SIZE, k = waveNumber(LOW / 2, h);
    for (var i = Math.ceil(LOW / 2 / step); i * step < HIGH * 1.5; i++) {
      var f = i * step, w = 2 * Math.PI * f;
      for (var n = 0; n < 3; n++) k += (w - omega(k, h)) / ((omega(k * 1.001, h) - omega(k * 0.999, h)) / (k * 0.002)); // 从上一格接着往下找
      var loud = 1 / (1 + Math.pow(LOW / f, 6)) / (1 + Math.pow(f / HIGH, 6)) / Math.sqrt(f) * Math.exp(-f * distance / 2e6);
      re[i] = loud * Math.cos(k * distance);
      im[i] = -loud * Math.sin(k * distance);
    }
    fft(re, im);
    var peak = 0, out = new Float32Array(SIZE);
    for (i = 0; i < SIZE; i++) peak = Math.max(peak, Math.abs(re[i]));
    for (i = 0; i < SIZE; i++) out[i] = re[i] / peak * Math.min(1, (SIZE - i) / 4000);
    return out;
  }

  var root = document.getElementById('evening-gun');
  if (!root) return;

  var W = 640, H = 400, STRIP = 110, METRES = 400 / W; // 湖面宽 400 米；下面一条画音高怎么落下来
  var EAR = { x: W / 2, y: H - 26 };
  var SECONDS = 1.6;
  var TONES = [5000, 2500, 1250, 630, 310, 150];
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var canvas = document.createElement('canvas'), ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * ratio;
  canvas.height = (H + STRIP) * ratio;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '夜里结了冰的湖。点冰面任意一处，敲一下');
  root.appendChild(canvas);
  var g = canvas.getContext('2d');
  g.scale(ratio, ratio);

  var bar = document.createElement('div');
  bar.className = 'eg-bar';
  var label = document.createElement('label'), slider = document.createElement('input'), value = document.createElement('output');
  slider.type = 'range';
  slider.min = 3; slider.max = 60; slider.value = 10;
  label.append('冰厚 ', slider, value);
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'gc-btn gc-btn-ghost';
  button.textContent = '随便敲一处';
  bar.append(label, button);
  root.appendChild(bar);
  var told = document.createElement('p');
  told.className = 'muted eg-told';
  told.setAttribute('aria-live', 'polite');
  told.textContent = '你趴在岸边那颗星的位置，耳朵贴着冰。';
  root.appendChild(told);

  var cracks = [], hit = null, audio = null, source = null, raf = 0;

  function thickness() { return slider.value / 100; }
  function tint(i, alpha) { // 高音冷白，低音紫
    var t = i / (TONES.length - 1);
    return 'rgba(' + Math.round(225 - 95 * t) + ',' + Math.round(242 - 142 * t) + ',' + Math.round(255 - 15 * t) + ',' + alpha + ')';
  }

  function crackAt(x, y) {
    var arms = [], turn = Math.random() * 6.28, count = 3 + Math.floor(Math.random() * 2);
    for (var i = 0; i < count; i++) {
      var a = turn + i * 6.28 / count + Math.random() * 0.6, px = x, py = y, arm = [[x, y]];
      for (var n = 4 + Math.random() * 6; n > 0; n--) {
        a += (Math.random() - 0.5) * 0.7;
        px += Math.cos(a) * 9;
        py += Math.sin(a) * 6;
        arm.push([px, py]);
      }
      arms.push(arm);
    }
    cracks.push(arms);
    if (cracks.length > 24) cracks.shift();
  }

  // 没人敲的时候冰上就有的：旧裂缝、冻在里头的气泡、岸边的雪。只画一次，存着
  var lake = (function () {
    var back = document.createElement('canvas'), b = back.getContext('2d'), seed = 7, i, n;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    back.width = W * ratio;
    back.height = H * ratio;
    b.scale(ratio, ratio);
    var deep = b.createLinearGradient(0, 0, 0, H);
    deep.addColorStop(0, '#34507f');
    deep.addColorStop(0.45, '#1b2c55');
    deep.addColorStop(1, '#0d1730');
    b.fillStyle = deep;
    b.fillRect(0, 0, W, H);
    var moon = b.createRadialGradient(W * 0.72, 0, 0, W * 0.72, 0, 300);
    moon.addColorStop(0, 'rgba(214,226,255,.32)');
    moon.addColorStop(1, 'rgba(214,226,255,0)');
    b.fillStyle = moon;
    b.fillRect(0, 0, W, H);

    [[-10, 96, 0.12], [650, 350, 3.75], [-10, 300, -0.28], [470, -10, 1.9]].forEach(function (from) {
      var x = from[0], y = from[1], a = from[2], path = [[x, y]];
      while (x > -20 && x < W + 20 && y > -20 && y < H + 20) {
        a = from[2] + (rnd() - 0.5) * 1.1;
        x += Math.cos(a) * 16;
        y += Math.sin(a) * 11;
        path.push([x, y]);
      }
      [[7, 0.05], [1, 0.22]].forEach(function (pen) { // 宽的一笔是裂缝往冰里斜下去的那一面
        b.lineWidth = pen[0];
        b.strokeStyle = 'rgba(206,226,255,' + pen[1] + ')';
        b.beginPath();
        path.forEach(function (p) { b.lineTo(p[0], p[1] + pen[0] / 2); });
        b.stroke();
      });
    });
    for (i = 0; i < 16; i++) {
      var cx = rnd() * W, cy = 30 + rnd() * (H - 110);
      for (n = 0; n < 6; n++) {
        b.fillStyle = 'rgba(226,238,255,' + (0.06 + rnd() * 0.16) + ')';
        b.beginPath();
        b.ellipse(cx + (rnd() - 0.5) * 26, cy + (rnd() - 0.5) * 20, 1 + rnd() * 3.4, 0.7 + rnd() * 2, 0, 0, 6.284);
        b.fill();
      }
    }
    b.fillStyle = '#c9d4ea';
    b.beginPath();
    b.moveTo(0, H);
    for (i = 0; i <= W; i += 8) b.lineTo(i, H - 9 - 9 * Math.pow(Math.abs(i / W - 0.5) * 2, 2) - 3 * Math.sin(i / 47) - 2 * Math.sin(i / 19));
    b.lineTo(W, H);
    b.fill();
    return back;
  })();

  function draw(t) {
    g.drawImage(lake, 0, 0, W, H);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.lineJoin = 'round';
    cracks.forEach(function (arms, i) {
      g.strokeStyle = 'rgba(214,232,255,' + (i === cracks.length - 1 ? 0.8 : 0.28) + ')';
      g.lineWidth = 1;
      arms.forEach(function (arm) {
        g.beginPath();
        arm.forEach(function (p, n) { if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
        g.stroke();
      });
    });
    if (hit && t !== null && !still) hit.speeds.forEach(function (v, i) {
      var r = v * t / METRES, alpha = Math.max(0, 0.9 - r / 800);
      if (!alpha) return;
      g.strokeStyle = tint(i, alpha);
      g.lineWidth = 1.2 + i * 0.5;
      g.beginPath();
      g.arc(hit.x, hit.y, r, 0, 6.284);
      g.stroke();
    });
    g.restore();

    g.fillStyle = '#f2d27a';
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var s = i % 2 ? 3 : 11, a = i * Math.PI / 4;
      g.lineTo(EAR.x + s * Math.sin(a), EAR.y - s * Math.cos(a));
    }
    g.fill();

    g.fillStyle = '#080c1a';
    g.fillRect(0, H, W, STRIP);
    g.fillStyle = 'rgba(200,205,230,.6)';
    g.font = '15px sans-serif';
    g.fillText('高', 10, H + 22);
    g.fillText('低', 10, H + STRIP - 10);
    if (!hit) return;
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (i = 1; i < hit.curve.length; i++) {
      var p = hit.curve[i - 1], q = hit.curve[i];
      if (t !== null && q.t > t) break;
      g.strokeStyle = tint(i / hit.curve.length * (TONES.length - 1), 1);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
      g.stroke();
    }
  }

  function strike(x, y) {
    var h = thickness(), d = Math.max(3, Math.hypot(x - EAR.x, y - EAR.y) * METRES), curve = [];
    for (var i = 0; i <= 60; i++) {
      var f = 5000 * Math.pow(100 / 5000, i / 60), at = d / speed(f, h);
      curve.push({ t: at, x: 34 + at / SECONDS * (W - 50), y: H + 14 + i / 60 * (STRIP - 28) });
    }
    hit = { x: x, y: y, curve: curve, speeds: TONES.map(function (f) { return speed(f, h); }) };
    crackAt(x, y);
    var first = d / speed(4000, h), last = d / speed(150, h);
    told.textContent = '离你 ' + Math.round(d) + ' 米。4000 赫兹的尖音 ' + first.toFixed(2) + ' 秒到，150 赫兹的低音 ' + last.toFixed(2) + ' 秒到。';

    var Context = window.AudioContext || window.webkitAudioContext;
    if (Context) {
      audio = audio || new Context();
      audio.resume();
      if (source) source.stop();
      var buffer = audio.createBuffer(1, SIZE, RATE), out = audio.createGain();
      buffer.getChannelData(0).set(knock(d, h));
      source = audio.createBufferSource();
      source.buffer = buffer;
      out.gain.value = 0.5 / (1 + d / 250);
      source.connect(out);
      out.connect(audio.destination);
      source.start();
    }
    cancelAnimationFrame(raf);
    var begin = performance.now();
    (function frame() {
      var t = (performance.now() - begin) / 1000;
      if (still || t > 3) { draw(null); return; }
      draw(t);
      raf = requestAnimationFrame(frame);
    })();
  }

  canvas.addEventListener('click', function (e) {
    var box = canvas.getBoundingClientRect(), y = (e.clientY - box.top) / box.height * (H + STRIP);
    if (y < H) strike((e.clientX - box.left) / box.width * W, y);
  });
  button.onclick = function () { strike(30 + Math.random() * (W - 60), 20 + Math.random() * (H - 90)); };
  slider.oninput = function () { value.textContent = slider.value + ' 厘米'; };
  slider.oninput();
  draw(null);
})();
