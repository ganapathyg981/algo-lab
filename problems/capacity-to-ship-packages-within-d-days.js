/* Capacity to Ship Packages Within D Days: binary search on the answer. Capacities max(w)..sum(w) form a no…no yes…yes line. */
(function () {
  const { recorder } = AlgoLab;

  function build({ weights, days }, L) {
    const n = weights.length;
    const lo0 = Math.max(...weights), sum = weights.reduce((s, w) => s + w, 0);
    if (sum - lo0 > 17) throw new Error('Keep the packages lighter: the total weight minus the heaviest package can be at most 17, so the row of capacities fits on screen.');
    const caps = Array.from({ length: sum - lo0 + 1 }, (_, i) => lo0 + i);
    const known = caps.map(() => '');            /* 'yes' / 'no' once the search knows whether that capacity is enough */
    const ix = c => c - lo0;
    const r = recorder(['Set the range', 'Search']);
    let lo = null, hi = null, ans = null;
    let dayOf = weights.map(() => '');
    let saidRounding = false, saidYes = false, saidNo = false, walked = false;
    const marks = {};                            /* index into caps -> tone */

    /* Load the packages in order with capacity cap: returns the list of days, each a list of package indices. */
    const load = cap => {
      const groups = [[]];
      let cur = 0;
      weights.forEach((w, i) => {
        if (cur + w > cap) { groups.push([]); cur = 0; }
        cur += w;
        groups[groups.length - 1].push(i);
      });
      return groups;
    };
    const dayLine = (g, d) => `day ${d + 1}: ${g.map(i => weights[i]).join(' + ')}${g.length > 1 ? ` = <b>${g.reduce((s, i) => s + weights[i], 0)}</b>` : ''}`;

    const views = (cap, need, extra, hot, pkgMarks) => [
      { type: 'array', label: 'weights (packages, shipped in this order)', items: weights, marks: pkgMarks || {} },
      { type: 'array', label: 'day each package ships on, at the capacity being tried', items: dayOf, marks: pkgMarks || {}, showIndex: false },
      { type: 'array', label: `capacities that could be the answer: ${lo0} to ${sum}`, items: caps, marks: { ...marks, ...extra }, showIndex: false,
        pointers: lo == null ? {} : { lo: ix(lo), hi: hi >= lo0 ? ix(hi) : null, cap: cap == null ? null : ix(cap) },
        window: lo != null && lo <= hi ? [ix(lo), ix(hi)] : undefined },
      { type: 'array', label: `does this capacity ship everything within ${days} day${days > 1 ? 's' : ''}? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
      { type: 'vars', items: { days, lo: lo ?? '–', hi: hi ?? '–', cap: cap ?? '–', need: need ?? '–', ans: ans ?? '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> ${n} package${n > 1 ? 's' : ''} must be shipped in the order shown, within <b>${days}</b> day${days > 1 ? 's' : ''}. Each day the ship takes the next packages in line until one more would go over its weight limit, the <b>capacity</b>. Find the <b>smallest</b> capacity that still gets everything shipped in time.</p>`
        + `<p><b>The plan:</b> testing every capacity one by one is slow when the weights are large. The trick: line up every possible capacity and ask of each one "is this enough?". Small capacities say no, large ones say yes, and there is one place where no turns into yes. Binary search finds that place by testing only the middle capacity each round.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the input <code>weights</code>. The second row will show, under each package, which day it ships on at the capacity being tested. The third row is not an input: it is every capacity the answer could be, in order, and <code>lo</code>, <code>hi</code> and <code>cap</code> will be pointers (markers) under it. The fourth row records under each capacity whether it is enough (yes) or not (no), as the search finds out. The chips show the limit <code>days</code>, the loop variables, <code>need</code> (days used at the current capacity) and <code>ans</code>, the best capacity found so far.</p>`,
    });

    lo = lo0; hi = sum; ans = sum;
    known[ix(sum)] = 'yes';
    marks[ix(sum)] = 'path';
    r.step({
      phase: 0, lines: [2, 3, 4, 5, 6, 7], views: views(null, null, {}, ['lo', 'hi', 'ans']),
      html: `<p>First decide which capacities are worth looking at. The loop <code>${L('for (int w : weights)', 'for w in weights')}</code> means "take each package in turn and call its weight <code>w</code>"; <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
        + `<p>The ship must be able to carry the heaviest package, or that package never leaves: <code>lo = ${lo0}</code>. A ship that holds all the weight at once, ${weights.join(' + ')}${n > 1 ? ` = ${sum}` : ''}, sends everything on day 1, so nothing bigger is ever needed: <code>hi = ${sum}</code>.</p>`
        + `<p>Capacity ${sum} is a sure yes. Remember it as the answer so far: <code>ans = ${sum}</code> (purple).</p>`,
    });

    while (lo <= hi) {
      const cap = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      dayOf = weights.map(() => '');
      r.step({
        phase: 1, lines: [8, 9], views: views(cap, null, { [ix(cap)]: 'read' }, ['cap']),
        html: `<p>${lo === hi ? `Only capacity ${lo} is still in play. Test it.` : `Capacities ${lo} to ${hi} are still in play. Test the middle one.`}</p><div class="calc">cap = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${cap}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
      });

      const groups = load(cap), need = groups.length;
      if (!walked) {
        /* First capacity: watch the ship being loaded one day at a time. */
        walked = true;
        groups.forEach((g, d) => {
          g.forEach(i => { dayOf[i] = d + 1; });
          const pk = {};
          groups.slice(0, d).forEach(gg => gg.forEach(i => { pk[i] = 'done'; }));
          g.forEach(i => { pk[i] = 'cur'; });
          const total = g.reduce((s, i) => s + weights[i], 0);
          const nextI = g[g.length - 1] + 1, last = d === groups.length - 1;
          const tail = last
            ? `No packages are left, so the loading is finished: <code>need = ${d + 1}</code>.`
            : `The next package weighs ${weights[nextI]}, and ${total} + ${weights[nextI]} = ${total + weights[nextI]} is more than ${cap}, so it waits for a new day: <code>${L('need++', 'need += 1')}</code> makes <code>need = ${d + 2}</code> and <code>load</code> goes back to 0.`;
          r.step({
            phase: 1, lines: d === 0 ? [10, 11, 12, 16] : [11, 12, 13, 14, 16], views: views(cap, d + 1, { [ix(cap)]: 'read' }, ['need'], pk),
            html: (d === 0
              ? `<p>Load the ship with capacity ${cap}, the way the code does: <code>need</code> counts the days used (starting at 1) and <code>load</code> is the weight on board today. Take packages in order while they fit.</p>`
              : `<p>Day ${d + 1} starts with an empty ship.</p>`)
              + `<div class="calc">${dayLine(g, d)} ≤ ${cap}</div><p>${tail}</p>`,
          });
        });
      } else {
        groups.forEach((g, d) => g.forEach(i => { dayOf[i] = d + 1; }));
        const pk = Object.fromEntries(weights.map((_, i) => [i, 'cur']));
        r.step({
          phase: 1, lines: [10, 11, 12, 13, 14, 16], views: views(cap, need, { [ix(cap)]: 'read' }, ['need'], pk),
          html: `<p>Load the ship with capacity ${cap}: take packages in order, and start a new day whenever the next one would push the load over ${cap}.</p>`
            + groups.map((g, d) => `<div class="calc">${dayLine(g, d)}</div>`).join('')
            + `<p>That uses <code>need = ${need}</code> day${need > 1 ? 's' : ''}.</p>`,
        });
      }

      if (need <= days) {
        const prev = ans;
        marks[ix(prev)] = 'dim';
        for (let c = cap; c <= hi; c++) { known[ix(c)] = 'yes'; if (c > cap) marks[ix(c)] = 'dim'; }
        marks[ix(cap)] = 'path';
        ans = cap; hi = cap - 1;
        const first = !saidYes;
        saidYes = true;
        r.step({
          phase: 1, lines: [18, 19, 20], views: views(cap, need, {}, ['ans', 'hi']),
          html: (first
            ? `<p><span class="eq">${need} day${need > 1 ? 's' : ''} is within ${days}, so capacity ${cap} is enough.</span> ${prev === cap ? `That is the capacity already remembered, so <code>ans</code> stays ${cap}.` : `It is smaller than the ${prev} remembered before, so it is the better answer: <code>ans = ${cap}</code>.`}</p>`
              + `<p>Here is why half the line can go. A bigger ship never needs more days, so every capacity above ${cap} is enough too: they all say yes, and none of them can win because we want the <b>smallest</b> yes. That makes the row of answers sorted: all the no cells come first, then all the yes cells. Only capacities below ${cap} could still be better: <code>hi = ${cap} - 1 = ${hi}</code>.</p>`
            : `<p><span class="eq">${need} day${need > 1 ? 's' : ''} is within ${days}, so capacity ${cap} is enough</span>, and it is smaller than the ${prev} remembered before: <code>ans = ${cap}</code>. Every capacity above ${cap} says yes too but is larger, so only capacities below ${cap} could still be better: <code>hi = ${cap} - 1 = ${hi}</code>.</p>`),
        });
      } else {
        for (let c = lo; c <= cap; c++) { known[ix(c)] = 'no'; marks[ix(c)] = 'dim'; }
        const drop = cap > lo ? `Drop ${cap} and everything to its left` : `Drop ${cap}`;
        lo = cap + 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [18, 21, 22], views: views(cap, need, { [ix(cap)]: 'read' }, ['lo']),
          html: (first
            ? `<p><span class="no">${need} days is more than ${days}, so capacity ${cap} is not enough.</span></p>`
              + `<p>Here is why half the line can go. A smaller ship never needs fewer days, so any capacity below ${cap} fails as well: a no at one capacity means no for everything smaller. That makes the row of answers sorted: all the no cells come first, then all the yes cells. ${drop}: <code>lo = ${cap} + 1 = ${lo}</code>.</p>`
            : `<p><span class="no">${need} days is more than ${days}, so capacity ${cap} is not enough</span>, and neither is any capacity below it. ${drop}: <code>lo = ${cap} + 1 = ${lo}</code>.</p>`),
        });
      }
    }

    marks[ix(ans)] = 'match';
    const best = load(ans);
    best.forEach((g, d) => g.forEach(i => { dayOf[i] = d + 1; }));
    const smaller = ans > lo0 ? load(ans - 1).length : null;
    r.step({
      phase: 1, lines: [25], views: views(null, best.length, {}, [], Object.fromEntries(weights.map((_, i) => [i, 'match']))), done: true,
      answer: { label: 'Minimum capacity', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every capacity has its yes or no. <span class="eq">The answer is ${ans}, the first yes in the row.</span> With capacity ${ans} the packages ship in ${best.length} day${best.length > 1 ? 's' : ''}:</p>`
        + best.map((g, d) => `<div class="calc">${dayLine(g, d)}</div>`).join('')
        + `<p>This is correct because ${smaller == null ? `a ship smaller than ${ans} could not carry the heaviest package at all` : `the next smaller capacity, ${ans - 1}, needs ${smaller} days, which is too many, and anything smaller needs at least as many`}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'capacity-to-ship-packages-within-d-days',
    category: 'Binary Search',
    title: 'Capacity to Ship Packages Within D Days',
    subtitle: 'Binary search over the possible ship capacities',
    goal: 'Find the smallest weight limit for a ship that still delivers all packages, in order, within the given number of days.',
    complexity: 'O(n × log(sum of weights)) time · O(1) space',
    idea: 'Packages are shipped in order, each day up to the ship\'s capacity, and everything must leave within the given days; find the smallest capacity. Trying every capacity from the heaviest package upward can take as many tries as the total weight. Instead treat the capacities as a sorted line: "enough?" is no for small ships and yes for big ones, so binary search finds the first yes, testing one capacity per round by loading the ship day by day.',
    insight: `<span class="k">question asked of each capacity:</span>  days needed  &lt;= days ?
capacities: max(w) …  ans-1  ans  …  sum(w)
answers:    no     …  no     yes  …  yes     <span class="k">← sorted</span>
yes <span class="k">→ remember cap, look left</span>      no <span class="k">→ look right</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int shipWithinDays(int[] weights, int days) {',
        '    int lo = 0, hi = 0;',
        '    for (int w : weights) {',
        '        lo = Math.max(lo, w);',
        '        hi += w;',
        '    }',
        '    int ans = hi;',
        '    while (lo <= hi) {',
        '        int cap = lo + (hi - lo) / 2;',
        '        int need = 1, load = 0;',
        '        for (int w : weights) {',
        '            if (load + w > cap) {',
        '                need++;',
        '                load = 0;',
        '            }',
        '            load += w;',
        '        }',
        '        if (need <= days) {',
        '            ans = cap;',
        '            hi = cap - 1;',
        '        } else {',
        '            lo = cap + 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'weights', label: 'weights (up to 7, each 1 to 9)', type: 'ints', max: 7, min: 1, lo: 1, hi: 9, value: [3, 2, 2, 4, 1, 4] },
      { id: 'days', label: 'days', type: 'int', lo: 1, hi: 9, value: 3 },
    ],
    presets: [
      { label: 'classic', values: { weights: [3, 2, 2, 4, 1, 4], days: 3 } },
      { label: 'tight fit', values: { weights: [1, 2, 3, 1, 1], days: 4 } },
      { label: 'everything in one day', values: { weights: [2, 3, 4, 1], days: 1 } },
      { label: 'one package per day', values: { weights: [5, 2, 4, 1], days: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the packages being loaded' },
      { tone: 'read', label: 'comparing: the capacity being tested' },
      { tone: 'match', label: 'accepted: the final answer and its loading' },
      { tone: 'path', label: 'remembered: the best capacity so far (ans)' },
      { tone: 'done', label: 'finished: packages loaded on an earlier day' },
      { tone: 'dim', label: 'ruled out: not enough, or larger than a capacity that already works' },
      { label: 'shaded band = capacities still in play' },
    ],
    openAt: 4,
    build,
  });
})();
