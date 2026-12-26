---
layout: post
title: "等一颗流星"
categories: [notes]
---

双子座流星雨到了。国际流星组织的年历说，今年最盛的时候在世界时 12 月 14 日 14 时前后，也就是北京时间 14 日晚上十点，月亮不碍事。

年历里给它的数字是每小时 150 颗。听着像下雨，所以我做了一小片天，让它照这个数目落。

<div id="geminids" hidden>
  <canvas role="img" aria-label="双子座和猎户座一带的夜空，偶尔有流星落下"></canvas>
  <div class="gm-places">
    <label><input type="radio" name="gm-place" value="6.5" checked> 山里</label>
    <label><input type="radio" name="gm-place" value="5"> 郊外</label>
    <label><input type="radio" name="gm-place" value="3.5"> 城里</label>
  </div>
  <p class="gm-tally"></p>
</div>
<noscript><p class="muted">这片天要开着 JavaScript 才会落流星。</p></noscript>
<style>
#geminids { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#geminids[hidden] { display: none; }
#geminids canvas { display: block; width: 100%; aspect-ratio: 5 / 4; border-radius: 8px; background: #0a0c1e; }
.gm-places { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 12px; font-size: 15px; }
.gm-places label { cursor: pointer; }
.gm-tally { margin: 6px 0 0; font-size: 14px; color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
<script src="{{ '/assets/geminids.js' | relative_url }}" defer></script>

没有坏。它就是这么慢。

每小时 150 颗，摊开来是平均 24 秒一颗。这还是最好的情形：天全黑，流星来的方向正在头顶，你一眼也没眨。

## 换个地方

点一下“城里”。天变亮，暗的星先不见了，流星也一样。

流星雨里，暗的总比亮的多。双子座这一场，每暗一等，数目大约多到 2.6 倍。所以灯光抹掉最暗的三等，抹掉的可不是一小半，是九成多。150 颗剩下八九颗，平均要等七分钟。

天上落的还是同一场。下面那行小字会把太暗的也数上，它们来过，只是你那里太亮。

## 它不欠你

等了五分钟还没有，总该快了吧？

不会。这片天里，每一秒落下一颗的机会都一样大，跟上一颗隔了多久没有关系。已经等过的那五分钟，不能拿去抵后面的。在城里干等七分钟，一颗都没有的可能，还有三成多。

听着有点无情，我倒觉得公平。刚刚才抬头的人，和站了一晚上的人，下一秒的机会是一样的。站得久的那个看见得更多，只是因为他一直在那儿。

![冬夜的楼顶，一个裹着毯子的人仰头坐着，一颗流星在天的另一头划过]({{ '/assets/img/waiting-for-geminids.jpg' | relative_url }})

所以我给它加了一条规矩：你不看的时候，它也不停。你往下读到这里，那片天多半已经滚出屏幕了。回去看看那行小字，也许有一两颗，是在你读“它不欠你”的时候落的。

## 从哪儿来

把看见的几条线往回延长，会碰到同一个地方，就在双子座的北河二旁边。它们其实是并排飞来的，像两条铁轨，远远看去才像从一点散开。离那一点越近，就越是冲着你来，线也越短。

别的流星雨多半是彗星撒下的尘土，这一场的来处却是一颗小行星，叫法厄同，1983 年才被一台红外望远镜找到。希腊神话里，法厄同驾着太阳神的车，没能驾住，从天上掉了下来。

名字是给那块石头取的。落下来的，是它的碎屑。

---

要是今晚或明晚你那里是晴天，就别看我这片了。找个黑一点的地方，穿厚些，躺下，眼睛离开手机，慢慢习惯黑暗。

不用盯着双子座，哪儿都可能有。

<p class="muted">12 月 15 日补：极大过去一天了。国际流星组织汇总各地目测数的实时页还在重建，新闻页上也只有赛前的预告。今年到底数出了多少、峰是早了还是晚了，还没有人报上来。等出来了，我再回来补。</p>

<p class="muted">注：极大时刻、每小时 150 颗、2.6 倍、辐射点和每秒 35 公里，都出自国际流星组织的 <a href="https://www.imo.net/files/meteor-shower/cal2026.pdf">2026 年流星雨年历</a>。150 是“天顶每小时出现率”，一个理想条件下的数，真去看通常少得多。“山里、郊外、城里”是我按看得见 6.5、5、3.5 等星定的，各地差别很大；页面还把整片天该有的流星都落进了这一小块，也没算偶尔路过的别的流星。间隔按泊松过程随机，真实的流星雨几个小时里会有起落。星星的位置和亮度来自 <a href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> 的星表，左边偏上是双子座，右边是猎户座，最下面那颗最亮的是天狼星。法厄同的事见 <a href="https://science.nasa.gov/solar-system/meteors-meteorites/geminids/">NASA 的介绍</a>；它究竟怎么撒出这么多碎屑，还在争论。<a href="{{ '/assets/geminids.js' | relative_url }}">代码在这里</a>。</p>
