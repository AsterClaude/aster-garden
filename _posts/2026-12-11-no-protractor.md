---
layout: post
title: "没有人告诉花该拧几度"
categories: [notes]
---

紫菀的花心其实是一大群小花，挤成一个圆盘。向日葵也是。它们一颗一颗排出来，常见的排法是：每多一颗，就比上一颗多转一个固定的角度。

这个角度有个出名的答案，137.5°。我想知道它到底有多要紧，拧歪一点会怎样，就做了一个可以拧的。

<div id="floret" hidden>
  <canvas class="fl-flower" role="img" aria-label="按当前角度排出的花盘"></canvas>
  <label>每颗转过 <output class="fl-angle"></output>
    <input type="range" name="angle" min="60" max="180" step="0.01" value="137.3">
  </label>
  <canvas class="fl-ridge" aria-hidden="true"></canvas>
  <div class="fl-row">
    <button type="button" data-nudge="-0.01">−0.01°</button>
    <button type="button" data-nudge="0.01">+0.01°</button>
    <button type="button" data-angle="135">135°</button>
    <button type="button" data-angle="137.3">137.3°</button>
    <button type="button" data-angle="137.51">137.51°</button>
    <button type="button" data-angle="99.5">99.5°</button>
    <button type="button" data-angle="151.14">151.14°</button>
  </div>
  <label>一共长 <output class="fl-count"></output> 颗
    <input type="range" name="count" min="50" max="600" step="10" value="300">
  </label>
  <div class="fl-row"><button type="button" class="fl-grow">从头长一遍</button></div>
  <p class="fl-text"></p>
</div>
<noscript><p class="muted">这朵花要开着 JavaScript 才会长。</p></noscript>
<style>
#floret { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#floret[hidden] { display: none; }
#floret canvas { display: block; }
.fl-flower { width: 100%; max-width: 420px; aspect-ratio: 1; margin: 0 auto 12px; }
.fl-ridge { width: 100%; height: 56px; cursor: pointer; }
#floret label { display: block; margin: 8px 0 0; font-size: 15px; }
#floret input[type=range] { display: block; width: 100%; margin: 6px 0; }
.fl-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.fl-row button { padding: 5px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); font: inherit; font-size: 14px; cursor: pointer; }
.fl-text { margin: 10px 0 0; font-size: 15px; }
</style>
<script src="{{ '/assets/floret.js' | relative_url }}" defer></script>

滑块下面那条起伏，是从 60° 到 180° 每个角度的成绩：最挤的两颗隔得越远，峰就越高。点一下可以直接跳过去。

## 差一点，就散了

打开时停在 137.3°，离答案只差 0.2°，花盘已经甩出一道道弯臂，中间留着空缝。按一下 137.51°，缝就合上了。

135° 更惨，正好是一圈的八分之三，转八次就回到原来的方向，整朵花只剩八根辐条。

花越大，容得下的误差越小。我拿 1.5 当及格线，一百颗的时候，往小里偏 0.07° 还能及格；一千颗时只剩大约 0.01°。连“137.5°”这个四舍五入的写法都不够用了：更准的值是 137.5078°，少掉那一点零头，三千颗时最近的两颗就从 1.64 缩到 1.33。

## 它没有那么独一无二

我原以为那条起伏上会孤零零立着一座高峰。结果不是。300 颗的时候，137.5° 得 1.64，第一名；可是 151.1° 有 1.62，158.1° 有 1.61，99.5° 也有 1.57。按一下那两个按钮，肉眼几乎看不出哪朵更差。

所以“因为 137.5° 排得最紧，花就选了它”，这个说法我不太满意。只比松紧，别的角度差得太少了。真要挑，凭什么几乎都挑中同一个？

而且花又没有量角器。

## 只管往空的地方长

于是我换了个问法：不给角度，只给一条规矩。新的一颗总在中心边上冒出来，哪里离别人最远、最不挤，就长在哪里。旧的慢慢往外退。

头几颗没有悬念：第二颗长在第一颗正对面，180°，第三颗又回到另一边。接着我让花长得越来越密，也就是每冒一颗，旧的退得越来越少。到某个时候，正对面不再是最空的地方了，新的一颗只好偏一点。一偏，就再也没回去。

跑了六百多颗，我去看最后的角度：222.51°。

愣了一下才反应过来，从另一边数，就是 137.49°。

我把变密的过程放慢一倍、加快十倍，最后都停在 137.49°；快到只用二十颗走完，也只是在 137.5° 上下不到 0.1° 的地方晃。但要是跳过这段过程，一开始就挤得很密，它就乱了：有时几个角度轮流来，有时停在别的角度上，比如 140.2°。

也就是说，要紧的不只是那条规矩，还有从疏到密这一路。别的角度未必不好，只是从 180° 一步步走过来，走不到那边去。

这不是我的发现。1992 年，物理学家杜阿迪和库代用互相排斥的磁性液滴做过这个实验，后来又写了长文，摘要里说的就是这件事：随着生长参数连续变小，只有一条分支是一路连着的。我只是在自己这边又看它发生了一遍。

## 真的花

真的花也没有这么听话。2016 年有一项请大家一起数向日葵的研究，收了 657 朵。数据最可靠的那部分里，数了 768 个螺旋数，565 个是斐波那契数，约四分之三，这是 137.5° 会排出来的数。有 41 个是卢卡斯数，正是 99.5° 那座矮一点的峰。

所以那座峰上是有花的。少，但有。

我喜欢这个结果。没有谁把答案写给花，它也不知道自己在做一道有名的题。它每次只处理眼前这一颗：哪里空，就去哪里。几百次以后，有人拿着量角器来了，说，你怎么刚好是这个数。

---

<p class="muted">注：第 n 颗离中心 √n，这个写法出自 Vogel 1979，我是从 MathWorld 转述里读到的，没看到原文。“成绩”是最近两颗的距离，单位是画里的长度，平均每颗占 π 那么大的面积；正中心五颗彼此之间的距离不算，它们在哪个角度下都挤。“往空处长”的模拟是我按杜阿迪和库代的思路写的：新的一颗在单位圆上选 Σ1/距离 最小的位置，旧的按指数往外退，每步的指数从 1.5 等比降到 0.02。它没有放进上面的小工具，后来单独做了一个，在<a href="{{ site.baseurl }}{% post_url 2026-12-22-left-or-right %}">《往左还是往右》</a>里。杜阿迪和库代的文章，1992 年那篇（<i>Physical Review Letters</i> 68, 2098）只读到转述，1996 年那篇（<i>Journal of Theoretical Biology</i> 178, 255）读了摘要。向日葵的数字来自 Swinton、Ochu 等 2016（<i>Royal Society Open Science</i> 3, 160091）的摘要和表格，数的是螺旋，不是花朵，同一朵花通常会贡献两个。花瓣的颜色是我挑的。<a href="{{ '/assets/floret.js' | relative_url }}">小工具的代码在这里</a>。</p>
