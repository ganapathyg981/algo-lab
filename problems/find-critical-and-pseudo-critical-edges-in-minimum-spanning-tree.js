/* Critical and pseudo-critical edges of a minimum spanning tree: Kruskal + union-find, rerun once without each edge
 * and once with it forced in. Graphs come from presets (at most 5 nodes, 7 edges). */
(function () {
  const { recorder } = AlgoLab;
  const INF = Infinity;

  function build({ nodes, edges }, L) {
    const n = nodes.length, m = edges.length;
    if (n > 5 || m > 7) throw new Error('Use at most 5 nodes and 7 edges.');
    /* The code sorts a copy that remembers each edge's original number. Array.sort is stable, like Java's. */
    const es = edges.map((e, id) => ({ a: e[0], b: e[1], w: e[2], id })).sort((x, y) => x.w - y.w);
    const sortedAlready = es.every((e, i) => e.id === i);
    const gEdges = es.map(e => ({ a: String(e.a), b: String(e.b), w: e.w }));
    const key = i => es[i].a + '-' + es[i].b;
    const ends = i => `${es[i].a}–${es[i].b}`;
    const en = i => `edge ${es[i].id} (${ends(i)}, weight ${es[i].w})`;
    const show = x => (x === INF ? '∞' : x);

    const r = recorder(['Build one cheapest tree', 'Test every edge']);
    let parent = nodes.map((_, i) => i), weight = null, used = null, best = null;
    let skip = -1, force = -1;
    let status = {};                                   /* sorted position -> tone, for this run */
    const without = Array(m).fill(''), forced = Array(m).fill(''), verdict = Array(m).fill('');

    /* One helper draws every step. o: { cur, roots: [..], hot: [..], cell: 'r,c', final: bool } */
    const views = (o = {}) => {
      const st = { ...status };
      if (o.cur != null) st[o.cur] = o.curTone || 'cur';
      if (o.final) es.forEach((_, i) => { st[i] = verdict[i] === 'neither' ? 'dim' : 'match'; });
      const em = {}, tm = {};
      Object.entries(st).forEach(([i, t]) => { em[key(i)] = t; tm['0,' + i] = t; tm['1,' + i] = t; tm['2,' + i] = t; });
      verdict.forEach((v, i) => { if (v && v !== 'neither') tm['5,' + i] = 'match'; });
      if (o.cell) tm[o.cell] = 'cur';
      const pm = {};
      (o.roots || []).forEach(x => { pm[x] = 'read'; });
      const nm = {};
      (o.roots || []).forEach(x => { nm[x] = 'read'; });
      return [
        { type: 'graph', label: 'graph (the number on an edge is its weight)', height: 220,
          nodes: nodes.map(nd => ({ id: String(nd.id), x: nd.x, y: nd.y })), edges: gEdges, marks: nm, edgeMarks: em },
        { type: 'grid', label: 'edges, lightest first, one column each · without / forced = weight of the cheapest tree without the edge / with it forced in',
          colLabels: es.map((_, i) => 'i=' + i),
          rowLabels: ['edge', 'joins', 'weight', 'without', 'forced', 'verdict'],
          cells: [es.map(e => e.id), es.map((_, i) => ends(i)), es.map(e => e.w), without, forced, verdict], marks: tm },
        { type: 'array', label: 'parent (union-find): the node each node points to; a node that points to itself is a root', items: parent,
          marks: pm, showIndex: true },
        { type: 'vars', items: { best: best ?? '–', skip: skip < 0 ? 'none' : skip, force: force < 0 ? 'none' : force, weight: weight ?? '–', used: used ?? '–' },
          hot: o.hot || [] },
      ];
    };

    const root = x => { while (parent[x] !== x) x = parent[x]; return x; };
    const walk = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p.join(' → '); };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> pick edges of this graph that connect all ${n} nodes with no loop. Such a set is a <b>spanning tree</b>, and it always has ${n} - 1 = ${n - 1} edges. The one with the smallest total weight is a <b>minimum spanning tree (MST)</b>, and there can be several equally cheap ones. For each of the ${m} edges, decide: is it in <i>every</i> MST (<b>critical</b>), in <i>some</i> MST but not all (<b>pseudo-critical</b>), or in none?</p>`
        + `<p><b>The plan:</b> listing every spanning tree is far too slow. Instead build one MST to learn the best weight. Then run two small experiments per edge: build the cheapest tree <i>without</i> it, and build the cheapest tree that is <i>forced</i> to contain it, and compare each result with the best weight.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the circles are nodes and each line is an edge with its weight. The table has one column per edge: its number in the input, the two nodes it joins, its weight, and three rows that the experiments will fill in: the weight of the cheapest tree <b>without</b> the edge, the weight with the edge <b>forced</b> in, and the <b>verdict</b>.</p>`
        + `<p>The row <code>parent</code> is the memory of a <b>union-find</b>, a structure that keeps track of which nodes are already connected into one group; it is explained when first used. The chips show <code>best</code> (the MST weight), which edge the current run must <code>skip</code> or <code>force</code>, and the running <code>weight</code> and number of edges <code>used</code>.</p>`,
    });
    r.step({
      lines: [3, 4, 5, 6], views: views(),
      html: `<p>The code copies the edges into <code>es</code>, adding each edge's original number as a fourth value, and sorts the copy by weight, lightest first. The original number is kept because the answer must name edges by it.</p>`
        + `<p>${sortedAlready ? `This input is already listed lightest first, so position <code>i</code> in the table and the edge number are the same.` : `After sorting, position <code>i</code> in the table and the edge number differ: the top row gives the original number.`} ${L('In the code, <code>(x, y) -&gt; x[2] - y[2]</code> tells <code>sort</code> to compare two edges by their weight.', 'In the code, <code>key=lambda e: e[2]</code> tells <code>sort</code> to order the edges by their weight.')}</p>`,
    });

    const baseDecision = {};
    let saidAccept = false, saidReject = false, saidForcedSelf = false;

    /* Run Kruskal once. mode: 'base' (everything shown), 'full' (start, result and surprises shown), 'brief' (result shown). */
    function runMst(sk, fo, mode, test) {
      skip = sk; force = fo;
      parent = nodes.map((_, i) => i); weight = 0; used = 0; status = {};
      if (sk >= 0) status[sk] = 'dim';
      const took = [];
      const what = sk >= 0 ? `without ${en(sk)}` : fo >= 0 ? `with ${en(fo)} forced in` : 'the first tree';
      const tag = sk >= 0 ? `edge ${es[sk].id} banned` : fo >= 0 ? `edge ${es[fo].id} forced` : 'first tree';
      const ph = mode === 'base' ? 0 : 1;
      const short = i => `edge ${es[i].id} (${ends(i)})`;

      if (mode === 'base') {
        r.step({
          lines: [7, 16, 17, 18, 19], views: views({ hot: ['weight', 'used'] }),
          html: `<p>Build one MST with <b>Kruskal's algorithm</b>: go through the edges from lightest to heaviest and keep an edge whenever it joins two pieces that are not connected yet. If its two ends are already connected, the edge would close a loop, so it is left out.</p>`
            + `<p>To know quickly whether two nodes are connected, use <b>union-find</b>. Every node points to a <code>parent</code>. At the start each node points to itself, which means each node is alone in its own group: <code>parent = [${parent.join(', ')}]</code>.</p>`,
        });
      } else if (sk >= 0 && mode === 'full') {
        r.step({
          phase: 1, lines: [9, 10, 17, 18, 19], views: views({ hot: ['skip', 'weight', 'used'], cell: '3,' + sk }),
          html: `<p><b>Experiment 1</b> for ${en(sk)}: is it <b>critical</b>? Run Kruskal again from scratch, but with this edge banned (faded in the picture). <code>parent</code> is reset, so every node is alone again.</p>`
            + `<p>If the cheapest tree without it is heavier than <code>best = ${best}</code>, or no tree can be built at all, then every MST needs this edge.</p>`,
        });
      }
      if (fo >= 0) {
        const e = es[fo], ra = root(e.a), rb = root(e.b);
        parent[ra] = rb; weight += e.w; used++; status[fo] = 'path'; took.push(fo);
        r.step({
          phase: 1, routine: mode !== 'full', recap: `new run: ${short(fo)} forced in first, weight ${e.w}`,
          lines: [11, 20, 21, 22], views: views({ hot: ['force', 'weight', 'used'], cell: '4,' + fo }),
          html: `<p><b>Experiment 2</b> for ${en(fo)}: is it in <i>at least one</i> MST? Start a fresh run and put this edge into the tree <b>first</b> (purple), before Kruskal looks at any other edge.</p>`
            + `<div class="calc">parent[${ra}] = ${rb}, weight = ${e.w}, used = 1</div>`
            + `<p>Then Kruskal finishes the tree as cheaply as it can. If the total still equals <code>best = ${best}</code>, an MST containing this edge exists.</p>`,
        });
      }

      for (let i = 0; i < m; i++) {
        if (i === sk) continue;
        const e = es[i], ra = root(e.a), rb = root(e.b);
        const wa = walk(e.a), wb = walk(e.b);
        const calc = `<div class="calc">${L('root of', 'walk from')} ${e.a}: ${wa}${wa.includes('→') ? '' : ' (points to itself)'} &nbsp;·&nbsp; ${L('root of', 'walk from')} ${e.b}: ${wb}${wb.includes('→') ? '' : ' (points to itself)'}</div>`;
        if (i === fo) {
          r.step({
            phase: 1, routine: mode !== 'full' || saidForcedSelf, recap: `${tag}: reached the forced edge itself, already in the tree`,
            lines: [24, 26, 34, 35, 36], views: views({ roots: [ra], hot: [] }),
            html: `<p>The loop reaches ${en(i)}, the edge that was forced in at the start. Its two ends already share the root <b>${ra}</b>, so <code>union</code> returns <code>${L('false', 'False')}</code> and the edge is not counted a second time.</p>${calc}`,
          });
          if (mode === 'full') saidForcedSelf = true;
          continue;
        }
        const accept = ra !== rb;
        if (mode === 'base') baseDecision[i] = accept;
        const differs = mode !== 'base' && baseDecision[i] !== accept;
        const note = differs ? ` <b>This is different from the first tree</b>, which ${baseDecision[i] ? 'took' : 'left out'} this edge.` : '';
        if (accept) {
          parent[ra] = rb; weight += e.w; used++; status[i] = 'match'; took.push(i);
          r.step({
            routine: mode === 'brief' || (mode === 'full' && !differs), recap: `${tag}: took ${short(i)}, weight so far ${weight}`,
            phase: ph,
            lines: [24, 26, 27, 34, 35, 37, 38], views: views({ roots: [ra, rb], hot: ['weight', 'used'] }),
            html: (saidAccept
              ? `<p>${en(i).replace(/^e/, 'E')}, ${what}: nodes ${e.a} and ${e.b} have different roots, ${ra} and ${rb}, so they are in different groups. <span class="eq">Take the edge</span> and merge the groups.${note}</p>`
              : `<p>Lightest edge first: ${en(i)}. Are nodes ${e.a} and ${e.b} already connected? From each one, follow <code>parent</code> until reaching a node that points to itself. That node is the <b>root</b>, the name tag of the whole group.</p>`)
              + calc
              + (saidAccept ? '' : `<p>The roots ${ra} and ${rb} are different, so the two nodes are in different groups and this edge cannot close a loop. <span class="eq">Take it</span> (green). To merge the two groups (a <b>union</b>), make one root point to the other.</p>`)
              + `<div class="calc">parent[${ra}] = ${rb} &nbsp;·&nbsp; weight = ${weight - e.w} + ${e.w} = <b>${weight}</b> &nbsp;·&nbsp; used = ${used}</div>`,
          });
          saidAccept = true;
        } else {
          status[i] = 'bad';
          r.step({
            routine: mode === 'brief' || (mode === 'full' && !differs), recap: `${tag}: left out ${short(i)}, it would close a loop`,
            phase: ph,
            lines: [24, 26, 34, 35, 36], views: views({ roots: [ra], hot: [] }),
            html: `<p>${en(i).replace(/^e/, 'E')}${saidReject ? `, ${what}` : ''}: nodes ${e.a} and ${e.b} both lead to the same root, <b>${ra}</b>.</p>${calc}`
              + `<p><span class="no">They are already connected</span>${saidReject ? ', so this edge would close a loop. Leave it out.' : ` through the green edges, so adding this edge would close a loop, and a tree has no loops. Leave it out (red). <code>union</code> returns <code>${L('false', 'False')}</code> and nothing changes.`}${note}</p>`,
          });
          saidReject = true;
        }
      }
      const total = used === n - 1 ? weight : INF;
      return { total, took };
    }

    const sum = took => took.length ? took.map(i => es[i].w).join(' + ') : '0';
    const list = took => took.map(i => es[i].id).join(', ');

    /* ---- phase 1: the first tree ---- */
    const base = runMst(-1, -1, 'base');
    best = base.total;
    if (best === INF) throw new Error('The graph must be connected.');
    r.step({
      lines: [30, 7], views: views({ hot: ['best', 'used'] }),
      html: `<p>Every edge has been looked at. The tree used ${used} edges, and ${n} nodes need exactly ${n} - 1 = ${n - 1}, so all nodes are connected.</p><div class="calc">best = ${sum(base.took)} = <b>${best}</b></div>`
        + `<p><span class="eq">The green edges are one MST, with weight ${best}.</span> Taking the lightest safe edge every time can never be beaten, so no spanning tree weighs less. But another tree might also weigh ${best}; the experiments will tell. ${L('In the code, <code>cond ? a : b</code> means "a if cond is true, otherwise b".', 'In the code, <code>weight if used == n - 1 else INF</code> means "<code>weight</code> if <code>used == n - 1</code> is true, otherwise <code>INF</code>".')}</p>`,
    });

    /* ---- phase 2: two experiments per edge ---- */
    let fullSkip = true, fullForce = true;
    for (let i = 0; i < m; i++) {
      const s = runMst(i, -1, fullSkip ? 'full' : 'brief');
      fullSkip = false;
      without[i] = show(s.total);
      const critical = s.total > best;
      if (critical) verdict[i] = 'critical';
      r.step({
        phase: 1, lines: [9, 10, 30], views: views({ hot: ['skip', 'weight', 'used'], cell: '3,' + i }),
        html: `<p>Cheapest tree <b>without</b> ${en(i)}: Kruskal took edge${s.took.length === 1 ? '' : 's'} ${list(s.took) || 'none'}.</p>`
          + (s.total === INF
            ? `<div class="calc">used = ${used}, but ${n} nodes need ${n - 1} edges → no spanning tree</div><p><span class="no">Without this edge the graph falls into two pieces.</span> The code returns ${L('<code>Integer.MAX_VALUE</code>, the largest <code>int</code>,', '<code>INF</code>, which is <code>float("inf")</code>, Python\'s infinity,')} to say "impossible"; the table shows it as ∞. That is more than best = ${best}, so <span class="eq">edge ${es[i].id} is critical</span>: every MST must contain it.</p>`
            : `<div class="calc">${sum(s.took)} = <b>${s.total}</b>, ${critical ? 'more than' : 'the same as'} best = ${best}</div>`
              + (critical
                ? `<p><span class="eq">Edge ${es[i].id} is critical.</span> Without it the cheapest tree gets heavier, so every MST must contain it. The code adds it to <code>critical</code> and does not need the second experiment.</p>`
                : `<p><span class="rd">Not critical:</span> a tree of weight ${best} exists without edge ${es[i].id}. So it is not in every MST. Is it in any? That is the second experiment.</p>`)),
      });
      if (critical) continue;

      const f = runMst(-1, i, fullForce ? 'full' : 'brief');
      fullForce = false;
      forced[i] = show(f.total);
      const pseudo = f.total === best;
      verdict[i] = pseudo ? 'pseudo-critical' : 'neither';
      r.step({
        phase: 1, lines: [11, 30], views: views({ hot: ['force', 'weight', 'used'], cell: '4,' + i }),
        html: `<p>Cheapest tree <b>forced</b> to contain ${en(i)}: after it, Kruskal took edge${f.took.length === 2 ? '' : 's'} ${list(f.took.slice(1)) || 'none'}.</p>`
          + `<div class="calc">${sum(f.took)} = <b>${show(f.total)}</b>, ${pseudo ? 'the same as' : 'more than'} best = ${best}</div>`
          + (pseudo
            ? `<p><span class="eq">Edge ${es[i].id} is pseudo-critical.</span> The purple and green edges form a tree of weight ${best} that contains it, so it is in at least one MST, and the first experiment showed it is not in all of them.</p>`
            : `<p><span class="no">Edge ${es[i].id} is neither.</span> Even the cheapest tree that contains it weighs ${show(f.total)}, more than ${best}, so no MST uses this edge.</p>`),
      });
    }

    skip = -1; force = -1; weight = null; used = null; status = {};
    const crit = es.filter((_, i) => verdict[i] === 'critical').map(e => e.id);
    const pseu = es.filter((_, i) => verdict[i] === 'pseudo-critical').map(e => e.id);
    r.step({
      phase: 1, lines: [13], views: views({ final: true }), done: true,
      answer: { label: 'Edges', text: `critical [${crit.join(', ')}], pseudo-critical [${pseu.join(', ')}]` },
      html: `<p>Every edge has been tested. Green edges are in at least one MST; faded edges are in none.</p><div class="calc">critical = [${crit.join(', ')}] &nbsp;·&nbsp; pseudo-critical = [${pseu.join(', ')}]</div>`
        + `<p><span class="eq">This is correct</span> because an edge is in every MST exactly when banning it makes the cheapest tree heavier (or impossible), and it is in some MST exactly when forcing it in still reaches the best weight ${best}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree',
    category: 'Advanced Graphs',
    title: 'Find Critical and Pseudo Critical Edges in Minimum Spanning Tree',
    subtitle: 'Rebuild the cheapest tree without each edge, then with it forced in',
    goal: 'For every edge of a weighted graph, decide whether it is in every cheapest spanning tree, in some of them, or in none.',
    complexity: 'O(E² · V) time as written · O(V + E) space',
    idea: 'A <b>spanning tree</b> connects all nodes with no loop; a <b>minimum spanning tree (MST)</b> is one with the smallest total weight, and several can tie. Listing every spanning tree is exponential. <b>Kruskal\'s algorithm</b> builds one MST quickly: take edges lightest first, skipping any that would close a loop (a <b>union-find</b> answers "already connected?"). Run it once for the best weight, then twice per edge: banning the edge shows whether every MST needs it, forcing it in shows whether any MST can use it.',
    insight: `best = weight of one MST
without e the tree is heavier, or impossible  <span class="k">→ critical</span>
else, with e forced in it still weighs best   <span class="k">→ pseudo-critical</span>
<span class="k">otherwise                                     → e is in no MST</span>`,
    code: {
      lang: 'Java',
      lines: [
        'List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {',
        '    int m = edges.length;',
        '    int[][] es = new int[m][];',
        '    for (int i = 0; i < m; i++)  // {from, to, weight, original number}',
        '        es[i] = new int[]{edges[i][0], edges[i][1], edges[i][2], i};',
        '    Arrays.sort(es, (x, y) -> x[2] - y[2]);  // lightest first',
        '    int best = mst(n, es, -1, -1);',
        '    List<Integer> critical = new ArrayList<>(), pseudo = new ArrayList<>();',
        '    for (int i = 0; i < m; i++) {',
        '        if (mst(n, es, i, -1) > best) critical.add(es[i][3]);',
        '        else if (mst(n, es, -1, i) == best) pseudo.add(es[i][3]);',
        '    }',
        '    return List.of(critical, pseudo);',
        '}',
        '',
        'int mst(int n, int[][] es, int skip, int force) {  // Kruskal',
        '    int[] parent = new int[n];',
        '    for (int i = 0; i < n; i++) parent[i] = i;',
        '    int weight = 0, used = 0;',
        '    if (force >= 0) {  // put this edge in first',
        '        union(parent, es[force][0], es[force][1]);',
        '        weight += es[force][2]; used++;',
        '    }',
        '    for (int i = 0; i < es.length; i++) {',
        '        if (i == skip) continue;  // this edge is banned',
        '        if (union(parent, es[i][0], es[i][1])) {',
        '            weight += es[i][2]; used++;',
        '        }',
        '    }',
        '    return used == n - 1 ? weight : Integer.MAX_VALUE;',
        '}',
        '',
        'boolean union(int[] p, int a, int b) {',
        '    while (p[a] != a) a = p[a];  // walk up to a\'s root',
        '    while (p[b] != b) b = p[b];  // walk up to b\'s root',
        '    if (a == b) return false;    // already connected',
        '    p[a] = b;                    // merge the two groups',
        '    return true;',
        '}',
      ],
    },
    presets: [
      { label: 'all three verdicts', values: {
        nodes: [{ id: 0, x: 8, y: 0 }, { id: 1, x: 92, y: 0 }, { id: 2, x: 92, y: 100 }, { id: 3, x: 8, y: 100 }],
        edges: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 2, 3]] } },
      { label: 'LeetCode example (5 nodes, 7 edges)', values: {
        nodes: [{ id: 0, x: 100, y: 0 }, { id: 1, x: 0, y: 0 }, { id: 2, x: 0, y: 100 }, { id: 3, x: 100, y: 100 }, { id: 4, x: 58, y: 50 }],
        edges: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 4, 3], [3, 4, 3], [1, 4, 6]] } },
      { label: 'all weights equal', values: {
        nodes: [{ id: 0, x: 8, y: 0 }, { id: 1, x: 92, y: 0 }, { id: 2, x: 92, y: 100 }, { id: 3, x: 8, y: 100 }],
        edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]] } },
      { label: 'a bridge: removing it disconnects', values: {
        nodes: [{ id: 0, x: 0, y: 0 }, { id: 1, x: 0, y: 100 }, { id: 2, x: 50, y: 50 }, { id: 3, x: 100, y: 50 }],
        edges: [[0, 1, 1], [2, 3, 1], [1, 2, 2], [0, 2, 2]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the table cell of the experiment in progress' },
      { tone: 'read', label: 'comparing: the roots that the two ends of an edge lead to' },
      { tone: 'match', label: 'accepted: edge taken into this run\'s tree; at the end, edges that are in some MST' },
      { tone: 'bad', label: 'rejected: edge that would close a loop in this run' },
      { tone: 'path', label: 'remembered: the edge forced in first' },
      { tone: 'dim', label: 'ruled out: the edge banned in this run; at the end, edges in no MST' },
    ],
    answerHint: 'The two lists are complete once every edge has been tested.',
    openAt: 4,
    build,
  });
})();
