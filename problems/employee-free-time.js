/* Employee Free Time. Put every shift of every employee into one list, sort by start, sweep once while
   remembering how far the busy time reaches; a shift that starts after that point reveals a gap.
   Shifts are drawn as rows of a grid whose columns are hours, which reads as a timeline. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 7, MAXEMP = 4;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */
  const NAME = 'ABCD';

  function parse(s) {
    const people = String(s || '').split('/').filter(Boolean);
    if (!people.length) throw new Error('Schedule: enter at least one shift.');
    if (people.length > MAXEMP) throw new Error(`Schedule: enter at most ${MAXEMP} employees.`);
    const out = [];
    people.forEach((p, e) => {
      let prevEnd = -1;
      p.split(',').filter(Boolean).forEach(x => {
        const m = /^(\d+)-(\d+)$/.exec(x);
        if (!m) throw new Error('Schedule: write shifts as start-end, employees separated by /, for example 1-3,6-7 / 2-4.');
        const a = +m[1], b = +m[2];
        if (b > T) throw new Error(`Schedule: keep every time between 0 and ${T}.`);
        if (a >= b) throw new Error(`Schedule: ${a}-${b} must end after it starts.`);
        if (a < prevEnd) throw new Error(`Schedule: the shifts of one employee must be in order and must not overlap (${a}-${b}).`);
        prevEnd = b;
        out.push({ emp: e, iv: [a, b] });
      });
    });
    if (!out.length) throw new Error('Schedule: enter at least one shift.');
    if (out.length > MAX) throw new Error(`Schedule: enter at most ${MAX} shifts in total.`);
    return out;
  }

  /* rows: [{ name, iv, tone, cells }]. Column c is the hour from c to c+1, so [1, 3] fills columns 1 and 2.
     A row may instead carry `cells`: { column: tone } for a hand-painted row. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    rows.forEach((row, r) => {
      rowLabels.push((row.iv ? row.name + ' ' + tag(row.iv) : row.name).padStart(10).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        if (row.cells) { if (row.cells[c]) marks[r + ',' + c] = row.cells[c]; return ''; }
        const on = c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ schedule }, L) {
    const BU = L('busyUntil', 'busy_until'), ALL = L('all', 'all_shifts');
    let all = parse(schedule);
    const n = all.length;
    const emps = [...new Set(all.map(x => x.emp))].length;
    const r = recorder(['One list, sorted', 'Sweep for gaps']);
    const free = [];
    let sorted = false, busyUntil = null, first = null;
    const nm = x => `${NAME[x.emp]} ${show(x.iv)}`;

    const views = (i, o = {}) => {
      /* the "all together" row: purple where somebody is known to be working, green where a gap was found */
      const row = {};
      if (busyUntil != null) for (let c = first; c < busyUntil; c++) row[c] = 'path';
      free.forEach(g => { for (let c = g[0]; c < g[1]; c++) row[c] = 'match'; });
      return [
        timeline(sorted ? `${ALL}: every shift, sorted by start` : 'schedule: every shift, grouped by employee', all.map((x, k) => ({
          name: NAME[x.emp], iv: x.iv, tone: o.final ? 'done' : k === i ? 'cur' : (i != null && k < i) ? 'done' : undefined,
        }))),
        { type: 'vars', items: [['i', i ?? '–'], ['cur', i != null && !o.final ? show(all[i].iv) : '–'], [BU, busyUntil ?? '–'], ['free', free.length ? free.map(show).join(', ') : 'none yet']], hot: o.hot || [] },
        timeline('everyone together: time covered so far, and the gaps found', [{ name: 'together', cells: row }]),
      ];
    };

    const listed = [...new Set(all.map(x => x.emp))].map(e => `${NAME[e]}: ${all.filter(x => x.emp === e).map(x => show(x.iv)).join(', ')}`).join('; ');
    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> ${emps === 1 ? 'one employee has' : `${emps} employees each have`} a list of working shifts, written as [start, end]: ${listed}. Find every stretch of time, between the first shift and the last, when <b>nobody</b> is working.</p>`
        + `<p><b>The plan:</b> checking every hour against every employee is slow. Who works a shift does not matter, only that somebody does. So pour all shifts into one list, sort it by start time, and walk through it once while remembering how far the busy time reaches. A shift that starts later than that point leaves a gap, and that gap is free time.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the top grid is one shift, labelled with its employee (A, B, ...) and its [start,end]. Each column is one hour: column 3 is the hour from 3 to 4, so [1, 3] fills columns 1 and 2. The bottom row shows everyone together: purple for time already known to be busy, green for free time found. The chips show <code>i</code> (the position being read), <code>cur</code> (the shift there), <code>${BU}</code> (the latest end seen so far) and the list <code>free</code>.</p>`,
    });

    r.step({
      lines: [2, 3, 4, 5], views: views(null),
      html: `<p><code>schedule</code> is a list of lists: one list of shifts per employee. The loop takes each employee's list in turn and <code>${L('addAll', 'extend')}</code> copies all of its shifts into the single list <code>${ALL}</code>.</p>`
        + `<p><code>${ALL}</code> now holds ${n} shift${n === 1 ? '' : 's'}. The picture already draws them as one list of rows; the letter is only there so you can see where each came from.</p>`,
    });

    const before = all.map(nm).join(', ');
    all = all.slice().sort((x, y) => x.iv[0] - y.iv[0]);
    sorted = true;
    const same = all.map(nm).join(', ') === before;
    r.step({
      lines: [6], views: views(null),
      html: `<p>Sort <code>${ALL}</code> by start time. ${L('The part <code>(a, b) -&gt; a.start - b.start</code> is a small rule handed to <code>sort</code>: "to order two shifts a and b, compare their starts".', 'The part <code>key=lambda a: a.start</code> is a small rule handed to <code>sort</code>: "to place a shift a, look at its start".')}</p>`
        + `<p>${same ? 'These were already in that order, so nothing moved.' : `The rows are now in start order: ${all.map(nm).join(', ')}.`} From here on, a shift lower in the grid never starts before one above it.</p>`,
    });

    busyUntil = all[0].iv[1]; first = all[0].iv[0];
    r.step({
      phase: 1, lines: [7, 8], views: views(0, { hot: [BU] }),
      html: `<p><code>free</code> is the list of answers, empty for now. The earliest shift, ${nm(all[0])}, starts the busy time. Nothing before it counts, because nobody has started work yet.</p>`
        + `<div class="calc">${BU} = ${all[0].iv[1]}</div>`
        + `<p><code>${BU}</code> is the latest moment at which somebody is known to be working. The purple cells in the bottom row show it.</p>`,
    });

    let saidGap = false, saidIn = false;
    for (let i = 1; i < n; i++) {
      const cur = all[i].iv, was = busyUntil;
      if (cur[0] > was) {
        free.push([was, cur[0]]);
        busyUntil = Math.max(was, cur[1]);
        r.step({
          lines: [9, 10, 11, 12, 14], views: views(i, { hot: ['i', 'cur', BU, 'free'] }),
          answer: { label: 'Free time so far', text: free.map(show).join(', ') },
          html: `<p><code>cur</code> = ${nm(all[i])}. Does it start after the busy time ends?</p>`
            + `<div class="calc">cur.start &gt; ${BU} → ${cur[0]} &gt; ${was} → <b>yes, there is a gap</b></div>`
            + `<p><span class="eq">Nobody works from ${was} to ${cur[0]}: add ${show([was, cur[0]])} to <code>free</code>.</span> ${saidGap ? '' : `This is safe because of the sorting: every shift not read yet starts at ${cur[0]} or later, so none of them can fill this gap. `}Then the busy time moves on: <code>${BU} = max(${was}, ${cur[1]}) = ${busyUntil}</code>.</p>`,
        });
        saidGap = true;
      } else {
        busyUntil = Math.max(was, cur[1]);
        const grew = busyUntil > was;
        r.step({
          lines: [9, 10, 11, 14], views: views(i, { hot: ['i', 'cur', BU] }),
          answer: free.length ? { label: 'Free time so far', text: free.map(show).join(', ') } : undefined,
          html: `<p><code>cur</code> = ${nm(all[i])}. Does it start after the busy time ends?</p>`
            + `<div class="calc">cur.start &gt; ${BU} → ${cur[0]} &gt; ${was} → <b>no</b></div>`
            + `<p>${cur[0] === was ? `It starts exactly when the busy time ends, so there is no free moment in between.` : `It starts while somebody is still working, so there is no gap.`}</p>`
            + `<div class="calc">${BU} = max(${was}, ${cur[1]}) = <b>${busyUntil}</b></div>`
            + `<p>${grew ? `This shift ends later, so the busy time now reaches ${busyUntil}.` : `This shift ends at ${cur[1]}, inside time that is already busy, so <code>${BU}</code> stays ${busyUntil}.${saidIn ? '' : ' Taking the larger value (<code>max</code>) is what stops a short shift from pulling it backwards.'}`}</p>`,
        });
        if (!grew) saidIn = true;
      }
    }

    r.step({
      lines: [16], views: views(null, { final: true }), done: true,
      answer: { label: 'Free time', text: free.length ? free.map(show).join(', ') : 'none' },
      html: `<p><span class="eq">All ${n} shift${n === 1 ? ' has' : 's have'} been read. ${free.length ? `Free time for everyone: ${free.map(show).join(', ')}.` : `No gap was found: from ${first} to ${busyUntil} somebody is always working, so the answer is an empty list.`}</span></p>`
        + `<p>This is correct because, in start order, <code>${BU}</code> is the furthest point any shift read so far reaches, so the time between it and a later start is covered by nobody, and every other moment lies inside some shift.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'employee-free-time',
    category: 'Intervals',
    title: 'Employee Free Time',
    subtitle: 'Flatten, sort by start, and report the gaps',
    goal: 'Find the stretches of time when no employee is working.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Each employee has a list of working shifts. Find the time between the first and last shift when nobody works. Testing every moment against every employee is slow. Put all shifts in one list, sort by start, and sweep once: remember the latest end seen, and whenever the next shift starts after it, the stretch in between is free.',
    insight: both(`<span class="k">all shifts in one list, sorted by start; busyUntil = latest end seen</span>
cur.start &gt; busyUntil    <span class="k">→ gap: free.add([busyUntil, cur.start])</span>
busyUntil = max(busyUntil, cur.end)   <span class="k">always</span>`, `<span class="k">all shifts in one list, sorted by start; busy_until = latest end seen</span>
cur.start &gt; busy_until    <span class="k">→ gap: free.append([busy_until, cur.start])</span>
busy_until = max(busy_until, cur.end)   <span class="k">always</span>`),
    code: {
      lang: 'Java',
      lines: [
        'List<Interval> employeeFreeTime(List<List<Interval>> schedule) {',
        '    List<Interval> all = new ArrayList<>();',
        '    for (List<Interval> person : schedule) {',
        '        all.addAll(person);',
        '    }',
        '    all.sort((a, b) -> a.start - b.start);',
        '    List<Interval> free = new ArrayList<>();',
        '    int busyUntil = all.get(0).end;',
        '    for (int i = 1; i < all.size(); i++) {',
        '        Interval cur = all.get(i);',
        '        if (cur.start > busyUntil) {',
        '            free.add(new Interval(busyUntil, cur.start));',
        '        }',
        '        busyUntil = Math.max(busyUntil, cur.end);',
        '    }',
        '    return free;',
        '}',
      ],
    },
    inputs: [
      { id: 'schedule', label: `Shifts as start-end, employees separated by / (up to ${MAX} shifts, times 0 to ${T})`, type: 'text', max: 60, min: 3, value: '1-3, 6-7 / 2-4 / 2-5, 9-12' },
    ],
    presets: [
      { label: 'classic', values: { schedule: '1-3, 6-7 / 2-4 / 2-5, 9-12' } },
      { label: 'one long shift hides the rest', values: { schedule: '0-10 / 2-3, 5-6 / 11-12' } },
      { label: 'touching shifts, no gap', values: { schedule: '1-4 / 4-6 / 6-9' } },
      { label: 'single employee', values: { schedule: '0-2, 5-6, 9-11' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the shift being read' },
      { tone: 'match', label: 'accepted: free time, part of the answer' },
      { tone: 'path', label: both('remembered: time covered so far, up to busyUntil', 'remembered: time covered so far, up to busy_until') },
      { tone: 'done', label: 'finished: shifts already read' },
      { label: '• = not read yet' },
    ],
    answerHint: 'Gaps appear as the sweep finds them.',
    openAt: 6,
    build,
  });
})();
