/* Build a Matrix With Conditions: one topological sort for the rows, one for the columns, then place each number.
 * Rules come from presets (k at most 4). */
(function () {
  const { recorder, both } = AlgoLab;

  /* Where the k nodes of one rule graph sit inside a 36-wide box. */
  const SPOTS = {
    1: [[18, 50]],
    2: [[0, 50], [36, 50]],
    3: [[0, 12], [36, 12], [18, 96]],
    4: [[0, 12], [36, 12], [36, 96], [0, 96]],
  };

  function build({ k, rowConditions, colConditions }, L) {
    if (!(k >= 1 && k <= 4)) throw new Error('k must be between 1 and 4.');
    const r = recorder(['Order the rows', 'Order the columns', 'Fill the grid']);
    const RO = L('rowOrder', 'row_order'), CO = L('colOrder', 'col_order'), CF = L('colOf', 'col_of');
    const nums = Array.from({ length: k }, (_, i) => i + 1);
    const sides = {
      r: { name: 'row', conds: rowConditions, ox: 0, order: Array(k).fill(''), n: 0, done: false, ok: null, word: 'above', far: 'below', axis: 'top to bottom' },
      c: { name: 'column', conds: colConditions, ox: 64, order: Array(k).fill(''), n: 0, done: false, ok: null, word: 'left of', far: 'right of', axis: 'left to right' },
    };
    const nodes = [], edges = [];
    Object.entries(sides).forEach(([p, s]) => {
      nums.forEach((v, i) => nodes.push({ id: p + v, label: String(v), x: s.ox + SPOTS[k][i][0], y: SPOTS[k][i][1] }));
      s.conds.forEach(([a, b]) => edges.push({ a: p + a, b: p + b, directed: true }));
    });
    const grid = Array.from({ length: k }, () => Array(k).fill(0));
    let queue = [], active = null, indeg = null;
    const marks = {}, em = {};                         /* lasting graph marks: written nodes, crossed-off arrows */
    const rowLabels = nums.map((_, i) => 'row\u00a0' + i), colLabels = nums.map((_, i) => 'col\u00a0' + i);
    const fmt = a => '[' + a.join(', ') + ']';

    /* One helper draws every step. o: { nodeMarks, edgeMarks, rowMarks, colMarks, gridMarks, ptrR, ptrC } */
    const views = (o = {}) => {
      const nm = { ...marks }, notes = {};
      if (active) {
        queue.forEach(v => { nm[active + v] = 'path'; });
        if (indeg) nums.forEach(v => { notes[active + v] = 'in ' + indeg[v]; });
      }
      Object.assign(nm, o.nodeMarks || {});
      return [
        { type: 'graph', label: 'rules as arrows. Left: row rules, a → b means a must be in a row above b. Right: column rules, a → b means a must be in a column left of b.',
          height: 200, nodes, edges, marks: nm, edgeMarks: { ...em, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', kind: 'queue', label: 'queue: numbers with nothing left that must come before them', items: queue,
          marks: Object.fromEntries(queue.map((_, i) => [i, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: `${RO}: the number at index r goes in row r`, items: sides.r.order, marks: o.rowMarks || {},
          pointers: o.ptrR || {}, showIndex: true },
        { type: 'array', label: `${CO}: the number at index c goes in column c`, items: sides.c.order, marks: o.colMarks || {},
          pointers: o.ptrC || {}, showIndex: true },
        { type: 'grid', label: 'grid (0 = empty cell)', cells: grid, marks: o.gridMarks || {}, rowLabels, colLabels },
      ];
    };

    let placements = 1;
    for (let i = 0; i < k; i++) placements *= k * k - i;
    const rules = conds => conds.length ? conds.map(([a, b]) => `[${a}, ${b}]`).join(', ') : 'none';

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> put the numbers 1 to ${k} into a ${k} × ${k} grid, each exactly once, leaving the other cells 0. Every row rule <code>[a, b]</code> says a must be in a row <b>above</b> b; every column rule <code>[a, b]</code> says a must be in a column <b>left of</b> b. Row rules: ${rules(rowConditions)}. Column rules: ${rules(colConditions)}.</p>`
        + `<p><b>The plan:</b> trying every way to place ${k} numbers in ${k * k} cells means ${placements.toLocaleString('en-US')} grids here, and far too many for a big k. The trick: a number's row depends only on the row rules, and its column only on the column rules. So line the numbers up once top to bottom, once left to right, and put each number where its two positions cross.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> each rule is drawn as an arrow between two circles (nodes); such a drawing is called a <b>graph</b>. The left graph holds the row rules, the right graph the column rules, and both contain the numbers 1 to ${k}. The <b>queue</b> is a waiting line: numbers join at the back and leave from the front.</p>`
        + `<p><code>${RO}</code> will list the numbers from the top row down, <code>${CO}</code> from the left column across, and the <code>grid</code> at the bottom is the answer being built.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let saidTopo = false, saidPoll = false, saidFree = false, saidStill = false;

    function topoSort(p) {
      const s = sides[p], ph = p === 'r' ? 0 : 1, arr = p === 'r' ? RO : CO;
      const adj = {}; indeg = {};
      nums.forEach(v => { adj[v] = []; indeg[v] = 0; });
      s.conds.forEach(([a, b]) => { adj[a].push(b); indeg[b]++; });
      active = p; queue = [];
      const ptr = () => (p === 'r' ? { ptrR: { n: s.n } } : { ptrC: { n: s.n } });
      const om = extra => (p === 'r' ? { rowMarks: extra } : { colMarks: extra });
      const counts = nums.map(v => `indeg[${v}] = ${indeg[v]}`).join(', ');

      r.step({
        phase: ph, lines: [p === 'r' ? 2 : 3, 13, 16, 17, 18, 19], views: views(ptr()),
        html: (saidTopo
          ? `<p>Now the same work for the <b>column</b> rules, in the right graph: find an order of the numbers, left to right, in which every arrow points forward. Count the arrows into each number first.</p>`
          : `<p>Start with the <b>row</b> rules, in the left graph. We need to list the numbers top to bottom so that every arrow points from an earlier number to a later one. An order like that is called a <b>topological order</b>, and finding one is a <b>topological sort</b>.</p><p>First count, for each number, how many arrows point into it. The code keeps this in <code>indeg</code>, shown above each node as <code>in</code>. It is the number of other numbers that must be placed before this one. <code>${L('adj.get(a)', 'adj[a]')}</code> is the list of numbers that a points to.</p>`)
          + `<div class="calc">${counts}</div>`,
      });

      nums.forEach(v => { if (indeg[v] === 0) queue.push(v); });
      r.step({
        lines: [21, 22, 23], views: views(ptr()),
        html: `<p>Which number can come first? One with <code>in 0</code>: nothing has to be ${s.word} it. ${queue.length
          ? `Put every such number in the queue: <b>${queue.join(', ')}</b> (purple = waiting).`
          : `<span class="no">No number has in 0</span>, so the queue starts empty.`}</p>`,
      });

      while (queue.length) {
        const v = queue.shift();
        s.order[s.n] = v; s.n++;
        marks[p + v] = 'done';
        const outs = adj[v];
        r.step({
          lines: [26, 27, 28, 29],
          views: views({ nodeMarks: { [p + v]: 'cur' }, edgeMarks: Object.fromEntries(outs.map(y => [p + v + '-' + p + y, 'cur'])), ...om({ [s.n - 1]: 'cur' }), ...ptr() }),
          html: `<p>Take the front number out of the queue (${L('<code>poll</code>', '<code>q.popleft()</code>')}): <b>${v}</b>. Nothing unplaced has to be ${s.word} it, so it takes the next free slot.</p><div class="calc">${arr}[${s.n - 1}] = <b>${v}</b>, n = ${s.n}</div>`
            + `<p>${outs.length
              ? `${v} points to <b>${outs.join(', ')}</b>. ${saidPoll ? `Now that ${v} has its slot, ${outs.length === 1 ? 'that arrow is' : 'those arrows are'} crossed off next.` : `Now that ${v} has its slot, the rule${outs.length === 1 ? '' : 's'} "${v} before …" ${outs.length === 1 ? 'is' : 'are'} satisfied, so ${outs.length === 1 ? 'that arrow is' : 'those arrows are'} crossed off next.`}`
              : `${v} points to no other number, so nothing was waiting for it.`}</p>`,
        });
        saidPoll = true;
        for (const y of outs) {
          indeg[y]--;
          em[p + v + '-' + p + y] = 'done';
          const free = indeg[y] === 0;
          if (free) queue.push(y);
          r.step({
            routine: repeat(free ? 'free' : 'still'),
            recap: free ? `${s.name} rules: crossed off ${v} → ${y}, so ${y} has in 0 and joined the queue` : `${s.name} rules: crossed off ${v} → ${y}, ${y} still has in ${indeg[y]}`,
            lines: [30, 31, 32],
            views: views({ nodeMarks: { [p + v]: 'cur', [p + y]: 'read' }, edgeMarks: { [p + v + '-' + p + y]: 'cur' }, ...ptr() }),
            html: `<p>Cross off the ${s.name} arrow ${v} → ${y}: ${v} already has its slot, so ${y} no longer waits for it.</p><div class="calc">indeg[${y}] = ${indeg[y] + 1} - 1 = <b>${indeg[y]}</b></div>`
              + `<p>${free
                ? `<span class="eq">${y} has in 0 now</span>${saidFree ? '.' : ': every number that must come before it is placed.'} It joins the back of the queue (${L('<code>offer</code>', '<code>q.append(nxt)</code>')}).`
                : `<span class="rd">${y} still has ${indeg[y]} arrow${indeg[y] === 1 ? '' : 's'} pointing in</span>${saidStill ? '.' : ', so a number that must come before it is not placed yet.'} It keeps waiting.`}</p>`,
          });
          if (free) saidFree = true; else saidStill = true;
        }
      }

      s.ok = s.n === k;
      const first = !saidTopo;
      saidTopo = true;
      if (s.ok) {
        indeg = null;
        r.step({
          lines: [35, p === 'r' ? 2 : 3], views: views(om(Object.fromEntries(nums.map((_, i) => [i, 'done'])))),
          html: `<p>The queue is empty and all ${k} numbers have a slot (<code>n == k</code>), so the sort succeeded.</p><div class="calc">${arr} = <b>${fmt(s.order)}</b></div>`
            + `<p>Read ${s.axis}, this order obeys every ${s.name} rule, because a number was placed only after every number that must be ${s.word} it.${first ? L(' In the code, <code>cond ? a : b</code> means "a if cond is true, otherwise b".', ' In the code, <code>order if n == k else None</code> means "<code>order</code> if <code>n == k</code> is true, otherwise <code>None</code>".') : ''}</p>`,
        });
      } else {
        const stuck = nums.filter(v => !s.order.includes(v));
        stuck.forEach(v => { marks[p + v] = 'bad'; });
        r.step({
          lines: [35, p === 'r' ? 2 : 3], views: views(ptr()),
          html: `<p>The queue is empty, but only ${s.n} of ${k} numbers got a slot. <span class="no">${stuck.join(', ')} never reached in 0</span>: each of them waits for another one of them, round in a circle. A circle of arrows is called a <b>cycle</b>.</p>`
            + `<div class="calc">n = ${s.n}, k = ${k} → n != k → return ${L('null', 'None')}</div>`
            + `<p>The ${s.name} rules contradict each other, so no ${s.name} order exists. ${L('<code>null</code> means "no array".', '<code>None</code> means "no list".')}${first ? L(' In the code, <code>cond ? a : b</code> means "a if cond is true, otherwise b".', ' In the code, <code>order if n == k else None</code> means "<code>order</code> if <code>n == k</code> is true, otherwise <code>None</code>".') : ''}</p>`,
        });
        indeg = null;
      }
      active = null; queue = [];
    }

    topoSort('r');
    topoSort('c');

    if (!sides.r.ok || !sides.c.ok) {
      const which = [!sides.r.ok ? 'row' : null, !sides.c.ok ? 'column' : null].filter(Boolean).join(' and the ');
      r.step({
        phase: 2, lines: [4], views: views(), done: true,
        answer: { label: 'Matrix', text: '[] (impossible)' },
        html: `<p><span class="no">The ${which} rules form a cycle</span> (red), so ${!sides.r.ok && !sides.c.ok ? 'neither order exists' : `<code>${!sides.r.ok ? RO : CO}</code> is <code>${L('null', 'None')}</code>`}. ${L('The method returns an empty matrix.', 'The function returns an empty list.')}</p>`
          + `<p>That is correct because any grid would have to put one number of the cycle ${!sides.r.ok ? 'in the top-most row' : 'in the left-most column'} among them, and the cycle says another one of them must be ${!sides.r.ok ? 'above' : 'left of'} it.</p>`,
      });
      return r.finish();
    }

    /* ---- phase 3: place each number where its row and its column cross ---- */
    const colIdx = {};
    sides.c.order.forEach((v, c) => { colIdx[v] = c; });
    r.step({
      phase: 2, lines: [5, 6, 7], views: views(),
      html: `<p>Both orders exist. Number v belongs in the row where it sits in <code>${RO}</code> and the column where it sits in <code>${CO}</code>. To find a number's column without searching, the code first fills <code>${CF}</code>: <code>${CF}[v]</code> is the index of v in <code>${CO}</code>.</p>`
        + `<div class="calc">${sides.c.order.map((v, c) => `${CF}[${v}] = ${c}`).join(', ')}</div>`
        + `<p>The grid starts full of zeros, ${L('which is what <code>new int[k][k]</code> gives in Java', 'which is what <code>[[0] * k for _ in range(k)]</code> builds')}.</p>`,
    });
    const gm = {};
    for (let row = 0; row < k; row++) {
      const v = sides.r.order[row], c = colIdx[v];
      grid[row][c] = v;
      r.step({
        lines: [8, 9],
        views: views({ nodeMarks: { ['r' + v]: 'cur', ['c' + v]: 'cur' }, rowMarks: { [row]: 'cur' }, colMarks: { [c]: 'cur' }, gridMarks: { ...gm, [row + ',' + c]: 'cur' },
          ptrR: { r: row }, ptrC: { [`${CF}[v]`]: c } }),
        html: `<p>Row ${row} gets <code>${RO}[${row}]</code> = <b>${v}</b>. In <code>${CO}</code>, ${v} sits at index ${c}, so it goes in column ${c}.</p><div class="calc">grid[${row}][${CF}[${v}]] = grid[${row}][${c}] = <b>${v}</b></div>`
          + (row === 0 ? `<p>Each number gets a row of its own and a column of its own, so two numbers can never land in the same cell.</p>` : ''),
      });
      gm[row + ',' + c] = 'done';
    }
    const green = Object.fromEntries(Object.keys(gm).map(key => [key, 'match']));
    r.step({
      lines: [10], views: views({ gridMarks: green, nodeMarks: Object.fromEntries(nodes.map(nd => [nd.id, 'match'])) }), done: true,
      answer: { label: 'Matrix', text: '[' + grid.map(line => '[' + line.join(',') + ']').join(',') + ']' },
      html: `<p><span class="eq">All ${k} numbers are placed.</span></p><div class="calc">${grid.map(line => line.join(' ')).join('<br>')}</div>`
        + `<p>This is correct because rows follow <code>${RO}</code> ${fmt(sides.r.order)}, in which every row rule points downward, and columns follow <code>${CO}</code> ${fmt(sides.c.order)}, in which every column rule points to the right. Other grids can be just as valid; any one of them is accepted.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'build-a-matrix-with-conditions',
    category: 'Advanced Graphs',
    title: 'Build a Matrix With Conditions',
    subtitle: 'Two topological sorts: one decides the rows, one the columns',
    goal: 'Place the numbers 1 to k in a k × k grid so that every "a above b" rule and every "a left of b" rule holds, or report that it cannot be done.',
    complexity: 'O(k² + rules) time · O(k² + rules) space',
    idea: 'Each number 1..k goes into a k × k grid once. Row rules say which number must be above which, column rules which must be left of which. Trying every placement is hopeless. The key is that rows and columns do not affect each other: sort the numbers once by the row rules and once by the column rules (a <b>topological sort</b>: an order in which every "a before b" rule holds), then put each number at the crossing of its row position and its column position.',
    insight: both(`rowOrder = topological order of row rules     <span class="k">→ rows</span>
colOrder = topological order of column rules  <span class="k">→ columns</span>
grid[r][colOf[rowOrder[r]]] = rowOrder[r]
<span class="k">a sort that cannot place all k numbers → cycle → empty matrix</span>`, `row_order = topological order of row rules     <span class="k">→ rows</span>
col_order = topological order of column rules  <span class="k">→ columns</span>
grid[r][col_of[row_order[r]]] = row_order[r]
<span class="k">a sort that cannot place all k numbers → cycle → empty list</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {',
        '    int[] rowOrder = topoSort(k, rowConditions);',
        '    int[] colOrder = topoSort(k, colConditions);',
        '    if (rowOrder == null || colOrder == null) return new int[0][0];',
        '    int[] colOf = new int[k + 1];  // colOf[v] = column of number v',
        '    for (int c = 0; c < k; c++) colOf[colOrder[c]] = c;',
        '    int[][] grid = new int[k][k];',
        '    for (int r = 0; r < k; r++)',
        '        grid[r][colOf[rowOrder[r]]] = rowOrder[r];',
        '    return grid;',
        '}',
        '',
        'int[] topoSort(int k, int[][] conditions) {',
        '    List<List<Integer>> adj = new ArrayList<>();',
        '    for (int v = 0; v <= k; v++) adj.add(new ArrayList<>());',
        '    int[] indeg = new int[k + 1];',
        '    for (int[] c : conditions) {  // c[0] must come before c[1]',
        '        adj.get(c[0]).add(c[1]);',
        '        indeg[c[1]]++;',
        '    }',
        '    Queue<Integer> q = new LinkedList<>();',
        '    for (int v = 1; v <= k; v++)',
        '        if (indeg[v] == 0) q.offer(v);',
        '    int[] order = new int[k];',
        '    int n = 0;',
        '    while (!q.isEmpty()) {',
        '        int v = q.poll();',
        '        order[n] = v;',
        '        n++;',
        '        for (int next : adj.get(v)) {',
        '            indeg[next]--;',
        '            if (indeg[next] == 0) q.offer(next);',
        '        }',
        '    }',
        '    return n == k ? order : null;',
        '}',
      ],
    },
    presets: [
      { label: 'k = 3 (LeetCode example)', values: { k: 3, rowConditions: [[1, 2], [3, 2]], colConditions: [[2, 1], [3, 2]] } },
      { label: 'k = 4', values: { k: 4, rowConditions: [[4, 1], [4, 3], [1, 2], [3, 2]], colConditions: [[3, 4], [1, 2], [4, 2]] } },
      { label: 'column rules form a cycle', values: { k: 4, rowConditions: [[1, 2], [3, 4]], colConditions: [[4, 1], [1, 2], [2, 3], [3, 1]] } },
      { label: 'k = 2, no column rules', values: { k: 2, rowConditions: [[2, 1]], colConditions: [] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just taken, its slot, the arrow being crossed off, the cell being written' },
      { tone: 'read', label: 'looked at: the number an arrow points to' },
      { tone: 'match', label: 'accepted: the finished grid' },
      { tone: 'bad', label: 'rejected: numbers stuck in a cycle' },
      { tone: 'path', label: 'remembered: numbers waiting in the queue' },
      { tone: 'done', label: 'finished: numbers already given a slot, arrows crossed off, cells already written' },
    ],
    answerHint: 'The grid is filled once both orders are known.',
    openAt: 4,
    build,
  });
})();
