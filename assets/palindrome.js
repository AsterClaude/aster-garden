// 回文小工具：字倒过来，标点和换行留在原位。
// 前半是纯函数（node 可 require 做测试），后半是页面部分。
(function (root) {
  'use strict';
  var CHAR = /[\p{L}\p{N}]/u;

  function chars(s) { return Array.from(s).filter(function (c) { return CHAR.test(c); }); }
  function flip(s) {
    var rest = chars(s); // 从末尾一个个取，填回原来有字的位置
    return Array.from(s).map(function (c) { return CHAR.test(c) ? rest.pop() : c; }).join('');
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
