/* Best Time to Buy and Sell Stock IV: at most k trades. Arrays buy[j] and sell[j], one pair per trade, updated once per day. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ k, prices }, L) {
    const p = prices.slice(), n = p.length;
    const r = recorder(['Start values', 'Day by day', 'Answer']);
    const NEG = -Infinity;                                  /* stands for Integer.MIN_VALUE: "not possible yet" */
    /* Rows of the picture: sell[0], buy[1], sell[1], ..., buy[k], sell[k]. Row 2j-1 is buy[j], row 2j is sell[j]. */
    const NAMES = ['sell[0]'];
    for (let j = 1; j <= k; j++) NAMES.push(`buy[${j}]`, `sell[${j}]`);
    const state = NAMES.map((_, row) => (row % 2 === 1 ? NEG : 0));
    /* hist[row][col]: col 0 is the start value, col d + 1 the value after day d. sell[0] is 0 for ever. */
    const hist = NAMES.map((_, row) => [state[row]].concat(Array(n).fill(row === 0 ? 0 : null)));
    const colLabels = ['start'].concat(p.map((_, d) => 'd' + d));
    const fmt = v => (v == null ? '' : v === NEG ? '−∞' : String(v));
    const par = v => (v === NEG ? '−∞' : v < 0 ? `(${v})` : String(v));
    const nth = j => ['', 'first', 'second', 'third'][j];
    const fixed = {};
    for (let c = 0; c <= n; c++) fixed['0,' + c] = 'done';

    /* o: { day, j, gm: grid marks 'row,col', hot } */
    const views = (o = {}) => [
      { type: 'array', kind: 'bars', label: 'prices (one bar per day)', items: p, pointers: { price: o.day ?? null },
        marks: o.day == null ? {} : { [o.day]: 'read' } },
      { type: 'grid', label: 'buy[j] and sell[j] after each day (the code keeps only the newest column)', cells: hist.map(row => row.map(fmt)),
        marks: { ...fixed, ...(o.gm || {}) }, rowLabels: NAMES, colLabels },
      { type: 'vars', items: { k, price: o.day == null ? '–' : p[o.day], j: o.j ?? '–', 'buy[j]': o.j == null ? '–' : fmt(state[2 * o.j - 1]), 'sell[j]': o.j == null ? '–' : fmt(state[2 * o.j]) }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> one share costs [${p.join(', ')}] on days 0 to ${n - 1}. You may make <b>at most ${k} trade${k === 1 ? '' : 's'}</b>, where a trade is one buy followed later by one sell, and a trade must be finished before the next one begins. Find the most profit.</p>`
        + `<p><b>The plan:</b> trying every set of trades means choosing up to ${2 * k} days, far too many combinations. Instead walk through the days once and keep, for every trade number j, two numbers: the best money while holding the j-th share, and the best money once j trades are finished.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the bars are the prices, and the pointer <code>price</code> will mark the day being read. The table has one row for each entry of the two ${L('arrays', 'lists')} <code>buy</code> and <code>sell</code>, in the order the trades happen, and one column per day (d0 is day 0) plus a <b>start</b> column. The code overwrites the ${L('arrays', 'lists')} every day; the table keeps the older columns so you can see the history. The chips show the limit <code>k</code>, today's price, the trade number <code>j</code> and its two entries.</p>`,
    });
    const startMarks = {};
    NAMES.forEach((_, row) => { if (row > 0) startMarks[row + ',0'] = 'cur'; });
    r.step({
      lines: [2, 3, 4], views: views({ gm: startMarks }),
      html: `<p>What each entry means. Money starts at 0; buying takes the price away, selling adds it. Using only the days read so far:</p>`
        + `<div class="calc">buy[j]  = most money while holding your j-th share<br>sell[j] = most money with at most j trades finished</div>`
        + `<p>Before day 0 nothing is bought or sold, so every <code>sell[j]</code> is 0${L(', which is what Java puts in a new <code>int</code> array', ': <code>[0] * (k + 1)</code> makes a list of zeros')}. <code>sell[0]</code>, "no trades at all", stays 0 for ever (grey row). You cannot be holding a share yet, so ${L('<code>Arrays.fill</code> sets every <code>buy[j]</code> to <code>Integer.MIN_VALUE</code>, the lowest <code>int</code>', '<code>[float("-inf")] * (k + 1)</code> sets every <code>buy[j]</code> to <code>float("-inf")</code>, Python\'s minus infinity')}, shown as −∞: "not possible yet". It loses every <code>${L('Math.max', 'max')}</code>. (<code>buy[0]</code> exists only so that the numbering starts at 1; it is never used.)</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    for (let d = 0; d < n; d++) {
      const price = p[d], col = d + 1, first = d === 0;
      const steps = [];
      for (let j = 1; j <= k; j++) {
        /* buy[j] */
        {
          const row = 2 * j - 1, old = state[row], src = state[row - 1], cand = src - price;
          const val = Math.max(old, cand), up = val > old;
          state[row] = val; hist[row][col] = val;
          const html = (first && j === 1
            ? `<p>Day 0, price ${price}. <code>${L('for (int price : prices)', 'for price in prices')}</code> means "take each price in turn", and the inner loop handles trade 1, then trade 2, and so on. Start with <code>buy[1]</code>: to be holding your first share you either held it already (the old <code>buy[1]</code>, ${fmt(old)}, the cell to the left) or you buy it today. Buying today starts from the money of "one trade fewer finished", <code>sell[0]</code> = ${fmt(src)}, the cell just above, and pays the price ${price}. Keep the better. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
            : first
              ? `<p>Day 0, trade ${j}: the same two lines, one level down the table. <code>buy[${j}]</code>: the ${nth(j)} share is paid for out of what the earlier trade${j > 2 ? 's' : ''} earned, <code>sell[${j - 1}]</code> = ${fmt(src)}, the cell just above. Reading <code>sell[${j - 1}]</code> is what forces trade ${j - 1} to be finished before trade ${j} begins.</p>`
              : `<p>Day ${d}, price ${price}, trade ${j}. <code>buy[${j}]</code>: keep the earlier purchase (${fmt(old)}), or buy the ${nth(j)} share today starting from <code>sell[${j - 1}]</code> = ${fmt(src)}.</p>`)
            + `<div class="calc">buy[${j}] = max(buy[${j}], sell[${j - 1}] - price) = max(${fmt(old)}, ${par(src)} - ${price}) = max(${fmt(old)}, ${fmt(cand)}) = <b>${fmt(val)}</b>  ${up ? '<span class="eq">buy today: improved</span>' : '<span class="rd">no change</span>'}</div>`;
          steps.push({
            phase: 1, lines: j === 1 ? [5, 6, 7] : [6, 7], up, j,
            routine: !first && !up && repeat('buy-same'),
            recap: up ? `buy[${j}] rose from ${fmt(old)} to ${fmt(val)} on day ${d}` : `an entry kept its value`,
            views: views({ day: d, j, gm: { [row + ',' + (col - 1)]: 'read', [(row - 1) + ',' + col]: 'read', [row + ',' + col]: 'cur' }, hot: ['buy[j]'] }),
            html,
          });
        }
        /* sell[j] */
        {
          const row = 2 * j, old = state[row], src = state[row - 1], cand = src + price;
          const val = Math.max(old, cand), up = val > old;
          state[row] = val; hist[row][col] = val;
          const html = (first && j === 1
            ? `<p><code>sell[1]</code>: either one trade was already finished (the old <code>sell[1]</code>, ${fmt(old)}), or you sell the first share today: the money while holding it, <code>buy[1]</code> = ${fmt(src)}, the cell just above, plus the price ${price}.</p><p><code>buy[1]</code> was updated a moment ago. If that purchase happened today, selling today gives ${par(src)} + ${price} = 0: an empty trade that earns nothing, so it can never make the answer too large. Both rules are right for one reason: to be at a stage today, you were there already (cell to the left) or you arrive today from the stage just before it (cell above).</p>`
            : `<p>${first ? '' : `Day ${d}, trade ${j}. `}<code>sell[${j}]</code>: keep the best result with ${j} trade${j === 1 ? '' : 's'} so far (${fmt(old)}), or sell the ${nth(j)} share today for ${price}, starting from <code>buy[${j}]</code> = ${fmt(src)}.</p>`)
            + `<div class="calc">sell[${j}] = max(sell[${j}], buy[${j}] + price) = max(${fmt(old)}, ${par(src)} + ${price}) = max(${fmt(old)}, ${fmt(cand)}) = <b>${fmt(val)}</b>  ${up ? '<span class="eq">sell today: improved</span>' : '<span class="rd">no change</span>'}</div>`;
          steps.push({
            phase: 1, lines: [8], up, j,
            routine: !first && !up && repeat('sell-same'),
            recap: up ? `sell[${j}] rose from ${fmt(old)} to ${fmt(val)} on day ${d}` : `an entry kept its value`,
            views: views({ day: d, j, gm: { [row + ',' + (col - 1)]: 'read', [(row - 1) + ',' + col]: 'read', [row + ',' + col]: 'cur' }, hot: ['sell[j]'] }),
            html,
          });
        }
      }
      /* Improving steps are always shown. Never hide a whole day: if nothing improved, its first step stays. */
      if (steps.every(s => s.routine)) steps[0].routine = false;
      /* The last day's sell[k] is the answer, so it is always shown. */
      if (d === n - 1) steps[steps.length - 1].routine = false;
      steps.forEach(s => { delete s.up; delete s.j; r.step(s); });
    }

    const ans = state[2 * k];
    r.step({
      phase: 2, lines: [11], views: views({ day: n - 1, j: k, gm: { [(2 * k) + ',' + n]: 'match' }, hot: ['sell[j]'] }), done: true,
      answer: { label: 'Max profit', text: ans },
      html: `<p>Every day has been read. <code>sell[${k}]</code> = <b>${ans}</b> is the most money with at most ${k} trade${k === 1 ? '' : 's'} finished.</p>`
        + `<p><span class="eq">The most profit is ${ans}.</span> It is correct because <code>sell[${k}]</code> covers every plan with ${k} trade${k === 1 ? '' : 's'}${k > 1 ? ', and also plans with fewer: a trade bought and sold on the same day earns 0, so "at most" is included' : ' or none, since a trade bought and sold on the same day earns 0'}.${ans === 0 ? ' Here the price never rises after a day you could buy on, so the best plan is not to trade.' : ''}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'best-time-to-buy-and-sell-stock-iv',
    category: '2-D DP',
    title: 'Best Time to Buy and Sell Stock IV',
    subtitle: 'At most k trades: one buy[j] / sell[j] pair per trade',
    goal: 'Find the most profit from at most k buy-then-sell trades of one share, where each trade ends before the next begins.',
    complexity: 'O(n × k) time · O(k) space',
    idea: 'You know the price of a share on each day and may trade at most k times. Trying every set of trades means choosing up to 2k days, far too many combinations. Instead line the trades up as stages: buy 1, sell 1, buy 2, sell 2, and so on. For each stage keep the most money you can have when you are at it, and update all stages once per day. Each stage only looks at the stage just before it, so a day costs k small steps.',
    insight: `buy[j]  = max(buy[j],  sell[j-1] - price)   <span class="k">hold the j-th share</span>
sell[j] = max(sell[j], buy[j] + price)      <span class="k">j trades done</span>
sell[0] = 0                                 <span class="k">no trades, no money</span>
<span class="k">answer = sell[k]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int k, int[] prices) {',
        '    int[] buy = new int[k + 1];    // holding share j',
        '    int[] sell = new int[k + 1];   // j trades done',
        '    Arrays.fill(buy, Integer.MIN_VALUE);',
        '    for (int price : prices) {',
        '        for (int j = 1; j <= k; j++) {',
        '            buy[j] = Math.max(buy[j], sell[j - 1] - price);',
        '            sell[j] = Math.max(sell[j], buy[j] + price);',
        '        }',
        '    }',
        '    return sell[k];',
        '}',
      ],
    },
    inputs: [
      { id: 'k', label: 'k (trades allowed)', type: 'int', lo: 1, hi: 3, value: 2 },
      { id: 'prices', label: 'prices (0 to 99, up to 7 days)', type: 'ints', max: 7, min: 1, lo: 0, hi: 99, value: [3, 2, 6, 5, 0, 3] },
    ],
    presets: [
      { label: 'k = 2, two trades', values: { k: 2, prices: [3, 2, 6, 5, 0, 3] } },
      { label: 'k = 2, only one trade pays', values: { k: 2, prices: [2, 4, 1] } },
      { label: 'k = 3, three trades', values: { k: 3, prices: [1, 5, 2, 8, 3, 9] } },
      { label: 'k = 2, prices only fall', values: { k: 2, prices: [5, 4, 3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the entry being written' },
      { tone: 'read', label: 'looked at: the old value (left), the stage before it (above), and today\'s price' },
      { tone: 'match', label: 'accepted: the entry that is the answer' },
      { tone: 'done', label: 'will not change: sell[0], no trades, always 0' },
      { label: both('−∞ = not possible yet (Integer.MIN_VALUE)', '−∞ = not possible yet (float("-inf"))') },
    ],
    answerHint: 'sell[k], once the last day is read',
    openAt: 3,
    build,
  });
})();
