/* Merge Intervals. Sort by start, then sweep once: each interval either stretches the last block or starts a new one.
   Intervals are drawn as rows of a grid whose columns are the numbers 0..11, which reads as a timeline. */
(function () {
  const { recorder } = AlgoLab;
  const T = 11, MAX = 7;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T + 1 }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Intervals: write each one as start-end, for example 1-3, 2-6.');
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
    (rows.length ? rows : [{ name: '(empty)' }]).forEach((row, r) => {
      /* every label is padded to the same width, so the columns of the two grids line up */
      rowLabels.push((row.iv ? (row.name ? row.name + ' ' : '') + tag(row.iv) : row.name).padStart(10).replace(/ /g, '\u00a0'));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c <= row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ intervals }, L) {
    let a = parse(intervals);
    const n = a.length;
    const r = recorder(['Sort by start', 'Sweep and merge']);
    const res = [];
    let sorted = false;

    /* i = index being read (null before the loop), o.inTone / o.lastTone colour the two intervals being compared */
    const views = (i, o = {}) => [
      timeline(sorted ? 'intervals, sorted by start' : 'intervals, as given', a.map((iv, k) => ({
        name: k + ':', iv, tone: o.final ? 'done' : k === i ? (o.inTone || 'cur') : (i != null && k < i) ? 'done' : undefined,
      }))),
      { type: 'vars', items: { i: i ?? '–', cur: i != null && i < n && !o.final ? show(a[i]) : '–', last: res.length ? show(res[res.length - 1]) : '–' }, hot: o.hot || [] },
      timeline('res: the merged blocks so far', res.map((iv, k) => ({
        iv, tone: o.final ? 'match' : k === res.length - 1 ? (o.lastTone || 'read') : 'match',
      }))),
    ];

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> an interval is a stretch of the number line from a start to an end, both included. Here are ${n}: ${a.map(show).join(', ')}. Wherever two of them overlap (share at least one number, even just a touching end), join them into one, and return the blocks that are left.</p>`
        + `<p><b>The plan:</b> comparing every interval with every other one is slow and the joins keep changing. Instead sort them by start. Then each interval can only overlap the block built just before it, so one pass from left to right is enough.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the top grid is one interval, drawn as a bar over the numbers 0 to ${T}; the row label gives its position in the list and its [start,end]. The bottom grid, <code>res</code>, is the answer being built, one row per merged block. The chips show <code>i</code> (the position being read), <code>cur</code> (the interval at that position) and <code>last</code> (the newest block in <code>res</code>).</p>`,
    });

    const before = a.map(show).join(', ');
    a = a.slice().sort((x, y) => x[0] - y[0]);
    sorted = true;
    const same = a.map(show).join(', ') === before;
    r.step({
      lines: [2], views: views(null),
      html: `<p>Sort the intervals by their start. ${L('The part <code>(a, b) -&gt; a[0] - b[0]</code> is a small rule handed to <code>sort</code>: it says "to order two intervals a and b, compare their first numbers".', 'The part <code>key=lambda a: a[0]</code> is a small rule handed to <code>sort</code>: it says "to order the intervals, compare the first number of each interval a".')}</p>`
        + `<p>${same ? 'These were already in that order, so nothing moved.' : `The rows are now ordered by start: ${a.map(show).join(', ')}.`} From here on, an interval lower in the grid never starts before one above it.</p>`,
    });

    res.push(a[0].slice());
    r.step({
      phase: 1, lines: [3, 4], views: views(0, { hot: ['last'], lastTone: 'cur' }),
      html: `<p><code>res</code> is a list (${L('an <code>ArrayList</code> grows as items are added', 'a Python list grows as items are appended')}). The first interval ${show(a[0])} has nothing before it to merge with, so it goes in as the first block.</p>`
        + (n === 1 ? '' : `<p>Every later interval will be compared with <code>last</code>, the newest block in <code>res</code>.</p>`),
    });

    let saidWhy = false;
    for (let i = 1; i < n; i++) {
      const cur = a[i], last = res[res.length - 1], lastWas = show(last);
      if (cur[0] <= last[1]) {
        const end = Math.max(last[1], cur[1]), grew = end > last[1];
        last[1] = end;
        r.step({
          lines: [5, 6, 7, 8, 9], views: views(i, { hot: ['i', 'cur', 'last'] }),
          html: `<p><code>cur</code> = ${show(cur)}, <code>last</code> = ${lastWas}. Does <code>cur</code> start at or before the point where <code>last</code> ends?</p>`
            + `<div class="calc">cur[0] &lt;= last[1] → ${cur[0]} &lt;= ${lastWas.split(', ')[1].replace(']', '')} → <b>yes, they overlap</b></div>`
            + `<div class="calc">last[1] = max(${lastWas.split(', ')[1].replace(']', '')}, ${cur[1]}) = <b>${end}</b></div>`
            + `<p>${grew ? `${show(cur)} reaches further right, so the block stretches to ${show(last)}.` : `${show(cur)} ends inside the block, so the block stays ${show(last)}. Taking the larger end (<code>max</code>) is what protects against shrinking it here.`} Nothing new is added to <code>res</code>.</p>`,
        });
      } else {
        res.push(cur.slice());
        r.step({
          lines: [5, 6, 7, 8, 10, 11], views: views(i, { hot: ['i', 'cur', 'last'], lastTone: 'cur' }),
          html: `<p><code>cur</code> = ${show(cur)}, <code>last</code> = ${lastWas}. Does <code>cur</code> start at or before the point where <code>last</code> ends?</p>`
            + `<div class="calc">cur[0] &lt;= last[1] → ${cur[0]} &lt;= ${last[1]} → <b>no, there is a gap</b></div>`
            + `<p>${show(cur)} starts after ${lastWas} ends${saidWhy ? '' : `, and because of the sorting every later interval starts at ${cur[0]} or later too, so nothing can ever join ${lastWas} again`}. Block ${lastWas} is final, and ${show(cur)} is added to <code>res</code> as a new block.</p>`,
        });
        saidWhy = true;
      }
    }

    r.step({
      lines: [14], views: views(null, { final: true }), done: true,
      answer: { label: 'Merged', text: res.map(show).join(', ') },
      html: `<p><span class="eq">Every interval has been read. ${n} ${n === 1 ? 'interval' : 'intervals'} became ${res.length} ${res.length === 1 ? 'block' : 'blocks'}: ${res.map(show).join(', ')}.</span></p>`
        + `<p>This is correct because, in start order, an interval that does not reach the newest block cannot reach any older one either, so comparing with <code>last</code> alone never misses an overlap.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'merge-intervals',
    category: 'Intervals',
    title: 'Merge Intervals',
    subtitle: 'Sort by start, then stretch or start a new block',
    goal: 'Join every group of overlapping intervals into one, and list what is left.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Given a list of intervals, merge all that overlap. Checking every pair again and again after each join is slow. Sort by start instead: now an interval can only overlap the block that was built just before it, so one left-to-right pass finishes the job.',
    insight: `<span class="k">after sorting by start, compare only with the newest block</span>
cur.start &lt;= last.end   <span class="k">→ overlap: last.end = max(last.end, cur.end)</span>
cur.start &gt;  last.end   <span class="k">→ gap: last is final, cur starts a new block</span>`,
    code: {
      lang: 'Java',
      lines: [
        'int[][] merge(int[][] intervals) {',
        '    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);',
        '    List<int[]> res = new ArrayList<>();',
        '    res.add(intervals[0]);',
        '    for (int i = 1; i < intervals.length; i++) {',
        '        int[] last = res.get(res.size() - 1);',
        '        int[] cur = intervals[i];',
        '        if (cur[0] <= last[1]) {',
        '            last[1] = Math.max(last[1], cur[1]);',
        '        } else {',
        '            res.add(cur);  // gap: new block',
        '        }',
        '    }',
        '    return res.toArray(new int[0][]);',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Intervals as start-end (up to ${MAX}, numbers 0 to ${T})`, type: 'text', max: 60, min: 1, value: '0-2, 1-5, 7-8, 10-11' },
    ],
    presets: [
      { label: 'classic', values: { intervals: '0-2, 1-5, 7-8, 10-11' } },
      { label: 'unsorted, one inside another', values: { intervals: '7-9, 1-8, 3-5, 10-11' } },
      { label: 'touching ends', values: { intervals: '1-4, 4-5' } },
      { label: 'nothing overlaps', values: { intervals: '0-1, 3-4, 6-7' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the interval being read, or the block just added' },
      { tone: 'read', label: 'comparing: last, the newest block in res' },
      { tone: 'match', label: 'accepted: a finished block of the answer' },
      { tone: 'done', label: 'finished: intervals already read' },
      { label: '• = not read yet' },
    ],
    openAt: 4,
    build,
  });
})();
