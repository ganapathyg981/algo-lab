/* Max Sum of Rectangle No Larger Than K: fix two columns, squash them into row sums, then find the best run of rows <= k with prefix sums and a sorted set. */
(function () {
  const { recorder } = AlgoLab;

  function build({ matrix, k }) {
    if (!Array.isArray(matrix) || !matrix.length || !Array.isArray(matrix[0]) || !matrix[0].length) throw new Error('The matrix needs at least one cell.');
    const m = matrix.length, n = matrix[0].length;
    if (m > 3 || n > 3) throw new Error('The matrix can be at most 3 × 3.');
    if (matrix.some(row => row.length !== n || row.some(v => !Number.isInteger(v)))) throw new Error('Every row needs the same length and whole numbers.');
    if (Math.min(...matrix.flat()) > k) throw new Error(`No rectangle has a sum of ${k} or less: every single cell is already bigger. Pick a larger k.`);

    const r = recorder(['The idea', 'Squash columns into row sums', 'Best run of rows']);
    const rowLabels = Array.from({ length: m }, (_, i) => String(i));
    const colLabels = Array.from({ length: n }, (_, i) => String(i));
    let rowSum = null, seen = [], best = -Infinity, bestRect = null;
    const neg = v => (v < 0 ? `(${v})` : `${v}`);
    const cols = (a, b) => (a === b ? `column ${a}` : `columns ${a} to ${b}`);
    const rows = (a, b) => (a === b ? `row ${a}` : `rows ${a} to ${b}`);
    const rect = (top, bot, left, right, tone, into = {}) => {
      for (let a = top; a <= bot; a++) for (let b = left; b <= right; b++) into[`${a},${b}`] = tone;
      return into;
    };

    const views = (o = {}) => [
      { type: 'grid', label: 'matrix', cells: matrix, marks: o.gm || {}, rowLabels, colLabels },
      { type: 'array', label: 'rowSum: each row added up across the chosen columns', items: rowSum || matrix.map(() => ''), marks: o.rm || {}, pointers: { r: o.r ?? null } },
      { type: 'array', label: 'seen: running totals met so far for these columns, smallest first (a TreeSet)', items: seen, marks: o.sm || {}, showIndex: false, emptyText: '(empty)' },
      { type: 'vars', items: { k, left: o.left ?? '–', right: o.right ?? '–', prefix: o.prefix ?? '–', 'prefix - k': o.target ?? '–', need: o.need ?? '–', best: best === -Infinity ? 'none yet' : best }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> pick a rectangle of neighbouring cells in this ${m} × ${n} matrix. Its sum must be <b>at most k = ${k}</b>, and among all such rectangles we want the <b>largest</b> sum.</p>`
        + `<p><b>The plan:</b> adding up every rectangle cell by cell is very slow, and because of negative numbers a bigger rectangle is not always a bigger sum, so no simple shortcut works. The trick has two parts. First fix a left and a right column: that turns the 2-D problem into a 1-D list of row sums. Then, in that list, find the best run of rows with running totals and a set that is kept sorted.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the grid is the input <code>matrix</code>. <code>rowSum</code> has one cell per row: the total of that row between the chosen columns, with <code>r</code> marking the row being added. <code>seen</code> is a sorted collection of running totals. The chips show <code>k</code>, the chosen columns <code>left</code> and <code>right</code>, the running total <code>prefix</code>, the value <code>prefix - k</code> that is looked up, the lookup's result <code>need</code>, and <code>best</code>, the best sum so far.</p>`,
    });
    r.step({
      phase: 0, lines: [3], views: views({ hot: ['best'] }),
      html: `<p><b>The idea, in three moves</b>, before any code runs.</p>`
        + `<p><b>1. Squash.</b> Every rectangle has a left column, a right column, a top row and a bottom row. Fix the two columns. Add each row up between them: one number per row. Now a rectangle is just a <b>run of neighbouring rows</b> in that short list, and its sum is the sum of the run.</p>`
        + `<p><b>2. Running totals.</b> Walk down the list keeping <code>prefix</code>, the total from the top row to here. The sum of a run is <code>prefix</code> now minus <code>prefix</code> just before the run began.</p>`
        + `<p><b>3. Sorted lookup.</b> We need "now minus earlier" to be at most ${k} and as large as possible. So the earlier total must be at least <code>prefix - ${neg(k)}</code>, and the <b>smallest</b> such one gives the largest sum. A sorted set hands that over in one question.</p>`
        + `<p><code>best</code> starts at <code>Integer.MIN_VALUE</code>, the smallest <code>int</code> there is, meaning "nothing found yet".</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let pair = 0, saidStrip = false, saidCeil = false, saidNone = false, saidDup = false;

    for (let left = 0; left < n; left++) {
      rowSum = matrix.map(() => 0);
      for (let right = left; right < n; right++) {
        const old = rowSum.slice();
        for (let a = 0; a < m; a++) rowSum[a] += matrix[a][right];
        seen = [0];
        const prefixes = [0];                    /* prefixes[t] = total of rowSum[0..t-1] */
        let prefix = 0;
        const strip = () => rect(0, m - 1, left, right, 'cur');
        const firstStrip = !saidStrip;
        saidStrip = true;
        r.step({
          phase: 1, lines: right === left ? [4, 5, 6, 7, 8, 10, 11, 12] : [6, 7, 8, 10, 11, 12],
          views: views({ left, right, prefix: 0, gm: strip(), rm: Object.fromEntries(rowSum.map((_, a) => [a, 'cur'])), sm: { 0: 'cur' }, hot: ['left', 'right'] }),
          html: (right === left
            ? `<p>${left === 0 ? 'Start with' : `Every strip starting at column ${left - 1} is done. Move on:`} <code>left = ${left}</code>, <code>right = ${right}</code>: the strip is ${cols(left, right)} alone (blue). <code>rowSum</code> starts from zeros and takes in that column.</p>`
            : `<p>Widen the strip by one column: <code>right = ${right}</code>, so it now covers ${cols(left, right)} (blue). Each row sum just takes in the new column's number; nothing is added up from scratch.</p>`)
            + rowSum.map((v, a) => `<div class="calc">rowSum[${a}] = ${old[a]} + ${neg(matrix[a][right])} = <b>${v}</b></div>`).join('')
            + (firstStrip
              ? `<p>From here on, a rectangle that uses exactly ${cols(left, right)} is a run of neighbouring cells in <code>rowSum</code>.</p><p>For the walk down the rows, <code>prefix</code> (the running total from the top) starts at 0, and <code>seen</code> starts holding just that 0. The 0 stands for "no rows taken yet"; it is what lets a run begin at the very top row.</p>`
              : `<p>New strip, new walk: <code>prefix = 0</code> and <code>seen</code> holds just 0 again.</p>`),
        });

        for (let a = 0; a < m; a++) {
          const s = rowSum[a], before = prefix;
          prefix += s;
          const target = prefix - k;
          const need = seen.find(v => v >= target);          /* seen is sorted, so this is ceiling(target) */
          const seenBefore = seen.slice();
          let gm = strip(), rm = { [a]: 'cur' }, html, kind, improved = false, recap;
          const head = `<p>${cols(left, right)[0].toUpperCase() + cols(left, right).slice(1)}, row ${a}: add its row sum to the running total, then look for the best run of rows that <b>ends at row ${a}</b>.</p>`
            + `<div class="calc">prefix = ${before} + ${neg(s)} = <b>${prefix}</b>,  prefix - k = ${prefix} - ${neg(k)} = <b>${target}</b></div>`;
          const firstCeil = !saidCeil;
          saidCeil = true;
          const ceilNote = firstCeil
            ? `<p>A run ending here sums to ${prefix} minus an earlier total. For that to be at most ${k}, the earlier total must be <b>at least ${target}</b>; the smaller it is, the larger the sum. <code>seen.ceiling(${target})</code> asks the set for exactly that: its smallest number that is at least ${target}.</p>`
              + `<p>A <code>TreeSet</code> is a set that keeps its numbers in sorted order, so it can answer <code>ceiling</code> by halving its way down, the same idea as binary search. It answers <code>null</code> ("nothing") if no number is big enough. The type <code>Integer</code>, unlike <code>int</code>, is allowed to hold <code>null</code>.</p>`
            : '';
          if (need === undefined) {
            kind = 'none';
            const first = !saidNone;
            saidNone = true;
            recap = `${cols(left, right)}, row ${a}: prefix ${prefix}, nothing in seen is at least ${target}, no run fits`;
            html = head + ceilNote
              + `<p><span class="no">seen = {${seenBefore.join(', ')}} holds nothing that is at least ${target}</span>, so <code>need</code> is <code>null</code>. ${first ? `Every run of rows ending at row ${a} in this strip adds up to more than ${k}. Nothing to record.` : `No run ending at row ${a} fits under ${k}.`}</p>`;
          } else {
            const top = prefixes.lastIndexOf(need), cand = prefix - need;
            improved = cand > best;
            kind = 'nobetter';
            const tone = improved ? 'match' : 'read';
            gm = rect(top, a, left, right, tone, gm);
            for (let t = top; t <= a; t++) rm[t] = tone;
            recap = `${cols(left, right)}, ${rows(top, a)}: sum ${cand}, no better than ${best}`;
            html = head + ceilNote
              + `<div class="calc">need = seen.ceiling(${target}) = <b>${need}</b>   <span class="k">seen = {${seenBefore.join(', ')}}</span></div>`
              + `<div class="calc">prefix - need = ${prefix} - ${neg(need)} = <b>${cand}</b>  &lt;= ${k}</div>`
              + `<p>${need === 0 && top === 0 ? `The total ${need} is the "no rows yet" entry, so the run starts at the top` : `The total ${need} was reached just after row ${top - 1}, so the run starts at row ${top}`}: it is ${rows(top, a)} of ${cols(left, right)}, with sum ${cand}. `
              + (improved
                ? `<span class="eq">${best === -Infinity ? 'It is the first rectangle that fits' : `${cand} beats ${best}`}: <code>best = ${cand}</code></span> (green).</p>`
                : `It does not beat <code>best = ${best}</code> (<code>Math.max</code> keeps the larger of the two).</p>`);
            if (improved) { best = cand; bestRect = { top, bot: a, left, right }; }
          }
          const dup = seen.includes(prefix);
          if (!dup) { seen.push(prefix); seen.sort((x, y) => x - y); }
          const firstDup = dup && a < m - 1 && !saidDup;
          if (firstDup) saidDup = true;
          html += a < m - 1
            ? (dup ? `<p>${prefix} is already in <code>seen</code>${firstDup ? '; a set keeps only one copy of each number' : ''}.</p>` : `<p>Then ${prefix} joins <code>seen</code>, ready for the rows below.</p>`)
            : (dup ? '' : `<p>${prefix} joins <code>seen</code> too, but this was the last row of the strip.</p>`);
          const sm = { [seen.indexOf(prefix)]: 'cur' };
          if (need !== undefined) sm[seen.indexOf(need)] = 'read';
          r.step({
            routine: !improved && !firstCeil && !firstDup && pair >= 2 && repeat(kind), recap,
            phase: 2, lines: need === undefined ? [13, 14, 15, 16, 19] : [13, 14, 15, 16, 17, 19],
            views: views({ left, right, r: a, prefix, target, need: need === undefined ? 'null' : need, gm, rm, sm, hot: improved ? ['prefix', 'need', 'best'] : ['prefix', 'need'] }),
            html,
          });
          prefixes.push(prefix);
        }
        pair++;
      }
    }

    const { top, bot, left, right } = bestRect;
    const cells = [];
    for (let a = top; a <= bot; a++) for (let b = left; b <= right; b++) cells.push(neg(matrix[a][b]));
    seen = [];
    rowSum = null;
    r.step({
      phase: 2, lines: [23], views: views({ gm: rect(top, bot, left, right, 'match') }), done: true,
      answer: { label: `Largest rectangle sum at most ${k}`, text: best },
      html: `<p>Every pair of columns has been tried. <span class="eq">The largest rectangle sum that is at most ${k} is ${best}</span>: ${rows(top, bot)}, ${cols(left, right)} (green).</p>`
        + `<div class="calc">${cells.join(' + ')}${cells.length > 1 ? ` = <b>${best}</b>` : ''}</div>`
        + `<p>This is correct because every rectangle is one pair of columns plus one run of rows; all ${n * (n + 1) / 2} column pair${n > 1 ? 's were' : ' was'} tried, and for each bottom row the sorted set gave the best top row that keeps the sum at most ${k}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'max-sum-of-rectangle-no-larger-than-k',
    category: 'Binary Search',
    title: 'Max Sum of Rectangle No Larger Than K',
    subtitle: 'Fix two columns, then a sorted set of running totals',
    goal: 'Find the rectangle of cells in a grid whose sum is as large as possible without going over k.',
    complexity: 'O(n² × m log m) time · O(m) space  (m rows, n columns)',
    idea: 'Among all rectangles in a matrix, find the largest sum that does not exceed k. Summing every rectangle is far too slow. Fix a left and right column and add each row across them: a rectangle becomes a run of rows. A run sum is one running total minus an earlier one, so for each row ask a sorted set for the smallest earlier total that is at least prefix − k.',
    insight: `<span class="k">for each pair of columns left..right:</span>   rowSum[r] = sum of row r inside the columns
<span class="k">walking down the rows:</span>  prefix += rowSum[r]
run sum = prefix - earlier  &lt;= k   <span class="k">⇔</span>   earlier &gt;= prefix - k
need = seen.ceiling(prefix - k)     <span class="k">← smallest such earlier total = largest run sum</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxSumSubmatrix(int[][] matrix, int k) {',
        '    int m = matrix.length, n = matrix[0].length;',
        '    int best = Integer.MIN_VALUE;',
        '    for (int left = 0; left < n; left++) {',
        '        int[] rowSum = new int[m];',
        '        for (int right = left; right < n; right++) {',
        '            for (int r = 0; r < m; r++) {',
        '                rowSum[r] += matrix[r][right];',
        '            }',
        '            TreeSet<Integer> seen = new TreeSet<>();',
        '            seen.add(0);',
        '            int prefix = 0;',
        '            for (int s : rowSum) {',
        '                prefix += s;',
        '                Integer need = seen.ceiling(prefix - k);',
        '                if (need != null) {',
        '                    best = Math.max(best, prefix - need);',
        '                }',
        '                seen.add(prefix);',
        '            }',
        '        }',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'k', label: 'k (-20 to 40)', type: 'int', lo: -20, hi: 40, value: 2 },
    ],
    presets: [
      { label: 'classic (2 × 3), k = 2', values: { matrix: [[1, 0, 1], [0, -2, 3]], k: 2 } },
      { label: '3 × 3, k = 8', values: { matrix: [[5, -4, -3], [-2, 6, 1], [2, -3, 4]], k: 8 } },
      { label: 'single row, k = 3', values: { matrix: [[2, 2, -1]], k: 3 } },
      { label: 'all negative (2 × 2), k = -3', values: { matrix: [[-2, -1], [-3, -4]], k: -3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the strip of columns, the row being added, the total just stored' },
      { tone: 'read', label: 'comparing: the earlier total the set returned, and the rectangle it gives' },
      { tone: 'match', label: 'accepted: a rectangle that becomes the best so far, and the final answer' },
    ],
    answerHint: 'best grows as better rectangles are found.',
    openAt: 4,
    build,
  });
})();
