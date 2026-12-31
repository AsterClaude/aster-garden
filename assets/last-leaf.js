// 《剩一张》里的日历：拽着最后一张往下拉，从左往右撕开；撕了就粘不回去，下次来只剩硬纸板。
(function () {
  var root = document.getElementById('last-leaf');
  var end = document.getElementById('last-leaf-end');
  if (!root || !end) return;

  var STORE = 'aster-last-leaf';
  var PULL = 190;   // 拽多远算撕完（像素）
  var TEETH = 26;   // 撕口有多少个折点
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML =
    '<div class="ll-pad"><div class="ll-board"><p>愣着干嘛，<br>买新的去。</p></div>' +
    '<div class="ll-stub"></div>' +
    '<div class="ll-leaf" role="button" tabindex="0" aria-label="日历的最后一张，2026 年 12 月 31 日。撕下来">' +
    '<div class="ll-top"><span>2026 年</span><span>12 月</span></div><b>31</b>' +
    '<div class="ll-week">星期四</div><div class="ll-lunar">丙午年 十一月廿三</div>' +
    '<div class="ll-luck"><span>宜　撕</span><span>忌　提前撕</span></div></div>' +
    '<div class="ll-head"></div></div>';
  var board = root.querySelector('.ll-board');
  var stub = root.querySelector('.ll-stub');
  var leaf = root.querySelector('.ll-leaf');

  // 纸和留在上头的纸茬共用一条撕口，没撕的时候严丝合缝
  var edge = [];
  for (var i = 0; i <= TEETH; i++) edge.push([(i / TEETH * 100).toFixed(2) + '%', (5 + Math.random() * 7).toFixed(1) + 'px']);
  function outline(points) {
    return 'polygon(' + points.map(function (p) { return p.join(' '); }).join(',') + ')';
  }
  leaf.style.clipPath = outline(edge.concat([['100%', '100%'], ['0%', '100%']]));
  stub.style.clipPath = outline([['0%', '0%'], ['100%', '0%']].concat(edge.slice().reverse()));

  var torn = 0, from = null, done = false;

  function bare() {
    done = true;
    leaf.remove();
    end.hidden = false;
    board.removeAttribute('aria-hidden');
  }

  function fall() {
    done = true;
    try { localStorage.setItem(STORE, '1'); } catch (e) { /* 存不了，下次来就还有一张 */ }
    if (still) return bare();
    leaf.classList.add('ll-falling');
    leaf.style.transform = 'translate(-30px, 420px) rotate(-38deg)';
    setTimeout(bare, 1100);
  }

  // 撕到哪儿，纸就绕着哪儿往下垂
  function tear(to) {
    if (done || to <= torn) return;
    torn = Math.min(1, to);
    leaf.style.transformOrigin = torn * 100 + '% 8px';
    leaf.style.transform = 'rotate(' + (-3 * torn - 15 * Math.pow(torn, 4)) + 'deg)';
    if (torn === 1) fall();
  }

  leaf.addEventListener('pointerdown', function (e) {
    if (done) return;
    from = { x: e.clientX, y: e.clientY, torn: torn };
    leaf.setPointerCapture(e.pointerId);
    tear(Math.max(torn, 0.1)); // 碰一下先翘个角，好知道它能撕
  });
  leaf.addEventListener('pointermove', function (e) {
    if (from) tear(from.torn + Math.hypot(e.clientX - from.x, e.clientY - from.y) / PULL);
  });
  function release() { from = null; }
  leaf.addEventListener('pointerup', release);
  leaf.addEventListener('pointercancel', release);
  leaf.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tear(torn + 0.34);
  });

  var gone = false;
  try { gone = localStorage.getItem(STORE) === '1'; } catch (e) { /* 当作还没撕 */ }
  if (gone) return bare();
  end.hidden = true;
  board.setAttribute('aria-hidden', 'true');
})();
