/* Minimum Cost Tree From Leaf Values: interval DP. dp[i][j] = cheapest tree whose leaves are arr[i..j], tried at every split k. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ arr }, L) {
    const a = arr.slice(), n = a.length;
    const MX = L('max', 'max_leaf'), LEN = L('len', 'length');   /* the names each language's code uses */
    const r = recorder(['Largest leaf of every stretch', 'Cheapest tree of every stretch', 'Answer']);
    const mx = Array.from({ length: n }, () => Array(n).fill(null));
    const dp = Array.from({ length: n }, () => Array(n).fill(null));
    const split = Array.from({ length: n }, () => Array(n).fill(null));
    const idx = a.map((_, k) => String(k));
    const rowLabels = idx.map(k => 'i=' + k), colLabels = idx.map(k => 'j=' + k);
    const grey = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) grey[i + ',' + j] = 'done';
    const leaves = (i, j) => (i === j ? `leaf ${a[i]}` : `leaves ${a.slice(i, j + 1).join(', ')}`);
    const posOfMax = (i, j) => { let b = i; for (let x = i; x <= j; x++) if (a[x] > a[b]) b = x; return b; };
    const blank = t => t.map(row => row.map(v => (v == null ? '' : v)));

    /* o: { i, j, k, len, cost, am: marks on arr, mm: marks on max, gm: marks on dp, hot } */
    const views = (o = {}) => [
      { type: 'array', label: 'arr (the leaves, left to right)', items: a, marks: o.am || {}, pointers: { i: o.i ?? null, k: o.k ?? null, j: o.j ?? null },
        window: o.i != null ? [o.i, o.j] : undefined },
      { type: 'grid', label: `${MX}[i][j] = largest leaf in arr[i..j]`, cells: blank(mx), marks: { ...grey, ...(o.mm || {}) }, rowLabels, colLabels },
      { type: 'grid', label: 'dp[i][j] = smallest cost of a tree whose leaves are arr[i..j]', cells: blank(dp), marks: { ...grey, ...(o.gm || {}) }, rowLabels, colLabels },
      { type: 'vars', items: { [LEN]: o.len ?? '–', i: o.i ?? '–', j: o.j ?? '–', k: o.k ?? '–', cost: o.cost ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> the numbers [${a.join(', ')}] are the <b>leaves</b> (end points) of a tree, in this left-to-right order. Every other node joins a group of neighbouring leaves on its left with a group on its right, and its value is (largest leaf on the left) × (largest leaf on the right). Build the tree so that the sum of these non-leaf values is as small as possible.</p>`
        + `<p><b>The plan:</b> the number of possible trees explodes as leaves are added. But every tree has a top node that cuts the row into a left part and a right part, so solve every stretch of neighbouring leaves, shortest first, trying every place to cut it. This version is called interval DP. A shorter stack-based trick also exists, but this one is easier to see to be correct.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>arr</code> holds the leaves; pointers <code>i</code> and <code>j</code> with the shaded band mark the stretch being solved, called an <b>interval</b>, and <code>k</code> marks the last leaf of its left part. Both tables use row <code>i</code>, column <code>j</code> for the interval from leaf i to leaf j: <code>${MX}</code> will hold its largest leaf, <code>dp</code> the cheapest tree over it. Grey cells have j left of i, which is not an interval. The chips show the interval length <code>${LEN}</code>, its ends, the cut <code>k</code> and the <code>cost</code> of the cut being tried.</p>`,
    });

    /* Helper table: the largest leaf of every interval. */
    for (let i = 0; i < n; i++) { mx[i][i] = a[i]; for (let j = i + 1; j < n; j++) mx[i][j] = Math.max(mx[i][j - 1], a[j]); }
    const mmAll = {};
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) mmAll[i + ',' + j] = 'cur';
    const exJ = Math.min(n - 1, 2);
    r.step({
      lines: [5, 6, 7, 8], views: views({ mm: mmAll }),
      html: `<p>First a helper table, filled in one go. A node's value needs the largest leaf of a group, so <code>${MX}[i][j]</code> stores the largest number in <code>arr[i..j]</code>. A single leaf is its own largest (<code>${MX}[i][i] = arr[i]</code>), and each row grows to the right by one leaf at a time: the largest of a longer stretch is the larger of the previous answer and the new leaf. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
        + `<div class="calc">${MX}[0][0] = ${a[0]}${n > 1 ? `,  ${MX}[0][1] = max(${mx[0][0]}, ${a[1]}) = ${mx[0][1]}` : ''}${exJ >= 2 ? `,  ${MX}[0][2] = max(${mx[0][1]}, ${a[2]}) = ${mx[0][2]}` : ''}</div>`,
    });

    /* Base case: one leaf costs nothing. */
    const gm0 = {};
    for (let i = 0; i < n; i++) { dp[i][i] = 0; gm0[i + ',' + i] = 'cur'; }
    r.step({
      phase: 1, lines: [4], views: views({ gm: gm0, len: 1 }),
      html: `<p>What a cell means: <code>dp[i][j]</code> is the smallest possible sum of non-leaf values in a tree whose leaves are exactly <code>arr[i..j]</code>.</p>`
        + `<p>The <b>base case</b>, the cells that need no other cell, is an interval of one leaf (i = j). One leaf alone has no non-leaf node, so it costs 0. ${L('Java already fills a new <code>int</code> table with 0, which is why the code has no line for this.', 'The code already built the table full of 0 (<code>[[0] * n for _ in range(n)]</code>), which is why it has no other line for this.')}</p>`
        + `<div class="calc">${a.map((_, k) => `dp[${k}][${k}] = 0`).join('   ')}</div>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidRule = false, saidMore = false;
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1, cur = i + ',' + j, whole = len === n;
        for (let k = i; k < j; k++) {
          const lm = mx[i][k], rm = mx[k + 1][j], node = lm * rm, cost = dp[i][k] + dp[k + 1][j] + node;
          const before = dp[i][j], firstK = k === i, better = firstK || cost < before;
          if (better) { dp[i][j] = cost; split[i][j] = k; }
          const explainRule = !saidRule, explainMore = !firstK && !saidMore;
          if (explainRule) saidRule = true;
          if (explainMore) saidMore = true;
          const head = `${firstK ? (i === 0 && saidRule && !explainRule ? `Intervals of length ${len} begin. ` : '') + `Interval ${i}..${j}, ${leaves(i, j)}${whole ? ', the whole row' : ''}. ` : `Interval ${i}..${j} again, next cut. `}`;
          const verdict = firstK
            ? `<span class="eq">first cut tried, so it is the best so far</span>`
            : better ? `<span class="eq">cheaper than ${before}: new best</span>` : `<span class="rd">not cheaper than ${before}: keep ${before}</span>`;
          r.step({
            phase: 1, lines: firstK ? [11, 12, 13, 14, 15, 16, 17, 18] : [15, 16, 17, 18],
            routine: repeat(firstK ? 'first' : better ? 'better' : 'worse') && !firstK && !whole && !explainMore,
            recap: `cut at k = ${k} costs ${cost}: dp[${i}][${j}] ${better ? `= ${cost}` : `stays ${before}`}`,
            views: views({ i, j, k, len, cost, am: { [posOfMax(i, k)]: 'read', [posOfMax(k + 1, j)]: 'read' },
              mm: { [i + ',' + k]: 'read', [(k + 1) + ',' + j]: 'read' },
              gm: { [i + ',' + k]: 'read', [(k + 1) + ',' + j]: 'read', [cur]: 'cur' }, hot: ['k', 'cost'] }),
            html: (explainRule
              ? `<p>Now intervals of length ${len}, and after them longer ones, so every cell needed is already filled. Interval ${i}..${j} holds the ${leaves(i, j)}. The top node of its tree must cut the leaves into a left part <code>arr[${i}..k]</code> and a right part <code>arr[k+1..${j}]</code>. Here the only cut is k = ${k}: ${leaves(i, k)} on the left, ${leaves(k + 1, j)} on the right.</p>`
                + `<p>The cost of a cut has three pieces: the cheapest tree over the left part, <code>dp[${i}][${k}]</code> = ${dp[i][k]}; the cheapest tree over the right part, <code>dp[${k + 1}][${j}]</code> = ${dp[k + 1][j]}; and the top node itself, largest left leaf × largest right leaf = ${lm} × ${rm}. This is right because the two parts share no leaves, so each can be built in its own cheapest way without affecting the other.</p>`
                + `<p>The code first sets the cell to ${L('<code>Integer.MAX_VALUE</code>, the largest <code>int</code>', '<code>float("inf")</code>, infinity, which is larger than every number')}, meaning "no tree found yet", so the first cost always replaces it. <code>${L('Math.min(a, b)', 'min(a, b)')}</code> gives the smaller of two numbers.</p>`
              : `<p>${head}Cut at k = ${k}: ${leaves(i, k)} on the left, ${leaves(k + 1, j)} on the right. The top node is ${lm} × ${rm} = ${node}.</p>`
                + (explainMore ? `<p>This interval has more than one possible cut, so every k from ${i} to ${j - 1} is tried and the cell keeps the cheapest. Nothing can be missed, because every tree over these leaves has its top node at one of those cuts.</p>` : ''))
              + `<div class="calc">cost = dp[${i}][${k}] + dp[${k + 1}][${j}] + ${MX}[${i}][${k}] × ${MX}[${k + 1}][${j}] = ${dp[i][k]} + ${dp[k + 1][j]} + ${lm} × ${rm} = <b>${cost}</b></div>`
              + `<div class="calc">dp[${i}][${j}] = <b>${dp[i][j]}</b>  ${verdict}</div>`,
          });
        }
      }
    }

    /* Rebuild the cheapest tree from the remembered cuts. */
    const joins = [];
    const shape = (i, j) => {
      if (i === j) return String(a[i]);
      const k = split[i][j];
      const text = `(${shape(i, k)} ${shape(k + 1, j)})`;
      joins.push(`${mx[i][k]} × ${mx[k + 1][j]} = ${mx[i][k] * mx[k + 1][j]}`);
      return text;
    };
    const tree = shape(0, n - 1), ans = dp[0][n - 1];
    r.step({
      phase: 2, lines: [22], views: views({ i: 0, j: n - 1, len: n, gm: { ['0,' + (n - 1)]: 'match' } }), done: true,
      answer: { label: 'Minimum cost', text: ans },
      html: `<p>The cell for the whole row, interval 0..${n - 1}, is <code>dp[0][${n - 1}]</code> = <b>${ans}</b>.</p>`
        + (n > 1 ? `<p><span class="eq">The cheapest tree costs ${ans}.</span> Following the best cuts back gives the tree <code>${tree}</code>, where each pair of brackets is one non-leaf node joining what is inside it. Its non-leaf nodes are:</p><div class="calc">${joins.join('<br>')}${joins.length > 1 ? `<br>total = ${joins.map(t => t.split('= ')[1]).join(' + ')} = <b>${ans}</b>` : ''}</div>` : `<p><span class="eq">A single leaf has no non-leaf node, so the cost is 0.</span></p>`)
        + `<p>It is correct because every tree has a top node at some cut k, every cut was tried for every interval, and each side of a cut was already solved in its cheapest way.</p>`,
    });
    return r.finish();
  }

  const insight = mx => `dp[i][j] = cheapest tree whose leaves are arr[i..j]
dp[i][i] = 0                               <span class="k">one leaf, no node</span>
dp[i][j] = min over k in i..j-1 of
   dp[i][k] + dp[k+1][j] + ${mx}[i][k] × ${mx}[k+1][j]
<span class="k">left tree + right tree + the node that joins them</span>`;

  AlgoLab.register({
    id: 'minimum-cost-tree-from-leaf-values',
    category: '2-D DP',
    title: 'Minimum Cost Tree From Leaf Values',
    subtitle: 'Interval DP: try every place to cut a stretch of leaves in two',
    goal: 'Arrange a row of numbers as the leaves of a tree so that the sum of all the joining nodes, each worth largest-left-leaf × largest-right-leaf, is as small as possible.',
    complexity: 'O(n³) time · O(n²) space',
    idea: 'The numbers are the leaves of a binary tree, in order. Every non-leaf node has a left and a right subtree and is worth the largest leaf on its left times the largest leaf on its right. The number of tree shapes grows explosively, so trying them all is hopeless. But the top node of any tree simply cuts the row of leaves into a left stretch and a right stretch, and each stretch is then the same problem again, only smaller. So solve every stretch once, shortest first, trying every cut. (A faster greedy with a stack exists; the interval DP is shown because each cell has a plain meaning and the rule is easy to check.)',
    insight: both(insight('max'), insight('max_leaf')),
    code: {
      lang: 'Java',
      lines: [
        'static int mctFromLeafValues(int[] arr) {',
        '    int n = arr.length;',
        '    int[][] max = new int[n][n];   // largest leaf',
        '    int[][] dp = new int[n][n];    // cheapest tree',
        '    for (int i = 0; i < n; i++) {',
        '        max[i][i] = arr[i];',
        '        for (int j = i + 1; j < n; j++) {',
        '            max[i][j] = Math.max(max[i][j - 1], arr[j]);',
        '        }',
        '    }',
        '    for (int len = 2; len <= n; len++) {',
        '        for (int i = 0; i + len - 1 < n; i++) {',
        '            int j = i + len - 1;',
        '            dp[i][j] = Integer.MAX_VALUE;',
        '            for (int k = i; k < j; k++) {',
        '                int cost = dp[i][k] + dp[k + 1][j]',
        '                         + max[i][k] * max[k + 1][j];',
        '                dp[i][j] = Math.min(dp[i][j], cost);',
        '            }',
        '        }',
        '    }',
        '    return dp[0][n - 1];',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (1 to 15, 2 to 5 leaves)', type: 'ints', max: 5, min: 2, lo: 1, hi: 15, value: [6, 2, 4] },
    ],
    presets: [
      { label: 'three leaves', values: { arr: [6, 2, 4] } },
      { label: 'four leaves', values: { arr: [2, 3, 9, 4] } },
      { label: 'two leaves', values: { arr: [4, 11] } },
      { label: 'five leaves', values: { arr: [15, 13, 5, 3, 15] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: the two parts of the cut, and the largest leaf of each' },
      { tone: 'match', label: 'accepted: the cell for the whole row, the answer' },
      { tone: 'done', label: 'will not change: unused cells, where j is left of i' },
      { label: 'shaded band = the interval i..j · k = last leaf of the left part' },
    ],
    answerHint: 'Known once the cell for the whole row is filled',
    openAt: 4,
    build,
  });
})();
