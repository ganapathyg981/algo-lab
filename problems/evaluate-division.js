/* Evaluate Division: variables are nodes, a / b = k is an arrow a → b with weight k (and b → a with 1/k).
 * A query is a DFS walk that multiplies the weights. Equations, queries and layout come from presets. */
(function () {
  const { recorder, esc } = AlgoLab;

  const RAW = [
    'Map<String, Map<String, Double>> adj = new HashMap<>();',
    '',
    'double[] calcEquation(List<List<String>> equations,',
    '        double[] values, List<List<String>> queries) {',
    '    for (int i = 0; i < values.length; i++) {',
    ['        String a = equations.get(i).get(0);', '        String b = equations.get(i).get(1);'],
    ['        adj.computeIfAbsent(a, k -> new HashMap<>())', '           .put(b, values[i]);'],
    ['        adj.computeIfAbsent(b, k -> new HashMap<>())', '           .put(a, 1 / values[i]);'],
    '    }',
    '    double[] res = new double[queries.size()];',
    '    for (int i = 0; i < res.length; i++) {',
    ['        String src = queries.get(i).get(0);', '        String dst = queries.get(i).get(1);'],
    ['        if (!adj.containsKey(src) || !adj.containsKey(dst))', '            res[i] = -1;'],
    '        else res[i] = dfs(src, dst, new HashSet<>());',
    '    }',
    '    return res;',
    '}',
    '',
    'double dfs(String cur, String dst, Set<String> seen) {',
    '    if (cur.equals(dst)) return 1;',
    '    seen.add(cur);',
    '    for (String next : adj.get(cur).keySet()) {',
    '        if (seen.contains(next)) continue;',
    '        double rest = dfs(next, dst, seen);',
    ['        if (rest != -1)', '            return adj.get(cur).get(next) * rest;'],
    '    }',
    '    return -1;',
    '}',
  ];
  const CODE = RAW.flat();                 /* long lines are written as [first half, second half] */
  const LMAP = [];                         /* line number in RAW -> line numbers in CODE */
  RAW.reduce((at, x) => { const k = Array.isArray(x) ? x.length : 1; LMAP.push(Array.from({ length: k }, (_, j) => at + j)); return at + k; }, 1);
  const wrap = r0 => ({ step: o => r0.step({ ...o, lines: o.lines.flatMap(l => LMAP[l - 1]) }), finish: () => r0.finish() });
  const fmt = x => String(parseFloat(x.toFixed(4)));

  function build({ equations, values, queries, pos }, L) {
    const ids = Object.keys(pos);
    const nodes = ids.map(id => ({ id, x: pos[id][0], y: pos[id][1] }));
    const adj = {};                          /* node -> [[next, weight], ...] in insertion order */
    const edges = [];
    const res = queries.map(() => '?');
    const r = wrap(recorder(['Build the graph', 'Answer the queries']));
    let chain = [], seen = new Set(), dead = new Set(), foundN = new Set(), foundE = new Set();
    let vq = '–', vcur = '–', vdst = '–', vrest = '–';
    const w = (a, b) => (adj[a].find(e => e[0] === b) || [])[1];

    /* o: { nodeMarks, edgeMarks, cell: [from, to, tone], rm: {i: tone}, hot } */
    const views = (o = {}) => {
      const marks = {}, em = {};
      dead.forEach(id => { marks[id] = 'done'; });
      chain.forEach((id, k) => { marks[id] = k === chain.length - 1 ? 'cur' : 'path'; if (k) em[chain[k - 1] + '-' + id] = 'path'; });
      foundN.forEach(id => { marks[id] = 'match'; });
      foundE.forEach(k => { em[k] = 'match'; });
      Object.assign(marks, o.nodeMarks || {});
      Object.assign(em, o.edgeMarks || {});
      const gm = {};
      if (o.cell) gm[ids.indexOf(o.cell[0]) + ',' + ids.indexOf(o.cell[1])] = o.cell[2];
      const cm = {};
      chain.forEach((id, k) => { cm[k] = marks[id]; });
      return [
        { type: 'graph', label: 'graph (arrow x → y carries x / y; the opposite arrow carries y / x; exact numbers are in the table)', height: 190,
          nodes, edges, marks, edgeMarks: em },
        { type: 'grid', label: 'adj (row / column, blank = not given)', colLabels: ids, rowLabels: ids,
          cells: ids.map(a => ids.map(b => adj[a] && w(a, b) != null ? fmt(w(a, b)) : '')), marks: gm },
        { type: 'array', label: 'chain of dfs calls (left = started first)', items: chain.map(id => `dfs(${id})`), marks: cm, showIndex: false, emptyText: '(no call running)' },
        { type: 'array', label: 'res (one answer per query)', items: res.slice(), marks: o.rm || {}, emptyText: '(no queries)' },
        { type: 'vars', items: { query: vq, cur: vcur, dst: vdst, rest: vrest }, hot: o.hot || [] },
      ];
    };

    const eqText = equations.map((e, i) => `${esc(e[0])} / ${esc(e[1])} = ${fmt(values[i])}`).join(', ');
    r.step({
      phase: 0, lines: [1, 3], views: views(),
      html: `<p><b>Goal:</b> you are told ${equations.length === 1 ? 'one division' : 'a few divisions'} between unknown numbers: ${eqText}. Use ${equations.length === 1 ? 'it' : 'them'} to answer ${queries.length} other ${queries.length === 1 ? 'division' : 'divisions'} (${queries.map(q => `${esc(q[0])} / ${esc(q[1])}`).join(', ')}), giving -1 when the answer cannot be worked out.</p>`
        + `<p><b>The plan:</b> hunting through the equations by hand for each question gets slow and messy. The trick is that divisions chain: x / z = (x / y) × (y / z). So draw each letter as a dot and each known division as an arrow with its value, and answer a question by walking from one letter to the other, multiplying the numbers on the way.</p>`,
    });
    r.step({
      lines: [1, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the drawing is a graph: the circles are <b>nodes</b> (one per letter) and the arrows between them, added in a moment, are <b>edges</b>, each with a number called its weight. The <code>adj</code> table stores the same edges the way the code does: row x, column y holds x / y. The chain row lists the <code>dfs</code> calls that are running, and <code>res</code> collects the answers. The chips show the current <code>query</code>, the node <code>cur</code> the walk is on, the target <code>dst</code>, and <code>rest</code>, the value a finished call handed back.</p>`,
    });

    equations.forEach(([a, b], i) => {
      const v = values[i];
      (adj[a] = adj[a] || []).push([b, v]);
      (adj[b] = adj[b] || []).push([a, 1 / v]);
      edges.push({ a, b, w: fmt(v), directed: true }, { a: b, b: a, w: fmt(1 / v), directed: true });
      r.step({
        lines: [5, 6, 7, 8], views: views({ nodeMarks: { [a]: 'cur', [b]: 'cur' }, edgeMarks: { [a + '-' + b]: 'cur', [b + '-' + a]: 'cur' }, cell: [a, b, 'cur'] }),
        html: `<p>Equation ${i}: ${esc(a)} / ${esc(b)} = ${fmt(v)}. Store it as an edge ${esc(a)} → ${esc(b)} with weight ${fmt(v)}.</p><p>Flipping a division flips its value, so also store the way back, ${esc(b)} → ${esc(a)}:</p><div class="calc">${esc(b)} / ${esc(a)} = 1 / ${fmt(v)} = <b>${fmt(1 / v)}</b></div>${i === 0 ? L(`<p><code>adj</code> is a hash map (a lookup table) from a letter to its own small map of neighbours and weights. <code>computeIfAbsent</code> creates that small map the first time a letter appears.</p>`, `<p><code>adj</code> is a dictionary (a <code>dict</code>, Python's hash map: a lookup table) from a letter to its own small dictionary of neighbours and weights. <code>setdefault</code> creates that small dictionary the first time a letter appears.</p>`) : ''}`,
      });
    });

    const seenKinds = {};
    const rep = kind => (seenKinds[kind] = (seenKinds[kind] || 0) + 1) > 2;
    let saidDfs = false, saidSeen = false, saidBack = false;

    /* One recursive call. `intro` is text for the step that opens the call. Returns the value. */
    function dfs(cur, dst, intro, qi) {
      chain.push(cur);
      vcur = cur; vrest = '–';
      const from = chain.length > 1 ? chain[chain.length - 2] : null;
      const top = chain.length === 1;
      const cell = from ? [from, cur, 'cur'] : null;
      const emIn = from ? { [from + '-' + cur]: 'cur' } : {};
      if (cur === dst) {
        r.step({
          lines: [19, 20], views: views({ nodeMarks: { [cur]: 'match' }, edgeMarks: emIn, cell, hot: ['cur'] }),
          html: `${intro}<p><span class="eq"><code>cur</code> is ${esc(cur)}, the target.</span> ${top ? `Any number divided by itself is 1, so the call returns <b>1</b> at once.` : `The walk has arrived. This call returns <b>1</b>, meaning "nothing more to multiply": ${esc(dst)} / ${esc(dst)} = 1.`}</p>`,
        });
        chain.pop();
        foundN.add(cur);
        return 1;
      }
      seen.add(cur);
      const todo = adj[cur].map(e => e[0]);
      r.step({
        routine: !top && rep('enter'), recap: `walked ${from} → ${cur}, not the target, marked seen`,
        lines: [19, 20, 21, 22], views: views({ edgeMarks: emIn, cell, hot: ['cur'] }),
        html: `${intro}<p>${esc(cur)} is not the target ${esc(dst)}, so add ${esc(cur)} to <code>seen</code>${saidSeen ? '' : ', the set of nodes this walk has already stood on, so that it never goes round in a circle'}. Its ${todo.length === 1 ? 'only neighbour is' : 'neighbours are'} ${todo.map(esc).join(', ')}.</p>`,
      });
      saidSeen = true;
      for (const [next, wt] of adj[cur]) {
        if (seen.has(next)) {
          vcur = cur;
          r.step({
            routine: rep('skip'), recap: `at ${cur}: neighbour ${next} already seen, skipped`,
            lines: [22, 23], views: views({ nodeMarks: { [next]: 'read' }, cell: [cur, next, 'read'], hot: ['cur'] }),
            html: `<p>At ${esc(cur)}, the next neighbour is ${esc(next)}. <span class="rd">${esc(next)} is already in <code>seen</code></span>${chain.includes(next) ? `: the walk came through it` : `: it was tried and led nowhere`}. Going there again could not help, so skip it.</p>`,
          });
          continue;
        }
        const how = saidDfs
          ? `<p>From ${esc(cur)}, follow the edge to ${esc(next)} (${esc(cur)} / ${esc(next)} = ${fmt(wt)}): call <code>dfs(${esc(next)})</code>.</p>`
          : `<p>From ${esc(cur)}, follow the edge to ${esc(next)} (${esc(cur)} / ${esc(next)} = ${fmt(wt)}) by calling <code>dfs(${esc(next)})</code>. The ${L('method', 'function')} calls itself: that is <b>recursion</b>, and when the inner call finishes, the code comes back to this spot with its answer in <code>rest</code>.</p><p>Walking forward like this as far as possible, and stepping back only at a dead end, is called <b>DFS</b> (depth-first search).</p>`;
        saidDfs = true;
        const rest = dfs(next, dst, how, qi);
        vcur = cur; vrest = rest === -1 ? '-1' : fmt(rest);
        if (rest !== -1) {
          const val = wt * rest;
          const isTop = chain.length === 1;
          if (isTop) res[qi] = fmt(val);
          foundN.add(cur); foundN.add(next); foundE.add(cur + '-' + next);
          r.step({
            routine: !isTop && rep('unwind'), recap: `back at ${cur}: ${cur} / ${dst} = ${fmt(wt)} × ${fmt(rest)} = ${fmt(val)}`,
            lines: isTop ? [25, 14] : [25],
            views: views({ nodeMarks: { [cur]: 'match', [next]: 'match' }, edgeMarks: { [cur + '-' + next]: 'match' }, cell: [cur, next, 'match'], rm: isTop ? { [qi]: 'match' } : { [qi]: 'cur' }, hot: ['rest'] }),
            html: `<p>Back in <code>dfs(${esc(cur)})</code>. The call for ${esc(next)} returned <code>rest = ${fmt(rest)}</code>, which is ${esc(next)} / ${esc(dst)}. Multiply by the edge just walked:</p><div class="calc">${esc(cur)} / ${esc(dst)} = (${esc(cur)} / ${esc(next)}) × (${esc(next)} / ${esc(dst)}) = ${fmt(wt)} × ${fmt(rest)} = <b>${fmt(val)}</b></div>`
              + (isTop ? `<p><span class="eq">This was the first call, so ${fmt(val)} is the answer to query ${qi}:</span> <code>res[${qi}] = ${fmt(val)}</code>.</p>` : `<p>Return ${fmt(val)} to the call before it.</p>`),
          });
          chain.pop();
          return val;
        }
      }
      /* every neighbour failed */
      const isTop = chain.length === 1;
      if (isTop) res[qi] = '-1';
      vcur = cur; vrest = isTop ? vrest : '–';
      dead.add(cur);
      const back = isTop ? '' : chain[chain.length - 2];
      r.step({
        lines: isTop ? [27, 14] : [27],
        views: views({ nodeMarks: isTop ? { [cur]: 'done', [dst]: 'bad' } : { [cur]: 'cur' }, rm: isTop ? { [qi]: 'bad' } : { [qi]: 'cur' }, hot: ['cur'] }),
        html: isTop
          ? `<p>Back in the first call, <code>dfs(${esc(cur)})</code>, with no neighbour left to try. <span class="no">Every node that can be reached from ${esc(cur)} has been visited and ${esc(dst)} is not one of them.</span></p><p>No chain of equations links the two, so return -1: <code>res[${qi}] = -1</code>.</p>`
          : `<p><span class="no">${esc(cur)} has no neighbour left to try, so this route is a dead end.</span> <code>dfs(${esc(cur)})</code> returns -1${saidBack ? '' : ', the signal for "not found this way"'}, and control goes back to <code>dfs(${esc(back)})</code>, which carries on with its next neighbour.</p>`,
      });
      if (!isTop) saidBack = true;
      chain.pop();
      return -1;
    }

    queries.forEach(([src, dst], qi) => {
      chain = []; seen = new Set(); dead = new Set(); foundN = new Set(); foundE = new Set();
      vq = `${src} / ${dst}`; vcur = '–'; vdst = dst; vrest = '–';
      res[qi] = '?';
      if (!adj[src] || !adj[dst]) {
        const miss = [src, dst].filter((x, k, arr) => !adj[x] && arr.indexOf(x) === k);
        res[qi] = '-1';
        r.step({
          phase: 1, lines: [11, 12, 13], views: views({ rm: { [qi]: 'bad' }, hot: ['query'] }),
          html: `<p>Query ${qi}: <b>${esc(src)} / ${esc(dst)}</b>.</p><p><span class="no">${miss.map(esc).join(' and ')} ${miss.length === 1 ? 'does' : 'do'} not appear in any equation.</span> Nothing is known about ${miss.length === 1 ? 'it' : 'them'}, so the answer is -1${src === dst ? `, even though the two letters are the same: ${esc(src)} might be 0, and 0 / 0 has no value` : ''}.</p><div class="calc">res[${qi}] = <b>-1</b></div>`,
        });
        return;
      }
      const intro = `<p>Query ${qi}: <b>${esc(src)} / ${esc(dst)}</b>. Both letters are in the graph, so search for a route from ${esc(src)} to ${esc(dst)}, starting with <code>dfs(${esc(src)})</code> and an empty <code>seen</code> set.</p>`;
      r.step({ phase: 1, lines: [11, 12, 14], views: views({ rm: { [qi]: 'cur' }, nodeMarks: { [src]: 'cur', [dst]: 'read' }, hot: ['query', 'dst'] }), html: intro + (qi > 0 ? `<p>The colours from the last query are cleared.</p>` : '') });
      const val = dfs(src, dst, '', qi);
      if (src === dst) {
        res[qi] = fmt(val);
        vrest = fmt(val);
        chain = [];
        r.step({
          lines: [14], views: views({ nodeMarks: { [src]: 'match' }, rm: { [qi]: 'match' }, hot: ['rest'] }),
          html: `<p>The first call returned 1, so <code>res[${qi}] = 1</code>.</p>`,
        });
      }
    });

    chain = []; seen = new Set(); dead = new Set(); foundN = new Set(); foundE = new Set();
    vq = '–'; vcur = '–'; vdst = '–'; vrest = '–';
    const rm = {};
    res.forEach((x, i) => { rm[i] = x === '-1' ? 'bad' : 'match'; });
    r.step({
      phase: 1, lines: [16], done: true, views: views({ rm }),
      answer: { label: 'Answers', text: `[${res.join(', ')}]` },
      html: `<p>Every query is answered.</p><div class="calc">${queries.map((q, i) => `${esc(q[0])} / ${esc(q[1])} = ${res[i]}`).join(',  ')}</div><p><span class="eq">Each value is right because multiplying the divisions along a route cancels every letter in between,</span> leaving only the first letter over the last${res.includes('-1') ? ', and -1 was given only where no route exists' : ''}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'evaluate-division',
    category: 'Graphs',
    title: 'Evaluate Division',
    subtitle: 'Walk the graph and multiply the edge weights',
    goal: 'Given a few known divisions like a / b = 2, work out other divisions like a / c, or say it cannot be done.',
    complexity: 'O(Q · (V + E)) time · O(V + E) space  (Q queries, V letters, E equations)',
    idea: 'Each equation <code>a / b = k</code> is an edge a → b with weight k and an edge b → a with weight 1/k. A query x / y is then a route from x to y, and its value is the product of the weights on the route, because the letters in between cancel. A depth-first search finds a route; no route, or an unknown letter, means -1.',
    insight: `<span class="k">a / c = (a / b) × (b / c)</span>
dfs(cur): cur == dst → 1
          else for each unseen neighbour: weight × dfs(neighbour)
<span class="k">every route gives the same product, so the first one found is enough</span>`,
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'chain a, b, c', values: {
        equations: [['a', 'b'], ['b', 'c']], values: [2, 4],
        queries: [['a', 'c'], ['c', 'a'], ['a', 'e'], ['a', 'a']],
        pos: { a: [5, 50], b: [50, 50], c: [95, 50] } } },
      { label: 'dead end first', values: {
        equations: [['a', 'b'], ['a', 'c'], ['c', 'd']], values: [2, 5, 4],
        queries: [['a', 'd'], ['d', 'b']],
        pos: { a: [30, 50], b: [0, 50], c: [65, 50], d: [100, 50] } } },
      { label: 'two separate groups', values: {
        equations: [['a', 'b'], ['c', 'd']], values: [2, 4],
        queries: [['a', 'd'], ['b', 'a'], ['x', 'x']],
        pos: { a: [5, 15], b: [95, 15], c: [5, 90], d: [95, 90] } } },
      { label: 'one equation', values: {
        equations: [['a', 'b']], values: [0.5],
        queries: [['a', 'a'], ['b', 'a']],
        pos: { a: [15, 50], b: [85, 50] } } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node the walk stands on, the edge being followed, the query being answered' },
      { tone: 'read', label: 'comparing: the target of the query, or a neighbour checked against seen' },
      { tone: 'match', label: 'accepted: the route found and the answers it gives' },
      { tone: 'bad', label: 'rejected: a division that cannot be worked out' },
      { tone: 'path', label: 'remembered: earlier nodes of the current walk (calls still waiting)' },
      { tone: 'done', label: 'finished: node fully tried, a dead end' },
    ],
    answerHint: 'One number per query, -1 where no route exists.',
    openAt: 10,
    build,
  });
})();
