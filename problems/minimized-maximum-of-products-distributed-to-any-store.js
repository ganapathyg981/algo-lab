/* Minimized Maximum of Products Distributed to Any Store: binary search on the answer. Caps 1..max(quantity) form a no…no yes…yes line for "fits in n stores". */
(function () {
  const { recorder } = AlgoLab;

  function build({ n, quantities }, L) {
    const t = quantities.length;
    if (n < t) throw new Error('n must be at least the number of product types: a store holds only one type.');
    const max = Math.max(...quantities);
    const caps = Array.from({ length: max }, (_, i) => i + 1);
    const known = caps.map(() => '');            /* 'yes' / 'no' once the search knows whether that cap fits in n stores */
    const r = recorder(['Set the range', 'Search']);
    let lo = null, hi = null, ans = null;
    let used = quantities.map(() => '');
    let saidRounding = false, saidCeil = false, saidYes = false, saidNo = false;
    const marks = {};                            /* index into caps -> tone */
    const ceil = (q, x) => Math.floor((q + x - 1) / x);
    const pl = (v, word) => `${v} ${word}${v === 1 ? '' : 's'}`;
    const DIV = L('/', '//');

    const views = (x, stores, extra, hot, usedTone) => [
      { type: 'array', label: 'quantities (how many products of each type)', items: quantities },
      { type: 'array', label: 'stores each type fills at the cap being tried', items: used, showIndex: false,
        marks: usedTone ? Object.fromEntries(used.map((_, i) => [i, usedTone])) : {} },
      { type: 'array', label: `caps x that could be the answer: 1 to ${max} products in one store`, items: caps, marks: { ...marks, ...extra }, showIndex: false,
        pointers: lo == null ? {} : { lo: lo - 1, hi: hi >= 1 ? hi - 1 : null, x: x == null ? null : x - 1 },
        window: lo != null && lo <= hi ? [lo - 1, hi - 1] : undefined },
      { type: 'array', label: `does this cap fit everything into ${pl(n, 'store')}? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
      { type: 'vars', items: { n, lo: lo ?? '–', hi: hi ?? '–', x: x ?? '–', stores: stores ?? '–', ans: ans ?? '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> there are <b>${pl(n, 'store')}</b> and ${pl(t, 'type')} of product, with [${quantities.join(', ')}] items of each. Every item must go to a store, and a store may hold items of <b>one type only</b> (some stores may stay empty). Hand them out so that the fullest store holds as few items as possible, and report that number.</p>`
        + `<p><b>The plan:</b> trying every way to share the products out is far too slow. The trick is to turn the question round: pick a cap <code>x</code> and ask "if no store may hold more than <code>x</code> items, are ${n} stores enough?" That is easy to count. Small caps say no, big caps say yes, and binary search finds the place where no turns into yes by testing only the middle cap each round.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the input <code>quantities</code>. The second row will show how many stores each type fills at the cap being tested. The third row is not an input: it is every cap the answer could be, 1 to ${max}, in order, and <code>lo</code>, <code>hi</code> and <code>x</code> will be pointers (markers) under it. The fourth row records under each cap whether ${n} stores are enough (yes) or not (no), as the search finds out. The chips show <code>n</code>, the loop variables, the <code>stores</code> counted for the current cap, and <code>ans</code>, the best cap found so far.</p>`,
    });

    lo = 1; hi = max; ans = max;
    known[max - 1] = 'yes';
    marks[max - 1] = 'path';
    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null, null, {}, ['lo', 'hi', 'ans']),
      html: `<p>First decide which caps are worth looking at. The smallest cap that makes sense is 1 item per store: <code>lo = 1</code>.</p>`
        + `<p>The loop <code>${L('for (int q : quantities)', 'for q in quantities')}</code> means "take each type in turn and call its amount <code>q</code>"; <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers, so the loop leaves the biggest amount in <code>hi</code>: <b>${max}</b>. With a cap of ${max} every type fits in a single store, ${pl(t, 'store')} in total, and we have ${n}. A bigger cap never helps.</p>`
        + `<p>So cap ${max} is a sure yes. Remember it as the answer so far: <code>ans = ${max}</code> (purple).</p>`,
    });

    while (lo <= hi) {
      const x = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      used = quantities.map(() => '');
      r.step({
        phase: 1, lines: [5, 6], views: views(x, null, { [x - 1]: 'read' }, ['x']),
        html: `<p>${lo === hi ? `Only cap ${lo} is still in play. Test it.` : `Caps ${lo} to ${hi} are still in play. Test the middle one.`}</p><div class="calc">${L(`x = ${lo} + (${hi} - ${lo}) / 2`, `x = (${lo} + ${hi}) // 2`)} = <b>${x}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${x}.</p>`) : ''),
      });

      used = quantities.map(q => ceil(q, x));
      const stores = used.reduce((s, v) => s + v, 0);
      const firstCeil = !saidCeil;
      saidCeil = true;
      r.step({
        phase: 1, lines: [7, 8], views: views(x, stores, { [x - 1]: 'read' }, ['stores'], 'cur'),
        html: `<p>How many stores are needed if none may hold more than ${pl(x, 'item')}? Work it out type by type and add up.</p>`
          + quantities.map(q => `<div class="calc">${q} items: (${q} + ${x} - 1) ${DIV} ${x} = ${q + x - 1} ${DIV} ${x} = <b>${ceil(q, x)}</b> ${ceil(q, x) === 1 ? 'store' : 'stores'}</div>`).join('')
          + `<div class="calc">stores = ${used.join(' + ')}${t > 1 ? ` = <b>${stores}</b>` : ''}</div>`
          + (firstCeil ? `<p>A type with <code>q</code> items fills <code>q / x</code> stores <b>rounded up</b>: a few leftover items still take a whole store, because types cannot share one. ${L('Java\'s integer division rounds down, so the code first adds <code>x - 1</code>; that pushes any leftover over the next whole number. <code>long</code> is a whole-number type with a bigger range than <code>int</code>, used because the total could outgrow an <code>int</code>.',
            'The code divides with <code>//</code>, Python\'s integer division, which rounds down. So it first adds <code>x - 1</code>; that pushes any leftover over the next whole number.')}</p>` : ''),
      });

      if (stores <= n) {
        const prev = ans;
        marks[prev - 1] = 'dim';
        for (let s = x; s <= hi; s++) { known[s - 1] = 'yes'; if (s > x) marks[s - 1] = 'dim'; }
        marks[x - 1] = 'path';
        ans = x; hi = x - 1;
        const first = !saidYes;
        saidYes = true;
        r.step({
          phase: 1, lines: [9, 10, 11], views: views(x, stores, {}, ['ans', 'hi']),
          html: (first
            ? `<p><span class="eq">${pl(stores, 'store')} needed and ${n} available, so cap ${x} works.</span> ${prev === x ? `That is the cap already remembered, so <code>ans</code> stays ${x}.` : `It is smaller than the ${prev} remembered before, so it is the better answer: <code>ans = ${x}</code>.`}</p>`
              + `<p>Here is why half the line can go. A bigger cap never needs more stores, so every cap above ${x} works too: they all say yes, and none of them can win because we want the <b>smallest</b> yes. That makes the row of answers sorted: all the no cells come first, then all the yes cells. Only caps below ${x} could still be better: <code>hi = ${x} - 1 = ${hi}</code>.</p>`
            : `<p><span class="eq">${pl(stores, 'store')} needed and ${n} available, so cap ${x} works</span>, and it is smaller than the ${prev} remembered before: <code>ans = ${x}</code>. Every cap above ${x} says yes too but is larger, so only caps below ${x} could still be better: <code>hi = ${x} - 1 = ${hi}</code>.</p>`),
        });
      } else {
        for (let s = lo; s <= x; s++) { known[s - 1] = 'no'; marks[s - 1] = 'dim'; }
        const drop = x > lo ? `Drop ${x} and everything to its left` : `Drop ${x}`;
        lo = x + 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [9, 12, 13], views: views(x, stores, { [x - 1]: 'read' }, ['lo']),
          html: (first
            ? `<p><span class="no">${pl(stores, 'store')} needed but only ${n} available, so cap ${x} is too small.</span></p>`
              + `<p>Here is why half the line can go. A smaller cap never needs fewer stores, so any cap below ${x} is too small as well: a no at one cap means no for everything smaller. That makes the row of answers sorted: all the no cells come first, then all the yes cells. ${drop}: <code>lo = ${x} + 1 = ${lo}</code>.</p>`
            : `<p><span class="no">${pl(stores, 'store')} needed but only ${n} available, so cap ${x} is too small</span>, and so is any cap below it. ${drop}: <code>lo = ${x} + 1 = ${lo}</code>.</p>`),
        });
      }
    }

    marks[ans - 1] = 'match';
    used = quantities.map(q => ceil(q, ans));
    const total = used.reduce((s, v) => s + v, 0);
    const smaller = ans > 1 ? quantities.reduce((s, q) => s + ceil(q, ans - 1), 0) : null;
    r.step({
      phase: 1, lines: [16], views: views(null, total, {}, [], 'match'), done: true, answer: { label: 'Smallest possible fullest store', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every cap has its yes or no. <span class="eq">The answer is ${ans}, the first yes in the row.</span> With at most ${ans} per store the types fill ${used.join(' + ')}${t > 1 ? ` = ${total}` : ''} ${total === 1 ? 'store' : 'stores'}, and ${n === 1 ? 'there is 1' : `there are ${n}`}.</p>`
        + `<p>This is correct because ${smaller == null ? 'a store holding anything holds at least 1 item' : `the next smaller cap, ${ans - 1}, needs ${pl(smaller, 'store')}, which is too many, and anything smaller than that needs at least as many`}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimized-maximum-of-products-distributed-to-any-store',
    category: 'Binary Search',
    title: 'Minimized Maximum of Products Distributed to Any Store',
    subtitle: 'Binary search over the cap per store',
    goal: 'Hand out products to stores, one product type per store, so that the fullest store holds as few items as possible.',
    complexity: 'O(types × log(max quantity)) time · O(1) space',
    idea: 'Every store takes items of one type only, and the fullest store should be as small as possible. Trying every way to share the items out is far too slow. Instead guess the cap per store: "are n stores enough at cap x?" is a quick sum, it says no for small x and yes for large x, so binary search finds the first yes.',
    insight: `<span class="k">question asked of each cap x:</span>  sum of ceil(quantity / x)  &lt;= n ?
caps:      1   2  …  ans-1  ans  …  max
answers:   no  no …  no     yes  …  yes     <span class="k">← sorted</span>
yes <span class="k">→ remember x, look left</span>      no <span class="k">→ look right</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minimizedMaximum(int n, int[] quantities) {',
        '    int lo = 1, hi = 0;',
        '    for (int q : quantities) hi = Math.max(hi, q);',
        '    int ans = hi;',
        '    while (lo <= hi) {',
        '        int x = lo + (hi - lo) / 2;',
        '        long stores = 0;',
        '        for (int q : quantities) stores += (q + x - 1) / x;',
        '        if (stores <= n) {',
        '            ans = x;',
        '            hi = x - 1;',
        '        } else {',
        '            lo = x + 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (stores, at least the number of types)', type: 'int', lo: 1, hi: 30, value: 6 },
      { id: 'quantities', label: 'quantities (up to 5 types, each 1 to 14)', type: 'ints', max: 5, min: 1, lo: 1, hi: 14, value: [11, 6] },
    ],
    presets: [
      { label: 'classic', values: { n: 6, quantities: [11, 6] } },
      { label: 'three types', values: { n: 7, quantities: [14, 10, 10] } },
      { label: 'one store per type', values: { n: 3, quantities: [4, 9, 6] } },
      { label: 'single store', values: { n: 1, quantities: [9] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the stores just counted for the cap being tested' },
      { tone: 'read', label: 'comparing: the cap being tested' },
      { tone: 'match', label: 'accepted: the final answer and its stores' },
      { tone: 'path', label: 'remembered: the best cap so far (ans)' },
      { tone: 'dim', label: 'ruled out: too small, or larger than a cap that already works' },
      { label: 'shaded band = caps still in play' },
    ],
    openAt: 4,
    build,
  });
})();
