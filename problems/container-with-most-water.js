/* Container With Most Water: two pointers from both ends, always drop the shorter bar. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ heights }, L) {
    const h = heights.slice(), n = h.length;
    if (n < 2) throw new Error('Give at least two bars.');
    const r = recorder(['Search']);
    let l = 0, hi = n - 1, best = 0, bestPair = null;
    const dim = {};
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;

    /* c = { width, level, area, hot } */
    const views = (c, extra) => {
      c = c || {};
      const bm = bestPair ? { [bestPair[0]]: 'match', [bestPair[1]]: 'match' } : {};
      return [
        { type: 'array', kind: 'bars', label: 'heights', items: h, marks: { ...dim, ...bm, ...extra },
          pointers: { l, r: hi }, window: l < hi ? [l, hi] : undefined },
        { type: 'vars', items: [['width', c.width ?? '–'], ['water level', c.level ?? '–'], ['area', c.area ?? '–'],
          ['best', bestPair ? `${best} (bars ${bestPair[0]} and ${bestPair[1]})` : best]], hot: c.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> each bar is a wall. Pick two walls so that the space between them holds the most water, and report that amount.</p>`
        + `<p><b>The plan:</b> trying every pair of walls takes about n² checks. Instead, start with the two outermost walls, the widest container there is, and keep dropping whichever of the two walls is shorter.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> each bar in <code>heights</code> is one wall, a taller bar is a taller wall, and the numbers under the bars are positions (indices) counted from 0. <code>l</code> and <code>r</code> are pointers, markers on the two walls being tried, and the shaded band between them is where the water would sit. The chips show the <code>width</code> of that container, its <code>water level</code>, its <code>area</code> (the amount of water), and <code>best</code>, the largest area seen so far.</p>`,
    });

    let saidArea = false, saidDrop = false, saidTie = false;
    while (l < hi) {
      const width = hi - l, level = Math.min(h[l], h[hi]), area = width * level;
      const better = area > best;
      const prev = best;
      if (better) { best = area; bestPair = [l, hi]; }
      const calc = `<div class="calc">area = (r − l) × min(heights[l], heights[r]) = (${hi} − ${l}) × min(${h[l]}, ${h[hi]}) = ${width} × ${level} = <b>${area}</b></div>`;
      r.step({
        routine: !better && repeat('nobetter'), recap: `walls ${l} and ${hi} hold ${width} × ${level} = ${area}, not more than best ${prev}`,
        lines: [4, 5, 6], views: views({ width, level, area: `${width} × ${level} = ${area}`, hot: better ? ['area', 'best'] : ['area'] },
          better ? {} : { [l]: 'read', [hi]: 'read' }),
        answer: { label: 'Most water', text: best },
        html: (saidArea ? `<p>Measure the container between wall ${l} (height ${h[l]}) and wall ${hi} (height ${h[hi]}).</p>`
          : `<p>Measure the container between wall ${l} (height ${h[l]}) and wall ${hi} (height ${h[hi]}). The water fills the shaded band: it is <code>r − l</code> = ${width} wide, and it can only rise to the <b>shorter</b> wall, ${level}, because anything higher spills over that wall. <code>${L('Math.min', 'min')}</code> picks the smaller of two numbers.</p>`)
          + calc
          + (better ? `<p><span class="eq">${area} beats the best so far (${prev}).</span> <code>${L('Math.max', 'max')}</code> keeps the larger of the two, so <code>best = ${area}</code>.</p>`
            : `<p>${area} ${area === prev ? 'does not beat' : 'is less than'} the best so far, ${prev}, so <code>best</code> stays ${prev}.</p>`),
      });
      saidArea = true;
      const tie = h[l] === h[hi];
      if (h[l] <= h[hi]) {
        const v = h[l], at = l;
        dim[l] = 'dim';
        l++;
        const why = saidDrop
          ? `Every other container using wall ${at} is narrower and no higher than ${v}, so it cannot beat ${area}.`
          : `Why is that safe? Wall ${at} was just paired with the farthest wall still in play. Any other partner would be closer, so the container would be narrower, and the water could still rise no higher than ${v}. So wall ${at} can never do better than the ${area} just measured, and it can be dropped for good.`;
        r.step({
          routine: !(tie && !saidTie) && repeat('left'), recap: `wall ${at} (height ${v}) was the shorter one and was dropped, l moved to index ${l}`,
          lines: [7], views: views({}, {}),
          html: (tie ? `<p>Both walls are ${v} high. ${saidTie ? '' : `Neither can do better with another partner, so either may go; the <code>&lt;=</code> in the code picks the left one. `}Drop wall ${at}: <code>l</code> moves right to index ${l}.</p>`
            : `<p>Wall ${at} (height ${v}) is shorter than wall ${hi} (height ${h[hi]}). Drop the shorter one: <code>l</code> moves right to index ${l}.</p>`)
            + `<p>${why}</p>` + (l === hi ? `<p><code>l</code> and <code>r</code> are now on the same wall, so no container is left to measure.</p>` : ''),
        });
        if (tie) saidTie = true;
      } else {
        const v = h[hi], at = hi;
        dim[hi] = 'dim';
        hi--;
        const why = saidDrop
          ? `Every other container using wall ${at} is narrower and no higher than ${v}, so it cannot beat ${area}.`
          : `Why is that safe? Wall ${at} was just paired with the farthest wall still in play. Any other partner would be closer, so the container would be narrower, and the water could still rise no higher than ${v}. So wall ${at} can never do better than the ${area} just measured, and it can be dropped for good.`;
        r.step({
          routine: repeat('right'), recap: `wall ${at} (height ${v}) was the shorter one and was dropped, r moved to index ${hi}`,
          lines: [7, 8], views: views({}, {}),
          html: `<p>Wall ${at} (height ${v}) is shorter than wall ${l} (height ${h[l]}). Drop the shorter one: <code>r</code> moves left to index ${hi}.</p><p>${why}</p>`
            + (l === hi ? `<p><code>l</code> and <code>r</code> are now on the same wall, so no container is left to measure.</p>` : ''),
        });
      }
      saidDrop = true;
    }
    r.step({
      lines: [10], views: views({}), done: true, answer: { label: 'Most water', text: best },
      html: `<p><span class="eq">The most water is ${best}</span>, held between walls ${bestPair ? `${bestPair[0]} and ${bestPair[1]} (heights ${h[bestPair[0]]} and ${h[bestPair[1]]}, ${bestPair[1] - bestPair[0]} apart)` : 'none: every container holds 0'}.</p><p>No pair was missed: a wall was only dropped after it had been measured with the farthest partner it could still have, which is the best that wall could ever do.</p>`,
    });
    return r.finish();
  }

  const insight = (inc, dec) => `area = (r − l) × min(heights[l], heights[r])
<span class="k">the shorter wall limits the water level</span>
heights[l] &lt;= heights[r]  <span class="k">→ drop the left wall: ${inc}</span>
otherwise                <span class="k">→ drop the right wall: ${dec}</span>`;

  AlgoLab.register({
    id: 'container-with-most-water',
    category: 'Two Pointers',
    title: 'Container With Most Water',
    subtitle: 'Start widest, always drop the shorter wall',
    goal: 'Pick two walls from a row of walls so that the space between them holds the most water.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Each number is the height of a wall; two walls and the ground form a container whose water is width × the shorter wall. Trying every pair takes n² checks. Start with the outermost walls and move the pointer on the shorter wall inward: that wall has already been measured at its widest, so it can never do better.',
    insight: both(insight('l++', 'r--'), insight('l += 1', 'r -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxArea(int[] heights) {',
        '    int l = 0, r = heights.length - 1;',
        '    int best = 0;',
        '    while (l < r) {',
        '        int area = (r - l) * Math.min(heights[l], heights[r]);',
        '        best = Math.max(best, area);',
        '        if (heights[l] <= heights[r]) l++;',
        '        else r--;',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'heights', label: 'heights (2 to 9)', type: 'ints', max: 9, min: 2, lo: 0, hi: 20, value: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
    ],
    presets: [
      { label: 'classic', values: { heights: [1, 8, 6, 2, 5, 4, 8, 3, 7] } },
      { label: 'rising walls', values: { heights: [1, 2, 3, 4, 5, 6] } },
      { label: 'equal walls', values: { heights: [5, 5, 5, 5] } },
      { label: 'two walls', values: { heights: [4, 9] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the two walls being measured' },
      { tone: 'match', label: 'accepted: the pair of walls that holds the most water so far' },
      { tone: 'dim', label: 'ruled out: a dropped wall that cannot do better' },
      { label: 'shaded band = where the water sits, between l and r' },
    ],
    answerHint: 'Nothing measured yet',
    openAt: 2,
    build,
  });
})();
