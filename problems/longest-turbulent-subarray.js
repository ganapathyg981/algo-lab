/* Longest Turbulent Subarray: extend the run while the direction keeps flipping, restart when it does not. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ arr }, L) {
    const D = L('dir', 'direction'), LEN = L('len', 'length');
    const a = arr.slice();
    const n = a.length;
    const r = recorder(['Scan']);
    let best = 1, len = 1, prev = 0, bestRange = [0, 0];
    const word = d => (d > 0 ? 'up' : d < 0 ? 'down' : 'flat');
    const show = d => (d > 0 ? '+1 (up)' : d < 0 ? '-1 (down)' : '0 (flat)');
    const list = (l, h) => a.slice(l, h + 1).join(', ');

    const views = (i, o = {}) => {
      const marks = {};
      const s = i != null ? Math.min(i, n - 1) - len + 1 : 0;
      for (let k = 0; k < n; k++) if (i != null && k < s) marks[k] = 'dim';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'arr', items: a, marks,
          pointers: { i: i != null && i < n ? i : null },
          window: o.win || (i != null ? [s, Math.min(i, n - 1)] : [0, 0]) },
        { type: 'vars', items: { [D]: o.dir != null ? show(o.dir) : '–', prev: show(prev), [LEN]: len, best }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> a block of neighbouring numbers is <b>turbulent</b> when it zigzags: up, down, up, down (or down, up, down, up), with no two steps in the same direction and no equal neighbours. Find the length of the longest turbulent block in [${a.join(', ')}]. A single number counts as length 1.</p>`
        + `<p><b>The plan:</b> testing every block is about n × n work. Instead walk once, comparing each number with the one before it. If the direction is the opposite of the last one, the zigzag grows by one. If not, the zigzag is broken and a new one starts right here.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>arr</code> is the list, with positions (indices) counted from 0. Pointer <code>i</code> will mark the number being compared with its left neighbour, and the shaded band covers the current zigzag. The chips: <code>${D}</code> is the direction of the newest step (+1 up, -1 down, 0 flat), <code>prev</code> is the direction of the step before it (0 at the start, meaning "none yet"), <code>${LEN}</code> is the length of the current zigzag and <code>best</code> the longest seen. Both start at 1, because one number alone is a zigzag.</p>`,
    });

    for (let i = 1; i < n; i++) {
      const dir = Math.sign(a[i] - a[i - 1]);
      const oldLen = len, oldPrev = prev, oldBest = best;
      let kind, say;
      if (dir === 0) {
        len = 1; kind = 'flat';
        say = `<p>${a[i]} equals its left neighbour, so the step is flat. <span class="no">Equal neighbours can never sit together in a zigzag</span>, so the run restarts with ${a[i]} alone.</p>`;
      } else if (dir === -prev) {
        len++; kind = 'flip';
        say = `<p>${a[i - 1]} to ${a[i]} goes ${word(dir)}, and the step before went ${word(oldPrev)}. <span class="eq">The direction flipped</span>, so the zigzag grows to [${list(i - len + 1, i)}].</p>`;
      } else {
        len = 2;
        if (prev === 0) {
          kind = 'first';
          say = `<p>${a[i - 1]} to ${a[i]} goes ${word(dir)}. ${i === 1 ? 'There is no earlier step to compare with' : 'The step before was flat, which no zigzag can contain'} (<code>prev</code> is 0), so these two numbers start a zigzag of length 2.</p>`;
        } else {
          kind = 'same';
          say = `<p>${a[i - 1]} to ${a[i]} goes ${word(dir)}, and the step before also went ${word(oldPrev)}. <span class="no">Two steps the same way break the zigzag.</span> The pair [${a[i - 1]}, ${a[i]}] is still a zigzag on its own, so a new run of length 2 starts at index ${i - 1}.</p>`;
        }
      }
      prev = dir;
      best = Math.max(best, len);
      if (best > oldBest) bestRange = [i - len + 1, i];
      const firstStep = i === 1
        ? L(`<p><code>Integer.signum</code> turns a number into its sign: 1 if it is positive, -1 if negative, 0 if zero. Here it turns the difference between the two neighbours into a direction.</p>`,
          `<p>A comparison such as <code>arr[i] &gt; arr[i - 1]</code> gives <code>True</code> or <code>False</code>, and in arithmetic Python counts <code>True</code> as 1 and <code>False</code> as 0. So "is it bigger" minus "is it smaller" is 1 for a step up, -1 for a step down and 0 for equal neighbours.</p>`) : '';
      const lineSet = kind === 'flat' ? [3, 4, 5, 8, 9] : kind === 'flip' ? [3, 4, 5, 6, 8, 9] : [3, 4, 5, 6, 7, 8, 9];
      const b01 = v => (v ? 'True' : 'False');
      const neg = v => (v < 0 ? `(${v})` : v);
      const calcLen = kind === 'flat' ? `${D} = 0  →  ${LEN} = <b>1</b>`
        : kind === 'flip' ? `${D} = ${dir}, -prev = ${-oldPrev}: equal  →  ${LEN} = ${oldLen} + 1 = <b>${len}</b>`
          : `${D} = ${dir}, -prev = ${oldPrev === 0 ? 0 : -oldPrev}: different  →  ${LEN} = <b>2</b>`;
      r.step({
        lines: lineSet,
        views: views(i, { dir, marks: { [i]: 'cur', [i - 1]: 'read' }, hot: best > oldBest ? [D, LEN, 'best'] : [D, LEN] }),
        html: `<div class="calc">${L(`dir = signum(arr[${i}] − arr[${i - 1}]) = signum(${a[i]} − ${a[i - 1] < 0 ? `(${a[i - 1]})` : a[i - 1]})`, `direction = (${neg(a[i])} &gt; ${neg(a[i - 1])}) - (${neg(a[i])} &lt; ${neg(a[i - 1])}) = ${b01(a[i] > a[i - 1])} - ${b01(a[i] < a[i - 1])}`)} = <b>${dir}</b></div>${say}`
          + `<div class="calc">${calcLen}</div><div class="calc">prev = ${D} = <b>${dir}</b>, remembered for the next comparison</div><div class="calc">best = max(${oldBest}, ${len}) = <b>${best}</b>  ${best > oldBest ? '<span class="eq">new longest</span>' : '<span class="rd">best stays</span>'}</div>${firstStep}`,
      });
    }

    const m = {};
    for (let k = 0; k < n; k++) m[k] = k >= bestRange[0] && k <= bestRange[1] ? 'match' : 'dim';
    r.step({
      lines: [3, 11], views: views(n, { marks: m, win: bestRange }), done: true,
      answer: { label: 'Longest turbulent length', text: best },
      html: `<p>${n === 1 ? 'There is only one number, so the loop never runs.' : L(`<code>i</code> is now ${n}, the length of the list, so the loop has ended.`, `<code>range(1, len(arr))</code> has given its last index, ${n - 1}, so the loop has ended.`)} <span class="eq">Return best = ${best}</span>: the block [${list(bestRange[0], bestRange[1])}], shown in green.</p>`
        + `<p>This is a greedy method: at each number it takes the choice that looks best right now (grow the zigzag whenever the rule allows, restart only when it breaks) and never goes back. That is safe because a zigzag that breaks at some spot cannot be repaired by choosing an earlier start: every block that contains that spot is broken too. So the longest zigzag ending at each index is exactly the run being tracked, and <code>best</code> saw them all.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-turbulent-subarray',
    category: 'Greedy',
    title: 'Longest Turbulent Subarray',
    subtitle: 'Grow the zigzag while the direction keeps flipping',
    goal: 'Find the length of the longest block of neighbouring numbers that keeps alternating up, down, up, down.',
    complexity: 'O(n) time · O(1) space',
    idea: 'A turbulent block zigzags: each step between neighbours goes the opposite way to the step before, and no neighbours are equal. Checking every block is O(n²). One pass is enough: compare each number with its left neighbour, grow the current zigzag when the direction flips, and restart it when it does not.',
    insight: both(`<span class="k">dir = sign of arr[i] − arr[i-1]   (+1 up, -1 down, 0 flat)</span>
dir == 0      <span class="k">→ len = 1   (equal neighbours)</span>
dir == -prev  <span class="k">→ len++     (direction flipped)</span>
otherwise     <span class="k">→ len = 2   (new zigzag from this pair)</span>`,
      `<span class="k">direction = sign of arr[i] − arr[i-1]   (+1 up, -1 down, 0 flat)</span>
direction == 0      <span class="k">→ length = 1    (equal neighbours)</span>
direction == -prev  <span class="k">→ length += 1   (direction flipped)</span>
otherwise           <span class="k">→ length = 2    (new zigzag from this pair)</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int maxTurbulenceSize(int[] arr) {',
        '    int best = 1, len = 1, prev = 0;',
        '    for (int i = 1; i < arr.length; i++) {',
        '        int dir = Integer.signum(arr[i] - arr[i - 1]);',
        '        if (dir == 0) len = 1;',
        '        else if (dir == -prev) len++;',
        '        else len = 2;',
        '        prev = dir;',
        '        best = Math.max(best, len);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (0 to 99, up to 10)', type: 'ints', max: 10, min: 1, lo: 0, hi: 99, value: [9, 4, 2, 10, 7, 8, 8, 1, 9] },
    ],
    presets: [
      { label: 'zigzag in the middle', values: { arr: [9, 4, 2, 10, 7, 8, 8, 1, 9] } },
      { label: 'always rising', values: { arr: [4, 8, 12, 16] } },
      { label: 'all equal', values: { arr: [7, 7, 7] } },
      { label: 'single number', values: { arr: [42] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number at index i' },
      { tone: 'read', label: 'comparing: its left neighbour' },
      { tone: 'match', label: 'accepted: the longest turbulent block' },
      { tone: 'dim', label: 'not in play: numbers left of the current zigzag' },
      { label: both('shaded band = the current zigzag, whose length is len', 'shaded band = the current zigzag, and length counts its numbers') },
    ],
    answerHint: 'Not decided yet',
    openAt: 5,
    build,
  });
})();
