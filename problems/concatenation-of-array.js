/* Concatenation of Array: write every number twice, n positions apart. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const n = nums.length;
    const r = recorder(['Copy twice']);
    const ans = new Array(2 * n).fill('');          /* drawn blank until written (both languages really start them at 0) */
    const written = {};                             /* index in ans -> tone */
    let made = false;

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: { ...(i != null ? { [i]: 'cur' } : {}), ...o.numsMarks }, pointers: { i } },
      { type: 'array', label: made ? `ans (length 2 × ${n} = ${2 * n})` : 'ans (not created yet)', items: made ? ans : [],
        emptyText: '(not created yet)', marks: { ...written, ...o.ansMarks },
        pointers: made && i != null ? { i, 'i + n': i + n } : {} },
      { type: 'vars', items: { n, i: i ?? '–', 'i + n': i == null ? '–' : i + n }, hot: o.hot || [] },
    ];

    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Goal:</b> build a new list that is <b>[${nums.join(', ')}]</b> written twice in a row, one copy straight after the other.</p>`
        + `<p><b>The plan:</b> make a list twice as long, then walk through the numbers once. Each number is written into two places: its own position, and the same position in the second half.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input list, with positions (indices) counted from 0. The row <code>ans</code> is the answer list being filled in. <code>i</code> is a pointer, a marker that remembers one position, and <code>i + n</code> marks the matching position in the second half. The chips show <code>n</code> (how many numbers there are), <code>i</code> and <code>i + n</code>.</p>`,
    });

    made = true;
    r.step({
      lines: [2, 3], views: views(null, { hot: ['n'] }),
      html: `<p>Count the numbers and create the answer list. ${L('<code>new int[2 * n]</code> makes a list with room for exactly that many numbers. Java fills a new <code>int</code> list with zeros; the cells are drawn blank here until the code writes into them.', '<code>len(nums)</code> is the count. <code>[0] * (2 * n)</code> makes a list of exactly that many zeros. The cells are drawn blank here until the code writes into them.')}</p><div class="calc">n = ${n}, ${L('length of ans', 'len(ans)')} = 2 × ${n} = <b>${2 * n}</b></div>`,
    });

    for (let i = 0; i < n; i++) {
      const routine = i >= 2;
      ans[i] = nums[i];
      r.step({
        routine, recap: `wrote ${nums[i]} into ans[${i}]`,
        lines: [4, 5], views: views(i, { ansMarks: { [i]: 'cur' }, hot: ['i'] }),
        html: `<p>${i === 0 ? `The <code>for</code> loop runs its body once for each position <code>i</code>, from 0 to ${n - 1}. ` : ''}<code>i = ${i}</code>, and <code>nums[${i}]</code> is <b>${nums[i]}</b>. First copy: write it at the same position in <code>ans</code>.</p><div class="calc">ans[${i}] = nums[${i}] = <b>${nums[i]}</b></div>`,
      });
      written[i] = 'done';
      ans[i + n] = nums[i];
      r.step({
        routine, recap: `wrote ${nums[i]} into ans[${i + n}]`,
        lines: [6], views: views(i, { ansMarks: { [i + n]: 'cur' }, hot: ['i + n'] }),
        html: `<p>Second copy: the second half of <code>ans</code> starts at index ${n}, so the same number also goes <code>n = ${n}</code> places further right.${i === 0 ? ` Adding <code>n</code> is what lines the second copy up after the first.` : ''}</p><div class="calc">ans[${i} + ${n}] = ans[${i + n}] = <b>${nums[i]}</b></div>`,
      });
      written[i + n] = 'done';
    }

    const all = {};
    for (let k = 0; k < 2 * n; k++) all[k] = 'match';
    r.step({
      lines: [8], views: views(null, { ansMarks: all }), done: true,
      answer: { label: 'ans', text: `[${ans.join(', ')}]` },
      html: `<p><span class="eq">Done: ans = [${ans.join(', ')}].</span> Every number was written at its own position and again ${n} place${n === 1 ? '' : 's'} later, so indices 0..${n - 1} hold one full copy and indices ${n}..${2 * n - 1} hold the other.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'concatenation-of-array',
    category: 'Arrays & Hashing',
    title: 'Concatenation of Array',
    subtitle: 'Write each number twice, n places apart',
    goal: 'Make a new list that is the given list written twice in a row.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Build a list of length 2n that holds <code>nums</code> followed by <code>nums</code> again. You could walk the list twice, once per copy. One walk is enough: the number at position i belongs at position i in the first copy and at position i + n in the second.',
    insight: `ans[i]     = nums[i]   <span class="k">first copy</span>
ans[i + n] = nums[i]   <span class="k">second copy, n places to the right</span>
<span class="k">for every i from 0 to n - 1</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] getConcatenation(int[] nums) {',
        '    int n = nums.length;',
        '    int[] ans = new int[2 * n];',
        '    for (int i = 0; i < n; i++) {',
        '        ans[i] = nums[i];',
        '        ans[i + n] = nums[i];',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 7)', type: 'ints', max: 7, min: 1, lo: -99, hi: 99, value: [1, 4, 1, 2] },
    ],
    presets: [
      { label: '[1, 4, 1, 2]', values: { nums: [1, 4, 1, 2] } },
      { label: '[22, 21, 20, 1]', values: { nums: [22, 21, 20, 1] } },
      { label: 'one number', values: { nums: [5] } },
      { label: 'negatives and zero', values: { nums: [7, -2, 0, 7, 3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under i, and the cell of ans being written' },
      { tone: 'match', label: 'accepted: the finished answer' },
      { tone: 'done', label: 'finished: a cell of ans already written' },
    ],
    answerHint: 'ans is still being filled',
    openAt: 4,
    build,
  });
})();
