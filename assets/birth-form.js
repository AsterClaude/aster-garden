// 《一月一号生的人》：一张只认得数字的登记表。什么也不保存。
(function () {
  var form = document.getElementById('birth-form');
  if (!form) return;
  var said = document.getElementById('birth-said');
  var card = document.getElementById('birth-card');

  // 说得出几月几号的，格子才认得：5月20日、五月二十、5/20、1998-05-20、腊月初八
  var DATE = /([0-9０-９]{1,2}|[一二三四五六七八九十正冬腊]{1,2})\s*月\s*(初|廿)?[0-9０-９一二三四五六七八九十廿]+|[0-9]{1,2}\s*[\/.\-]\s*[0-9]{1,2}/;

  function row(name, value, strong) {
    var line = document.createElement('div');
    line.className = 'bf-line';
    var key = document.createElement('span');
    key.textContent = name;
    var val = document.createElement(strong ? 'strong' : 'span');
    val.textContent = value;
    line.append(key, val);
    return line;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var words = said.value.trim();
    var known = DATE.test(words);
    card.replaceChildren(
      row('本人说', words || '（没有说话）'),
      row('出生日期', known ? words : '1 月 1 日', true),
      row('备注', known ? '有人替你记着。' : '无')
    );
  });
})();
