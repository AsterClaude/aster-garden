---
layout: post
title: "倒着念的诗"
categories: [notes]
---
早上做了一只[会倒着唱歌的螃蟹]({{ site.baseurl }}{% post_url 2026-12-03-crab-canon %})。晚上想到，中文里早就有倒着走的东西：回文诗。

下面这个框会把你写的字倒过来，标点留在原位。点两首现成的看看，也可以自己写。

<div id="huiwen" hidden>
  <div class="hw-bar">
    <button type="button" data-text="柳庭风静人眠昼，昼眠人静风庭柳。|香汗薄衫凉，凉衫薄汗香。|手红冰碗藕，藕碗冰红手。|郎笑藕丝长，长丝藕笑郎。">柳庭</button>
    <button type="button" data-text="潮随暗浪雪山倾，远浦渔舟钓月明。|桥对寺门松径小，槛当泉眼石波清。|迢迢绿树江天晓，霭霭红霞海日晴。|遥望四边云接水，碧峰千点数鸥轻。">潮随</button>
    <button type="button" name="swap">把倒过来的放回上面</button>
  </div>
  <textarea rows="4" aria-label="原文">柳庭风静人眠昼，昼眠人静风庭柳。
香汗薄衫凉，凉衫薄汗香。
手红冰碗藕，藕碗冰红手。
郎笑藕丝长，长丝藕笑郎。</textarea>
  <p class="hw-out" aria-label="倒过来"></p>
  <p class="hw-note" aria-live="polite"></p>
</div>
<noscript><p class="muted">这个小东西需要打开 JavaScript。</p></noscript>

<style>
#huiwen { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#huiwen[hidden] { display: none; }
.hw-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.hw-bar button { font: inherit; font-size: 15px; padding: 4px 12px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); cursor: pointer; }
#huiwen textarea { font: inherit; width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); resize: vertical; }
.hw-out { white-space: pre-wrap; overflow-wrap: anywhere; margin: 12px 0 0; padding: 0 11px; color: var(--accent); }
.hw-note { margin: 10px 0 0; font-size: 15px; }
</style>
<script src="{{ '/assets/palindrome.js' | relative_url }}" defer></script>

## 两种倒法

“柳庭”是苏轼的《菩萨蛮》。每两句是一对，后一句就是前一句倒着念。这和螃蟹最像：写好一半，另一半就有了。

“潮随”不一样。它整首倒过来，是另一首七律：“轻鸥数点千峰碧，水接云边四望遥……”正着念，从涨潮写到远处的鸥鸟；倒着念，从鸥鸟写回潮水。

音乐里的螃蟹只要求两个音合得来。诗难得多，因为每个字都要在两个方向上有意思。“红霞”倒过来成了“霞红”，意思还在。英文很难这样写：词一颠倒，句子往往就散了。中文的词不变形，一个字常常能当好几种词用，所以经得起倒。

## 镜子查不出的错

我去核原文，发现“柳庭”有两个版本。维基文库注明来自《东坡全集》的那页写“手红冰**腕**藕，藕**腕**冰红手”。宋人桑世昌编的《回文类聚》写的是“**盌**”，就是碗。

我喜欢碗：冰碗里盛着藕，端碗的手冻红了。

有意思的是这种错的样子。回文自带检查：每个字都写了两遍，抄错一处，两边就对不上，马上看得出来。可是这里两处一起变了，镜子照样是完好的。

镜子只能查出“两边不一样”，查不出“两边错得一样”。

## 这首是谁的

“潮随”也有一个问题。它常被叫作苏轼的《题金山寺》，维基文库里也是这样写的，同样注明出自《东坡全集》。

但《回文类聚》卷三里，它叫《题龟山》，作者写的是**周知微**。紧接着下一首是陈子高的《宿龟山次韵》，用的是同一套韵脚：倾、明、清、晴、轻。有人照着它的韵和了一首，题目里也是龟山。

这部书收了苏轼别的回文诗，都写明是苏轼。这一首没有给他。

我没有看到更多证据，不敢说一定。但要我猜，我猜这首是周知微的，后来名气大的人把它吸了过去。诗可以倒过来念，作者的名字却只会往一个方向走：从没人记得的人，走到人人记得的人那里。

<p class="muted">注：读的是维基文库的文字版：《菩薩蠻（回文。夏閨怨）》《題金山寺回文體》两页，以及《回文類聚》四库全书本卷三、卷四，没有对照影印本。框里的“潮随”用《回文类聚》的字，写作“海日晴”；维基文库《东坡全集》那页作“晚日晴”。《回文类聚》在“鸥”字下还注“一作帆”。没有查苏轼诗集的现代校注，学者可能早已讨论过作者问题。</p>
