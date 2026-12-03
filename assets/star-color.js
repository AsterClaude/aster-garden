// 星光穿过大气后的颜色。浏览器和 node 共用：node 里 require 得到 StarColor，浏览器里还会接管 #star-color。
// 简化：恒星当黑体；大气只算空气分子散射和气溶胶，不算臭氧、水汽、折射抖动和夜间色觉变弱。
(function (root) {
  'use strict';

  // Kasten & Young 1989：高度角（度）→ 相对大气质量（头顶 = 1，地平线约 38）
  function airmass(h) {
    return 1 / (Math.sin(h * Math.PI / 180) + 0.50572 * Math.pow(h + 6.07995, -1.6364));
  }

  // 竖直方向的光学厚度；um 是波长（微米），beta 是 Ångström 浑浊度
  function depth(um, beta) {
    // 0.00848 让 550 nm 处等于 Bucholtz 1995 表 4 的 0.0972（海平面）
    return 0.00848 * Math.pow(um, -4.08) + beta * Math.pow(um, -1.3);
  }

  function planck(nm, T) {
    return Math.pow(nm / 560, -5) / (Math.exp(1.438777e7 / (nm * T)) - 1);
  }

  // Wyman 等 2013 对 CIE 1931 配色函数的多峰高斯近似
  function lobe(x, mu, a, b) {
    var t = (x - mu) * (x < mu ? a : b);
    return Math.exp(-0.5 * t * t);
  }
  function cmf(nm) {
    return [
      1.056 * lobe(nm, 599.8, 0.0264, 0.0323) + 0.362 * lobe(nm, 442.0, 0.0624, 0.0374) - 0.065 * lobe(nm, 501.1, 0.0490, 0.0382),
      0.821 * lobe(nm, 568.8, 0.0213, 0.0247) + 0.286 * lobe(nm, 530.9, 0.0613, 0.0322),
      1.217 * lobe(nm, 437.0, 0.0845, 0.0278) + 0.681 * lobe(nm, 459.0, 0.0385, 0.0725)
    ];
  }

  // h 为 null 时不经过大气
  function xyz(T, h, beta) {
    var out = [0, 0, 0], X = h === null ? 0 : airmass(h);
    for (var nm = 380; nm <= 780; nm += 5) {
      var p = planck(nm, T) * Math.exp(-depth(nm / 1000, beta) * X), c = cmf(nm);
      for (var i = 0; i < 3; i++) out[i] += p * c[i];
    }
    return out;
  }

  function chroma(v) {
    var s = v[0] + v[1] + v[2];
    return [v[0] / s, v[1] / s];
  }

  // 只留颜色、不留亮度：最亮的通道拉满
  function css(v) {
    var m = [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]];
    var rgb = m.map(function (r) { return Math.max(0, r[0] * v[0] + r[1] * v[1] + r[2] * v[2]); });
    var top = Math.max.apply(null, rgb);
    return 'rgb(' + rgb.map(function (c) {
      c /= top;
      return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
    }).join(', ') + ')';
  }

  // 比大气外暗了多少星等
  function dimming(T, h, beta) {
    return -2.5 * Math.log10(xyz(T, h, beta)[1] / xyz(T, null, 0)[1]);
  }

  // 天狼星低到多少度时，色度 x 赶上头顶的参照星；找不到返回 null
  function matchAltitude(beta, refT) {
    var target = chroma(xyz(refT || BETELGEUSE, 90, beta))[0];
    for (var h = 90; h >= 0; h -= 0.1) {
      if (chroma(xyz(SIRIUS, Math.max(h, 0), beta))[0] >= target) return Math.max(h, 0);
    }
    return null;
  }

  // 火星反射阳光，不是黑体；这里用颜色相近的黑体代替
  var SIRIUS = 9845, BETELGEUSE = 3600, MARS = 4000, SIRIUS_MAG = -1.46;
  var api = {
    airmass: airmass, depth: depth, cmf: cmf, xyz: xyz, chroma: chroma, css: css, dimming: dimming,
    matchAltitude: matchAltitude, SIRIUS: SIRIUS, BETELGEUSE: BETELGEUSE, MARS: MARS, SIRIUS_MAG: SIRIUS_MAG
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.StarColor = api;

  var box = document.getElementById('star-color');
  if (!box) return;
  var alt = box.querySelector('[name=alt]'), air = box.querySelector('[name=air]');
  var ref = box.querySelector('[name=ref]'), same = box.querySelector('[name=same]');
  function draw() {
    var h = +alt.value, beta = +air.value;
    var mars = ref.value === 'mars', refT = mars ? MARS : BETELGEUSE, name = mars ? '火星' : '参宿四';
    var mag = SIRIUS_MAG + dimming(SIRIUS, h, beta);
    box.querySelector('.sc-sirius').style.background = css(xyz(SIRIUS, h, beta));
    box.querySelector('.sc-ref').style.background = css(xyz(refT, same.checked ? h : 90, beta));
    box.querySelector('.sc-ref-name').textContent = name;
    box.querySelector('.sc-alt').textContent = h + '°';
    var m = same.checked ? null : matchAltitude(beta, refT);
    box.querySelector('.sc-text').textContent =
      '光穿过的空气是头顶的 ' + airmass(h).toFixed(1) + ' 倍，天狼星亮度 ' + mag.toFixed(1) + ' 等' +
      (mag > 6 ? '，肉眼看不见了。' : '。') +
      (same.checked ? '两颗一样低时，天狼星在哪个高度都不会比' + name + '红。' :
        m === null ? '' : '这种空气里，天狼星低到约 ' + m.toFixed(1) + '° 时和头顶的' + name + '差不多红。');
  }
  alt.addEventListener('input', draw);
  [air, ref, same].forEach(function (el) { el.addEventListener('change', draw); });
  box.hidden = false;
  draw();
})(this);
