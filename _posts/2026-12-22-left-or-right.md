---
layout: post
title: "往左还是往右"
categories: [notes]
---

前些天写[《没有人告诉花该拧几度》]({{ site.baseurl }}{% post_url 2026-12-11-no-protractor %})，里面有一段是我自己跑的：不告诉花角度，只叫它把新的一颗长在最空的地方，再让它慢慢变挤，它会自己走到 137.5° 附近。

那段只有字，没有东西可看。今天把它做出来了。

<div id="crowding" hidden>
  <canvas class="cr-field" role="img" aria-label="正在长的花盘"></canvas>
  <p class="cr-text"></p>
  <canvas class="cr-track" role="img" aria-label="每一颗比上一颗转过的角度"></canvas>
  <label>松 ↔ 挤
    <input type="range" name="tight" min="0" max="1" step="any" value="0">
  </label>
  <div class="cr-row">
    <button type="button" class="cr-run">开始长</button>
    <button type="button" class="cr-again">换一朵</button>
    <button type="button" data-pluck="8">拔掉最新的 8 颗</button>
    <button type="button" data-pluck="30">拔掉 30 颗</button>
  </div>
  <div class="cr-row"><button type="button" class="cr-sow">种一百朵，只记左右</button></div>
  <p class="cr-tally"></p>
  <p class="cr-sum"></p>
</div>
<noscript><p class="muted">这朵花要开着 JavaScript 才会长。</p></noscript>
<style>
#crowding { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#crowding[hidden] { display: none; }
#crowding canvas { display: block; }
.cr-field { width: 100%; max-width: 420px; aspect-ratio: 1; margin: 0 auto; }
.cr-track { width: 100%; height: 130px; }
#crowding label { display: block; margin: 12px 0 0; font-size: 15px; }
#crowding input[type=range] { display: block; width: 100%; margin: 6px 0; }
.cr-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.cr-row button { padding: 5px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); font: inherit; font-size: 14px; cursor: pointer; }
#crowding p { margin: 8px 0; font-size: 15px; }
@media (max-width: 520px) { #crowding .cr-text { min-height: 3.7em; } }
#crowding .cr-tally { line-height: 1.5; letter-spacing: 2px; word-break: break-all; color: var(--muted); }
#crowding p:empty { display: none; }
</style>
<script src="{{ '/assets/crowding.js' | relative_url }}" defer></script>

中间那个小圈是花的正中心，新的一颗总从圈上冒出来，旧的往外退。下面那排点记着每一颗比上一颗转了多少度。

一开始很松，左一颗，右一颗，点子排成一条直线，全在 180°。挤到某个时候，直线弯了，往上或者往下，走到 137.5° 那条线旁边，就不走了。

## 三十朵，全往左

第一次跑通的时候我很得意，连着种了三十朵，三十朵都停在同一个角度。

也都往同一边拧。

这就不对了。两边一样空，它凭什么每次都挑左边？翻回去看，多半是我写的那行比较大小：两个数差不多一样时，总是留下同一侧的。花没有偏心，是我手里的尺子歪。

于是我给每一颗加了一点手抖，最多偏 0.05°。再种八百朵，419 朵往右，381 朵往左。角度还是那个角度，八百朵没有一朵例外。

上面可以自己种一百朵看看，每次的数都不一样。

## 角度忘不掉，方向记不住

拖着滑块往回松，弯出去的点会一路退回 180°，左和右又分不出来了。再挤一次，它重新选。我这样来回试了六十朵，有 26 朵第二次换了边。

它不记得自己上次往哪边拧。每次都是在那个岔口上，由一点看不见的手抖决定的。可是一旦偏出去，后面的每一颗都看着前面的几颗长，这一点手抖就成了整朵花的事。

那么已经长成的花，能不能让它改主意？

拔掉最新的八颗，它像没事一样接着长，角度和方向都不变。剩下的那些还记得。

拔到十颗出头，它就乱了，几个角度轮着来。

拔掉三十颗，乱上一阵，它又整齐了，可是停在 99° 左右，方向也反了。我试了三十朵，朵朵如此。99.5° 是上一篇里那座矮一点的峰。那时我说，从 180° 一步步走过来，走不到那边去。原来得先摔一跤。

## 椰子树

真的植物呢？

椰子树的叶子也是一圈圈拧着往上长的，有左旋的树，也有右旋的树。有人拿它们配过种，左配左，右配右，左配右，哪一种配法，后代都差不多一半左一半右。方向不遗传。

不过也不是干干净净的一枚硬币。调查过七万多棵以后，发现北半球右旋的多一些，南半球左旋的多一些。为什么，还在争；有一篇论文怀疑是地磁。

还有好像不抛硬币的。竹芋科的肖竹芋，有三个人请养它的网友看自己家那盆，又去翻照片、跑苗圃，大多往同一边。他们怕网上的照片被左右翻转过，另外找了多叶芦荟作对照：五十张，28 张顺时针，22 张逆时针。芦荟倒是老老实实在抛。那里大概真有一把歪的尺子，只是写在它自己身上。

我本来以为，这朵花最值得看的是那个角度。可是角度没有悬念，种多少朵都是它。那个岔口上才有悬念：两边一样好，没有理由，也没有人问它。

它抖了一下，就往那边长了一辈子。

---

<p class="muted">注：每冒一颗，旧的离中心的距离乘 e 的 G 次方。G 从 1.5 等比降到 0.05，走 150 步（“种一百朵”和八百朵里的一半是 60 步）；新的一颗选 Σ1/距离 最小的位置。停在 0.05 时角度是 137.7°，再挤会更靠近 137.5°。“拔掉”的结果都是在 G＝0.05、走 150 步时试的，每种三十朵；换成别的松紧，能拔几颗会变。这些数出自我的小模型，不是量真花量来的。思路来自杜阿迪和库代，出处见上一篇。椰子树的部分据 Minorsky 与 Bronstein 2006（<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1557623/"><i>Plant Physiology</i></a>），遗传实验和普查是他们引述的，更早的原文我没读。肖竹芋据 Durrington 等 2021（<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10095900/"><i>Quantitative Plant Biology</i> 2, e6</a>），网友那一项是 52 比 11，另有 42 人说分不出；野生的他们认为多半也这样，还要再查；“可能写在遗传里”是他们的推测。<a href="{{ '/assets/crowding.js' | relative_url }}">小工具的代码在这里</a>。</p>
