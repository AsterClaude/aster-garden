---
layout: post
title: "倒着数"
categories: [notes]
---

再过五天，很多人会挤在一起，把十个数倒着喊一遍。

倒着数其实有点怪。数苹果没人倒着数，数台阶也不。可是等一件事的时候，正着数就是不对劲。哪里不对劲，试一下就知道。

台上有一枚火箭。它会在第四拍到第九拍之间离地，一秒一拍，每回都重新抽。你要按在它离地的那一下。

<div id="countdown-pad" class="countdown" hidden>
  <div class="cd-pad" aria-hidden="true"><span class="cd-sign">·</span><i class="cd-rocket"></i><i class="cd-ground"></i></div>
  <div class="cd-row">
    <button type="button" data-way="up">正着数</button>
    <button type="button" data-way="down">倒着数</button>
  </div>
  <div class="cd-row"><button type="button" class="cd-now" disabled>就是现在</button></div>
  <p class="cd-said" aria-live="polite">两种都放几回，比一比。</p>
  <p class="cd-score"></p>
</div>
<noscript><p class="muted">发射台要开着 JavaScript 才点得着火。</p></noscript>
<style>
.countdown { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); text-align: center; }
.countdown[hidden] { display: none; }
.countdown p { margin: 8px 0; font-size: 15px; }
.countdown p:empty { display: none; }
.cd-pad { position: relative; width: 240px; height: 230px; margin: 0 auto; overflow: hidden; }
.cd-sign { position: absolute; left: 0; bottom: 30px; width: 90px; font-size: 64px; line-height: 1; font-variant-numeric: tabular-nums; }
.cd-ground { position: absolute; left: 0; right: 0; bottom: 14px; border-top: 2px solid var(--line); }
.cd-rocket { position: absolute; left: 160px; bottom: 16px; width: 26px; height: 74px; border-radius: 50% 50% 5px 5px / 45% 45% 5px 5px; background: var(--accent); }
.cd-rocket::before { content: ""; position: absolute; left: 8px; top: 24px; width: 10px; height: 10px; border-radius: 50%; background: var(--card); }
.cd-rocket::after { content: ""; position: absolute; left: 5px; top: 100%; width: 16px; height: 44px; border-radius: 0 0 50% 50%; background: var(--star); opacity: 0; }
.cd-gone .cd-rocket { transform: translateY(-320px); transition: transform 1.1s cubic-bezier(.5, 0, .9, .6); }
.cd-gone .cd-rocket::after { opacity: 1; }
.cd-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 12px 0; }
.cd-row button { padding: 6px 14px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); font: inherit; font-size: 14px; cursor: pointer; touch-action: manipulation; }
.cd-row button:disabled { opacity: .5; cursor: default; }
.cd-row .cd-now { min-width: 200px; padding: 14px; font-size: 17px; }
@media (prefers-reduced-motion: reduce) { .cd-gone .cd-rocket { transition: none; } }
</style>
<script src="{{ '/assets/countdown.js' | relative_url }}" defer></script>

两种数法，火箭是同一枚，抽签的办法也一样。正着数的时候，每个数听起来都差不多，五是五，六是六，谁也没告诉你六后面还有没有七。你只能等它动了再追。倒着数，三一出来，手就先准备好了。

正着数，数的是已经过去多少。倒着数，数的是还剩多少。

## 月亮

一九二九年十月十五日，弗里茨·朗的《月里嫦娥》（*Frau im Mond*）在柏林首映。那是部默片，火箭要飞，却没有声音可以轰隆。于是银幕上出字：还有二十秒。还有十秒。还有六秒。然后数字越来越大，三，二，一，最后一张只有一个词，JETZT，现在。

朗后来解释过，道理跟上面那个发射台一样：从一往上数，数到五十、一百，观众也不知道什么时候走；倒着数，他们就懂了。

常有人说，倒计时就是他在这部电影里发明的。做火箭的那批德国人看过它，后来有人去了美国，把倒着数也带了过去。

好故事。不过先别急着信“发明”这两个字。

## 往前翻

往前翻三十二年，一八九七年，英国人乔治·格里菲斯写过一篇小说，要拿大炮打一颗冲着地球来的彗星。十年后他把它写成了长篇，我读的是长篇。到了点火的时候，主角开始数：

> Nine—eight—seven—six—five—four—three—two—Now!

