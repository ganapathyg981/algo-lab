/* Non-overlapping Intervals. Greedy: sort by end, keep every interval that starts at or after the last kept end.
   Intervals are drawn as rows of a grid whose columns are units of time, which reads as a timeline. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 7;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Intervals: write each one as start-end, for example 1-3, 2-6.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Intervals: keep every number between 0 and ${T}.`);
      if (a >= b) throw new Error(`Intervals: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Intervals: enter at least one interval.');
    if (out.length > MAX) throw new Error(`Intervals: enter at most ${MAX} intervals.`);
    return out;
  }

  /* rows: [{ name, iv: [start, end], tone }]. Column c is the unit of time from c to c+1, so [1, 3] fills columns 1 and 2
     and two intervals that only touch ([1, 3] and [3, 5]) share no column. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    rows.forEach((row, r) => {
      rowLabels.push((row.name + ' ' + tag(row.iv)).padStart(10).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ intervals }, L) {
    const pe = L('prevEnd', 'prev_end');
    let a = parse(intervals);
    const n = a.length;
    const r = recorder(['Sort by end', 'Keep or remove']);
    const state = [];             /* per row: 'match' kept, 'bad' removed, undefined not read yet */
    let sorted = false, removed = 0, prevEnd = null, lastKept = null;

    const views = (i, o = {}) => [
      timeline(sorted ? 'intervals, sorted by end' : 'intervals, as given',
        a.map((iv, k) => ({ name: k + ':', iv, tone: k === o.read ? 'read' : state[k] }))),
      { type: 'vars', items: { i: i ?? '–', [pe]: prevEnd ?? '–', removed }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> here are ${n} intervals: ${a.map(show).join(', ')}. Two of them overlap when they share some stretch of time; merely touching, like [1, 2] and [2, 3], is fine. Remove as few as possible so that the rest do not overlap, and report how many were removed.</p>`
        + `<p><b>The plan:</b> trying every choice of which ones to remove doubles the work with each extra interval. The trick is a greedy rule (always take the choice that looks best right now): go through the intervals in order of their end, and keep each one that does not clash with the last one kept. Finishing early leaves the most room for the others.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row is one interval, and the label gives its position in the list and its [start,end]. Each column is one unit of time: column 3 is the stretch from 3 to 4, so [1, 3] fills columns 1 and 2. Two intervals overlap exactly when their bars share a column. The chips show <code>i</code> (the position being read), <code>${pe}</code> (where the last kept interval ends) and <code>removed</code> (the count so far).</p>`,
    });

    const before = a.map(show).join(', ');
    a = a.slice().sort((x, y) => x[1] - y[1]);
    sorted = true;
    r.step({
      lines: [2], views: views(null),
      html: `<p>Sort the intervals by their <b>end</b>. ${L('The part <code>(a, b) -&gt; a[1] - b[1]</code> is a small rule handed to <code>sort</code>: "to order two intervals a and b, compare their second numbers".', 'The part <code>key=lambda a: a[1]</code> is a small rule handed to <code>sort</code>: "to order the intervals, compare the second number of each interval a".')}</p>`
        + `<p>${a.map(show).join(', ') === before ? 'These were already in that order, so nothing moved.' : `The rows are now ordered by end: ${a.map(show).join(', ')}.`} The right edges of the bars now step to the right (or stay level) going down the grid.</p>`,
    });

    state[0] = 'match'; prevEnd = a[0][1]; lastKept = 0;
    r.step({
      phase: 1, lines: [3, 4], views: views(0, { hot: [pe] }),
      html: `<p>Keep the first interval, ${show(a[0])}. It ends earliest of all, so no other choice could leave more room after it. Remember where it ends: <code>${pe} = ${prevEnd}</code>.</p>`,
    });

    let saidRemove = false, saidKeep = false;
    for (let i = 1; i < n; i++) {
      const cur = a[i], kept = a[lastKept], cmp = lastKept;
      if (cur[0] < prevEnd) {
        removed++; state[i] = 'bad';
        r.step({
          lines: [5, 6, 7], views: views(i, { read: cmp, hot: ['i', 'removed'] }),
          answer: { label: 'Removed so far', text: removed },
          html: `<p>Interval ${i} is ${show(cur)}. Does it start before the last kept interval, ${show(kept)}, is over?</p>`
            + `<div class="calc">intervals[${i}][0] &lt; ${pe} → ${cur[0]} &lt; ${prevEnd} → <b>yes, they overlap</b></div>`
            + `<p><span class="no">One of the two must go, and it is ${show(cur)}</span>: <code>removed = ${removed}</code>. ${saidRemove ? `${show(kept)} stays and <code>${pe}</code> is still ${prevEnd}.` : `Why this one? Because of the sorting it ends at ${cur[1]}, no earlier than ${show(kept)} ends, so keeping it instead could only block more of the intervals still to come. <code>${pe}</code> stays ${prevEnd}.`}</p>`,
        });
        saidRemove = true;
      } else {
        const was = prevEnd;
        state[i] = 'match'; prevEnd = cur[1]; lastKept = i;
        r.step({
          lines: [5, 6, 8, 9], views: views(i, { read: cmp, hot: ['i', pe] }),
          html: `<p>Interval ${i} is ${show(cur)}. Does it start before the last kept interval, ${show(kept)}, is over?</p>`
            + `<div class="calc">intervals[${i}][0] &lt; ${pe} → ${cur[0]} &lt; ${was} → <b>no</b></div>`
            + `<p><span class="eq">${show(cur)} starts ${cur[0] === was ? `exactly where ${show(kept)} ends, which is allowed` : `after ${show(kept)} ends`}, so keep it.</span> ${saidKeep ? '' : 'Every interval kept before that one ends no later, so it clashes with none of them. '}It is now the last kept interval: <code>${pe} = ${prevEnd}</code>.</p>`,
        });
        saidKeep = true;
      }
    }

    r.step({
      lines: [12], views: views(null), done: true,
      answer: { label: 'Fewest to remove', text: removed },
      html: `<p><span class="eq">${removed === 0 ? 'Nothing had to be removed' : `${removed} ${removed === 1 ? 'interval was' : 'intervals were'} removed`}, and the ${n - removed} green ${n - removed === 1 ? 'bar shares' : 'bars share'} no column.</span></p>`
        + `<p>This is the fewest possible because always keeping the interval that ends earliest never fits fewer intervals than any other choice would, and removing the fewest is the same as keeping the most.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'non-overlapping-intervals',
    category: 'Intervals',
    title: 'Non Overlapping Intervals',
    subtitle: 'Sort by end, keep whatever starts after the last kept end',
    goal: 'Remove as few intervals as possible so that no two of the rest overlap.',
    complexity: 'O(n log n) time · O(1) extra space',
    idea: 'Find the smallest number of intervals to remove so the rest do not overlap (touching ends are fine). Trying every subset takes 2ⁿ tries. Greedy works instead: sort by end time, and walk once, keeping an interval whenever it starts at or after the end of the last one kept. The interval that ends first always leaves the most room.',
    insight: both(`<span class="k">sorted by end; prevEnd = end of the last kept interval</span>
start &lt; prevEnd    <span class="k">→ overlaps: remove this one (it ends later)</span>
start &gt;= prevEnd   <span class="k">→ fits: keep it, prevEnd = its end</span>`, `<span class="k">sorted by end; prev_end = end of the last kept interval</span>
start &lt; prev_end    <span class="k">→ overlaps: remove this one (it ends later)</span>
start &gt;= prev_end   <span class="k">→ fits: keep it, prev_end = its end</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int eraseOverlapIntervals(int[][] intervals) {',
        '    Arrays.sort(intervals, (a, b) -> a[1] - b[1]);',
        '    int removed = 0;',
        '    int prevEnd = intervals[0][1];  // keep the first',
        '    for (int i = 1; i < intervals.length; i++) {',
        '        if (intervals[i][0] < prevEnd) {',
        '            removed++;  // overlaps the last kept',
        '        } else {',
        '            prevEnd = intervals[i][1];  // keep it',
        '        }',
        '    }',
        '    return removed;',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Intervals as start-end (up to ${MAX}, numbers 0 to ${T})`, type: 'text', max: 60, min: 3, value: '0-10, 1-3, 3-5, 6-8, 8-11' },
    ],
    presets: [
      { label: 'one long blocker', values: { intervals: '0-10, 1-3, 3-5, 6-8, 8-11' } },
      { label: 'classic', values: { intervals: '1-2, 2-3, 3-4, 1-3' } },
      { label: 'all the same', values: { intervals: '1-2, 1-2, 1-2' } },
      { label: 'only touching', values: { intervals: '1-2, 2-3' } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the last kept interval, checked against interval i' },
      { tone: 'match', label: 'accepted: kept' },
      { tone: 'bad', label: 'rejected: removed, it overlaps a kept interval' },
      { label: '• = not read yet' },
    ],
    openAt: 4,
    build,
  });
})();
