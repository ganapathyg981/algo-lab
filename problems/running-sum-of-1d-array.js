/* Running Sum of 1d Array: each cell becomes itself plus the (already finished) cell on its left. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }) {
    const orig = nums.slice(), a = nums.slice(), n = a.length;
    const r = recorder(['Walk left to right']);
    const p = v => (v < 0 ? `(${v})` : String(v));
    const marks = {};

    const views = (i, extra = {}, oMarks = {}) => [
      { type: 'array', label: 'the list as it was given (drawn to help you: the code keeps only the row below)', items: orig, marks: oMarks },
      { type: 'array', label: 'nums: being overwritten with running sums', items: a, marks: { ...marks, ...extra }, pointers: { i } },
      { type: 'vars', items: { i: i ?? '–' }, hot: i == null ? [] : ['i'] },
    ];

    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Goal:</b> replace every number of this list with its <b>running sum</b>: the total of that number and all the numbers before it. So position 0 keeps ${orig[0]}${n > 1 ? `, position 1 becomes ${p(orig[0])} + ${p(orig[1])}` : ''}, and so on.</p>`
        + `<p><b>The plan:</b> adding from the start again for every position repeats the same additions over and over. The trick: the cell on the left already holds the total of everything before, so each new total is one addition.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is the list as it was given, with positions (indices) counted from 0; it is only there so you can check the sums. The second row is <code>nums</code> itself, which the code overwrites in place (no second list is created). The pointer <code>i</code> will mark the cell being rewritten, and grey cells are finished.</p>`,
    });

    marks[0] = 'done';
    r.step({
      lines: [2], views: views(null),
      html: `<p>Position 0 has nothing before it, so its running sum is just itself: <b>${a[0]}</b>. It is already correct, which is why the loop starts at <code>i = 1</code>.</p>`
        + (n === 1 ? `<p>This list has only one number, so the loop has nothing to do.</p>` : ''),
    });

    for (let i = 1; i < n; i++) {
      const left = a[i - 1], own = a[i];
      a[i] = left + own;
      const om = {};
      for (let t = 0; t <= i; t++) om[t] = 'read';
      const hand = orig.slice(0, i + 1).map(p).join(' + ');
      r.step({
        lines: [2, 3], routine: i > 2 && i !== n - 1, recap: `nums[${i}] = ${p(left)} + ${p(own)} = ${a[i]}`,
        views: views(i, { [i]: 'cur', [i - 1]: 'read' }, om),
        html: (i === 1
          ? `<p><code>nums[i] += nums[i - 1]</code> means "add the left neighbour to this cell". The left neighbour (amber) is ${left}, this cell held ${own}.</p>`
          : `<p>The left neighbour (amber) already holds ${left}, the total of the first ${i} numbers. Adding this cell's own ${own} gives the total of the first ${i + 1}.</p>`)
          + `<div class="calc">nums[${i}] = nums[${i - 1}] + nums[${i}] = ${p(left)} + ${p(own)} = <b>${a[i]}</b></div>`
          + `<p>Check against the top row: ${hand} = ${a[i]}.${i === 1 && n > 2 ? ' The left neighbour was rewritten one step earlier, so it is a finished total by the time it is read. That is why the walk must go left to right.' : ''}</p>`,
      });
      marks[i] = 'done';
    }

    const fin = {};
    a.forEach((_, t) => { fin[t] = 'match'; });
    r.step({
      lines: [5], views: views(null, fin), done: true, answer: { label: 'Running sums', text: `[${a.join(', ')}]` },
      html: `<p><span class="eq">The list is now [${a.join(', ')}].</span></p>`
        + `<p>This is correct because every cell was set to "total of everything before it" plus itself, and the total before it was already finished when it was read. One addition per number.</p>`,
    });
    return r.finish();
  }

  const insight = (name, pad) => `${name}[i] = nums[0] + ... + nums[i]
             ${pad}= ${name}[i-1] + nums[i]
<span class="k">walk left to right, so the left cell is already a finished total</span>`;

  AlgoLab.register({
    id: 'running-sum-of-1d-array',
    category: 'Arrays & Hashing',
    title: 'Running Sum of 1d Array',
    subtitle: 'Each cell = itself plus the finished cell on its left',
    goal: 'Replace each number with the total of itself and everything before it.',
    complexity: 'O(n) time · O(1) extra space',
    idea: 'Turn a list into its running sums: position i gets the total of positions 0 to i. Adding from the start for every position takes about n² additions. But the total up to i is the total up to i - 1 plus one more number, and that earlier total is sitting in the cell on the left.',
    insight: both(insight('runningSum', ''), insight('running_sum', ' ')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] runningSum(int[] nums) {',
        '    for (int i = 1; i < nums.length; i++) {',
        '        nums[i] += nums[i - 1];',
        '    }',
        '    return nums;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 9, each -20 to 20)', type: 'ints', max: 9, min: 1, lo: -20, hi: 20, value: [3, 1, 2, 10, 1] },
    ],
    presets: [
      { label: 'classic', values: { nums: [3, 1, 2, 10, 1] } },
      { label: 'all ones', values: { nums: [1, 1, 1, 1, 1] } },
      { label: 'with negatives', values: { nums: [4, -6, 2, -1, 5, 3] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being rewritten' },
      { tone: 'read', label: 'looked at: the left neighbour being added, and (top row) the numbers that total covers' },
      { tone: 'match', label: 'accepted: the finished answer' },
      { tone: 'done', label: 'finished: cells that already hold their running sum' },
    ],
    openAt: 4,
    build,
  });
})();
