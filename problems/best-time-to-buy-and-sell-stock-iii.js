/* Best Time to Buy and Sell Stock III: at most two trades. Four running states buy1, sell1, buy2, sell2, updated once per day. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ prices }, L) {
    const p = prices.slice(), n = p.length;
    const r = recorder(['Start values', 'Day by day', 'Answer']);
    const NEG = -Infinity;                                  /* stands for Integer.MIN_VALUE: "not possible yet" */
    const NAMES = ['buy1', 'sell1', 'buy2', 'sell2'];
    const state = [NEG, 0, NEG, 0];
    /* hist[row][col]: col 0 is the start value, col d + 1 the value after day d. null = not filled yet. */
    const hist = NAMES.map((_, k) => [state[k]].concat(Array(n).fill(null)));
    const colLabels = ['start'].concat(p.map((_, d) => 'd' + d));
    const fmt = v => (v == null ? '' : v === NEG ? '−∞' : String(v));
    const par = v => (v === NEG ? '−∞' : v < 0 ? `(${v})` : String(v));

    /* o: { day, gm: grid marks 'row,col', hot } */
    const views = (o = {}) => [
      { type: 'array', kind: 'bars', label: 'prices (one bar per day)', items: p, pointers: { price: o.day ?? null },
        marks: o.day == null ? {} : { [o.day]: 'read' } },
      { type: 'grid', label: 'the four states after each day (the code keeps only the newest column)', cells: hist.map(row => row.map(fmt)),
        marks: o.gm || {}, rowLabels: NAMES, colLabels },
      { type: 'vars', items: { price: o.day == null ? '–' : p[o.day], buy1: fmt(state[0]), sell1: fmt(state[1]), buy2: fmt(state[2]), sell2: fmt(state[3]) }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> one share costs [${p.join(', ')}] on days 0 to ${n - 1}. You may make <b>at most two trades</b>, where a trade is one buy followed later by one sell, and the first trade must be finished before the second begins. Find the most profit.</p>`
        + `<p><b>The plan:</b> trying every pair of trades means checking every choice of four days. Instead walk through the days once, keeping four numbers: the best money you can have at each of the four stages of "buy, sell, buy, sell".</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the bars are the prices, and the pointer <code>price</code> will mark the day being read. The table has one row per variable of the code and one column per day (d0 is day 0), plus a <b>start</b> column for the values before any day. The code itself keeps only four numbers and overwrites them each day; the table keeps the older columns so you can see the history. The chips show today's price and the four current values.</p>`,
    });
    r.step({
      lines: [2, 3], views: views({ gm: { '0,0': 'cur', '1,0': 'cur', '2,0': 'cur', '3,0': 'cur' }, hot: NAMES }),
      html: `<p>What each number means. Money starts at 0; buying takes the price away, selling adds it. Each one is the <b>most money you can have</b>, using the days seen so far, when you are at that stage:</p>`
        + `<div class="calc">buy1  = holding your first share<br>sell1 = first trade finished (or not started)<br>buy2  = holding your second share<br>sell2 = second trade finished (or fewer trades made)</div>`
        + `<p>Before day 0: with nothing bought or sold your money is 0, so <code>sell1</code> and <code>sell2</code> start at 0. You cannot be holding a share yet, so <code>buy1</code> and <code>buy2</code> start at ${L('<code>Integer.MIN_VALUE</code>, the lowest <code>int</code>', '<code>float("-inf")</code>, Python\'s minus infinity')}, shown as −∞. It means "not possible yet" and loses every <code>${L('Math.max', 'max')}</code>.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    for (let d = 0; d < n; d++) {
      const price = p[d], col = d + 1, first = d === 0;
      const neg = price === 0 ? '0' : '-' + price;
      const steps = [];
      for (let k = 0; k < 4; k++) {
        const isBuy = k % 2 === 0, name = NAMES[k], old = state[k];
        const src = k === 0 ? 0 : state[k - 1];             /* buy1 starts from 0 money; the others from the row above, today's value */
        const cand = isBuy ? src - price : src + price;
        const val = Math.max(old, cand), up = val > old;
        state[k] = val; hist[k][col] = val;
        const gm = { [k + ',' + (col - 1)]: 'read', [k + ',' + col]: 'cur' };
        if (k > 0) gm[(k - 1) + ',' + col] = 'read';
        const srcName = k === 0 ? '' : NAMES[k - 1];
        let why;
        if (k === 0) why = first
          ? `<p>Day 0, price ${price}. <code>${L('for (int price : prices)', 'for price in prices')}</code> means "take each price in turn". First <code>buy1</code>: to be holding your first share you either bought it on an earlier day (the old <code>buy1</code>, ${fmt(old)}) or you buy it today, which turns your 0 into ${neg}. Keep the better. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
          : `<p>Day ${d}, price ${price}. <code>buy1</code>: keep the cheapest first purchase so far (${fmt(old)}), or buy today instead (${neg}).</p>`;
        else if (k === 1) why = first
          ? `<p><code>sell1</code>: either the first trade was already finished (the old <code>sell1</code>, ${fmt(old)}), or you sell the first share today: the money while holding it, <code>buy1</code> = ${fmt(src)}, plus today's price ${price}.</p><p>Note that <code>buy1</code> was updated a moment ago. If that purchase happened today, selling today gives ${par(src)} + ${price} = 0: an empty trade that earns nothing and so can never make the answer too large. That is why the four lines may safely run in this order.</p>`
          : `<p>Day ${d}, <code>sell1</code>: keep the best single trade so far (${fmt(old)}), or sell the first share today for ${price}, starting from <code>buy1</code> = ${fmt(src)}.</p>`;
        else if (k === 2) why = first
          ? `<p><code>buy2</code>: the second share is paid for out of whatever the first trade earned. Either you were already holding it (the old <code>buy2</code>, ${fmt(old)}), or you buy it today: <code>sell1</code> = ${fmt(src)} minus the price ${price}. Reading <code>sell1</code>, never <code>buy1</code>, is what forces the first trade to be finished before the second begins.</p>`
          : `<p>Day ${d}, <code>buy2</code>: keep the earlier second purchase (${fmt(old)}), or buy today at ${price} with the first trade's profit, <code>sell1</code> = ${fmt(src)}.</p>`;
        else why = first
          ? `<p><code>sell2</code>: either both trades were already finished (the old <code>sell2</code>, ${fmt(old)}), or you sell the second share today: <code>buy2</code> = ${fmt(src)} plus the price ${price}. This is the number the ${L('method', 'function')} returns at the end.</p><p>Each of the four rules is right for the same reason: to be at a stage today you were either there already, or you arrive today from the stage just before it, and the best money for that earlier stage is already known.</p>`
          : `<p>Day ${d}, <code>sell2</code>: keep the best result so far (${fmt(old)}), or sell the second share today for ${price}, starting from <code>buy2</code> = ${fmt(src)}.</p>`;
        const calc = k === 0
          ? `buy1 = max(${fmt(old)}, ${neg}) = <b>${fmt(val)}</b>`
          : `${name} = max(${fmt(old)}, ${srcName} ${isBuy ? '-' : '+'} price) = max(${fmt(old)}, ${par(src)} ${isBuy ? '-' : '+'} ${price}) = max(${fmt(old)}, ${fmt(cand)}) = <b>${fmt(val)}</b>`;
        steps.push({
          phase: 1, lines: k === 0 ? [4, 5] : [5 + k], up,
          routine: !first && !up && repeat(name + '-same'),
          recap: up ? `${name} rose from ${fmt(old)} to ${fmt(val)} on day ${d}` : `a state kept its value`,
          views: views({ day: d, gm, hot: [name] }),
          html: why + `<div class="calc">${calc}  ${up ? `<span class="eq">${isBuy ? 'buy today' : 'sell today'}: improved</span>` : '<span class="rd">no change</span>'}</div>`,
        });
      }
      /* Improving steps are always shown. Never hide a whole day: if nothing improved, its first step stays. */
      if (steps.every(s => s.routine)) steps[0].routine = false;
      /* The last day's sell2 is the answer, so it is always shown. */
      if (d === n - 1) steps[3].routine = false;
      steps.forEach(s => { delete s.up; r.step(s); });
    }

    const ans = state[3];
    r.step({
      phase: 2, lines: [10], views: views({ day: n - 1, gm: { ['3,' + n]: 'match' }, hot: ['sell2'] }), done: true,
      answer: { label: 'Max profit', text: ans },
      html: `<p>Every day has been read. <code>sell2</code> = <b>${ans}</b> is the most money after finishing the second trade.</p>`
        + `<p><span class="eq">The most profit is ${ans}.</span> It is correct because <code>sell2</code> covers every plan with two trades, and also plans with one trade or none: a trade bought and sold on the same day earns 0, so "at most two" is included.${ans === 0 ? ' Here the price never rises after a day you could buy on, so the best plan is not to trade.' : ''}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'best-time-to-buy-and-sell-stock-iii',
    category: '2-D DP',
    title: 'Best Time to Buy and Sell Stock III',
    subtitle: 'At most two trades: four running states buy1, sell1, buy2, sell2',
    goal: 'Find the most profit from at most two buy-then-sell trades of one share, where the second trade starts only after the first has ended.',
    complexity: 'O(n) time · O(1) space',
    idea: 'You know the price of a share on each day and may trade at most twice. Trying every pair of trades means choosing four days, which is far too many combinations. Instead think of the two trades as four stages in a fixed order: buy, sell, buy, sell. For each stage keep one number, the most money you can have when you are at that stage, and update the four numbers once per day. Each stage only ever looks at the stage just before it.',
    insight: `buy1  = max(buy1,  -price)          <span class="k">hold the 1st share</span>
sell1 = max(sell1, buy1 + price)    <span class="k">1st trade done</span>
buy2  = max(buy2,  sell1 - price)   <span class="k">hold the 2nd share</span>
sell2 = max(sell2, buy2 + price)    <span class="k">2nd trade done: the answer</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int[] prices) {',
        '    int buy1 = Integer.MIN_VALUE, sell1 = 0;',
        '    int buy2 = Integer.MIN_VALUE, sell2 = 0;',
        '    for (int price : prices) {',
        '        buy1 = Math.max(buy1, -price);',
        '        sell1 = Math.max(sell1, buy1 + price);',
        '        buy2 = Math.max(buy2, sell1 - price);',
        '        sell2 = Math.max(sell2, buy2 + price);',
        '    }',
        '    return sell2;',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (0 to 99, up to 8 days)', type: 'ints', max: 8, min: 1, lo: 0, hi: 99, value: [3, 3, 5, 0, 0, 3, 1, 4] },
    ],
    presets: [
      { label: 'two separate trades', values: { prices: [3, 3, 5, 0, 0, 3, 1, 4] } },
      { label: 'one long rise', values: { prices: [1, 2, 3, 4, 5] } },
      { label: 'prices only fall', values: { prices: [7, 6, 4, 3, 1] } },
      { label: 'a single day', values: { prices: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the value being written' },
      { tone: 'read', label: 'looked at: the old value, the stage before it, and today\'s price' },
      { tone: 'match', label: 'accepted: the value that is the answer' },
      { label: both('−∞ = not possible yet (Integer.MIN_VALUE)', '−∞ = not possible yet (float("-inf"))') },
    ],
    answerHint: 'sell2, once the last day is read',
    openAt: 3,
    build,
  });
})();
