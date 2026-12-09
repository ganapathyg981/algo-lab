/* Coin Change: fewest coins for every amount from 0 up to the target, each built from smaller amounts. */
(function () {
  const { recorder } = AlgoLab;
  const INF = '∞';

  function build({ coins, amount }, L) {
    const cs = coins.slice();
    const big = amount + 1;                           /* the code's stand-in for "infinity" */
    const dp = Array(amount + 1).fill(0);
    const last = Array(amount + 1).fill(null);        /* coin that gave the best value, to spell out the answer */
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const show = v => (v >= big ? INF : v);
    const seen = {};                                  /* kind of move -> times shown in full */
    let created = false, saidTie = false;
    const fitted = {};                                /* coin index -> already shown fitting once */

    /* One helper for every step: coins row, dp row, chips. Cells left of i are settled. */
    const views = (o = {}) => {
      const marks = {};
      if (o.i != null) for (let k = 0; k < o.i; k++) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'coins (each may be used any number of times)', items: cs, showIndex: false,
          marks: o.c != null ? { [o.c]: 'cur' } : {}, pointers: { coin: o.c ?? null } },
        { type: 'array', label: 'dp (index = amount, value = fewest coins that make it)', items: created ? dp.map(show) : [],
          emptyText: '(not created yet)', marks,
          pointers: { i: o.i ?? null, 'i - coin': o.from ?? null } },
        { type: 'vars', items: { amount, i: o.i ?? '–', coin: o.c != null ? cs[o.c] : '–', 'dp[i]': o.i != null ? show(dp[o.i]) : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> make exactly <b>${amount}</b> using coins worth ${cs.join(', ')}, with as few coins as possible. Each kind of coin can be used as often as you like. If ${amount} cannot be made at all, the answer is -1.</p>`
        + `<p><b>The plan:</b> first find the fewest coins for the small amounts 0, 1, 2, ... and write them in a table, then build each bigger amount from the smaller ones already solved.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>coins</code> shows the coin values, and the pointer <code>coin</code> will mark the one being tried. The row <code>dp</code> will appear below it: one cell per amount from 0 to ${amount}, where cell <code>i</code> holds the fewest coins that add up to exactly <code>i</code>. Pointer <code>i</code> marks the cell being filled and <code>i - coin</code> the earlier cell it reads. The chips show <code>amount</code>, <code>i</code>, <code>coin</code> and the current value of <code>dp[i]</code>.</p>`,
    });

    created = true;
    r.step({
      lines: [2], views: views({ marks: { 0: 'cur' } }),
      html: `<p>Create the table <code>dp</code> with ${amount + 1} cell${amount === 0 ? '' : 's'}, one for each amount ${amount === 0 ? '(only 0 here)' : `0 to ${amount}`}. <b><code>dp[i]</code> means: the fewest coins that add up to exactly <code>i</code>.</b> This way of solving a problem, by storing answers to smaller versions of it in a table, is called dynamic programming (DP).</p>`
        + `<p>${L('A new <code>int</code> array in Java starts full of zeros.', '<code>[0] * (amount + 1)</code> makes a list full of zeros.')} That is already right for <code>dp[0]</code>: amount 0 needs 0 coins. A cell whose answer we know without any calculation is called a <b>base case</b>, and every other cell will be built on it.</p>`
        + `<div class="calc">dp[0] = <b>0</b>  (base case)</div>`,
    });
    for (let i = 1; i <= amount; i++) dp[i] = big;
    if (amount > 0) {
      r.step({
        lines: [3], views: views(),
        html: `<p>No other amount is solved yet. Each of those cells needs a placeholder meaning "no way found so far" that is bigger than any real answer, so that any real answer will beat it. Think of it as infinity, and the picture draws it as ${INF}.</p>`
          + `<p>${L(`Java has no ${INF} for an <code>int</code>, so the code stores <code>amount + 1</code> instead.`, `The code stores <code>amount + 1</code> as that placeholder, so every cell stays a plain whole number.`)} That is safe because a real answer never needs more than ${amount} coins (the smallest possible coin is worth 1).</p>`
          + `<div class="calc">dp[1..${amount}] = amount + 1 = ${amount} + 1 = <b>${big}</b>, drawn as ${INF}</div>`,
      });
    }

    let saidRule = false, saidEach = false;
    for (let i = 1; i <= amount; i++) {
      /* which step of this cell must stay visible: the first that changes dp[i], or the last if none does */
      let keep = cs.length - 1, sim = dp[i];
      for (let c = 0; c < cs.length; c++) {
        if (cs[c] <= i && dp[i - cs[c]] + 1 < sim) { keep = c; break; }
      }
      for (let c = 0; c < cs.length; c++) {
        const coin = cs[c], lastCoin = c === cs.length - 1;
        const head = c === 0
          ? `<p><b>Amount ${i}.</b> Fill <code>dp[${i}]</code>, the fewest coins that make ${i}, by trying each coin as the last coin used.${saidEach ? '' : ` The line <code>${L('for (int coin : coins)', 'for coin in coins')}</code> takes the coins one at a time, in the order given.`}</p>` : '';
        if (c === 0) saidEach = true;
        let kind, html, marks = { [i]: 'cur' }, from = null, lines, recap, changed = false;
        if (coin > i) {
          kind = 'nofit'; lines = [5, 6];
          recap = 'a coin larger than the amount was skipped';
          html = `${head}<p>Amount ${i}, coin ${coin}: the coin is worth more than the amount, so it cannot be part of any way to make ${i}. Skip it.</p>`
            + `<div class="calc">coin &lt;= i ?  ${coin} &lt;= ${i} is <span class="no">${L('false', 'False')}</span>, dp[${i}] stays <b>${show(dp[i])}</b></div>`;
        } else {
          from = i - coin; lines = [5, 6, 7];
          const old = dp[i], src = dp[from], cand = src + 1;
          const rule = saidRule ? '' : `<p>Why this works: suppose the last coin used is ${coin}. Before it, the other coins had to add up to ${i} - ${coin} = ${from}, and the fewest coins for ${from} is already in the table as <code>dp[${from}]</code>. So this choice costs <code>dp[${from}] + 1</code> coins. Try every coin as the last one and keep the smallest result. A rule like this, which fills a cell from cells filled earlier, is called a <b>recurrence</b>.</p>`;
          saidRule = true;
          if (src >= big) {
            kind = 'dead'; marks[from] = 'bad';
            recap = 'a coin whose leftover amount cannot be made was tried, no change';
            html = `${head}<p>Amount ${i}, coin ${coin}: after this coin, ${i} - ${coin} = ${from} is left to make. But <code>dp[${from}]</code> is ${INF}: <span class="no">${from} cannot be made</span>, so coin ${coin} is no help here.</p>${rule}`
              + `<div class="calc">dp[${i}] = min(dp[${i}], dp[${from}] + 1) = min(${show(old)}, ${INF} + 1) = <b>${show(old)}</b></div>`;
          } else {
            marks[from] = 'read';
            const calc = `<div class="calc">dp[${i}] = min(dp[${i}], dp[${from}] + 1) = min(${show(old)}, ${src} + 1) = <b>${Math.min(old, cand)}</b></div>`;
            if (cand < old) {
              kind = old >= big ? 'first' : 'better'; changed = true;
              dp[i] = cand; last[i] = coin;
              recap = `dp[${i}] = ${cand} via coin ${coin}`;
              html = `${head}<p>Amount ${i}, coin ${coin}: after this coin, ${i} - ${coin} = ${from} is left, and <code>dp[${from}]</code> = ${src} says ${from} needs ${src} coin${src === 1 ? '' : 's'}. One more coin makes ${cand}. `
                + (old >= big ? `That beats ${INF} (no way found yet), so write ${cand}.` : `<span class="eq">That beats the ${old} found so far</span>, so write ${cand}.`) + `</p>${rule}${calc}`;
            } else {
              kind = 'same';
              recap = 'a coin that gave no improvement was tried';
              const tie = cand === old && !saidTie;
              if (tie) saidTie = true;
              html = `${head}<p>Amount ${i}, coin ${coin}: after this coin, ${i} - ${coin} = ${from} is left, which needs <code>dp[${from}]</code> = ${src} coin${src === 1 ? '' : 's'}. One more makes ${cand}, `
                + (cand === old ? `the same as the ${old} already found` : `more than the ${old} already found`) + `, so <code>dp[${i}]</code> stays ${old}.${tie ? ' A tie changes nothing: we only want the count, and it is the same.' : ''}</p>${rule}${calc}`;
            }
          }
        }
        if (lastCoin) {
          html += dp[i] >= big
            ? `<p>All coins tried: <code>dp[${i}]</code> is still ${INF}, so amount ${i} cannot be made.</p>`
            : `<p>All coins tried: <code>dp[${i}]</code> = ${dp[i]} is final.</p>`;
          if (dp[i] >= big && kind !== 'dead') marks[i] = 'cur';
        }
        seen[kind] = (seen[kind] || 0) + 1;
        const firstFit = coin <= i && !fitted[c];
        if (coin <= i) fitted[c] = true;
        const routine = !(seen[kind] <= 2 || firstFit || c === keep || (i === amount && (changed || lastCoin)));
        r.step({
          phase: 1, lines, routine, recap, html,
          views: views({ i, c, from, marks, hot: changed ? ['dp[i]'] : [] }),
        });
      }
    }

    const ok = dp[amount] < big;
    let parts = [];
    for (let x = amount; ok && x > 0; x -= last[x]) parts.push(last[x]);
    const allDone = {};
    for (let k = 0; k <= amount; k++) allDone[k] = 'done';
    r.step({
      phase: 2, lines: [11], done: true,
      views: views({ marks: { ...allDone, [amount]: ok ? 'match' : 'bad' } }),
      answer: { label: 'Fewest coins', text: ok ? dp[amount] : '-1 (cannot be made)' },
      html: ok
        ? `<p><span class="eq">dp[${amount}] = ${dp[amount]}</span>, so ${amount} needs ${dp[amount]} coin${dp[amount] === 1 ? '' : 's'}${amount > 0 ? `, for example ${parts.join(' + ')} = ${amount}` : ' (nothing to pay)'}. Return ${dp[amount]}.</p>`
          + `<div class="calc">dp[${amount}] &gt; amount ?  ${dp[amount]} &gt; ${amount} is ${L('false', 'False')} → return <b>${dp[amount]}</b></div>`
          + (amount > 0 ? `<p>This is correct because every way to make ${amount} ends with some last coin, and the table tried each coin as that last one on top of the best way to make what is left.</p>` : `<p>This is correct because amount 0 is the base case: no coin is needed, so both loops had nothing to do.</p>`)
        : `<p><span class="no">dp[${amount}] is still ${INF}</span> (stored as ${big}, which is more than ${amount}), so no coin could finish a way to make ${amount}. Return -1.</p>`
          + `<div class="calc">dp[${amount}] &gt; amount ?  ${big} &gt; ${amount} is ${L('true', 'True')} → return <b>-1</b></div>`
          + `<p>This is correct because every way to make ${amount} would end with some last coin, and each coin was tried as that last one: none left an amount that can be made.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'coin-change',
    category: '1-D DP',
    title: 'Coin Change',
    subtitle: 'Fewest coins for every amount, smallest first',
    goal: 'Find the smallest number of coins that add up to exactly a given amount, or learn that it cannot be done.',
    complexity: 'O(amount × coins) time · O(amount) space',
    idea: 'Given coin values you may use any number of times, make an exact amount with the fewest coins. Always grabbing the biggest coin can miss the best answer (with coins 1, 3, 4 and amount 6 it gives 4 + 1 + 1, but 3 + 3 is shorter), and trying every combination is far too slow. The trick: solve every smaller amount first and store it, so each amount only has to ask "which coin do I use last?".',
    insight: `<span class="k">dp[i] = fewest coins that add up to exactly i</span>
dp[0] = 0                         <span class="k">base case: nothing needs no coins</span>
dp[i] = min over coins of dp[i - coin] + 1
<span class="k">∞ in a cell = that amount cannot be made (so far)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int coinChange(int[] coins, int amount) {',
        '    int[] dp = new int[amount + 1];',
        '    for (int i = 1; i <= amount; i++) dp[i] = amount + 1;',
        '    for (int i = 1; i <= amount; i++) {',
        '        for (int coin : coins) {',
        '            if (coin <= i) {',
        '                dp[i] = Math.min(dp[i], dp[i - coin] + 1);',
        '            }',
        '        }',
        '    }',
        '    return dp[amount] > amount ? -1 : dp[amount];',
        '}',
      ],
    },
    inputs: [
      { id: 'coins', label: 'coins (1 to 12, up to 4)', type: 'ints', max: 4, min: 1, lo: 1, hi: 12, value: [1, 2, 5] },
      { id: 'amount', label: 'amount (0 to 12)', type: 'int', lo: 0, hi: 12, value: 11 },
    ],
    presets: [
      { label: 'coins 1, 2, 5 → 11', values: { coins: [1, 2, 5], amount: 11 } },
      { label: 'biggest coin first fails', values: { coins: [1, 3, 4], amount: 6 } },
      { label: 'gaps: coins 2, 5 → 11', values: { coins: [2, 5], amount: 11 } },
      { label: 'impossible', values: { coins: [2], amount: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[i] being filled, and the coin being tried' },
      { tone: 'read', label: 'looked at: dp[i - coin], the amount left after the coin' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { tone: 'bad', label: 'rejected: an amount that cannot be made' },
      { tone: 'done', label: 'finished: amounts already solved' },
      { label: '∞ = no way found (the code stores amount + 1)' },
    ],
    answerHint: 'Not known until dp[amount] is filled',
    openAt: 4,
    build,
  });
})();
