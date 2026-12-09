/* Magnetic Force Between Two Balls: binary search on the answer. Gaps 1..(last - first) form a yes…yes no…no line for "m balls fit at least this far apart". */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ position, m }, L) {
    const n = position.length;
    if (new Set(position).size !== n) throw new Error('Every basket needs a different position.');
    if (m > n) throw new Error(`m must be at most the number of baskets (${n}).`);
    const pos = position.slice().sort((a, b) => a - b);
    const wasSorted = position.every((v, i) => v === pos[i]);
    const span = pos[n - 1] - pos[0];
    const gaps = Array.from({ length: span }, (_, i) => i + 1);
    const known = gaps.map(() => '');            /* 'yes' / 'no' once the search knows whether m balls fit at that gap */
    const r = recorder(['Sort and set the range', 'Search']);
    let lo = null, hi = null, ans = null;
    let balls = pos.map(() => '');
    let sorted = false;
    let saidRounding = false, saidGreedy = false, saidYes = false, saidNo = false;
    const marks = {};                            /* index into gaps -> tone */

    /* Greedy placement for gap d: first basket always, then every basket at least d after the last ball. */
    const place = d => {
      const taken = [0], notes = [];
      let last = pos[0];
      for (let i = 1; i < n; i++) {
        const far = pos[i] - last >= d;
        notes.push(`basket at ${pos[i]}: ${pos[i]} - ${last} = ${pos[i] - last} ${far ? '&gt;=' : '&lt;'} ${d} ${far ? `→ <b>ball ${taken.length + 1}</b>` : '→ too close, skip'}`);
        if (far) { taken.push(i); last = pos[i]; }
      }
      return { taken, notes };
    };
    const pl = (v, word) => `${v} ${word}${v === 1 ? '' : 's'}`;

    const views = (d, count, extra, hot, ballTone) => {
      const bm = {};
      if (ballTone) balls.forEach((b, i) => { if (b) bm[i] = ballTone; });
      return [
        { type: 'array', label: sorted ? 'position (basket positions, sorted)' : 'position (basket positions)', items: sorted ? pos : position, marks: bm },
        { type: 'array', label: 'balls placed at the gap being tried', items: balls, showIndex: false, marks: bm },
        { type: 'array', label: `gaps d that could be the answer: 1 to ${span}`, items: gaps, marks: { ...marks, ...extra }, showIndex: false,
          pointers: lo == null ? {} : { lo: lo <= span ? lo - 1 : null, hi: hi >= 1 ? hi - 1 : null, d: d == null ? null : d - 1 },
          window: lo != null && lo <= hi ? [lo - 1, hi - 1] : undefined },
        { type: 'array', label: `can ${m} balls sit at least this far apart? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
        { type: 'vars', items: { m, lo: lo ?? '–', hi: hi ?? '–', d: d ?? '–', count: count ?? '–', ans: ans ?? '–' }, hot: hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> ${n} baskets stand on a line at positions [${position.join(', ')}]. Put <b>${m} balls</b> into ${m} different baskets. Two balls pull on each other with a force equal to the distance between them. Look at the closest pair of balls: make that smallest distance as <b>large</b> as possible, and report it.</p>`
        + `<p><b>The plan:</b> trying every choice of ${m} baskets is far too slow. The trick is to turn the question round: pick a gap <code>d</code> and ask "can ${m} balls be placed so that every two are at least <code>d</code> apart?" One walk along the baskets answers that. Small gaps say yes, big gaps say no, and binary search finds the place where yes turns into no by testing only the middle gap each round.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the input <code>position</code>. The second row shows which baskets get a ball for the gap being tested. The third row is not an input: it is every gap the answer could be, 1 to ${span}, in order, and <code>lo</code>, <code>hi</code> and <code>d</code> will be pointers (markers) under it. The fourth row records under each gap whether ${m} balls fit (yes) or not (no), as the search finds out. The chips show <code>m</code>, the loop variables, the <code>count</code> of balls placed for the current gap, and <code>ans</code>, the best gap found so far.</p>`,
    });

    sorted = true; lo = 1; hi = span; ans = 0;
    r.step({
      phase: 0, lines: [2, 3, 4, 5], views: views(null, null, {}, ['lo', 'hi', 'ans']),
      html: `<p><code>${L('Arrays.sort(position)', 'position.sort()')}</code> puts the baskets in order from left to right${wasSorted ? ' (they already were)' : `: [${pos.join(', ')}]`}. Walking them in order is what makes the counting below simple.</p>`
        + `<p>Now decide which gaps are worth looking at. Positions are whole numbers and all different, so the smallest gap is <code>lo = 1</code>. No two balls can be further apart than the first and last basket: <code>hi = ${pos[n - 1]} - ${pos[0]} = ${span}</code>.</p>`
        + `<p><code>ans = 0</code> means "nothing found yet".</p>`,
    });

    while (lo <= hi) {
      const d = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      balls = pos.map(() => '');
      r.step({
        phase: 1, lines: [6, 7], views: views(d, null, { [d - 1]: 'read' }, ['d']),
        html: `<p>${lo === hi ? `Only gap ${lo} is still in play. Test it.` : `Gaps ${lo} to ${hi} are still in play. Test the middle one.`}</p><div class="calc">${L(`d = ${lo} + (${hi} - ${lo}) / 2`, `d = (${lo} + ${hi}) // 2`)} = <b>${d}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${d}.</p>`) : ''),
      });

      const { taken, notes } = place(d);
      const count = taken.length;
      taken.forEach((i, b) => { balls[i] = `ball ${b + 1}`; });
      const firstGreedy = !saidGreedy;
      saidGreedy = true;
      r.step({
        phase: 1, lines: [8, 9, 10, 11, 12], views: views(d, count, { [d - 1]: 'read' }, ['count'], 'cur'),
        html: `<p>How many balls fit if every two must be at least ${d} apart? Put ball 1 in the first basket, at ${pos[0]}, then walk right and drop a ball into every basket that is at least ${d} past the last ball.</p>`
          + notes.map(t => `<div class="calc">${t}</div>`).join('')
          + `<div class="calc">count = <b>${count}</b></div>`
          + (firstGreedy ? `<p>Why place each ball as early as possible? Taking the leftmost basket that is far enough leaves the most room for the balls still to come, so no other way of placing can fit more. <code>last</code> in the code is the position of the ball placed most recently.</p>` : ''),
      });

      if (count >= m) {
        if (ans >= 1) marks[ans - 1] = 'dim';
        const prev = ans;
        for (let s = lo; s <= d; s++) { known[s - 1] = 'yes'; if (s < d) marks[s - 1] = 'dim'; }
        marks[d - 1] = 'path';
        ans = d; lo = d + 1;
        const first = !saidYes;
        saidYes = true;
        const fit = count > m ? `${count} balls fit and only ${m} are needed` : `All ${m} balls fit`;
        r.step({
          phase: 1, lines: [15, 16, 17], views: views(d, count, {}, ['ans', 'lo'], 'cur'),
          html: (first
            ? `<p><span class="eq">${fit}, so gap ${d} works.</span> ${prev === 0 ? `It is the first gap that works: <code>ans = ${d}</code> (purple).` : `It is larger than the ${prev} remembered before, so it is the better answer: <code>ans = ${d}</code>.`}</p>`
              + `<p>Here is why half the line can go. Balls that are at least ${d} apart are also at least ${d > 1 ? d - 1 : d} apart, so every gap below ${d} works too: they all say yes, and none of them can win because we want the <b>largest</b> yes. That makes the row of answers sorted: all the yes cells come first, then all the no cells. Only gaps above ${d} could still be better: <code>lo = ${d} + 1 = ${lo}</code>.</p>`
            : `<p><span class="eq">${fit}, so gap ${d} works</span>, and it is larger than the ${prev} remembered before: <code>ans = ${d}</code>. Every gap below ${d} says yes too but is smaller, so only gaps above ${d} could still be better: <code>lo = ${d} + 1 = ${lo}</code>.</p>`),
        });
      } else {
        for (let s = d; s <= hi; s++) { known[s - 1] = 'no'; marks[s - 1] = 'dim'; }
        const drop = d < hi ? `Drop ${d} and everything to its right` : `Drop ${d}`;
        hi = d - 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [15, 18, 19], views: views(d, count, { [d - 1]: 'read' }, ['hi'], 'cur'),
          html: (first
            ? `<p><span class="no">Only ${pl(count, 'ball')} fit and ${m} are needed, so gap ${d} is too wide.</span></p>`
              + `<p>Here is why half the line can go. Asking for even more room can never fit more balls, so any gap above ${d} fails as well: a no at one gap means no for everything wider. That makes the row of answers sorted: all the yes cells come first, then all the no cells. ${drop}: <code>hi = ${d} - 1 = ${hi}</code>.</p>`
            : `<p><span class="no">Only ${pl(count, 'ball')} fit and ${m} are needed, so gap ${d} is too wide</span>, and so is any gap above it. ${drop}: <code>hi = ${d} - 1 = ${hi}</code>.</p>`),
        });
      }
    }

    marks[ans - 1] = 'match';
    const fin = place(ans).taken.slice(0, m);
    balls = pos.map(() => '');
    fin.forEach((i, b) => { balls[i] = `ball ${b + 1}`; });
    const dists = fin.slice(1).map((i, t) => pos[i] - pos[fin[t]]);
    const wider = ans < span ? place(ans + 1).taken.length : null;
    r.step({
      phase: 1, lines: [22], views: views(null, m, {}, [], 'match'), done: true, answer: { label: 'Largest minimum distance', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every gap has its yes or no. <span class="eq">The answer is ${ans}, the last yes in the row.</span> The green baskets, at ${fin.map(i => pos[i]).join(', ')}, hold the ${m} balls; neighbouring balls are ${dists.join(', ')} apart, and the smallest of those is ${Math.min(...dists)}.</p>`
        + `<p>This is correct because ${wider == null ? `no two baskets are more than ${span} apart` : `the next wider gap, ${ans + 1}, fits only ${pl(wider, 'ball')}, and anything wider fits no more than that`}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'magnetic-force-between-two-balls',
    category: 'Binary Search',
    title: 'Magnetic Force Between Two Balls',
    subtitle: 'Binary search over the gap between neighbouring balls',
    goal: 'Place m balls into baskets on a line so that the two closest balls are as far apart as possible.',
    complexity: both('O(n log n + n × log(span)) time · O(1) extra space', 'O(n log n + n × log(span)) time · O(n) extra space (the working memory of the sort)'),
    idea: 'Put m balls into baskets at given positions so that the smallest distance between any two balls is as large as possible. Trying every set of m baskets is far too slow. Instead guess the gap: "do m balls fit at least d apart?" is one left-to-right walk, it says yes for small d and no for large d, so binary search finds the last yes.',
    insight: `<span class="k">question asked of each gap d:</span>  walk the sorted baskets, place a ball whenever
                              position - last &gt;= d;  placed &gt;= m ?
gaps:      1    2   …  ans  ans+1  …  span
answers:   yes  yes …  yes  no     …  no      <span class="k">← sorted</span>
yes <span class="k">→ remember d, look right</span>      no <span class="k">→ look left</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxDistance(int[] position, int m) {',
        '    Arrays.sort(position);',
        '    int n = position.length;',
        '    int lo = 1, hi = position[n - 1] - position[0];',
        '    int ans = 0;',
        '    while (lo <= hi) {',
        '        int d = lo + (hi - lo) / 2;',
        '        int count = 1, last = position[0];',
        '        for (int i = 1; i < n; i++) {',
        '            if (position[i] - last >= d) {',
        '                count++;',
        '                last = position[i];',
        '            }',
        '        }',
        '        if (count >= m) {',
        '            ans = d;',
        '            lo = d + 1;',
        '        } else {',
        '            hi = d - 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'position', label: 'position (2 to 7 baskets, each 1 to 15, all different)', type: 'ints', max: 7, min: 2, lo: 1, hi: 15, value: [1, 2, 3, 4, 7] },
      { id: 'm', label: 'm (balls, 2 up to the number of baskets)', type: 'int', lo: 2, hi: 7, value: 3 },
    ],
    presets: [
      { label: 'classic', values: { position: [1, 2, 3, 4, 7], m: 3 } },
      { label: 'unsorted, two balls', values: { position: [5, 4, 3, 2, 1, 15], m: 2 } },
      { label: 'four balls', values: { position: [1, 2, 4, 8, 9, 13], m: 4 } },
      { label: 'a ball in every basket', values: { position: [1, 3, 6, 10], m: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the baskets that got a ball for the gap being tested' },
      { tone: 'read', label: 'comparing: the gap being tested' },
      { tone: 'match', label: 'accepted: the final answer and its balls' },
      { tone: 'path', label: 'remembered: the best gap so far (ans)' },
      { tone: 'dim', label: 'ruled out: too wide, or smaller than a gap that already works' },
      { label: 'shaded band = gaps still in play' },
    ],
    openAt: 4,
    build,
  });
})();
