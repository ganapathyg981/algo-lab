/* Construct Quad Tree: a square that is all one value becomes a leaf; a mixed square splits into four quarters. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// Node has boolean val, boolean isLeaf and four children',
    'static Node construct(int[][] grid) {',
    '    return build(grid, 0, 0, grid.length);',
    '}',
    '',
    'static Node build(int[][] grid, int r, int c, int n) {',
    '    if (allSame(grid, r, c, n)) {',
    '        return new Node(grid[r][c] == 1, true);',
    '    }',
    '    int h = n / 2;',
    '    Node node = new Node(true, false);',
    '    node.topLeft = build(grid, r, c, h);',
    '    node.topRight = build(grid, r, c + h, h);',
    '    node.bottomLeft = build(grid, r + h, c, h);',
    '    node.bottomRight = build(grid, r + h, c + h, h);',
    '    return node;',
    '}',
    '',
    'static boolean allSame(int[][] grid, int r, int c, int n) {',
    '    for (int i = r; i < r + n; i++)',
    '        for (int j = c; j < c + n; j++)',
    '            if (grid[i][j] != grid[r][c]) return false;',
    '    return true;',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const SPLIT = '⊞';
  const QUARTERS = [
    { key: 'TL', name: 'top-left', line: 'node.topLeft', dr: 0, dc: 0 },
    { key: 'TR', name: 'top-right', line: 'node.topRight', dr: 0, dc: 1 },
    { key: 'BL', name: 'bottom-left', line: 'node.bottomLeft', dr: 1, dc: 0 },
    { key: 'BR', name: 'bottom-right', line: 'node.bottomRight', dr: 1, dc: 1 },
  ];

  function build({ grid }, L) {
    const SAME = L('allSame', 'all_same');
    const N = Array.isArray(grid) ? grid.length : 0;
    if (![1, 2, 4].includes(N)) throw new Error('The grid must be 1 × 1, 2 × 2 or 4 × 4.');
    if (grid.some(row => !Array.isArray(row) || row.length !== N || row.some(v => v !== 0 && v !== 1))) throw new Error('Every row needs the same length as the grid and only 0s and 1s.');

    const r = recorder(['Build the tree']);
    const nodes = [], marks = {}, notes = {}, cellMarks = {};
    let vars = { r: '–', c: '–', n: '–' }, hot = [];
    let leaves = 0, splits = 0, saidRec = false, tinyLeaves = 0, splitSteps = 0, returns = 0;
    const labels = Array.from({ length: N }, (_, k) => String(k));

    const views = extra => [
      { type: 'grid', label: `grid (${N} × ${N}), current square in blue`, cells: grid, marks: { ...cellMarks, ...(extra || {}) }, rowLabels: labels, colLabels: labels },
      { type: 'tree', label: 'quad tree so far', root: nodes.length ? 0 : null, nodes, marks, notes, emptyText: '(no nodes yet)' },
      { type: 'vars', items: vars, hot },
    ];
    const paint = (row, col, n, tone) => { for (let i = row; i < row + n; i++) for (let j = col; j < col + n; j++) cellMarks[i + ',' + j] = tone; };
    const span = (a, n) => n === 1 ? `${a}` : `${a} to ${a + n - 1}`;
    const where = (row, col, n) => n === 1 ? `the single cell in row ${row}, column ${col}` : `rows ${span(row, n)}, columns ${span(col, n)}`;
    const progress = () => ({ label: 'Nodes so far', text: `${nodes.length} (${leaves} ${leaves === 1 ? 'leaf' : 'leaves'})` });

    r.step({
      lines: [LN('static Node construct'), LN('build(grid, 0, 0')], views: views(),
      html: `<p>Goal: store this ${N} × ${N} grid of 0s and 1s as a <b>quad tree</b>. A quad tree describes a square in one of two ways: "all of it is the same value" (one node, called a leaf), or "it is mixed, so here are its four quarters", each described the same way.</p><p>Plan: writing down every cell one by one wastes space when large areas are a single value. So look at the whole grid. If every cell matches, one leaf is enough. If not, cut the square into four equal quarters and repeat the same question on each.</p>`,
    });
    r.step({
      lines: [LN('static Node construct'), LN('build(grid, 0, 0')], views: views(),
      html: `<p>Reading the picture: the <b>grid</b> is the input, and the blue cells are the square being examined right now. Below it the <b>quad tree</b> grows as nodes are created. A node labelled 0 or 1 is a leaf holding that value, and ${SPLIT} is a node that was split in four. The small text under a node says which quarter of its parent it covers: TL, TR, BL, BR for top-left, top-right, bottom-left, bottom-right. The chips show the square: <code>r</code> and <code>c</code> are the row and column of its top-left cell, <code>n</code> is its side length.</p>`,
    });

    function make(row, col, n, parent, q) {
      const id = nodes.length;
      const node = { id, label: SPLIT, children: [] };
      const p = parent != null ? nodes[parent] : null;
      const first = grid[row][col];
      let diff = null;
      for (let i = row; i < row + n && !diff; i++) for (let j = col; j < col + n && !diff; j++) if (grid[i][j] !== first) diff = [i, j];
      paint(row, col, n, 'cur');
      vars = { r: row, c: col, n }; hot = ['r', 'c', 'n'];
      const intro = p
        ? `The ${q.name} quarter of the waiting square: ${where(row, col, n)}.`
        : `Start with the whole grid: ${where(row, col, n)}.`;

      if (!diff) {
        node.label = String(first);
        nodes.push(node); if (p) p.children.push(id);
        marks[id] = 'match'; notes[id] = q ? q.key : 'all';
        paint(row, col, n, 'match');
        leaves++;
        const tiny = n === 1;
        const quiet = tiny && ++tinyLeaves > 2;
        r.step({
          lines: [LN('static Node build'), LN('if (allSame'), LN('new Node(grid[r][c] == 1, true)')], views: views(), answer: progress(),
          routine: quiet, recap: `cell (${row}, ${col}) became a leaf with value ${first}`,
          html: `<p>${intro}</p><div class="calc">${tiny ? `one cell, value ${first}` : `all ${n * n} cells are ${first}`} → <span class="eq">leaf with value ${first}</span></div><p>${tiny
            ? `A single cell cannot be mixed, so <code>${SAME}</code> is true and it becomes a leaf.${tinyLeaves === 1 ? ' This is the <b>base case</b>: a square simple enough to answer without splitting again. The splitting always ends here at the latest.' : ''}`
            : `<code>${SAME}</code> compares every cell of the square with its top-left cell and finds no difference. One leaf stands for all ${n * n} cells, and nothing below it is needed.${p ? '' : ' The whole grid is a single value, so the tree is this one node.'}`} The square turns green: it is settled.</p>`,
        });
        return id;
      }

      /* mixed square */
      r.step({
        lines: [LN('static Node build'), LN('if (allSame'), LN('grid[i][j] != grid[r][c]')], views: views({ [row + ',' + col]: 'read', [diff[0] + ',' + diff[1]]: 'read' }), answer: progress(),
        html: `<p>${intro}</p><div class="calc">grid[${row}][${col}] = ${first}, but grid[${diff[0]}][${diff[1]}] = ${grid[diff[0]][diff[1]]} → <span class="no">mixed</span></div><p><code>${SAME}</code> compares every cell of the square with its top-left cell (both amber) and stops at the first one that differs. A mixed square cannot be a single leaf.</p>`,
      });
      const h = n / 2;
      nodes.push(node); if (p) p.children.push(id);
      marks[id] = 'cur'; notes[id] = q ? q.key : 'all';
      splits++;
      const rec = saidRec ? '' : `<p><code>build</code> now calls itself on each quarter, one after the other. That is <b>recursion</b>: the ${L('method', 'function')} calls itself on a smaller piece and comes back here when that call finishes. While this node waits for its quarters it is purple.</p>`;
      saidRec = true;
      r.step({
        lines: [LN('int h = n / 2'), LN('new Node(true, false)')], views: views(), answer: progress(),
        routine: ++splitSteps > 2, recap: `the mixed square at rows ${span(row, n)}, columns ${span(col, n)} got a ${SPLIT} node and was cut into four ${h} × ${h} quarters`,
        html: `<p>So this square gets a node that is <i>not</i> a leaf (${SPLIT}), and its four quarters will hang under it.</p><div class="calc">h = ${L(`n / 2 = ${n} / 2`, `n // 2 = ${n} // 2`)} = <b>${h}</b> → four ${h} × ${h} quarters</div><p>The value stored in a split node means nothing, because the square has no single value. The code just puts <code>${L('true', 'True')}</code> there.</p>${rec}`,
      });
      marks[id] = 'path';
      paint(row, col, n, undefined);
      for (const quarter of QUARTERS) make(row + quarter.dr * h, col + quarter.dc * h, h, id, quarter);
      marks[id] = 'done';
      vars = { r: row, c: col, n }; hot = [];
      const kids = node.children.map(k => nodes[k].label);
      r.step({
        lines: [LN('node.bottomRight'), LN('return node')], views: views(), answer: progress(),
        routine: ++returns > 2 && p != null, recap: `the ${SPLIT} node for rows ${span(row, n)}, columns ${span(col, n)} has its four quarters and was returned`,
        html: `<p>All four quarters of the square at ${where(row, col, n)} are built: ${kids.map((k, i) => `${QUARTERS[i].key} = ${k === SPLIT ? 'split' : k}`).join(', ')}. Its node stops waiting and is returned${p ? ' to the square that contains it' : ' as the root of the whole tree'}.</p>`,
      });
      return id;
    }

    make(0, 0, N, null, null);
    vars = { r: 0, c: 0, n: N }; hot = [];
    r.step({
      lines: [LN('build(grid, 0, 0')], views: views(), done: true,
      answer: { label: 'Quad tree', text: `${nodes.length} node${nodes.length > 1 ? 's' : ''}: ${leaves} ${leaves === 1 ? 'leaf' : 'leaves'}, ${splits} split` },
      html: `<p><span class="eq">The quad tree has ${nodes.length} node${nodes.length > 1 ? 's' : ''}: ${leaves} ${leaves === 1 ? 'leaf' : 'leaves'} and ${splits} split node${splits === 1 ? '' : 's'}</span>, for a grid of ${N * N} cell${N * N > 1 ? 's' : ''}.</p><p>It is correct because every cell lies in exactly one green square, and a square only became a leaf after all of its cells were checked to hold the leaf's value. A square was split only when it was mixed, so no leaf could have been larger.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'construct-quad-tree',
    category: 'Trees',
    title: 'Construct Quad Tree',
    subtitle: 'All the same → leaf; mixed → split into four quarters',
    goal: 'Describe a square grid of 0s and 1s as a tree: one node for an area that is all one value, four smaller areas otherwise.',
    complexity: 'O(n² log n) time · O(log n) call depth',
    idea: 'Turn an n × n grid of 0s and 1s into a quad tree. Storing every cell separately wastes space when big areas share one value. Check a square: if all its cells match it becomes one leaf, otherwise split it into four quarters and build each quarter the same way.',
    insight: both(`all cells equal  <span class="k">→ leaf (isLeaf = true, val = that value)</span>
mixed            <span class="k">→ split node with four children, h = n / 2:</span>
  topLeft (r, c)        topRight (r, c+h)
  bottomLeft (r+h, c)   bottomRight (r+h, c+h)`, `all cells equal  <span class="k">→ leaf (is_leaf = True, val = that value)</span>
mixed            <span class="k">→ split node with four children, h = n // 2:</span>
  top_left (r, c)        top_right (r, c+h)
  bottom_left (r+h, c)   bottom_right (r+h, c+h)`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'one mixed corner (4 × 4)', values: { grid: [[1, 1, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 0, 1]] } },
      { label: 'two mixed corners (4 × 4)', values: { grid: [[1, 0, 1, 1], [0, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 1]] } },
      { label: 'small (2 × 2)', values: { grid: [[0, 1], [1, 0]] } },
      { label: 'all the same (4 × 4)', values: { grid: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the square being examined, and the node just created for it' },
      { tone: 'read', label: 'comparing: the top-left cell and the first cell that differs from it' },
      { tone: 'match', label: 'accepted: a square that is all one value, and its leaf' },
      { tone: 'path', label: 'kept aside: a split node waiting for its four quarters' },
      { tone: 'done', label: 'finished: a split node with all four quarters built' },
      { label: `${SPLIT} = split node (not a leaf) · text under a node = which quarter of its parent` },
    ],
    answerHint: 'The node count grows as the tree is built',
    openAt: 4,
    build,
  });
})();
