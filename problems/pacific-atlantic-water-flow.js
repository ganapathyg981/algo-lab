/* Pacific Atlantic Water Flow: flood uphill from each ocean (depth-first search), then keep the cells both floods reached. */
(function () {
  const { recorder, both } = AlgoLab;

  const DIRS = [['down', 1, 0, 19], ['up', -1, 0, 20], ['right', 0, 1, 21], ['left', 0, -1, 22]];

  function build({ heights }, L) {
    const T = L('true', 'True');
    const h = heights;
    if (!Array.isArray(h) || !h.length || !h[0].length) throw new Error('The grid needs at least one cell.');
    const R = h.length, C = h[0].length;
    if (R > 4 || C > 5) throw new Error('The grid can have at most 4 rows and 5 columns.');

    const r = recorder(['Flood from the Pacific', 'Flood from the Atlantic', 'Keep the overlap']);
    const pac = Array.from({ length: R }, () => Array(C).fill(false));
    const atl = Array.from({ length: R }, () => Array(C).fill(false));
    const rowLabels = Array.from({ length: R }, (_, i) => String(i));
    const colLabels = Array.from({ length: C }, (_, i) => String(i));
    const at = (a, b) => `(${a}, ${b})`;
    const cell = (a, b) => `${at(a, b)} = ${h[a][b]}`;
    const res = [];
    let checkedRows = 0, finalView = false;

    /* One helper draws every step. o: { ocean, cur: [r,c], read: [r,c], bad: [r,c], wrote: [r,c], prev } */
    const views = (o = {}) => {
      const hm = {}, rm = {};
      const seen = o.ocean === 'Pacific' ? pac : o.ocean === 'Atlantic' ? atl : null;
      for (let a = 0; a < R; a++) for (let b = 0; b < C; b++) {
        const k = a + ',' + b;
        if (seen && seen[a][b]) hm[k] = 'path';
        if (a < checkedRows || finalView) {
          if (pac[a][b] && atl[a][b]) { hm[k] = 'match'; rm[k] = 'match'; }
          else { hm[k] = 'dim'; rm[k] = 'dim'; }
        }
      }
      if (o.row != null) for (let b = 0; b < C; b++) { const k = o.row + ',' + b; if (!hm[k]) { hm[k] = 'cur'; rm[k] = 'cur'; } }
      if (o.cur) hm[o.cur.join(',')] = 'cur';
      if (o.read) hm[o.read.join(',')] = 'read';
      if (o.bad) hm[o.bad.join(',')] = 'bad';
      if (o.wrote) rm[o.wrote.join(',')] = 'cur';
      return [
        { type: 'grid', label: 'heights (Pacific touches the top and left edges, Atlantic the bottom and right edges)', cells: h, marks: hm, rowLabels, colLabels },
        { type: 'grid', label: 'reached so far: P = rain here can run to the Pacific, A = to the Atlantic',
          cells: h.map((line, a) => line.map((_, b) => (pac[a][b] ? 'P' : '') + (atl[a][b] ? 'A' : ''))), marks: rm, rowLabels, colLabels },
        { type: 'vars', items: { ocean: o.ocean || '–', cell: o.cur ? at(...o.cur) : '–', prev: o.prev ?? '–', 'res size': res.length }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> this ${R} × ${C} grid is an island, and each number is the height of the land there. Rain water runs from a cell to a neighbour (up, down, left, right) that is <b>the same height or lower</b>. Find every cell whose rain can reach <b>both</b> oceans.</p>`
        + `<p><b>The plan:</b> following the water down from every cell, one cell at a time, repeats the same walks again and again. Turn it around: start at each ocean and climb <b>uphill</b>, marking every cell reached. Do that once per ocean, then keep the cells marked twice.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the top grid is <code>h</code>, the heights. The Pacific lies along its top and left edges, the Atlantic along its bottom and right edges. The second grid combines the code's two true/false tables: a <b>P</b> means <code>pac</code> is ${T} for that cell, an <b>A</b> means <code>atl</code> is ${T}. The chips show which <code>ocean</code> is being flooded, the <code>cell</code> the search stands on, <code>prev</code> (the height it came from), and how many answers <code>res</code> holds.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidStart = false, saidClimb = false, saidLow = false, saidSeen = false, saidDfs = false;

    function flood(ocean, seen, phase) {
      const letter = ocean[0], aL = ocean === 'Atlantic' ? 'an A' : 'a P', anO = ocean === 'Atlantic' ? 'an Atlantic' : 'a Pacific';
      let firstOfPhase = true;

      /* Explores from a cell that has just been marked. The marking step is recorded by the caller. */
      function explore(a, b) {
        for (const [name, da, db, line] of DIRS) {
          const na = a + da, nb = b + db;
          if (na < 0 || nb < 0 || na === R || nb === C) continue;          /* off the island: returns at once, not drawn */
          const head = `<p>From ${cell(a, b)}, try the cell ${name === 'down' ? 'below' : name === 'up' ? 'above' : 'to the ' + name}: ${cell(na, nb)}.</p>`;
          if (seen[na][nb]) {
            r.step({
              phase, lines: [line, 17], views: views({ ocean, cur: [a, b], read: [na, nb], prev: h[a][b] }),
              routine: saidSeen, recap: `a neighbour already marked ${letter}: nothing to do`,
              html: head + `<p><code>seen</code> is already ${T} for ${at(na, nb)}: it carries ${aL}. The call returns at once.${saidSeen ? '' : ' A cell that is already marked is called <b>visited</b>, and skipping visited cells is what stops the search from walking in circles and keeps the work small: each cell is marked once per ocean.'}</p>`,
            });
            saidSeen = true;
          } else if (h[na][nb] < h[a][b]) {
            r.step({
              phase, lines: [line, 17], views: views({ ocean, cur: [a, b], bad: [na, nb], prev: h[a][b] }),
              routine: repeat('low'), recap: `${cell(na, nb)} is lower than ${cell(a, b)}: not marked from there`,
              html: head + `<div class="calc">h = ${h[na][nb]} &lt; prev = ${h[a][b]} → return</div>`
                + `<p><span class="no">Too low.</span> ${saidLow ? `Water at ${at(na, nb)} cannot run up to ${at(a, b)}.` : `We are walking against the water. Water standing on ${at(na, nb)} at height ${h[na][nb]} cannot run <b>up</b> to height ${h[a][b]}, so this step does not prove that ${at(na, nb)} reaches the ${ocean}. The call returns without marking it. Another route may still reach it later.`}</p>`,
            });
            saidLow = true;
          } else {
            seen[na][nb] = true;
            r.step({
              phase, lines: [line, 17, 18], views: views({ ocean, cur: [na, nb], read: [a, b], wrote: [na, nb], prev: h[a][b] }),
              routine: repeat('climb-' + ocean, ocean === 'Pacific' ? 3 : 1), recap: `${cell(na, nb)} marked ${letter}: its water runs down to ${cell(a, b)}`,
              html: head + `<div class="calc">h = ${h[na][nb]} ≥ prev = ${h[a][b]} → seen[${na}][${nb}] = ${T}</div>`
                + `<p><span class="eq">Mark it ${letter}.</span> ${saidClimb ? `Water runs from ${at(na, nb)} down to ${at(a, b)} and on to the ${ocean}. The search continues from ${at(na, nb)}.` : `${cell(na, nb)} is at least as high as ${cell(a, b)}, so water runs from it to ${at(a, b)}, which already reaches the ${ocean}. The search now continues from ${at(na, nb)} before trying the other directions of ${at(a, b)}. Going deeper first like this is called <b>depth-first search</b> (DFS). It is written with <b>recursion</b>: <code>dfs</code> calls itself for the neighbour, and when that call finishes it comes back here.`}</p>`,
            });
            saidClimb = true;
            explore(na, nb);
          }
        }
      }

      const starts = [];
      if (ocean === 'Pacific') {
        for (let c = 0; c < C; c++) starts.push([0, c, 4, 'top']);
        for (let a = 0; a < R; a++) starts.push([a, 0, 5, 'left']);
      } else {
        for (let c = 0; c < C; c++) starts.push([R - 1, c, 6, 'bottom']);
        for (let a = 0; a < R; a++) starts.push([a, C - 1, 7, 'right']);
      }
      for (const [a, b, line, edge] of starts) {
        if (seen[a][b]) {
          r.step({
            phase, lines: [line, 17], views: views({ ocean, read: [a, b], prev: 0 }),
            routine: repeat('start-seen', 1), recap: `${anO} edge cell already marked ${letter}: nothing to do`,
            html: `<p>Next ${ocean} edge cell: ${cell(a, b)} on the ${edge} edge. It was already marked ${letter} by an earlier search, so <code>dfs</code> returns at once.</p>`,
          });
          continue;
        }
        seen[a][b] = true;
        const lead = firstOfPhase && ocean === 'Atlantic'
          ? `<p>The Pacific flood is finished: every cell with a P can send its rain to the Pacific. Now the same search runs from the Atlantic, with its own table <code>atl</code>.</p>` : '';
        r.step({
          phase, lines: [line, 15, 17, 18], views: views({ ocean, cur: [a, b], wrote: [a, b], prev: 0, hot: firstOfPhase ? ['ocean'] : [] }),
          routine: !firstOfPhase && repeat('start'), recap: `${cell(a, b)} touches the ${ocean}: marked ${letter}`,
          html: lead + `<p>${cell(a, b)} lies on the ${edge} edge, so its water runs straight into the ${ocean}.</p>`
            + `<div class="calc">prev = 0, h = ${h[a][b]} ≥ 0 → seen[${a}][${b}] = ${T}</div>`
            + (saidStart ? `<p>Mark it ${letter} and search on from it.</p>` : `<p>Mark it <b>P</b>. An edge cell is started with <code>prev = 0</code>, a height no cell is below, so it always passes the height test. Next, <code>dfs</code> tries its four neighbours: down, up, right, left. A move off the grid returns at once and is not drawn.</p>`),
        });
        saidStart = true;
        firstOfPhase = false;
        explore(a, b);
      }
    }

    flood('Pacific', pac, 0);
    flood('Atlantic', atl, 1);

    for (let a = 0; a < R; a++) {
      const both = [];
      for (let b = 0; b < C; b++) if (pac[a][b] && atl[a][b]) { both.push(b); res.push([a, b]); }
      const parts = h[a].map((_, b) => `${at(a, b)}: ${(pac[a][b] ? 'P' : '') + (atl[a][b] ? 'A' : '') || 'none'}${pac[a][b] && atl[a][b] ? ' ✓' : ''}`);
      checkedRows = a;
      const v = views({ row: a, hot: ['res size'] });
      checkedRows = a + 1;
      r.step({
        phase: 2, lines: [8, 9, 10, 11], views: v,
        answer: { label: 'Cells reaching both', text: res.length ? res.map(p => `[${p[0]},${p[1]}]`).join(' ') : 'none yet' },
        html: (a === 0 ? `<p>Both floods are done. Now read the two tables together, row by row. A cell goes into the answer list <code>res</code> only if it has a P <b>and</b> an A ${L('(<code>&amp;&amp;</code> means "and")', '(the code writes <code>and</code>)')}.</p>` : `<p>Row ${a}:</p>`)
          + (a === 0 ? '<p>Row 0:</p>' : '')
          + `<div class="calc">${parts.join(' · ')}</div>`
          + `<p>${both.length ? `<span class="eq">${both.length} ${both.length === 1 ? 'cell' : 'cells'} in row ${a} ${both.length === 1 ? 'reaches' : 'reach'} both oceans:</span> ${both.map(b => at(a, b)).join(', ')}.` : `<span class="rd">No cell in row ${a} has both letters.</span>`}</p>`,
      });
    }

    finalView = true;
    r.step({
      lines: [12], views: views(), done: true,
      answer: { label: 'Cells reaching both', text: res.length ? res.map(p => `[${p[0]},${p[1]}]`).join(' ') : 'none' },
      html: `<p>Return <code>res</code>: <b>${res.length}</b> of the ${R * C} cells, shown green.</p>`
        + `<p><span class="eq">These are exactly the cells whose rain reaches both oceans.</span> A cell got a P only by a chain of steps that never goes down when walked from the Pacific, which is a path water can run down, and the same holds for A. Each flood marked every cell once, instead of one long walk per cell.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'pacific-atlantic-water-flow',
    category: 'Graphs',
    title: 'Pacific Atlantic Water Flow',
    subtitle: 'Flood uphill from each ocean, keep the overlap',
    goal: 'On a grid of land heights, find every cell from which rain water can run down to both the Pacific and the Atlantic ocean.',
    complexity: 'O(rows × columns) time and space',
    idea: 'Water runs from a cell to a neighbour of equal or lower height; the Pacific touches the top and left edges and the Atlantic the bottom and right. Searching downhill from every cell repeats the same walks many times. Instead search <b>backwards</b>: start at each ocean\'s edge cells and climb to neighbours that are equal or higher, marking them. Two such floods, one per ocean, and the answer is every cell marked by both.',
    insight: both(...['&amp;&amp;', 'and'].map(and => `water runs  high → low or equal
<span class="k">so walk it backwards, starting at an ocean:</span>
step to a neighbour only if  h[neighbour] &gt;= h[here]
pac / atl = cells the Pacific / Atlantic flood marks
answer = cells with  pac ${and} atl`)),
    code: {
      lang: 'Java',
      lines: [
        'List<List<Integer>> pacificAtlantic(int[][] h) {',
        '    int R = h.length, C = h[0].length;',
        '    boolean[][] pac = new boolean[R][C], atl = new boolean[R][C];',
        '    for (int c = 0; c < C; c++) dfs(h, 0, c, pac, 0);      // top edge',
        '    for (int r = 0; r < R; r++) dfs(h, r, 0, pac, 0);      // left edge',
        '    for (int c = 0; c < C; c++) dfs(h, R - 1, c, atl, 0);  // bottom edge',
        '    for (int r = 0; r < R; r++) dfs(h, r, C - 1, atl, 0);  // right edge',
        '    List<List<Integer>> res = new ArrayList<>();',
        '    for (int r = 0; r < R; r++)',
        '        for (int c = 0; c < C; c++)',
        '            if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));',
        '    return res;',
        '}',
        '',
        'void dfs(int[][] h, int r, int c, boolean[][] seen, int prev) {',
        '    if (r < 0 || c < 0 || r == h.length || c == h[0].length) return;',
        '    if (seen[r][c] || h[r][c] < prev) return;  // visited, or too low',
        '    seen[r][c] = true;   // water from here reaches this ocean',
        '    dfs(h, r + 1, c, seen, h[r][c]);  // down',
        '    dfs(h, r - 1, c, seen, h[r][c]);  // up',
        '    dfs(h, r, c + 1, seen, h[r][c]);  // right',
        '    dfs(h, r, c - 1, seen, h[r][c]);  // left',
        '}',
      ],
    },
    presets: [
      { label: 'small island', values: { heights: [[1, 2, 2, 3], [3, 2, 3, 4], [2, 4, 5, 3]] } },
      { label: 'ridge and a pit', values: { heights: [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5]] } },
      { label: 'flat land', values: { heights: [[1, 1, 1], [1, 1, 1]] } },
      { label: 'one cell', values: { heights: [[7]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell the search stands on, the letter just written, the row being read' },
      { tone: 'read', label: 'comparing: the neighbour whose height is checked against' },
      { tone: 'match', label: 'accepted: cells that reach both oceans' },
      { tone: 'bad', label: 'rejected: a lower neighbour, water cannot run up from it' },
      { tone: 'path', label: 'remembered: cells already marked for the ocean being flooded' },
      { tone: 'dim', label: 'ruled out: cells that miss at least one ocean' },
    ],
    answerHint: 'The answer is read off after both floods.',
    openAt: 4,
    build,
  });
})();
