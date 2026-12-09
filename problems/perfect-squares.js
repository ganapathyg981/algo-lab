/* Perfect Squares: fewest square numbers that add up to every total from 1 to n. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n }, L) {
    const dp = Array(n + 1).fill(0);
    const last = Array(n + 1).fill(1);                /* square that gave the best value, to spell out the answer */
    const squares = [];
    for (let j = 1; j * j <= n; j++) squares.push(j * j);
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const seen = {}, fitted = {};
    let created = false, saidRule = false, saidStart = 0, saidStop = false;

    const views = (o = {}) => {
      const marks = {};
      if (o.i != null) for (let k = 0; k < o.i; k++) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: `perfect squares up to ${n} (j × j)`, items: squares, showIndex: false,
          marks: o.j != null ? { [o.j - 1]: 'cur' } : {}, pointers: { 'j * j': o.j != null ? o.j - 1 : null } },
        { type: 'array', label: 'dp (index = a number, value = fewest squares that add up to it)', items: created ? dp : [],
          emptyText: '(not created yet)', marks, pointers: { i: o.i ?? null, 'i - j * j': o.from ?? null } },
        { type: 'vars', items: { n, i: o.i ?? '–', j: o.j ?? '–', 'j * j': o.j != null ? o.j * o.j : '–', 'dp[i]': o.i != null ? dp[o.i] : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> write <b>${n}</b> as a sum of perfect squares using as few of them as possible. A perfect square is a whole number multiplied by itself: 1 = 1 × 1, 4 = 2 × 2, 9 = 3 × 3, and so on. A square may be used more than once.</p>`
        + `<p><b>The plan:</b> find the fewest squares for the small numbers 1, 2, 3, ... first and store them in a table, then build each bigger number from the smaller ones already solved.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the top row lists the perfect squares that are not larger than ${n}, and the pointer <code>j * j</code> will mark the one being tried. The row <code>dp</code> will appear below it: one cell per number from 0 to ${n}, where cell <code>i</code> holds the fewest squares that add up to <code>i</code>. Pointer <code>i</code> marks the cell being filled and <code>i - j * j</code> the earlier cell it reads. The chips show <code>n</code>, <code>i</code>, <code>j</code>, the square <code>j * j</code> and the current value of <code>dp[i]</code>.</p>`,
    });
    created = true;
    r.step({
      lines: [2], views: views({ marks: { 0: 'cur' } }),
      html: `<p>Create the table <code>dp</code> with ${n + 1} cells, one for each number 0 to ${n}. <b><code>dp[i]</code> means: the fewest perfect squares that add up to exactly <code>i</code>.</b> Solving a problem by storing answers to smaller versions of it in a table is called dynamic programming (DP).</p>`
        + `<p>${L('A new <code>int</code> array in Java starts full of zeros.', '<code>[0] * (n + 1)</code> makes a list full of zeros.')} That is already right for <code>dp[0]</code>: the number 0 needs 0 squares. A cell whose answer we know without any calculation is called a <b>base case</b>.</p><div class="calc">dp[0] = <b>0</b>  (base case)</div>`,
    });

    for (let i = 1; i <= n; i++) {
      const top = Math.floor(Math.sqrt(i));
      /* the step of this cell that must stay visible: the first square that lowers dp[i] below the starting value i */
      let keep = 0, sim = i;
      for (let j = 1; j <= top; j++) if (dp[i - j * j] + 1 < sim) { keep = j; break; }
      dp[i] = i; last[i] = 1;
      saidStart++;
      r.step({
        phase: 1, lines: [3, 4], routine: !(saidStart <= 2 || keep === 0 || i === n),
        recap: `dp[${i}] started at the worst case ${i}`,
        views: views({ i, marks: { [i]: 'cur' }, hot: ['dp[i]'] }),
        html: `<p><b>Number ${i}.</b> Start <code>dp[${i}]</code> with an answer that always works: ${i === 1 ? 'one 1' : `${i} ones (1 + 1 + ... + 1)`}, since 1 is a perfect square. That is ${i} square${i === 1 ? '' : 's'}, the worst case. The squares tried next can only lower it.</p>`
          + `<div class="calc">dp[${i}] = i = <b>${i}</b></div>`,
      });
      for (let j = 1; j <= top; j++) {
        const sq = j * j, from = i - sq, old = dp[i], src = dp[from], cand = src + 1;
        const rule = saidRule ? '' : `<p>Why this works: suppose the last square in the sum is ${sq}. The squares before it must add up to ${i} - ${sq} = ${from}, and the fewest squares for ${from} is already in the table as <code>dp[${from}]</code>. So this choice needs <code>dp[${from}] + 1</code> squares. Try every square that fits as the last one and keep the smallest result. A rule like this, which fills a cell from cells filled earlier, is called a <b>recurrence</b>.</p>`;
        saidRule = true;
        let stop = '';
        if (j === top && !saidStop && i < n) {
          saidStop = true;
          stop = `<p>The loop condition <code>j * j &lt;= i</code> stops the tries here: the next square, ${(j + 1) * (j + 1)}, is larger than ${i} and cannot be part of its sum.</p>`;
        }
        const calc = `<div class="calc">dp[${i}] = min(dp[${i}], dp[${i} - ${sq}] + 1) = min(${old}, dp[${from}] + 1) = min(${old}, ${src} + 1) = <b>${Math.min(old, cand)}</b></div>`;
        let kind, html, recap, changed = false;
        if (cand < old) {
          kind = 'better'; changed = true;
          dp[i] = cand; last[i] = sq;
          recap = `dp[${i}] = ${cand} via square ${sq}`;
          html = `<p>Number ${i}, square ${sq} (j = ${j}): after taking ${sq}, ${i} - ${sq} = ${from} is left, and <code>dp[${from}]</code> = ${src} says ${from} needs ${src} square${src === 1 ? '' : 's'}. One more makes ${cand}. <span class="eq">That beats ${old === i ? `the starting value ${old} (all ones)` : `the ${old} found so far`}</span>, so write ${cand}.</p>${rule}${calc}${stop}`;
        } else {
          kind = 'same';
          recap = 'a square that gave no improvement was tried';
          html = `<p>Number ${i}, square ${sq} (j = ${j}): after taking ${sq}, ${i} - ${sq} = ${from} is left, which needs <code>dp[${from}]</code> = ${src} square${src === 1 ? '' : 's'}. One more makes ${cand}, `
            + (cand === old ? `the same as the ${old === i ? `starting value ${old} (all ones)` : `${old} already found`}` : `more than the ${old} already found`) + `, so <code>dp[${i}]</code> stays ${old}.</p>${rule}${calc}${stop}`;
        }
        if (j === top) html += `<p>All squares that fit are tried: <code>dp[${i}]</code> = ${dp[i]} is final.</p>`;
        seen[kind] = (seen[kind] || 0) + 1;
        const firstFit = !fitted[j];
        fitted[j] = true;
        const routine = !(seen[kind] <= 2 || firstFit || j === keep || (i === n && (changed || j === top)));
        r.step({
          phase: 1, lines: [5, 6], routine, recap, html,
          views: views({ i, j, from, marks: { [i]: 'cur', [from]: 'read' }, hot: changed ? ['dp[i]'] : [] }),
        });
      }
    }

    const parts = [];
    for (let x = n; x > 0; x -= last[x]) parts.push(last[x]);
    const allDone = {};
    for (let k = 0; k <= n; k++) allDone[k] = 'done';
    r.step({
      phase: 2, lines: [9], done: true,
      views: views({ marks: { ...allDone, [n]: 'match' } }),
      answer: { label: 'Fewest squares', text: dp[n] },
      html: `<p><span class="eq">dp[${n}] = ${dp[n]}</span>: ${n} needs ${dp[n]} perfect square${dp[n] === 1 ? '' : 's'}, for example ${n} = ${parts.join(' + ')}. Return ${dp[n]}.</p>`
        + `<div class="calc">return dp[n] = dp[${n}] = <b>${dp[n]}</b></div>`
        + `<p>This is correct because every sum of squares for ${n} ends with some last square, and the table tried each square that fits as that last one on top of the best answer for what is left.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'perfect-squares',
    category: '1-D DP',
    title: 'Perfect Squares',
    subtitle: 'Fewest square numbers that add up to n',
    goal: 'Find the smallest count of square numbers (1, 4, 9, 16, ...) that add up to a given number.',
    complexity: 'O(n × √n) time · O(n) space',
    idea: 'Write n as a sum of perfect squares using as few as possible. Always taking the biggest square that fits can miss the best answer (12 = 9 + 1 + 1 + 1 uses four, but 4 + 4 + 4 uses three), and trying every combination is far too slow. The trick: solve every smaller number first and store it, so each number only has to ask "which square do I use last?".',
    insight: `<span class="k">dp[i] = fewest perfect squares that add up to exactly i</span>
dp[0] = 0                               <span class="k">base case</span>
dp[i] starts at i                       <span class="k">worst case: i ones</span>
dp[i] = min over j*j &lt;= i of dp[i - j*j] + 1`,
    code: {
      lang: 'Java',
      lines: [
        'static int numSquares(int n) {',
        '    int[] dp = new int[n + 1];',
        '    for (int i = 1; i <= n; i++) {',
        '        dp[i] = i;',
        '        for (int j = 1; j * j <= i; j++) {',
        '            dp[i] = Math.min(dp[i], dp[i - j * j] + 1);',
        '        }',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (1 to 14)', type: 'int', lo: 1, hi: 14, value: 12 },
    ],
    presets: [
      { label: 'n = 12', values: { n: 12 } },
      { label: 'n = 13', values: { n: 13 } },
      { label: 'n = 7 (needs four)', values: { n: 7 } },
      { label: 'n = 1', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[i] being filled, and the square being tried' },
      { tone: 'read', label: 'looked at: dp[i - j * j], the number left after the square' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { tone: 'done', label: 'finished: numbers already solved' },
    ],
    answerHint: 'Not known until dp[n] is filled',
    openAt: 4,
    build,
  });
})();
