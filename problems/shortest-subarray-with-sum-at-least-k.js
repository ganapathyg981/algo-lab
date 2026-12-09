/* Shortest Subarray with Sum at Least K: prefix sums, plus a deque of start positions whose prefix sums increase from front to back. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const n = nums.length;
    const r = recorder(['Prefix sums', 'Slide with the deque']);
    const pre = [0];
    nums.forEach(x => pre.push(pre[pre.length - 1] + x));
    let built = false, best = n + 1, bestSeg = null;
    const dq = [];                               /* indices into pre; their pre values increase from front to back */
    const out = {};                              /* index into pre -> 'dim' once it can never be a useful start again */
    const neg = v => (v < 0 ? `(${v})` : `${v}`);
    const seg = (a, b) => `[${nums.slice(a, b).join(', ')}]`;
    const span = (a, b) => (b - a === 1 ? `nums[${a}]` : `nums[${a}..${b - 1}]`);

    /* j = current end position in pre (or null). nm = marks on nums, pm = extra marks on pre, dm = marks on deque cells. */
    const views = (o = {}) => {
      const cand = {};
      if (!o.neutral) dq.forEach(d => { cand[d] = 'path'; });
      return [
        { type: 'array', label: 'nums', items: nums, marks: o.nm || {} },
        { type: 'array', label: 'pre: pre[j] = sum of the first j numbers of nums', items: built ? pre : pre.map(() => ''), marks: o.neutral ? (o.pm || {}) : { ...out, ...cand, ...(o.pm || {}) },
          pointers: { j: o.j ?? null } },
        { type: 'vars', items: [['k', k], ['j', o.j ?? '–'], ['best', best > n ? `${best} (none yet)` : best]], hot: o.hot || [] },
        { type: 'array', kind: 'queue', label: 'deque: possible starts, drawn as [position] pre value; values increase from front to back', showIndex: false,
          items: dq.map(d => `[${d}] ${pre[d]}`), marks: o.neutral ? {} : { ...dq.map(() => 'path'), ...(o.dm || {}) }, emptyText: '(empty)' },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the <b>shortest</b> run of neighbouring numbers in <code>nums</code> = [${nums.join(', ')}] that adds up to <b>at least k = ${k}</b>, and report its length, or -1 if no run reaches ${k}.</p>`
        + `<p><b>The plan:</b> adding up every run is about n² sums. If all numbers were positive, a simple sliding window would do, but a negative number can make a longer run smaller, and that breaks the window. The trick: turn runs into <b>differences of running totals</b>, and keep the useful starting points in a <b>deque</b>, a line of items that can be added or removed at both ends, front and back${L('', ' (Python has one ready-made: <code>deque</code> from the <code>collections</code> module)')}.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the input. <code>pre</code> is one cell longer: <code>pre[j]</code> will hold the sum of the first <code>j</code> numbers, and the pointer <code>j</code> marks the end being tried. The chips show <code>k</code>, <code>j</code> and <code>best</code>, the shortest length found so far. The last row is the deque: positions of <code>pre</code> that could still be the start of the answer, drawn as <code>[position] pre value</code>.</p>`,
    });

    built = true;
    r.step({
      phase: 0, lines: [3, 4, 5], views: views({ hot: ['best'] }),
      html: `<p><b>Phase 1: prefix sums.</b> A prefix sum is a running total from the start. <code>pre[0] = 0</code> (nothing taken yet), and each next cell adds one more number.</p>`
        + nums.map((x, i) => `<div class="calc">pre[${i + 1}] = pre[${i}] + nums[${i}] = ${pre[i]} + ${neg(x)} = <b>${pre[i + 1]}</b></div>`).join('')
        + `<p>Why bother? Because the sum of any run is now one subtraction: the numbers from index <code>i</code> up to index <code>j - 1</code> add up to <code>pre[j] - pre[i]</code>. So the question becomes: find two positions <code>i &lt; j</code> in <code>pre</code> with <code>pre[j] - pre[i] &gt;= ${k}</code> and <code>j - i</code> as small as possible.</p>`
        + `<p>${L('<code>long</code> is a whole-number type with a bigger range than <code>int</code>, in case the totals get huge.', '<code>[0] * (n + 1)</code> makes a list of <code>n + 1</code> zeros to fill in. Python whole numbers have no size limit, so huge totals are safe.')} <code>best = n + 1 = ${n + 1}</code> is longer than any real run, so it means "nothing found yet".</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidFront = false, saidBack = false, saidPush = false, saidMiss = false;

    for (let j = 0; j <= n; j++) {
      let fresh = true;
      const found = [], popped = [];
      while (dq.length && pre[j] - pre[dq[0]] >= k) {
        const f = dq[0], len = j - f, sum = pre[j] - pre[f], better = len < best, was = best;
        const first = !saidFront;
        saidFront = true;
        if (better) { best = len; bestSeg = [f, j]; }
        const nm = {};
        for (let t = f; t < j; t++) nm[t] = better ? 'match' : 'read';
        r.step({
          routine: !better && !fresh && repeat('front'), recap: `${span(f, j)} sums to ${sum}, length ${len}, no shorter than ${was}; start ${f} left the front`,
          phase: 1, lines: fresh ? [7, 8, 9] : [8, 9], views: views({ j, nm, pm: { [j]: 'cur', [f]: 'read' }, dm: { 0: 'read' }, hot: better ? ['j', 'best'] : ['j'] }),
          html: `<p>End position <code>j = ${j}</code>, where <code>pre[${j}] = ${pre[j]}</code>. Try the start at the <b>front</b> of the deque, position ${f}.</p>`
            + `<div class="calc">pre[${j}] - pre[${f}] = ${pre[j]} - ${neg(pre[f])} = <b>${sum}</b> &gt;= ${k}</div>`
            + `<p>So ${span(f, j)} = ${seg(f, j)} reaches ${k}. Its length is <code>j - ${f} = ${len}</code>. ${better ? `<span class="eq">${was > n ? 'It is the first run that works' : `${len} is shorter than ${was}`}: <code>best = ${len}</code></span>.` : `That is not shorter than <code>best = ${was}</code>, so <code>best</code> stays.`}</p>`
            + (first
              ? `<p>Now start ${f} is <b>removed from the front</b> for good (${L('<code>pollFirst</code>', '<code>popleft</code>')} takes the front item out and returns it). That is safe: any later end paired with start ${f} would give a longer run than this one, so start ${f} can never do better than it just did.</p><p>Why the front? The deque is kept so that its smallest <code>pre</code> value is at the front, and the smallest start total gives the largest difference. If the front does not reach ${k}, no one behind it will.</p>`
              : `<p>Start ${f} leaves the front: with any later end it would only give a longer run.</p>`),
        });
        dq.shift();
        out[f] = 'dim';
        found.push(f);
        fresh = false;
      }
      const missFront = dq.length ? dq[0] : null;      /* the front that failed the test, if any */
      while (dq.length && pre[dq[dq.length - 1]] >= pre[j]) {
        const b = dq[dq.length - 1];
        const first = !saidBack;
        saidBack = true;
        r.step({
          routine: !fresh && repeat('back'), recap: `pre[${b}] = ${pre[b]} >= pre[${j}] = ${pre[j]}: start ${b} left the back`,
          phase: 1, lines: fresh ? [7, 11, 12] : [11, 12], views: views({ j, pm: { [j]: 'cur', [b]: 'read' }, dm: { [dq.length - 1]: 'read' }, hot: ['j'] }),
          html: `<p>${fresh ? `End position <code>j = ${j}</code>, where <code>pre[${j}] = ${pre[j]}</code>. ${missFront != null && missFront !== b ? `The front start, position ${missFront}, gives only ${pre[j]} - ${neg(pre[missFront])} = ${pre[j] - pre[missFront]}, less than ${k}, so no run ending here works. ` : ''}` : ''}Before position ${j} joins as a possible start, compare it with the <b>back</b> of the deque, position ${b}.</p>`
            + `<div class="calc">pre[${b}] = ${pre[b]} &gt;= ${pre[j]} = pre[${j}]</div>`
            + (first
              ? `<p>Position ${j} is a <b>later</b> start with a total that is <b>no bigger</b>. For any future end, starting at ${j} gives a sum at least as large as starting at ${b}, and a shorter run. So start ${b} can never be the better choice again: remove it from the back (${L('<code>pollLast</code>', '<code>dq.pop()</code>')}).</p><p>This is where negative numbers show up: the total only fails to grow when the numbers in between add up to zero or less${j - b === 1 ? `, here <code>nums[${b}] = ${nums[b]}</code>` : ''}.</p>`
              : `<p>Position ${j} starts later and its total is no bigger, so it beats start ${b} for every future end. Start ${b} leaves the back.</p>`),
        });
        dq.pop();
        out[b] = 'dim';
        popped.push(b);
        fresh = false;
      }
      const miss = fresh && dq.length ? `<p>The front start, position ${dq[0]}, gives <code>pre[${j}] - pre[${dq[0]}] = ${pre[j]} - ${neg(pre[dq[0]])} = ${pre[j] - pre[dq[0]]}</code>, which is less than ${k}. ${!saidMiss ? `The front has the smallest total in the deque, so every other start gives even less: no run ending here reaches ${k}.` : `No run ending here reaches ${k}.`}</p>` : '';
      if (miss) saidMiss = true;
      const behind = dq.length ? dq[dq.length - 1] : null;
      dq.push(j);
      const firstPush = !saidPush;
      saidPush = true;
      const kindPush = `push ${behind == null ? 'alone' : 'behind'} ${miss ? 'miss' : 'plain'}`;
      r.step({
        routine: !fresh && repeat(kindPush), recap: `position ${j} joined the back of the deque as [${j}] ${pre[j]}`,
        phase: 1, lines: fresh ? [7, 14] : [14], views: views({ j, pm: { [j]: 'cur' }, dm: { [dq.length - 1]: 'cur' }, hot: ['j'] }),
        html: (fresh ? `<p>End position <code>j = ${j}</code>, where <code>pre[${j}] = ${pre[j]}</code>.${j === 0 ? ' The deque is empty, so there is no start to pair it with yet.' : !dq.length || dq.length === 1 ? ' The deque is empty, so there is no start to pair it with.' : ''}</p>` : '')
          + miss
          + `<p>Position ${j} joins the <b>back</b> of the deque: it may be the start of a run that ends later.${behind != null ? ` It sits behind position ${behind}, and ${pre[behind]} &lt; ${pre[j]}, so the totals still increase from front to back.` : ''}</p>`
          + (firstPush ? `<p>${j === 0 ? 'Position 0 means "start at the very first number". ' : ''}<b>Phase 2</b> repeats three moves for every <code>j</code>: use up starts at the front that reach ${k}, throw out starts at the back that the new position beats, then add the new position.</p>` : ''),
      });
    }

    const ok = best <= n;
    const nm = {};
    if (ok) for (let t = bestSeg[0]; t < bestSeg[1]; t++) nm[t] = 'match';
    const total = pre[n], biggest = (() => { let b = -Infinity; for (let a = 0; a < n; a++) for (let c = a + 1; c <= n; c++) b = Math.max(b, pre[c] - pre[a]); return b; })();
    r.step({
      phase: 1, lines: [16], views: views({ neutral: true, nm, pm: ok ? { [bestSeg[0]]: 'match', [bestSeg[1]]: 'match' } : {} }), done: true,
      answer: { label: 'Shortest length', text: ok ? best : -1 },
      html: (ok
        ? `<p><span class="eq">The shortest run that adds up to at least ${k} has length ${best}</span>: ${span(bestSeg[0], bestSeg[1])} = ${seg(bestSeg[0], bestSeg[1])}.</p><div class="calc">pre[${bestSeg[1]}] - pre[${bestSeg[0]}] = ${pre[bestSeg[1]]} - ${neg(pre[bestSeg[0]])} = <b>${pre[bestSeg[1]] - pre[bestSeg[0]]}</b> &gt;= ${k}</div>`
        : `<p><span class="no"><code>best</code> is still ${n + 1}, longer than the whole list, so no run reaches ${k}: the answer is -1.</span> The largest sum any run manages is ${biggest}${total === biggest ? ', the whole list' : ''}.</p>`)
        + `<p>This is correct because a start was only ever thrown away when it could no longer give a shorter answer: at the front after it had been used with its nearest possible end, at the back when a later start with a total no bigger replaced it. <code>${L('best &lt;= n ? best : -1', 'best if best &lt;= n else -1')}</code> means "if best is at most n give best, otherwise -1".</p>`,
    });
    return r.finish();
  }

  const insight = push => `<span class="k">sum of nums[i..j-1] = pre[j] - pre[i].  For each end j:</span>
pre[j] - pre[front] &gt;= k   <span class="k">→ record j - front, drop the front (it can only get longer)</span>
pre[back] &gt;= pre[j]        <span class="k">→ drop the back (j is later and no bigger: always better)</span>
${push}              <span class="k">→ deque totals stay increasing from front to back</span>`;

  AlgoLab.register({
    id: 'shortest-subarray-with-sum-at-least-k',
    category: 'Sliding Window',
    title: 'Shortest Subarray with Sum at Least K',
    subtitle: 'Prefix sums and a deque of increasing start totals',
    goal: 'Find the length of the shortest run of neighbouring numbers that adds up to at least k, when numbers may be negative.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Find the shortest subarray whose sum is at least k. Checking every subarray is O(n²), and negative numbers break the usual sliding window. With prefix sums a subarray sum is pre[j] − pre[i]; a deque keeps only the start positions that can still win, with their prefix sums increasing, so every position is added once and removed at most once.',
    insight: both(insight('push j       '), insight('dq.append(j) ')),
    code: {
      lang: 'Java',
      lines: [
        'static int shortestSubarray(int[] nums, int k) {',
        '    int n = nums.length;',
        '    long[] pre = new long[n + 1];',
        '    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];',
        '    int best = n + 1;',
        '    Deque<Integer> dq = new ArrayDeque<>();   // positions in pre',
        '    for (int j = 0; j <= n; j++) {',
        '        while (!dq.isEmpty() && pre[j] - pre[dq.peekFirst()] >= k) {',
        '            best = Math.min(best, j - dq.pollFirst());',
        '        }',
        '        while (!dq.isEmpty() && pre[dq.peekLast()] >= pre[j]) {',
        '            dq.pollLast();',
        '        }',
        '        dq.offerLast(j);',
        '    }',
        '    return best <= n ? best : -1;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 7)', type: 'ints', max: 7, min: 1, lo: -99, hi: 99, value: [2, -1, 2] },
      { id: 'k', label: 'k (1 to 300)', type: 'int', lo: 1, hi: 300, value: 3 },
    ],
    presets: [
      { label: 'a negative in the middle', values: { nums: [2, -1, 2], k: 3 } },
      { label: 'mixed, k = 8', values: { nums: [4, -3, 2, 6, -1, 5], k: 8 } },
      { label: 'bigger numbers, k = 167', values: { nums: [84, -37, 32, 40, 95], k: 167 } },
      { label: 'out of reach (-1)', values: { nums: [1, 2], k: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: pre[j], the end being tried, and its new deque entry' },
      { tone: 'read', label: 'comparing: the deque entry being checked, and a run that works but is not shorter' },
      { tone: 'match', label: 'accepted: a run that becomes the shortest so far, and the final answer' },
      { tone: 'path', label: 'kept aside: start positions waiting in the deque' },
      { tone: 'dim', label: 'ruled out: starts that can no longer give a shorter run' },
    ],
    answerHint: 'best shrinks as shorter runs are found.',
    openAt: 5,
    build,
  });
})();
