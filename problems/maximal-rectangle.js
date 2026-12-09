/* Maximal Rectangle: treat every row as the ground of a histogram (heights = unbroken 1s going up from that row),
   then find the largest rectangle in that histogram with a stack of bar indices. */
(function () {
  const { recorder, both } = AlgoLab;
  const MAXR = 3, MAXC = 4;

  function parse(s) {
    const rows = String(s || '').split('/').filter(Boolean);
    if (!rows.length) throw new Error('Matrix: enter at least one row.');
    if (rows.length > MAXR) throw new Error(`Matrix: enter at most ${MAXR} rows.`);
    if (rows.some(x => !/^[01]+$/.test(x))) throw new Error('Matrix: use only 0 and 1, rows separated by /, for example 1101/1111.');
    if (rows.some(x => x.length !== rows[0].length)) throw new Error('Matrix: every row needs the same number of cells.');
    if (rows[0].length > MAXC) throw new Error(`Matrix: enter at most ${MAXC} cells per row.`);
    return rows.map(x => [...x].map(Number));
  }

  function build({ matrix }, L) {
    const M = parse(matrix), R = M.length, C = M[0].length;
    const r = recorder(['Build the heights', 'Largest rectangle on this row']);
    const heights = Array(C).fill(0);
    let stack = [];
    let best = 0, bestRect = null;            /* bestRect = [top row, bottom row, left col, right col] */
    let rowBest = 0;
    let row = null;

    const rectMarks = (rect, tone, into = {}) => {
      if (rect) for (let y = rect[0]; y <= rect[1]; y++) for (let x = rect[2]; x <= rect[3]; x++) into[y + ',' + x] = tone;
      return into;
    };
    const views = (i, o = {}) => {
      const bm = {};
      stack.forEach(k => { bm[k] = 'path'; });
      Object.assign(bm, o.bars || {});
      return [
        { type: 'grid', label: 'matrix', cells: M.map(x => x.map(String)), marks: o.grid || {},
          rowLabels: M.map((_, y) => (y === row ? '→\u00a0row\u00a0' : 'row\u00a0') + y), colLabels: M[0].map((_, x) => String(x)) },
        { type: 'array', kind: 'bars', label: `heights: unbroken 1s going up from ${row == null ? 'the current row' : 'row ' + row}, one bar per column`, items: heights.slice(), marks: bm, pointers: { i }, window: o.window },
        { type: 'vars', items: [['row', row ?? '–'], ['h', o.h ?? '–'], ['height', o.height ?? '–'], ['width', o.width ?? '–'], ['best in this row', o.rowBest ?? '–'], ['best', best]], hot: o.hot || [] },
        { type: 'array', kind: 'stack', label: 'stack: bars whose rectangle can still grow to the right, shortest at the bottom',
          items: stack.map(k => `column ${k}, height ${heights[k]}`), marks: o.stackMarks || {}, emptyText: '(empty)' },
      ];
    };
    /* the cells of the matrix that make up bar c of the current histogram (the single cell when the height is 0) */
    const barCells = c => [Math.min(row, row - heights[c] + 1), row, c, c];

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> this grid of ${R} row${R === 1 ? '' : 's'} and ${C} column${C === 1 ? '' : 's'} holds only 0s and 1s. Find the largest rectangle made of 1s only, and return its area (the number of cells in it).</p>`
        + `<p><b>The plan:</b> trying every top-left and bottom-right corner and checking all cells in between is very slow. Instead, look at one row at a time and treat it as the ground. Above each cell of that row stands a column of unbroken 1s; those columns are the bars of a bar chart (a histogram). The largest rectangle with its bottom edge on this row is the largest rectangle that fits under those bars, and a stack finds that in one pass.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the <b>matrix</b> is the input; an arrow marks the row being used as the ground. <b>heights</b> has one bar per column: how many 1s stand in a row above the ground without a break. It starts as all 0. The pointer <b>i</b> marks the bar being read. The <b>stack</b> (a pile: last in, first out) holds the columns whose rectangle is not measured yet. The chips show the current <code>row</code>, the bar height <code>h</code> at <code>i</code>, the <code>height</code> and <code>width</code> of the rectangle being measured, the best area found on this row, and <code>best</code> overall.</p>`,
    });

    const fn = L('largestRectangle', 'largest_rectangle');
    const shown = { push: 0, pop: 0 };
    let saidTernary = false, saidReset = false, saidGrow = false, saidPop = false, saidEnd = false, saidPush = false, saidCall = false;

    for (row = 0; row < R; row++) {
      const old = heights.slice();
      for (let c = 0; c < C; c++) heights[c] = M[row][c] === 1 ? heights[c] + 1 : 0;
      stack = [];
      rowBest = 0;
      let rowRect = null;
      const gm = {};
      for (let c = 0; c < C; c++) gm[row + ',' + c] = 'cur';
      const hasZero = M[row].includes(0), grew = M[row].some((v, c) => v === 1 && old[c] > 0);
      let note = '';
      if (!saidTernary) {
        saidTernary = true;
        note += `<p>The line <code>${L("row[c] == '1' ? heights[c] + 1 : 0", 'heights[c] + 1 if row[c] == "1" else 0')}</code> is a short if/else: when the cell is 1, the bar grows by one; otherwise the bar becomes 0.</p>`;
      }
      if (hasZero && !saidReset) {
        saidReset = true;
        note += `<p>A 0 resets its bar to 0 however tall it was: a rectangle of 1s standing on this row cannot pass through a 0.</p>`;
      }
      if (grew && !saidGrow) {
        saidGrow = true;
        note += `<p>A 1 on top of an existing bar makes it one taller: the 1s above it are still connected to the new ground.</p>`;
      }
      r.step({
        phase: 0, lines: [4, 5, 6], views: views(null, { grid: gm, hot: ['row'] }),
        answer: row ? { label: 'Best so far', text: best } : undefined,
        html: `<p>Row ${row} becomes the ground: ${M[row].join(' ')}. Update every bar.</p>`
          + `<div class="calc">heights: [${old.join(', ')}] → <b>[${heights.join(', ')}]</b></div>` + note,
      });

      let firstScan = true;
      for (let i = 0; i <= C; i++) {
        const h = i === C ? 0 : heights[i];
        let pops = 0;
        const call = () => {
          if (!firstScan) return '';
          const t = `<p>${saidCall ? `<code>${fn}(heights)</code> starts again for row ${row}, with an empty stack.` : `Now <code>${fn}(heights)</code> is called: a second ${L('method', 'function')} that finds the largest rectangle under these bars. It reads the bars left to right and keeps a stack of columns still waiting to be measured.${L('', ' In Python that stack is a plain list: its end is the top.')}`}</p>`;
          saidCall = true;
          return t;
        };
        while (stack.length && heights[stack[stack.length - 1]] > h) {
          const idx = stack.pop(), height = heights[idx];
          const left = stack.length ? stack[stack.length - 1] + 1 : 0;
          const width = i - left, area = height * width;
          const rect = [row - height + 1, row, left, i - 1];
          const improved = area > rowBest;
          if (improved) { rowBest = area; rowRect = rect; }
          const first = !saidPop;
          saidPop = true;
          shown.pop++;
          let lead;
          if (i === C && !saidEnd) {
            saidEnd = true;
            lead = `<code>i</code> has reached ${C}, one past the last bar. The code pretends there is a bar of height 0 here (<code>h = 0</code>). It is lower than everything, so every bar still on the stack gets measured now. Start with the top: column ${idx}, height ${height}.`;
          } else if (i === C) {
            lead = `Row ${row}, at the pretend bar of height 0 past the end: the top of the stack was column ${idx}, height ${height}. Pop it and measure it.`;
          } else if (pops === 0) {
            lead = `Row ${row}: bar ${i} has height ${h}. The top of the stack was column ${idx}, height ${height}. <b>${height} &gt; ${h}</b>, so a rectangle of height ${height} cannot pass bar ${i}: its right end is now known. Pop it and measure it.`;
          } else {
            lead = `Bar ${i} (height ${h}) is still lower than the next top, column ${idx}, height ${height}. Pop it and measure it too.`;
          }
          const leftWhy = stack.length
            ? `the new top, column ${stack[stack.length - 1]} (height ${heights[stack[stack.length - 1]]}), is the nearest bar on the left that is not taller, so the rectangle starts just after it${heights[stack[stack.length - 1]] === height ? ` (that bar is equally tall, so the full-width rectangle of height ${height} is measured when it is popped)` : ''}`
            : `the stack is empty, so no bar to the left is shorter and the rectangle starts at column 0`;
          const special = i === C && lead.startsWith('<code>i</code>');
          r.step({
            phase: 1, routine: shown.pop > 2 && !improved && !special && !firstScan,
            recap: `row ${row}: column ${idx} measured, ${height} × ${width} = ${area}, not larger than ${rowBest}`,
            lines: pops === 0 ? [16, 17, 18, 19, 20, 21] : [18, 19, 20, 21],
            views: views(i, { h, height, width, rowBest, window: [left, i - 1], grid: rectMarks(rect, 'cur'), bars: { [idx]: 'cur', ...(i < C ? { [i]: 'read' } : {}) }, hot: improved ? ['width', 'best in this row'] : ['width'] }),
            answer: { label: 'Best so far', text: Math.max(best, rowBest) },
            html: `<p>${lead}</p><div class="calc">left = ${left}    width = ${i} − ${left} = ${width}    area = ${height} × ${width} = <b>${area}</b></div>`
              + (first
                ? `<p>Left edge: ${leftWhy}. Right edge: it ends at column ${i - 1}. The shaded bars are that rectangle, and the blue cells in the matrix are the same rectangle seen in the grid: ${height} row${height === 1 ? '' : 's'} tall, ${width} column${width === 1 ? '' : 's'} wide, all 1s.</p>`
                : `<p>Left edge: ${leftWhy}. It ends at column ${i - 1}. The blue cells show it in the matrix.</p>`)
              + `<p>${improved ? `<span class="eq">${area} is the largest area on this row so far.</span>` : `${area} does not beat this row's best, ${rowBest}.`}</p>`,
          });
          pops++;
          firstScan = false;
        }
        if (i === C) break;
        const top = stack.length ? stack[stack.length - 1] : null;
        stack.push(i);
        shown.push++;
        let why;
        if (pops) {
          why = (top == null ? `The stack is empty now, so the popping stops.` : `The top is now column ${top}, height ${heights[top]}, which is not taller than ${h}, so the popping stops.`)
            + (h === 0 ? ` Push column ${i}: its height is 0, so it holds no rectangle; it only marks where rectangles to its right must start.` : ` Push column ${i}: bar ${i} waits for its own right end.`);
        } else if (top == null) {
          why = `Row ${row}: bar ${i} has height ${h}. The stack is empty, so there is nothing to measure. ` + (h === 0 ? `Push column ${i}: its height is 0, so it holds no rectangle; it only marks where rectangles to its right must start.` : `Push column ${i}: this bar waits until a shorter bar shows where its rectangle ends.`);
        } else if (heights[top] === 0) {
          why = `Row ${row}: bar ${i} has height ${h}. The top of the stack is column ${top}, height 0: an empty column, which is not taller than anything, so nothing is measured. Push column ${i}${h === 0 ? '' : `: a rectangle standing on bar ${i} cannot reach left past column ${top}`}.`;
        } else {
          why = `Row ${row}: bar ${i} has height ${h}. The top of the stack is column ${top}, height ${heights[top]}. <b>${heights[top]} ${heights[top] === h ? '=' : '&lt;'} ${h}</b>, so a rectangle of height ${heights[top]} can run on through bar ${i}: its right end is not known yet. Nothing is measured. Push column ${i}.`;
          if (!saidPush) why += ` From bottom to top, the heights on the stack never go down.`;
          saidPush = true;
        }
        const intro = call();
        r.step({
          phase: 1, routine: shown.push > 2 && !firstScan && !intro, recap: `row ${row}: column ${i} (height ${h}) joined the stack`,
          lines: firstScan ? [8, 13, 14, 15, 16, 17, 18, 23] : pops ? [18, 23] : [16, 17, 18, 23],
          views: views(i, { h, rowBest, grid: rectMarks(barCells(i), 'cur'), bars: { [i]: 'cur', ...(top != null ? { [top]: 'read' } : {}) }, stackMarks: { [stack.length - 1]: 'cur', ...(top != null ? { [stack.length - 2]: 'read' } : {}) }, hot: ['h'] }),
          answer: { label: 'Best so far', text: Math.max(best, rowBest) },
          html: `${intro}<p>${why}</p>`,
        });
        firstScan = false;
      }

      stack = [];
      const was = best, up = rowBest > best;
      if (up) { best = rowBest; bestRect = rowRect; }
      r.step({
        phase: 1, lines: [25, 8], views: views(null, { rowBest, grid: rectMarks(bestRect, 'match'), hot: up ? ['best in this row', 'best'] : ['best in this row'] }),
        answer: { label: 'Best so far', text: best },
        html: `<p>Every bar of row ${row} has been measured. <code>${fn}</code> returns ${rowBest}${rowBest === 0 ? ': every bar has height 0, so no rectangle of 1s stands on this row' : `, the largest rectangle with its bottom edge on row ${row}`}.</p>`
          + `<div class="calc">best = max(${was}, ${rowBest}) = <b>${best}</b></div>`
          + `<p>${up ? `<span class="eq">A new overall best: the green cells, ${bestRect[1] - bestRect[0] + 1} row${bestRect[1] === bestRect[0] ? '' : 's'} by ${bestRect[3] - bestRect[2] + 1} column${bestRect[3] === bestRect[2] ? '' : 's'}.</span>` : best ? `That does not beat ${was}, so the overall best stays the green rectangle.` : 'There is still no rectangle of 1s.'}${row < R - 1 ? ` Next, row ${row + 1} becomes the ground.` : ''}</p>`,
      });
    }

    row = null;
    r.step({
      phase: 1, lines: [10], views: views(null, { grid: rectMarks(bestRect, 'match'), hot: ['best'] }), done: true,
      answer: { label: 'Largest area', text: best },
      html: best
        ? `<p><span class="eq">Return ${best}: the largest rectangle of 1s covers rows ${bestRect[0]} to ${bestRect[1]} and columns ${bestRect[2]} to ${bestRect[3]}.</span></p><p>It is correct because every rectangle of 1s has a bottom row, and when that row was the ground the rectangle fitted under the bars, so the histogram search measured one at least as large.</p>`
        : `<p><span class="no">The matrix holds no 1 at all, so there is no rectangle.</span> Return 0.</p><p>It is correct because every bar stayed at height 0 on every row, so nothing was ever measured.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'maximal-rectangle',
    category: 'Stack',
    title: 'Maximal Rectangle',
    subtitle: 'Each row is the ground of a histogram',
    goal: 'Find the area of the largest rectangle that contains only 1s in a grid of 0s and 1s.',
    complexity: 'O(rows × cols) time · O(cols) space',
    idea: 'Given a grid of 0s and 1s, find the largest all-1 rectangle. Checking every pair of corners is far too slow. Go row by row and keep, for each column, how many 1s stand unbroken above the current row. Those numbers form a histogram, and the largest rectangle under a histogram is found in one pass with a stack (the Largest Rectangle In Histogram problem).',
    insight: both(...['cell is 1 ? heights[c] + 1 : 0', 'heights[c] + 1 if cell is 1 else 0'].map(t => `<span class="k">per row:</span> heights[c] = ${t}
<span class="k">then the histogram rule: bar i lower than the top → pop and measure</span>
area = height * (i - left)   <span class="k">left = new top + 1 (0 if empty)</span>
<span class="k">answer = the best area over all rows</span>`)),
    code: {
      lang: 'Java',
      lines: [
        'int maximalRectangle(char[][] matrix) {',
        '    int cols = matrix[0].length, best = 0;',
        '    int[] heights = new int[cols];',
        '    for (char[] row : matrix) {',
        '        for (int c = 0; c < cols; c++) {',
        "            heights[c] = row[c] == '1' ? heights[c] + 1 : 0;",
        '        }',
        '        best = Math.max(best, largestRectangle(heights));',
        '    }',
        '    return best;',
        '}',
        '',
        'int largestRectangle(int[] heights) {',
        '    int n = heights.length, best = 0;',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (int i = 0; i <= n; i++) {',
        '        int h = (i == n) ? 0 : heights[i];',
        '        while (!stack.isEmpty() && heights[stack.peek()] > h) {',
        '            int height = heights[stack.pop()];',
        '            int left = stack.isEmpty() ? 0 : stack.peek() + 1;',
        '            best = Math.max(best, height * (i - left));',
        '        }',
        '        stack.push(i);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'matrix', label: `Rows of 0s and 1s separated by / (up to ${MAXR} rows of ${MAXC})`, type: 'text', max: 14, min: 1, value: '1101/1111/0111' },
    ],
    presets: [
      { label: 'typical', values: { matrix: '1101/1111/0111' } },
      { label: 'a zero splits the best row', values: { matrix: '0110/1101/1111' } },
      { label: 'single row', values: { matrix: '0110' } },
      { label: 'no 1 at all', values: { matrix: '00/00' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the row being added, the bar just pushed, the rectangle being measured' },
      { tone: 'read', label: 'comparing: the bar checked against it' },
      { tone: 'match', label: 'accepted: the largest rectangle found so far' },
      { tone: 'path', label: 'kept aside: bars waiting on the stack' },
      { label: 'shaded band = the rectangle being measured, seen in the histogram' },
    ],
    answerHint: 'The best area so far appears after the first row is measured.',
    openAt: 15,
    build,
  });
})();
