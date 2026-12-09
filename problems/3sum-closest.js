/* 3Sum Closest: sort, fix the first number, squeeze two pointers, remember the sum nearest the target. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    if (nums.length < 3) throw new Error('Give at least three numbers.');
    const a = nums.slice().sort((x, y) => x - y), n = a.length;
    const r = recorder(['Sort', 'Search']);
    let best = null, bestAt = [0, 1, 2];
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const p = v => (v < 0 ? `(${v})` : `${v}`);
    const dist = v => Math.abs(v - target);
    const SUM = L('sum', 'total');   /* the variable holding the sum: sum in Java, total in Python */
    const soFar = () => (best == null ? undefined : { label: 'Closest sum so far', text: `${best} (${dist(best)} away from ${target})` });

    /* c = { i, l, r, sum, hot, raw, final }; any field may be missing. Cells left of i are finished first numbers. */
    const views = (c, extra) => {
      c = c || {};
      const marks = {};
      if (c.final) { for (let k = 0; k < n; k++) marks[k] = 'dim'; bestAt.forEach(k => { marks[k] = 'match'; }); }
      else if (c.i != null) { for (let k = 0; k < c.i && k < n; k++) marks[k] = 'done'; if (c.i < n) marks[c.i] = 'cur'; }
      return [
        { type: 'array', label: c.raw ? 'nums (as given)' : 'nums (sorted)', items: c.raw ? nums : a, marks: { ...marks, ...extra },
          pointers: { i: c.i != null && c.i < n && !c.final ? c.i : null, l: c.l, r: c.r },
          window: c.l != null && c.l <= c.r ? [c.l, c.r] : undefined },
        { type: 'vars', items: [['target', target], [SUM, c.sum ?? '–'], [`distance of ${SUM}`, c.sum != null ? dist(c.sum) : '–'], ['best', best ?? '–'], ['distance of best', best == null ? '–' : dist(best)]], hot: c.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Goal:</b> pick three numbers from this list whose sum is as close as possible to the target, <b>${target}</b>, and return that sum.</p>`
        + `<p><b>The plan:</b> trying every group of three takes about n³ checks. Instead, sort the list, fix one number, and let two pointers squeeze inward over the rest: each sum says which pointer to move to get nearer to ${target}.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>i</code>, <code>l</code> and <code>r</code> are pointers, markers that each remember one position: <code>i</code> is the fixed first number, <code>l</code> and <code>r</code> are the two partners being tried. The shaded band covers the numbers still in play as partners, and grey cells are first numbers that are finished. The chips show <code>target</code>, the <code>${SUM}</code> of the three marked numbers, the closest sum so far (<code>best</code>), and how far each of them is from the target.</p>`,
    });
    best = a[0] + a[1] + a[2];
    r.step({
      phase: 0, lines: [2, 3], views: views({ hot: ['best', 'distance of best'] }, { 0: 'path', 1: 'path', 2: 'path' }), answer: soFar(),
      html: `<p>Sort the numbers from smallest to largest: ${a.join(', ')}. Sorted order is what makes the pointers work: moving right always gives a number that is at least as big, moving left one that is at least as small.</p>`
        + `<p><code>best</code> needs some real sum to start from, so take the first three numbers.</p><div class="calc">best = ${p(a[0])} + ${p(a[1])} + ${p(a[2])} = <b>${best}</b>, which is ${dist(best)} away from ${target}</div>`,
    });

    let saidFix = false, saidAbs = false, hit = false;
    outer:
    for (let i = 0; i < n - 2; i++) {
      let l = i + 1, hi = n - 1;
      r.step({
        phase: 1, lines: [4, 5], views: views({ i, l, r: hi }), answer: soFar(),
        html: `<p>Fix the first number: <code>nums[${i}]</code> = <b>${a[i]}</b>.</p>`
          + (saidFix ? `<p><code>l = ${l}</code> and <code>r = ${hi}</code> start at the two ends of what is right of <code>i</code>.</p>`
            : `<p>Partners are only looked for to the right of <code>i</code>, because any group using a number further left was already tried when that number was the first one. <code>l</code> starts just right of <code>i</code> on the smallest candidate, <code>r</code> at the end on the largest.</p>`),
      });
      saidFix = true;
      while (l < hi) {
        const sum = a[i] + a[l] + a[hi];
        const closer = dist(sum) < dist(best), oldBest = best;
        if (closer) { best = sum; bestAt = [i, l, hi]; }
        const sumLine = `<div class="calc">${SUM} = ${p(a[i])} + ${p(a[l])} + ${p(a[hi])} = <b>${sum}</b></div>`;
        const cmpLine = `<div class="calc">|${SUM} - target| = |${sum} - ${p(target)}| = <b>${dist(sum)}</b>, |best - target| = |${oldBest} - ${p(target)}| = <b>${dist(oldBest)}</b>  `
          + (closer ? `<span class="eq">closer: best = ${sum}</span>` : `<span class="rd">not closer: best stays ${oldBest}</span>`) + `</div>`;
        const absNote = saidAbs ? '' : `<p><code>${L('Math.abs(x)', 'abs(x)')}</code> drops the minus sign of a number, so <code>${L('Math.abs(sum - target)', 'abs(total - target)')}</code> is how far the sum is from the target, whether it is above or below. It is written |…| here.</p>`;
        saidAbs = true;
        const cv = { i, l, r: hi, sum, hot: closer ? [SUM, `distance of ${SUM}`, 'best', 'distance of best'] : [SUM, `distance of ${SUM}`] };
        if (sum === target) {
          hit = true;
          r.step({
            phase: 1, lines: [6, 7, 8, 9], views: views(cv, { [i]: 'match', [l]: 'match', [hi]: 'match' }), done: true,
            answer: { label: 'Closest sum', text: `${sum} (${a[i]} + ${a[l]} + ${a[hi]}, exactly the target)` },
            html: `<p>Add the three marked numbers.</p>${sumLine}${absNote}<p><span class="eq">The sum is exactly the target, ${target}.</span> Nothing can be closer than 0 away, so return ${sum} at once without looking further.</p>`,
          });
          break outer;
        }
        const small = sum < target;
        const over = l + 1 >= hi;
        const calc = `${a[i]} + ${a[l]} + ${a[hi]} = ${sum}`;
        r.step({
          phase: 1, routine: !closer && repeat(small ? 'small' : 'big'),
          recap: small ? `${calc} was below ${target} and not closer, l moved right to index ${l + 1}` : `${calc} was above ${target} and not closer, r moved left to index ${hi - 1}`,
          lines: closer ? (small ? [6, 7, 8, 9, 10] : [6, 7, 8, 9, 10, 11]) : (small ? [6, 7, 8, 9, 10] : [6, 7, 8, 9, 10, 11]),
          views: views(cv, { [l]: 'read', [hi]: 'read' }), answer: soFar(),
          html: `<p>Add the three marked numbers and see how far the sum is from ${target}.</p>${sumLine}${cmpLine}${absNote}`
            + (small
              ? `<p><span class="rd">${sum} is below ${target}.</span> ${a[l]} was just tried with ${a[hi]}, the largest partner still in play, so every other sum with ${a[l]} would be even lower. Next, <code>l</code> moves right to index ${l + 1} for a bigger sum.`
              : `<p><span class="rd">${sum} is above ${target}.</span> ${a[hi]} was just tried with ${a[l]}, the smallest partner still in play, so every other sum with ${a[hi]} would be even higher. Next, <code>r</code> moves left to index ${hi - 1} for a smaller sum.`)
            + (over ? ` That makes the pointers meet, so no pair is left and this round for ${a[i]} is over.` : '') + `</p>`,
        });
        if (small) l++; else hi--;
      }
    }
    if (!hit) {
      const [x, y, z] = bestAt;
      r.step({
        phase: 1, lines: [14], views: views({ final: true }), done: true,
        answer: { label: 'Closest sum', text: `${best} (${a[x]} + ${a[y]} + ${a[z]}, ${dist(best)} away from ${target})` },
        html: `<p><span class="eq">Return ${best}.</span> The green numbers give the closest sum.</p><div class="calc">${p(a[x])} + ${p(a[y])} + ${p(a[z])} = <b>${best}</b>, |${best} - ${p(target)}| = <b>${dist(best)}</b></div>`
          + `<p>This is correct because every first number was tried, and a pointer only moved past a partner when every other sum with that partner would have been further from ${target} on the same side.</p>`,
      });
    }
    return r.finish();
  }

  const insight = (inc, dec, sum) => `<span class="k">for each first number nums[i], partners live in [l, r] to its right</span>
|${sum} - target| &lt; |best - target|   <span class="k">→ best = ${sum}</span>
${sum} &lt; target   <span class="k">→ need more: ${inc}</span>
${sum} &gt; target   <span class="k">→ need less: ${dec}</span>     ${sum} == target  <span class="k">→ return it</span>`;

  AlgoLab.register({
    id: '3sum-closest',
    category: 'Two Pointers',
    title: '3Sum Closest',
    subtitle: 'Sort, fix one number, squeeze toward the target',
    goal: 'Pick three numbers from a list whose sum lands as near as possible to a target.',
    complexity: 'O(n²) time · O(1) extra space besides the sort',
    idea: 'Find the sum of three numbers that is closest to <code>target</code>. Checking every group of three takes n³ steps. After sorting, fix the first number and move two pointers inward over the rest: a sum below the target moves the left pointer right, a sum above it moves the right pointer left, and the nearest sum seen is remembered.',
    insight: both(insight('l++', 'r--', 'sum'), insight('l += 1', 'r -= 1', 'total')),
    code: {
      lang: 'Java',
      lines: [
        'static int threeSumClosest(int[] nums, int target) {',
        '    Arrays.sort(nums);',
        '    int best = nums[0] + nums[1] + nums[2];',
        '    for (int i = 0; i < nums.length - 2; i++) {',
        '        int l = i + 1, r = nums.length - 1;',
        '        while (l < r) {',
        '            int sum = nums[i] + nums[l] + nums[r];',
        '            if (Math.abs(sum - target) < Math.abs(best - target)) best = sum;',
        '            if (sum == target) return sum;',
        '            if (sum < target) l++;',
        '            else r--;',
        '        }',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (3 to 7, sorted for you)', type: 'ints', max: 7, min: 3, lo: -20, hi: 20, value: [-1, 2, 1, -4] },
      { id: 'target', label: 'target', type: 'int', lo: -60, hi: 60, value: 1 },
    ],
    presets: [
      { label: 'classic, target 1', values: { nums: [-1, 2, 1, -4], target: 1 } },
      { label: 'target out of reach', values: { nums: [4, -7, 3, 9, -2, 6], target: 20 } },
      { label: 'exact hit, stops early', values: { nums: [1, 2, 4, 8, 16, 3], target: 22 } },
      { label: 'only three numbers (edge)', values: { nums: [0, 0, 0], target: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the fixed first number, nums[i]' },
      { tone: 'read', label: 'comparing: the two partners being added to it' },
      { tone: 'match', label: 'accepted: the three numbers with the closest sum' },
      { tone: 'path', label: 'remembered: the three numbers behind the starting value of best' },
      { tone: 'done', label: 'finished: first numbers already tried' },
      { tone: 'dim', label: 'ruled out: numbers not in the answer' },
      { label: 'shaded band = partners still in play for this first number' },
    ],
    answerHint: 'No sum measured yet',
    openAt: 4,
    build,
  });
})();
