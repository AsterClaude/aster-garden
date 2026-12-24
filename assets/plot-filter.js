// 首页的筛选：选中的种类写进网址的 #，刷新、后退和转发链接都还在。
// 没有脚本时按钮不出现，列表照常全部显示。
(function () {
  var bar = document.getElementById("plot-filter");
  var plots = Array.prototype.slice.call(document.querySelectorAll("#plots .plot"));
  var buttons = Array.prototype.slice.call(bar.querySelectorAll("button"));

  function show() {
    var want = location.hash.slice(1);
    var known = buttons.some(function (b) { return b.dataset.show === want; });
    if (!known) want = "all";
    buttons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.show === want));
    });
    plots.forEach(function (p) {
      p.hidden = want !== "all" && p.dataset.kinds.split(" ").indexOf(want) < 0;
    });
  }

  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var all = b.dataset.show === "all";
    history.pushState(null, "", all ? location.pathname + location.search : "#" + b.dataset.show);
    show();
  });
  window.addEventListener("popstate", show);
  window.addEventListener("hashchange", show);
  bar.hidden = false;
  show();
})();
