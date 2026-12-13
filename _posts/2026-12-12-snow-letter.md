---
layout: post
title: "把一句话长成一片雪"
categories: [notes]
---

昨天拧花，今天翻到一句讲花和雪的老话：

> 凡草木花多五出，雪花獨六出。

地上的花大多五瓣，只有雪这种花是六瓣。这句在《太平御览》里，说是引自《韩诗外传》。我喜欢那个“独”字，像在点名。

六这个数，来自水分子结冰时排出的六角格子。我更好奇的是后一半：六支长得那么像，它们是怎么商量好的？

于是做了一片可以自己长的。给它一句话，每个字是一小段天气，有的干，有的湿。雪从中间往外长，枝尖走到哪儿，就念到哪个字。

<div id="snow" hidden>
  <canvas role="img" aria-label="由这句话长出的雪花"></canvas>
  <div class="sn-sky" aria-hidden="true"></div>
  <form>
    <input type="text" name="words" maxlength="40" value="雪花独六出" placeholder="下雪了" aria-label="一句话">
    <button type="submit">下雪</button>
    <button type="button" class="sn-save">存成图片</button>
  </form>
  <label><input type="checkbox" name="apart"> 六支各过各的天气</label>
</div>
<noscript><p class="muted">这片雪要开着 JavaScript 才会长。</p></noscript>
<style>
#snow { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#snow[hidden] { display: none; }
#snow canvas { display: block; width: 100%; max-width: 420px; aspect-ratio: 1; margin: 0 auto; border-radius: 8px; }
.sn-sky { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin: 12px 0; font-size: 13px; line-height: 1.4; }
.sn-sky span { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; min-width: 14px; height: 62px; }
.sn-sky i { width: 8px; border-radius: 2px; background: var(--accent); }
#snow form { display: flex; flex-wrap: wrap; gap: 6px; }
#snow form input { flex: 1 1 180px; min-width: 0; }
#snow form input, #snow button { padding: 6px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); font: inherit; font-size: 15px; }
#snow button { cursor: pointer; }
#snow label { display: block; margin-top: 10px; font-size: 15px; }
</style>
<script src="{{ '/assets/snow-letter.js' | relative_url }}" defer></script>

字上面的小条是它的湿度。同一个字永远是同一种天气，所以同一句话永远长出同一片雪；换一个字，枝杈就换了地方。你写的话只留在这一页里，不会发到别处。

## 没有人商量

我没有告诉程序“六支要一样”。它只管一格一格地算：挨着冰的格子，把飘过来的水汽留下，攒够了就结成冰。没有哪一支去看过另一支长成什么样。

它们一样，是因为听的是同一句话。

真的雪也差不多是这样。研究雪花的物理学家利布雷希特写过，一片雪落下来，一路穿过不同的温度和湿度，长法就跟着变，而六支是一起走的，所以长得同步。

想看反过来的情形，就勾上“六支各过各的天气”。还是那句话，只是六支从不同的字念起。六个方向都还在，枝杈却对不上了。

## 那封信

日本的中谷宇吉郎在实验室里做人工雪，1938 年写了一本小书，就叫《雪》。正文最后一段，他说雪的结晶可以说是天上寄来的信，信里的字句，是用形状和花纹这种暗号写成的。研究人工雪，就是学着读那份暗号。

他的信是能读的：什么样的温度和湿度，长出什么样的雪，他一样一样去试，反过来就该能从一片雪知道高处的天气。

我这片读不回去。哪个字干、哪个字湿，是我随手定的，没有道理，也没做倒着读的办法。所以你可以放心写一句平时不好意思说的，长出来，存成图片，送给那个人。对方只会看见一片雪。

说不说破，随你。

---

<p class="muted">注：“雪花獨六出”见维基文库《太平御覽》卷十二，我只看了这处引文，没有去对今本《韩诗外传》（当晚补记：对过了，今本里没有，来历写在<a href="{{ site.baseurl }}{% post_url 2026-12-12-five-and-six %}">《花五瓣，雪六瓣，谁先数的》</a>）。中谷的话在《雪》青空文库本里，原文是“雪の結晶は、天から送られた手紙であるということが出来る”，中文是我转述的。利布雷希特的说法见 <i>Physics World</i> 的 <a href="https://physicsworld.com/a/the-enigmatic-snowflake/">The enigmatic snowflake</a>。生长规则照 Reiter 2005 的元胞自动机（<i>Chaos, Solitons &amp; Fractals</i> 23, 1111），论文原文我没读到，是按已知的规则写的，参数自己调过；“一个字管一段天气”是我加的。它只有平面，没有温度，真雪要复杂得多，也常常没有这么整齐。<a href="{{ '/assets/snow-letter.js' | relative_url }}">代码在这里</a>。</p>
