/* Range Sum Query - Immutable: build a row of prefix sums once, then answer each range with one subtraction. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, queries }, L) {
    const P = L('prefix', 'self.prefix');           /* the name the code uses for the row of totals */
    if (!Array.isArray(nums) || !nums.length || nums.length > 8) throw new Error('nums needs 1 to 8 numbers.');
    const n = nums.length;
    if (!Array.isArray(queries) || !queries.length || queries.length > 4) throw new Error('Give 1 to 4 queries.');
    queries.forEach(([l, rt]) => { if (!(l >= 0 && l <= rt && rt < n)) throw new Error(L('Each query needs 0 <= left <= right < nums.length.', 'Each query needs 0 <= left <= right < len(nums).')); });

    const r = recorder(['Build the prefix sums', 'Answer the queries']);
    const prefix = Array(n + 1).fill('·');
    const results = queries.map(() => null);
    const p = v => (v < 0 ? `(${v})` : String(v));
    const used = new Set();                          /* prefix cells a query will read: their writes stay visible */
    queries.forEach(([l, rt]) => { used.add(l); used.add(rt + 1); });
    const answer = () => (results.some(v => v != null) ? { label: 'Range sums', slots: results.map(v => (v == null ? null : String(v))) } : undefined);

    const views = (o = {}) => [
      { type: 'array', label: 'nums: the input, never changes', items: nums, marks: o.nMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
      { type: 'array', label: `${P}: ${P}[j] = total of the first j numbers of nums`, items: prefix, marks: o.pMarks || {} },
      { type: 'vars', items: { i: o.i ?? '–', left: o.left ?? '–', right: o.right ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2, 4], views: views(),
      html: `<p><b>Goal:</b> this list of ${n} number${n > 1 ? 's' : ''} never changes, and it will be asked ${queries.length} question${queries.length > 1 ? 's' : ''} of the form "what do the numbers from index <code>left</code> to index <code>right</code> add up to?". Answer each one fast.</p>`
        + `<p><b>The plan:</b> adding the numbers of the range for every question is slow when ranges are long and questions are many. The trick: do the adding once, in advance. Store the total of the first 1, 2, 3, ... numbers. Any range is then one stored total minus another.</p>`,
    });
    r.step({
      lines: [1, 2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the top row <code>nums</code> is the input, with positions (indices) counted from 0. The second row <code>${P}</code> has one extra cell: <code>${P}[j]</code> will hold the total of the first <code>j</code> numbers. Such a running total is called a <b>prefix sum</b>. The pointer <code>i</code> marks the number being added while the row is built. The chips show <code>i</code> and, later, the two ends of a question, <code>left</code> and <code>right</code>.</p>`,
    });

    prefix[0] = 0;
    r.step({
      phase: 0, lines: [5], views: views({ pMarks: { 0: 'done' } }),
      html: `<p>Create <code>${P}</code> with ${n} + 1 = ${n + 1} cells. <code>${P}[0]</code> is 0 and stays 0: "the first 0 numbers" contain nothing, so their total is 0.</p>`
        + `<p>That extra zero is there on purpose. It lets a range that starts at index 0 use the same formula as every other range. The price is a shift by one: the total that ends at <code>nums[i]</code> is stored in <code>${P}[i + 1]</code>.</p>`,
    });

    let shown = 0;
    for (let i = 0; i < n; i++) {
      const before = prefix[i];
      prefix[i + 1] = before + nums[i];
      const routine = ++shown > 2 && !used.has(i + 1) && i !== n - 1;
      r.step({
        phase: 0, lines: [6, 7], routine, recap: `${P}[${i + 1}] = ${p(before)} + ${p(nums[i])} = ${prefix[i + 1]}`,
        views: views({ i, nMarks: { [i]: 'cur' }, pMarks: { [i]: 'read', [i + 1]: 'cur' }, hot: ['i'] }),
        html: (i === 0
          ? `<p>Take <code>nums[0] = ${nums[0]}</code>. The total so far (amber) is ${before}; add the new number and write the result one cell to the right (blue).</p>`
          : `<p>Take <code>nums[${i}] = ${nums[i]}</code>. The total of everything before it is already in <code>${P}[${i}]</code> (amber), so one addition gives the total of the first ${i + 1} numbers.</p>`)
          + `<div class="calc">${P}[${i + 1}] = ${P}[${i}] + nums[${i}] = ${p(before)} + ${p(nums[i])} = <b>${prefix[i + 1]}</b></div>`,
      });
    }

    let saidZero = false;
    queries.forEach(([left, right], qi) => {
      const whole = prefix[right + 1], cut = prefix[left], res = whole - cut;
      const zero = left === 0 && !saidZero;
      if (zero) saidZero = true;
      const count = right - left + 1;
      const region = {};
      for (let t = left; t <= right; t++) region[t] = 'cur';
      const lead = {};
      for (let t = 0; t < left; t++) lead[t] = 'read';

      r.step({
        phase: 1, lines: [11], answer: answer(), views: views({ nMarks: region, window: [left, right], left, right, hot: ['left', 'right'] }),
        html: (qi === 0 ? `<p>The row is full, and building it was the only slow part. Now the questions.</p>` : '')
          + `<p><b>Question ${qi + 1}:</b> <code>${L('sumRange', 'sum_range')}(${left}, ${right})</code> asks for the total of the blue cells, index ${left === right ? left : `${left} to ${right}`}: ${count} number${count > 1 ? 's' : ''}. ${qi === 0 ? 'Instead of adding them, it will be cut out of two stored totals.' : 'Same two look-ups as before.'}</p>`,
      });
      r.step({
        phase: 1, lines: [12], routine: qi >= 2 && !zero, recap: `total of the first ${right + 1} numbers: ${P}[${right + 1}] = ${whole}`, answer: answer(),
        views: views({ nMarks: { ...lead, ...region }, window: [left, right], pMarks: { [right + 1]: 'read' }, left, right }),
        html: `<p><b>1. Everything up to <code>right</code>.</b> <code>${P}[${right + 1}]</code> is the total of the first ${right + 1} numbers, index 0 to ${right}. ${left > 0 ? `That is the blue range plus the amber numbers in front of it. It is too much; the amber part has to come off.` : `The range starts at index 0, so nothing is in front of it.`}</p>`
          + `<div class="calc">${P}[right + 1] = ${P}[${right + 1}] = <b>${whole}</b></div>`,
      });
      results[qi] = res;
      const match = {};
      for (let t = left; t <= right; t++) match[t] = 'match';
      const direct = nums.slice(left, right + 1).map(p);
      r.step({
        phase: 1, lines: [12], answer: answer(),
        views: views({ nMarks: { ...lead, ...match }, window: [left, right], pMarks: { [right + 1]: 'read', [left]: 'read' }, left, right }),
        html: (left > 0
          ? `<p><b>2. Take off the part in front.</b> The numbers before index ${left} are the first ${left} number${left > 1 ? 's' : ''}, and their total is already stored in <code>${P}[${left}]</code>.</p>`
          : `<p><b>2. Take off the part in front.</b> There is nothing in front, and the look-up lands on <code>${P}[0]</code>, which is 0. This is the special case the extra zero takes care of.</p>`)
          + `<div class="calc">${P}[${right + 1}] - ${P}[${left}] = ${p(whole)} - ${p(cut)} = <b>${res}</b></div>`
          + `<p><span class="eq">Index ${left === right ? left : `${left} to ${right}`} adds up to ${res}.</span> Check by hand: ${direct.join(' + ')} = ${res}.${qi === 0 ? ' Two look-ups and one subtraction, however long the range is.' : ''}</p>`,
      });
    });

    r.step({
      phase: 1, lines: [12], done: true, answer: { label: 'Range sums', text: results.join(', ') }, views: views(),
      html: `<p><span class="eq">All ${queries.length} question${queries.length > 1 ? 's are' : ' is'} answered: ${results.join(', ')}.</span></p>`
        + `<p>This is correct because the total of the first <code>right + 1</code> numbers minus the total of the first <code>left</code> numbers leaves exactly the numbers from <code>left</code> to <code>right</code>. The row was built once; after that each answer costs one subtraction.</p>`,
    });
    return r.finish();
  }

  const insight = P => `<span class="k">${P}[j] = total of the first j numbers (${P}[0] = 0)</span>
build: ${P}[i+1] = ${P}[i] + nums[i]
query: ${P}[right+1] - ${P}[left]
       <span class="k">everything up to right, minus everything before left</span>`;

  AlgoLab.register({
    id: 'range-sum-query-immutable',
    category: 'Arrays & Hashing',
    title: 'Range Sum Query - Immutable',
    subtitle: 'Prefix sums: any range from one subtraction',
    goal: 'Answer many "what do the numbers from here to there add up to?" questions about a list that never changes.',
    complexity: 'O(n) to build · O(1) per query',
    idea: 'A list is fixed and many ranges will be asked about. Adding up the numbers of each range again and again is slow. Instead store, once, the total of the first j numbers for every j (a prefix sum). A range is then the total up to its right end minus the total in front of its left end.',
    insight: both(insight('prefix'), insight('self.prefix')),
    code: {
      lang: 'Java',
      lines: [
        'class NumArray {',
        '    int[] prefix;',
        '',
        '    NumArray(int[] nums) {',
        '        prefix = new int[nums.length + 1];',
        '        for (int i = 0; i < nums.length; i++) {',
        '            prefix[i + 1] = prefix[i] + nums[i];',
        '        }',
        '    }',
        '',
        '    int sumRange(int left, int right) {',
        '        return prefix[right + 1] - prefix[left];',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'classic, three queries', values: { nums: [-2, 0, 3, -5, 2, -1], queries: [[2, 5], [0, 2], [0, 5]] } },
      { label: 'positive numbers', values: { nums: [3, 1, 4, 1, 5, 9, 2, 6], queries: [[2, 4], [5, 7], [1, 6]] } },
      { label: 'one-number ranges', values: { nums: [7, -3, 8, 2], queries: [[2, 2], [0, 0], [3, 3]] } },
      { label: 'single element', values: { nums: [5], queries: [[0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being added and the cell being written, or the range being asked about' },
      { tone: 'read', label: 'looked at to decide: stored totals being read, and the numbers in front of the range' },
      { tone: 'match', label: 'accepted: the range whose total is now known' },
      { tone: 'done', label: both('finished: prefix[0], fixed at 0', 'finished: self.prefix[0], fixed at 0') },
      { label: 'shaded band = the range of the current question' },
    ],
    answerHint: 'One total per question',
    openAt: 10,
    build,
  });
})();
