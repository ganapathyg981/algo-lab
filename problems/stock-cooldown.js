/* Best Time to Buy and Sell Stock with Cooldown: three states per day (hold, sold, rest), filled day by day. */
(function () {
  const { recorder } = AlgoLab;

  function build({ prices }, L) {
    const p = prices.slice(), n = p.length;
    const r = recorder(['Day 0', 'Later days', 'Answer']);
    const hold = Array(n).fill(null), sold = Array(n).fill(null), rest = Array(n).fill(null);
    const ROW = { hold: 0, sold: 1, rest: 2 };
    const days = p.map((_, d) => 'day\u00a0' + d);
    const show = v => (v == null ? '' : v);
    const par = v => (v < 0 ? `(${v})` : String(v));        /* negative numbers in brackets inside a sum */

    /* One helper for every step. marks: { 'hold,2': 'cur' }, priceDay: the bar being read. */
    const views = (day, marks = {}, priceDay = null) => {
      const gm = {};
      Object.entries(marks).forEach(([k, tone]) => { const [row, d] = k.split(','); gm[ROW[row] + ',' + d] = tone; });
      return [
        { type: 'array', kind: 'bars', label: 'prices (one bar per day)', items: p, pointers: { i: day },
          marks: priceDay == null ? {} : { [priceDay]: 'read' } },
        { type: 'grid', label: 'most money possible at the end of each day, by state', cells: [hold.map(show), sold.map(show), rest.map(show)],
          marks: gm, rowLabels: ['hold', 'sold', 'rest'], colLabels: days },
        { type: 'vars', items: { i: day ?? '–', 'prices[i]': day == null ? '–' : p[day] } },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3, 4, 5], views: views(null),
      html: `<p><b>Goal:</b> one share costs [${p.join(', ')}] on days 0 to ${n - 1}. You may buy and sell as often as you like, holding at most one share, but after selling you must wait one day before buying again (the cooldown): find the most profit.</p>`
        + `<p><b>The plan:</b> for every day, work out the most money you could have in each of three situations, called states, using only the numbers of the day before.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(null),
      html: `<p><b>Reading the picture:</b> the bars are the prices, and pointer <code>i</code> will mark the day being filled. The table has one column per day and one row per state: <b>hold</b> means you own a share at the end of that day, <b>sold</b> means you sold on that day, <b>rest</b> means you own nothing and did not sell that day. Each cell will hold the most money you can have in that state, where money starts at 0, buying takes the price away and selling adds it. The chips show <code>i</code> and that day's price.</p>`,
    });

    /* Day 0: the base cases. */
    hold[0] = -p[0];
    r.step({
      lines: [6], views: views(0, { 'hold,0': 'cur' }, 0),
      html: `<p>Day 0 has no day before it, so its three cells are filled directly. A cell filled without looking at other cells is called a <b>base case</b>.</p>`
        + `<p><code>hold[0]</code>: the only way to own a share at the end of day 0 is to buy it today for ${p[0]}. You started with 0, so you are now ${p[0]} down.</p>`
        + `<div class="calc">hold[0] = 0 - ${p[0]} = <b>${hold[0]}</b></div>`,
    });
    sold[0] = 0;
    r.step({
      lines: [7], views: views(0, { 'sold,0': 'cur' }),
      html: `<p><code>sold[0]</code>: you cannot really sell on day 0, because nothing was bought earlier. The code stores 0, which is what buying and selling on the same day at the same price would give. It can never make a later answer too large.</p>`
        + `<div class="calc">sold[0] = <b>0</b></div>`,
    });
    rest[0] = 0;
    r.step({
      lines: [8], views: views(0, { 'rest,0': 'cur' }),
      html: `<p><code>rest[0]</code>: you did nothing on day 0, so you still have the 0 you started with.</p><div class="calc">rest[0] = <b>0</b></div>`,
    });

    /* Later days. A kind of move is routine once it has been shown in full twice. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let firstDay = true;
    for (let i = 1; i < n; i++) {
      const y = i - 1, price = p[i];

      /* hold[i] */
      const keep = hold[y], buy = rest[y] - price;
      hold[i] = Math.max(keep, buy);
      const hBuy = buy > keep;
      const hStep = {
        phase: 1, lines: [9, 10], views: views(i, { ['hold,' + y]: 'read', ['rest,' + y]: 'read', ['hold,' + i]: 'cur' }, i),
        routine: repeat(hBuy ? 'hold-buy' : 'hold-keep'),
        recap: hBuy ? `hold[${i}] = ${hold[i]}, buying on day ${i} at ${price}` : `hold[${i}] = ${hold[i]}, keeping the share from day ${y}`,
        html: (firstDay
          ? `<p>Day ${i}, state <b>hold</b>. There are two ways to own a share at the end of day ${i}. Either you already owned it yesterday and kept it, which leaves your money at <code>hold[${y}]</code> = ${keep}. Or you buy today for ${price}. Buying is only allowed if you were in <b>rest</b> yesterday, not in <b>sold</b>: that is the cooldown rule. So the buy starts from <code>rest[${y}]</code> = ${rest[y]}.</p><p>Take the better of the two. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>`
          : `<p>Day ${i}, state <b>hold</b>: keep yesterday's share (<code>hold[${y}]</code> = ${keep}), or buy today at ${price} starting from yesterday's rest (<code>rest[${y}]</code> = ${rest[y]}). Yesterday's <b>sold</b> is not allowed here because of the cooldown.</p>`)
          + `<div class="calc">hold[${i}] = max(${keep}, ${rest[y]} - ${price}) = max(${keep}, ${buy}) = <b>${hold[i]}</b>  ${hBuy ? '<span class="eq">buy today</span>' : '<span class="rd">keep (do not buy today)</span>'}</div>`,
      };

      /* sold[i] */
      sold[i] = hold[y] + price;
      const sStep = {
        lines: [11], views: views(i, { ['hold,' + y]: 'read', ['sold,' + i]: 'cur' }, i),
        routine: repeat('sold'), recap: `sold[${i}] = ${sold[i]}, selling at ${price}`,
        html: (firstDay
          ? `<p>Day ${i}, state <b>sold</b>. There is only one way to sell today: you owned a share at the end of yesterday. Your money was <code>hold[${y}]</code> = ${hold[y]}, and selling adds today's price, ${price}.</p>`
          : `<p>Day ${i}, state <b>sold</b>: the share you held yesterday (<code>hold[${y}]</code> = ${hold[y]}) is sold at today's price, ${price}.</p>`)
          + `<div class="calc">sold[${i}] = ${par(hold[y])} + ${price} = <b>${sold[i]}</b></div>`,
      };

      /* rest[i] */
      rest[i] = Math.max(rest[y], sold[y]);
      const rSold = sold[y] > rest[y];
      const rStep = {
        lines: [12], views: views(i, { ['rest,' + y]: 'read', ['sold,' + y]: 'read', ['rest,' + i]: 'cur' }),
        routine: repeat(rSold ? 'rest-sold' : 'rest-keep'),
        recap: rSold ? `rest[${i}] = ${rest[i]}, the day after the sale on day ${y}` : `rest[${i}] = ${rest[i]}, still resting`,
        html: (firstDay
          ? `<p>Day ${i}, state <b>rest</b>. You own nothing and do nothing today, so your money is the same as yesterday. Yesterday you owned nothing either: you were in <b>rest</b> (<code>rest[${y}]</code> = ${rest[y]}) or you had just sold (<code>sold[${y}]</code> = ${sold[y]}), which makes today the waiting day. Take the better of the two.</p>`
          : `<p>Day ${i}, state <b>rest</b>: nothing happens today, so carry over the better of yesterday's two empty-handed states, <code>rest[${y}]</code> = ${rest[y]} and <code>sold[${y}]</code> = ${sold[y]}.</p>`)
          + `<div class="calc">rest[${i}] = max(${rest[y]}, ${sold[y]}) = <b>${rest[i]}</b>  ${rSold ? '<span class="eq">the cooldown day after a sale</span>' : '<span class="rd">no change</span>'}</div>`,
      };

      /* Never hide a whole day: if all three would be skipped, the sale stays on screen. */
      if (hStep.routine && sStep.routine && rStep.routine) sStep.routine = false;
      /* The last day's sold and rest cells decide the answer, so they are always shown. */
      if (i === n - 1) { sStep.routine = false; rStep.routine = false; }
      /* Each step's views were built when its cell was written, so each shows only what is filled so far. */
      r.step(hStep);
      r.step(sStep);
      r.step(rStep);
      firstDay = false;
    }

    const last = n - 1, best = Math.max(sold[last], rest[last]);
    const win = sold[last] > rest[last] ? 'sold' : 'rest';
    const other = win === 'sold' ? 'rest' : 'sold';
    r.step({
      phase: 2, lines: [14], done: true, answer: { label: 'Max profit', text: best },
      views: views(last, { [other + ',' + last]: 'read', [win + ',' + last]: 'match' }),
      html: `<p>Every day is filled. On the last day, day ${last}, owning a share is never the best ending, because that share was paid for and never sold. So the answer is the larger of the two empty-handed states.</p>`
        + `<div class="calc">max(sold[${last}], rest[${last}]) = max(${sold[last]}, ${rest[last]}) = <b>${best}</b></div>`
        + `<p><span class="eq">The most profit is ${best}.</span> It is correct because every allowed plan of buying, selling and waiting ends day ${last} in one of the three states, and each cell kept the best money any plan can have there.${best === 0 ? ' Here no trade earns money, so the best plan is to do nothing.' : ''}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'stock-cooldown',
    category: '2-D DP',
    title: 'Buy and Sell Stock with Cooldown',
    subtitle: 'Three states per day: hold, sold, rest',
    goal: 'Find the most profit from buying and selling one share over several days, when you must wait one day after every sale before buying again.',
    complexity: 'O(n) time · O(n) space',
    idea: 'You know the price of a share on each day. You may buy and sell many times, one share at a time, but the day after a sale you may not buy (the cooldown). Trying every plan of buy, sell and wait doubles the work with each day. Instead, notice that at the end of any day only three situations matter: you <b>hold</b> a share, you just <b>sold</b>, or you <b>rest</b> with nothing. Keep the best money for each of the three, and each day follows from the day before.',
    insight: `hold[i] = max(hold[i-1], rest[i-1] - price)   <span class="k">keep, or buy</span>
sold[i] = hold[i-1] + price                   <span class="k">sell</span>
rest[i] = max(rest[i-1], sold[i-1])           <span class="k">do nothing</span>
<span class="k">buying reads rest, never sold: that is the cooldown</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int[] prices) {',
        '    int n = prices.length;',
        '    int[] hold = new int[n];   // own a share',
        '    int[] sold = new int[n];   // sold today',
        '    int[] rest = new int[n];   // own nothing, free to buy',
        '    hold[0] = -prices[0];',
        '    sold[0] = 0;',
        '    rest[0] = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        hold[i] = Math.max(hold[i - 1], rest[i - 1] - prices[i]);',
        '        sold[i] = hold[i - 1] + prices[i];',
        '        rest[i] = Math.max(rest[i - 1], sold[i - 1]);',
        '    }',
        '    return Math.max(sold[n - 1], rest[n - 1]);',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (0 to 99, up to 8 days)', type: 'ints', max: 8, min: 1, lo: 0, hi: 99, value: [1, 2, 3, 0, 2] },
    ],
    presets: [
      { label: 'two trades with a wait', values: { prices: [1, 2, 3, 0, 2] } },
      { label: 'prices only fall', values: { prices: [5, 4, 3, 2, 1] } },
      { label: 'a single day', values: { prices: [4] } },
      { label: 'eight days', values: { prices: [2, 1, 4, 5, 2, 9, 7, 8] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: yesterday\'s cells and the price this step uses' },
      { tone: 'match', label: 'accepted: the cell that holds the answer' },
      { label: 'hold = own a share · sold = sold that day · rest = own nothing, free to buy' },
    ],
    answerHint: 'Known once the last day is filled',
    openAt: 5,
    build,
  });
})();
