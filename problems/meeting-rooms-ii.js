/* Meeting Rooms II. Sort the start times and the end times separately and walk both with two pointers:
   a start that comes before the next end needs one more room, otherwise a room is handed back.
   Meetings are drawn as rows of a grid whose columns are hours, which reads as a timeline. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 6;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */
  const NAME = 'ABCDEF';

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Meetings: write each one as start-end, for example 0-9, 2-4.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Meetings: keep every time between 0 and ${T}.`);
      if (a >= b) throw new Error(`Meetings: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Meetings: enter at least one meeting.');
    if (out.length > MAX) throw new Error(`Meetings: enter at most ${MAX} meetings.`);
    return out;
  }

  /* rows: [{ name, iv: [start, end], tone }]. Column c is the hour from c to c+1, so [1, 3] fills columns 1 and 2. */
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
    /* Drawn in start order and named A, B, C... so the text can say which meeting a start or an end belongs to.
       The Java code never needs to know that: it only counts. */
    const a = parse(intervals).sort((x, y) => x[0] - y[0]);
    const n = a.length;
    const name = k => `${NAME[k]} ${show(a[k])}`;
    const byEnd = a.map((_, k) => k).sort((x, y) => a[x][1] - a[y][1] || x - y);   /* meeting that owns ends[e] */
    const starts = a.map(iv => iv[0]), ends = byEnd.map(k => a[k][1]);
    const r = recorder(['Split and sort', 'Sweep through the day']);
    let s = 0, e = 0, rooms = 0, best = 0, built = false, peak = [], peakAt = null;

    const running = () => a.map((_, k) => k).filter(k => k < s && !byEnd.slice(0, e).includes(k));
    const views = (o = {}) => {
      const over = new Set(byEnd.slice(0, e));
      const sm = {}, em = {};
      for (let k = 0; k < s; k++) sm[k] = 'done';
      for (let k = 0; k < e; k++) em[k] = 'done';
      if (o.cmp) { sm[o.cmp[0]] = 'read'; em[o.cmp[1]] = 'read'; }
      return [
        timeline('meetings, in start order', a.map((iv, k) => ({
          name: NAME[k], iv, tone: o.final ? (peak.includes(k) ? 'match' : 'done') : over.has(k) ? 'done' : k < s ? 'cur' : undefined,
        }))),
        { type: 'array', label: 'starts (sorted)', items: built ? starts : [], marks: sm, pointers: { s: built ? s : null }, emptyText: '(not filled yet)' },
        { type: 'array', label: 'ends (sorted)', items: built ? ends : [], marks: em, pointers: { e: built ? e : null }, emptyText: '(not filled yet)' },
        { type: 'vars', items: { rooms, best }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> there ${n === 1 ? 'is 1 meeting' : `are ${n} meetings`}: ${a.map(show).join(', ')}, each written as [start, end]. Two meetings that share any time need two different rooms; a room is free again at the moment its meeting ends. What is the smallest number of rooms that fits them all?</p>`
        + `<p><b>The plan:</b> the answer is the largest number of meetings running at the same moment. Counting that hour by hour, or comparing every pair, is slow. Instead walk through the day's events in time order: every start adds a room in use, every end gives one back, and the highest count ever reached is the answer.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> each row of the grid is one meeting, named A, B, C... in start order, with its [start,end]. Each column is one hour: column 3 is the hour from 3 to 4, so [1, 3] fills columns 1 and 2. Below it, <code>starts</code> and <code>ends</code> will hold all start times and all end times, each with a pointer (<code>s</code> and <code>e</code>, a marker on the next time not yet handled). The chips show <code>rooms</code> (rooms in use right now) and <code>best</code> (the most ever in use).</p>`,
    });

    built = true;
    r.step({
      lines: [3, 4, 5, 6, 8, 9], views: views(),
      html: `<p>Copy every start time into <code>starts</code> and every end time into <code>ends</code>, then sort each ${L('array', 'list')} on its own, smallest first.</p>`
        + `<div class="calc">starts = [${starts.join(', ')}]   ends = [${ends.join(', ')}]</div>`
        + `<p>Sorting them separately breaks the link between a start and its own end, and that is fine: to count rooms we only need to know <b>how many</b> meetings have started and how many have ended, not which ones.</p>`,
    });

    const seen = { start: 0, end: 0 };
    while (s < n) {
      const st = starts[s], en = ends[e], cmp = [s, e];
      if (st < en) {
        const who = s;
        rooms++; s++;
        const up = rooms > best;
        if (up) { best = rooms; peak = running(); peakAt = st; }
        r.step({
          phase: 1, lines: [11, 12, 13, 14, 19], views: views({ cmp, hot: up ? ['rooms', 'best'] : ['rooms'] }),
          answer: { label: 'Most rooms in use so far', text: best },
          html: `<p>Which comes first, the next start or the next end?</p>`
            + `<div class="calc">starts[${cmp[0]}] &lt; ends[${cmp[1]}] → ${st} &lt; ${en} → <b>yes, a start</b></div>`
            + `<p>At time ${st} meeting ${name(who)} begins. ${rooms === 1 ? 'No room is in use at that moment, so it takes one' : `The earliest meeting still running does not end until ${en}, so no room has been handed back and one more is needed`}: <code>rooms = ${rooms}</code>. ${up ? `<span class="eq">That is a new high: <code>best = ${best}</code>.</span>` : `<code>best</code> stays ${best}.`} <code>s</code> moves on to ${s}${s === n ? ', past the last start' : ''}.</p>`,
        });
        seen.start++;
      } else {
        const who = byEnd[e];
        rooms--; e++;
        r.step({
          phase: 1, lines: [11, 12, 15, 16, 17, 19], views: views({ cmp, hot: ['rooms'] }),
          answer: { label: 'Most rooms in use so far', text: best },
          html: `<p>Which comes first, the next start or the next end?</p>`
            + `<div class="calc">starts[${cmp[0]}] &lt; ends[${cmp[1]}] → ${st} &lt; ${en} → <b>no, an end</b></div>`
            + `<p>${st === en ? `Meeting ${name(who)} ends at ${en}, exactly when the next one wants to start, and its room can be handed straight over.` : `Before the next meeting starts at ${st}, meeting ${name(who)} has already ended at ${en}.`} Its room is free again: <code>rooms = ${rooms}</code>. ${seen.end ? '' : `The meeting that starts at ${st} has not been counted yet; the pointer <code>s</code> stays on it for the next round. `}<code>e</code> moves on to ${e}.</p>`,
        });
        seen.end++;
      }
    }

    r.step({
      lines: [21], views: views({ final: true }), done: true,
      answer: { label: 'Rooms needed', text: best },
      html: `<p>All ${n} starts have been handled, so the loop stops. The ends that are left can only lower <code>rooms</code>, never raise it.</p>`
        + `<p><span class="eq">Return best = ${best}.</span> This is correct because ${best === 1 ? `a meeting needs a room (the first one, ${NAME[peak[0]]}, is shown in green), and no meeting ever started while another was still running, so 1 is enough` : `at time ${peakAt} the ${best} meetings shown in green (${peak.map(k => NAME[k]).join(', ')}) were all running at once, so fewer rooms cannot work, and the count never went higher, so ${best} are enough`}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'meeting-rooms-ii',
    category: 'Intervals',
    title: 'Meeting Rooms II',
    subtitle: 'Sorted starts and ends, walked with two pointers',
    goal: 'Find the smallest number of rooms so that no two meetings in the same room share time.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Given meetings as [start, end], how many rooms are needed? That is the largest number of meetings running at once. Comparing all pairs is O(n²). Sort all start times and all end times separately, then sweep through them in time order with two pointers: a start means one more room in use, an end means one fewer. The peak is the answer.',
    insight: both(`<span class="k">s = next start not handled, e = next end not handled</span>
starts[s] &lt; ends[e]    <span class="k">→ a meeting starts first: rooms++, s++</span>
starts[s] &gt;= ends[e]   <span class="k">→ a meeting ends first: rooms--, e++</span>
<span class="k">answer = the largest value rooms ever had</span>`, `<span class="k">s = next start not handled, e = next end not handled</span>
starts[s] &lt; ends[e]    <span class="k">→ a meeting starts first: rooms += 1, s += 1</span>
starts[s] &gt;= ends[e]   <span class="k">→ a meeting ends first: rooms -= 1, e += 1</span>
<span class="k">answer = the largest value rooms ever had</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int minMeetingRooms(int[][] intervals) {',
        '    int n = intervals.length;',
        '    int[] starts = new int[n], ends = new int[n];',
        '    for (int i = 0; i < n; i++) {',
        '        starts[i] = intervals[i][0];',
        '        ends[i] = intervals[i][1];',
        '    }',
        '    Arrays.sort(starts);',
        '    Arrays.sort(ends);',
        '    int rooms = 0, best = 0, s = 0, e = 0;',
        '    while (s < n) {',
        '        if (starts[s] < ends[e]) {',
        '            rooms++;  // a meeting starts',
        '            s++;',
        '        } else {',
        '            rooms--;  // a meeting ends',
        '            e++;',
        '        }',
        '        best = Math.max(best, rooms);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'intervals', label: `Meetings as start-end (up to ${MAX}, times 0 to ${T})`, type: 'text', max: 60, min: 3, value: '0-4, 1-5, 2-6, 5-8, 6-9' },
    ],
    presets: [
      { label: 'staggered', values: { intervals: '0-4, 1-5, 2-6, 5-8, 6-9' } },
      { label: 'classic', values: { intervals: '0-12, 2-4, 6-8' } },
      { label: 'back to back', values: { intervals: '6-9, 0-3, 3-6' } },
      { label: 'single meeting', values: { intervals: '2-5' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: meetings running right now' },
      { tone: 'read', label: 'comparing: the next start against the next end' },
      { tone: 'match', label: 'accepted: the meetings running at the busiest moment' },
      { tone: 'done', label: 'finished: meetings that have ended, times already handled' },
      { label: '• = not started yet' },
    ],
    answerHint: 'The largest number of rooms in use at once.',
    openAt: 5,
    build,
  });
})();
