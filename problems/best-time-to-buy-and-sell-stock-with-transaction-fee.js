/* Best Time to Buy and Sell Stock with Transaction Fee: two states per day (hold, cash), filled day by day. */
(function () {
  const { recorder } = AlgoLab;

  function build({ prices, fee }, L) {
    const p = prices.slice(), n = p.length;
    const r = recorder(['Day 0', 'Later days', 'Answer']);
    const hold = Array(n).fill(null), cash = Array(n).fill(null);
    const ROW = { hold: 0, cash: 1 };
    const days = p.map((_, d) => 'd' + d);
    const show = v => (v == null ? '' : v);
    const par = v => (v < 0 ? `(${v})` : String(v));        /* negative numbers in brackets inside a sum */

    /* One helper for every step. marks: { 'hold,2': 'cur' }, priceDay: the bar being read. */
    const views = (day, marks = {}, priceDay = null) => {
      const gm = {};
      Object.entries(marks).forEach(([k, tone]) => { const [row, d] = k.split(','); gm[ROW[row] + ',' + d] = tone; });
      return [
        { type: 'array', kind: 'bars', label: 'prices (one bar per day)', items: p, pointers: { i: day },
          marks: priceDay == null ? {} : { [priceDay]: 'read' } },
        { type: 'grid', label: 'most money possible at the end of each day, by state', cells: [hold.map(show), cash.map(show)],
          marks: gm, rowLabels: ['hold', 'cash'], colLabels: days },
        { type: 'vars', items: { i: day ?? '–', 'prices[i]': day == null ? '–' : p[day], fee } },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null),
      html: `<p><b>Goal:</b> one share costs [${p.join(', ')}] on days 0 to ${n - 1}. You may buy and sell as often as you like, holding at most one share, but every completed trade (one buy plus one sell) costs a fee of ${fee}. Find the most profit.</p>`
        + `<p><b>The plan:</b> trying every plan of buying and selling doubles the work with each day. Instead, for every day keep just two numbers: the most money you could have if you own a share, and the most if you do not. Each day follows from the day before.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><b>Reading the picture:</b> the bars are the prices, and pointer <code>i</code> will mark the day being filled. The table has one column per day (d0 is day 0) and one row per situation, called a <b>state</b>: <b>hold</b> means you own a share at the end of that day, <b>cash</b> means you own nothing. Each cell will hold the most money you can have in that state, where money starts at 0, buying takes the price away, and selling adds the price and takes the fee away. The chips show <code>i</code>, that day's price and the fee.</p>`,
    });

    /* Day 0: the base cases. */
    hold[0] = -p[0];
    r.step({
      lines: [5], views: views(0, { 'hold,0': 'cur' }, 0),
      html: `<p>Day 0 has no day before it, so its two cells are filled directly. A cell filled without looking at other cells is called a <b>base case</b>.</p>`
        + `<p><code>hold[0]</code>: the only way to own a share at the end of day 0 is to buy it today for ${p[0]}. You started with 0, so you are now ${p[0]} down. The fee is not paid yet: this code charges it when the share is sold, once per trade.</p>`
        + `<div class="calc">hold[0] = 0 - ${p[0]} = <b>${hold[0]}</b></div>`,
    });
    cash[0] = 0;
    r.step({
      lines: [6], views: views(0, { 'cash,0': 'cur' }),
      html: `<p><code>cash[0]</code>: to own nothing at the end of day 0, do nothing. You still have the 0 you started with.</p><div class="calc">cash[0] = <b>0</b></div>`,
    });

    /* Later days. A kind of move is routine once it has been shown in full twice. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let firstDay = true;
    for (let i = 1; i < n; i++) {
      const y = i - 1, price = p[i];

      const keep = hold[y], buy = cash[y] - price;
      hold[i] = Math.max(keep, buy);
      const hBuy = buy > keep;
      const hStep = {
        phase: 1, lines: [7, 8], views: views(i, { ['hold,' + y]: 'read', ['cash,' + y]: 'read', ['hold,' + i]: 'cur' }, i),
        routine: repeat(hBuy ? 'hold-buy' : 'hold-keep'),
        recap: hBuy ? `hold[${i}] = ${hold[i]}, buying on day ${i} at ${price}` : `hold[${i}] = ${hold[i]}, keeping the earlier share`,
        html: (firstDay
          ? `<p>Day ${i}, state <b>hold</b>. There are only two ways to own a share at the end of day ${i}. Either you already owned one yesterday and kept it, which leaves your money at <code>hold[${y}]</code> = ${keep}. Or you owned nothing yesterday and buy today for ${price}, which starts from <code>cash[${y}]</code> = ${cash[y]}.</p><p>Take the better of the two. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers. This rule is right because yesterday's cells already hold the best money for their states, and whatever happened before yesterday no longer matters once you know them.</p>`
          : `<p>Day ${i}, state <b>hold</b>: keep the share you had yesterday (<code>hold[${y}]</code> = ${keep}), or buy today at ${price} starting from yesterday's <code>cash[${y}]</code> = ${cash[y]}.</p>`)
          + `<div class="calc">hold[${i}] = max(${keep}, ${cash[y]} - ${price}) = max(${keep}, ${buy}) = <b>${hold[i]}</b>  ${hBuy ? '<span class="eq">buy today</span>' : '<span class="rd">keep (do not buy today)</span>'}</div>`,
      };

      const stay = cash[y], sell = hold[y] + price - fee;
      cash[i] = Math.max(stay, sell);
      const cSell = sell > stay;
      const cStep = {
        lines: [9, 10], views: views(i, { ['cash,' + y]: 'read', ['hold,' + y]: 'read', ['cash,' + i]: 'cur' }, i),
        routine: repeat(cSell ? 'cash-sell' : 'cash-stay'),
        recap: cSell ? `cash[${i}] = ${cash[i]}, selling on day ${i} at ${price} minus the fee ${fee}` : `cash[${i}] = ${cash[i]}, not selling`,
        html: (firstDay
          ? `<p>Day ${i}, state <b>cash</b>. There are only two ways to own nothing at the end of day ${i}. Either you owned nothing yesterday and did nothing, which leaves <code>cash[${y}]</code> = ${stay}. Or you owned a share yesterday (<code>hold[${y}]</code> = ${hold[y]}) and sell it today: the price ${price} comes in and the fee ${fee} goes out. This is the one place the fee is paid, so every trade pays it exactly once.</p>`
          : `<p>Day ${i}, state <b>cash</b>: do nothing (<code>cash[${y}]</code> = ${stay}), or sell the share held yesterday (<code>hold[${y}]</code> = ${hold[y]}) at ${price} and pay the fee ${fee}.</p>`)
          + `<div class="calc">cash[${i}] = max(${stay}, ${par(hold[y])} + ${price} - ${fee}) = max(${stay}, ${sell}) = <b>${cash[i]}</b>  ${cSell ? '<span class="eq">sell today</span>' : '<span class="rd">do not sell today</span>'}</div>`,
      };

      /* Never hide a whole day: if both would be skipped, the cash cell stays on screen. */
      if (hStep.routine && cStep.routine) cStep.routine = false;
      /* The last day's cash cell is the answer, so it is always shown. */
      if (i === n - 1) cStep.routine = false;
      r.step(hStep);
      r.step(cStep);
      firstDay = false;
    }

    const last = n - 1, best = cash[last];
    r.step({
      phase: 2, lines: [12], done: true, answer: { label: 'Max profit', text: best },
      views: views(last, { ['hold,' + last]: 'read', ['cash,' + last]: 'match' }),
      html: `<p>Every day is filled. On the last day, day ${last}, owning a share is never the best ending, because that share was paid for and never sold. So the answer is <code>cash[${last}]</code>.</p>`
        + `<div class="calc">cash[${last}] = <b>${best}</b>   (hold[${last}] = ${hold[last]} is lower)</div>`
        + `<p><span class="eq">The most profit is ${best}.</span> It is correct because every allowed plan ends day ${last} either holding a share or not, and each cell kept the best money any plan can have in that state, with the fee already taken off every sale.${best === 0 ? ' Here no trade earns money after the fee, so the best plan is to do nothing.' : ''}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'best-time-to-buy-and-sell-stock-with-transaction-fee',
    category: '1-D DP',
    title: 'Best Time to Buy and Sell Stock with Transaction Fee',
    subtitle: 'Two states per day: hold a share, or hold only cash',
    goal: 'Find the most profit from buying and selling one share over several days, when every completed trade costs a fixed fee.',
    complexity: 'O(n) time · O(n) space',
    idea: 'You know the price of a share on each day. You may trade as often as you like, one share at a time, but each trade (a buy and its sell) costs a fee. Trying every plan of buy, sell and wait doubles the work with each day, and grabbing every small rise loses money to the fee. Instead, notice that at the end of any day only two situations matter: you <b>hold</b> a share, or you hold only <b>cash</b>. Keep the best money for each, and each day follows from the day before.',
    insight: `hold[i] = max(hold[i-1], cash[i-1] - price)         <span class="k">keep, or buy</span>
cash[i] = max(cash[i-1], hold[i-1] + price - fee)   <span class="k">wait, or sell</span>
<span class="k">the fee is charged on the sell, so once per trade</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int[] prices, int fee) {',
        '    int n = prices.length;',
        '    int[] hold = new int[n];   // own a share',
        '    int[] cash = new int[n];   // own nothing',
        '    hold[0] = -prices[0];',
        '    cash[0] = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        hold[i] = Math.max(hold[i - 1], cash[i - 1] - prices[i]);',
        '        cash[i] = Math.max(cash[i - 1],',
        '                hold[i - 1] + prices[i] - fee);',
        '    }',
        '    return cash[n - 1];',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (1 to 99, up to 8 days)', type: 'ints', max: 8, min: 1, lo: 1, hi: 99, value: [1, 3, 2, 8, 4, 9] },
      { id: 'fee', label: 'fee', type: 'int', lo: 0, hi: 20, value: 2 },
    ],
    presets: [
      { label: 'two trades, fee 2', values: { prices: [1, 3, 2, 8, 4, 9], fee: 2 } },
      { label: 'small dip not worth the fee', values: { prices: [1, 3, 7, 5, 10, 3], fee: 3 } },
      { label: 'prices only fall', values: { prices: [9, 7, 4, 2], fee: 1 } },
      { label: 'a single day', values: { prices: [5], fee: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'looked at: yesterday\'s cells and the price this step uses' },
      { tone: 'match', label: 'accepted: the cell that holds the answer' },
      { label: 'hold = own a share · cash = own nothing' },
    ],
    answerHint: 'Known once the last day is filled',
    openAt: 4,
    build,
  });
})();
