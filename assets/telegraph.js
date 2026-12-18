// 电报柜台：一句话查成四位电码，按字算钱。
// 前半是纯函数（node 可 require 做测试），后半是页面部分，页面结构见《按字算钱》文末。
// 码表 telegraph-codes.json 由 Unicode Unihan 的 kMainlandTelegraph 抽出，许可见 telegraph-codes-LICENSE.txt。
(function (root) {
  'use strict';
  var PRICE = 0.14; // 元/字，北京西单营业厅 2026 年的价（据中新网报道）
  var HAN = /\p{Script=Han}/u;

  // 逐字查码：汉字查表，查不到的标 null；标点、空格不发（电报不带标点，旧时要标点得另付一个字的钱）。
  function encode(text, codes) {
    return Array.from(text).filter(function (c) { return HAN.test(c) || /[\p{L}\p{N}]/u.test(c); })
      .map(function (c) { return { ch: c, code: HAN.test(c) ? (codes[c] || null) : null }; });
  }
  // 计费字数：查到码的汉字各算一字；查不到的也照算（柜台会让你换字），交给页面提示。
  function cost(cells) { return Math.round(cells.length * PRICE * 100) / 100; }

  var api = { encode: encode, cost: cost, PRICE: PRICE };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  var box = document.getElementById('telegraph');
  if (!box) return;
  var input = box.querySelector('textarea'), out = box.querySelector('.tg-codes'), sum = box.querySelector('.tg-sum');
  var longest = 0; // 这封电报写得最长时的字数，拿来算删字省了多少；清空就重新算
  fetch(box.dataset.table).then(function (r) { return r.json(); }).then(function (t) {
    box.hidden = false;
    function render() {
      var cells = encode(input.value, t.codes), missing = 0;
      out.textContent = '';
      cells.forEach(function (c) {
        var cell = document.createElement('span');
        cell.className = 'tg-cell' + (c.code ? '' : ' tg-miss');
        cell.innerHTML = '<b></b><i></i>';
        cell.firstChild.textContent = c.code || '----';
        cell.lastChild.textContent = c.ch;
        if (!c.code) missing++;
        out.appendChild(cell);
      });
      longest = cells.length ? Math.max(longest, cells.length) : 0;
      var saved = longest - cells.length;
      sum.textContent = cells.length ? cells.length + ' 字，' + cost(cells).toFixed(2) + ' 元' +
        (saved ? '，比最长的时候省了 ' + (saved * PRICE).toFixed(2) + ' 元' : '') +
        (missing ? '。有 ' + missing + ' 个字这份码本里没有，繁体换成简体、数字写成汉字再试' : '') + '。' : '';
    }
    input.addEventListener('input', render);
    render();
  });
})(this);
