/* Task Scheduler: a max-heap of remaining counts plus a cooldown queue. The heap is drawn as a sorted row (largest first); the timeline fills slot by slot. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ tasks, n }, L) {
    tasks = tasks.toUpperCase();
    if (!/^[A-Z]+$/.test(tasks)) throw new Error('Tasks: use letters A to Z only.');
    const r = recorder(['Count', 'Fill the timeline']);
    const letters = [...new Set(tasks)].sort();
    const count = {};
    for (const t of tasks) count[t] = (count[t] || 0) + 1;
    /* The code keeps only counts. The picture carries the letter along so the timeline can show it.
       Equal counts: the code may take either; the picture takes the earlier letter. */
    let heap = [];                         /* { ch, left }, largest left first */
    const wait = [];                       /* { ch, left, free } in arrival order */
    const line = [];                       /* what ran in each time unit */
    let time = 0, counted = false;
    /* Python: heapq is a min-heap, so the heap holds negated counts, and wait holds (left, free) tuples */
    const hc = e => L(`${e.ch} × ${e.left}`, `${e.ch}: ${-e.left}`);
    const tl = e => L(`${e.ch} × ${e.left}`, `${e.ch} with ${e.left} left`);
    const insert = e => { let h = 0; while (h < heap.length && (heap[h].left > e.left || (heap[h].left === e.left && heap[h].ch < e.ch))) h++; heap.splice(h, 0, e); };

    const views = (o = {}) => {
      const tm = {};
      line.forEach((s, j) => { tm[j] = j === time - 1 && !o.final ? (s === 'idle' ? 'read' : 'cur') : 'done'; });
      if (o.final) line.forEach((s, j) => { tm[j] = s === 'idle' ? 'done' : 'match'; });
      return [
        { type: 'grid', label: 'how many times each task must run', cells: [letters.map(c => counted ? count[c] : '')], colLabels: letters, rowLabels: ['count'] },
        { type: 'vars', items: { n, time, left: o.left ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: L('heap, drawn as a sorted row (largest count first): task × runs left', 'heap, drawn as a sorted row (smallest first): task: its runs left, stored negated'), items: heap.map(hc), marks: o.heapMarks || {}, showIndex: false, emptyText: '(empty heap)' },
        { type: 'array', kind: 'queue', label: L('wait: cooling down. task × runs left, free after time …', 'wait: cooling down. task: (runs left, time after which it is free)'), items: wait.map(e => L(`${e.ch} × ${e.left}, t=${e.free}`, `${e.ch}: (${e.left}, ${e.free})`)), marks: o.waitMarks || Object.fromEntries(wait.map((_, j) => [j, 'path'])), showIndex: false, emptyText: '(nobody waiting)' },
        { type: 'array', label: 'timeline: what the CPU does in each time unit (1, 2, 3, …)', items: line, marks: tm, showIndex: false, emptyText: '(nothing yet)' },
      ];
    };

    const top = Math.max(...Object.values(count));
    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> a CPU must run these ${tasks.length} tasks: <b>${esc(tasks.split('').join(' '))}</b>. Each takes one time unit. After running a task, the CPU must let ${n} time unit${n === 1 ? '' : 's'} pass before running the <i>same letter</i> again (the cooldown, n = ${n}). It may run other letters or sit idle meanwhile. Find the fewest time units needed.</p>`
        + `<p><b>The plan:</b> trying every possible order is far too slow. The trick: at every time unit, run the task that still has the <b>most runs left</b> among those allowed. The letter with the most runs is the one that forces idle gaps, so it must be started early and kept moving.</p>`,
    });
    r.step({
      lines: [4, 5, 7], views: views(),
      html: `<p><b>Reading the picture:</b> the table will count each letter. Tasks that may run now sit in a <b>max-heap</b>, a collection that always gives back its largest value first${L(' (Java\'s <code>PriorityQueue</code> gives the smallest first, and <code>Collections.reverseOrder()</code> flips it). Its inner tree shape is not the point here, so it is drawn as a row sorted largest first: the leftmost cell is what <code>poll()</code> takes.',
          '. Python\'s <code>heapq</code> module keeps a heap inside a plain list, but it gives the smallest first. So the code stores every count <b>negated</b>: 3 runs left goes in as -3, and the largest count becomes the smallest number. Its inner tree shape is not the point here, so it is drawn as a row sorted smallest first: the leftmost cell is what <code>heapq.heappop(heap)</code> takes.')}</p>`
        + `<p>${L('<code>wait</code> is a queue (a waiting line: first in, first out) of tasks cooling down, each with the time after which it is free again.', '<code>wait</code> is a <code>deque</code> (Python\'s double-ended queue), used here as a waiting line: first in, first out. It holds the tasks cooling down, each as a tuple (a fixed pair of values): <code>(left, free)</code>, the runs left and the time after which it is free again.')} The <code>timeline</code> grows by one slot per time unit. The code stores only the counts, not the letters. The picture shows the letter beside each count so you can follow it.</p>`,
    });

    counted = true;
    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p>Count the letters. <code>count</code> has 26 slots, one per letter, and ${L('<code>t - \'A\'</code> turns a letter into its slot number', '<code>ord(t) - ord("A")</code> turns a letter into its slot number: <code>ord</code> gives the code number of a letter')} (A is 0, B is 1, …).</p>`
        + `<div class="calc">${letters.map(c => `${c}: ${count[c]}`).join(',  ')}</div>`,
    });
    letters.forEach(c => insert({ ch: c, left: count[c] }));
    r.step({
      lines: [4, 5, 6], views: views({ heapMarks: { 0: 'read' } }),
      html: `<p>${L(`Every count above 0 goes into the heap: ${heap.map(e => e.left).join(', ')}. The largest, ${heap[0].left} (task ${heap[0].ch}), is on the left, ready to be taken first.`, `Every count above 0 goes into the heap, negated: ${heap.map(e => -e.left).join(', ')}. The smallest, ${-heap[0].left} (task ${heap[0].ch}, ${heap[0].left} run${heap[0].left === 1 ? '' : 's'}), is on the left, ready to be taken first.`)} Nobody is cooling down yet, so <code>wait</code> is empty.</p>`,
    });

    const took = e => L(`<code>poll()</code> takes the largest count from the heap, ${e.left} (task ${e.ch}), and the CPU runs ${e.ch} in slot ${time}.`,
      `<code>heapq.heappop(heap)</code> takes the smallest number from the heap, ${-e.left} (task ${e.ch}), and the minus sign in front turns it back into the count ${e.left}. The CPU runs ${e.ch} in slot ${time}.`);
    const lcalc = (e, left) => L(`left = ${e.left} - 1 = <b>${left}</b>`, `left = -(${-e.left}) - 1 = <b>${left}</b>`);
    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    let saidPeek = false, quiet = false;                     /* true while the step just recorded was routine */
    const emit = (kind, o) => {
      const routine = kind !== 'run' && again(kind);
      r.step({ ...o, routine, html: o.html(quiet && !routine) });
      quiet = routine;
    };
    const state = () => `Time ${time}: the heap holds ${heap.map(tl).join(', ')}${wait.length ? `, and ${wait.map(tl).join(', ')} ${wait.length === 1 ? 'is' : 'are'} cooling down` : ''}. `;

    while (heap.length || wait.length) {
      time++;
      const intro = `Time ${time}: `;
      if (heap.length) {
        const e = heap.shift();
        const left = e.left - 1;
        line.push(e.ch);
        heap.unshift(e); const pre = state(); heap.shift();
        if (left > 0) {
          wait.push({ ch: e.ch, left, free: time + n });
          emit('run', {
            phase: 1, lines: [9, 10, 11, 12, 13, 14], recap: `time ${time}: ran ${e.ch} (${left} left), which now waits until after time ${time + n}`,
            views: views({ left, hot: ['time', 'left'], waitMarks: { ...Object.fromEntries(wait.map((_, j) => [j, 'path'])), [wait.length - 1]: 'cur' } }),
            html: q => `<p>${q ? pre : intro}${took(e)}</p>`
              + `<div class="calc">${lcalc(e, left)},  free again after time + n = ${time} + ${n} = <b>${time + n}</b></div>`
              + `<p>${e.ch} still has ${left} run${left === 1 ? '' : 's'} left, so it joins the back of <code>wait</code>${n ? ` and may not run during time${n === 1 ? '' : 's'} ${n === 1 ? time + 1 : `${time + 1} to ${time + n}`}` : ', but with n = 0 there is no cooldown'}.</p>`,
          });
        } else {
          emit('run', {
            phase: 1, lines: [9, 10, 11, 12, 13], recap: `time ${time}: ran ${e.ch} for the last time`,
            views: views({ left, hot: ['time', 'left'] }),
            html: q => `<p>${q ? pre : intro}${took(e)}</p>`
              + `<div class="calc">${lcalc(e, 0)}</div><p>That was the last ${e.ch}, so <code>left &gt; 0</code> is false and nothing joins <code>wait</code>.</p>`,
          });
        }
      } else {
        line.push('idle');
        emit('idle', {
          phase: 1, lines: [9, 10, 11], recap: `time ${time}: heap empty, the CPU sat idle`,
          views: views({ hot: ['time'], waitMarks: { ...Object.fromEntries(wait.map((_, j) => [j, 'path'])), 0: 'read' } }),
          html: () => `<p>${intro}<span class="rd">the heap is empty</span>, so no task is allowed to run: ${wait.map(w => w.ch).join(' and ')} ${wait.length === 1 ? 'is' : 'are'} still cooling down. The CPU sits <b>idle</b> for slot ${time}. The time unit still counts.</p>`,
        });
      }
      /* release: at most one task becomes free per time unit, because one task enters wait per time unit */
      if (wait.length && wait[0].free === time) {
        const w = wait.shift();
        insert({ ch: w.ch, left: w.left });
        const at = heap.findIndex(h => h.ch === w.ch);
        emit('release', {
          lines: [16, 17], recap: `end of time ${time}: ${tl(w)} finished cooling down and went back into the heap`,
          views: views({ heapMarks: { [at]: 'cur' }, hot: [] }),
          html: q => `<p>${q ? `End of time ${time}: the` : 'Still time ' + time + ': the'} front of <code>wait</code> is ${w.ch}, free after time ${w.free}, and <code>time</code> is ${time}. Its cooldown is over, so ${L(`it leaves <code>wait</code> and <code>offer(${w.left})</code> puts its count back in the heap.`, `<code>wait.popleft()</code> takes it out of <code>wait</code> and <code>heapq.heappush</code> puts its count back in the heap, negated again: -${w.left}.`)} ${w.ch} may run again from time ${time + 1}.</p>`
            + (saidPeek ? '' : (saidPeek = true, `<p>${L('<code>wait.peek()[1]</code> reads the second number of the pair at the front of the queue', '<code>wait[0][1]</code> reads the second number of the tuple at the front of the queue')}: the time it is free.</p>`)),
        });
      }
    }

    const idle = line.filter(s => s === 'idle').length;
    r.step({
      phase: 1, lines: [19], done: true, views: views({ final: true }),
      answer: { label: 'Least time units', text: time },
      html: `<p>The heap and <code>wait</code> are both empty: every task has run. <span class="eq">Return time = ${time}.</span> The timeline has ${tasks.length} task slot${tasks.length === 1 ? '' : 's'}${idle ? ` and ${idle} idle slot${idle === 1 ? '' : 's'}` : ' and no idle slots'}.</p>`
        + `<p>This is the fewest possible because the CPU never idled while any task was allowed to run, and it always ran the letter with the most runs left, the one most likely to cause idle gaps later${top > 1 && n > 0 ? ` (here a letter with ${top} runs needs at least (${top} - 1) × ${n + 1} + 1 = ${(top - 1) * (n + 1) + 1} time units on its own)` : ''}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'task-scheduler',
    category: 'Heap / Priority Queue',
    title: 'Task Scheduler',
    subtitle: 'Always run the task with the most runs left',
    goal: 'A CPU runs one task per time unit and must wait n time units before repeating the same task. Find the shortest total time to finish them all.',
    complexity: 'O(total time) time · O(1) space (at most 26 letters)',
    idea: 'Each task takes one time unit, and the same letter needs n time units of rest between two runs. Trying every order is hopeless. Greedy rule: at each time unit run the allowed task with the most runs left, taken from a max-heap (a store that gives back its largest first). A task that just ran waits in a queue until its cooldown ends, then returns to the heap.',
    insight: both(`heap   <span class="k">→ counts of tasks allowed to run now, largest first</span>
wait   <span class="k">→ {runs left, time it is free}: tasks cooling down</span>
<span class="k">each time unit: run heap's largest, or idle if the heap is empty</span>
wait.peek()[1] == time   <span class="k">→ cooldown over: back to the heap</span>`, `heap   <span class="k">→ negated counts of tasks allowed to run now, so the largest count comes out first</span>
wait   <span class="k">→ (runs left, time it is free): tasks cooling down</span>
<span class="k">each time unit: run the task with the largest count, or idle if the heap is empty</span>
wait[0][1] == time   <span class="k">→ cooldown over: back to the heap</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int leastInterval(char[] tasks, int n) {',
        '    int[] count = new int[26];',
        "    for (char t : tasks) count[t - 'A']++;",
        '    PriorityQueue<Integer> heap =',
        '        new PriorityQueue<>(Collections.reverseOrder());',
        '    for (int c : count) if (c > 0) heap.offer(c);',
        '    Deque<int[]> wait = new ArrayDeque<>(); // {left, free}',
        '    int time = 0;',
        '    while (!heap.isEmpty() || !wait.isEmpty()) {',
        '        time++;',
        '        if (!heap.isEmpty()) {',
        '            int left = heap.poll() - 1;  // run it once',
        '            if (left > 0)',
        '                wait.offer(new int[]{left, time + n});',
        '        }',
        '        if (!wait.isEmpty() && wait.peek()[1] == time)',
        '            heap.offer(wait.poll()[0]);  // cooldown over',
        '    }',
        '    return time;',
        '}',
      ],
    },
    inputs: [
      { id: 'tasks', label: 'tasks, letters A-Z (up to 8)', type: 'text', max: 8, min: 1, value: 'AAABBB' },
      { id: 'n', label: 'n (cooldown)', type: 'int', lo: 0, hi: 3, value: 2 },
    ],
    presets: [
      { label: 'AAABBB, n = 2', values: { tasks: 'AAABBB', n: 2 } },
      { label: 'one busy letter', values: { tasks: 'AAAB', n: 3 } },
      { label: 'no idle needed', values: { tasks: 'ACADBB', n: 1 } },
      { label: 'single task', values: { tasks: 'A', n: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the slot being filled, the task that just moved' },
      { tone: 'read', label: 'looked at: the next count to take, the waiting task that blocks, an idle slot' },
      { tone: 'match', label: 'accepted: task slots of the final timeline' },
      { tone: 'path', label: 'kept aside: tasks cooling down in wait' },
      { tone: 'done', label: 'finished: earlier time units' },
    ],
    answerHint: 'The answer is the value of time when everything has run.',
    openAt: 6,
    build,
  });
})();
