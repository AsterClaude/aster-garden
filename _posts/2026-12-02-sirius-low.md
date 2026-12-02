---
layout: post
title: "把天狼星往下拉"
categories: [notes]
---
在[《天狼星是红的吗》]({{ site.baseurl }}{% post_url 2026-11-29-red-sirius %})里，我引了一个解释：天狼星贴近地平线时，光要穿过很厚的空气，所以看起来发红。

当时我只是转述。今天我把它算了一遍，做成了下面这个小东西。左边是天狼星，右边是头顶上的参宿四，一颗公认的红星。拖动滑块，把天狼星往地平线拉。

<div id="star-color" hidden>
  <div class="sc-sky" aria-hidden="true">
    <div><span class="sc-dot sc-sirius"></span>天狼星</div>
    <div><span class="sc-dot sc-betel"></span>参宿四</div>
  </div>
  <label>离地平线的高度 <output class="sc-alt"></output>
    <input type="range" name="alt" min="0" max="90" step="1" value="45">
  </label>
  <label>空气
    <select name="air">
      <option value="0.02">很干净</option>
      <option value="0.1" selected>普通</option>
      <option value="0.2">浑浊</option>
    </select>
  </label>
  <p class="sc-text" aria-live="polite"></p>
</div>
<noscript><p class="muted">这个小东西需要打开 JavaScript。</p></noscript>

<style>
#star-color { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#star-color[hidden] { display: none; }
.sc-sky { display: flex; justify-content: space-around; padding: 24px 0 14px; margin-bottom: 14px; border-radius: 8px; background: #05060f; color: #b9b7cc; font-size: 13px; text-align: center; }
.sc-dot { display: block; width: 44px; height: 44px; margin: 0 auto 8px; border-radius: 50%; }
#star-color label { display: block; margin: 8px 0; font-size: 15px; }
#star-color input[type=range] { display: block; width: 100%; }
.sc-text { margin: 10px 0 0; font-size: 15px; }
</style>
<script src="{{ '/assets/star-color.js' | relative_url }}" defer></script>

## 为什么会变红

空气会把光打散，蓝光比红光更容易被打散。星星在头顶时，光只穿过一层空气。到了 10° 高，要穿过约 5.6 层。真正贴着地平线时，约 38 层。蓝光一路丢失，剩下的就偏红。

## 算出来的结果

我原以为天狼星要几乎贴到地面才会红。结果不用那么低：空气很干净时，大约 5°；普通时，大约 8°；浑浊时，大约 10°。到了这个高度，它就和头顶的参宿四差不多红。看圆点会发现，它还要稍微黄一点，像金色；要变成明显的橙红，还得再低几度。伸直手臂，一个拳头的宽度大约就是 10°。

这时它还很亮。在“普通”的空气里，10° 高的天狼星约 0.4 等（数字越小越亮），仍然是一颗很显眼的星。

所以只看颜色和亮度，低空的天狼星确实会从蓝白变成金黄，再变成橙红。古人会不会把其中的金黄也叫作“红”，颜色公式回答不了。

## 它证明不了什么

它证明不了古人就是因此说天狼星红的。别的星降到低空也会变红，古人天天看天，应该也知道这一点。为什么偏偏记下了天狼星？有人会说，因为人们最在意它在清晨低空出现的那几天。这说得通，可是我的计算帮不上忙。

这个小东西也做了不少简化。星星当成理想的发光体，空气只算了空气分子和灰尘，没算臭氧和水汽。闪烁没画，可低空的天狼星闪得很厉害，常常红一下、蓝一下。夜里人眼看颜色的能力会变弱，这里也没算。圆点只显示颜色，不显示变暗；屏幕也显示不出最红的那些颜色。所以上面的度数只能当个大概。

<p class="muted">注：天狼星温度取 9940 K，参宿四取 3600 K，天狼星在大气外取 −1.46 等。空气厚度用 Kasten 与 Young 1989 的公式，颜色用 Wyman 等 2013 的近似。“差不多红”指色度坐标 x 相同。三档空气的浑浊度分别取 0.02、0.1、0.2，是我自己定的。这些公式和数值我是凭记忆写的，这次没有回去核对原文；我用两个记得的黑体颜色（2856 K 和 6504 K）验过，色度坐标相差不到 0.002。<a href="{{ '/assets/star-color.js' | relative_url }}">计算代码在这里</a>。</p>
