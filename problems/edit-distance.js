/* Edit Distance. Two-string table drawn with the tracer; the arrows name the operation each cell chose. */
(function () {
  const { tracer, esc, quote: q } = AlgoLab;

  function build({ a, b }, L) {
    const m = a.length, n = b.length;
    const t = tracer({
      rows: [{ label: '∅', sub: 0 }, ...[...a].map((ch, k) => ({ label: ch, sub: k + 1 }))],
      cols: [{ label: '∅', sub: 0 }, ...[...b].map((ch, k) => ({ label: ch, sub: k + 1 }))],
      phases: ['Base cases', 'Fill the table'],
      label: 'dp table: rows = letters of word1 used, columns = letters of word2 built',
    });
    const pre = s => (s ? `"${esc(s)}"` : 'the empty string ∅');

    /* The tracer draws only the table, so the chips (loop variables) are collected here and added after finish(). */
    const chips = [];
    const vars = (i, j, hot) => ({
      type: 'vars',
      items: { i: i ?? '–', j: j ?? '–', 'word1 letter': i > 0 ? a[i - 1] : '–', 'word2 letter': j > 0 ? b[j - 1] : '–' },
      hot: hot || [],
    });
    const note = (o, c) => { t.note(o); chips.push(c); };
    const write = (r, c, v, o, ch) => { t.write(r, c, v, o); chips.push(ch); };

    note({
      phase: 0, lines: [2, 3],
      html: `<p><b>Goal:</b> find the smallest number of single-letter operations that turns word1 = <b>${pre(a)}</b> into word2 = <b>${pre(b)}</b>. An operation is one of: insert a letter, delete a letter, replace a letter with another.</p><p><b>The plan:</b> answer the same question for every pair of shorter starting pieces first, store each answer in a table, and build up to the whole words.</p>`,
    }, vars(null, null));
    note({
      phase: 0, lines: [2, 3],
      html: `<p><b>Reading the picture:</b> the table has one row per letter of word1 and one column per letter of word2, plus a row and a column marked ∅ that mean "no letters yet" (the empty string). A starting piece of a word is called a <b>prefix</b>. Cell <code>dp[i][j]</code> will hold the fewest operations that turn the first <code>i</code> letters of word1 into the first <code>j</code> letters of word2. The small arrow in a cell shows which neighbour its value came from, and the chips under the table show <code>i</code>, <code>j</code> and the two letters being compared.</p>`,
    }, vars(null, null));

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;

    /* Base column: word2 prefix is empty, so every letter of word1 is deleted. */
    for (let i = 0; i <= m; i++) {
      write(i, 0, i, {
        phase: 0, lines: [4], from: i ? 'up' : '', reads: i ? [[i - 1, 0]] : [], hi: { row: i, col: 0, tone: 'read' },
        routine: i >= 3, recap: 'base column: one more letter to delete, so one more operation',
        html: i === 0
          ? `<p>Start with the answers that need no thinking, called <b>base cases</b>. <code>dp[0][0]</code>: turning nothing into nothing takes no operations.</p><div class="calc">dp[0][0] = <b>0</b></div>`
          : `<p>Column ∅ means word2 has no letters yet, so the target is the empty string. The only way to turn ${pre(a.slice(0, i))} into nothing is to delete ${i === 1 ? 'its one letter' : `all ${i} of its letters`}.${i === 1 ? ' That is one more delete than the cell above, which is why the arrow points up: ↑ will always mean <b>delete</b>.' : ''}</p><div class="calc">dp[${i}][0] = ${i} delete${i === 1 ? '' : 's'} = <b>${i}</b></div>`,
      }, vars(i, 0, ['i']));
    }
    /* Base row: word1 prefix is empty, so every letter of word2 is inserted. */
    for (let j = 1; j <= n; j++) {
      write(0, j, j, {
        phase: 0, lines: [5], from: 'left', reads: [[0, j - 1]], hi: { row: 0, col: j, tone: 'read' },
        routine: j >= 3, recap: 'base row: one more letter to insert, so one more operation',
        html: `<p>Row ∅ means no letters of word1 are used, so we start from the empty string. The only way to build ${pre(b.slice(0, j))} from nothing is to insert ${j === 1 ? 'its one letter' : `all ${j} of its letters`}.${j === 1 ? ' That is one more insert than the cell on the left, so the arrow points left: ← will always mean <b>insert</b>. (The loop starts at <code>j = 0</code>, which only writes the 0 in <code>dp[0][0]</code> again.)' : ''}</p><div class="calc">dp[0][${j}] = ${j} insert${j === 1 ? '' : 's'} = <b>${j}</b></div>`,
      }, vars(0, j, ['j']));
    }

    let first = true, saidThree = false;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const x = a[i - 1], y = b[j - 1], A = a.slice(0, i), B = b.slice(0, j);
        const last = i === m && j === n;
        const ask = `<p>Cell <code>dp[${i}][${j}]</code>: fewest operations to turn ${pre(A)} into ${pre(B)}. Look at the last letter of each.${first ? ` Row <code>i</code> stands for letter number <code>i</code> of word1, but ${L('Java', 'Python')} counts positions from 0, so the code reads that letter with <code>${L('charAt(i - 1)', 'word1[i - 1]')}</code>. The same goes for <code>j</code> and word2.` : ''}</p>`;
        first = false;
        if (x === y) {
          const v = t.get(i - 1, j - 1);
          const again = repeat('keep');
          write(i, j, v, {
            phase: 1, lines: [9, 10], from: 'diag', reads: [[i - 1, j - 1]], hi: { row: i, col: j, tone: 'match' },
            routine: again && j !== 1 && !last, recap: 'letters match: keep, copied the diagonal cell',
            html: `${ask}<p><span class="eq">${q(x)} matches ${q(y)}.</span> <b>Keep</b> the letter: it is already right, so it costs nothing. What remains is turning ${pre(a.slice(0, i - 1))} into ${pre(b.slice(0, j - 1))}, and that answer is already in the diagonal cell (up and to the left).</p>
                   <div class="calc">dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = <b>${v}</b> → keep</div>`,
          }, vars(i, j, ['i', 'j']));
        } else {
          const rep = t.get(i - 1, j - 1), del = t.get(i - 1, j), ins = t.get(i, j - 1);
          const best = Math.min(rep, del, ins), v = best + 1;
          const op = rep === best ? 'replace' : del === best ? 'delete' : 'insert';
          const ties = [['replace', rep], ['delete', del], ['insert', ins]].filter(([name, c]) => c === best && name !== op).map(p => p[0]);
          const why = {
            replace: `<b>Replace</b> is cheapest: turn ${pre(a.slice(0, i - 1))} into ${pre(b.slice(0, j - 1))} for ${rep}, then change ${q(x)} into ${q(y)}.`,
            delete: `<b>Delete</b> is cheapest: turn ${pre(a.slice(0, i - 1))} into ${pre(B)} for ${del}, then delete the leftover ${q(x)}.`,
            insert: `<b>Insert</b> is cheapest: turn ${pre(A)} into ${pre(b.slice(0, j - 1))} for ${ins}, then insert ${q(y)} at the end.`,
          }[op];
          const tie = ties.length ? ` ${ties.map(s => s[0].toUpperCase() + s.slice(1)).join(' and ')} would cost the same, so the count is ${v} either way; the arrow shows ${op}.` : '';
          const options = saidThree
            ? `<p>${q(x)} and ${q(y)} differ, so one operation must fix the end: replace (<span class="rd">diagonal</span>, ${rep}), delete ${q(x)} (<span class="rd">above</span>, ${del}) or insert ${q(y)} (<span class="rd">left</span>, ${ins}).</p>`
            : `<p>${q(x)} and ${q(y)} differ, so one operation must fix the end. There are exactly three ways, and each leaves a smaller problem whose answer is already in the table:</p>
               <p><b>replace</b> ${q(x)} with ${q(y)}: the rest is the <span class="rd">diagonal</span> cell (${rep}). <b>delete</b> ${q(x)}: the rest is the cell <span class="rd">above</span> (${del}). <b>insert</b> ${q(y)}: the rest is the cell on the <span class="rd">left</span> (${ins}). Take the cheapest and add 1 for the operation itself.</p>`;
          saidThree = true;
          const again = repeat(op);
          write(i, j, v, {
            phase: 1, lines: [9, 11, 12, 13, 14, 15], from: { replace: 'diag', delete: 'up', insert: 'left' }[op],
            reads: [[i - 1, j - 1], [i - 1, j], [i, j - 1]], hi: { row: i, col: j, tone: 'read' },
            routine: again && j !== 1 && !last, recap: `letters differ: ${op} was cheapest, 1 + the ${{ replace: 'diagonal cell', delete: 'cell above', insert: 'cell on the left' }[op]}`,
            html: `${ask}${options}<p>${why}${tie}</p>
                   <div class="calc">dp[${i}][${j}] = 1 + min(replace ${rep}, delete ${del}, insert ${ins}) = 1 + ${best} = <b>${v}</b> → ${op}</div>`,
          }, vars(i, j, ['i', 'j']));
        }
      }
    }

    /* One cheapest script, read back along the arrows (same priority as the fill: replace, delete, insert). */
    const ops = [];
    for (let i = m, j = n; i > 0 || j > 0;) {
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) { i--; j--; }
      else if (i > 0 && j > 0 && t.get(i, j) === t.get(i - 1, j - 1) + 1) { ops.push(`replace '${esc(a[i - 1])}' with '${esc(b[j - 1])}'`); i--; j--; }
      else if (i > 0 && t.get(i, j) === t.get(i - 1, j) + 1) { ops.push(`delete '${esc(a[i - 1])}'`); i--; }
      else { ops.push(`insert '${esc(b[j - 1])}'`); j--; }
    }
    ops.reverse();
    const ans = t.get(m, n);
    note({
      lines: [19], cur: [m, n], done: true, answer: { label: 'Edit distance', text: ans },
      html: `<p>The table is full. The bottom-right cell covers all of ${pre(a)} and all of ${pre(b)}, so the answer is <b>${ans}</b>.</p>
             <p>It is correct because every cell tried every possible last step (keep, replace, delete, insert) on top of answers that were already the cheapest, so nothing cheaper exists.</p>
             <div class="calc">${ops.length ? `one cheapest way, read off the arrows: ${ops.join(', then ')}` : 'no operation needed: the words are already equal'}</div>`,
    }, vars(m, n));

    const run = t.finish();
    run.steps.forEach((s, k) => s.views.push(chips[k]));
    return run;
  }

  AlgoLab.register({
    id: 'edit-distance',
    category: '2-D DP',
    title: 'Edit Distance',
    subtitle: 'Insert, delete, replace or keep, one cell at a time',
    goal: 'Find the fewest single-letter changes (insert, delete, replace) that turn one word into another.',
    complexity: 'O(m·n) time · O(m·n) space',
    idea: 'Turn word1 into word2 using as few operations as possible, where an operation inserts, deletes or replaces one letter. Trying every sequence of operations grows explosively. The trick: look only at the <em>last letters</em> of two prefixes. Either they match and cost nothing, or one of three operations fixes them, and what is left is a smaller pair of prefixes that was solved earlier.',
    insight: `<span class="k">dp[i][j] = fewest operations: first i letters of word1 → first j letters of word2</span>
dp[i][j] = dp[i-1][j-1]                       <span class="k">last letters match: keep</span>
dp[i][j] = 1 + min(dp[i-1][j-1],              <span class="k">replace ↖</span>
                   dp[i-1][j],                <span class="k">delete  ↑</span>
                   dp[i][j-1])                <span class="k">insert  ←</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minDistance(String word1, String word2) {',
        '    int m = word1.length(), n = word2.length();',
        '    int[][] dp = new int[m + 1][n + 1];',
        '    for (int i = 0; i <= m; i++) dp[i][0] = i;',
        '    for (int j = 0; j <= n; j++) dp[0][j] = j;',
        '',
        '    for (int i = 1; i <= m; i++) {',
        '        for (int j = 1; j <= n; j++) {',
        '            if (word1.charAt(i - 1) == word2.charAt(j - 1)) {',
        '                dp[i][j] = dp[i - 1][j - 1];',
        '            } else {',
        '                int replace = dp[i - 1][j - 1];',
        '                int delete = dp[i - 1][j];',
        '                int insert = dp[i][j - 1];',
        '                dp[i][j] = 1 + Math.min(replace, Math.min(delete, insert));',
        '            }',
        '        }',
        '    }',
        '    return dp[m][n];',
        '}',
      ],
    },
    inputs: [
      { id: 'a', label: 'word1 (rows, up to 7)', type: 'text', max: 7, value: 'horse' },
      { id: 'b', label: 'word2 (columns, up to 7)', type: 'text', max: 7, value: 'ros' },
    ],
    presets: [
      { label: 'horse → ros', values: { a: 'horse', b: 'ros' } },
      { label: 'kitten → sitting', values: { a: 'kitten', b: 'sitting' } },
      { label: 'same word', values: { a: 'abc', b: 'abc' } },
      { label: 'abc → empty', values: { a: 'abc', b: '' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the cells it reads, and two letters that differ' },
      { tone: 'match', label: 'accepted: the two letters match (keep)' },
      { label: '↖ keep or replace · ↑ delete · ← insert' },
    ],
    answerHint: 'The answer is the bottom-right cell, once the table is full.',
    openAt: 11, /* dp[1][1] of horse → ros: the first cell that applies the recurrence */
    build,
  });
})();
