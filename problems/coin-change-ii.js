/* Coin Change II. A count table: rows = coins allowed so far, columns = amount to make. */
(function () {
  const { recorder } = AlgoLab;

  function build({ amount, coins }, L) {
    if (new Set(coins).size !== coins.length) throw new Error('coins: each coin value may appear only once.');
    const n = coins.length;
    const r = recorder(['Base cases', 'Fill the table']);
    const set = k => (k ? `{${coins.slice(0, k).join(', ')}}` : 'no coins');
    const ways = k => `${k} way${k === 1 ? '' : 's'}`;

    /* dp[0][a] for a > 0 is 0 from the start, exactly as a new Java int array is. Other cells appear when written. */
    const dp = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: amount + 1 }, (_, a) => (i === 0 && a > 0 ? 0 : null)));
    const rowLabels = ['no coins', ...coins.map((_, k) => coins.slice(0, k + 1).join(','))];
    const colLabels = Array.from({ length: amount + 1 }, (_, a) => String(a));
    const views = (i, a, marks, hot) => {
      const coin = i > 0 ? coins[i - 1] : null;
      return [
        { type: 'grid', label: 'dp table: rows = coins allowed so far, columns = amount to make', cells: dp.map(row => row.map(v => (v == null ? '' : v))), marks: marks || {}, rowLabels, colLabels },
        { type: 'vars', items: { i: i ?? '–', coin: coin ?? '–', a: a ?? '–', 'a - coin': coin != null && a != null && a >= coin ? a - coin : '–' }, hot: hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> count the different combinations of coins from <b>[${coins.join(', ')}]</b> that add up to <b>${amount}</b>. Each coin value may be used as many times as you like, and the order of the coins does not matter: 1 + 2 and 2 + 1 are the same combination.</p><p><b>The plan:</b> allow the coins one at a time, and for each set of allowed coins count the ways to make every amount from 0 up to ${amount}, reusing the counts already in the table.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> each row is labelled with the coins allowed so far (the first row allows none), and each column is an amount from 0 to ${amount}. Cell <code>dp[i][a]</code> will hold the number of combinations that make amount <code>a</code> using only the first <code>i</code> coins. The first row already shows 0 for every amount above 0: with no coins nothing can be paid, and ${L('Java fills a new <code>int</code> table with 0', 'the code creates the table full of 0s')}. The chips show <code>i</code>, the <code>coin</code> that row adds, the amount <code>a</code>, and <code>a - coin</code>.</p>`,
    });

    for (let i = 0; i <= n; i++) {
      dp[i][0] = 1;
      r.step({
        phase: 0, lines: [4], views: views(i, 0, { [i + ',0']: 'cur' }, ['i']),
        routine: i >= 2, recap: 'base column: one way to make amount 0 (take no coins)',
        html: i === 0
          ? `<p>Fill in the answers that need no thinking, called <b>base cases</b>. Column 0 asks for amount 0. There is exactly one way to make 0: take no coins at all. That counts as one combination, the empty one.</p><div class="calc">dp[0][0] = <b>1</b></div>`
          : `<p>Column 0 again: amount 0 with the coins ${set(i)} allowed. Still exactly one way: take none of them.</p><div class="calc">dp[${i}][0] = <b>1</b></div>`,
      });
    }

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidSkip = false, saidUse = false, saidSmall = false;
    const orderRow = Math.min(2, n);            /* the row whose first cell explains why coins are the outer loop */
    for (let i = 1; i <= n; i++) {
      const coin = coins[i - 1];
      for (let a = 1; a <= amount; a++) {
        const last = i === n && a === amount, start = a === 1;
        const without = dp[i - 1][a];
        const rowIntro = start ? `<p>Row ${i} begins: the coin <b>${coin}</b> is now allowed as well${i === 1 ? `. It is the first coin, which ${L('Java', 'Python')} stores at position 0, so the code reads it with <code>coins[i - 1]</code>` : ''}.</p>` : '';
        const order = start && i === orderRow
          ? `<p><b>Why the coins are the outer loop:</b> a whole row is finished for one coin before the next coin is even looked at. So every combination is built in one fixed order of coins, and 1 + 2 can never also be counted as 2 + 1. If the amounts were the outer loop and each amount tried every coin as its last coin, both orders would be counted, and the total would be too large. (The shorter version of this code that keeps a single row depends on the same order.)</p>`
          : '';
        const ask = `<p>Cell <code>dp[${i}][${a}]</code>: how many combinations make ${a} using only ${set(i)}? Split them into two groups: those with no ${coin} in them, and those with at least one ${coin}.</p>`;
        const skipText = saidSkip
          ? `<p><b>No ${coin}:</b> the cell <span class="rd">above</span> says ${set(i - 1)} make${i - 1 === 1 ? 's' : ''} ${a} in ${ways(without)}.</p>`
          : `<p><b>No ${coin}:</b> then ${i === 1 ? 'there are no coins left to use' : `only ${set(i - 1)} may be used`}, and that count is already in the cell <span class="rd">above</span>: ${without}. Every cell starts from the cell above.</p>`;
        saidSkip = true;
        if (a < coin) {
          dp[i][a] = without;
          const again = repeat('small');
          const smallText = saidSmall
            ? `<p><b>At least one ${coin}:</b> impossible, ${coin} is larger than ${a}.</p>`
            : `<p><b>At least one ${coin}:</b> impossible, because ${coin} is larger than the amount ${a} (the test <code>a &gt;= coin</code> is ${L('false', 'not true')}). So the second group is empty and the count stays as it was.</p>`;
          saidSmall = true;
          r.step({
            phase: 1, lines: start ? [7, 9, 10] : [9, 10],
            views: views(i, a, { [(i - 1) + ',' + a]: 'read', [i + ',' + a]: last ? (without ? 'match' : 'bad') : 'cur' }, start ? ['i', 'coin', 'a'] : ['a']),
            routine: again && !start && !last, recap: 'coin larger than the amount: copied the cell above',
            html: `${rowIntro}${ask}${skipText}${smallText}${order}
                   <div class="calc">dp[${i}][${a}] = dp[${i - 1}][${a}] = <b>${without}</b></div>`,
          });
        } else {
          const rest = a - coin, withCoin = dp[i][rest], v = without + withCoin;
          dp[i][a] = v;
          const exact = rest === 0 && !repeat('exact', 1);
          const both = without > 0 && withCoin > 0 && !repeat('both', 1);
          const again = repeat('use');
          const useText = saidUse
            ? `<p><b>At least one ${coin}:</b> set one ${coin} aside, ${a} - ${coin} = ${rest} is left. The cell <span class="rd">${coin} column${coin === 1 ? '' : 's'} to the left in this row</span> says ${set(i)} make${i === 1 ? 's' : ''} ${rest} in ${ways(withCoin)}.</p>`
            : `<p><b>At least one ${coin}:</b> set one ${coin} aside. What is left to make is ${a} - ${coin} = ${rest}, and the ${coin} is still allowed for that, because a coin may be used again and again. So look in the <em>same</em> row, <span class="rd">${coin} column${coin === 1 ? '' : 's'} to the left</span>: <code>dp[${i}][${rest}]</code> = ${withCoin}. A combination is in exactly one of the two groups, so the counts are added.</p>`;
          saidUse = true;
          const notes = (exact ? `<p>Here the amount left is 0, and the 1 in column 0 stands for "nothing more is needed": that is the combination made of this one coin alone.</p>` : '')
            + (both ? `<p>This is the first cell where both groups have combinations of their own, so the new coin really adds new ways here.</p>` : '');
          r.step({
            phase: 1, lines: start ? [7, 9, 10, 11] : [9, 10, 11],
            views: views(i, a, { [(i - 1) + ',' + a]: 'read', [i + ',' + rest]: 'read', [i + ',' + a]: last ? (v ? 'match' : 'bad') : 'cur' }, start ? ['i', 'coin', 'a', 'a - coin'] : ['a', 'a - coin']),
            routine: again && !exact && !both && !start && !last,
            recap: without > 0 && withCoin > 0 ? `both groups count: dp[${i}][${a}] = ${without} + ${withCoin} = ${v}` : 'coin fits: cell above + the cell one coin to the left in the same row',
            html: `${rowIntro}${ask}${skipText}${useText}${notes}${order}
                   <div class="calc">dp[${i}][${a}] = dp[${i - 1}][${a}] + dp[${i}][${rest}] = ${without} + ${withCoin} = <b>${v}</b></div>`,
          });
        }
      }
    }

    const ans = dp[n][amount];
    r.step({
      lines: [15], done: true, answer: { label: 'Combinations', text: ans },
      views: views(n, amount, { [n + ',' + amount]: ans ? 'match' : 'bad' }),
      html: `<p>${amount === 0 ? 'The amount is 0, so only the base column was needed. ' : 'The table is full. '}The bottom-right cell allows every coin and asks for the full amount: ${ans ? `<span class="eq">${amount} can be made in <b>${ans}</b> way${ans === 1 ? '' : 's'}.</span>` : `<span class="no">${amount} cannot be made from [${coins.join(', ')}] at all: <b>0</b> ways.</span>`}</p>
             <p>It is correct because every combination either contains the newest coin or does not, each cell counted both groups exactly once, and the fixed order of coins means no combination is counted twice.</p>
             <div class="calc">dp[${n}][${amount}] = <b>${ans}</b></div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'coin-change-ii',
    category: '2-D DP',
    title: 'Coin Change II',
    subtitle: 'Count the combinations, one coin at a time',
    goal: 'Count how many different sets of coins add up to an amount, when every coin can be used any number of times.',
    complexity: 'O(n·amount) time · O(n·amount) space',
    idea: 'Count the combinations of coins that add up to an amount; order does not matter, and coins can repeat. Listing every combination explodes as the amount grows. The trick: allow the coins <em>one at a time</em>. For each new coin a combination either leaves it out (the row above) or contains at least one of it (the same row, one coin to the left).',
    insight: `<span class="k">dp[i][a] = combinations that make amount a using only the first i coins</span>
dp[i][0] = 1                               <span class="k">one way to make 0: take nothing</span>
dp[i][a] = dp[i-1][a]                      <span class="k">no coin i at all</span>
         + dp[i][a - coin]                 <span class="k">at least one coin i (same row: it may repeat), if a >= coin</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int change(int amount, int[] coins) {',
        '    int n = coins.length;',
        '    int[][] dp = new int[n + 1][amount + 1];',
        '    for (int i = 0; i <= n; i++) dp[i][0] = 1;',
        '',
        '    for (int i = 1; i <= n; i++) {',
        '        int coin = coins[i - 1];',
        '        for (int a = 1; a <= amount; a++) {',
        '            dp[i][a] = dp[i - 1][a];',
        '            if (a >= coin) {',
        '                dp[i][a] += dp[i][a - coin];',
        '            }',
        '        }',
        '    }',
        '    return dp[n][amount];',
        '}',
      ],
    },
    inputs: [
      { id: 'amount', label: 'amount (0 to 10)', type: 'int', lo: 0, hi: 10, value: 5 },
      { id: 'coins', label: 'coins (up to 4, all different)', type: 'ints', max: 4, min: 1, lo: 1, hi: 10, value: [1, 2, 5] },
    ],
    presets: [
      { label: '5 from [1, 2, 5]', values: { amount: 5, coins: [1, 2, 5] } },
      { label: '6 from [2, 3, 4]', values: { amount: 6, coins: [2, 3, 4] } },
      { label: '3 from [2] (impossible)', values: { amount: 3, coins: [2] } },
      { label: 'amount 0', values: { amount: 0, coins: [1, 2] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the cells it reads (above = without the coin, same row to the left = with it)' },
      { tone: 'match', label: 'accepted: the answer cell, when there is at least one combination' },
      { tone: 'bad', label: 'rejected: the answer cell, when the amount cannot be made' },
    ],
    answerHint: 'The answer is the bottom-right cell, once the table is full.',
    openAt: 6, /* dp[1][1] of the first preset: the first cell that applies the recurrence */
    build,
  });
})();
