/* Insert Interval. Three loops over a sorted list: copy what ends before the new interval, swallow what touches it,
   copy the rest. Intervals are drawn as rows of a grid whose columns are the numbers 0..11, which reads as a timeline. */
(function () {
  const { recorder } = AlgoLab;
  const T = 11, MAX = 6;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T + 1 }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */

  function parse(s, what) {
    return String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error(`${what}: write each interval as start-end, for example 1-3, 6-9.`);
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`${what}: keep every number between 0 and ${T}.`);
      if (a > b) throw new Error(`${what}: ${a}-${b} ends before it starts.`);
      return [a, b];
    });
  }

  /* rows: [{ name, iv: [start, end], tone }]. Both ends are included, so [1, 3] fills columns 1, 2 and 3. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    (rows.length ? rows : [{ name: '(empty)' }]).forEach((row, r) => {
      /* every label is padded to the same width, so the columns of the two grids line up */
      rowLabels.push((row.iv ? (row.name ? row.name + ' ' : '') + tag(row.iv) : row.name).padStart(10).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c <= row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ intervals, newInterval }, L) {
    const a = parse(intervals, 'Intervals');
    const nw = parse(newInterval, 'New interval');
    if (a.length > MAX) throw new Error(`Intervals: enter at most ${MAX} intervals.`);
    if (nw.length !== 1) throw new Error('New interval: enter exactly one interval, for example 4-8.');
    for (let k = 1; k < a.length; k++) if (a[k][0] <= a[k - 1][1]) throw new Error(`Intervals: the list must be sorted and free of overlaps, but ${show(a[k])} does not come after ${show(a[k - 1])}.`);
    const n = a.length, given = nw[0].slice();
    let s = given[0], e = given[1], placed = false;
    const r = recorder(['Copy what comes before', 'Swallow what overlaps', 'Copy what comes after']);
    const res = [];

    /* at = index the step is about (null = none); o.tone colours that row */
    const views = (at, o = {}) => [
      timeline('intervals (sorted, no overlaps) and the new interval', [
        ...a.map((iv, k) => ({ name: k + ':', iv, tone: o.final || (at != null && k < at) || k < (o.upTo ?? 0) ? 'done' : k === at ? (o.tone || 'cur') : undefined })),
        { name: 'new', iv: [s, e], tone: placed ? 'done' : 'path' },
      ]),
      { type: 'vars', items: { i: o.i ?? '–', s, e }, hot: o.hot || [] },
      timeline('res: the answer so far', res.map((iv, k) => ({ iv, tone: k === res.length - 1 && o.added ? 'cur' : 'match' }))),
    ];

    r.step({
      phase: 0, lines: [3, 4, 5], views: views(null),
      html: `<p><b>Goal:</b> an interval is a stretch of the number line from a start to an end, both included. ${n ? `The list ${a.map(show).join(', ')} is sorted and none of its intervals overlap.` : 'The list is empty.'} Put the new interval ${show(given)} into it so that the result is still sorted and free of overlaps, joining it with anything it touches.</p>`
        + `<p><b>The plan:</b> adding it and re-sorting everything would work but wastes the order we already have. Walk the list once instead: copy the intervals that end before the new one starts, melt the ones that overlap it into the new one, then copy the rest.</p>`,
    });
    r.step({
      lines: [3, 4, 5], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the top grid is one interval, drawn as a bar over the numbers 0 to ${T}; the label gives its position in the list and its [start,end]. The last row, <code>new</code>, is the interval being inserted. The chips show <code>i</code> (the position being read) and <code>s</code> and <code>e</code>, the start and end of the new interval, which may grow. The bottom grid, <code>res</code>, is the answer list being built.</p>`,
    });

    let i = 0, copied = 0;
    while (i < n && a[i][1] < s) {
      res.push(a[i]);
      r.step({
        phase: 0, lines: [6, 7, 8], views: views(i, { i, added: true, hot: ['i'] }),
        html: `<p>Interval ${i} is ${show(a[i])}. Does it end before the new interval starts?</p>`
          + `<div class="calc">intervals[${i}][1] &lt; s → ${a[i][1]} &lt; ${s} → <b>yes</b></div>`
          + `<p>It is entirely to the left of ${show([s, e])}, so the two cannot overlap. Copy it into <code>res</code> unchanged${copied ? '' : L(' (<code>res</code> is an <code>ArrayList</code>, a list that grows as items are added)', ' (<code>res</code> is a list, and <code>append</code> adds an item at its end)')} and move on: <code>i = ${i + 1}</code>.</p>`,
      });
      i++; copied++;
    }

    const stop1 = i >= n ? (n ? `There are no intervals left (<code>i = ${i}</code> is past the end), so the first loop stops.` : 'The list is empty, so none of the loops has anything to read.')
      : `${copied ? 'The first loop stops at' : 'The first loop copies nothing: already'} interval ${i}, ${show(a[i])}, ${copied ? 'because it' : ''} ends at ${a[i][1]}, which is not before <code>s = ${s}</code>.`;
    let swallowed = 0;
    while (i < n && a[i][0] <= e) {
      const os = s, oe = e;
      s = Math.min(s, a[i][0]); e = Math.max(e, a[i][1]);
      r.step({
        phase: 1, lines: [10, 11, 12, 13], views: views(i, { i, hot: ['i', 's', 'e'] }),
        html: `<p>${swallowed ? `Interval ${i} is ${show(a[i])}.` : stop1} Does it start before the new interval is over?</p>`
          + `<div class="calc">intervals[${i}][0] &lt;= e → ${a[i][0]} &lt;= ${oe} → <b>yes, they overlap</b></div>`
          + `<div class="calc">s = min(${os}, ${a[i][0]}) = <b>${s}</b>,  e = max(${oe}, ${a[i][1]}) = <b>${e}</b></div>`
          + `<p>${swallowed ? 'Swallow it too' : 'Instead of copying it, the new interval swallows it: it takes the smaller start and the larger end'}. The new interval is ${s === os && e === oe ? 'still' : 'now'} ${show([s, e])}, and ${show(a[i])} will not appear in <code>res</code> on its own.</p>`,
      });
      i++; swallowed++;
    }

    const stop2 = i >= n ? (swallowed ? 'No intervals are left, so the second loop stops.' : stop1 + (n ? ' The second loop has nothing to read either.' : ''))
      : `${swallowed ? '' : stop1 + ' '}Interval ${i}, ${show(a[i])}, starts at ${a[i][0]}, which is after <code>e = ${e}</code>, so ${swallowed ? 'the second loop stops' : 'it does not overlap and the second loop swallows nothing'}.`;
    res.push([s, e]); placed = true;
    r.step({
      phase: 1, lines: [10, 15], views: views(null, { upTo: i, i: i < n ? i : '–', added: true }),
      html: `<p>${stop2}</p><p>${swallowed ? 'Everything that touches the new interval is now inside it' : 'Nothing touches the new interval'}, so add <b>${show([s, e])}</b> to <code>res</code>${swallowed ? '' : ' as it is'}.${n ? ' It lands in the right place: all intervals left of it are already there, and the ones still unread start after it ends.' : ''}</p>`,
    });

    let after = 0;
    while (i < n) {
      res.push(a[i]);
      r.step({
        phase: 2, lines: [16, 17, 18], views: views(i, { i, added: true, hot: ['i'] }),
        html: after ? `<p>Interval ${i}, ${show(a[i])}, is also to the right of ${show([s, e])}. Copy it into <code>res</code>.</p>`
          : `<p>The third loop needs no comparison. The list was sorted and free of overlaps, so every interval from position ${i} on lies to the right of ${show([s, e])}. Copy ${show(a[i])} into <code>res</code> unchanged.</p>`,
      });
      i++; after++;
    }

    r.step({
      lines: [20], views: views(null, { final: true }), done: true,
      answer: { label: 'Result', text: res.map(show).join(', ') },
      html: `<p><span class="eq">Done: ${res.map(show).join(', ')}.</span> ${copied} ${copied === 1 ? 'interval was' : 'intervals were'} copied before the new one, ${swallowed} ${swallowed === 1 ? 'was' : 'were'} swallowed by it, and ${after} ${after === 1 ? 'was' : 'were'} copied after it.</p>`
        + `<p>This is correct because the list was sorted: the intervals that end before the new one starts come first, the ones that overlap it sit side by side in the middle, and the rest come last, so one pass meets them in exactly that order.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'insert-interval',
    category: 'Intervals',
    title: 'Insert Interval',
    subtitle: 'Copy the left part, swallow the overlap, copy the right part',
    goal: 'Add one new interval to a sorted list of separate intervals, joining it with any it touches.',
    complexity: 'O(n) time · O(n) space',
    idea: 'A sorted list of intervals that do not overlap gets one new interval. Adding it and sorting again costs O(n log n) and ignores the order already there. Because the list is sorted, it splits into three runs: intervals left of the new one, intervals that overlap it, and intervals right of it. One pass handles each run in turn.',
    insight: `<span class="k">s, e = start and end of the new interval</span>
interval.end &lt; s      <span class="k">→ entirely left: copy it</span>
interval.start &lt;= e   <span class="k">→ overlap: s = min(starts), e = max(ends)</span>
<span class="k">otherwise             → entirely right: add [s, e], then copy the rest</span>`,
    code: {
      lang: 'Java',
      lines: [
        'int[][] insert(int[][] intervals,',
        '               int[] newInterval) {',
        '    int s = newInterval[0], e = newInterval[1];',
        '    List<int[]> res = new ArrayList<>();',
        '    int i = 0, n = intervals.length;',
        '    while (i < n && intervals[i][1] < s) {',
        '        res.add(intervals[i]);  // ends before s',
        '        i++;',
        '    }',
        '    while (i < n && intervals[i][0] <= e) {',
        '        s = Math.min(s, intervals[i][0]);',
        '        e = Math.max(e, intervals[i][1]);',
        '        i++;',
        '    }',
        '    res.add(new int[]{s, e});',
        '    while (i < n) {',
        '        res.add(intervals[i]);  // starts after e',
        '        i++;',
        '    }',
        '    return res.toArray(new int[0][]);',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Sorted intervals as start-end (up to ${MAX}, numbers 0 to ${T})`, type: 'text', max: 60, min: 0, value: '1-2, 3-5, 6-7, 8-9, 11-11' },
      { id: 'newInterval', label: 'New interval', type: 'text', max: 6, min: 3, value: '4-8' },
    ],
    presets: [
      { label: 'swallows three', values: { intervals: '1-2, 3-5, 6-7, 8-9, 11-11', newInterval: '4-8' } },
      { label: 'bridges two', values: { intervals: '1-3, 6-9', newInterval: '2-6' } },
      { label: 'fits in a gap', values: { intervals: '0-1, 3-4, 9-10', newInterval: '6-7' } },
      { label: 'empty list', values: { intervals: '', newInterval: '5-7' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the interval being read, or the one just added to res' },
      { tone: 'match', label: 'accepted: part of the answer' },
      { tone: 'path', label: 'kept aside: the new interval, waiting to be added' },
      { tone: 'done', label: 'finished: already copied, swallowed or added' },
      { label: '• = not read yet' },
    ],
    openAt: 3,
    build,
  });
})();
