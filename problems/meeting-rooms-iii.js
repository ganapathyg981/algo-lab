/* Meeting Rooms III. Two heaps: free room numbers (lowest first) and busy rooms as {end, room} (earliest end first).
   The meetings and the rooms are both drawn as grids whose columns are hours, which reads as two timelines. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 6, LIMIT = 16;   /* 12 columns fit the pane; a schedule pushed later by delays may scroll up to 16 */
  const show = iv => `[${iv[0]}, ${iv[1]}]`;
  const tag = iv => `[${iv[0]},${iv[1]}]`;        /* compact, never wraps: used as the row label */
  const NAME = 'ABCDEF';

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Meetings: write each one as start-end, for example 0-10, 1-5.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Meetings: keep every time between 0 and ${T}.`);
      if (a >= b) throw new Error(`Meetings: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Meetings: enter at least one meeting.');
    if (out.length > MAX) throw new Error(`Meetings: enter at most ${MAX} meetings.`);
    if (new Set(out.map(iv => iv[0])).size !== out.length) throw new Error('Meetings: every meeting needs a different start time (the problem guarantees this).');
    return out;
  }

  const pad = s => s.padStart(10).replace(/ /g, ' ');   /* same label width in both grids, so their columns line up */

  function build({ n, intervals }, L) {
    const pr = (e, rm) => L(`{${e}, ${rm}}`, `(${e}, ${rm})`);   /* one busy entry: a Java int[] pair, a Python tuple */
    const given = parse(intervals);
    const a = given.slice().sort((x, y) => x[0] - y[0]);   /* named A, B, C... in start order */
    const m = a.length;

    /* Dry run to learn how late the delays push the schedule, so the rooms grid has the same width in every step. */
    let W = T;
    { const avail = Array(n).fill(0);
      a.forEach(([st, en]) => {
        let room = avail.findIndex(t => t <= st), from = st;
        if (room < 0) { room = avail.indexOf(Math.min(...avail)); from = avail[room]; }
        avail[room] = from + (en - st); W = Math.max(W, avail[room]);
      });
      if (W > LIMIT) throw new Error(`With ${n} ${n === 1 ? 'room' : 'rooms'} the delays push this schedule to hour ${W}. Use shorter meetings or more rooms so it ends by ${LIMIT}.`);
    }
    const COLS = Array.from({ length: W }, (_, c) => String(c));

    const r = recorder(['Set up', 'Place each meeting', 'Count']);
    const free = [], busy = [], count = Array(n).fill(0), placed = [];   /* placed: { k, room, from, to, over } */
    let ready = false, best = null;

    const views = (k, o = {}) => {
      /* top grid: the times each meeting asked for */
      const mc = [], mm = {};
      a.forEach((iv, j) => {
        const tone = j === k ? 'cur' : j < (k ?? (o.final ? m : 0)) ? 'done' : undefined;
        mc.push(COLS.map((_, c) => { const on = c >= iv[0] && c < iv[1]; if (on && tone) mm[j + ',' + c] = tone; return on && !tone ? '•' : ''; }));
      });
      /* bottom grid: where each meeting really ran */
      const rc = [], rm = {};
      for (let room = 0; room < n; room++) {
        rc.push(COLS.map((_, c) => {
          const p = placed.find(q => q.room === room && c >= q.from && c < q.to);
          if (p) rm[room + ',' + c] = p.k === o.now ? 'cur' : p.over ? 'done' : 'path';
          return p ? NAME[p.k] : '';
        }));
      }
      const cm = {};
      if (o.count != null) cm[o.count] = 'cur';
      if (best != null) cm[best] = 'match';
      return [
        { type: 'grid', label: 'meetings, as requested (sorted by start)', cells: mc, marks: mm, colLabels: COLS, rowLabels: a.map((iv, j) => pad(NAME[j] + ' ' + tag(iv))) },
        { type: 'vars', items: { meeting: k != null ? NAME[k] : '–', start: k != null ? a[k][0] : '–', end: o.end ?? (k != null ? a[k][1] : '–'), room: o.room ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: 'free: room numbers, lowest comes out first', items: ready ? free.slice() : [], marks: Object.fromEntries((o.freed || []).map(x => [free.indexOf(x), 'cur'])), emptyText: ready ? '(no free room)' : '(not filled yet)' },
        { type: 'array', label: L('busy: {end, room}, earliest end comes out first', 'busy: (end, room) tuples, earliest end comes out first'), items: busy.map(b => pr(b.end, b.room)), marks: Object.fromEntries(busy.map((b, j) => [j, b.k === o.now ? 'cur' : 'path'])), emptyText: '(no busy room)' },
        { type: 'array', label: 'count: meetings held in each room', items: count.slice(), marks: cm, showIndex: true },
        { type: 'grid', label: 'rooms: where each meeting really runs', cells: rc, marks: rm, colLabels: COLS, rowLabels: count.map((_, room) => pad('room ' + room)) },
      ];
    };
    const soFar = () => ({ label: 'Meetings per room so far', text: count.map((c, i) => `room ${i}: ${c}`).join(', ') });
    const pushBusy = b => { busy.push(b); busy.sort((x, y) => x.end - y.end || x.room - y.room); };
    const pushFree = x => { free.push(x); free.sort((x1, x2) => x1 - x2); };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> there ${n === 1 ? 'is 1 room, numbered 0,' : `are ${n} rooms, numbered 0 to ${n - 1},`} and ${m} ${m === 1 ? 'meeting' : 'meetings'} written as [start, end]: ${given.map(show).join(', ')}. Meetings are handled in order of start time. Each takes the free room with the <b>lowest number</b>. If no room is free, it waits for the room that frees up first and then runs for its full length. Which room ends up holding the most meetings?</p>`
        + `<p><b>The plan:</b> searching through every room for every meeting is slow when there are many rooms. Keep two sorted stores instead, one that instantly gives the lowest free room and one that instantly gives the busy room that ends first.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the top grid shows each meeting as it was requested, one row each, named A, B, C... in start order; a column is one hour, so [1, 3] fills columns 1 and 2. The bottom grid has one row per room and fills in as meetings are placed, which may be later than requested. Between them are <code>free</code> and <code>busy</code> (the two stores), <code>count</code> (meetings held per room, with the room number under each cell), and chips for the meeting being placed.</p>`,
    });

    for (let room = 0; room < n; room++) free.push(room);
    ready = true;
    r.step({
      lines: [2, 3, 4, 6, 7, 8], views: views(null),
      html: L(`<p>Sort the meetings by start time (the rule <code>(a, b) -&gt; a[0] - b[0]</code> tells <code>sort</code> to compare first numbers). Then create two heaps. A heap, Java's <code>PriorityQueue</code>, is a store that always hands back its smallest item first: <code>peek()</code> looks at that item, <code>poll()</code> removes it, <code>offer(x)</code> adds one.</p>`,
        `<p>Sort the meetings by start time (the rule <code>key=lambda a: a[0]</code> tells <code>sort</code> to compare first numbers). Then create two heaps. A heap is a store that always hands back its smallest item first. In Python a heap is a plain list that the <code>heapq</code> module keeps in heap order: <code>heap[0]</code> looks at the smallest item, <code>heapq.heappop(heap)</code> removes it, <code>heapq.heappush(heap, x)</code> adds one.</p>`)
        + `<p><code>free</code> holds room numbers, so it hands back the lowest free room; it starts with ${n === 1 ? 'room 0' : `all ${n} rooms`}. ${L('<code>busy</code> will hold a pair {end, room} for every room in use, and its rule on lines 6 to 7 puts the earliest end first (the lower room number on a tie).', '<code>busy</code> will hold a tuple (end, room) for every room in use. Python compares tuples item by item, so the earliest end comes first (the lower room number on a tie).')} Both are drawn here in the order their items would come out.</p>`,
    });

    let saidFree = false, saidDelay = false, saidPlace = false;
    a.forEach(([start, end0], k) => {
      let end = end0, from = start, intro = `Meeting ${NAME[k]} wants ${show(a[k])}. `;
      /* (a) hand back rooms whose meeting is over by `start` */
      const freed = [];
      while (busy.length && busy[0].end <= start) {
        const b = busy.shift();
        placed.find(p => p.k === b.k).over = true;
        pushFree(b.room); freed.push(b);
      }
      if (freed.length) {
        r.step({
          phase: 1, lines: [9, 10, 11, 12], views: views(k, { freed: freed.map(b => b.room), hot: ['meeting', 'start', 'end'] }),
          answer: soFar(),
          html: `<p>${intro}First, hand back every room whose meeting is over by time ${start}. ${saidFree ? '' : 'The loop keeps looking at the top of <code>busy</code>, the room that ends first, and moves it to <code>free</code> while its end is not after the start. '}</p>`
            + freed.map(b => `<div class="calc">${L('busy.peek()[0]', 'busy[0][0]')} &lt;= start → ${b.end} &lt;= ${start} → room ${b.room} is free again</div>`).join('')
            + `<p>${busy.length ? `The next one, ${pr(busy[0].end, busy[0].room)}, ends at ${busy[0].end}, after ${start}, so the loop stops.` : '<code>busy</code> is now empty, so the loop stops.'}</p>`,
        });
        intro = ''; saidFree = true;
      }
      const none = freed.length ? '' : busy.length ? `No room is handed back: the busy room that ends first, ${pr(busy[0].end, busy[0].room)}, is still in use at time ${start}. ` : (k ? `<code>busy</code> is empty, so there is nothing to hand back. ` : '');
      /* (b) nothing free: wait for the room that frees first */
      let waited = false;
      if (!free.length) {
        const b = busy.shift();
        placed.find(p => p.k === b.k).over = true;
        end = b.end + (end0 - start); from = b.end;
        pushFree(b.room); waited = true;
        r.step({
          phase: 1, lines: freed.length ? [13, 14, 15, 16] : [9, 10, 11, 13, 14, 15, 16], views: views(k, { freed: [b.room], end, hot: ['meeting', 'end'] }),
          answer: soFar(),
          html: `<p>${intro}${none}<span class="rd"><code>free</code> is empty: every room is taken at time ${start}, so meeting ${NAME[k]} must wait.</span> <code>${L('busy.poll()', 'heapq.heappop(busy)')}</code> removes the room that frees first, room ${b.room}, which ends at ${b.end}.</p>`
            + `<div class="calc">end = first[0] + (end - start) = ${b.end} + (${end0} - ${start}) = <b>${end}</b></div>`
            + `<p>${saidDelay ? `The meeting keeps its length of ${end0 - start} and will run [${from}, ${end}].` : `The meeting keeps its length, ${end0} - ${start} = ${end0 - start}, but begins when that room is free, at ${from}, so it will run [${from}, ${end}]. Because meetings are handled in start order, the one that asked first is also the one that gets the freed room first.`} Room ${b.room} goes into <code>free</code> so the next line can take it.</p>`,
        });
        intro = ''; saidDelay = true;
      }
      /* (c) take the lowest free room */
      const room = free.shift();
      pushBusy({ end, room, k });
      placed.push({ k, room, from, to: end, over: false });
      count[room]++;
      const pre = intro + (waited || freed.length ? '' : none);
      r.step({
        phase: 1, lines: waited || freed.length ? [18, 19, 20] : [9, 10, 11, 13, 18, 19, 20], views: views(k, { now: k, end, room, count: room, hot: ['room'] }),
        answer: soFar(),
        html: `<p>${pre}<code>${L('free.poll()', 'heapq.heappop(free)')}</code> hands back ${waited ? `room ${room}, the one just freed` : free.length || freed.length > 1 || !freed.length ? `the lowest free room, <b>room ${room}</b>` : `room ${room}, the only free one`}. Meeting ${NAME[k]} runs there over [${from}, ${end}]${waited ? ` instead of ${show(a[k])}` : ''}.</p>`
          + `<div class="calc">${L(`busy.offer({${end}, ${room}})`, `heapq.heappush(busy, (${end}, ${room}))`)}   count[${room}] = <b>${count[room]}</b></div>`
          + (saidPlace ? '' : `<p>The ${L('pair', 'tuple')} ${pr(end, room)} in <code>busy</code> is how the code remembers that room ${room} is taken until ${end}.</p>`),
      });
      saidPlace = true;
    });

    best = 0;
    for (let room = 1; room < n; room++) if (count[room] > count[best]) best = room;
    const tie = count.filter(c => c === count[best]).length > 1;
    r.step({
      phase: 2, lines: [22, 23, 24, 25], views: views(null, { final: true }), done: true,
      answer: { label: 'Room with the most meetings', text: best },
      html: `<p>All ${m} ${m === 1 ? 'meeting has' : 'meetings have'} a room. Scan <code>count</code> = [${count.join(', ')}] for the largest value. The test <code>count[r] &gt; count[best]</code> only switches on a strictly larger count, so on a tie the lower room number stays.</p>`
        + `<p><span class="eq">Return ${best}: room ${best} held ${count[best]} ${count[best] === 1 ? 'meeting' : 'meetings'}${n === 1 ? ', and it is the only room' : tie ? ', and it is the lowest-numbered room with that many' : ', more than any other room'}.</span> This is correct because the two heaps applied the rules exactly: every meeting, in start order, got the lowest free room, or else the room that freed first.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'meeting-rooms-iii',
    category: 'Intervals',
    title: 'Meeting Rooms III',
    subtitle: 'Two heaps: free room numbers, and busy rooms by end time',
    goal: 'Follow the booking rules and find the room that ends up holding the most meetings.',
    complexity: 'O(m log m + m log n) time · O(n) space',
    idea: 'Rooms are numbered 0 to n-1. Each meeting, in start order, takes the free room with the lowest number; if none is free it waits for the room that frees first and keeps its length. Scanning all rooms for every meeting costs O(m·n). Two heaps make each decision O(log n): one gives the lowest free room, the other the busy room with the earliest end.',
    insight: both(`<span class="k">for each meeting, in start order:</span>
busy top ends &lt;= start   <span class="k">→ move that room to free</span>
free is empty            <span class="k">→ wait: end = firstEnd + length</span>
room = free.poll()       <span class="k">→ lowest number; count[room]++</span>
<span class="k">(LeetCode's big times need long; int is enough here)</span>`, `<span class="k">for each meeting, in start order:</span>
busy top ends &lt;= start       <span class="k">→ move that room to free</span>
free is empty                <span class="k">→ wait: end = first end + length</span>
room = heapq.heappop(free)   <span class="k">→ lowest number; count[room] += 1</span>
<span class="k">(Python ints never overflow, so LeetCode's big times are safe)</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int mostBooked(int n, int[][] meetings) {',
        '    Arrays.sort(meetings, (a, b) -> a[0] - b[0]);',
        '    PriorityQueue<Integer> free = new PriorityQueue<>();',
        '    for (int r = 0; r < n; r++) free.offer(r);',
        '    // busy rooms as {end, room}: earliest end first',
        '    PriorityQueue<int[]> busy = new PriorityQueue<>(',
        '        (a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);',
        '    int[] count = new int[n];',
        '    for (int[] m : meetings) {',
        '        int start = m[0], end = m[1];',
        '        while (!busy.isEmpty() && busy.peek()[0] <= start)',
        '            free.offer(busy.poll()[1]);  // free again',
        '        if (free.isEmpty()) {',
        '            int[] first = busy.poll();   // wait for it',
        '            end = first[0] + (end - start);',
        '            free.offer(first[1]);',
        '        }',
        '        int room = free.poll();          // lowest number',
        '        busy.offer(new int[]{end, room});',
        '        count[room]++;',
        '    }',
        '    int best = 0;',
        '    for (int r = 1; r < n; r++)',
        '        if (count[r] > count[best]) best = r;',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'Rooms n', type: 'int', lo: 1, hi: 3, value: 2 },
      { id: 'intervals', label: `Meetings as start-end (up to ${MAX}, times 0 to ${T}, different starts)`, type: 'text', max: 60, min: 3, value: '0-10, 1-5, 2-7, 3-4' },
    ],
    presets: [
      { label: '2 rooms, two delays', values: { n: 2, intervals: '0-10, 1-5, 2-7, 3-4' } },
      { label: '3 rooms, one delay', values: { n: 3, intervals: '1-11, 2-6, 3-5, 4-7, 6-8' } },
      { label: 'room 1 never needed', values: { n: 2, intervals: '6-8, 0-2, 3-5' } },
      { label: '1 room: a queue', values: { n: 1, intervals: '0-3, 1-4, 2-6' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the meeting being placed, a room just handed back' },
      { tone: 'match', label: 'accepted: the room with the most meetings' },
      { tone: 'path', label: 'kept aside: rooms in use, waiting in busy' },
      { tone: 'done', label: 'finished: meetings already placed (top) or already over (bottom)' },
      { label: '• = not placed yet' },
    ],
    answerHint: 'The room number with the highest count.',
    openAt: 7,
    build,
  });
})();
