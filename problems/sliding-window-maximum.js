/* Sliding Window Maximum with a monotonic deque of indices. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const n = nums.length;
    if (k > n) throw new Error(`k must be at most the ${L('array', 'list')} length (${n}).`);
    const r = recorder(['Slide']);
    const dq = [];                               /* indices; their values decrease from front to back */
    const res = Array(n - k + 1).fill(null);
    const out = {};                              /* index -> 'dim' once it can never be a maximum again */

    /* i = current index or null. extra = marks on nums, dqMarks = marks on deque cells, resMark = index in res. */
    /* updating = the deque is mid-update for this i, so its front is not the window maximum yet. neutral = final picture, no marks. */
    const views = (i, extra, dqMarks, resMark, updating, neutral) => {
      const cand = {};
      if (!neutral) dq.forEach(d => { cand[d] = 'path'; });
      const lo = i == null ? null : Math.max(0, i - k + 1);
      return [
        { type: 'array', label: 'nums', items: nums, marks: neutral ? {} : { ...out, ...cand, ...extra },
          pointers: { i }, window: i == null || i >= n ? undefined : [lo, i] },
        { type: 'array', label: 'res: one maximum per full window', items: res, marks: resMark == null ? {} : { [resMark]: 'match' } },
        { type: 'vars',
          items: [['k', k], ['i', i == null || i >= n ? '–' : i], ['window', i == null || i >= n ? '–' : `[${lo}..${i}]` + (i < k - 1 ? ' not full' : '')],
            ['front = max', updating ? 'updating' : dq.length ? nums[dq[0]] : '–']],
          hot: i == null || i >= n ? [] : ['i'] },
        { type: 'array', kind: 'queue', label: 'deque: [index] value, values decrease from front to back', showIndex: false,
          items: dq.map(d => `[${d}] ${nums[d]}`), marks: neutral ? {} : { ...dq.map(() => 'path'), ...dqMarks }, emptyText: '(empty)' },
      ];
    };

    r.step({
      lines: [3, 4], views: views(null),
      html: `<p>Goal: slide a window <b>${k}</b> number${k === 1 ? '' : 's'} wide across <code>nums</code> = [${nums.join(', ')}] and write down the largest number at each of its ${n - k + 1} position${n - k + 1 === 1 ? '' : 's'}.</p><p>Plan: keep the numbers that could still be the largest in a <b>deque</b>, a line of items that can be added or removed at both ends, front and back${L('', ' (Python has one ready-made: <code>deque</code> from the <code>collections</code> module)')}. The biggest stays at the front, so the front is always the maximum of the current window.</p>`,
    });
    r.step({
      lines: [3, 4], views: views(null),
      html: `<p>Reading the picture: in <b>nums</b>, the pointer <b>i</b> marks the newest number and the shaded band is the current window. <b>res</b> collects one maximum per window. The chips show <b>k</b>, <b>i</b>, the <b>window</b> range and <b>front = max</b>, the value at the front of the deque. The last row is the <b>deque</b>, which holds positions in <code>nums</code>, drawn as <code>[index] value</code>.</p>`,
    });

    /* Pacing: a kind of move is routine once it has been shown in full twice, but the first step of every turn of i
       is always shown, so no turn passes entirely off-screen. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let loopedTwice = false;                     /* the first time one value pops two entries in a row is shown in full */

    for (let i = 0; i < n; i++) {
      const x = nums[i];
      let pops = 0;
      const popped = [];                         /* values this turn removed from the back */
      let fresh = true;                          /* no step recorded yet for this i */
      if (dq.length && dq[0] <= i - k) {
        const f = dq[0];
        r.step({
          routine: repeat('drop') && !fresh, recap: `index ${f} (value ${nums[f]}) slid out of the window and left the front`, lines: [5, 6, 7, 8], views: views(i, { [i]: 'cur', [f]: 'read' }, { 0: 'read' }, null, true),
          html: `<p>The window is now <code>[${i - k + 1}..${i}]</code>. The front of the deque is index ${f} (value ${nums[f]}), which is left of the window.</p><div class="calc">${f} &lt;= ${i} - ${k} = ${i - k}</div><p>It has slid out, so drop it from the front. Only the front can be this old, because indices in the deque increase from front to back.</p>`,
        });
        dq.shift();
        fresh = false;
        out[f] = 'dim';
      }
      while (dq.length && nums[dq[dq.length - 1]] <= x) {
        const b = dq[dq.length - 1];
        let routine = repeat('pop') && !fresh;
        if (++pops === 2 && !loopedTwice) { loopedTwice = true; routine = false; }
        r.step({
          routine, recap: `${x} popped ${nums[b]} from the back`, lines: fresh ? [5, 6, 10, 11] : [10, 11], views: views(i, { [i]: 'cur', [b]: 'read' }, { [dq.length - 1]: 'read' }, null, true),
          html: `<p>New value <code>nums[${i}]</code> = <b>${x}</b>. Compare it with the back of the deque, index ${b}.</p><div class="calc">nums[${b}] = ${nums[b]} &lt;= ${x}</div><p>Pop it from the back. Index ${b} is older, so it leaves the window before index ${i} does. In every later window that holds ${nums[b]}, ${x} is there too and is at least as large. ${nums[b]} can never be a maximum again.</p>`,
        });
        dq.pop();
        popped.push(nums[b]);
        fresh = false;
        out[b] = 'dim';
      }
      const gone = popped.length ? `${x} popped ${popped.join(' and ')} from the back. ` : '';
      const why = dq.length
        ? `${gone}Index ${i} (value <b>${x}</b>) is pushed at the back, behind ${nums[dq[dq.length - 1]]}. ${nums[dq[dq.length - 1]]} is larger than ${x}, so the values still decrease from front to back.`
        : `${gone}${popped.length ? 'That emptied the deque' : i === 0 ? 'The deque was empty' : 'Nothing else was in the deque'}, so index ${i} (value <b>${x}</b>) is pushed into it alone.`;
      const alone = !dq.length;
      dq.push(i);
      r.step({
        routine: repeat(`push ${alone ? 'alone' : 'behind'} ${i < k - 1 ? 'filling' : 'full'}`) && !fresh, recap: `${x} joined the back of the deque as [${i}] ${x}`, lines: fresh ? [5, 6, 10, 13] : [10, 13], views: views(i, { [i]: 'cur' }, { [dq.length - 1]: 'cur' }),
        html: `<p>${why}</p>` + (alone
          ? `<p>It is the only candidate in the deque, so it is at the front and is the maximum for now.</p>`
          : `<p>It is the newest index, so it stays in the window longest and may become the maximum once larger values in front of it slide out.</p>`)
          + (i < k - 1 ? `<p>The window holds ${i + 1} of ${k} values, so there is nothing to record yet.</p>` : ''),
      });
      if (i >= k - 1) {
        const f = dq[0];
        res[i - k + 1] = nums[f];
        r.step({
          lines: [14, 15], views: views(i, { [f]: 'match' }, { 0: 'match' }, i - k + 1),
          html: `<p>The window <code>[${i - k + 1}..${i}]</code> is full. Its maximum is the front of the deque, because everything behind the front is smaller and everything larger was already removed.</p><div class="calc">res[${i - k + 1}] = nums[${f}] = <b>${nums[f]}</b></div>`,
        });
      }
    }

    r.step({
      lines: [18], views: views(null, null, null, null, false, true), done: true, answer: { label: 'Window maximums', text: `[${res.join(', ')}]` },
      html: `<p><span class="eq">All ${res.length} window${res.length === 1 ? '' : 's'} are done.</span> Each index was pushed once and removed at most once, so the work grows only in step with the length of <code>nums</code>, however large k is. That is what O(n) means.</p><p><code>res[j]</code> is the maximum of the window that starts at index <code>j</code> of <code>nums</code> and is ${k} wide:</p>`
        + res.map((v, j) => `<div class="calc">res[${j}] = max of nums[${j}..${j + k - 1}] = max(${nums.slice(j, j + k).join(', ')}) = <b>${v}</b></div>`).join(''),
    });
    return r.finish();
  }

  const insight = push => `<span class="k">for each new index i:</span>
front index &lt;= i - k   <span class="k">→ left the window, drop it</span>
back value &lt;= x        <span class="k">→ can never win again, pop it</span>
${push}           <span class="k">→ nums[front] is the window maximum</span>`;

  AlgoLab.register({
    id: 'sliding-window-maximum',
    category: 'Sliding Window',
    title: 'Sliding Window Maximum',
    subtitle: 'A decreasing deque keeps the maximum at the front',
    goal: 'Slide a window of k numbers across a list and report the largest number at each position.',
    complexity: 'O(n) time · O(k) space',
    idea: 'For every window of k consecutive values, report the largest. Scanning each window again costs O(n·k). A deque of indices, kept in decreasing order of value, hands over the maximum of each window in O(1).',
    insight: both(insight('push i      '), insight('dq.append(i)')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] maxSlidingWindow(int[] nums, int k) {',
        '    int n = nums.length;',
        '    int[] res = new int[n - k + 1];',
        '    Deque<Integer> dq = new ArrayDeque<>();   // indices',
        '    for (int i = 0; i < n; i++) {',
        '        int x = nums[i];',
        '        if (!dq.isEmpty() && dq.peekFirst() <= i - k) {',
        '            dq.pollFirst();',
        '        }',
        '        while (!dq.isEmpty() && nums[dq.peekLast()] <= x) {',
        '            dq.pollLast();',
        '        }',
        '        dq.offerLast(i);',
        '        if (i >= k - 1) {',
        '            res[i - k + 1] = nums[dq.peekFirst()];',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 3, -1, -3, 5, 3, 6, 7] },
      { id: 'k', label: 'k (1 to 5)', type: 'int', lo: 1, hi: 5, value: 3 },
    ],
    presets: [
      { label: 'classic, k = 3', values: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 } },
      { label: 'increasing', values: { nums: [1, 2, 4, 5, 7, 8, 9], k: 3 } },
      { label: 'decreasing', values: { nums: [9, 8, 6, 5, 3, 2, 1], k: 3 } },
      { label: 'k = 1', values: { nums: [4, -2, 7, 7, 1], k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: nums[i], the value entering' },
      { tone: 'read', label: 'comparing: the deque entry being checked, about to be removed' },
      { tone: 'match', label: 'accepted: the window maximum' },
      { tone: 'path', label: 'kept aside: candidates waiting in the deque' },
      { tone: 'dim', label: 'ruled out: can never be a maximum again' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'res fills in as each window completes.',
    openAt: 10,
    build,
  });
})();
