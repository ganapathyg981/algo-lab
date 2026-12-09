/* Parallel Courses: Kahn's algorithm run one whole queue-load (one semester) at a time. Courses are numbered 1..n. Graphs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n, nodes, relations }, L) {
    if (n > 7) throw new Error('At most 7 courses.');
    const r = recorder(['Count the arrows', 'Semester by semester', 'Answer']);
    const edges = relations.map(([a, b]) => ({ a, b, directed: true }));
    const adj = Array.from({ length: n + 1 }, () => []);
    const indeg = new Array(n + 1).fill(0);
    const queue = [], state = {}, used = {}, when = {};   /* when: course -> semester it was taken in */
    let semesters = 0, taken = 0;
    const list = a => a.join(', ');
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { marks, edgeMarks, inMarks, course, size, hot, nowCount } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 1; i <= n; i++) notes[i] = when[i] ? 'sem ' + when[i] : 'in ' + indeg[i];
      return [
        { type: 'graph', label: 'courses (arrow a → b: a before b; "in" = arrows still pointing at it; "sem" = semester it is taken in)', height: 240,
          nodes, edges, marks: { ...state, ...(o.marks || {}) }, edgeMarks: { ...used, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'indegree (index = course; cell 0 is unused)', items: indeg.map((d, i) => (i === 0 ? '–' : d)), marks: { 0: 'dim', ...(o.inMarks || {}) }, showIndex: true },
        { type: 'array', kind: 'queue', label: 'queue (courses with nothing left to wait for)', items: queue,
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { semesters, size: o.size ?? '–', course: o.course ?? '–', taken }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> find the smallest number of semesters needed to take all <b>${n}</b> courses. Any number of courses may be taken in the same semester, but a course can only be taken in a semester after all of its prerequisites. If the courses can never all be taken, the answer is -1.</p>`
        + `<p>Trying every way to spread courses over semesters is far too slow. <b>The plan:</b> be greedy: each semester, take <i>every</i> course that has nothing left to wait for. Waiting never helps, so counting these rounds gives the minimum.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> this is a <b>graph</b>: circles called nodes (one per course) joined by arrows called directed edges. An arrow <code>a → b</code> says course a must be taken before course b. A <b>cycle</b> is a loop of arrows; courses on a cycle wait for each other forever.</p>`
        + `<p><code>indegree</code> will hold, for each course, how many arrows point at it: the prerequisites it still waits for. Courses are numbered from 1, so cell 0 is never used. The <b>queue</b> is a waiting line${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')}: courses join at the back and leave from the front. The chips show the <code>semesters</code> counted, the <code>size</code> of the current semester, the <code>course</code> being taken, and how many are <code>taken</code>.</p>`,
    });

    relations.forEach(([a, b]) => { adj[a].push(b); indeg[b]++; });
    r.step({
      lines: [5, 6, 7], views: views({ inMarks: Object.fromEntries(indeg.map((d, i) => [i, d && i ? 'cur' : null]).filter(x => x[1])) }),
      html: relations.length
        ? `<p>Read each pair. A pair <code>[a, b]</code> becomes the arrow <code>a → b</code>: b is added to <code>${L('adj.get(a)', 'adj[a]')}</code>, the list of courses that a unlocks, and <code>indegree[b]</code> goes up by 1.</p>`
          + `<div class="calc">${relations.map(([a, b]) => `[${a}, ${b}]: ${a} → ${b}`).join('<br>')}</div>`
          + `<div class="calc">indegree[1..${n}] = [${list(indeg.slice(1))}]</div>`
        : `<p>There are no pairs to read, so there are no arrows and every <code>indegree</code> stays 0. No course waits for any other.</p>`,
    });

    for (let i = 1; i <= n; i++) if (indeg[i] === 0) { queue.push(i); state[i] = 'path'; }
    r.step({
      lines: [9, 10, 11], views: views({ inMarks: Object.fromEntries(queue.map(i => [i, 'read'])) }),
      html: queue.length
        ? `<p>Look for courses whose indegree is 0. Nothing points at them, so they can be taken in the very first semester: <b>${list(queue)}</b>. Put ${queue.length === 1 ? 'it' : 'them'} in the queue (<code>${L('offer', 'append')}</code> adds at the back).</p>`
        : `<p>Look for courses whose indegree is 0, the ones that could be taken in the first semester. <span class="no">There are none:</span> every course waits for another one, so the queue starts empty.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let saidPoll = false;
    while (queue.length) {
      semesters++;
      const size = queue.length;
      const batch = queue.slice();
      r.step({
        phase: 1, lines: [13, 14, 15, 16], views: views({ size, hot: ['semesters', 'size'] }),
        html: `<p><b>Semester ${semesters}</b> begins.</p><div class="calc">semesters = ${semesters - 1} + 1 = <b>${semesters}</b> &nbsp; size = ${L('queue.size()', 'len(queue)')} = <b>${size}</b></div>`
          + (semesters === 1
            ? `<p>The queue holds exactly the courses that are free right now: ${list(batch)}. ${size === 1 ? 'It is taken' : 'All of them are taken together'} this semester. <code>size</code> is written down first, because courses that become free during this semester join the same queue but must wait for the next semester. The inner loop therefore ${L('polls', 'takes')} exactly ${plural(size, 'course')}.</p>`
            : `<p>The ${plural(size, 'course')} in the queue now (${list(batch)}) became free last semester, so ${size === 1 ? 'it is taken' : 'they are all taken together'} in this one.</p>`),
      });
      for (let k = 0; k < size; k++) {
        const c = queue.shift();
        taken++; state[c] = 'cur'; when[c] = semesters;
        const outs = adj[c];
        r.step({
          lines: [17, 18], views: views({ size, course: c, hot: ['course', 'taken'] }),
          html: `<p>${saidPoll ? `Take the front course, <b>${c}</b>, in semester ${semesters}.` : `Take the course at the front of the queue (<code>${L('poll', 'popleft')}</code> removes it): <b>${c}</b>, in semester ${semesters}.`} <code>taken</code> becomes ${taken}.</p>`
            + (outs.length
              ? `<p>Next, cross off the ${outs.length === 1 ? 'arrow' : plural(outs.length, 'arrow')} leaving ${c}: ${outs.map(v => `${c} → ${v}`).join(', ')}.</p>`
              : `<p>No arrows leave ${c}, so it unlocks nothing.</p>`),
        });
        saidPoll = true;
        for (const v of outs) {
          indeg[v]--; used[c + '-' + v] = 'dim';
          const free = indeg[v] === 0;
          if (free) { queue.push(v); state[v] = 'path'; }
          const quiet = !free && rep('stay', 2);
          r.step({
            lines: [19, 20, 21], routine: quiet || undefined,
            recap: quiet ? `arrow ${c} → ${v} crossed off: indegree[${v}] is now ${indeg[v]}` : undefined,
            views: views({ size, course: c, marks: { [v]: 'read' }, edgeMarks: { [c + '-' + v]: 'cur' }, inMarks: { [v]: 'read' } }),
            html: `<p>Arrow ${c} → ${v}: course ${c} is done, so course ${v} waits for one prerequisite fewer.</p>`
              + `<div class="calc">indegree[${v}] = ${indeg[v] + 1} - 1 = <b>${indeg[v]}</b></div>`
              + (free
                ? `<p><span class="eq">It reached 0.</span> Course ${v} joins the back of the queue. It was unlocked during semester ${semesters}, so the earliest it can be taken is semester ${semesters + 1}.</p>`
                : `<p><span class="rd">Not 0 yet.</span> Course ${v} still waits for ${plural(indeg[v], 'other course')}, so it stays out of the queue.</p>`),
          });
        }
        state[c] = 'done';
      }
    }

    if (taken === n) {
      const per = [];
      for (let s = 1; s <= semesters; s++) per.push(`semester ${s}: ${list(Object.keys(when).map(Number).filter(c => when[c] === s))}`);
      const all = {};
      for (let i = 1; i <= n; i++) all[i] = 'match';
      r.step({
        phase: 2, lines: [25], done: true, views: views({ marks: all, hot: ['semesters', 'taken'] }),
        answer: { label: 'Semesters', text: semesters },
        html: `<p>The queue is empty. The last line reads "if <code>taken == n</code> then <code>semesters</code>, otherwise -1".</p><div class="calc">taken = ${taken} = n → return <b>${semesters}</b></div>`
          + `<div class="calc">${per.join('<br>')}</div>`
          + `<p><span class="eq">${plural(semesters, 'semester')}.</span> This is the minimum because every course was taken in the first semester after its last prerequisite, and no plan can take it earlier than that.</p>`,
      });
      return r.finish();
    }

    const stuck = [];
    for (let i = 1; i <= n; i++) if (state[i] !== 'done') stuck.push(i);
    const em = {};
    edges.forEach(e => { if (stuck.includes(e.a) && stuck.includes(e.b)) em[e.a + '-' + e.b] = 'bad'; });
    r.step({
      phase: 2, lines: [25], done: true,
      views: views({ marks: Object.fromEntries(stuck.map(i => [i, 'bad'])), edgeMarks: em, inMarks: Object.fromEntries(stuck.map(i => [i, 'bad'])), hot: ['taken'] }),
      answer: { label: 'Semesters', text: '-1' },
      html: `<p>The queue is empty. The last line reads "if <code>taken == n</code> then <code>semesters</code>, otherwise -1".</p><div class="calc">taken = ${taken} &lt; n = ${n} → return <b>-1</b></div>`
        + `<p><span class="no">${stuck.length === 1 ? `Course ${stuck[0]}` : `Courses ${list(stuck)}`} never reached indegree 0.</span> This is correct because a course is left over only when one of its prerequisites is left over too. Following those red arrows backwards never ends, so they loop: a cycle, in which every course waits for another one.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'parallel-courses',
    category: 'Graphs',
    title: 'Parallel Courses',
    subtitle: 'Take every free course each semester and count the rounds',
    goal: 'Find the fewest semesters needed to finish every course when some courses must come before others and any number can be taken together.',
    complexity: 'O(V + E) time · O(V + E) space',
    idea: 'Each pair [a, b] says course a must be taken before course b, and a semester may hold any number of courses. Trying every timetable is hopeless. Instead count, for each course, how many prerequisites it still waits for (its indegree). Each semester, take <b>all</b> courses whose count is 0 and cross off their arrows; the courses this frees form the next semester. The number of rounds is the answer, and if some course never reaches 0 there is a cycle and the answer is -1.',
    insight: both(`<span class="k">Kahn's algorithm, one queue-load per semester</span>
size = queue.size()   <span class="k">→ the courses of this semester</span>
take c                <span class="k">→ indegree[next]-- for every arrow c → next</span>
indegree[next] == 0   <span class="k">→ next is free from the following semester</span>
taken &lt; n             <span class="k">→ a cycle blocks the rest: -1</span>`, `<span class="k">Kahn's algorithm, one queue-load per semester</span>
size = len(queue)     <span class="k">→ the courses of this semester</span>
take c                <span class="k">→ indegree[nxt] -= 1 for every arrow c → nxt</span>
indegree[nxt] == 0    <span class="k">→ nxt is free from the following semester</span>
taken &lt; n             <span class="k">→ a cycle blocks the rest: -1</span>`),
    code: { lang: 'Java', lines: [
      'int minimumSemesters(int n, int[][] relations) {',
      '    List<List<Integer>> adj = new ArrayList<>();',
      '    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());',
      '    int[] indegree = new int[n + 1];',
      '    for (int[] rel : relations) {',
      '        adj.get(rel[0]).add(rel[1]);  // arrow rel[0] -> rel[1]',
      '        indegree[rel[1]]++;',
      '    }',
      '    Queue<Integer> queue = new LinkedList<>();',
      '    for (int i = 1; i <= n; i++)',
      '        if (indegree[i] == 0) queue.offer(i);',
      '    int semesters = 0, taken = 0;',
      '    while (!queue.isEmpty()) {',
      '        semesters++;',
      '        int size = queue.size();  // courses free right now',
      '        for (int k = 0; k < size; k++) {',
      '            int course = queue.poll();',
      '            taken++;',
      '            for (int next : adj.get(course)) {',
      '                indegree[next]--;',
      '                if (indegree[next] == 0) queue.offer(next);',
      '            }',
      '        }',
      '    }',
      '    return taken == n ? semesters : -1;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'three semesters', values: { n: 6, relations: [[1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [1, 6]],
        nodes: [{ id: 1, x: 0, y: 12 }, { id: 2, x: 0, y: 88 }, { id: 3, x: 45, y: 40 }, { id: 4, x: 45, y: 95 }, { id: 5, x: 100, y: 70 }, { id: 6, x: 60, y: 5 }] } },
      { label: 'two courses unlock one', values: { n: 3, relations: [[1, 3], [2, 3]],
        nodes: [{ id: 1, x: 10, y: 15 }, { id: 2, x: 10, y: 90 }, { id: 3, x: 90, y: 52 }] } },
      { label: 'cycle: -1', values: { n: 4, relations: [[1, 2], [2, 3], [3, 4], [4, 2]],
        nodes: [{ id: 1, x: 0, y: 55 }, { id: 2, x: 40, y: 55 }, { id: 3, x: 90, y: 12 }, { id: 4, x: 90, y: 95 }] } },
      { label: 'no prerequisites', values: { n: 3, relations: [],
        nodes: [{ id: 1, x: 10, y: 55 }, { id: 2, x: 50, y: 55 }, { id: 3, x: 90, y: 55 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the course being taken, the arrow being crossed off' },
      { tone: 'read', label: 'comparing: the course whose indegree is checked against 0' },
      { tone: 'match', label: 'accepted: every course got a semester' },
      { tone: 'bad', label: 'rejected: courses that can never be taken, and the arrows that block them' },
      { tone: 'path', label: 'remembered: free courses waiting in the queue' },
      { tone: 'done', label: 'finished: course already taken' },
      { tone: 'dim', label: 'ruled out: arrow crossed off (its prerequisite is done); the unused cell 0' },
    ],
    answerHint: 'Known once the queue runs empty.',
    openAt: 4,
    build,
  });
})();
