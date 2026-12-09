/* Maximum Product Subarray: for every end index keep the largest AND the smallest product of a subarray ending there. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const v = nums.slice(), n = v.length;
    const mx = L('maxEnd', 'max_end'), mn = L('minEnd', 'min_end');   /* the two tables, as each language names them */
    const ret = L('line 16', 'line 15');                              /* the return line */
    const r = recorder(['Start values', 'Fill the tables']);
    const maxEnd = Array(n).fill('?'), minEnd = Array(n).fill('?');   /* '?' = not computed yet */
    const maxFrom = Array(n).fill(0), minFrom = Array(n).fill(0);     /* where the subarray behind each cell starts */
    let x = '–', a = '–', b = '–', best = '–', bestFrom = 0, bestTo = 0;
    const pn = k => (k < 0 ? `(${k})` : `${k}`);                      /* brackets around negatives inside a multiplication */
    const sub = (from, to) => `[${v.slice(from, to + 1).join(', ')}]`;

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums', items: v, marks: o.nums || {}, pointers: { i: i ?? null } },
      { type: 'array', label: `${mx} (${mx}[i] = largest product of a subarray that ends exactly at index i)`, items: maxEnd, marks: o.max || {} },
      { type: 'array', label: `${mn} (${mn}[i] = smallest product of a subarray that ends exactly at index i)`, items: minEnd, marks: o.min || {} },
      { type: 'vars', items: { i: i ?? '–', x, a, b, best }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> in [${v.join(', ')}], find the <b>subarray</b> with the largest <b>product</b>. A subarray is a run of neighbouring numbers with no gaps (at least one number), and its product is all its numbers multiplied together.</p>`
        + `<p><b>The plan:</b> walk left to right, and for every position record the largest and the smallest product of a subarray that ends exactly there, each worked out from the position before it.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input, with positions (indices) counted from 0, and the pointer <code>i</code> will mark the number being added. The rows <code>${mx}</code> and <code>${mn}</code> are two tables: for each index they will hold the largest and the smallest product of a subarray that ends exactly at that index, and a <b>?</b> means "not computed yet" (${L('Java', 'the list')} really stores 0 there until we write). The chips show <code>i</code>, the current number <code>x</code>, the two products <code>a</code> and <code>b</code> being tried, and <code>best</code>, the largest product seen so far.</p>`,
    });

    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><code>${L('nums.length', 'len(nums)')}</code> is how many numbers there are, so <code>n = ${n}</code>. Lines 3 and 4 make the two tables, each ${L(`a row of ${n} whole number${n === 1 ? '' : 's'}`, `a list of ${n} zero${n === 1 ? '' : 's'}: <code>[0] * n</code> repeats the 0 n times`)}.</p>`
        + `<p>Why keep the <b>smallest</b> product too? Because multiplying by a negative number flips the sign: a very negative product times a negative number becomes a large positive one. So the smallest product today can become the largest product tomorrow.</p>`
        + `<p>Solving small cases first and reusing their answers from a table is called <b>dynamic programming</b>, or DP.</p>`,
    });

    maxEnd[0] = v[0]; minEnd[0] = v[0]; best = v[0];
    r.step({
      lines: [5, 6, 7], views: views(null, { nums: { 0: 'read' }, max: { 0: 'cur' }, min: { 0: 'cur' }, hot: ['best'] }),
      html: `<p>A <b>base case</b> is an answer we know without any calculation. The only subarray that ends at index 0 is [${v[0]}] itself, so its product, ${v[0]}, is both the largest and the smallest. It is also the best product seen so far.</p>`
        + `<div class="calc">${mx}[0] = <b>${v[0]}</b>   ${mn}[0] = <b>${v[0]}</b>   best = <b>${v[0]}</b></div>`,
    });

    const seenA = {}, seenB = {};
    let saidNeg = false, saidZero = false, saidFresh = false;
    for (let i = 1; i < n; i++) {
      x = v[i];
      const pm = maxEnd[i - 1], pl = minEnd[i - 1];
      a = pm * x; b = pl * x;
      const hiV = Math.max(x, a, b), loV = Math.min(x, a, b);
      const hiWho = x === hiV ? 'x' : a === hiV ? 'a' : 'b';
      const loWho = x === loV ? 'x' : b === loV ? 'b' : 'a';
      maxEnd[i] = hiV; minEnd[i] = loV;
      maxFrom[i] = hiWho === 'x' ? i : hiWho === 'a' ? maxFrom[i - 1] : minFrom[i - 1];
      minFrom[i] = loWho === 'x' ? i : loWho === 'a' ? maxFrom[i - 1] : minFrom[i - 1];

      const calc = `<div class="calc">x = nums[${i}] = <b>${x}</b></div>`
        + `<div class="calc">a = ${mx}[${i - 1}] × x = ${pn(pm)} × ${pn(x)} = <b>${a}</b></div>`
        + `<div class="calc">b = ${mn}[${i - 1}] × x = ${pn(pl)} × ${pn(x)} = <b>${b}</b></div>`
        + `<div class="calc">${mx}[${i}] = max(${x}, ${a}, ${b}) = <b>${hiV}</b>   ${mn}[${i}] = min(${x}, ${a}, ${b}) = <b>${loV}</b></div>`;

      let why;
      if (x === 0) {
        why = `<p>${x} times anything is 0, so all three candidates are 0 and both cells become 0. Every subarray that ends at index ${i} contains this 0, so nothing better is possible here.</p>`;
      } else {
        const hiSay = hiWho === 'x' ? `The largest is ${x} on its own, so the best subarray ending here starts fresh at index ${i}.`
          : hiWho === 'a' ? `The largest is a = ${a}: the best subarray ending at index ${i - 1} grows by one number and becomes ${sub(maxFrom[i], i)}.`
            : `The largest is b = ${b}: negative times negative is positive, so the smallest product before, ${pl}, has become the largest. It belongs to ${sub(maxFrom[i], i)}.`;
        const loSay = loWho === 'x' ? `The smallest is ${x} on its own.`
          : loWho === 'a' ? `The smallest is a = ${a}${x < 0 ? `: the negative ${x} turned the largest product before, ${pm}, into the smallest` : ''}.`
            : `The smallest is b = ${b}.`;
        why = `<p>${hiSay} ${loSay}</p>`;
      }
      let extra = '';
      if (x < 0 && !saidNeg) { saidNeg = true; extra += `<p>${x} is negative, so it flips signs: large products turn very negative and very negative products turn large. That is exactly why both tables are kept.</p>`; }
      if (x === 0 && !saidZero) { saidZero = true; extra += `<p>A 0 wipes out everything before it. The next number will have to start a new subarray.</p>`; }
      if (x !== 0 && hiWho === 'x' && !saidFresh) { saidFresh = true; extra += `<p>Starting fresh happens when extending would only make the product smaller, for example after a 0 or when the product before has the wrong sign.</p>`; }

      const kindA = `${Math.sign(x)}${hiWho}${loWho}`;
      seenA[kindA] = (seenA[kindA] || 0) + 1;
      const routineA = i >= 3 && seenA[kindA] > 2 && !extra;
      const intro = i === 1
        ? `<p>The loop starts at <code>i = 1</code>. Which subarrays end exactly at index 1? Either the number ${x} on its own, or ${x} attached to the end of a subarray that ends at index 0. Attaching multiplies that subarray's product by ${x} (<code>*</code> in ${L('Java', 'Python')} means multiply, written × here).</p>`
          + `<p>Only two earlier products are worth extending: the largest one (<code>a</code>) and the smallest one (<code>b</code>). Any other product lies between them, so after multiplying by ${x} it still lies between <code>a</code> and <code>b</code>. So three candidates cover every case: <code>x</code>, <code>a</code> and <code>b</code>. This first time <code>a</code> and <code>b</code> are equal, because index 0 has only one subarray.</p>`
        : `<p><code>i</code> is now ${i}${i === n - 1 ? ', the last index' : ''}. A subarray ending here is ${x} on its own, or ${x} attached to a subarray ending at index ${i - 1}, where the largest product is ${pm} and the smallest is ${pl}.</p>`;
      const outro = i === 1
        ? `<p>A rule like this, which builds new answers from earlier answers, is called a <b>recurrence</b>. ${L('<code>Math.max</code> and <code>Math.min</code> give the larger and the smaller of two numbers, and nesting them, as lines 12 and 13 do, handles three.', '<code>max</code> and <code>min</code> give the largest and the smallest of the numbers they are given, and lines 12 and 13 give them all three at once.')} Amber cells are read, blue cells are written.</p>` : '';
      r.step({
        phase: 1, lines: [8, 9, 10, 11, 12, 13], routine: routineA,
        recap: `index ${i} (x = ${x}): ${mx}[${i}] = ${hiV}, ${mn}[${i}] = ${loV}`,
        views: views(i, { nums: { [i]: 'read' }, max: { [i - 1]: 'read', [i]: 'cur' }, min: { [i - 1]: 'read', [i]: 'cur' }, hot: ['i', 'x', 'a', 'b'] }),
        html: intro + calc + why + extra + outro,
      });

      const old = best;
      best = Math.max(best, hiV);
      const grew = best > old;
      if (grew) { bestFrom = maxFrom[i]; bestTo = i; }
      const kindB = grew ? 'new' : 'same';
      seenB[kindB] = (seenB[kindB] || 0) + 1;
      r.step({
        lines: [14], routine: !grew && seenB.same > 2 && i < n - 1,
        recap: `best stays ${best} (${mx}[${i}] = ${hiV} is not larger)`,
        views: views(i, { max: { [i]: 'read' }, hot: ['best'] }),
        html: `<p>Is the best subarray ending at index ${i} better than anything seen before? Compare <code>${mx}[${i}]</code> = ${hiV}, the product of ${sub(maxFrom[i], i)}, with <code>best</code> = ${old}.</p>`
          + `<div class="calc">best = max(${old}, ${hiV}) = <b>${best}</b>  ${grew ? '<span class="eq">new best</span>' : '<span class="rd">no change</span>'}</div>`
          + (i === 1 ? `<p>The answer may end anywhere, not only at the last index, so <code>best</code> remembers the largest <code>${mx}</code> value met so far.</p>` : ''),
      });
    }

    const nm = {};
    for (let k = bestFrom; k <= bestTo; k++) nm[k] = 'match';
    r.step({
      lines: n > 1 ? [8, 16] : [16], done: true, answer: { label: 'Largest product', text: best },
      views: views(null, { nums: nm, max: { [bestTo]: 'match' }, hot: ['best'] }),
      html: (n > 1
        ? `<p>${L(`<code>i</code> would now be ${n}, which is no longer <code>&lt; n</code>, so the loop ends`, `<code>range(1, n)</code> stops before ${n}, so there is no next <code>i</code> and the loop ends`)} and ${ret} returns <code>best</code>.</p>`
        : `<p>There is only one number, so the loop, which starts at <code>i = 1</code>, has nothing to do and ${ret} returns <code>best</code>.</p>`)
        + `<p><span class="eq">The largest product is ${best}, from the subarray ${sub(bestFrom, bestTo)}</span> (${bestFrom === bestTo ? `index ${bestFrom}` : `indices ${bestFrom} to ${bestTo}`}, shown in green). This is correct because every subarray ends at some index, <code>${mx}</code> holds the largest product for each ending index, and <code>best</code> is the largest of those.</p>`,
    });
    return r.finish();
  }

  const insight = (mx, mn) => `<span class="k">${mx}[i] / ${mn}[i] = largest / smallest product of a subarray ending exactly at i</span>
a = ${mx}[i-1] * x,  b = ${mn}[i-1] * x     <span class="k">x = nums[i]</span>
${mx}[i] = max(x, a, b)    ${mn}[i] = min(x, a, b)
<span class="k">answer = the largest ${mx} value (negative × negative = positive, so the minimum matters)</span>`;

  AlgoLab.register({
    id: 'maximum-product-subarray',
    category: '1-D DP',
    title: 'Maximum Product Subarray',
    subtitle: 'Track the largest and the smallest product ending at each index',
    goal: 'Find the run of neighbouring numbers in a list whose numbers, multiplied together, give the largest result.',
    complexity: 'O(n) time · O(n) space',
    idea: 'A subarray is a run of neighbouring numbers. Which one has the largest product? Multiplying out every possible subarray takes about n × n steps. Keeping only "the best product ending here" is not enough either, because a negative number turns the smallest product into the largest. The trick: at every index keep both the largest and the smallest product of a subarray ending there.',
    insight: both(insight('maxEnd', 'minEnd'), insight('max_end', 'min_end')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxProduct(int[] nums) {',
        '    int n = nums.length;',
        '    int[] maxEnd = new int[n];',
        '    int[] minEnd = new int[n];',
        '    maxEnd[0] = nums[0];',
        '    minEnd[0] = nums[0];',
        '    int best = nums[0];',
        '    for (int i = 1; i < n; i++) {',
        '        int x = nums[i];',
        '        int a = maxEnd[i - 1] * x;',
        '        int b = minEnd[i - 1] * x;',
        '        maxEnd[i] = Math.max(x, Math.max(a, b));',
        '        minEnd[i] = Math.min(x, Math.min(a, b));',
        '        best = Math.max(best, maxEnd[i]);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (-6 to 6, up to 8)', type: 'ints', max: 8, min: 1, lo: -6, hi: 6, value: [2, 3, -2, 4] },
    ],
    presets: [
      { label: 'one negative', values: { nums: [2, 3, -2, 4] } },
      { label: 'two negatives team up', values: { nums: [2, -5, -2, -4, 3] } },
      { label: 'a zero resets', values: { nums: [-2, 0, -1] } },
      { label: 'single negative number', values: { nums: [-3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the two cells being written' },
      { tone: 'read', label: 'looked at: the current number and the two cells one index back' },
      { tone: 'match', label: 'accepted: the answer, the best subarray and its product' },
      { label: '? = not computed yet' },
    ],
    answerHint: 'Not computed yet',
    openAt: 4,
    build,
  });
})();
