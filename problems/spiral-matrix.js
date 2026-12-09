/* Spiral Matrix: read a grid in clockwise spiral order using four shrinking boundaries. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ matrix }, L) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const rows = matrix.length, cols = matrix[0].length;
    if (rows > 4 || cols > 4) throw new Error('The matrix can have at most 4 rows and 4 columns.');
    if (matrix.some(line => line.length !== cols)) throw new Error('Every row needs the same length.');

    const r = recorder(['Walk the spiral']);
    const total = rows * cols;
    const res = [];
    const seen = {};                                /* "r,c" -> 'done' */
    let top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    const rowLabels = Array.from({ length: rows }, (_, i) => String(i));
    const colLabels = Array.from({ length: cols }, (_, i) => String(i));

    const views = (cell, hot) => {
      const marks = { ...seen };
      if (cell) marks[cell] = 'cur';
      const items = Array.from({ length: total }, (_, i) => (i < res.length ? res[i] : ''));
      const rm = {};
      for (let i = 0; i < res.length; i++) rm[i] = 'done';
      if (cell) rm[res.length - 1] = 'cur';
      return [
        { type: 'grid', label: 'matrix', cells: matrix, marks, rowLabels, colLabels },
        { type: 'vars', items: { top, bottom, left, right }, hot: hot || [] },
        { type: 'array', label: 'res: the numbers in spiral order', items, marks: rm },
      ];
    };
    const ans = () => ({ label: 'Spiral so far', text: res.length ? res.join(', ') : '(none)' });

    r.step({
      lines: [1, 2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> list the ${total} number${total === 1 ? '' : 's'} of this ${rows} × ${cols} grid in clockwise spiral order: along the top row, down the right side, back along the bottom, up the left side, then the same again one ring further in.</p>`
        + `<p><b>The plan:</b> remembering every visited cell would need a second grid. Instead keep four boundaries, <code>top</code>, <code>bottom</code>, <code>left</code>, <code>right</code>, that fence in the cells not read yet. Walk one side, then move that side's boundary inward.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the grid is the input, with row numbers on the left and column numbers on top, counted from 0. The chips are the four boundaries: <code>top = ${top}</code> and <code>bottom = ${bottom}</code> are the first and last <b>row</b> not read yet, <code>left = ${left}</code> and <code>right = ${right}</code> the first and last <b>column</b> not read yet. The row <code>res</code> is the answer list, ${L('a <code>List</code> that grows by one number each time <code>add</code> is called', 'a list that grows by one number each time <code>append</code> is called')}. Blue is the cell being read, grey cells are already read.</p>`,
    });

    let sidesWalked = 0, broke = false;
    const span = (word, a, b, sep) => (a === b ? `only ${word} ${a}` : `${word}s ${a}${sep}${b}`);

    /* Walk one side: `cells` is the list of [row, col] in order; then move a boundary inward. */
    const walk = (side, cells, loopLine, moveLine, describe, moveBoundary) => {
      sidesWalked++;
      cells.forEach(([row, col], i) => {
        res.push(matrix[row][col]);
        seen[row + ',' + col] = 'done';
        const v = matrix[row][col];
        r.step({
          lines: [loopLine, loopLine + 1], views: views(row + ',' + col), answer: ans(),
          routine: i >= (sidesWalked === 1 ? 2 : 1), recap: `${side}: added ${v}`,
          html: (i === 0
            ? `<p>${describe} The first cell is <code>matrix[${row}][${col}]</code> = <b>${v}</b>. Add it to <code>res</code>.</p>`
            : `<p>Next cell of the ${side}: <code>matrix[${row}][${col}]</code> = <b>${v}</b>. Add it to <code>res</code>.</p>`)
            + (sidesWalked === 1 && i === 0 ? `<p>The loop variable <code>c</code> is a column number. It runs from <code>left</code> to <code>right</code> while the row stays fixed at <code>top</code>. ${L('A <code>for</code> written without braces repeats just the one statement after it.', '<code>range(left, right + 1)</code> stops one short of its second number, which is why the code adds 1 to reach <code>right</code>.')}</p>` : ''),
        });
      });
      const msg = moveBoundary();
      r.step({
        lines: cells.length ? [moveLine] : [loopLine, moveLine], views: views(null, [msg.name]), answer: ans(),
        html: (cells.length ? '' : `<p>${describe} <span class="rd">${msg.empty}</span> So this loop adds nothing.</p>`)
          + `<p>${msg.text}</p><div class="calc">${msg.calc}</div>`,
      });
    };

    let round = 0;
    while (top <= bottom && left <= right) {
      round++;
      if (round > 1) {
        r.step({
          lines: [5], views: views(null, ['top', 'bottom', 'left', 'right']), answer: ans(),
          html: `<p>One full ring is done. Check the loop test: <code>top = ${top}</code> ≤ <code>bottom = ${bottom}</code> and <code>left = ${left}</code> ≤ <code>right = ${right}</code>. ${L('<code>&amp;&amp;</code> means "and": both hold', 'Both sides of the <code>and</code> hold')}, so unread cells remain inside the fence. Go around again, one ring further in.</p>`,
        });
      }

      let cells = [];
      for (let c = left; c <= right; c++) cells.push([top, c]);
      walk('top row', cells, 6, 8,
        `Walk the <b>top</b> row, row ${top}, left to right: ${span('column', left, right, ' to ')}.`,
        () => { const o = top; top++; return { name: 'top', text: `Row ${o} is completely read, so it must never be visited again. Move <code>top</code> down past it.`, calc: `top = ${o} + 1 = <b>${top}</b>` }; });

      cells = [];
      for (let rr = top; rr <= bottom; rr++) cells.push([rr, right]);
      walk('right column', cells, 9, 11,
        `Walk the <b>right</b> column, column ${right}, top to bottom: ${span('row', top, bottom, ' to ')}.${round === 1 ? ' It starts at the new <code>top</code>, so the corner already read is not read twice.' : ''}`,
        () => { const o = right; const t = top, b = bottom; right--; return { name: 'right', empty: `But <code>top = ${t}</code> is already past <code>bottom = ${b}</code>: there is no row left.`, text: `Column ${o} is ${cells.length ? 'completely read' : 'finished'}. Move <code>right</code> one column to the left.`, calc: `right = ${o} - 1 = <b>${right}</b>` }; });

      if (top > bottom || left > right) {
        r.step({
          lines: [12], views: views(null, top > bottom ? ['top', 'bottom'] : ['left', 'right']), answer: ans(),
          html: `<p>Before turning back, check that something is left. ${L('<code>||</code> means "or". ', '')}`
            + (top > bottom ? `<code>top = ${top}</code> has passed <code>bottom = ${bottom}</code>: no unread row remains.` : `<code>left = ${left}</code> has passed <code>right = ${right}</code>: no unread column remains.`)
            + ` <code>break</code> leaves the loop at once.</p><p>Without this check the walk back would read ${rows === 1 || top > bottom ? 'the same row' : 'the same column'} a second time, in the other direction.</p>`,
        });
        broke = true;
        break;
      }
      if (round === 1) {
        r.step({
          lines: [12], views: views(null, ['top', 'bottom', 'left', 'right']), answer: ans(),
          html: `<p>Before turning back, check that something is left: is <code>top</code> past <code>bottom</code>, or <code>left</code> past <code>right</code>?${L(' (<code>||</code> means "or".)', '')} Here ${top} ≤ ${bottom} and ${left} ≤ ${right}, so there are still unread cells and the walk continues. In a grid with a single row or column this check stops the walk from reading the same cells again on the way back.</p>`,
        });
      }

      cells = [];
      for (let c = right; c >= left; c--) cells.push([bottom, c]);
      walk('bottom row', cells, 13, 15,
        `Walk the <b>bottom</b> row, row ${bottom}, right to left: ${span('column', right, left, ' down to ')}.`,
        () => { const o = bottom; bottom--; return { name: 'bottom', text: `Row ${o} is completely read. Move <code>bottom</code> up one row.`, calc: `bottom = ${o} - 1 = <b>${bottom}</b>` }; });

      cells = [];
      for (let rr = bottom; rr >= top; rr--) cells.push([rr, left]);
      walk('left column', cells, 16, 18,
        `Walk the <b>left</b> column, column ${left}, bottom to top: ${span('row', bottom, top, ' down to ')}.`,
        () => { const o = left; const t = top, b = bottom; left++; return { name: 'left', empty: `But <code>bottom = ${b}</code> is already above <code>top = ${t}</code>: there is no row left between them.`, text: `Column ${o} is ${cells.length ? 'completely read' : 'finished'}. Move <code>left</code> one column to the right.`, calc: `left = ${o} + 1 = <b>${left}</b>` }; });
    }

    Object.keys(seen).forEach(k => { seen[k] = 'match'; });
    const fin = views(null, []);
    fin[2].marks = Object.fromEntries(res.map((_, i) => [i, 'match']));
    r.step({
      lines: broke ? [20] : [5, 20], views: fin, done: true, answer: { label: 'Spiral order', text: res.join(', ') },
      html: `<p>${top > bottom ? `<code>top = ${top}</code> has passed <code>bottom = ${bottom}</code>` : `<code>left = ${left}</code> has passed <code>right = ${right}</code>`}, so the fence is empty and ${broke ? 'the loop has been left' : 'the loop test fails'}.</p>`
        + `<p><span class="eq">Return res: ${res.join(', ')}.</span> It holds all ${total} number${total === 1 ? '' : 's'} because each side was read in full before its boundary moved inward, and a boundary never moves back, so no cell was skipped or read twice.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'spiral-matrix',
    category: 'Math & Geometry',
    title: 'Spiral Matrix',
    subtitle: 'Four boundaries that close in: top, right, bottom, left',
    goal: 'List every number of a grid in clockwise spiral order, starting from the top-left corner.',
    complexity: 'O(rows × cols) time · O(1) extra space',
    idea: 'Read a matrix in a clockwise spiral. Marking visited cells in a second grid works but wastes memory and needs awkward turn logic. Four numbers are enough: the first and last unread row, and the first and last unread column. Read one side of the ring, move that side\'s boundary inward, and repeat until the boundaries cross.',
    insight: both(`<span class="k">unread cells = rows top..bottom, columns left..right</span>
top row →  top++      right column ↓  right--
bottom row ←  bottom--   left column ↑  left++
<span class="k">after two sides, stop if the boundaries have crossed</span>`, `<span class="k">unread cells = rows top..bottom, columns left..right</span>
top row →  top += 1      right column ↓  right -= 1
bottom row ←  bottom -= 1   left column ↑  left += 1
<span class="k">after two sides, stop if the boundaries have crossed</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> spiralOrder(int[][] matrix) {',
        '    List<Integer> res = new ArrayList<>();',
        '    int top = 0, bottom = matrix.length - 1;',
        '    int left = 0, right = matrix[0].length - 1;',
        '    while (top <= bottom && left <= right) {',
        '        for (int c = left; c <= right; c++)',
        '            res.add(matrix[top][c]);',
        '        top++;',
        '        for (int r = top; r <= bottom; r++)',
        '            res.add(matrix[r][right]);',
        '        right--;',
        '        if (top > bottom || left > right) break;',
        '        for (int c = right; c >= left; c--)',
        '            res.add(matrix[bottom][c]);',
        '        bottom--;',
        '        for (int r = bottom; r >= top; r--)',
        '            res.add(matrix[r][left]);',
        '        left++;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    presets: [
      { label: '3 × 4', values: { matrix: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]] } },
      { label: '4 × 4', values: { matrix: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]] } },
      { label: 'one row', values: { matrix: [[3, 1, 4, 1]] } },
      { label: 'one column', values: { matrix: [[2], [7], [1], [8]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the cell being read and added' },
      { tone: 'match', label: 'accepted: the finished spiral order' },
      { tone: 'done', label: 'finished: cells already read' },
      { label: 'chips = the four boundaries of the unread part' },
    ],
    answerHint: 'Grows by one number per cell read',
    openAt: 4,
    build,
  });
})();
