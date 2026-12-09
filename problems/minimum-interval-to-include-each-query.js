/* Minimum Interval to Include Each Query. Sort intervals by start and queries by value; a min-heap keyed by size
   holds every interval that has started. Intervals are drawn as rows of a grid whose columns are the numbers 0..11. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 11, MAX = 5;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T + 1 }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Intervals: write each one as start-end, for example 1-4, 2-4.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Intervals: keep every number between 0 and ${T}.`);
      if (a > b) throw new Error(`Intervals: ${a}-${b} ends before it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Intervals: enter at least one interval.');
    if (out.length > MAX) throw new Error(`Intervals: enter at most ${MAX} intervals.`);
    return out;
  }

  /* rows: [{ name, iv: [start, end], tone }]. Both ends are included, so [1, 3] fills columns 1, 2 and 3. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    rows.forEach((row, r) => {
      rowLabels.push((row.iv && !row.plain ? row.name + ' ' + tag(row.iv) : row.name).padStart(10).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c <= row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : on && row.plain ? 'q' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ intervals, queries }, L) {
    const pr = (sz, e) => L(`{${sz}, ${e}}`, `(${sz}, ${e})`);   /* one heap entry: a Java int[] pair, a Python tuple */
    let a = parse(intervals);
    const n = a.length, size = iv => iv[1] - iv[0] + 1;
    const r = recorder(['Sort both lists', 'Answer each query', 'Restore the order']);
    let sorted = queries.slice(), isSorted = false;
    const heap = [];                 /* interval indices, kept in the order a min-heap by size would hand them out */
    const state = [];                /* per interval: undefined not added, 'path' in the heap, 'dim' thrown away */
    const res = new Map();
    let ans = null, i = 0;

    /* qi = position in sorted being answered; o.cur / o.bad / o.match = interval index to highlight this step */
    const views = (qi, o = {}) => {
      const q = qi != null ? sorted[qi] : null;
      const tone = k => k === o.match ? 'match' : k === o.bad ? 'bad' : k === o.cur ? 'cur' : state[k];
      const sm = {};
      sorted.forEach((x, k) => { if (isSorted && res.has(x) && k !== qi) sm[k] = 'done'; });
      if (qi != null) sm[qi] = 'cur';
      return [
        timeline(isSorted ? 'intervals, sorted by start, and the query' : 'intervals, as given', [
          ...a.map((iv, k) => ({ name: k + ':', iv, tone: tone(k) })),
          q != null ? { name: 'q = ' + q, iv: [q, q], tone: 'cur', plain: true } : { name: 'q' },
        ]),
        { type: 'vars', items: { i: isSorted ? i : '–', q: q ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: isSorted ? L('sorted: the queries, smallest first', 'sorted_queries: the queries, smallest first') : 'queries, as given', items: sorted, marks: sm, pointers: { q: qi } },
        { type: 'array', label: 'res: answer for the query above it', items: sorted.map(x => (isSorted && res.has(x) ? res.get(x) : '·')), marks: qi != null && o.answered ? { [qi]: res.get(q) === -1 ? 'bad' : 'match' } : {} },
        { type: 'array', label: L('heap of {size, end}: smallest size comes out first', 'heap of (size, end) tuples: smallest size comes out first'), items: heap.map(k => pr(size(a[k]), a[k][1])),
          marks: Object.fromEntries(heap.map((k, j) => [j, tone(k)])), emptyText: '(empty)' },
        { type: 'array', label: `ans, for the queries in their original order [${queries.join(', ')}]`, items: ans || queries.map(() => '·'), marks: ans ? Object.fromEntries(ans.map((x, k) => [k, x === -1 ? 'bad' : 'match'])) : {} },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> an interval [l, r] covers every number from l to r, both included, and its size is r - l + 1. Here are ${n}: ${a.map(show).join(', ')}. For each query number in [${queries.join(', ')}], find the size of the <b>smallest</b> interval that contains it, or -1 if none does.</p>`
        + `<p><b>The plan:</b> checking every interval for every query repeats the same work over and over. Instead answer the queries from smallest to largest while adding intervals in order of their start. The intervals that could contain the current query wait in a heap that always shows the smallest one, and nothing is ever looked at twice.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the grid is one interval drawn over the numbers 0 to ${T}, labelled with its position and [start,end]; the last row will mark the query <code>q</code> with a single cell. Below are the queries with a pointer on the one being answered, <code>res</code> (the answer found for each), the heap (explained when it is created), and <code>ans</code>, the final answers. The chips show <code>i</code>, the position of the next interval not yet added, and <code>q</code>.</p>`,
    });

    const beforeA = a.map(show).join(', ');
    a = a.slice().sort((x, y) => x[0] - y[0]);
    sorted = queries.slice().sort((x, y) => x - y);
    isSorted = true;
    r.step({
      lines: [2, 3, 4, 6, 7, 8, 9], views: views(null),
      html: `<p>Sort the intervals by start (the rule <code>${L('(a, b) -&gt; a[0] - b[0]', 'key=lambda a: a[0]')}</code> tells <code>sort</code> to compare first numbers)${a.map(show).join(', ') === beforeA ? '; they were already in order' : `: ${a.map(show).join(', ')}`}. Sort a copy of the queries too: [${sorted.join(', ')}]. The original <code>queries</code> stays untouched because the answers must come back in that order.</p>`
        + L(`<p>Two helpers are created. <code>heap</code> is a <code>PriorityQueue</code>, a store that always hands back its smallest item first; it will hold a pair {size, end} per interval, smallest size on top. <code>res</code> is a <code>HashMap</code>, a lookup table from a query to its answer.</p>`,
          `<p>Two helpers are created. <code>heap</code> is a plain list that the <code>heapq</code> module keeps as a heap, a store that always hands back its smallest item first; it will hold a tuple (size, end) per interval, smallest size on top (<code>heap[0]</code>). <code>res</code> is a dictionary (a <code>dict</code>, Python's hash map), a lookup table from a query to its answer.</p>`),
    });

    let saidPush = false, saidPop = false, saidLazy = false, saidNone = false;
    sorted.forEach((q, qi) => {
      let intro = `Query <b>${q}</b>. `, moved = false;
      if (res.has(q)) intro = `Query <b>${q}</b> again. `;
      while (i < n && a[i][0] <= q) {
        const k = i, iv = a[k];
        state[k] = 'path';
        heap.push(k); heap.sort((x, y) => size(a[x]) - size(a[y]) || x - y);
        i++;
        r.step({
          phase: 1, lines: [10, 11, 12, 13, 14], views: views(qi, { cur: k, hot: ['i', 'q'] }),
          html: `<p>${intro}${saidPush ? '' : 'First add every interval that has started by now: an interval that starts after the query cannot contain it. '}Interval ${k} is ${show(iv)}.</p>`
            + `<div class="calc">intervals[${k}][0] &lt;= q → ${iv[0]} &lt;= ${q} → <b>yes</b>, it has started</div>`
            + `<div class="calc">size = r - l + 1 = ${iv[1]} - ${iv[0]} + 1 = <b>${size(iv)}</b>  → ${L(`heap.offer({${size(iv)}, ${iv[1]}})`, `heapq.heappush(heap, (${size(iv)}, ${iv[1]}))`)}</div>`
            + `<p>${saidPush ? '' : L('The pair', 'The tuple') + ' keeps the size (what the heap sorts by, and the answer we want) and the end (to check later whether the interval still reaches the query). '}${heap[0] === k ? (heap.length === 1 ? 'It is the only item in the heap.' : `It is the smallest in the heap, so it sits on top.`) : `${pr(size(a[heap[0]]), a[heap[0]][1])} is smaller and stays on top.`}</p>`,
        });
        intro = ''; saidPush = true; moved = true;
      }
      const stopAdd = i < n ? `Interval ${i}, ${show(a[i])}, starts after ${q}, so it is not added yet.` : (moved ? 'All intervals have now been added.' : 'There are no more intervals to add.');
      while (heap.length && a[heap[0]][1] < q) {
        const k = heap.shift(), iv = a[k];
        state[k] = 'dim';
        r.step({
          phase: 1, lines: [16, 17], views: views(qi, { bad: k, hot: ['q'] }),
          html: `<p>${intro}${moved || !intro ? '' : stopAdd + ' '}Now look at the top of the heap, ${pr(size(iv), iv[1])}, which is interval ${show(iv)}.</p>`
            + `<div class="calc">${L('heap.peek()[1]', 'heap[0][1]')} &lt; q → ${iv[1]} &lt; ${q} → <b>yes</b>, it ends before the query</div>`
            + `<p><span class="no">${show(iv)} does not reach ${q}, so it cannot be the answer.</span> ${saidPop ? 'Throw it away.' : `Throw it away with <code>${L('poll()', 'heapq.heappop(heap)')}</code>. That is safe for good: the queries only get larger from here, so an interval that ends before ${q} ends before all of them.`}</p>`,
        });
        intro = ''; saidPop = true; moved = true;
      }
      const top = heap.length ? heap[0] : -1;
      const val = top < 0 ? -1 : size(a[top]);
      const again = res.has(q);
      res.set(q, val);
      const stale = heap.slice(1).filter(k => a[k][1] < q);
      r.step({
        phase: 1, lines: [18], views: views(qi, { match: top < 0 ? undefined : top, answered: true, hot: ['q'] }),
        answer: { label: 'Answers so far', text: sorted.filter((x, k) => k <= qi).map(x => `${x}→${res.get(x)}`).join(', ') },
        html: `<p>${intro}${intro ? (again ? 'Nothing new has started and the top of the heap is unchanged. ' : stopAdd + ' ') : ''}`
          + (top < 0
            ? `<span class="no">The heap is empty: no interval that has started still reaches ${q}.</span> ${saidNone ? '' : L('The part <code>heap.isEmpty() ? -1 : ...</code> reads "if the heap is empty use -1, otherwise use the top". ', 'The part <code>... if heap else -1</code> reads "use the top if the heap is not empty, otherwise use -1" (an empty list counts as false). ')}<code>${L(`res.put(${q}, -1)`, `res[${q}] = -1`)}</code>.</p>`
            : `The top of the heap is ${pr(val, a[top][1])}, interval ${show(a[top])}. It started at or before ${q} (or it would not be in the heap) and it ends at ${a[top][1]}, not before ${q}, so it contains ${q}. <span class="eq">Being on top, it is the smallest such interval: <code>${L(`res.put(${q}, ${val})`, `res[${q}] = ${val}`)}</code>.</span></p>`)
          + (stale.length && !saidLazy ? `<p>Notice ${stale.map(k => show(a[k])).join(' and ')} deeper in the heap: it also ends before ${q}, yet it stays. Only the top is ever checked, so a dead interval is harmless until it reaches the top, and then it is thrown away.</p>` : ''),
      });
      if (stale.length) saidLazy = true;
      if (top < 0) saidNone = true;
    });

    ans = queries.map(q => res.get(q));
    const reordered = queries.join() !== sorted.join();
    r.step({
      phase: 2, lines: [20, 21, 22, 23], views: views(null), done: true,
      answer: { label: 'Smallest sizes', text: `[${ans.join(', ')}]` },
      html: `<p>Every query has an answer in <code>res</code>. ${reordered ? `They were answered in sorted order, [${sorted.join(', ')}], but must be returned in the original order, [${queries.join(', ')}], so` : 'Now'} look each original query up in <code>res</code>:</p>`
        + `<div class="calc">${queries.map(q => `${q} → ${res.get(q)}`).join(',  ')}</div>`
        + `<p><span class="eq">Return [${ans.join(', ')}].</span> This is correct because, for each query, the heap held exactly the intervals that start at or before it, the top was only used once it also ends at or after the query, and the top is always the smallest size.</p>`,
    });
    return r.finish();
  }

  const insight = entry => `<span class="k">queries handled smallest first; heap holds ${entry}</span>
interval.start &lt;= q   <span class="k">→ it has started: push it</span>
top.end &lt; q           <span class="k">→ it is over, now and for later queries: pop it</span>
<span class="k">answer = size on top of the heap, or -1 if it is empty</span>`;

  AlgoLab.register({
    id: 'minimum-interval-to-include-each-query',
    category: 'Intervals',
    title: 'Minimum Interval to Include Each Query',
    subtitle: 'Sort both lists, keep started intervals in a min-heap by size',
    goal: 'For each query number, find the size of the smallest interval that contains it, or -1.',
    complexity: 'O(n log n + q log q) time · O(n + q) space',
    idea: 'For every query, report the size of the smallest interval containing it. Checking all intervals for each query costs O(n·q). Sort the intervals by start and answer the queries from smallest to largest: push each interval into a min-heap (ordered by size) once the query has reached its start, pop from the top any interval that ends before the query, and the top that remains is the answer.',
    insight: both(insight('{size, end}'), insight('(size, end)')),
    code: {
      lang: 'Java',
      lines: [
        'int[] minInterval(int[][] intervals, int[] queries) {',
        '    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);',
        '    int[] sorted = queries.clone();',
        '    Arrays.sort(sorted);',
        '    // heap of {size, end}: smallest size on top',
        '    PriorityQueue<int[]> heap =',
        '        new PriorityQueue<>((a, b) -> a[0] - b[0]);',
        '    Map<Integer, Integer> res = new HashMap<>();',
        '    int i = 0;',
        '    for (int q : sorted) {',
        '        while (i < intervals.length && intervals[i][0] <= q) {',
        '            int l = intervals[i][0], r = intervals[i][1];',
        '            heap.offer(new int[]{r - l + 1, r});',
        '            i++;',
        '        }',
        '        while (!heap.isEmpty() && heap.peek()[1] < q)',
        '            heap.poll();  // ends before q: useless now',
        '        res.put(q, heap.isEmpty() ? -1 : heap.peek()[0]);',
        '    }',
        '    int[] ans = new int[queries.length];',
        '    for (int k = 0; k < queries.length; k++)',
        '        ans[k] = res.get(queries[k]);',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Intervals as start-end (up to ${MAX}, numbers 0 to ${T})`, type: 'text', max: 48, min: 3, value: '1-4, 2-4, 3-6, 4-4' },
      { id: 'queries', label: 'queries (up to 5)', type: 'ints', max: 5, min: 1, lo: 0, hi: T, value: [2, 3, 4, 5] },
    ],
    presets: [
      { label: 'classic', values: { intervals: '1-4, 2-4, 3-6, 4-4', queries: [2, 3, 4, 5] } },
      { label: 'unsorted queries, a miss', values: { intervals: '2-3, 2-5, 1-8, 10-11', queries: [2, 9, 5, 11] } },
      { label: 'dead interval stays in the heap', values: { intervals: '0-2, 1-9, 5-6', queries: [6, 1] } },
      { label: 'nothing contains them', values: { intervals: '1-2, 6-7', queries: [4, 0, 9] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the query, the interval being added' },
      { tone: 'match', label: 'accepted: the smallest interval containing the query' },
      { tone: 'bad', label: 'rejected: ends before the query, or no interval found (-1)' },
      { tone: 'path', label: 'kept aside: intervals waiting in the heap' },
      { tone: 'done', label: 'finished: queries already answered' },
      { tone: 'dim', label: 'ruled out: thrown away, too far left for all later queries' },
      { label: '• = not added yet' },
    ],
    openAt: 5,
    build,
  });
})();
