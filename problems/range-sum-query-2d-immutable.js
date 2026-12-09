/* Range Sum Query 2D - Immutable: build a table of 2-D prefix sums once, then answer each rectangle with four look-ups. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ matrix, queries }, L) {
    const S = L('sum', 'self.sum');                 /* the name the code uses for the table */
    if (!Array.isArray(matrix) || !matrix.length || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const m = matrix.length, n = matrix[0].length;
    if (m > 5 || n > 6) throw new Error('The matrix can have at most 5 rows and 6 columns.');
    if (!Array.isArray(queries) || !queries.length || queries.length > 4) throw new Error('Give 1 to 4 queries.');
    queries.forEach(([r1, c1, r2, c2]) => { if (!(r1 >= 0 && r1 <= r2 && r2 < m && c1 >= 0 && c1 <= c2 && c2 < n)) throw new Error('Each query must be a rectangle inside the matrix.'); });

    const r = recorder(['Build the table of sums', 'Answer the queries']);
    const sum = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));
    let made = false;
    const results = queries.map(() => null);
    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const p = v => (v < 0 ? `(${v})` : String(v));
    const at = (a, b) => `(${a}, ${b})`;
    const rect = (r1, c1, r2, c2, tone, into = {}) => { for (let a = r1; a <= r2; a++) for (let b = c1; b <= c2; b++) into[a + ',' + b] = tone; return into; };
    const qName = ([r1, c1, r2, c2]) => `${at(r1, c1)} to ${at(r2, c2)}`;
    const answer = () => (results.some(v => v != null) ? { label: 'Region sums', slots: results.map(v => (v == null ? null : String(v))) } : undefined);

    /* o: mMarks (matrix), sMarks (sum), vars, hot */
    const views = (o = {}) => [
      { type: 'grid', label: 'matrix: the input', cells: matrix, marks: o.mMarks || {},
        rowLabels: matrix.map((_, a) => String(a)), colLabels: matrix[0].map((_, b) => String(b)) },
      { type: 'grid', label: `${S}: ${S}[r][c] = total of the first r rows and first c columns of matrix`,
        cells: sum.map(line => line.map(v => (made ? (v == null ? '' : v) : '–'))), marks: o.sMarks || {},
        rowLabels: sum.map((_, a) => String(a)), colLabels: sum[0].map((_, b) => String(b)) },
      { type: 'vars', items: { r: '–', c: '–', r1: '–', c1: '–', r2: '–', c2: '–', ...(o.vars || {}) }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2, 4], views: views(),
      html: `<p><b>Goal:</b> this ${m} × ${n} matrix never changes, and it will be asked ${queries.length} question${queries.length > 1 ? 's' : ''} of the form "what do the numbers inside this rectangle add up to?". Answer each one fast.</p>`
        + `<p><b>The plan:</b> adding up the cells of the rectangle for every question is slow when rectangles are big and questions are many. The trick: do the adding once, in advance. Store, for every corner, the total of everything above and to the left of it. Any rectangle is then four of those stored totals, combined with plus and minus.</p>`,
    });
    r.step({
      lines: [1, 2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the top table <code>matrix</code> is the input, with rows and columns counted from 0. The bottom table <code>${S}</code> has one extra row and one extra column: <code>${S}[r][c]</code> will hold the total of the first <code>r</code> rows and first <code>c</code> columns of <code>matrix</code>. Such a running total is called a <b>prefix sum</b>. The chips show <code>r</code> and <code>c</code>, the cell being added while the table is built, and later the corners of a question: top-left <code>(r1, c1)</code> and bottom-right <code>(r2, c2)</code>.</p>`,
    });

    /* Phase 0: build */
    made = true;
    for (let a = 0; a <= m; a++) for (let b = 0; b <= n; b++) if (a === 0 || b === 0) sum[a][b] = 0;
    const zeros = { ...rect(0, 0, 0, n, 'done'), ...rect(0, 0, m, 0, 'done') };
    r.step({
      phase: 0, lines: [5, 6], views: views({ sMarks: zeros }),
      html: `<p>Create <code>${S}</code> with ${m + 1} rows and ${n + 1} columns. ${L('Java fills a new <code>int</code> table with zeros.', 'The code fills it with zeros: <code>[0] * (n + 1)</code> makes one row of zeros, and it is made once for each of the ' + (m + 1) + ' rows.')} Row 0 and column 0 stay 0 for good: "the first 0 rows" or "the first 0 columns" contain no cells, so their total is 0.</p>`
        + `<p>That border of zeros is there on purpose. It lets cells on the top and left edge use the same formula as every other cell, with no special cases. The price is a shift by one: the total that ends at <code>matrix[r][c]</code> is stored in <code>${S}[r + 1][c + 1]</code>.</p>`,
    });

    let saidRule = false;
    for (let a = 0; a < m; a++) {
      for (let b = 0; b < n; b++) {
        const v = matrix[a][b], up = sum[a][b + 1], left = sum[a + 1][b], diag = sum[a][b];
        const val = v + up + left - diag;
        sum[a + 1][b + 1] = val;
        const inner = a > 0 && b > 0;
        const firstInner = inner && !saidRule;
        if (firstInner) saidRule = true;
        const last = a === m - 1 && b === n - 1;
        const routine = !firstInner && !last && b !== 0 && repeat(inner ? 'inner' : 'edge', 2);
        r.step({
          phase: 0, lines: [7, 8, 9, 10, 11], routine, recap: `${S}[${a + 1}][${b + 1}] = ${p(v)} + ${p(up)} + ${p(left)} - ${p(diag)} = ${val}`,
          views: views({
            mMarks: { [a + ',' + b]: 'cur' },
            sMarks: { [(a + 1) + ',' + (b + 1)]: 'cur', [a + ',' + (b + 1)]: 'read', [(a + 1) + ',' + b]: 'read', [a + ',' + b]: 'read' },
            vars: { r: a, c: b }, hot: b === 0 ? ['r', 'c'] : ['c'],
          }),
          html: (a === 0 && b === 0
            ? `<p>Start with <code>matrix[0][0] = ${v}</code>. Its total goes into <code>${S}[1][1]</code> (blue). The formula reads three neighbours that are already filled (amber): the cell above, the cell on the left, and the one diagonally up-left. Here all three are border zeros, so the total is just ${v}.</p>`
            : firstInner
              ? `<p><code>matrix[${a}][${b}] = ${v}</code> is the first cell with real numbers on all sides. <code>${S}[${a + 1}][${b + 1}]</code> must be the total of rows 0..${a}, columns 0..${b}. The cell above, ${up}, covers everything except the last row. The cell on the left, ${left}, covers everything except the last column. Add both and the block they share, ${diag} (diagonally up-left), has been counted <b>twice</b>, so subtract it once. Then add the new cell itself, ${v}.</p>`
              : `<p>${b === 0 ? `Row ${a} begins. ` : ''}<code>matrix[${a}][${b}] = ${v}</code>. Total up to here = this cell + the total above (${up}) + the total on the left (${left}) - the block both of them counted (${diag}).</p>`)
            + `<div class="calc">${S}[${a + 1}][${b + 1}] = matrix[${a}][${b}] + ${S}[${a}][${b + 1}] + ${S}[${a + 1}][${b}] - ${S}[${a}][${b}]</div>`
            + `<div class="calc">           = ${p(v)} + ${p(up)} + ${p(left)} - ${p(diag)} = <b>${val}</b></div>`,
        });
      }
    }

    /* Phase 1: queries */
    let saidEdge = false;
    queries.forEach((q, qi) => {
      const [r1, c1, r2, c2] = q;
      const whole = sum[r2 + 1][c2 + 1], top = sum[r1][c2 + 1], left = sum[r2 + 1][c1], corner = sum[r1][c1];
      const res = whole - top - left + corner;
      const vars = { r1, c1, r2, c2 };
      const region = () => rect(r1, c1, r2, c2, 'cur');
      const kW = (r2 + 1) + ',' + (c2 + 1), kT = r1 + ',' + (c2 + 1), kL = (r2 + 1) + ',' + c1, kC = r1 + ',' + c1;
      const edge = (r1 === 0 || c1 === 0) && !saidEdge;
      if (edge) saidEdge = true;
      const routine = qi >= 2 && !edge;
      const cells = (r2 - r1 + 1) * (c2 - c1 + 1);

      r.step({
        phase: 1, lines: [16], answer: answer(), views: views({ mMarks: region(), vars, hot: ['r1', 'c1', 'r2', 'c2'] }),
        html: (qi === 0 ? `<p>The table is full, and building it was the only slow part. Now the questions.</p>` : '')
          + `<p><b>Question ${qi + 1}:</b> <code>${L('sumRegion', 'sum_region')}(${r1}, ${c1}, ${r2}, ${c2})</code> asks for the total of the blue rectangle, from ${at(r1, c1)} in the top-left to ${at(r2, c2)} in the bottom-right: ${cells} cell${cells > 1 ? 's' : ''}. ${qi === 0 ? 'Instead of adding them, it will be cut out of four stored totals.' : 'Same four look-ups as before.'}</p>`,
      });

      r.step({
        phase: 1, lines: [17], routine, recap: `whole block down to ${at(r2, c2)}: ${S}[${r2 + 1}][${c2 + 1}] = ${whole}`, answer: answer(),
        views: views({ mMarks: { ...rect(0, 0, r2, c2, 'read'), ...region() }, sMarks: { [kW]: 'read' }, vars }),
        html: `<p><b>1. The whole block.</b> <code>${S}[${r2 + 1}][${c2 + 1}]</code> is the total of everything from the top-left corner of the matrix down to ${at(r2, c2)}: the blue rectangle plus the amber cells around it. It is too much; the amber part has to come off.</p>`
          + `<div class="calc">whole = ${S}[r2 + 1][c2 + 1] = ${S}[${r2 + 1}][${c2 + 1}] = <b>${whole}</b></div>`,
      });

      r.step({
        phase: 1, lines: [17], routine, recap: `strip above the rectangle: ${S}[${r1}][${c2 + 1}] = ${top}`, answer: answer(),
        views: views({ mMarks: { ...(r1 > 0 ? rect(0, 0, r1 - 1, c2, 'read') : {}), ...region() }, sMarks: { [kW]: 'done', [kT]: 'read' }, vars }),
        html: (r1 > 0
          ? `<p><b>2. Take off the strip above.</b> The rows above the rectangle, rows 0..${r1 - 1} across columns 0..${c2} (amber), are not wanted. Their total is already stored in <code>${S}[${r1}][${c2 + 1}]</code>.</p>`
          : `<p><b>2. Take off the strip above.</b> The rectangle starts in row 0, so there are no rows above it. The look-up lands on the border, <code>${S}[0][${c2 + 1}]</code>, which is 0. This is the special case the zero border takes care of.</p>`)
          + `<div class="calc">top = ${S}[r1][c2 + 1] = ${S}[${r1}][${c2 + 1}] = <b>${top}</b></div>`,
      });

      r.step({
        phase: 1, lines: [18], routine, recap: `strip left of the rectangle: ${S}[${r2 + 1}][${c1}] = ${left}`, answer: answer(),
        views: views({ mMarks: { ...(c1 > 0 ? rect(0, 0, r2, c1 - 1, 'read') : {}), ...region() }, sMarks: { [kW]: 'done', [kT]: 'done', [kL]: 'read' }, vars }),
        html: (c1 > 0
          ? `<p><b>3. Take off the strip on the left.</b> The columns left of the rectangle, columns 0..${c1 - 1} down to row ${r2} (amber), are not wanted either. Their total is <code>${S}[${r2 + 1}][${c1}]</code>.</p>`
          : `<p><b>3. Take off the strip on the left.</b> The rectangle starts in column 0, so nothing is to its left. The look-up lands on the border, <code>${S}[${r2 + 1}][0]</code>, which is 0.</p>`)
          + `<div class="calc">left = ${S}[r2 + 1][c1] = ${S}[${r2 + 1}][${c1}] = <b>${left}</b></div>`,
      });

      r.step({
        phase: 1, lines: [18], routine, recap: `corner taken off twice: ${S}[${r1}][${c1}] = ${corner}`, answer: answer(),
        views: views({ mMarks: { ...(r1 > 0 && c1 > 0 ? rect(0, 0, r1 - 1, c1 - 1, 'read') : {}), ...region() }, sMarks: { [kW]: 'done', [kT]: 'done', [kL]: 'done', [kC]: 'read' }, vars }),
        html: (r1 > 0 && c1 > 0
          ? `<p><b>4. Give back the corner.</b> The amber block in the top-left, rows 0..${r1 - 1} and columns 0..${c1 - 1}, lies in the strip above <b>and</b> in the strip on the left. So it was taken off twice. Add it back once: it is <code>${S}[${r1}][${c1}]</code>.</p>`
          : `<p><b>4. Give back the corner.</b> The block that lies in both strips would have been taken off twice, so the formula adds it back. Here ${r1 === 0 && c1 === 0 ? 'both strips are' : 'one of the strips is'} empty, so the shared block is empty as well: <code>${S}[${r1}][${c1}]</code> is a border zero.</p>`)
          + `<div class="calc">corner = ${S}[r1][c1] = ${S}[${r1}][${c1}] = <b>${corner}</b></div>`,
      });

      results[qi] = res;
      const direct = [];
      for (let a = r1; a <= r2; a++) for (let b = c1; b <= c2; b++) direct.push(p(matrix[a][b]));
      r.step({
        phase: 1, lines: [17, 18], answer: answer(),
        views: views({ mMarks: rect(r1, c1, r2, c2, 'match'), sMarks: { [kW]: 'read', [kT]: 'read', [kL]: 'read', [kC]: 'read' }, vars }),
        html: `<p>Put the four look-ups together (amber cells of <code>${S}</code>): the whole block, minus the strip above, minus the strip on the left, plus the corner that was taken off twice.</p>`
          + `<div class="calc">whole - top - left + corner = ${p(whole)} - ${p(top)} - ${p(left)} + ${p(corner)} = <b>${res}</b></div>`
          + `<p><span class="eq">The rectangle ${qName(q)} adds up to ${res}.</span> ${direct.length <= 9 ? `Check by hand: ${direct.join(' + ')} = ${res}. ` : ''}${qi === 0 ? `Four look-ups, however large the rectangle is.` : ''}</p>`,
      });
    });

    r.step({
      phase: 1, lines: [17, 18], done: true, answer: { label: 'Region sums', text: results.join(', ') },
      views: views(),
      html: `<p><span class="eq">All ${queries.length} question${queries.length > 1 ? 's are' : ' is'} answered: ${results.join(', ')}.</span></p>`
        + `<p>This is correct because the whole block minus the strip above minus the strip on the left removes everything outside the rectangle, and adding the corner back repairs the one block that was removed twice. The table was built once; after that each answer costs four look-ups.</p>`,
    });
    return r.finish();
  }

  const insight = S => `<span class="k">${S}[r][c] = total of the first r rows and first c columns</span>
build: ${S}[r+1][c+1] = matrix[r][c] + ${S}[r][c+1]
                     + ${S}[r+1][c] - ${S}[r][c]
query: ${S}[r2+1][c2+1] - ${S}[r1][c2+1] - ${S}[r2+1][c1] + ${S}[r1][c1]
       <span class="k">whole - strip above - strip left + corner (removed twice)</span>`;
  const classic = [[3, 0, 1, 4, 2], [5, 6, 3, 2, 1], [1, 2, 0, 1, 5], [4, 1, 0, 1, 7], [1, 0, 3, 0, 5]];
  AlgoLab.register({
    id: 'range-sum-query-2d-immutable',
    category: 'Arrays & Hashing',
    title: 'Range Sum Query 2D Immutable',
    subtitle: 'Prefix sums in two dimensions: any rectangle from four look-ups',
    goal: 'Answer many "what is the total inside this rectangle?" questions about a matrix that never changes.',
    complexity: 'O(m × n) to build · O(1) per query',
    idea: 'A matrix is fixed and many rectangles will be asked about. Adding up the cells of each rectangle again and again is slow. Instead store, once, the total of everything above and to the left of every corner (a prefix sum). A rectangle is then the whole block down to its bottom-right corner, minus the strip above it, minus the strip left of it, plus the corner block that was subtracted twice.',
    insight: both(insight('sum'), insight('self.sum')),
    code: {
      lang: 'Java',
      lines: [
        'class NumMatrix {',
        '    int[][] sum;',
        '',
        '    NumMatrix(int[][] matrix) {',
        '        int m = matrix.length, n = matrix[0].length;',
        '        sum = new int[m + 1][n + 1];',
        '        for (int r = 0; r < m; r++) {',
        '            for (int c = 0; c < n; c++) {',
        '                sum[r + 1][c + 1] = matrix[r][c]',
        '                        + sum[r][c + 1] + sum[r + 1][c]',
        '                        - sum[r][c];',
        '            }',
        '        }',
        '    }',
        '',
        '    int sumRegion(int r1, int c1, int r2, int c2) {',
        '        return sum[r2 + 1][c2 + 1] - sum[r1][c2 + 1]',
        '                - sum[r2 + 1][c1] + sum[r1][c1];',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'classic 5 × 5, three queries', values: { matrix: classic, queries: [[2, 1, 4, 3], [1, 1, 2, 2], [1, 2, 2, 4]] } },
      { label: 'rectangles on the top and left edge', values: { matrix: [[2, 7, 1, 4], [5, 3, 8, 6], [9, 1, 2, 3]], queries: [[0, 1, 1, 2], [1, 0, 2, 1], [0, 0, 2, 3]] } },
      { label: 'negative numbers', values: { matrix: [[4, -2, 3], [-1, 5, -6], [2, -3, 1]], queries: [[1, 1, 2, 2], [0, 0, 1, 1]] } },
      { label: 'single row, single cell', values: { matrix: [[5, 1, 8, 2, 6]], queries: [[0, 1, 0, 3], [0, 4, 0, 4]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written, or the rectangle being asked about' },
      { tone: 'read', label: 'looked at to decide: stored totals being read, and the block of the matrix each one covers' },
      { tone: 'match', label: 'accepted: the rectangle whose total is now known' },
      { tone: 'done', label: 'finished: the zero border, and look-ups already made for this question' },
    ],
    answerHint: 'One total per question',
    openAt: 9,
    build,
  });
})();
