/* Stone Game III: from the right, the best score lead the player to move can force from each pile on. */
(function () {
  const { recorder } = AlgoLab;
  const NEG = '-∞';

  function build({ stones }, L) {
    const tf = v => (v ? L('true', 'True') : L('false', 'False'));
    const a = stones.slice(), n = a.length;
    const dp = Array(n + 1).fill(0);
    const filled = Array(n + 1).fill(false);
    const best = Array(n + 1).fill(0);                /* how many piles the best move takes, to replay the game */
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const seen = {};
    let created = false, saidRule = false, saidNeg = false, saidStop = false;
    const p = v => (v < 0 ? `(${v})` : `${v}`);       /* negative numbers in brackets inside a sum */

    const views = (o = {}) => {
      const marks = {};
      if (created) for (let k = 0; k <= n; k++) if (filled[k]) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'stones (value of each pile, taken from the left)', items: a,
          pointers: { i: o.i ?? null }, window: o.take ? [o.i, o.i + o.take - 1] : undefined },
        { type: 'array', label: 'dp (index = first pile left, value = best lead for the player to move)',
          items: created ? dp.map((v, k) => (k === o.i && o.neg ? NEG : v)) : [], emptyText: '(not created yet)', marks,
          pointers: { i: o.i ?? null, 'i + k': o.next ?? null } },
        { type: 'vars', items: { n, i: o.i ?? '–', k: o.take ?? '–', taken: o.taken ?? '–', 'dp[i]': o.i != null ? dp[o.i] : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> Alice and Bob take turns, Alice first. On a turn a player takes the first 1, 2 or 3 piles from the left of [${a.join(', ')}] and adds their values to their own score. Both play as well as possible. Who ends with the higher score: Alice, Bob, or is it a tie?</p>`
        + `<p><b>The plan:</b> work from the end of the row backward, and for every starting pile store how far ahead the player whose turn it is can finish. The first cell then tells Alice's result.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>stones</code> shows the pile values, with positions (indices) counted from 0. Pointer <code>i</code> marks the first pile still on the table, and a shaded band covers the piles a move would take. The row <code>dp</code> will appear below it, with one extra cell at the end that stands for "no piles left"; pointer <code>i + k</code> marks the cell a move reads. The chips show <code>n</code> (the number of piles), <code>i</code>, <code>k</code> (how many piles the move takes), <code>taken</code> (their total value) and <code>dp[i]</code>.</p>`,
    });
    created = true; filled[n] = true;
    r.step({
      lines: [2, 3], views: views({ marks: { [n]: 'cur' } }),
      html: `<p>Create the table <code>dp</code> with ${n + 1} cells. <b><code>dp[i]</code> means: if only piles <code>i</code> to the end are left and it is your turn, the best lead you can finish with</b>, where lead = your points minus the other player's points from here on. A negative lead means you finish behind. Solving a problem by storing answers to smaller versions of it in a table is called dynamic programming (DP).</p>`
        + `<p>${L('A new <code>int</code> array in Java starts full of zeros.', '<code>[0] * (n + 1)</code> makes a list full of zeros.')} That is already right for the extra cell <code>dp[${n}]</code>: with no piles left, nobody scores, so the lead is 0. A cell whose answer we know without any calculation is called a <b>base case</b>. The cells are filled from right to left, and a cell turns grey once its value is final.</p>`
        + `<div class="calc">dp[${n}] = <b>0</b>  (base case: no piles left)</div>`,
    });

    for (let i = n - 1; i >= 0; i--) {
      let cur = -Infinity, taken = 0;
      const maxK = Math.min(3, n - i);
      for (let k = 1; k <= maxK; k++) {
        taken += a[i + k - 1];
        const next = i + k, cand = taken - dp[next], old = cur, changed = cand > old;
        let head = '';
        if (k === 1) {
          head = `<p><b>Piles from index ${i} on.</b> Fill <code>dp[${i}]</code>: the player to move may take ${maxK === 3 ? '1, 2 or 3' : maxK === 2 ? '1 or 2' : '1'} pile${maxK === 1 ? ' (only one is left)' : 's'}.`
            + (saidNeg ? ` <code>dp[${i}]</code> starts at ${NEG} and <code>taken</code> at 0.</p>`
              : ` Before any move is tried, <code>dp[${i}]</code> is set to ${L(`<code>Integer.MIN_VALUE</code>, the smallest number an <code>int</code> can hold. It is a placeholder meaning "no move tried yet", so the first real move always beats it, even a losing one. Think of it as minus infinity, written ${NEG}.`, `<code>float("-inf")</code>, Python's minus infinity, which is smaller than every number. It is a placeholder meaning "no move tried yet", so the first real move always beats it, even a losing one. The picture writes it as ${NEG}.`)} <code>taken</code> starts at 0.</p>`);
          saidNeg = true;
        }
        const rule = saidRule ? '' : `<p>Why this works: after you take the piles, the other player is the one to move, with piles from index <code>i + k</code> on. By the meaning of the table, they will finish <code>dp[i + k]</code> ahead of you on that part. So your lead is what you just took minus their lead: <code>taken - dp[i + k]</code>. Try each allowed <code>k</code> and keep the largest. A rule like this, which fills a cell from cells filled earlier, is called a <b>recurrence</b>.</p>`;
        saidRule = true;
        const takenCalc = k === 1 ? `taken = 0 + ${p(a[i])} = <b>${taken}</b>` : `taken = ${p(taken - a[i + k - 1])} + ${p(a[i + k - 1])} = <b>${taken}</b>`;
        const calc = `<div class="calc">${takenCalc}\ndp[${i}] = max(dp[${i}], taken - dp[${next}]) = max(${old === -Infinity ? NEG : old}, ${taken} - ${p(dp[next])}) = max(${old === -Infinity ? NEG : old}, ${cand}) = <b>${Math.max(old, cand)}</b></div>`;
        const piles = k === 1 ? `the pile ${a[i]}` : `the piles ${a.slice(i, i + k).join(', ')}`;
        const after = next === n
          ? `Nothing is left for the other player: <code>dp[${n}]</code> = 0.`
          : `The other player then moves from index ${next} and finishes <code>dp[${next}]</code> = ${dp[next]} ${dp[next] > 0 ? 'ahead' : dp[next] < 0 ? '(that is, behind)' : '(level)'} on what is left.`;
        let verdict, kind, recap;
        if (changed) {
          cur = cand; best[i] = k;
          kind = old === -Infinity ? 'first' : 'better';
          verdict = old === -Infinity
            ? `The lead is ${taken} - ${p(dp[next])} = ${cand}. It is the first move tried, so write ${cand}.`
            : `The lead is ${taken} - ${p(dp[next])} = ${cand}, <span class="eq">better than the ${old} found so far</span>, so write ${cand}.`;
          recap = `dp[${i}] = ${cand} by taking ${k} pile${k === 1 ? '' : 's'} (${taken} - ${p(dp[next])})`;
        } else {
          kind = 'same';
          verdict = `The lead is ${taken} - ${p(dp[next])} = ${cand}, ${cand === old ? `the same as the ${old} already found` : `worse than the ${old} already found`}, so <code>dp[${i}]</code> stays ${old}.`;
          recap = 'a move that gave no better lead was tried';
        }
        dp[i] = cur;
        let html = `${head}<p>From index ${i}, take ${k} pile${k === 1 ? '' : 's'}: ${piles}, worth ${taken} in total. ${after} ${verdict}</p>${rule}${calc}`;
        if (k === maxK) {
          if (maxK < 3 && !saidStop) {
            saidStop = true;
            html += `<p>${L('The loop condition <code>i + k &lt;= n</code> stops here', 'The check <code>if i + k &gt; n</code> would <code>break</code> out of the loop here')}: taking ${k + 1} piles would need more piles than are left.</p>`;
          }
          html += `<p>All moves tried: <code>dp[${i}]</code> = ${cur} is final. The best move from index ${i} takes ${best[i]} pile${best[i] === 1 ? '' : 's'}.</p>`;
          filled[i] = true;
        }
        seen[kind] = (seen[kind] || 0) + 1;
        const routine = !(seen[kind] <= 2 || k === 1 || i >= n - 3 || (i === 0 && (changed || k === maxK)));
        const marks = { [i]: 'cur', [next]: 'read' };
        r.step({
          phase: 1, lines: k === 1 ? [5, 6, 7, 8, 9] : [7, 8, 9], routine, recap, html,
          views: views({ i, take: k, next, taken, marks, hot: changed ? ['taken', 'dp[i]'] : ['taken'] }),
        });
        if (k === maxK) filled[i] = true;
      }
    }

    /* replay the best moves to show the final scores */
    const score = [0, 0], moves = [];
    for (let i = 0, who = 0; i < n; who = 1 - who) {
      const k = best[i], got = a.slice(i, i + k);
      score[who] += got.reduce((x, y) => x + y, 0);
      moves.push(`${who === 0 ? 'Alice' : 'Bob'} takes ${got.join(', ')}`);
      i += k;
    }
    const d = dp[0], winner = d > 0 ? 'Alice' : d < 0 ? 'Bob' : 'Tie';
    r.step({
      phase: 2, lines: d > 0 ? [12] : d < 0 ? [12, 13] : [12, 13, 14], done: true,
      views: views({ marks: { 0: 'match' } }),
      answer: { label: 'Winner', text: winner },
      html: `<p><code>dp[0]</code> is the lead of the player who moves first with all the piles, and that is Alice. <span class="${d < 0 ? 'no' : 'eq'}">dp[0] = ${d}</span>: `
        + (d > 0 ? `positive, so Alice finishes ${d} ahead. Return "Alice".` : d < 0 ? `negative, so Alice finishes ${-d} behind and Bob wins. Return "Bob".` : `zero, so neither player finishes ahead. Return "Tie".`) + `</p>`
        + `<div class="calc">dp[0] &gt; 0 ?  ${d} &gt; 0 is ${tf(d > 0)}${d > 0 ? '' : `\ndp[0] &lt; 0 ?  ${d} &lt; 0 is ${tf(d < 0)}`} → return <b>"${winner}"</b></div>`
        + `<p>Best play for both: ${moves.join(', then ')}. Alice ${score[0]}, Bob ${score[1]}.</p>`
        + `<p>This is correct because at every position the table tried every allowed move and assumed the other player also answers with their best move.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'stone-game-iii',
    category: '1-D DP',
    title: 'Stone Game III',
    subtitle: 'Best score lead for whoever moves next',
    goal: 'Two players take turns removing the first 1, 2 or 3 piles of a row and scoring their values: decide who wins when both play perfectly.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Alice and Bob alternately take 1, 2 or 3 piles from the front of a row, and pile values may be negative. Following every possible game takes about 3 to the power n steps. The trick: what matters at any moment is only which piles are left, so store one number per starting pile, the best lead the player to move can force, and fill these from the end of the row backward.',
    insight: `<span class="k">dp[i] = best (my points - their points) when it is my turn at pile i</span>
dp[n] = 0                              <span class="k">base case: no piles left</span>
dp[i] = max over k = 1, 2, 3 of taken - dp[i + k]
<span class="k">taken = stones[i] + ... + stones[i + k - 1];  minus, because the other player moves next</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String stoneGameIII(int[] stones) {',
        '    int n = stones.length;',
        '    int[] dp = new int[n + 1];',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        dp[i] = Integer.MIN_VALUE;',
        '        int taken = 0;',
        '        for (int k = 1; k <= 3 && i + k <= n; k++) {',
        '            taken += stones[i + k - 1];',
        '            dp[i] = Math.max(dp[i], taken - dp[i + k]);',
        '        }',
        '    }',
        '    if (dp[0] > 0) return "Alice";',
        '    if (dp[0] < 0) return "Bob";',
        '    return "Tie";',
        '}',
      ],
    },
    inputs: [
      { id: 'stones', label: 'stones (-9 to 9, up to 8 piles)', type: 'ints', max: 8, min: 1, lo: -9, hi: 9, value: [1, 2, 3, 7] },
    ],
    presets: [
      { label: 'Bob wins', values: { stones: [1, 2, 3, 7] } },
      { label: 'Alice wins (negative pile)', values: { stones: [1, 2, 3, -9] } },
      { label: 'tie', values: { stones: [1, 2, 3, 6] } },
      { label: 'longer row', values: { stones: [1, 2, 3, -1, -2, -3, 7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[i] being filled' },
      { tone: 'read', label: 'looked at: dp[i + k], the other player\'s lead after this move' },
      { tone: 'match', label: 'accepted: dp[0], the cell that decides the game' },
      { tone: 'done', label: 'finished: positions already solved' },
      { label: 'shaded band = the piles this move takes' },
    ],
    answerHint: 'Not known until dp[0] is filled',
    openAt: 3,
    build,
  });
})();
