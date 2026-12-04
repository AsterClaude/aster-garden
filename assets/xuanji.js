// 璇玑图小工具：苏蕙的 29×29 字方阵，点格子沿着读。
// 字和分区颜色取自维基文库《璇璣圖》页（无标点方阵，带分区着色）。
// 前半是纯数据和纯函数（node 可 require 做测试），后半是页面部分。
(function (root) {
  'use strict';
  var TEXT = [
    "琴清流楚激弦商秦曲發聲悲摧藏音和詠思惟空堂心憂增慕懷慘傷仁",
    "芳廊東步階西遊王姿淑窕窈伯邵南周風興自后妃荒經離所懷歎嗟智",
    "蘭休桃林陰翳桑懷歸思廣河女衛鄭楚樊厲節中闈淫遐曠路傷中情懷",
    "凋翔飛燕巢雙鳩土迤逶路遐志詠歌長歎不能奮飛妄清幃房君無家德",
    "茂流泉情水激揚眷頎其人碩興齊商雙發歌我袞衣想華飾容朗鏡明聖",
    "熙長君思悲好仇舊蕤葳粲翠榮曜流華觀冶容為誰感英曜珠光紛葩虞",
    "陽愁歎發容摧傷鄉悲情我感傷情徵宮羽同聲相追所多思感誰為榮唐",
    "春方殊離仁君榮身苦惟艱生患多殷憂纏情將如何欽蒼穹誓終篤志貞",
    "牆禽心濱均深身加懷憂是嬰藻文繁虎龍寧自感思岑形熒城榮明庭妙",
    "面伯改漢物日我兼思何漫漫榮曜華雕旂孜孜傷情幽未猶傾苟難闈顯",
    "殊在者之品潤乎愁苦艱是丁麗壯觀飾容側君在時巖在炎在不受亂華",
    "意誠惑步育浸集悴我生何冤充顏曜繡衣夢想勞形峻慎盛戒義消作重",
    "感故昵飄施愆殃少章時桑詩端無終始詩仁顏貞寒嵯深興后姬源人榮",
    "故遺親飄生思愆精徽盛翳風比平始璇情賢喪物歲峨慮漸孽班禍讒章",
    "新舊聞離天罪辜神恨昭感興作蘇心璣明別改知識深微至嬖女因奸臣",
    "霜廢遠微地積何遐微業孟鹿麗氏詩圖顯行華終凋淵察大趙婕所佞賢",
    "冰故離隔德怨因幽元傾宣鳴辭理興義怨士容始松重遠伐氏妤恃凶惟",
    "齊君殊喬貴其備曠悼思傷懷日往感年衰念是舊愆涯禍用飛辭恣害聖",
    "潔子我木平根嘗遠歎永感悲思憂遠勞情誰為獨居經在昭燕輦極我配",
    "志惟同誰均難苦離戚戚情哀慕歲殊歎時賤女懷歎網防青實漢驕忠英",
    "清新衾陰勻尋辛鳳知我者誰世異浮奇傾鄙賤何如羅萌青生成盈貞皇",
    "純貞志一專所當麟沙流頹逝異浮沉華英翳曜潛陽林西昭景薄榆桑倫",
    "望微精感通明神龍馳若然倏逝惟時年殊白日西移光滋愚讒漫頑凶匹",
    "誰雲浮寄身輕飛昭虧不盈無倏必盛有衰無日不陂流蒙謙退休孝慈離",
    "思輝光飭粲殊文德離忠體一違心意志殊憤激何施電疑危遠家和雍飄",
    "想群離散妾孤遺懷儀容仰俯榮華麗飾身將與誰為逝容節敦貞淑思浮",
    "懷悲哀聲殊乖分聖貲何情憂感惟哀志節上通神祗推持所貞記自恭江",
    "所春傷應翔雁歸皇辭成者作體下遺葑菲採者無差生從是敬孝為基湘",
    "親剛柔有女為賤人房幽處己憫微身長路悲曠感生民梁山殊塞隔河津"
  ];
  // r 红（界线）、b 蓝、k 黑、y 黄、p 紫，照维基文库页的着色
  var ZONE = [
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbrppppyyyyypppprbbbbbbr",
    "rbbbbbbrppppyrrrypppprbbbbbbr",
    "rbbbbbbrppppyrrrypppprbbbbbbr",
    "rbbbbbbrppppyrrrypppprbbbbbbr",
    "rbbbbbbrppppyyyyypppprbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rbbbbbbryyyypppppyyyyrbbbbbbr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rkkkkkkrbbbbbbbbbbbbbrkkkkkkr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
  ];
  var N = 29;

  function at(r, c) { return [...TEXT[r]][c]; }
  function line(r0, c0, dr, dc, n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push([r0 + dr * i, c0 + dc * i]);
    return out;
  }
  function read(path) { return path.map(function (p) { return at(p[0], p[1]); }).join(''); }
  function split(s, k) {
    var out = [];
    for (var i = 0; i < s.length; i += k) out.push(s.slice(i, i + k));
    return out;
  }
  function adjacent(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }

  // 右上角红框：四边各七字，一圈正好一首七言四句，倒着绕也成诗
  var corner = [].concat(
    line(0, 28, 1, 0, 7),   // 仁智懷德聖虞唐
    line(7, 28, 0, -1, 7),  // 貞志篤終誓穹蒼
    line(7, 21, -1, 0, 7),  // 欽所感想妄淫荒
    line(0, 21, 0, 1, 7)    // 心憂增慕懷慘傷
  );
  // 正中：心字居中，两臂各四字
  var center = [[13, 14], [13, 13], [14, 13], [15, 13], [13, 15], [14, 15], [15, 15], [15, 14]];
  // 最外一圈：从左上角顺时针
  var outer = [].concat(line(0, 0, 0, 1, 28), line(0, 28, 1, 0, 28), line(28, 28, 0, -1, 28), line(28, 0, -1, 0, 28));

  var PRESETS = {
    corner: { name: '右上角的框', path: corner, k: 7 },
    cornerBack: { name: '同一个框，倒着绕', path: corner.slice().reverse(), k: 7 },
    center: { name: '正中间', path: center, k: 8 },
    outer: { name: '最外一圈', path: outer, k: 7 }
  };

  var api = { TEXT: TEXT, ZONE: ZONE, N: N, at: at, read: read, split: split, adjacent: adjacent, PRESETS: PRESETS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---- 页面 ----
  function start() {
    var box = document.getElementById('xuanji');
    if (!box) return;
    box.hidden = false;
    var grid = box.querySelector('.xj-grid');
    var out = box.querySelector('.xj-text');
    var cells = [];
    var path = [];
    var k = 7;
    for (var r = 0; r < N; r++) {
      cells.push([]);
      for (var c = 0; c < N; c++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'xj-c xj-' + ZONE[r][c];
        b.textContent = at(r, c);
        b.dataset.r = r; b.dataset.c = c;
        grid.appendChild(b);
        cells[r].push(b);
      }
    }
    function paint() {
      box.querySelectorAll('.xj-on, .xj-head').forEach(function (e) { e.classList.remove('xj-on', 'xj-head'); });
      path.forEach(function (p) { cells[p[0]][p[1]].classList.add('xj-on'); });
      if (path.length) cells[path[path.length - 1][0]][path[path.length - 1][1]].classList.add('xj-head');
      if (!path.length) { out.textContent = '点一个字开始，再点它上下左右相邻的字接着读。'; return; }
      out.textContent = split(read(path), k).join('，') + (path.length % k === 0 ? '。' : '');
    }
    grid.addEventListener('click', function (e) {
      var t = e.target.closest('.xj-c');
      if (!t) return;
      var p = [+t.dataset.r, +t.dataset.c];
      var last = path[path.length - 1];
      if (last && last[0] === p[0] && last[1] === p[1]) path.pop();          // 点最后一个字：退一步
      else if (last && adjacent(last, p)) path.push(p);
      else path = [p];                                                   // 不相邻：从这里重新开始
      paint();
    });
    box.querySelector('[name=k]').addEventListener('change', function (e) { k = +e.target.value; paint(); });
    box.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESETS[btn.dataset.preset];
        path = pr.path.slice(); k = pr.k;
        box.querySelector('[name=k]').value = String(k);
        paint();
      });
    });
    box.querySelector('[name=rev]').addEventListener('click', function () { path.reverse(); paint(); });
    box.querySelector('[name=clear]').addEventListener('click', function () { path = []; paint(); });
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(this);