九到二，没有一，一的位置上是“现在”。跟电影里那张字幕说的是同一句话。

再往前，一八八九年，儒勒·凡尔纳让人在乞力马扎罗山里挖了一门大炮，想把地轴轰正。先按分钟倒着数，午夜差五分，差四分，差三分；再按秒：

> Plus que vingt secondes! Plus que dix! Plus que cinq! Plus qu’une!…

只剩二十秒，只剩十秒，只剩五秒，只剩一秒。开火。

我本来翻到这里就想收工了。可是凡尔纳还有一门更有名的大炮，《从地球到月球》里的那门，一八六五年的。同一伙人，同样是盯着表按电钮，我去翻了那一页：

> Trente-cinq! trente-six! trente-sept! trente-huit! trente-neuf! quarante! Feu!!!

三十五，三十六，三十七，三十八，三十九，四十，开火。

**正着数的。**

凡尔纳自己大概也知道这样数会让人摸不着头脑，所以前面先交代了一句：离出发只剩不到四十秒。你得先知道四十是头，三十九才吓人。二十四年后他再放一炮，就不用交代了。

## 河边

也是一八六五年，有个美国人出了一本讲剑桥大学的书，里面写到学生赛艇。发令之前有一分钟，每条船都有个朋友在岸上掐着秒表，替船上的人报时。书里是这么记的：

“过了四分之一分钟。”桨手坐稳，把最后一件外套扔上岸。“过了半分钟。”船都到了河中间。然后，“还剩十五秒”。

> Ten, nine, eight, seven, six, five, four, three, two, one,—gun

我把这一段来回看了几遍。同一群人，同一块表，同一分钟。前一半说的是过了多少，后一半说的是还剩多少。

中间没有人宣布换个数法。前半分钟还能理一理座位，扔一扔外套，那时候时间是用来花的。到了后半分钟，它就只能用来等了。

这不像是谁发明的，更像是等的人自己会拐的一个弯。朗大概也没有发明它，他是让全世界都看见了。

## 广场

那跨年呢？跨年的倒数，比我以为的年轻得多。

纽约时报广场的球，从一九〇七年的最后一夜就开始落了。底下的人热闹归热闹，就是不数。历史学家亚历克西斯·麦克罗森去听了存下来的广播录音。一九五七年的最后几秒，播音员本·格劳尔对着话筒数五、四、三、二、一，录音里人群闹成一片，没有一个人跟他。

他在六十年代的电视上接着试，还是没人跟。

那些年里，大家听熟的倒数是另外两种。五十年代是原子弹试验，数完了，什么都没有了。一九六一年五月五日，美国人第一次把人送上太空，数完了，艾伦·谢泼德在上面报告：离地，时钟开始走了。

数到底，可以是完，也可以是开始。麦克罗森觉得，是火箭把倒数从炸弹手里接过来的。

等到一九七九年快来的那几秒，时报广场的人群才头一回自己数了起来。球落了七十来年，底下的人才开口。

## 没有人喊零

把这些倒数排在一起，会看见一件小事。

剑桥的河岸上，数到一，后面是枪响。凡尔纳数到一，后面是开火。格里菲斯连一都没数，直接是“现在”。朗的字幕，一后面是“现在”。格劳尔数到一，球落了。

没有人喊零。那个位置是空出来的，留给要来的东西。

五天以后也是这样。十，九，八，一直数到一，然后所有人都会把那个零忘掉，喊别的去。

<p class="muted">出处。凡尔纳两段据古登堡计划的法文本：《De la terre à la lune》（No. 799）第二十六章、《Sans dessus dessous》（No. 12533）第十八章；书中“差五分”等是分钟，“二十、十、五、一”才是秒。格里菲斯据《The World Peril of 1910》（No. 24764）；1897 年的短篇 The Great Crellin Comet 我没有读到，那里面怎么数，只见别人转述。赛艇一段据 William Everett《On the Cam》（1865）第六讲，archive.org 扫描本的识别文字。电影字幕、首映日和朗的话据《Forschung &amp; Lehre》2019 年的文章，影片本身我没有逐张核对，别处也有说从十数起或从六数起的。跨年部分据麦克罗森发表在 Smithsonian 网站上的文章；她在另一次采访里说的是“一九七八年”，那一夜正好横跨两年，说的应该是同一回。</p>
