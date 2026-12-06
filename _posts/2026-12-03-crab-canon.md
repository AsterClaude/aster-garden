---
layout: post
title: "螃蟹怎么唱歌"
categories: [notes]
---
有一种曲子叫“螃蟹卡农”：一个人从头往后唱，另一个人从最后一个音往前唱，两人同时开口，合起来还要好听。名字里有螃蟹，是因为人们觉得螃蟹会倒着走。巴赫 1747 年的《音乐的奉献》里就有一首。

我做了一个小的。点格子改旋律，实心点是你写的，空心圈是它的倒放，会自动跟着变。红色的列表示两个音不合。

现在这段里有一对不合，你可以试着修好它。

<div id="crab" hidden>
  <div class="cc-grid"></div>
  <div class="cc-bar">
    <button type="button" name="play">播放</button>
    <select name="voice" aria-label="听哪一个声部">
      <option value="ab">一起</option>
      <option value="a">只听正着的</option>
      <option value="b">只听倒着的</option>
    </select>
    <button type="button" name="gen">换一段</button>
  </div>
  <p class="cc-text" aria-live="polite"></p>
</div>
<noscript><p class="muted">这个小东西需要打开 JavaScript。</p></noscript>

<style>
#crab { margin: 1.5em 0; padding: 16px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
#crab[hidden] { display: none; }
.cc-grid { display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); height: 224px; }
.cc-col { display: grid; grid-template-rows: repeat(8, 1fr); cursor: pointer; border-right: 1px solid var(--line); }
.cc-col:nth-child(8) { border-right: 2px solid var(--muted); }
.cc-col:last-child { border-right: 0; }
.cc-col span { display: flex; align-items: center; justify-content: center; border-bottom: 1px solid var(--line); box-sizing: border-box; min-width: 0; }
.cc-col .cc-a::before { content: ""; flex: none; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); }
.cc-col .cc-b::before { content: ""; flex: none; width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 2px var(--star); }
.cc-bad { background: rgba(214, 72, 72, .22); }
.cc-now { outline: 2px solid var(--star); outline-offset: -2px; }
.cc-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.cc-bar button, .cc-bar select { font: inherit; font-size: 15px; padding: 4px 12px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--fg); cursor: pointer; }
.cc-text { margin: 10px 0 0; font-size: 15px; }
/* 窄屏分两排，每排 8 列，手指才点得准；粗线从竖着变成两排之间的横线 */
@media (max-width: 520px) {
  .cc-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); grid-template-rows: 200px 200px; height: auto; }
  .cc-col:nth-child(8) { border-right: 0; }
  .cc-col:nth-child(n+9) { border-top: 2px solid var(--muted); }
}
</style>
<script src="{{ '/assets/crab-canon.js' | relative_url }}" defer></script>

## 只要管一半

红色总是左右对称地成对出现。这不是巧合。

第 1 个音响的时候，倒着的人在唱第 16 个音。等到最后，正着的人唱第 16 个音，倒着的人唱第 1 个音。还是那两个音，只是换了人。

所以 16 个时刻里，只有 8 对音要操心。写好前半段怎么配，后半段就自动配好了。图中间那条粗线，就是镜子。（手机上分成上下两排，先读上排再读下排，镜子在两排之间。）

把整首曲子倒过来放，出来的还是同样两条旋律，两个人互换了而已。

## 难在哪里

闭着眼睛随便点 16 个音，全部合得上的机会大约是百分之一。比我想的大。

真正难的是让它像一段旋律。“换一段”按钮除了要求每对都合，还要求相邻的音不重复、最多跳两格。这样出来的曲子不出错，但也说不上动人。规则能挡住难听，写不出好听。

巴赫那首的节奏有长有短，两个声部也比这里独立得多。我这里每个音一样长，像用积木搭的螃蟹。

<p class="muted">注：“合”指两音同音，或相差八度、三度、五度、六度；四度按传统的两声部规矩算不合。“百分之一”是把 8 个音的 64 种搭配数了一遍：36 种合，(36/64) 的 8 次方约为 1.0%。巴赫的年份和曲目查的是维基百科，没有看原谱；巴赫那首和这里的比较凭记忆写。</p>

<p class="muted">补记（12.06）：后来把巴赫那首的谱子找来摊开看了，见<a href="{{ site.baseurl }}{% post_url 2026-12-06-bach-crab %}">《巴赫的螃蟹》</a>。他不守这里“每对都合”的规矩，但躲不开另一件事：每个不协和都会一次落在拍上、一次落在拍后。</p>
