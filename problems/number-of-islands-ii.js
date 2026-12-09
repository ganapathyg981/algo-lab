/* Number of Islands II: land is added one cell at a time; union-find over cell numbers keeps the island count. Inputs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  const DIRS = [['down', 1, 0], ['up', -1, 0], ['right', 0, 1], ['left', 0, -1]];

  function build({ m, n, positions }, L) {
    const ID = L('id', 'cell'), RA = L('rootA', 'root_a'), RB = L('rootB', 'root_b');
    if (m < 1 || n < 1 || m * n > 12) throw new Error('The grid can have at most 12 cells.');
    if (positions.length > 6) throw new Error('At most 6 positions.');
    if (positions.some(([a, b]) => a < 0 || b < 0 || a >= m || b >= n)) throw new Error('Every position must be inside the grid.');
    const r = recorder(['Add land, join neighbours', 'Answer']);
    const parent = new Array(m * n).fill(-1);
    const result = [];
    let count = 0;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const cellOf = id => [Math.floor(id / n), id % n];
    const key = id => cellOf(id).join(',');
    const walk = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p; };
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { gMarks, pMarks, rMarks, id, rootA, rootB, hot } */
    const views = (o = {}) => [
      { type: 'grid', label: 'grid (a number = land, shown with its cell number; · = water)',
        cells: Array.from({ length: m }, (_, row) => Array.from({ length: n }, (_, col) => (parent[row * n + col] === -1 ? '·' : String(row * n + col)))),
        marks: o.gMarks || {}, rowLabels, colLabels },
      { type: 'array', label: 'parent (index = cell number; -1 = water; a root is its own parent)', items: parent, marks: o.pMarks || {}, showIndex: true },
      { type: 'array', label: 'result (islands after each position)', items: result, marks: o.rMarks || {}, showIndex: false, emptyText: '(empty)' },
      { type: 'vars', items: { count, [ID]: o.id ?? '–', [RA]: o.rootA ?? '–', [RB]: o.rootB ?? '–' }, hot: o.hot || [] },
    ];
    const posText = positions.map(([a, b]) => at(a, b)).join(', ');

    r.step({
      phase: 0, lines: [3, 4, 5, 7, 8], views: views(),
      html: `<p><b>Goal:</b> a ${m} × ${n} grid starts as all water. Land is added one cell at a time, at ${posText || '(no positions)'}. After each addition, report how many islands exist. An island is a group of land cells joined up, down, left or right.</p>`
        + `<p>Recounting the islands from scratch after every addition walks over the whole grid again and again. <b>The plan:</b> keep the islands as groups. A new land cell starts as its own island (count + 1), and every time it touches a different island the two merge (count - 1).</p>`,
    });
    r.step({
      lines: [3, 4, 5, 7, 8], views: views(),
      html: `<p><b>Reading the picture:</b> the <b>grid</b> has row numbers on the left and column numbers on top. Each cell also has one <b>cell number</b>, <code>row × ${n} + column</code>, counting left to right, top to bottom (0 to ${m * n - 1}), so that a cell can be used as ${L('an array index', 'a list index')}.</p>`
        + `<p>The groups are tracked with <b>union-find</b>: every island has one leader cell, its <b>root</b>. <code>parent[x]</code> names the next cell on the way from x to its root, a root is its own parent, and -1 means water. <b>find(x)</b> follows parent links up to the root; <b>union</b> merges two islands by hanging one root under the other. <code>result</code> collects the answers, and the chips show <code>count</code>, ${L('the new cell\'s <code>id</code>', 'the new cell\'s number <code>cell</code>')} and the two roots compared.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let adds = 0, saidUnion = false, saidSame = false, saidWalk = false, saidResult = false;

    positions.forEach(([pr, pc], idx) => {
      const id = pr * n + pc;
      const here = pr + ',' + pc;
      if (parent[id] !== -1) {
        result.push(count);
        r.step({
          phase: 0, lines: [9, 10, 11, 26], views: views({ id, gMarks: { [here]: 'read' }, pMarks: { [id]: 'read' }, rMarks: { [result.length - 1]: 'cur' }, hot: [ID] }),
          html: `<p>Position ${idx + 1}: ${at(pr, pc)}.</p><div class="calc">${ID} = ${pr} × ${n} + ${pc} = <b>${id}</b> &nbsp; parent[${id}] = ${parent[id]}, not -1</div>`
            + `<p><span class="rd">This cell is already land.</span> Adding it again changes nothing, so the whole <code>if</code> block is skipped and <code>result</code> gets the same count again: <b>${count}</b>.</p>`,
        });
        return;
      }
      parent[id] = id; count++; adds++;
      r.step({
        phase: 0, lines: [9, 10, 11, 12, 13], views: views({ id, gMarks: { [here]: 'cur' }, pMarks: { [id]: 'cur' }, hot: [ID, 'count'] }),
        html: `<p>Position ${idx + 1}: ${at(pr, pc)} turns into land.</p><div class="calc">${ID} = ${pr} × ${n} + ${pc} = <b>${id}</b> &nbsp; parent[${id}] = <b>${id}</b> &nbsp; count = ${count - 1} + 1 = <b>${count}</b></div>`
          + (adds === 1
            ? `<p>The cell was water (<code>parent[${id}] == -1</code>). Now it is its own parent, which makes it the root of a new island of one cell. For the moment the code counts it as a separate island; the next steps check its four neighbours and take that back if it touches land.</p>`
            : `<p>It starts as its own island of one cell. Now check its four neighbours: down, up, right, left.</p>`),
      });

      for (const [name, dr, dc] of DIRS) {
        const nr = pr + dr, nc = pc + dc;
        if (nr < 0 || nc < 0 || nr >= m || nc >= n) {
          const quiet = rep('outside', 2);
          r.step({
            lines: [14, 15, 16], routine: quiet || undefined, recap: quiet ? 'a neighbour outside the grid: skipped' : undefined,
            views: views({ id, gMarks: { [here]: 'cur' }, pMarks: { [id]: 'cur' } }),
            html: `<p>From ${at(pr, pc)}, look ${name}: ${at(nr, nc)} is outside the grid, so there is nothing to join: <code>continue</code> skips straight to the next direction.</p>`,
          });
          continue;
        }
        const nb = nr * n + nc, there = nr + ',' + nc;
        if (parent[nb] === -1) {
          const quiet = rep('water', 2);
          r.step({
            lines: [14, 15, 17, 18], routine: quiet || undefined, recap: quiet ? 'a water neighbour: skipped' : undefined,
            views: views({ id, gMarks: { [here]: 'cur', [there]: 'read' }, pMarks: { [id]: 'cur', [nb]: 'read' } }),
            html: `<p>From ${at(pr, pc)}, look ${name}: ${at(nr, nc)} is cell ${nr} × ${n} + ${nc} = ${nb}, and <code>parent[${nb}] = -1</code>. That is water, so <code>continue</code> skips to the next direction.</p>`,
          });
          continue;
        }
        const wa = walk(id), wb = walk(nb), ra = wa[wa.length - 1], rb = wb[wb.length - 1];
        const say = (x, w) => w.length === 1
          ? `find(${x}): parent[${x}] = ${x}, so ${x} is a root`
          : `find(${x}): ${w.join(' → ')}, and parent[${w[w.length - 1]}] = ${w[w.length - 1]}, so the root is ${w[w.length - 1]}`;
        const pm = {};
        wa.concat(wb).forEach(x => { pm[x] = 'read'; });
        const longWalk = (wa.length > 1 || wb.length > 1) && !saidWalk;
        if (longWalk) saidWalk = true;
        const lead = `<p>From ${at(pr, pc)}, look ${name}: ${at(nr, nc)} is cell ${nb}, and it is land. Are cells ${id} and ${nb} already in the same island? Compare their roots.</p>`
          + `<div class="calc">${say(id, wa)}<br>${say(nb, wb)}</div>`
          + (longWalk ? `<p><code>find</code> keeps stepping to the parent while <code>parent[x]</code> is not x itself.</p>` : '');
        if (ra !== rb) {
          parent[ra] = rb; count--;
          r.step({
            lines: [19, 20, 21, 22, 32], views: views({ id, rootA: ra, rootB: rb, gMarks: { [here]: 'cur', [there]: 'read', [key(rb)]: 'read' }, pMarks: { ...pm, [ra]: 'cur' }, hot: [RA, RB, 'count'] }),
            html: lead + `<p><span class="eq">The roots ${ra} and ${rb} differ: two islands touch here, so they merge.</span> ${saidUnion ? '' : `This is the union: only one cell of <code>parent</code> changes, and every cell that used to end at root ${ra} now ends at root ${rb}.`}</p>`
              + `<div class="calc">parent[${ra}] = <b>${rb}</b> &nbsp; count = ${count + 1} - 1 = <b>${count}</b></div>`,
          });
          saidUnion = true;
        } else {
          r.step({
            lines: [19, 20, 32], views: views({ id, rootA: ra, rootB: rb, gMarks: { [here]: 'cur', [there]: 'read' }, pMarks: pm, hot: [RA, RB] }),
            html: lead + `<p><span class="rd">Both roots are ${ra}: the same island.</span> ${saidSame ? 'Nothing to merge.' : `An earlier neighbour already joined the new cell to this island, so merging again would wrongly subtract a second time.`} <code>count</code> stays ${count}.</p>`,
          });
          saidSame = true;
        }
      }

      result.push(count);
      const first = !saidResult;
      saidResult = true;
      r.step({
        lines: [26], views: views({ id, gMarks: { [here]: 'cur' }, rMarks: { [result.length - 1]: 'cur' }, hot: ['count'] }),
        html: `<p>All four neighbours of ${at(pr, pc)} are checked. ${first ? `Write the current count into <code>result</code>: after position ${idx + 1} there ${count === 1 ? 'is' : 'are'} <b>${plural(count, 'island')}</b>.` : `After position ${idx + 1} there ${count === 1 ? 'is' : 'are'} <b>${plural(count, 'island')}</b>, so <code>result</code> gets ${count}.`}</p>`
          + `<div class="calc">result = [${result.join(', ')}]</div>`,
      });
    });

    const roots = [];
    parent.forEach((p, i) => { if (p === i) roots.push(i); });
    r.step({
      phase: 1, lines: [28], done: true, answer: { label: 'Islands after each', text: `[${result.join(', ')}]` },
      views: views({ gMarks: Object.fromEntries(roots.map(x => [key(x), 'match'])), pMarks: Object.fromEntries(roots.map(x => [x, 'match'])),
        rMarks: Object.fromEntries(result.map((_, k) => [k, 'match'])) }),
      html: `<p>${positions.length ? 'Every position has been handled.' : 'There were no positions, so nothing was added.'} <span class="eq">Return [${result.join(', ')}].</span></p>`
        + `<p>${roots.length ? (roots.length === 1 ? 'The green cell is the only root left, so there is one island. ' : `The green cells are the ${roots.length} roots left, one per island. `) : ''}This is correct because <code>count</code> went up by one for each new land cell and down by one each time that cell joined two islands that were separate until then, so it always equalled the number of groups.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'number-of-islands-ii',
    category: 'Graphs',
    title: 'Number of Islands II',
    subtitle: 'Each new land cell is an island until it touches another one',
    goal: 'Report how many islands exist after each new piece of land is added to an all-water grid.',
    complexity: 'O(k · m · n) time as shown · O(m · n) space',
    idea: 'Land cells are added one at a time, and after each one we must say how many islands there are. Running a full island count after every addition repeats the same work over the whole grid. <b>Union-find</b> keeps the islands as groups with one root each: a new cell starts as its own group (count + 1), and for each of its four neighbours that is land in a different group, the two groups are merged (count - 1).',
    insight: both(`<span class="k">k = positions; cell number id = row × n + column</span>
parent[id] == -1        <span class="k">→ water: make it land, count++</span>
find(id) != find(nb)    <span class="k">→ union: parent[rootA] = rootB, count--</span>
find(id) == find(nb)    <span class="k">→ already one island, change nothing</span>
<span class="k">faster versions also shorten the parent chains</span>`, `<span class="k">k = positions; cell number cell = row × n + column</span>
parent[cell] == -1          <span class="k">→ water: make it land, count += 1</span>
find(cell) != find(nb)      <span class="k">→ union: parent[root_a] = root_b, count -= 1</span>
find(cell) == find(nb)      <span class="k">→ already one island, change nothing</span>
<span class="k">faster versions also shorten the parent chains</span>`),
    code: { lang: 'Java', lines: [
      'int[] parent;',
      '',
      'List<Integer> numIslands2(int m, int n, int[][] positions) {',
      '    parent = new int[m * n];',
      '    Arrays.fill(parent, -1);  // -1 = water',
      '    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};',
      '    List<Integer> result = new ArrayList<>();',
      '    int count = 0;',
      '    for (int[] p : positions) {',
      '        int id = p[0] * n + p[1];  // cell number',
      '        if (parent[id] == -1) {  // still water',
      '            parent[id] = id;',
      '            count++;',
      '            for (int[] d : dirs) {',
      '                int r = p[0] + d[0], c = p[1] + d[1];',
      '                if (r < 0 || c < 0 || r >= m || c >= n) continue;',
      '                int nb = r * n + c;',
      '                if (parent[nb] == -1) continue;  // water',
      '                int rootA = find(id), rootB = find(nb);',
      '                if (rootA != rootB) {',
      '                    parent[rootA] = rootB;  // union',
      '                    count--;',
      '                }',
      '            }',
      '        }',
      '        result.add(count);',
      '    }',
      '    return result;',
      '}',
      '',
      'int find(int x) {',
      '    while (parent[x] != x) x = parent[x];',
      '    return x;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'one cell bridges three islands', values: { m: 3, n: 3, positions: [[0, 0], [0, 2], [1, 1], [0, 1], [2, 2]] } },
      { label: 'islands that never touch', values: { m: 3, n: 3, positions: [[0, 0], [0, 1], [1, 2], [2, 1]] } },
      { label: 'closing a ring (2 × 2)', values: { m: 2, n: 2, positions: [[0, 0], [1, 1], [0, 1], [1, 0]] } },
      { label: 'same cell added twice', values: { m: 2, n: 3, positions: [[0, 0], [1, 1], [0, 0], [0, 1]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the land cell just added, the parent or result cell being written' },
      { tone: 'read', label: 'comparing: the neighbour being checked, the parent cells that find reads' },
      { tone: 'match', label: 'accepted: the final answers; one root per island' },
    ],
    answerHint: 'One number is added per position.',
    openAt: 21,
    build,
  });
})();
