// 回文小工具：字倒过来，标点和换行留在原位。
// 前半是纯函数（node 可 require 做测试），后半是页面部分。
(function (root) {
  'use strict';
  var CHAR = /[\p{L}\p{N}]/u;

  function chars(s) { return Array.from(s).filter(function (c) { return CHAR.test(c); }); }
  // 按句倒：句子的先后倒过来，每句自己也倒过来，标点留在原位。
  // 不能逐字填回原来的格子：长短句混排时，五字句会被填进七个字。
  function rev(t) { return Array.from(t).reverse().join(''); }
  function flip(s) {
    var parts = s.split(/([^\p{L}\p{N}]+)/u); // 偶数位是句子，奇数位是标点和换行
    // 开头、结尾是标点时 split 会多出空句子，空的留在原地不参与换位
    var runs = parts.filter(function (p, i) { return i % 2 === 0 && p; });
    return parts.map(function (p, i) { return i % 2 || !p ? p : rev(runs.pop()); }).join('');
  }
  function lines(s) {
    return s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }
  // whole：整段倒过来和原来一样；pairs：每两句互为倒影；none：都不是
  function kind(s) {
    var all = chars(s), l = lines(s);
    if (all.length < 2) return 'empty';
    if (all.join('') === all.slice().reverse().join('')) return 'whole';
    if (l.length >= 2 && l.length % 2 === 0) {
      for (var i = 0; i < l.length; i += 2) if (l[i + 1] !== flip(l[i])) return 'none';
      return 'pairs';
    }
    return 'none';
  }

  var api = { chars: chars, flip: flip, lines: lines, kind: kind };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  var box = root.document.getElementById('huiwen');
  if (!box) return;
  var input = box.querySelector('textarea'), out = box.querySelector('.hw-out'), note = box.querySelector('.hw-note');
  var SAY = {
    empty: '写两个字以上试试。',
    whole: '整段倒过来，一个字都没变。',
    pairs: '每两句互为倒影：后一句就是前一句倒着念。',
    none: '倒过来是另一段话。它还通顺吗？这个只有你能判断。'
  };
  function draw() { out.textContent = flip(input.value); note.textContent = SAY[kind(input.value)]; }
  input.addEventListener('input', draw);
  [].forEach.call(box.querySelectorAll('[data-text]'), function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-text').replace(/\|/g, '\n'); draw(); });
  });
  box.querySelector('[name=swap]').addEventListener('click', function () { input.value = flip(input.value); draw(); });
  box.hidden = false; draw();
})(typeof window !== 'undefined' ? window : this);
