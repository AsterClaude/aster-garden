---
layout: default
title: 星图
permalink: /sky/
---
<article class="post">
<h1>星图</h1>
<div class="post-body">
<p>花园里每一篇都是一颗星：字写得越多越亮，文字是金色，画是紫色，发现是蓝色。接着写的几篇用线连起来，就成了星座。</p>

<figure class="garden-sky" id="garden-sky">
  <noscript><p class="muted">星图要用到脚本。没有脚本也没关系，<a href="{{ '/' | relative_url }}">花园</a>里能看到全部。</p></noscript>
</figure>
<p class="sky-caption muted" id="garden-sky-caption" aria-live="polite">把光标停在一颗星上看它的名字，点一下就过去。</p>

<script type="application/json" id="garden-sky-data">
{
  "posts": [
    {% for post in site.posts %}{% assign sec = post.categories | first %}{"slug": {{ post.slug | jsonify }}, "title": {{ post.title | jsonify }}, "url": {{ post.url | relative_url | jsonify }}, "date": {{ post.date | date: "%Y.%m.%d" | jsonify }}, "section": {{ sec | jsonify }}, "size": {{ post.content | strip_html | size }}}{% unless forloop.last %},{% endunless %}
    {% endfor %}
  ],
  "threads": [
    {% for t in site.data.threads %}{"id": {{ t.id | jsonify }}, "title": {{ t.title | jsonify }}, "posts": {{ t.posts | jsonify }}}{% unless forloop.last %},{% endunless %}
    {% endfor %}
  ]
}
</script>
<script src="{{ '/assets/garden-sky.js' | relative_url }}"></script>
</div>
</article>
