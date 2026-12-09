/* Course Schedule IV: prerequisite closure with a Floyd–Warshall style reach table. Graphs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n, nodes, pre, queries }, L) {
    const T = L('true', 'True'), F = L('false', 'False'), AND = L('&&', 'and');
    const tf = x => (x ? T : F);
    const r = recorder(['Direct arrows', 'Join through each course', 'Answer the queries']);
    const edges = pre.map(([a, b]) => ({ a, b, directed: true }));     /* pair [a, b]: a before b, arrow a -> b */
    const reach = Array.from({ length: n }, () => new Array(n).fill(false));
    const ans = [];
    const ids = Array.from({ length: n }, (_, i) => i);
    const list = a => a.join(', ');

    /* One helper draws every step. o: { marks (graph), cells (table), k, i, j, q, hot } */
    const views = (o = {}) => [
      { type: 'graph', label: 'courses (arrow a → b: a is a direct prerequisite of b)', height: 230,
        nodes, edges, marks: o.marks || {}, edgeMarks: o.edgeMarks || {} },
      { type: 'grid', label: 'reach (row = from, column = to, ✓ = "row leads to column")',
        cells: reach.map(row => row.map(x => x ? '✓' : '·')), marks: o.cells || {},
        rowLabels: ids.map(String), colLabels: ids.map(String) },
      { type: 'array', label: 'queries ("u → v ?" asks: must u come before v?)', items: queries.map(([u, v]) => `${u} → ${v} ?`),
        marks: { ...Object.fromEntries(ans.map((x, k) => [k, x ? 'match' : 'bad'])), ...(o.q != null ? { [o.q]: 'cur' } : {}) },
        pointers: { q: o.q ?? null }, showIndex: false, emptyText: '(no queries)' },
      { type: 'array', label: 'ans', items: ans.map(tf), marks: Object.fromEntries(ans.map((x, k) => [k, x ? 'match' : 'bad'])),
        showIndex: false, emptyText: '(empty)' },
      { type: 'vars', items: { k: o.k ?? '–', i: o.i ?? '–', j: o.j ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [3], views: views(),
      html: `<p><b>Goal:</b> for each query <code>u → v ?</code>, say whether course u must come before course v, either directly (one arrow) or through a chain of arrows.</p>`
        + `<p>Walking the arrows again from scratch for every query repeats the same work. <b>The plan:</b> fill one table that knows, for every pair of courses, whether the first leads to the second. Then each query is a single look-up.</p>`,
    });
    r.step({
      lines: [3], views: views(),
      html: `<p><b>Reading the picture:</b> this is a <b>graph</b>: circles called nodes (one per course) joined by lines called edges. Each edge is <b>directed</b>, an arrow with one-way meaning: <code>a → b</code> says a is a prerequisite of b. The input never contains a <b>cycle</b>, a loop of arrows that returns to its start.</p>`
        + `<p>The table <code>reach</code> has one row and one column per course. A ✓ in row i, column j will mean "i leads to j"; a dot means "not known to". <code>queries</code> are the questions and <code>ans</code> collects one ${T} or ${F} per question. The chips <code>k</code>, <code>i</code>, <code>j</code> are the three loop counters.</p>`,
    });

    pre.forEach(([a, b]) => { reach[a][b] = true; });
    r.step({
      lines: [4], views: views({ cells: Object.fromEntries(pre.map(([a, b]) => [a + ',' + b, 'cur'])) }),
      html: pre.length
        ? `<p>Start with what is given. Each pair <code>[a, b]</code> is one arrow a → b, so tick row a, column b.</p><div class="calc">${pre.map(([a, b]) => `[${a}, ${b}]: reach[${a}][${b}] = ${T}`).join('<br>')}</div><p>The table now knows every one-arrow route. Longer chains are still missing.</p>`
        : `<p>There are no pairs, so there are no arrows and nothing is ticked. No course leads to any other.</p>`,
    });

    let saidWhy = false, shownOld = 0, shownNew = 0, shownNone = 0;
    for (let k = 0; k < n; k++) {
      const into = ids.filter(i => reach[i][k]), out = ids.filter(j => reach[k][j]);
      const cells = {};
      into.forEach(i => { cells[i + ',' + k] = 'read'; });
      out.forEach(j => { cells[k + ',' + j] = 'read'; });
      const none = !into.length || !out.length;
      const quiet = none && ++shownNone > 2;
      r.step({
        phase: 1, lines: [5, 6, 7, 8], views: views({ k, hot: ['k'], marks: { [k]: 'read' }, cells }),
        routine: quiet || undefined,
        recap: quiet ? `k = ${k}: no route passes through course ${k}` : undefined,
        html: `<p>Round <code>k = ${k}</code>: use course <b>${k}</b> as a stop in the middle. ${saidWhy ? '' : 'If i leads to k and k leads to j, then i leads to j. '}Column ${k} shows who leads to ${k}: <b>${into.length ? list(into) : 'nobody'}</b>. Row ${k} shows where ${k} leads: <b>${out.length ? list(out) : 'nowhere'}</b>.</p>`
          + (none
            ? `<p>${!into.length ? `Nothing leads to ${k}` : `${k} leads nowhere`}, so no route can pass through it. ${L('The test on line 8', 'The <code>if</code> test')} fails for every i and j, and the table does not change.</p>`
            : `<p>So ${into.length === 1 ? `course ${into[0]}` : `each of ${list(into)}`} can reach ${out.length === 1 ? `course ${out[0]}` : `each of ${list(out)}`} by passing through ${k}.</p>`)
          + (saidWhy ? '' : `<p>The rounds go through k = 0, 1, 2… in turn. After round k the table knows every chain whose middle stops are all numbered k or less, so after the last round it knows every chain.</p>`),
      });
      saidWhy = true;
      for (const i of into) for (const j of out) {
        const had = reach[i][j];
        reach[i][j] = true;
        const quietOld = had && ++shownOld > 2;
        if (!had) shownNew++;
        r.step({
          lines: [6, 7, 8, 9], routine: quietOld || undefined,
          recap: quietOld ? `${i} → ${k} → ${j}: reach[${i}][${j}] was already ${T}` : undefined,
          views: views({ k, i, j, hot: ['i', 'j'], marks: { [i]: 'cur', [j]: 'cur', [k]: 'read' },
            cells: { [i + ',' + k]: 'read', [k + ',' + j]: 'read', [i + ',' + j]: 'cur' } }),
          html: `<p><code>i = ${i}</code>, <code>j = ${j}</code>: ${i} leads to ${k}, and ${k} leads to ${j}.</p>`
            + `<div class="calc">reach[${i}][${k}] ${AND} reach[${k}][${j}] = ${T} ${AND} ${T} → reach[${i}][${j}] = <b>${T}</b></div>`
            + (had
              ? `<p><span class="rd">Row ${i}, column ${j} was already ticked</span>, so writing ${T} again changes nothing.</p>`
              : `<p><span class="eq">New.</span> Row ${i}, column ${j} gets its tick: course ${i} is an indirect prerequisite of course ${j}${shownNew === 1 ? ' (indirect means through other courses, not by one arrow)' : ''}.</p>`),
        });
      }
    }

    queries.forEach(([u, v], q) => {
      const yes = reach[u][v];
      r.step({
        phase: 2, lines: [10, 11], views: views({ q, marks: { [u]: 'read', [v]: 'read' }, cells: { [u + ',' + v]: 'read' } }),
        html: `<p>Query ${q}: must course <b>${u}</b> come before course <b>${v}</b>? ${q === 0 ? 'The table is finished, so just read ' : 'Read '}row ${u}, column ${v}.</p>`
          + `<div class="calc">reach[${u}][${v}] = <b>${tf(yes)}</b></div>`
          + (yes
            ? `<p><span class="eq">Yes.</span> ${pre.some(([a, b]) => a === u && b === v) ? `There is a direct arrow ${u} → ${v}.` : `A chain of arrows leads from ${u} to ${v}.`}</p>`
            : `<p><span class="no">No.</span> No chain of arrows leads from ${u} to ${v}${reach[v][u] ? `; the arrows run the other way, from ${v} to ${u}` : ''}.</p>`),
      });
      ans.push(yes);
    });

    r.step({
      phase: 2, lines: [12], done: true, views: views(),
      answer: queries.length ? { label: 'Answers', slots: ans.map(tf) } : { label: 'Answers', text: '[] (no queries)' },
      html: `<p><span class="eq">Return [${list(ans.map(tf))}].</span></p><p>This is correct because the table ticks a pair exactly when some chain of arrows joins it: every chain was built by joining two shorter routes at one of its middle courses, and every course had its turn as the middle.</p>`,
    });
    return r.finish();
  }

  const insight = (yes, and) => `<span class="k">start: reach[a][b] = ${yes} for every pair [a, b]</span>
reach[i][k] ${and} reach[k][j]   <span class="k">→ reach[i][j] = ${yes}</span>
<span class="k">k is the outer loop: after round k, every chain whose middle</span>
<span class="k">courses are all ≤ k is in the table (Floyd–Warshall)</span>`;

  AlgoLab.register({
    id: 'course-schedule-iv',
    category: 'Graphs',
    title: 'Course Schedule IV',
    subtitle: 'Fill a "who leads to whom" table once, then look answers up',
    goal: 'For each pair of courses asked about, say whether the first must be taken before the second, directly or through other courses.',
    complexity: 'O(n³ + q) time · O(n²) space',
    idea: 'Here each pair [a, b] says course a is a prerequisite of course b, and prerequisites chain: if a comes before b and b before c, then a comes before c. Searching the graph afresh for every query repeats work. Instead fill a table reach[i][j] once, by letting every course k take a turn as the stop in the middle of a route, and answer each query with one look-up.',
    insight: both(insight('true', '&amp;&amp;'), insight('True', 'and')),
    code: { lang: 'Java', lines: [
      'List<Boolean> checkIfPrerequisite(int n,',
      '        int[][] prerequisites, int[][] queries) {',
      '    boolean[][] reach = new boolean[n][n];',
      '    for (int[] p : prerequisites) reach[p[0]][p[1]] = true;',
      '    for (int k = 0; k < n; k++)',
      '        for (int i = 0; i < n; i++)',
      '            for (int j = 0; j < n; j++)',
      '                if (reach[i][k] && reach[k][j])',
      '                    reach[i][j] = true;',
      '    List<Boolean> ans = new ArrayList<>();',
      '    for (int[] q : queries) ans.add(reach[q[0]][q[1]]);',
      '    return ans;',
      '}',
    ] },
    presets: [
      { label: 'a chain with a side entry', values: { n: 5, pre: [[3, 1], [1, 0], [0, 2], [4, 2]], queries: [[3, 2], [2, 3], [1, 4], [4, 2]],
        nodes: [{ id: 3, x: 0, y: 15 }, { id: 1, x: 33, y: 15 }, { id: 0, x: 66, y: 15 }, { id: 2, x: 100, y: 55 }, { id: 4, x: 66, y: 95 }] } },
      { label: 'shortcut already known', values: { n: 3, pre: [[1, 2], [1, 0], [2, 0]], queries: [[1, 0], [1, 2], [0, 1]],
        nodes: [{ id: 1, x: 5, y: 50 }, { id: 2, x: 50, y: 10 }, { id: 0, x: 95, y: 50 }] } },
      { label: 'two routes to one course', values: { n: 6, pre: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 4]], queries: [[0, 4], [5, 3], [2, 1], [1, 4]],
        nodes: [{ id: 0, x: 0, y: 50 }, { id: 1, x: 30, y: 10 }, { id: 2, x: 30, y: 90 }, { id: 3, x: 62, y: 50 }, { id: 4, x: 100, y: 50 }, { id: 5, x: 100, y: 95 }] } },
      { label: 'no prerequisites', values: { n: 2, pre: [], queries: [[1, 0], [0, 1]],
        nodes: [{ id: 0, x: 25, y: 50 }, { id: 1, x: 75, y: 50 }] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the pair i, j and its table cell being written' },
      { tone: 'read', label: 'comparing: the middle course k and the two cells being read; a query being looked up' },
      { tone: 'match', label: both('accepted: query answered true', 'accepted: query answered True') },
      { tone: 'bad', label: both('rejected: query answered false', 'rejected: query answered False') },
    ],
    answerHint: both('One true or false per query, read from the finished table.', 'One True or False per query, read from the finished table.'),
    openAt: 5,
    build,
  });
})();
