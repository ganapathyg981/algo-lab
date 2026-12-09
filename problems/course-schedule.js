/* Course Schedule: cycle detection with Kahn's algorithm (indegree counts + a queue). Graphs come from presets.
 * course-schedule-ii.js is the same walkthrough with ORDER switched on. */
(function () {
  const { recorder, both } = AlgoLab;
  const ORDER = false;   /* true = also record the order the courses are taken in (Course Schedule II) */
  const LN = ORDER
    ? { setup: [2, 3, 4], build: [5, 6, 7], seed: [9, 10, 11], poll: [14, 15, 16, 17], dec: [18, 19, 20], end: [23, 24], fail: [23] }
    : { setup: [2, 3, 4], build: [5, 6, 7], seed: [9, 10, 11], poll: [13, 14, 15], dec: [16, 17, 18], end: [21], fail: [21] };

  function build({ n, nodes, pre }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const r = recorder(['Count the arrows', 'Take courses']);
    const edges = pre.map(([a, b]) => ({ a: b, b: a, directed: true }));   /* pair [a, b]: b before a, arrow b -> a */
    const adj = Array.from({ length: n }, () => []);
    const indeg = new Array(n).fill(0);
    const queue = [], order = [], state = {};          /* state: node -> tone */
    const used = {};                                   /* edge key -> 'dim' once its start course is taken */
    let taken = 0;
    const list = a => a.join(', ');
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { marks, edgeMarks, inMarks, course, hot } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 0; i < n; i++) notes[i] = 'in ' + indeg[i];
      const vs = [
        { type: 'graph', label: 'courses (arrow a → b: take a before b; "in" = arrows still pointing at the course)', height: 250,
          nodes, edges, marks: { ...state, ...(o.marks || {}) }, edgeMarks: { ...used, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'indegree (index = course)', items: indeg, marks: o.inMarks || {}, showIndex: true },
        { type: 'array', kind: 'queue', label: 'queue (courses ready to take)', items: queue,
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
      ];
      if (ORDER) vs.push({ type: 'array', label: 'order (the answer being written)', showIndex: true,
        items: Array.from({ length: n }, (_, k) => k < order.length ? order[k] : '·'),
        marks: Object.fromEntries(order.map((_, k) => [k, o.final ? 'match' : (k === order.length - 1 && o.wrote ? 'cur' : 'done')])) });
      vs.push({ type: 'vars', items: { n, taken, course: o.course ?? '–' }, hot: o.hot || [] });
      return vs;
    };

    r.step({
      phase: 0, lines: LN.setup, views: views(),
      html: `<p><b>Goal:</b> ${ORDER
        ? `write down an order in which all <b>${n}</b> courses can be taken, when some courses must be finished before others. Such a line-up, where every course comes after all of its prerequisites, is called a <b>topological order</b>. If none exists, return an empty list.`
        : `decide whether all <b>${n}</b> courses can be finished, when some courses must be finished before others.`}</p>`
        + `<p>Trying every possible order is far too slow: 5 courses already have 120 orders. <b>The plan:</b> keep taking a course that has nothing left to wait for, and cross off its arrows so that later courses become free. ${ORDER ? 'The order we take them in is the answer.' : `If every course gets taken, the answer is ${T}.`}</p>`,
    });
    r.step({
      lines: LN.setup, views: views(),
      html: `<p><b>Reading the picture:</b> this is a <b>graph</b>: circles called nodes (one per course) joined by lines called edges. Each edge here is <b>directed</b>, an arrow with one-way meaning: <code>a → b</code> says course a must be taken before course b. A <b>cycle</b> is a loop of arrows that comes back to where it started; courses on a cycle wait for each other forever.</p>`
        + `<p><code>indegree</code> will hold, for each course, how many arrows point at it, which is how many prerequisites it is still waiting for (all 0 until the next step counts them). The <code>queue</code> is a waiting line${L('', ' (a <code>deque</code>, Python\'s queue that is fast at both ends)')}: courses join at the back and leave from the front.${ORDER ? ' <code>order</code> is the answer, filled left to right.' : ''} The chips show <code>n</code>, how many courses are <code>taken</code>, and the <code>course</code> being taken now.</p>`,
    });

    /* ---- build adjacency lists and indegrees ---- */
    pre.forEach(([a, b]) => { adj[b].push(a); indeg[a]++; });
    r.step({
      lines: LN.build, views: views({ inMarks: Object.fromEntries(indeg.map((d, i) => [i, d ? 'cur' : null]).filter(x => x[1])) }),
      html: pre.length
        ? `<p>Read each pair. A pair <code>[a, b]</code> means "b before a", so it becomes the arrow <code>b → a</code>: a is added to <code>${L('adj.get(b)', 'adj[b]')}</code>, the list of courses that b unlocks, and <code>indegree[a]</code> goes up by 1.</p>`
          + `<div class="calc">${pre.map(([a, b]) => `[${a}, ${b}]: ${b} → ${a}`).join('<br>')}</div>`
          + `<div class="calc">indegree = [${list(indeg)}]</div>`
        : `<p>There are no pairs to read, so there are no arrows and every <code>indegree</code> stays 0. No course waits for any other.</p>`,
    });

    /* ---- seed the queue ---- */
    for (let i = 0; i < n; i++) if (indeg[i] === 0) { queue.push(i); state[i] = 'path'; }
    r.step({
      lines: LN.seed, views: views({ inMarks: Object.fromEntries(queue.map(i => [i, 'read'])) }),
      html: queue.length
        ? `<p>Look for courses whose indegree is 0. Nothing points at them, so they can be taken straight away: <b>${list(queue)}</b>. Put ${queue.length === 1 ? 'it' : 'them'} in the queue (<code>${L('offer', 'append')}</code> adds at the back).</p>`
        : `<p>Look for courses whose indegree is 0, the ones that could be taken straight away. <span class="no">There are none:</span> every course is waiting for another one, so the queue starts empty.</p>`,
    });

    /* ---- take courses ---- */
    let shownStay = 0, saidPoll = false;
    while (queue.length) {
      const c = queue.shift();
      order.push(c); taken++; state[c] = 'cur';
      const outs = adj[c];
      r.step({
        phase: 1, lines: LN.poll, views: views({ course: c, hot: ['course', 'taken'], wrote: true }),
        html: `<p>${saidPoll ? `Take the front course, <b>${c}</b>.` : `Take the course at the front of the queue (<code>${L('poll', 'popleft')}</code> removes it): <b>${c}</b>. Its indegree is 0, so everything it needs is already done.`} ${ORDER ? `Write it into <code>order[${taken - 1}]</code>, and <code>taken</code> becomes ${taken}.` : `<code>taken</code> becomes ${taken}.`}</p>`
          + (outs.length
            ? `<p>Next, cross off the ${outs.length === 1 ? 'arrow' : plural(outs.length, 'arrow')} leaving ${c}: ${outs.map(v => `${c} → ${v}`).join(', ')}.</p>`
            : `<p>No arrows leave ${c}, so it unlocks nothing and no indegree changes.</p>`),
      });
      saidPoll = true;
      for (const v of outs) {
        indeg[v]--; used[c + '-' + v] = 'dim';
        const free = indeg[v] === 0;
        if (free) { queue.push(v); state[v] = 'path'; }
        const stay = !free && ++shownStay > 2;
        r.step({
          lines: LN.dec, routine: stay || undefined,
          recap: stay ? `arrow ${c} → ${v} crossed off: indegree[${v}] is now ${indeg[v]}` : undefined,
          views: views({ course: c, marks: { [v]: 'read' }, edgeMarks: { [c + '-' + v]: 'cur' }, inMarks: { [v]: 'read' } }),
          html: `<p>Arrow ${c} → ${v}: course ${c} is done, so course ${v} waits for one prerequisite fewer.</p>`
            + `<div class="calc">indegree[${v}] = ${indeg[v] + 1} - 1 = <b>${indeg[v]}</b></div>`
            + (free
              ? `<p><span class="eq">It reached 0.</span> Course ${v} has nothing left to wait for, so it joins the back of the queue.</p>`
              : `<p><span class="rd">Not 0 yet.</span> Course ${v} still waits for ${plural(indeg[v], 'other course')}, so it stays out of the queue.</p>`),
        });
      }
      state[c] = 'done';
    }

    /* ---- result ---- */
    if (taken === n) {
      for (let i = 0; i < n; i++) state[i] = 'match';
      r.step({
        lines: LN.end, done: true, views: views({ final: true }),
        answer: ORDER ? { label: 'Order', text: `[${list(order)}]` } : { label: 'Can finish', text: T },
        html: `<p>The queue is empty and <code>taken = ${taken}</code> equals <code>n = ${n}</code>.</p>`
          + (ORDER
            ? `<p><span class="eq">Return [${list(order)}].</span> This is a topological order: every arrow in the picture points from an earlier position in <code>order</code> to a later one. It is correct because a course entered the queue only after all of its prerequisites had been written down.</p>`
            : `<p><span class="eq">Return ${T}.</span> Every course was taken only after all of its prerequisites, in the order ${list(order)}, so that order is a real plan and no cycle exists.</p>`),
      });
      return r.finish();
    }

    /* Some courses never reached indegree 0. Walk backwards along un-crossed arrows to show one cycle. */
    const stuck = [];
    for (let i = 0; i < n; i++) if (state[i] !== 'done') stuck.push(i);
    const into = v => edges.find(e => e.b === v && !used[e.a + '-' + e.b]).a;
    const walk = [stuck[0]];
    while (!walk.includes(into(walk[walk.length - 1]))) walk.push(into(walk[walk.length - 1]));
    const back = into(walk[walk.length - 1]);
    let cyc = walk.slice(walk.indexOf(back)).reverse();             /* in arrow direction */
    const lo = cyc.indexOf(Math.min(...cyc));
    cyc = cyc.slice(lo).concat(cyc.slice(0, lo));                   /* start at the smallest course number */
    const em = {};
    cyc.forEach((v, k) => { em[v + '-' + cyc[(k + 1) % cyc.length]] = 'bad'; });
    r.step({
      lines: LN.fail, done: true,
      views: views({ marks: Object.fromEntries(stuck.map(i => [i, 'bad'])), edgeMarks: em, inMarks: Object.fromEntries(stuck.map(i => [i, 'bad'])) }),
      answer: ORDER ? { label: 'Order', text: '[] (no valid order)' } : { label: 'Can finish', text: F },
      html: `<p>The queue is empty, but <code>taken = ${taken}</code> is less than <code>n = ${n}</code>. ${stuck.length === 1 ? `Course ${stuck[0]}` : `Courses ${list(stuck)}`} never reached indegree 0.</p>`
        + `<div class="calc">${cyc.concat(cyc[0]).join(' → ')}</div>`
        + `<p><span class="no">The red arrows form a cycle:</span> each course on it waits for the one before it, so none can ever go first${stuck.length > cyc.length ? ', and any course behind the cycle is stuck too' : ''}. ${ORDER ? 'No order exists, so return an empty list.' : `Return ${F}.`} This is correct because a course is left over only when one of its prerequisites is left over too, and following those backwards must loop.</p>`,
    });
    return r.finish();
  }

  const P = {
    diamond: { n: 5, pre: [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]],
      nodes: [{ id: 0, x: 0, y: 50 }, { id: 1, x: 33, y: 8 }, { id: 2, x: 33, y: 92 }, { id: 3, x: 66, y: 50 }, { id: 4, x: 100, y: 50 }] },
    cycle: { n: 5, pre: [[1, 0], [2, 1], [3, 2], [1, 3], [4, 3]],
      nodes: [{ id: 0, x: 0, y: 60 }, { id: 1, x: 30, y: 60 }, { id: 2, x: 52, y: 10 }, { id: 3, x: 76, y: 60 }, { id: 4, x: 100, y: 95 }] },
    free: { n: 3, pre: [],
      nodes: [{ id: 0, x: 10, y: 50 }, { id: 1, x: 50, y: 50 }, { id: 2, x: 90, y: 50 }] },
    two: { n: 7, pre: [[2, 0], [2, 1], [3, 2], [5, 4], [6, 5], [6, 3], [3, 0]],
      nodes: [{ id: 0, x: 0, y: 8 }, { id: 1, x: 0, y: 85 }, { id: 2, x: 33, y: 48 }, { id: 3, x: 66, y: 20 }, { id: 4, x: 33, y: 96 }, { id: 5, x: 66, y: 96 }, { id: 6, x: 100, y: 58 }] },
  };

  const insight2 = (dec, next) => `<span class="k">topological order: every arrow points from earlier to later</span>
indegree[c] == 0   <span class="k">→ c waits for nothing, take it next</span>
take c             <span class="k">→ order gets c; ${dec} per arrow c → ${next}</span>
taken &lt; n          <span class="k">→ leftover courses sit on or behind a cycle</span>`;
  const insight1 = (dec, next, yes) => `<span class="k">Kahn's algorithm (V = courses, E = prerequisite pairs)</span>
indegree[c] == 0   <span class="k">→ c waits for nothing, take it</span>
take c             <span class="k">→ ${dec} for every arrow c → ${next}</span>
taken == n         <span class="k">→ no cycle, return ${yes}</span>`;

  AlgoLab.register(ORDER ? {
    id: 'course-schedule-ii',
    category: 'Graphs',
    title: 'Course Schedule II',
    subtitle: 'Write down the order the free courses come out in',
    goal: 'List all the courses in an order that respects every "take this first" rule, or report that no such order exists.',
    complexity: 'O(V + E) time · O(V + E) space',
    idea: 'Each pair [a, b] says course b must be taken before course a. Trying every order of n courses takes n! attempts. Instead count, for each course, how many prerequisites it still waits for (its indegree), and keep taking a course whose count is 0: the order they are taken in is a valid order, and if some course never reaches 0 there is a cycle and no order exists.',
    insight: both(insight2('indegree[next]--', 'next'), insight2('indegree[nxt] -= 1', 'nxt')),
    code: { lang: 'Java', lines: [
      'int[] findOrder(int n, int[][] prerequisites) {',
      '    List<List<Integer>> adj = new ArrayList<>();',
      '    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());',
      '    int[] indegree = new int[n];',
      '    for (int[] p : prerequisites) {',
      '        adj.get(p[1]).add(p[0]);  // arrow p[1] -> p[0]',
      '        indegree[p[0]]++;',
      '    }',
      '    Queue<Integer> queue = new LinkedList<>();',
      '    for (int i = 0; i < n; i++)',
      '        if (indegree[i] == 0) queue.offer(i);',
      '    int[] order = new int[n];',
      '    int taken = 0;',
      '    while (!queue.isEmpty()) {',
      '        int course = queue.poll();',
      '        order[taken] = course;',
      '        taken++;',
      '        for (int next : adj.get(course)) {',
      '            indegree[next]--;',
      '            if (indegree[next] == 0) queue.offer(next);',
      '        }',
      '    }',
      '    if (taken < n) return new int[0];  // cycle: no order',
      '    return order;',
      '}',
    ] },
    presets: [
      { label: 'two courses unlock one', values: P.diamond },
      { label: 'two chains that meet', values: P.two },
      { label: 'cycle: no order', values: P.cycle },
      { label: 'no prerequisites', values: P.free },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the course being taken, the arrow being crossed off' },
      { tone: 'read', label: 'comparing: the course whose indegree is checked against 0' },
      { tone: 'match', label: 'accepted: the finished order' },
      { tone: 'bad', label: 'rejected: courses that can never be taken, and the cycle that blocks them' },
      { tone: 'path', label: 'remembered: courses waiting in the queue' },
      { tone: 'done', label: 'finished: course already taken' },
      { tone: 'dim', label: 'ruled out: arrow crossed off, its prerequisite is done' },
    ],
    answerHint: 'The order is complete only if every course gets taken.',
    openAt: 5,
    build,
  } : {
    id: 'course-schedule',
    category: 'Graphs',
    title: 'Course Schedule',
    subtitle: 'Keep taking a course that waits for nothing',
    goal: 'Decide whether every course can be finished when some courses must be taken before others.',
    complexity: 'O(V + E) time · O(V + E) space',
    idea: 'Each pair [a, b] says course b must be taken before course a. The courses can all be finished unless some of them wait for each other in a loop (a cycle). Trying every order of n courses takes n! attempts. Instead count, for each course, how many prerequisites it still waits for (its indegree), and keep taking a course whose count is 0. If every course gets taken there is no cycle.',
    insight: both(insight1('indegree[next]--', 'next', 'true'), insight1('indegree[nxt] -= 1', 'nxt', 'True')),
    code: { lang: 'Java', lines: [
      'boolean canFinish(int n, int[][] prerequisites) {',
      '    List<List<Integer>> adj = new ArrayList<>();',
      '    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());',
      '    int[] indegree = new int[n];',
      '    for (int[] p : prerequisites) {',
      '        adj.get(p[1]).add(p[0]);  // arrow p[1] -> p[0]',
      '        indegree[p[0]]++;',
      '    }',
      '    Queue<Integer> queue = new LinkedList<>();',
      '    for (int i = 0; i < n; i++)',
      '        if (indegree[i] == 0) queue.offer(i);',
      '    int taken = 0;',
      '    while (!queue.isEmpty()) {',
      '        int course = queue.poll();',
      '        taken++;',
      '        for (int next : adj.get(course)) {',
      '            indegree[next]--;',
      '            if (indegree[next] == 0) queue.offer(next);',
      '        }',
      '    }',
      '    return taken == n;',
      '}',
    ] },
    presets: [
      { label: 'two courses unlock one', values: P.diamond },
      { label: 'cycle: cannot finish', values: P.cycle },
      { label: 'two chains that meet', values: P.two },
      { label: 'no prerequisites', values: P.free },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the course being taken, the arrow being crossed off' },
      { tone: 'read', label: 'comparing: the course whose indegree is checked against 0' },
      { tone: 'match', label: 'accepted: every course could be taken' },
      { tone: 'bad', label: 'rejected: courses that can never be taken, and the cycle that blocks them' },
      { tone: 'path', label: 'remembered: courses waiting in the queue' },
      { tone: 'done', label: 'finished: course already taken' },
      { tone: 'dim', label: 'ruled out: arrow crossed off, its prerequisite is done' },
    ],
    answerHint: 'Known once the queue runs empty.',
    openAt: 5,
    build,
  });
})();
