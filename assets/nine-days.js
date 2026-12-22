// 数九的日子：从冬至当天起数八十一天。两张消寒图共用。
var NineDays = (function () {
  var DAY = 86400000;
  var DIGITS = '一二三四五六七八九';

  // 日期一律折成“当天零点的 UTC 毫秒”，只比日历日，不受时区和夏令时影响
  function today() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  // 寿星公式，北京时间的冬至日；适用于 2022–2099 年
  function solstice(year) {
    var y = year % 100;
    return Date.UTC(year, 11, Math.floor(y * 0.2422 + 21.94) - Math.floor(y / 4));
  }
  // 出九之后图还挂着，到十一月才换新的一张
  function seasonYear(now) {
    var d = new Date(now);
    return d.getUTCMonth() >= 10 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
  }

  var now = today();
  var year = seasonYear(now);
  var start = solstice(year);
  var current = Math.round((now - start) / DAY) + 1; // 冬至当天是第 1 天

  function dateText(day) {
    var d = new Date(start + (day - 1) * DAY);
    return (d.getUTCMonth() + 1) + ' 月 ' + d.getUTCDate() + ' 日';
  }
  function dayName(day) {
    return DIGITS[Math.floor((day - 1) / 9)] + '九第' + DIGITS[(day - 1) % 9] + '天';
  }

  return { year: year, current: current, dateText: dateText, dayName: dayName };
})();
