/* Kth Smallest Element in a Sorted Matrix: binary search on the value; each guess is checked by a staircase walk that counts the entries <= guess. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ matrix, k }, L) {
    if (!Array.isArray(matrix) || !matrix.length || matrix.some(row => !Array.isArray(row) || row.length !== matrix.length)) throw new Error('The matrix must be square (n rows of n numbers).');
    const n = matrix.length;
    if (n > 4) throw new Error('The matrix can be at most 4 × 4.');
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if ((b && matrix[a][b] < matrix[a][b - 1]) || (a && matrix[a][b] < matrix[a - 1][b])) throw new Error('Every row and every column must be sorted from small to large.');
    }
    if (k < 1 || k > n * n) throw new Error(`k must be between 1 and ${n * n}, the number of entries.`);
    const lo0 = matrix[0][0], hi0 = matrix[n - 1][n - 1];
    if (hi0 - lo0 > 13) throw new Error('Keep the largest and smallest entry at most 13 apart so the row of values fits.');

    const vals = Array.from({ length: hi0 - lo0 + 1 }, (_, i) => lo0 + i);
    const cnt = vals.map(() => '');              /* how many entries are <= that value, once a walk has counted it */
    const at = v => v - lo0;
    const marks = {};                            /* index into vals -> tone */
    const r = recorder(['Set the range', 'Search by value']);
    const rowLabels = Array.from({ length: n }, (_, i) => String(i));
    let lo = null, hi = null, gm = {};
    const nth = v => v + (v % 100 >= 11 && v % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][v % 10] || 'th');
    const countLE = v => matrix.reduce((s, row) => s + row.filter(x => x <= v).length, 0);

    const views = (o = {}) => [
      { type: 'grid', label: 'matrix: every row and every column is sorted', cells: matrix, marks: { ...gm, ...(o.cell || {}) }, rowLabels, colLabels: rowLabels },
      { type: 'array', label: `values the answer could be: ${lo0} to ${hi0} (smallest entry to largest)`, items: vals, showIndex: false, marks: { ...marks, ...(o.extra || {}) },
        pointers: lo == null ? {} : { lo: at(lo), hi: at(hi), mid: o.mid == null ? null : at(o.mid) },
        window: lo == null ? undefined : [at(lo), at(hi)] },
      { type: 'array', label: 'how many entries are less than or equal to this value (filled in as the search counts)', items: cnt, showIndex: false, marks: { ...marks, ...(o.extra || {}) } },
      { type: 'vars', items: { k, lo: lo ?? '–', hi: hi ?? '–', mid: o.mid ?? '–', r: o.r ?? '–', c: o.c ?? '–', count: o.count ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> this ${n} × ${n} matrix holds ${n * n} number${n * n > 1 ? 's' : ''}. Every row is sorted from left to right and every column from top to bottom. Imagine all of them written out in one sorted list, repeats included: find the <b>${nth(k)}</b> number of that list (the ${nth(k)} smallest).</p>`
        + `<p><b>The plan:</b> sorting ${n * n > 1 ? `all ${n * n} numbers` : 'the numbers'} works, but it throws away the order the matrix already has. The trick is to search over <b>values</b>, not positions: guess a value and count how many entries are less than or equal to it. If at least ${k} are, the answer is that value or something smaller; if fewer are, the answer is bigger. Binary search halves the range of values each round, and the sorted rows and columns let one short "staircase" walk do each count.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the grid is the input <code>matrix</code>; <code>r</code> and <code>c</code> will be the row and column the walk is standing on. The row below it is not an input: it is every value from the smallest entry to the largest, and <code>lo</code>, <code>hi</code> and <code>mid</code> will be pointers (markers) under it. The next row records, under each value that gets tested, how many entries are less than or equal to it. The chips show <code>k</code>, the search variables and the running <code>count</code>.</p>`,
    });

    lo = lo0; hi = hi0;
    r.step({
      phase: 0, lines: [3], views: views({ cell: { '0,0': 'read', [`${n - 1},${n - 1}`]: 'read' }, hot: ['lo', 'hi'] }),
      html: `<p>The top-left corner is the smallest entry, because everything else is to its right or below it: <code>lo = ${lo0}</code>. The bottom-right corner is the largest for the same reason: <code>hi = ${hi0}</code>. ${lo0 === hi0 ? `Both are ${lo0}, so that is the only value the answer can be.` : `The answer is some value from ${lo0} to ${hi0}.`}</p>`
        + (lo < hi ? `<p>Not every value in between is in the matrix. That is fine: a guess only has to be a number we can count against.</p>` : ''),
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let firstWalk = true, saidRounding = false, saidYes = false, saidNo = false, saidLE = false, saidGT = false;

    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      gm = {};
      let row = n - 1, col = 0, count = 0;
      r.step({
        phase: 1, lines: [4, 5, 6, 7], views: views({ mid, r: row, c: col, count, cell: { [`${row},${col}`]: 'read' }, extra: { [at(mid)]: 'read' }, hot: ['mid', 'r', 'c', 'count'] }),
        html: `<p>Values ${lo} to ${hi} are still in play. Guess the middle one and count the entries that are less than or equal to it.</p><div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi < 0 ? `(${hi})` : hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (firstWalk
            ? `<p>The count starts at 0 and the walk starts in the <b>bottom-left</b> corner, row ${row}, column 0. From there, going up makes numbers smaller and going right makes them bigger, so each comparison tells us which way to step.</p>`
            : `<p>A new guess needs a new count: back to 0, and back to the bottom-left corner.</p>`),
      });
      firstWalk = false;

      let fresh = true;
      const moves = [];
      while (row >= 0 && col < n) {
        const v = matrix[row][col], key = `${row},${col}`;
        if (v <= mid) {
          const add = row + 1, before = count;
          count += add;
          for (let a = 0; a < row; a++) gm[`${a},${col}`] = 'path';
          const first = !saidLE && row > 0;
          if (first) saidLE = true;
          moves.push(`column ${col}: ${add}`);
          r.step({
            routine: repeat('le') && !fresh && !first, recap: `${v} <= ${mid}: column ${col} added ${add}, count = ${count}`,
            phase: 1, lines: [8, 9, 10, 11], views: views({ mid, r: row, c: col, count, cell: { [key]: 'read' }, extra: { [at(mid)]: 'read' }, hot: ['count'] }),
            html: `<p>Standing on row ${row}, column ${col}: <code>matrix[${row}][${col}] = ${v}</code>, and <span class="eq">${v} &lt;= ${mid}</span>.</p>`
              + (first
                ? `<p>The column is sorted from top to bottom, so everything above this cell is no bigger than ${v}, and so also &lt;= ${mid}. That is rows 0 to ${row} of this column: <code>r + 1</code> entries counted in one go, without looking at them (purple).</p>`
                : row === 0
                  ? `<p>It is in the top row, so nothing is above it: this one cell is all that column ${col} adds.</p>`
                  : `<p>Everything above it in column ${col} is &lt;= ${mid} too: rows 0 to ${row}.</p>`)
              + `<div class="calc">count = ${before} + (${row} + 1) = <b>${count}</b></div>`
              + `<p>Column ${col} is finished${col + 1 < n ? `; step right to column ${col + 1}` : ', and it was the last column'}.</p>`,
          });
          gm[key] = 'path';
          col++;
        } else {
          for (let b = col; b < n; b++) gm[`${row},${b}`] = 'dim';
          const first = !saidGT;
          saidGT = true;
          r.step({
            routine: repeat('gt') && !fresh, recap: `${v} > ${mid}: row ${row} from column ${col} on is too big, moved up`,
            phase: 1, lines: [8, 9, 12, 13], views: views({ mid, r: row, c: col, count, cell: { [key]: 'read' }, extra: { [at(mid)]: 'read' }, hot: ['r'] }),
            html: `<p>Standing on row ${row}, column ${col}: <code>matrix[${row}][${col}] = ${v}</code>, and <span class="no">${v} &gt; ${mid}</span>.</p>`
              + (first
                ? `<p>The row is sorted from left to right, so everything to the right of this cell is bigger still. Nothing more in row ${row} can be counted (faded). Step up to row ${row - 1 >= 0 ? row - 1 : '-1, off the top'}, where the numbers are smaller, and stay in column ${col}.</p>`
                : `<p>The rest of row ${row} is bigger still, so none of it counts. Step up${row - 1 >= 0 ? ` to row ${row - 1}` : ', off the top'}.</p>`),
          });
          row--;
        }
        fresh = false;
      }

      cnt[at(mid)] = count;
      const left = row < 0 ? `went off the top (<code>r = -1</code>)` : `went off the right edge (<code>c = ${n}</code>)`;
      const tally = moves.length ? ` (${moves.join(', ')})` : '';
      if (count >= k) {
        for (let v = mid + 1; v <= hi; v++) marks[at(v)] = 'dim';
        hi = mid;
        const first = !saidYes;
        saidYes = true;
        r.step({
          phase: 1, lines: [15, 16], views: views({ mid, count, extra: { [at(mid)]: 'read' }, hot: ['hi'] }),
          html: `<p>The walk ${left}, so the count is complete: <b>${count}</b> entr${count === 1 ? 'y is' : 'ies are'} &lt;= ${mid}${tally}. The purple cells are exactly those entries.</p>`
            + `<p><span class="eq">${count} &gt;= ${k}</span>, so the ${nth(k)} smallest is among them: it is ${mid} or smaller. ${first ? `Throw away every value above ${mid}, but <b>keep ${mid} itself</b>, because it may be the answer` : `Keep ${mid}, drop everything above it`}: <code>hi = mid = ${mid}</code>.</p>`,
        });
      } else {
        for (let v = lo; v <= mid; v++) marks[at(v)] = 'dim';
        lo = mid + 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [15, 17, 18], views: views({ mid, count, extra: { [at(mid)]: 'read' }, hot: ['lo'] }),
          html: `<p>The walk ${left}, so the count is complete: <b>${count}</b> entr${count === 1 ? 'y is' : 'ies are'} &lt;= ${mid}${tally}.${count ? ' The purple cells are exactly those entries.' : ''}</p>`
            + `<p><span class="no">${count} &lt; ${k}</span>, so the ${nth(k)} smallest is not among them: it is bigger than ${mid}. ${first ? `Throw away ${mid} and every value below it` : `Drop ${mid} and everything below it`}: <code>lo = mid + 1 = ${lo}</code>.</p>`,
        });
      }
    }

    gm = {};
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (matrix[a][b] === lo) gm[`${a},${b}`] = 'match';
    marks[at(lo)] = 'match';
    const here = countLE(lo), below = countLE(lo - 1);
    cnt[at(lo)] = here;
    r.step({
      phase: 1, lines: [21], views: views({ count: here }), done: true, answer: { label: `${nth(k)} smallest`, text: lo },
      html: `<p>${lo0 === hi0 ? 'The smallest and largest entries are the same, so there was nothing to search' : `<code>lo</code> and <code>hi</code> have met, so one value is left`}. <span class="eq">The ${nth(k)} smallest number is ${lo}</span> (green in the matrix).</p>`
        + `<p>This is correct because ${here} entr${here === 1 ? 'y is' : 'ies are'} &lt;= ${lo}, which reaches ${k}, while only ${below} ${below === 1 ? 'is' : 'are'} &lt;= ${lo - 1}, which does not. So position ${k} of the sorted list holds exactly ${lo}${lo0 === hi0 ? '' : `, and that also shows ${lo} really is in the matrix even though the guesses along the way did not have to be`}.</p>`,
    });
    return r.finish();
  }

  const insight = (right, up) => `<span class="k">question asked of each value v:</span>  (entries &lt;= v)  &gt;= k ?     <span class="k">no … no yes … yes, answer = first yes</span>
<span class="k">counting, from the bottom-left corner:</span>
matrix[r][c] &lt;= v  <span class="k">→ whole column above counts too:</span> count += r + 1, ${right}
matrix[r][c] &gt;  v  <span class="k">→ rest of the row is bigger:</span> ${up}`;

  AlgoLab.register({
    id: 'kth-smallest-element-in-a-sorted-matrix',
    category: 'Binary Search',
    title: 'Kth Smallest Element in a Sorted Matrix',
    subtitle: 'Binary search on the value, staircase walk to count',
    goal: 'Find the kth smallest number in a square grid whose rows and columns are each sorted.',
    complexity: 'O(n × log(max − min)) time · O(1) space',
    idea: 'Rows and columns of an n × n matrix are sorted; find the kth smallest entry. Sorting all n² entries ignores that order. Instead binary search over values: for a guess, count the entries that are less than or equal to it with a staircase walk of at most 2n steps from the bottom-left corner. The smallest value whose count reaches k is the answer.',
    insight: both(insight('c++', 'r--'), insight('c += 1', 'r -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int kthSmallest(int[][] matrix, int k) {',
        '    int n = matrix.length;',
        '    int lo = matrix[0][0], hi = matrix[n - 1][n - 1];',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        int count = 0;',
        '        int r = n - 1, c = 0;',
        '        while (r >= 0 && c < n) {',
        '            if (matrix[r][c] <= mid) {',
        '                count += r + 1;',
        '                c++;',
        '            } else {',
        '                r--;',
        '            }',
        '        }',
        '        if (count >= k) {',
        '            hi = mid;',
        '        } else {',
        '            lo = mid + 1;',
        '        }',
        '    }',
        '    return lo;',
        '}',
      ],
    },
    inputs: [
      { id: 'k', label: 'k (1 up to the number of entries)', type: 'int', lo: 1, hi: 16, value: 8 },
    ],
    presets: [
      { label: 'classic, k = 8', values: { matrix: [[1, 5, 9], [10, 11, 13], [12, 13, 14]], k: 8 } },
      { label: 'guesses not in the matrix, k = 6', values: { matrix: [[1, 3, 5], [6, 7, 12], [11, 14, 14]], k: 6 } },
      { label: 'repeats (2 × 2), k = 2', values: { matrix: [[1, 2], [1, 3]], k: 2 } },
      { label: 'single entry', values: { matrix: [[-5]], k: 1 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the cell the walk stands on, and the value being guessed' },
      { tone: 'match', label: 'accepted: the answer' },
      { tone: 'path', label: 'remembered: entries already counted as <= mid' },
      { tone: 'dim', label: 'ruled out: entries bigger than mid, and values that cannot be the answer' },
      { label: 'shaded band = values still in play' },
    ],
    openAt: 4,
    build,
  });
})();
