/* Rotting Oranges: multi-source breadth-first search, one round of the queue per minute. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int orangesRotting(int[][] grid) {',
    '    int[][] DIRS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};',
    '    Deque<int[]> queue = new ArrayDeque<>();',
    '    int fresh = 0, minutes = 0;',
    '    for (int r = 0; r < grid.length; r++) {',
    '        for (int c = 0; c < grid[0].length; c++) {',
    '            if (grid[r][c] == 2) queue.offer(new int[]{r, c});',
    '            if (grid[r][c] == 1) fresh++;',
    '        }',
    '    }',
    '    while (fresh > 0 && !queue.isEmpty()) {',
    '        int size = queue.size();',
    '        for (int i = 0; i < size; i++) {',
    '            int[] cell = queue.poll();',
    '            for (int[] d : DIRS) {',
    '                int nr = cell[0] + d[0], nc = cell[1] + d[1];',
    '                if (nr < 0 || nr >= grid.length) continue;',
    '                if (nc < 0 || nc >= grid[0].length) continue;',
    '                if (grid[nr][nc] != 1) continue;',
    '                grid[nr][nc] = 2;',
    '                fresh--;',
    '                queue.offer(new int[]{nr, nc});',
    '            }',
    '        }',
    '        minutes++;',
    '    }',
    '    return fresh == 0 ? minutes : -1;',
    '}',
  ];
  const DIRS = [['up', -1, 0], ['down', 1, 0], ['left', 0, -1], ['right', 0, 1]];

  function build({ grid }, L) {
    const TERN = L('fresh == 0 ? minutes : -1', 'minutes if fresh == 0 else -1');
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0]) || !grid[0].length) throw new Error('The grid needs at least one cell.');
    const m = grid.length, n = grid[0].length;
    if (m > 5 || n > 6) throw new Error('The grid can have at most 5 rows and 6 columns.');
    if (grid.some(line => line.length !== n || line.some(v => v !== 0 && v !== 1 && v !== 2))) throw new Error('Every cell must be 0 (empty), 1 (fresh) or 2 (rotten).');

    const r = recorder(['Count and collect', 'Rot minute by minute', 'Answer']);
    const g = grid.map(line => line.slice());
    const queue = [];
    const polled = {};
    const rotAt = {};                                /* "r,c" -> minute in which this orange rotted */
    let cur = null, fresh = 0, minutes = 0, size = null, idx = null;
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    const at = (row, col) => `(${row}, ${col})`;
    const inside = (row, col) => row >= 0 && col >= 0 && row < m && col < n;
    const oranges = k => `${k} orange${k === 1 ? '' : 's'}`;

    const views = (extra, hot) => {
      const marks = {};
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 0) marks[i + ',' + j] = 'dim';
      Object.keys(polled).forEach(k => { marks[k] = 'done'; });
      queue.forEach(([a, b]) => { marks[a + ',' + b] = 'path'; });
      if (cur) marks[cur[0] + ',' + cur[1]] = 'cur';
      Object.assign(marks, extra || {});
      return [
        { type: 'grid', label: 'grid: 0 = empty, 1 = fresh orange, 2 = rotten orange', cells: g.map(line => line.map(String)), marks, rowLabels, colLabels },
        { type: 'vars', items: { fresh, minutes, size: size ?? '–', i: idx ?? '–' }, hot: hot || [] },
        { type: 'array', kind: 'queue', label: 'queue: rotten oranges that have not spread yet', items: queue.map(([a, b]) => at(a, b)),
          marks: Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
      ];
    };
    const ans = () => ({ label: 'Minutes so far', text: minutes });

    r.step({
      lines: [1, 2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> in this ${m} × ${n} grid, 1 is a fresh orange, 2 is a rotten orange and 0 is an empty cell. Every minute, each fresh orange that touches a rotten one (up, down, left or right) turns rotten. Find how many minutes pass until no fresh orange is left, or answer -1 if some orange can never rot.</p>`
        + `<p><b>The plan:</b> rescanning the whole grid every minute to find what rots next is slow. Instead, keep only the oranges that have just turned rotten in a waiting line, and let exactly those spread during the next minute. All rotten oranges start in the line together, so the rot grows from every one of them at the same speed.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>grid</b> is the input, and the code changes a 1 into a 2 when an orange rots; empty cells are faded. The <b>queue</b>${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')} is a waiting line that is first in, first out: cells join at the back and leave from the front. The chips show <code>fresh</code>, how many fresh oranges are left, <code>minutes</code>, the minutes passed, <code>size</code>, how many oranges spread in the current minute, and <code>i</code>, how many of those are done. Oranges waiting in the queue are purple, the one spreading now is blue, and those that have finished spreading are grey.</p>`,
    });

    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      if (g[i][j] === 2) { queue.push([i, j]); rotAt[i + ',' + j] = 0; }
      if (g[i][j] === 1) fresh++;
    }
    const starters = queue.length;
    r.step({
      phase: 0, lines: [5, 6, 7, 8], views: views({}, ['fresh']), answer: ans(),
      html: `<p>The two loops look at every cell, row by row. Each rotten orange goes into the queue ${L('(<code>queue.offer</code> adds at the back, and <code>new int[]{r, c}</code> is a small two-number array holding a row and a column)', '(<code>queue.append</code> adds at the back, and <code>(r, c)</code> is a tuple, a fixed pair of numbers holding a row and a column)')}, and each fresh orange is counted.</p>`
        + `<div class="calc">queue: ${starters ? queue.map(([a, b]) => at(a, b)).join(', ') : 'empty'} · fresh = <b>${fresh}</b></div>`
        + `<p>Counting the fresh ones is how the code will know, at the end, whether every orange was reached.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const inFull = {};
    const hide = (kind, full) => { if (full || !inFull[kind]) { inFull[kind] = true; return false; } return true; };
    let firstPoll = true, saidRound = false, saidCont = false, saidSkip = false, lastRotted = [];

    while (fresh > 0 && queue.length) {
      size = queue.length; idx = null; cur = null;
      const minute = minutes + 1;
      r.step({
        phase: 1, lines: [11, 12], views: views({}, ['size']), answer: ans(),
        html: `<p>${fresh} fresh orange${fresh === 1 ? ' is' : 's are'} left and the queue is not empty, so minute ${minute} begins. The queue holds exactly the oranges that are able to spread during this minute: ${queue.map(([a, b]) => at(a, b)).join(', ')}.</p><div class="calc">size = ${L('queue.size()', 'len(queue)')} = <b>${size}</b></div>`
          + (saidRound ? '' : `<p>The count is taken <b>before</b> anything is removed, because oranges that rot during this minute join the same queue, and they must wait: they only start spreading next minute.</p>`),
      });
      saidRound = true;
      const rotted = [];
      for (idx = 0; idx < size; idx++) {
        cur = queue.shift();
        const [row, col] = cur;
        polled[row + ',' + col] = true;
        const full = firstPoll;
        firstPoll = false;
        r.step({
          routine: !full && idx > 0 && repeat('poll', 2), recap: L(`polled rotten orange ${at(row, col)}`, `took rotten orange ${at(row, col)} from the queue`),
          lines: [13, 14], views: views({}, ['i']), answer: ans(),
          html: full
            ? `<p><code>${L('queue.poll()', 'queue.popleft()')}</code> removes and returns the cell at the front: the rotten orange at ${at(row, col)}, number ${idx + 1} of ${size} in minute ${minute}.</p>`
              + `<p>This way of searching is called <b>breadth-first search (BFS)</b>: handle cells in the order they were found, nearest first, using a queue. The orange now looks at its four neighbours, up, down, left and right, and rots every fresh one among them.</p>`
            : `<p>${L('Poll', 'Take')} the front of the queue: the rotten orange at ${at(row, col)}, number ${idx + 1} of ${size} in minute ${minute}. It rots every fresh neighbour.</p>`,
        });
        for (const [name, dr, dc] of DIRS) {
          const nr = row + dr, nc = col + dc, nkey = nr + ',' + nc;
          const lead = `From ${at(row, col)}, look ${name}:`;
          if (!inside(nr, nc)) {
            const c = saidCont;
            saidCont = true;
            r.step({
              routine: hide('outside', full), recap: 'a neighbour outside the grid: skipped',
              lines: [15, 16, nr < 0 || nr >= m ? 17 : 18], views: views(), answer: ans(),
              html: `<p>${lead} ${at(nr, nc)} is outside the grid, so there is nothing to rot.` + (c ? '' : ` <code>continue</code> means "go on with the next direction".`) + `</p>`,
            });
            continue;
          }
          if (g[nr][nc] !== 1) {
            const kind = g[nr][nc] === 0 ? 'empty' : 'rotten';
            const s = saidSkip;
            saidSkip = true;
            r.step({
              routine: hide(kind, full), recap: kind === 'empty' ? 'an empty neighbour: skipped' : 'a neighbour that is already rotten: skipped',
              lines: [15, 16, 19], views: views({ [nkey]: 'read' }), answer: ans(),
              html: `<p>${lead} ${at(nr, nc)} holds ${g[nr][nc]}, ${kind === 'empty' ? 'an empty cell' : 'an orange that is already rotten'}. Only a fresh orange, a 1, can be rotted, so it is skipped.`
                + (s ? '' : ` <code>!=</code> means "is not equal to".`) + `</p>`,
            });
            continue;
          }
          g[nr][nc] = 2; fresh--; queue.push([nr, nc]); rotAt[nkey] = minute; rotted.push([nr, nc]);
          r.step({
            routine: !full && repeat('rot', 3) && fresh > 0, recap: `${at(row, col)} rotted ${at(nr, nc)}: fresh = ${fresh}`,
            lines: [15, 16, 19, 20, 21, 22], views: views({ [nkey]: 'read' }, ['fresh']), answer: ans(),
            html: `<p>${lead} ${at(nr, nc)} holds 1, a fresh orange. It rots: its cell becomes 2, one fewer orange is fresh, and it joins the back of the queue so that it spreads next minute.</p><div class="calc">grid[${nr}][${nc}] = 2 · fresh = ${fresh + 1} - 1 = <b>${fresh}</b></div>`
              + (fresh === 0 ? `<p><span class="eq">That was the last fresh orange.</span></p>` : ''),
          });
        }
      }
      cur = null; idx = null; size = null;
      minutes++;
      lastRotted = rotted;
      r.step({
        lines: [25], views: views({}, ['minutes']), answer: ans(),
        html: `<p>All oranges that were in the queue when minute ${minute} began have spread, so the minute is over. ${rotted.length ? `It rotted ${rotted.map(([a, b]) => at(a, b)).join(', ')}.` : `<span class="no">It rotted nothing</span>: none of them had a fresh neighbour.`}</p><div class="calc">minutes = ${minutes - 1} + 1 = <b>${minutes}</b> · fresh = ${fresh}</div>`,
      });
    }

    const extra = {};
    let html;
    if (fresh === 0) {
      lastRotted.forEach(([a, b]) => { extra[a + ',' + b] = 'match'; });
      html = (minutes
        ? `<p>The loop stops because <code>fresh</code> is 0: nothing is left to rot${queue.length ? `, so the ${oranges(queue.length)} still in the queue never ${queue.length === 1 ? 'needs' : 'need'} a turn` : ''}. <span class="eq">Every orange is rotten after ${minutes} minute${minutes === 1 ? '' : 's'}.</span> The last to rot ${lastRotted.length === 1 ? 'is' : 'are'} shown in green.</p>`
        : `<p>There is no fresh orange to begin with, so the loop never runs. <span class="eq">The answer is 0 minutes.</span></p>`)
        + `<p><code>${TERN}</code> reads "if fresh is 0, the answer is minutes, otherwise -1". This is correct because every round of the queue is exactly one minute of spreading, and an orange rots in the first round that reaches it, which is the earliest minute it can.</p>`;
    } else {
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (g[i][j] === 1) extra[i + ',' + j] = 'bad';
      const stuck = Object.keys(extra).map(k => '(' + k.replace(',', ', ') + ')');
      html = `<p>The loop stops because the queue is empty: no rotten orange is left that could spread. <span class="no">But <code>fresh</code> is still ${fresh}</span>: ${stuck.join(', ')} ${stuck.length === 1 ? 'has' : 'have'} no path of oranges to a rotten one, so ${stuck.length === 1 ? 'it' : 'they'} can never rot.</p>`
        + `<p><code>${TERN}</code> reads "if fresh is 0, the answer is minutes, otherwise -1", so the answer is -1. This is correct because the rot reached every orange it could, and the count shows that some were never reached.</p>`;
    }
    r.step({
      phase: 2, lines: [27], views: views(extra, fresh === 0 ? ['minutes'] : ['fresh']), done: true,
      answer: { label: 'Minutes', text: fresh === 0 ? minutes : '-1 (some oranges never rot)' },
      html,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'rotting-oranges',
    category: 'Graphs',
    title: 'Rotting Oranges',
    subtitle: 'Breadth-first search from every rotten orange, one round per minute',
    goal: 'Find how many minutes it takes for rot to spread to every orange in a grid, or learn that it never does.',
    complexity: 'O(m × n) time · O(m × n) space',
    idea: 'Each minute, every fresh orange next to a rotten one turns rotten. Rescanning the whole grid for every minute is slow. Put all rotten oranges into one queue and run a <b>breadth-first search</b> from all of them together: one round of the queue is one minute, and a counter of fresh oranges tells at the end whether any were never reached.',
    insight: both(`<span class="k">start of a round: the queue holds the oranges that spread this minute</span>
size = queue.size()   <span class="k">→ poll exactly that many</span>
fresh neighbour → rotten, fresh--, joins the queue for the next minute
<span class="k">end: fresh == 0 → minutes, otherwise -1</span>`, `<span class="k">start of a round: the queue holds the oranges that spread this minute</span>
size = len(queue)     <span class="k">→ popleft exactly that many</span>
fresh neighbour → rotten, fresh -= 1, joins the queue for the next minute
<span class="k">end: fresh == 0 → minutes, otherwise -1</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic (3 × 3)', values: { grid: [[2, 1, 1], [1, 1, 0], [0, 1, 1]] } },
      { label: 'two rotten sources', values: { grid: [[2, 1, 1, 1], [0, 1, 0, 1], [1, 1, 1, 2]] } },
      { label: 'one orange cut off', values: { grid: [[2, 1, 1], [0, 1, 1], [1, 0, 1]] } },
      { label: 'nothing fresh', values: { grid: [[0, 2], [2, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the rotten orange spreading now' },
      { tone: 'read', label: 'looked at: the neighbour being checked' },
      { tone: 'match', label: 'accepted: the last oranges to rot, which set the answer' },
      { tone: 'bad', label: 'rejected: a fresh orange the rot can never reach' },
      { tone: 'path', label: 'remembered: rotten and waiting in the queue' },
      { tone: 'done', label: 'finished: has spread to its neighbours' },
      { tone: 'dim', label: 'ruled out: an empty cell' },
    ],
    answerHint: 'minutes goes up once per round of the queue',
    openAt: 6,
    build,
  });
})();
