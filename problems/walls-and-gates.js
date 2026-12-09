/* Walls and Gates: multi-source breadth-first search. Every gate starts in the queue, and distances spread outward one step at a time. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static void wallsAndGates(int[][] rooms) {',
    '    int INF = Integer.MAX_VALUE;',
    '    int[][] DIRS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};',
    '    Deque<int[]> queue = new ArrayDeque<>();',
    '    for (int r = 0; r < rooms.length; r++) {',
    '        for (int c = 0; c < rooms[0].length; c++) {',
    '            if (rooms[r][c] == 0) queue.offer(new int[]{r, c});',
    '        }',
    '    }',
    '    while (!queue.isEmpty()) {',
    '        int[] cell = queue.poll();',
    '        int r = cell[0], c = cell[1];',
    '        for (int[] d : DIRS) {',
    '            int nr = r + d[0], nc = c + d[1];',
    '            if (nr < 0 || nr >= rooms.length) continue;',
    '            if (nc < 0 || nc >= rooms[0].length) continue;',
    '            if (rooms[nr][nc] != INF) continue;',
    '            rooms[nr][nc] = rooms[r][c] + 1;',
    '            queue.offer(new int[]{nr, nc});',
    '        }',
    '    }',
    '}',
  ];
  const DIRS = [['up', -1, 0], ['down', 1, 0], ['left', 0, -1], ['right', 0, 1]];
  const INF = 2147483647;

  function build({ rooms }, L) {
    if (!Array.isArray(rooms) || !rooms.length || !Array.isArray(rooms[0]) || !rooms[0].length) throw new Error('The grid needs at least one cell.');
    const m = rooms.length, n = rooms[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (rooms.some(line => line.length !== n || line.some(v => v !== 0 && v !== -1 && v !== INF))) throw new Error('Every cell must be -1 (wall), 0 (gate) or 2147483647 (empty room).');

    const r = recorder(['Collect the gates', 'Spread outward', 'Answer']);
    const g = rooms.map(line => line.slice());
    const queue = [];                                /* [r, c] waiting */
    const polled = {};                               /* "r,c" -> true once taken out of the queue */
    let cur = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;
    const show = v => (v === INF ? '∞' : String(v));

    const views = (extra, hot) => {
      const marks = {};
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === -1) marks[i + ',' + j] = 'dim';
      Object.keys(polled).forEach(k => { marks[k] = 'done'; });
      queue.forEach(([a, b]) => { marks[a + ',' + b] = 'path'; });
      if (cur) marks[cur[0] + ',' + cur[1]] = 'cur';
      Object.assign(marks, extra || {});
      return [
        { type: 'grid', label: 'rooms: 0 = gate, -1 = wall, ∞ = empty room not reached yet', cells: g.map(line => line.map(show)), marks, rowLabels, colLabels },
        { type: 'vars', items: { 'cell (r, c)': cur ? at(cur[0], cur[1]) : '–', 'rooms[r][c]': cur ? g[cur[0]][cur[1]] : '–' }, hot: hot || [] },
        { type: 'array', kind: 'queue', label: 'queue: cells waiting to spread their distance', items: queue.map(([a, b]) => `${at(a, b)} d=${g[a][b]}`),
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
      ];
    };

    const empties = g.reduce((s, line) => s + line.filter(v => v === INF).length, 0);
    r.step({
      lines: [1, 2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> this ${m} × ${n} grid is a floor plan. 0 is a gate, -1 is a wall, and ∞ is an empty room. Write into every empty room the number of steps (up, down, left or right, never through a wall) to its nearest gate.</p>`
        + `<p><b>The plan:</b> searching from each of the ${empties} empty room${empties === 1 ? '' : 's'} for a gate would walk over the same cells again and again. Turn it around: start from all the gates at the same time and spread outward one step at a time. The first time the spreading reaches a room, it came from the nearest gate.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the <b>rooms</b> grid is the input and also where the answers are written. ∞ stands for <code>INF</code>, ${L('the largest <code>int</code> Java has (2147483647), used as "not reached yet"', 'the number 2147483647 (<code>2**31 - 1</code>) that the input puts in every empty room, used as "not reached yet"')}; walls are faded. The <b>queue</b> ${L('is a waiting line', '(a <code>deque</code>, a list that is fast at both ends) is a waiting line')} that is first in, first out: cells join at the back and leave from the front, and <code>d</code> is the distance written in that cell. Cells waiting in the queue are purple in the grid, the cell just taken out is blue, and cells that have finished spreading are grey.</p>`,
    });

    /* Phase 0: the scan that puts every gate into the queue, as one step. */
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 0) queue.push([i, j]);
    const gates = queue.length;
    r.step({
      phase: 0, lines: [5, 6, 7], views: views(),
      html: (gates
        ? `<p>The two loops look at every cell, row by row, and put each gate into the queue: ${queue.map(([a, b]) => at(a, b)).join(', ')}. ${L('<code>queue.offer</code> adds at the back, and <code>new int[]{r, c}</code> is a small two-number array holding a row and a column.', '<code>queue.append</code> adds at the back, and <code>(r, c)</code> is a tuple: a fixed pair of numbers, here a row and a column.')}</p>`
          + (gates > 1 ? `<p>Putting <b>all</b> ${gates} gates in before the search starts is the whole trick. They all sit at distance 0, so they will take turns, and the search grows around every gate at the same speed.</p>` : `<p>There is only one gate, so the search grows around it alone. With several gates, all of them would go in now.</p>`)
        : `<p><span class="no">The two loops look at every cell and find no gate</span>, so nothing is put into the queue.</p>`),
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const inFull = {};
    const hide = (kind, full) => { if (full || !inFull[kind]) { inFull[kind] = true; return false; } return true; };
    let firstPoll = true, saidWhyShortest = false, saidCont = false, saidInf = false, polls = 0, farthest = 0;

    while (queue.length) {
      cur = queue.shift();
      const [row, col] = cur, d = g[row][col];
      polled[row + ',' + col] = true;
      const full = firstPoll;
      firstPoll = false;
      polls++;
      r.step({
        phase: 1, lines: [10, 11, 12], views: views({}, ['cell (r, c)', 'rooms[r][c]']),
        html: full
          ? `<p>The queue is not empty, so take the cell at the front: <code>${L('queue.poll()', 'queue.popleft()')}</code> removes and returns it. It is ${at(row, col)}, ${d === 0 ? 'a gate, at distance 0' : `at distance ${d}`}.</p>`
            + `<p>This way of searching is called <b>breadth-first search (BFS)</b>: handle cells in the order they were found, nearest first, using a queue. Each cell taken out looks at its four neighbours, up, down, left and right, and any empty room among them is one step farther than this cell.</p>`
          : `<p>${L('Poll', 'Take')} the front of the queue: ${at(row, col)}, ${d === 0 ? 'a gate, at distance 0' : `a room at distance ${d} from its nearest gate`}. Any neighbour that still shows ∞ is one step farther, so it gets ${d + 1}.</p>`,
      });
      for (const [name, dr, dc] of DIRS) {
        const nr = row + dr, nc = col + dc, nkey = nr + ',' + nc;
        const lead = `From ${at(row, col)}, look ${name}:`;
        if (!inside(nr, nc)) {
          const saidContinue = saidCont;
          saidCont = true;
          r.step({
            routine: hide('outside', full), recap: 'a neighbour outside the grid: skipped',
            lines: [13, 14, nr < 0 || nr >= m ? 15 : 16], views: views(),
            html: `<p>${lead} ${at(nr, nc)} is outside the grid, so there is nothing to fill.` + (saidContinue ? '' : ` <code>continue</code> means "go on with the next direction".`) + `</p>`,
          });
          continue;
        }
        const v = g[nr][nc];
        if (v !== INF) {
          const kind = v === -1 ? 'wall' : v === 0 ? 'gate' : 'filled';
          const why = kind === 'wall' ? `is a wall (-1). Nobody can walk through it, so it is skipped`
            : kind === 'gate' ? `is a gate (0). It needs no distance, so it is skipped`
              : `already holds ${v}. It was reached earlier, by a path that is at least as short as one through ${at(row, col)} (which would be ${d} + 1 = ${d + 1}), so it is left alone`;
          const saidTest = saidInf;
          saidInf = true;
          r.step({
            routine: hide(kind, full), recap: kind === 'wall' ? 'a wall neighbour: skipped' : kind === 'gate' ? 'a gate neighbour: skipped' : 'a neighbour that already has its distance: skipped',
            lines: [13, 14, 17], views: views({ [nkey]: 'read' }),
            html: `<p>${lead} ${at(nr, nc)} ${why}.` + (saidTest ? '' : ` The test <code>rooms[nr][nc] != INF</code> covers walls, gates and rooms already filled in one go: only a room that still shows ∞ gets written.`) + `</p>`,
          });
          continue;
        }
        g[nr][nc] = d + 1;
        farthest = Math.max(farthest, d + 1);
        queue.push([nr, nc]);
        const note = saidWhyShortest ? '' : `<p>${d + 1} is certain to be the shortest distance for ${at(nr, nc)}: the queue hands out cells in order of distance, so every closer cell had its turn before this one, and none of them reached it.</p>`;
        saidWhyShortest = true;
        r.step({
          routine: !full && repeat('fill', 3), recap: `${at(row, col)} wrote ${d + 1} into ${at(nr, nc)}, which joined the queue`,
          lines: [13, 14, 17, 18, 19], views: views({ [nkey]: 'read' }),
          html: `<p>${lead} ${at(nr, nc)} still shows ∞, an empty room nobody has reached. It is one step from ${at(row, col)}, so write its distance and put it at the back of the queue, where it waits to spread to its own neighbours.</p><div class="calc">rooms[${nr}][${nc}] = rooms[${row}][${col}] + 1 = ${d} + 1 = <b>${d + 1}</b></div>${note}`,
        });
      }
    }

    cur = null;
    const green = {}, left = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      if (g[i][j] > 0 && g[i][j] !== INF) green[i + ',' + j] = 'match';
      if (g[i][j] === INF) { green[i + ',' + j] = 'bad'; left.push(at(i, j)); }
    }
    const filled = Object.values(green).filter(t => t === 'match').length;
    r.step({
      phase: 2, lines: [10], views: views(green), done: true,
      answer: { label: 'Rooms', text: g.map(line => line.map(show).join(' ')).join('  /  ') },
      html: `<p><span class="eq">The queue is empty, so the spreading has reached everything it can: ${filled} room${filled === 1 ? '' : 's'} filled${filled ? `, the farthest ${farthest} step${farthest === 1 ? '' : 's'} from a gate` : ''}.</span>`
        + (left.length ? ` <span class="no">${left.join(', ')} ${left.length === 1 ? 'stays' : 'stay'} at ∞</span>: ${gates ? 'walls cut it off from every gate' : 'there is no gate to reach'}, so the code never touched ${left.length === 1 ? 'it' : 'them'}.` : '')
        + `</p><p>This is correct because the search moved outward from all gates together, one step at a time, so the first number written into a room is its distance to the nearest gate, and it is never overwritten.</p>`,
    });
    return r.finish();
  }

  const F = INF, W = -1;
  AlgoLab.register({
    id: 'walls-and-gates',
    category: 'Graphs',
    title: 'Walls And Gates',
    subtitle: 'Breadth-first search from every gate at once',
    goal: 'Fill every empty room of a floor plan with the number of steps to its nearest gate.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'A grid holds gates (0), walls (-1) and empty rooms (a huge number, INF). Searching for the nearest gate from each room separately repeats the same walk for every room. Instead, put <b>all gates</b> into one queue and spread outward from all of them together with <b>breadth-first search</b>: the first time a room is reached, it was reached from its nearest gate.',
    insight: `<span class="k">the queue hands out cells in order of distance: 0, 0, 1, 1, 1, 2, ...</span>
neighbour is still INF → distance = mine + 1, join the queue
neighbour is a wall, a gate or already filled → skip
<span class="k">a room is written once, and the first write is the shortest</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic (4 × 4), two gates', values: { rooms: [[F, W, 0, F], [F, F, F, W], [F, W, F, W], [0, W, F, F]] } },
      { label: 'one gate in a corridor', values: { rooms: [[0, F, F, F], [W, W, W, F], [F, F, F, F]] } },
      { label: 'a room walled off', values: { rooms: [[0, F, W, F], [F, F, W, W], [F, F, F, 0]] } },
      { label: 'no gate', values: { rooms: [[F, W], [F, F]] } },
    ],
    legend: [
      { tone: 'cur', label: both('working on: the cell just polled from the queue', 'working on: the cell just taken from the front of the queue') },
      { tone: 'read', label: 'looked at: the neighbour being checked' },
      { tone: 'match', label: 'accepted: a room with its final distance' },
      { tone: 'bad', label: 'rejected: a room no gate can reach, left at ∞' },
      { tone: 'path', label: 'remembered: waiting in the queue' },
      { tone: 'done', label: 'finished: has spread to its neighbours' },
      { tone: 'dim', label: 'ruled out: a wall' },
    ],
    answerHint: 'Distances are written into the grid as the search spreads',
    openAt: 5,
    build,
  });
})();
