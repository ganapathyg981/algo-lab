/* Meeting Rooms. Sort by start, then check each meeting against the one right before it.
   Meetings are drawn as rows of a grid whose columns are hours, which reads as a timeline. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 6;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Meetings: write each one as start-end, for example 0-9, 2-4.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Meetings: keep every time between 0 and ${T}.`);
      if (a >= b) throw new Error(`Meetings: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (out.length > MAX) throw new Error(`Meetings: enter at most ${MAX} meetings.`);
    return out;
  }

  /* rows: [{ name, iv: [start, end], tone }]. Column c is the hour from c to c+1, so [1, 3] fills columns 1 and 2
     and back-to-back meetings ([1, 3] then [3, 5]) share no column. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    (rows.length ? rows : [{ name: '(none)' }]).forEach((row, r) => {
      rowLabels.push((row.iv ? row.name + ' ' + tag(row.iv) : row.name).padStart(10).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ intervals }, L) {
    const FALSE = L('false', 'False'), TRUE = L('true', 'True');
    let a = parse(intervals);
    const n = a.length;
    const r = recorder(['Sort by start', 'Check neighbours']);
    let sorted = false;

    /* i = meeting being checked; o.clash paints the pair red; o.final paints everything green */
    const views = (i, o = {}) => [
      timeline(sorted ? 'meetings, sorted by start' : 'meetings, as given', a.map((iv, k) => ({
        name: k + ':', iv,
        tone: o.final ? 'match' : i == null ? undefined : o.clash && (k === i || k === i - 1) ? 'bad' : k === i ? 'cur' : k === i - 1 ? 'read' : k < i ? 'done' : undefined,
      }))),
      { type: 'vars', items: { i: i ?? '–', prev: i != null ? show(a[i - 1]) : '–', cur: i != null ? show(a[i]) : '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> ${n ? `one person has ${n} ${n === 1 ? 'meeting' : 'meetings'}: ${a.map(show).join(', ')}, each written as [start, end]` : 'one person has no meetings at all'}. Can they attend every one of them? They cannot be in two meetings at once, but one meeting may start at the very moment another ends.</p>`
        + `<p><b>The plan:</b> checking every pair of meetings works but the number of pairs grows fast. Sort the meetings by start time instead. Then a clash, if there is one, must show up between two meetings that are next to each other in the list.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row is one meeting, and the label gives its position in the list and its [start,end]. Each column is one hour: column 3 is the hour from 3 to 4, so a meeting [1, 3] fills columns 1 and 2. Two meetings clash exactly when their bars share a column. The chips show <code>i</code> (the position being checked), <code>cur</code> (the meeting there) and <code>prev</code> (the meeting just before it).</p>`,
    });

    const before = a.map(show).join(', ');
    a = a.slice().sort((x, y) => x[0] - y[0]);
    sorted = true;
    r.step({
      lines: [2], views: views(null),
      html: `<p>Sort the meetings by start time. ${L('The part <code>(a, b) -&gt; a[0] - b[0]</code> is a small rule handed to <code>sort</code>: "to order two meetings a and b, compare their first numbers".', 'The part <code>key=lambda a: a[0]</code> is a small rule handed to <code>sort</code>: "to place a meeting a, look at its first number".')}</p>`
        + `<p>${n < 2 ? 'There is nothing to reorder here.' : a.map(show).join(', ') === before ? 'These were already in that order, so nothing moved.' : `The rows are now in the order the day happens: ${a.map(show).join(', ')}.`}</p>`,
    });

    let clash = false, saidOk = false;
    for (let i = 1; i < n && !clash; i++) {
      const prev = a[i - 1], cur = a[i];
      if (cur[0] < prev[1]) {
        clash = true;
        r.step({
          phase: 1, lines: [3, 4, 5, 6], views: views(i, { clash: true, hot: ['i', 'prev', 'cur'] }), done: true,
          answer: { label: 'Can attend all', text: FALSE },
          html: `<p><code>prev</code> = ${show(prev)}, <code>cur</code> = ${show(cur)}. Does <code>cur</code> start before <code>prev</code> has ended?</p>`
            + `<div class="calc">cur[0] &lt; prev[1] → ${cur[0]} &lt; ${prev[1]} → <b>yes</b></div>`
            + `<p><span class="no">At time ${cur[0]} the person is still in ${show(prev)}, which runs until ${prev[1]}, so they cannot attend both.</span> Return <code>${FALSE}</code> straight away: one clash is enough, and the answer is correct because these two meetings really do share time.</p>`,
        });
      } else {
        r.step({
          phase: 1, lines: [3, 4, 5, 6], views: views(i, { hot: ['i', 'prev', 'cur'] }),
          html: `<p><code>prev</code> = ${show(prev)}, <code>cur</code> = ${show(cur)}. Does <code>cur</code> start before <code>prev</code> has ended?</p>`
            + `<div class="calc">cur[0] &lt; prev[1] → ${cur[0]} &lt; ${prev[1]} → <b>no</b></div>`
            + `<p>${cur[0] === prev[1] ? `${show(prev)} ends at ${prev[1]}, exactly when ${show(cur)} starts. Back to back is allowed` : `${show(prev)} is over at ${prev[1]}, before ${show(cur)} starts at ${cur[0]}`}, so this pair is fine.${saidOk ? '' : ' Only neighbours need checking: every later meeting starts even later than <code>cur</code>, so it clears <code>prev</code> too.'}</p>`,
        });
        saidOk = true;
      }
    }

    if (!clash) {
      r.step({
        phase: 1, lines: [8], views: views(null, { final: true }), done: true,
        answer: { label: 'Can attend all', text: TRUE },
        html: n < 2
          ? `<p><span class="eq">With ${n === 1 ? 'a single meeting' : 'no meetings'} there is no pair that could clash, so the loop never runs. Return <code>${TRUE}</code>.</span></p>`
          : `<p><span class="eq">Every meeting starts at or after the end of the one before it. Return <code>${TRUE}</code>.</span></p><p>This is correct because the meetings are in start order: if each one waits for its neighbour to finish, no two bars anywhere in the grid can share a column.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'meeting-rooms',
    category: 'Intervals',
    title: 'Meeting Rooms',
    subtitle: 'Sort by start, then compare each meeting with the one before',
    goal: 'Decide whether one person can attend every meeting, with no two at the same time.',
    complexity: 'O(n log n) time · O(1) extra space',
    idea: 'Given meeting times as [start, end], can one person attend them all? Comparing every pair is O(n²). Sort by start time instead: if any two meetings overlap, then some meeting starts before the one right before it in the list has ended, so checking neighbours is enough.',
    insight: (no => both(no('false'), no('False')))(no => `<span class="k">sorted by start; prev = the meeting just before cur</span>
cur.start &lt; prev.end    <span class="k">→ clash: return ${no}</span>
cur.start &gt;= prev.end   <span class="k">→ fine (back to back is allowed)</span>`),
    code: {
      lang: 'Java',
      lines: [
        'boolean canAttendMeetings(int[][] intervals) {',
        '    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);',
        '    for (int i = 1; i < intervals.length; i++) {',
        '        int[] prev = intervals[i - 1];',
        '        int[] cur = intervals[i];',
        '        if (cur[0] < prev[1]) return false;  // clash',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Meetings as start-end (up to ${MAX}, times 0 to ${T})`, type: 'text', max: 60, min: 0, value: '1-3, 6-8, 4-7, 9-11' },
    ],
    presets: [
      { label: 'clash later in the day', values: { intervals: '1-3, 6-8, 4-7, 9-11' } },
      { label: 'free day, back to back', values: { intervals: '7-10, 2-4, 4-6' } },
      { label: 'one long meeting', values: { intervals: '0-9, 2-4, 6-8' } },
      { label: 'single meeting', values: { intervals: '2-5' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: cur, the meeting being checked' },
      { tone: 'read', label: 'comparing: prev, the meeting just before it' },
      { tone: 'match', label: 'accepted: no clash anywhere' },
      { tone: 'bad', label: 'rejected: the two meetings that clash' },
      { tone: 'done', label: 'finished: already checked' },
      { label: '• = not checked yet' },
    ],
    answerHint: both('true unless a clash is found.', 'True unless a clash is found.'),
    openAt: 3,
    build,
  });
})();
