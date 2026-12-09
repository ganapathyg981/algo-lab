/* Single-Threaded CPU: sort tasks by enqueue time, keep the available ones in a min-heap by processing time.
   The heap is drawn as a sorted row (shortest first). */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ flat }, L) {
    if (flat.length % 2) throw new Error('Each task needs an enqueue time and a processing time: enter an even count of numbers.');
    const tasks = [];
    for (let j = 0; j < flat.length; j += 2) tasks.push([flat[j], flat[j + 1]]);
    const n = tasks.length;
    const r = recorder(['Sort by enqueue time', 'Run the CPU']);
    let ids = tasks.map((_, j) => j);
    let heap = [];                         /* task indexes, shortest processing time first, then smaller index */
    const order = [];
    let time = 0, next = 0, sorted = false;
    const less = (a, b) => tasks[a][1] !== tasks[b][1] ? tasks[a][1] < tasks[b][1] : a < b;
    const NEXT = L('next', 'nxt');
    const POP = L('poll()', 'heapq.heappop(heap)');
    /* Python keeps (processing time, task index) tuples in the heap, so that is what the row shows */
    const cell = t => L(`task ${t} · ${tasks[t][1]}`, `(${tasks[t][1]}, ${t})`);
    const insert = t => { let h = 0; while (h < heap.length && less(heap[h], t)) h++; heap.splice(h, 0, t); return h; };

    const views = (o = {}) => {
      const tm = {};
      ids.forEach((t, c) => {
        const tone = o.final ? 'done' : (o.cur || []).includes(t) ? 'cur' : t === o.read ? 'read' : order.includes(t) ? 'done' : heap.includes(t) ? 'path' : undefined;
        if (tone) for (let row = 0; row < 3; row++) tm[row + ',' + c] = tone;
      });
      const hm = {};
      heap.forEach((t, h) => { hm[h] = (o.cur || []).includes(t) ? 'cur' : 'path'; });
      const om = {};
      order.forEach((t, j) => { om[j] = o.final ? 'match' : t === o.ran ? 'cur' : 'done'; });
      return [
        { type: 'grid', label: sorted ? 'tasks, sorted by enqueue time (this is the order of ids)' : 'tasks, in the order given', marks: tm,
          cells: [ids.map(t => t), ids.map(t => tasks[t][0]), ids.map(t => tasks[t][1])], rowLabels: ['task index', 'enqueue time', 'processing time'] },
        { type: 'vars', items: { time, [NEXT]: sorted ? next : '–', done: order.length, t: o.t ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: L('heap, drawn as a sorted row (shortest first): task index · processing time', 'heap, drawn as a sorted row (smallest tuple first): (processing time, task index)'), items: heap.map(cell), marks: hm, showIndex: false, emptyText: '(empty heap)' },
        { type: 'array', label: 'order: the tasks in the order the CPU ran them', items: order, marks: om, showIndex: false, emptyText: '(nothing yet)' },
      ];
    };
    const nm = t => `task ${t}`;
    const list = a => a.length === 1 ? nm(a[0]) : 'tasks ' + a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> a CPU can run one task at a time and never stops a task halfway. Each of these ${n} task${n === 1 ? '' : 's'} has an enqueue time (when it becomes available) and a processing time (how long it runs). Whenever the CPU is free it picks, among the available tasks, the one with the <b>shortest processing time</b> (ties: the smaller index). Report the order in which the tasks run.</p>`
        + `<p><b>The plan:</b> scanning every task each time the CPU becomes free costs n × n looks. Instead sort the tasks by enqueue time so arrivals can be read off left to right, and keep the available ones in a store that hands over the shortest at once.</p>`,
    });
    r.step({
      lines: [1, 6, 7, 8], views: views(),
      html: `<p><b>Reading the picture:</b> the table has one column per task. ${L('The store is a <b>min-heap</b> (Java\'s <code>PriorityQueue</code>), a collection that always gives back its smallest value first. Here "smallest" is decided by the rule on lines 8 and 9: shorter processing time first, and for equal times the smaller index (<code>x ? y : z</code> is a short if/else). Its inner tree shape is not the point, so it is drawn as a row sorted shortest first: the leftmost cell is what <code>poll()</code> takes.',
          'The store is a <b>min-heap</b>, a collection that always gives back its smallest value first. Python\'s <code>heapq</code> module keeps one inside a plain list. Each entry is a tuple (a fixed pair of values): <code>(processing time, task index)</code>. Python compares two tuples by their first values and, on a tie, by their second, so the shortest task comes first, and for equal times the smaller index. Its inner tree shape is not the point, so it is drawn as a row sorted smallest first: the leftmost cell is what <code>heapq.heappop(heap)</code> takes.')}</p>`
        + `<p>The chips show <code>time</code> (the clock), <code>${NEXT}</code> (${L('', 'short for "next": ')}how many tasks of the sorted table have arrived so far, so it also points at the next column to arrive), <code>done</code> (tasks finished) and <code>t</code> (the task running). <code>order</code> is the answer being built.</p>`,
    });

    const before = ids.slice();
    ids = ids.slice().sort((a, b) => tasks[a][0] - tasks[b][0] || a - b);
    sorted = true;
    const moved = ids.some((t, j) => t !== before[j]);
    r.step({
      phase: 0, lines: [3, 4, 5], views: views(),
      html: `<p><code>ids</code> starts as the task indexes 0 to ${n - 1}, and ${L('<code>Arrays.sort</code> reorders them by enqueue time. The rule <code>(a, b) -&gt; tasks[a][0] - tasks[b][0]</code> says: compare two indexes by their tasks\' enqueue times.', '<code>ids.sort</code> reorders them by enqueue time. The part <code>key=lambda a: tasks[a][0]</code> says: to place an index <code>a</code>, look at its task\'s enqueue time.')} The indexes are sorted, not the tasks, because the answer must name each task by its original index.${L(' (<code>Integer[]</code> instead of <code>int[]</code> only because Java needs that form to sort with a custom rule.)', '')}</p>`
        + `<p>${moved ? `The table now shows the columns in that order: ${ids.join(', ')}.` : 'The tasks were already in enqueue order, so the table does not change.'}</p>`,
    });

    let first = true, saidPP = false, saidUnder = false;
    while (order.length < n) {
      /* arrivals */
      const arrived = [];
      while (next < n && tasks[ids[next]][0] <= time) { arrived.push(ids[next]); insert(ids[next]); next++; }
      if (arrived.length) {
        r.step({
          phase: 1, lines: [12, 13, 14], views: views({ cur: arrived, hot: [NEXT] }),
          html: `<p>${first ? `The clock starts at <code>time = ${time}</code>. ` : ''}Who has arrived by time ${time}? ${arrived.length === 1 ? `Task ${arrived[0]} (enqueue time ${tasks[arrived[0]][0]}) has` : `${list(arrived).replace('t', 'T')} (enqueue times ${arrived.map(t => tasks[t][0]).join(', ')}) have`}, so ${arrived.length === 1 ? 'it goes' : 'they go'} into the heap${L('', arrived.length === 1 ? ` as the tuple ${cell(arrived[0])}` : ` as the tuples ${arrived.map(cell).join(', ')}`)} and <code>${NEXT}</code> moves to ${next}${saidPP ? '' : (saidPP = true, L(' (<code>ids[next++]</code> reads <code>ids[next]</code> and then adds 1 to <code>next</code>)', ' (<code>heapq.heappush</code> adds one item to the heap)'))}.</p>`
            + `<p>${next < n ? `The next column, task ${ids[next]}, arrives at ${tasks[ids[next]][0]}, later than ${time}, so the inner loop stops.` : 'Every task has now arrived.'} ${heap.length > 1 ? `The heap puts the shortest first: task ${heap[0]}, which takes ${tasks[heap[0]][1]}${heap.length > 1 && tasks[heap[1]][1] === tasks[heap[0]][1] ? ` (a tie with task ${heap[1]}, won by the smaller index)` : ''}.` : ''}</p>`,
        });
        first = false;
      }
      if (!heap.length) {
        const from = time;
        time = tasks[ids[next]][0];
        r.step({
          phase: 1, lines: [12, 15, 16, 17], views: views({ read: ids[next], hot: ['time'] }),
          html: `<p>${first ? `The clock starts at <code>time = ${from}</code>. ` : ''}<span class="rd">The heap is empty</span>: no task has arrived by time ${from}, and the next one, task ${ids[next]}, arrives at ${tasks[ids[next]][0]}. The CPU has nothing to do until then, so jump the clock straight there instead of ticking one unit at a time.</p>`
            + `<div class="calc">time = tasks[${ids[next]}][0] = <b>${time}</b></div><p><code>continue</code> goes back to the top of the loop, which will now let task ${ids[next]} in.</p>`,
        });
        first = false;
        continue;
      }
      const t = heap.shift();
      const from = time;
      order.push(t);
      time += tasks[t][1];
      const waiting = arrived.length ? '' : `No new task has arrived by time ${from}${next < n ? ` (task ${ids[next]} arrives at ${tasks[ids[next]][0]})` : ''}. `;
      r.step({
        phase: 1, lines: [19, 20, 21], views: views({ t, ran: t, cur: [t], hot: ['t', 'time', 'done'] }),
        html: `<p>${waiting}The CPU is free at time ${from}. ${L(`<code>poll()</code> takes the shortest available task: <b>task ${t}</b>, which takes ${tasks[t][1]}.`, `<code>${POP}</code> takes the smallest tuple, ${cell(t)}. That is the shortest available task: <b>task ${t}</b>, which takes ${tasks[t][1]}.${saidUnder ? '' : (saidUnder = true, ' In <code>_, t = ...</code> the index goes into <code>t</code>, and the processing time goes into <code>_</code>, a name used for a value the code does not need.')}`)}${heap.length && tasks[heap[0]][1] === tasks[t][1] ? ` <span class="rd">Task ${heap[0]} takes ${tasks[t][1]} too: a tie, so the smaller index, ${t}, goes first.</span>` : ''} It runs to the end without interruption, so the clock jumps to when it finishes.</p>`
          + `<div class="calc">order[${order.length - 1}] = <b>${t}</b>,  time = ${from} + ${tasks[t][1]} = <b>${time}</b></div>`
          + (heap.length ? `<p>${heap.length === 1 ? `Task ${heap[0]} is` : `Tasks ${heap.join(', ')} are`} still waiting in the heap.</p>` : ''),
      });
      first = false;
    }

    r.step({
      phase: 1, lines: [23], done: true, views: views({ final: true }),
      answer: { label: 'Order', text: '[' + order.join(', ') + ']' },
      html: `<p><code>done</code> has reached ${n}, so every task has run. <span class="eq">Return order = [${order.join(', ')}].</span> The CPU finished at time ${time}.</p>`
        + `<p>This is correct because each time the CPU became free, the heap held exactly the tasks that had arrived and not yet run, and its top is the shortest of them, with ties going to the smaller index, which is the rule the problem sets.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'single-threaded-cpu',
    category: 'Heap / Priority Queue',
    title: 'Single Threaded CPU',
    subtitle: 'Sort by arrival, then a min-heap picks the shortest task',
    goal: 'Tasks arrive at different times. A CPU that runs one task at a time always picks the shortest task that is waiting. Find the order in which the tasks run.',
    complexity: 'O(n log n) time · O(n) space',
    idea: (poll => both(poll('poll it'), poll('pop its smallest item')))(poll => `Each task has an enqueue time and a processing time. When the CPU is free it runs the available task with the shortest processing time (ties: smaller index). Scanning all tasks at every decision costs O(n²). Sort the task indexes by enqueue time, feed arrivals into a min-heap (a store that gives back its smallest first) ordered by processing time, and ${poll} whenever the CPU is free.`),
    insight: both(`ids sorted by enqueue time   <span class="k">→ arrivals come left to right</span>
enqueue ≤ time → offer       <span class="k">→ the heap = tasks available now</span>
heap empty → time = next arrival   <span class="k">→ skip the idle gap</span>
poll() → run it: time += processing time`, `ids sorted by enqueue time   <span class="k">→ arrivals come left to right</span>
enqueue ≤ time → heappush    <span class="k">→ the heap = tasks available now</span>
heap empty → time = next arrival   <span class="k">→ skip the idle gap</span>
heappop(heap) → run it: time += processing time`),
    code: {
      lang: 'Java',
      lines: [
        'int[] getOrder(int[][] tasks) {',
        '    int n = tasks.length;',
        '    Integer[] ids = new Integer[n];',
        '    for (int i = 0; i < n; i++) ids[i] = i;',
        '    Arrays.sort(ids, (a, b) -> tasks[a][0] - tasks[b][0]);',
        '    // min-heap: shortest task first, then smaller index',
        '    PriorityQueue<Integer> heap = new PriorityQueue<>(',
        '        (a, b) -> tasks[a][1] != tasks[b][1]',
        '            ? tasks[a][1] - tasks[b][1] : a - b);',
        '    int[] order = new int[n];',
        '    long time = 0; int next = 0, done = 0;',
        '    while (done < n) {',
        '        while (next < n && tasks[ids[next]][0] <= time)',
        '            heap.offer(ids[next++]);  // it has arrived',
        '        if (heap.isEmpty()) {',
        '            time = tasks[ids[next]][0];  // idle: jump',
        '            continue;',
        '        }',
        '        int t = heap.poll();  // shortest available',
        '        order[done++] = t;',
        '        time += tasks[t][1];  // run it to the end',
        '    }',
        '    return order;',
        '}',
      ],
    },
    inputs: [
      { id: 'flat', label: 'tasks as enqueue, processing, enqueue, processing, … (up to 7 tasks)', type: 'ints', max: 14, min: 2, lo: 1, hi: 30, value: [1, 2, 2, 4, 3, 2, 4, 1] },
    ],
    presets: [
      { label: 'arrive while busy', values: { flat: [1, 2, 2, 4, 3, 2, 4, 1] } },
      { label: 'all arrive together', values: { flat: [7, 10, 7, 12, 7, 5, 7, 4, 7, 2] } },
      { label: 'unsorted, tie, idle gap', values: { flat: [5, 2, 1, 4, 20, 1, 2, 3, 3, 3] } },
      { label: 'single task', values: { flat: [3, 4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: tasks just arrived, the task running' },
      { tone: 'read', label: 'looked at: the next task to arrive, while the CPU is idle' },
      { tone: 'match', label: 'accepted: the final order' },
      { tone: 'path', label: 'kept aside: available tasks waiting in the heap' },
      { tone: 'done', label: 'finished: tasks that have run' },
    ],
    answerHint: 'The order fills in one task at a time.',
    openAt: 6,
    build,
  });
})();
