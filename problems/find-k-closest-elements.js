/* Find K Closest Elements: start with the whole sorted array and drop the farther end until k remain. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k, x }, L) {
    const a = nums.slice().sort((p, q) => p - q), n = a.length;   /* the algorithm needs sorted input */
    if (k > n) throw new Error('k must be at most the array length.');
    const r = recorder(['Shrink the window', 'Collect the answer']);
    const dist = a.map(v => Math.abs(v - x));
    let left = 0, right = n - 1;
    let saidAbs = false, saidWhy = false;
    const marks = {};                               /* dropped cells stay dimmed */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;

    const views = (o = {}) => {
      const m = { ...marks, ...o.marks };
      return [
        { type: 'array', label: 'arr (sorted)', items: a, marks: m, pointers: { left: o.final ? null : left, right: o.final ? null : right }, window: [left, right] },
        { type: 'array', label: `distance of each number from x = ${x}`, items: dist, marks: m, showIndex: false },
        { type: 'vars', items: { x, k, left, right, 'window size': right - left + 1 }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> from this sorted list pick the <b>${k}</b> number${k === 1 ? '' : 's'} closest to <b>x = ${x}</b>, and return them in sorted order. When two numbers are equally close, the smaller one wins.</p>`
        + `<p><b>The plan:</b> sorting everything again by distance would work but wastes the order the list already has. Because the list is sorted, the ${k} closest numbers sit next to each other, and the number farthest from ${x} is always at one of the two ends. So start with the whole list as the window and keep dropping the farther end until only ${k} remain.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>arr</code> is the list, smallest to largest, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, the shaded band of numbers still in the running. The second row shows how far each number is from ${x}, cell for cell under the first row. The chips show <code>x</code>, <code>k</code>, the pointers and the <code>window size</code>, which starts at ${n} and must come down to ${k}.</p>`,
    });

    while (right - left + 1 > k) {
      const dl = dist[left], dr = dist[right], size = right - left + 1;
      const abs = saidAbs ? '' : `<p><code>${L('Math.abs', 'abs')}</code> gives a number without its sign, so <code>${L('Math.abs(arr[i] - x)', 'abs(arr[i] - x)')}</code> is the distance between <code>arr[i]</code> and <code>x</code> whichever one is larger.</p>`;
      saidAbs = true;
      const why = saidWhy ? '' : ` It cannot be in the answer: the other ${size - 1} numbers in the window are all at least as close, and only ${k} ${k === 1 ? 'is' : 'are'} wanted.`;
      saidWhy = true;
      const calc = `<div class="calc">|${a[left]} - ${x}| = <b>${dl}</b>   |${a[right]} - ${x}| = <b>${dr}</b></div>`;
      const head = `<p>The window holds ${size} numbers, more than k = ${k}. Compare its two ends, <code>arr[${left}] = ${a[left]}</code> and <code>arr[${right}] = ${a[right]}</code>.</p>${calc}`;
      if (dl <= dr) {
        const tie = dl === dr, gone = right;
        marks[gone] = 'dim';
        right--;
        r.step({
          phase: 0, routine: repeat(tie ? 'tie' : 'right'), recap: `${a[gone]} at index ${gone} (distance ${dr}) was dropped from the right end${tie ? ` on a tie with ${a[left]}` : ''}`,
          lines: [3, 4], views: views({ marks: { [left]: 'read', [gone]: 'bad' }, hot: ['right', 'window size'] }),
          html: head + (tie
            ? `<p><span class="rd">A tie.</span> Both ends are ${dl} away, and the smaller number wins a tie, so drop the larger one, ${a[gone]}: <code>right</code> moves to ${right}.${why}</p>`
            : `<p>${a[gone]} on the right is farther away (${dr} &gt; ${dl}), so drop it: <code>right</code> moves to ${right}.${why}</p>`) + abs,
        });
      } else {
        const gone = left;
        marks[gone] = 'dim';
        left++;
        r.step({
          phase: 0, routine: repeat('left'), recap: `${a[gone]} at index ${gone} (distance ${dl}) was dropped from the left end`,
          lines: [3, 4, 5], views: views({ marks: { [gone]: 'bad', [right]: 'read' }, hot: ['left', 'window size'] }),
          html: head + `<p>${a[gone]} on the left is farther away (${dl} &gt; ${dr}), so drop it: <code>left</code> moves to ${left}.${why}</p>` + abs,
        });
      }
    }

    const res = a.slice(left, right + 1), fm = {};
    for (let i = 0; i < n; i++) fm[i] = i >= left && i <= right ? 'match' : 'dim';
    r.step({
      phase: 1, lines: [7, 8, 9], views: views({ marks: fm, final: true }), done: true,
      answer: { label: 'Closest elements', text: `[${res.join(', ')}]` },
      html: `<p><span class="eq">The window holds exactly ${k} number${k === 1 ? '' : 's'}.</span> ${n === k ? 'Nothing had to be dropped, because k is the whole list. ' : ''}Copy <code>arr[${left}..${right}]</code> into the result list: <b>[${res.join(', ')}]</b>, already in sorted order.</p>`
        + (n === k ? '' : `<p>This is correct because every number that was dropped was, at that moment, at least as far from ${x} as everything still in the window.</p>`),
    });
    return r.finish();
  }

  const insight = (dec, inc) => `<span class="k">the answer is inside arr[left .. right]; drop the farther end</span>
|arr[left] - x| &lt;= |arr[right] - x|   <span class="k">→ ${dec}</span>
|arr[left] - x| &gt;  |arr[right] - x|   <span class="k">→ ${inc}</span>`;

  AlgoLab.register({
    id: 'find-k-closest-elements',
    category: 'Two Pointers',
    title: 'Find K Closest Elements',
    subtitle: 'Drop the farther end until k remain',
    goal: 'Pick the k numbers nearest to x from a sorted list.',
    complexity: 'O(n − k) time for the scan · O(k) for the result',
    idea: 'Return the k numbers of a sorted array that are closest to x. Sorting again by distance costs n log n. In a sorted array the k closest numbers are neighbours, and the farthest number is always at one end, so start with everything and drop the farther end until k are left. (A binary search on the left edge of the window is faster still, but this version is easier to follow.)',
    insight: both(insight('right--', 'left++'), insight('right -= 1', 'left += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> findClosestElements(int[] arr, int k, int x) {',
        '    int left = 0, right = arr.length - 1;',
        '    while (right - left + 1 > k) {',
        '        if (Math.abs(arr[left] - x) <= Math.abs(arr[right] - x)) right--;',
        '        else left++;',
        '    }',
        '    List<Integer> result = new ArrayList<>();',
        '    for (int i = left; i <= right; i++) result.add(arr[i]);',
        '    return result;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'arr (sorted for you, up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 3, 5, 7, 9, 11, 13, 15] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 10, value: 3 },
      { id: 'x', label: 'x', type: 'int', lo: -99, hi: 99, value: 8 },
    ],
    presets: [
      { label: 'k = 3, x = 8 (with ties)', values: { nums: [1, 3, 5, 7, 9, 11, 13, 15], k: 3, x: 8 } },
      { label: 'k = 4, x = 3', values: { nums: [1, 2, 3, 4, 5], k: 4, x: 3 } },
      { label: 'x beyond the right end', values: { nums: [1, 2, 4, 6, 7, 9], k: 2, x: 20 } },
      { label: 'k = whole list (edge)', values: { nums: [2, 4, 6], k: 3, x: 5 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the end of the window that was closer and stays' },
      { tone: 'match', label: 'accepted: the k closest numbers' },
      { tone: 'bad', label: 'rejected: the end that was farther from x, just dropped' },
      { tone: 'dim', label: 'ruled out: dropped earlier' },
      { label: 'shaded band = numbers still in the running' },
    ],
    answerHint: 'Still more than k numbers in the window',
    openAt: 3,
    build,
  });
})();
