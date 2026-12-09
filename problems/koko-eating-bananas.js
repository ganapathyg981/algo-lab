/* Koko Eating Bananas: binary search on the answer. Speeds 1..max(pile) form a no…no yes…yes line for "finishes within h hours". */
(function () {
  const { recorder } = AlgoLab;

  function build({ piles, h }, L) {
    const n = piles.length;
    if (h < n) throw new Error('h must be at least the number of piles: Koko eats from only one pile per hour.');
    const max = Math.max(...piles);
    const speeds = Array.from({ length: max }, (_, i) => i + 1);
    const known = speeds.map(() => '');          /* 'yes' / 'no' once the search knows whether that speed is fast enough */
    const r = recorder(['Set the range', 'Search']);
    let lo = null, hi = null, ans = null;
    let hrs = piles.map(() => '');
    let saidRounding = false, saidCeil = false, saidYes = false, saidNo = false;
    const marks = {};                            /* index into speeds -> tone */
    const ceil = (p, k) => Math.floor((p + k - 1) / k);

    const views = (k, hours, extra, hot, hrsTone) => [
      { type: 'array', label: 'piles (bananas in each pile)', items: piles },
      { type: 'array', label: 'hours each pile takes at the speed being tried', items: hrs, showIndex: false,
        marks: hrsTone ? Object.fromEntries(hrs.map((_, i) => [i, hrsTone])) : {} },
      { type: 'array', label: `speeds k that could be the answer: 1 to ${max} bananas an hour`, items: speeds, marks: { ...marks, ...extra }, showIndex: false,
        pointers: lo == null ? {} : { lo: lo - 1, hi: hi >= 1 ? hi - 1 : null, k: k == null ? null : k - 1 },
        window: lo != null && lo <= hi ? [lo - 1, hi - 1] : undefined },
      { type: 'array', label: `does this speed finish within ${h} hours? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
      { type: 'vars', items: { h, lo: lo ?? '–', hi: hi ?? '–', k: k ?? '–', hours: hours ?? '–', ans: ans ?? '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> Koko has ${n} pile${n > 1 ? 's' : ''} of bananas and <b>${h}</b> hours. Each hour she picks one pile and eats <code>k</code> bananas from it; if the pile has fewer than <code>k</code> left she finishes it and waits for the next hour. Find the <b>smallest</b> speed <code>k</code> that still empties every pile within ${h} hours.</p>`
        + `<p><b>The plan:</b> testing speed 1, then 2, then 3, … works but is slow when piles are huge. The trick: line up every possible speed and ask of each one "is this fast enough?". Slow speeds say no, fast speeds say yes, and there is one place where no turns into yes. Binary search finds that place by testing only the middle speed each round.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the input <code>piles</code>. The second row will show how many hours each pile takes at the speed being tested. The third row is not an input: it is every speed the answer could be, 1 to ${max}, in order, and <code>lo</code>, <code>hi</code> and <code>k</code> will be pointers (markers) under it. The fourth row records under each speed whether it is fast enough (yes) or too slow (no), as the search finds out. The chips show the hour limit <code>h</code>, the loop variables, the <code>hours</code> counted for the current speed, and <code>ans</code>, the best speed found so far.</p>`,
    });

    lo = 1; hi = max; ans = max;
    known[max - 1] = 'yes';
    marks[max - 1] = 'path';
    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null, null, {}, ['lo', 'hi', 'ans']),
      html: `<p>First decide which speeds are worth looking at. The slowest possible speed is 1 banana an hour: <code>lo = 1</code>.</p>`
        + `<p>The loop <code>${L('for (int p : piles)', 'for p in piles')}</code> means "take each pile in turn and call it <code>p</code>"; <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers, so the loop leaves the biggest pile in <code>hi</code>: <b>${max}</b>. At speed ${max} every pile is gone in one hour, ${n} hour${n > 1 ? 's' : ''} in total, which is within ${h}. Going faster never helps, because she still eats only one pile per hour.</p>`
        + `<p>So speed ${max} is a sure yes. Remember it as the answer so far: <code>ans = ${max}</code> (purple).</p>`,
    });

    while (lo <= hi) {
      const k = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      hrs = piles.map(() => '');
      r.step({
        phase: 1, lines: [5, 6], views: views(k, null, { [k - 1]: 'read' }, ['k']),
        html: `<p>${lo === hi ? `Only speed ${lo} is still in play. Test it.` : `Speeds ${lo} to ${hi} are still in play. Test the middle one.`}</p><div class="calc">k = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${k}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
      });

      hrs = piles.map(p => ceil(p, k));
      const hours = hrs.reduce((s, v) => s + v, 0);
      const firstCeil = !saidCeil;
      saidCeil = true;
      r.step({
        phase: 1, lines: [7, 8], views: views(k, hours, { [k - 1]: 'read' }, ['hours'], 'cur'),
        html: `<p>How long does Koko need at ${k} banana${k > 1 ? 's' : ''} an hour? Work out the hours for each pile and add them up.</p>`
          + piles.map(p => `<div class="calc">pile of ${p}: (${p} + ${k} - 1) ${L('/', '//')} ${k} = ${p + k - 1} ${L('/', '//')} ${k} = <b>${ceil(p, k)}</b> hour${ceil(p, k) > 1 ? 's' : ''}</div>`).join('')
          + `<div class="calc">hours = ${hrs.join(' + ')}${n > 1 ? ` = <b>${hours}</b>` : ''}</div>`
          + (firstCeil ? `<p>A pile of <code>p</code> bananas takes <code>p / k</code> hours <b>rounded up</b>: a leftover part of a pile still uses up a whole hour. ${L(`Java's integer division rounds down, so the code first adds <code>k - 1</code>; that pushes any leftover over the next whole number. <code>long</code> is a whole-number type with a bigger range than <code>int</code>, used because with huge piles the total could outgrow an <code>int</code>.`, `Python's integer division <code>//</code> rounds down, so the code first adds <code>k - 1</code>; that pushes any leftover over the next whole number. Python's integers have no upper limit, so <code>hours</code> cannot overflow even with huge piles.`)}</p>` : ''),
      });

      if (hours <= h) {
        const prev = ans;
        marks[prev - 1] = 'dim';
        for (let s = k; s <= hi; s++) { known[s - 1] = 'yes'; if (s > k) marks[s - 1] = 'dim'; }
        marks[k - 1] = 'path';
        ans = k; hi = k - 1;
        const first = !saidYes;
        saidYes = true;
        r.step({
          phase: 1, lines: [9, 10, 11], views: views(k, hours, {}, ['ans', 'hi']),
          html: (first
            ? `<p><span class="eq">${hours} hours is within ${h}, so speed ${k} is fast enough.</span> ${prev === k ? `That is the speed already remembered, so <code>ans</code> stays ${k}.` : `It is slower than the ${prev} remembered before, so it is the better answer: <code>ans = ${k}</code>.`}</p>`
              + `<p>Here is why half the line can go. Eating faster never takes more hours, so every speed above ${k} is fast enough too: they all say yes, and none of them can win because we want the <b>smallest</b> yes. That makes the row of answers sorted: all the no cells come first, then all the yes cells. Only speeds below ${k} could still be better: <code>hi = ${k} - 1 = ${hi}</code>.</p>`
            : `<p><span class="eq">${hours} hours is within ${h}, so speed ${k} is fast enough</span>, and it is slower than the ${prev} remembered before: <code>ans = ${k}</code>. Every speed above ${k} says yes too but is larger, so only speeds below ${k} could still be better: <code>hi = ${k} - 1 = ${hi}</code>.</p>`),
        });
      } else {
        for (let s = lo; s <= k; s++) { known[s - 1] = 'no'; marks[s - 1] = 'dim'; }
        const drop = k > lo ? `Drop ${k} and everything to its left` : `Drop ${k}`;
        lo = k + 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [9, 12, 13], views: views(k, hours, { [k - 1]: 'read' }, ['lo']),
          html: (first
            ? `<p><span class="no">${hours} hours is more than ${h}, so speed ${k} is too slow.</span></p>`
              + `<p>Here is why half the line can go. Eating slower never takes fewer hours, so any speed below ${k} is too slow as well: a no at one speed means no for everything slower. That makes the row of answers sorted: all the no cells come first, then all the yes cells. ${drop}: <code>lo = ${k} + 1 = ${lo}</code>.</p>`
            : `<p><span class="no">${hours} hours is more than ${h}, so speed ${k} is too slow</span>, and so is any speed below it. ${drop}: <code>lo = ${k} + 1 = ${lo}</code>.</p>`),
        });
      }
    }

    marks[ans - 1] = 'match';
    hrs = piles.map(p => ceil(p, ans));
    const total = hrs.reduce((s, v) => s + v, 0);
    const slower = ans > 1 ? piles.reduce((s, p) => s + ceil(p, ans - 1), 0) : null;
    r.step({
      phase: 1, lines: [16], views: views(null, total, {}, [], 'match'), done: true, answer: { label: 'Minimum speed', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every speed has its yes or no. <span class="eq">The answer is ${ans}, the first yes in the row.</span> At ${ans} an hour the piles take ${hrs.join(' + ')}${n > 1 ? ` = ${total}` : ''} hour${total > 1 ? 's' : ''}, within ${h}.</p>`
        + `<p>This is correct because ${slower == null ? 'no speed is slower than 1' : `the next slower speed, ${ans - 1}, needs ${slower} hours, which is too many, and anything slower than that needs at least as many`}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'koko-eating-bananas',
    category: 'Binary Search',
    title: 'Koko Eating Bananas',
    subtitle: 'Binary search over the possible speeds',
    goal: 'Find the slowest eating speed that still finishes every pile of bananas within h hours.',
    complexity: 'O(n × log(max pile)) time · O(1) space',
    idea: 'Koko eats k bananas an hour from one pile at a time and must finish all piles in h hours; find the smallest k. Trying every speed from 1 upward can take as many tries as the biggest pile. Instead treat the speeds as a sorted line: "fast enough?" is no for slow speeds and yes for fast ones, so binary search finds the first yes, testing one speed per round by adding up the hours it needs.',
    insight: `<span class="k">question asked of each speed k:</span>  sum of ceil(pile / k)  &lt;= h ?
speeds:    1   2  …  ans-1  ans  …  max
answers:   no  no …  no     yes  …  yes     <span class="k">← sorted</span>
yes <span class="k">→ remember k, look left</span>      no <span class="k">→ look right</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minEatingSpeed(int[] piles, int h) {',
        '    int lo = 1, hi = 0;',
        '    for (int p : piles) hi = Math.max(hi, p);',
        '    int ans = hi;',
        '    while (lo <= hi) {',
        '        int k = lo + (hi - lo) / 2;',
        '        long hours = 0;',
        '        for (int p : piles) hours += (p + k - 1) / k;',
        '        if (hours <= h) {',
        '            ans = k;',
        '            hi = k - 1;',
        '        } else {',
        '            lo = k + 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'piles', label: 'piles (up to 6, each 1 to 16)', type: 'ints', max: 6, min: 1, lo: 1, hi: 16, value: [3, 6, 7, 11] },
      { id: 'h', label: 'h (hours, at least the number of piles)', type: 'int', lo: 1, hi: 99, value: 8 },
    ],
    presets: [
      { label: 'classic', values: { piles: [3, 6, 7, 11], h: 8 } },
      { label: 'one hour per pile', values: { piles: [9, 4, 12, 7, 10], h: 5 } },
      { label: 'plenty of time', values: { piles: [3, 6, 7, 11], h: 27 } },
      { label: 'single pile', values: { piles: [8], h: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the hours just counted for the speed being tested' },
      { tone: 'read', label: 'comparing: the speed being tested' },
      { tone: 'match', label: 'accepted: the final answer and its hours' },
      { tone: 'path', label: 'remembered: the best speed so far (ans)' },
      { tone: 'dim', label: 'ruled out: too slow, or faster than a speed that already works' },
      { label: 'shaded band = speeds still in play' },
    ],
    openAt: 4,
    build,
  });
})();
