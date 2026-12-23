// 走廊里迎面让路：两个人各往自己的左或右让，让到同一个名字的那边就错开了。浏览器和 node 共用。
(function (root) {
  'use strict';

  // 错开一次，习惯往刚才那边挪多少；再笃定的人也留一点走神的余地
  var LEARN = 0.2, STRAY = 0.02;

  function person(habit) { return { right: habit, bump: 0 }; }   // right：往自己右边让的可能

  // 两个人碰面，一直让到错开为止，返回顶在一起几次。只有错开的那次会被记住
  function meet(a, b, random) {
    for (var bumps = 0; ; bumps++) {
      var side = random() < a.right;
      if (side !== random() < b.right) continue;
      [a, b].forEach(function (p) {
        p.right += LEARN * ((side ? 1 : 0) - p.right);
        p.right = Math.min(1 - STRAY, Math.max(STRAY, p.right));
        p.bump = bumps;
      });
      return bumps;
    }
  }

  function town(size, random) {
    var people = [];
    for (var i = 0; i < size; i++) people.push(person(0.5));
    return {
      people: people,
      // 随便两个人碰一次面
      step: function () {
        var i = Math.floor(random() * size), j = Math.floor(random() * (size - 1));
        return meet(people[i], people[j < i ? j : j + 1], random);
      },
      mean: function () { return people.reduce(function (s, p) { return s + p.right; }, 0) / size; },
      // 换掉 n 个人，新来的习惯正好相反
      swap: function (n) {
        var habit = this.mean() > 0.5 ? STRAY : 1 - STRAY, order = people.map(function (_, i) { return i; });
        for (var k = 0; k < n; k++) {
          var j = k + Math.floor(random() * (size - k)), t = order[k];
          order[k] = order[j]; order[j] = t;
          people[order[k]] = person(habit);
        }
      }
    };
  }

  var SETTLED = 0.95;   // 平均到这个数，就算全镇有了规矩
  var api = { person: person, meet: meet, town: town, SETTLED: SETTLED };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  hall(document.getElementById('sidestep-hall'));
  square(document.getElementById('sidestep-town'));

  // 走廊：读者自己挑左右，对面每次来一个没有习惯的人
  function hall(box) {
    if (!box) return;
    var me = box.querySelector('.ss-me'), other = box.querySelector('.ss-other');
    var said = box.querySelector('.ss-said'), score = box.querySelector('.ss-score');
    var buttons = box.querySelectorAll('button'), bumps = 0, passed = 0, total = 0, back = 0;

    // 各人的左右都是自己的：对面的人朝下走，他的右边在画面左侧
    function stand(right, theirRight) {
      me.style.left = right ? '70%' : '30%';
      other.style.left = theirRight ? '30%' : '70%';
    }

    function centre() { me.style.left = other.style.left = '50%'; }

    function tell() { score.textContent = '错开了 ' + passed + ' 个人，一共顶了 ' + total + ' 次。'; }

    function next() {
      box.classList.add('ss-fresh');
      box.classList.remove('ss-passing');
      centre();
      void box.offsetWidth;   // 先落位，再恢复过渡，免得下一个人倒着滑回来
      box.classList.remove('ss-fresh');
      bumps = 0;
      buttons.forEach(function (b) { b.disabled = false; });
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var right = b.value === 'right', theirRight = Math.random() < 0.5;
        clearTimeout(back);
        stand(right, theirRight);
        var theirs = '对面往自己的' + (theirRight ? '右' : '左') + '边让';
        if (right !== theirRight) {
          bumps++; total++;
          said.textContent = theirs + '。又面对面了' + (bumps > 1 ? '，第 ' + bumps + ' 次。' : '。');
          tell();
          back = setTimeout(centre, 450);   // 退回中间再来，不然连着让同一边时看不出动过
          return;
        }
        passed++;
        said.textContent = theirs + '。错开了。';
        tell();
        buttons.forEach(function (x) { x.disabled = true; });
        box.classList.add('ss-passing');
        setTimeout(next, 1100);
      });
    });
    box.hidden = false;
  }

  // 镇子：一百个人随便碰面，看习惯怎么长出来
  function square(box) {
    if (!box) return;
    var SIZE = 100, PER_FRAME = 8, WINDOW = 100;
    var dots = box.querySelector('.ss-dots'), run = box.querySelector('.ss-run');
    var said = box.querySelector('.ss-said'), score = box.querySelector('.ss-score');
    var swaps = box.querySelectorAll('[data-swap]');
    var place, meetings, recent, jam, running = false, frame = 0;
    for (var i = 0; i < SIZE; i++) dots.appendChild(document.createElement('i'));

    function draw() {
      place.people.forEach(function (p, i) {
        var d = dots.children[i], sure = Math.abs(p.right - 0.5) * 2;
        d.style.background = p.right > 0.5 ? 'var(--ss-right)' : 'var(--ss-left)';
        d.style.opacity = 0.15 + 0.85 * sure;
      });
      var mean = place.mean(), settled = Math.abs(mean - 0.5) > SETTLED - 0.5;
      swaps.forEach(function (b) { b.disabled = !settled; });   // 镇子有了规矩，才谈得上反着走
      var right = place.people.filter(function (p) { return p.right > 0.5; }).length;
      said.textContent = !meetings ? '一百个人，谁都没有习惯。'
        : settled ? '全镇靠' + (mean > 0.5 ? '右' : '左') + '。'
        : '偏右的 ' + right + ' 个，其余 ' + (SIZE - right) + ' 个。';
      score.textContent = '碰面 ' + meetings + ' 次' + (recent.length === WINDOW
        ? '，最近一百次里顶了 ' + recent.reduce(function (s, b) { return s + b; }, 0) + ' 下。' : '。')
        // 换人后最堵的一阵转眼就过去，把头一百次的数留在屏幕上
        + (jam && jam.met === WINDOW ? '换人后的头一百次，顶了 ' + jam.bumps + ' 下。' : '');
    }

    function tick() {
      for (var k = 0; k < PER_FRAME; k++) {
        var bumps = place.step();
        recent.push(bumps);
        if (jam && jam.met < WINDOW) { jam.met++; jam.bumps += bumps; }
        if (recent.length > WINDOW) recent.shift();
        meetings++;
      }
      draw();
      frame = requestAnimationFrame(tick);
    }

    function go(on) {
      running = on;
      cancelAnimationFrame(frame);
      if (on) frame = requestAnimationFrame(tick);
      run.textContent = on ? '停一下' : '走起来';
    }

    function reset() { place = town(SIZE, Math.random); meetings = 0; recent = []; jam = null; draw(); }

    run.addEventListener('click', function () { go(!running); });
    box.querySelector('.ss-again').addEventListener('click', function () { reset(); go(true); });
    swaps.forEach(function (b) {
      b.addEventListener('click', function () { place.swap(+b.dataset.swap); recent = []; jam = { met: 0, bumps: 0 }; draw(); });
    });
    box.hidden = false;
    reset();
  }
})(this);
