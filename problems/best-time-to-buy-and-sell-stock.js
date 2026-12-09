/* Best Time to Buy and Sell Stock: one pass, remembering the lowest price so far. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ prices }, L) {
    const MP = L('minPrice', 'min_price');
    const p = prices.slice(), n = p.length;
    const r = recorder(['Scan the days']);
    let minIdx = 0, best = 0, bestBuy = null, bestSell = null;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const soFar = () => ({ label: 'Best so far', text: best ? `${best} (buy at ${p[bestBuy]}, sell at ${p[bestSell]})` : '0 (no trade)' });

    const views = (day, o = {}) => {
      const m = o.final ? {} : { [minIdx]: 'path' };
      if (o.final && best) { for (let i = 0; i < n; i++) m[i] = 'dim'; m[bestBuy] = 'match'; m[bestSell] = 'match'; }
      Object.assign(m, o.marks);
      return [
        { type: 'array', kind: 'bars', label: 'prices, one bar per day', items: p, marks: m,
          pointers: o.final ? { buy: best ? bestBuy : null, sell: best ? bestSell : null } : { min: minIdx, day },
          window: o.final ? (best ? [bestBuy, bestSell] : undefined) : day != null ? [minIdx, day] : undefined },
        { type: 'vars', items: { [MP]: p[minIdx], day: day ?? '–', 'prices[day]': day == null ? '–' : p[day], profit: o.profit ?? '–', best }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> these are the prices of one stock on ${n} day${n === 1 ? '' : 's'} in a row. Buy on one day and sell on a later day so the profit (sell price minus buy price) is as large as possible. If no trade makes money, the answer is 0.</p>`
        + `<p><b>The plan:</b> trying every pair of days takes about n² checks. Instead go through the days once as the selling day, and remember the lowest price seen so far: that is always the best day to have bought.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is the price on one day, a taller bar is a higher price, and days are counted from 0. The pointer <code>min</code> marks the cheapest day seen so far, and its price is the chip <code>${MP}</code>, starting with day 0 at ${p[0]}. The pointer <code>day</code> will mark the day being tried as the selling day, and the shaded band runs from the buying day to the selling day. <code>profit</code> is what that trade earns and <code>best</code> is the largest profit found so far.</p>`,
    });

    for (let day = 1; day < n; day++) {
      const profit = p[day] - p[minIdx];
      const calc = `profit = ${p[day]} - ${p[minIdx]} = <b>${profit}</b>`;
      if (profit > best) {
        const old = best;
        best = profit; bestBuy = minIdx; bestSell = day;
        r.step({
          lines: [4, 5, 6], views: views(day, { marks: { [day]: 'cur' }, profit, hot: ['profit', 'best'] }), answer: soFar(),
          html: `<p>Try selling on day ${day} at <b>${p[day]}</b>. The best day to have bought is the cheapest one before it: day ${minIdx} at ${p[minIdx]}.</p><div class="calc">${calc} &gt; ${old}  <span class="eq">new best</span></div>`,
        });
      } else if (p[day] < p[minIdx]) {
        const oldIdx = minIdx;
        r.step({
          routine: repeat('low'), recap: `day ${day} at ${p[day]} is cheaper than ${p[oldIdx]}: it became the new lowest price`,
          lines: [4, 5, 6, 7], views: (minIdx = day, views(day, { marks: { [day]: 'path', [oldIdx]: 'read' }, profit, hot: [MP] })), answer: soFar(),
          html: `<p>Try selling on day ${day} at <b>${p[day]}</b>, having bought on day ${oldIdx} at ${p[oldIdx]}.</p><div class="calc">profit = ${p[day]} - ${p[oldIdx]} = <b>${profit}</b>  <span class="rd">a loss, best stays ${best}</span></div><p>But ${p[day]} is lower than ${p[oldIdx]}, so day ${day} is now the cheapest day seen. Any later sale earns more buying here than buying on day ${oldIdx}, so remember it: <code>${MP} = ${p[day]}</code>.</p>`,
        });
      } else {
        r.step({
          routine: repeat('same'), recap: `selling on day ${day} at ${p[day]} would earn ${profit}, not more than ${best}`,
          lines: [4, 5, 6], views: views(day, { marks: { [day]: 'cur' }, profit, hot: ['profit'] }), answer: soFar(),
          html: `<p>Try selling on day ${day} at <b>${p[day]}</b>, having bought at the lowest price so far, ${p[minIdx]} on day ${minIdx}.</p><div class="calc">${calc}, not more than ${best}  <span class="rd">best stays</span></div><p>${p[day]} is not below ${p[minIdx]} either, so the lowest price stays where it is.</p>`,
        });
      }
    }

    r.step({
      lines: [9], views: views(null, { final: true }), done: true,
      answer: { label: 'Max profit', text: best ? `${best} (buy at ${p[bestBuy]}, sell at ${p[bestSell]})` : '0 (no trade)' },
      html: best
        ? `<p><span class="eq">Done.</span> The largest profit is <b>${best}</b>: buy on day ${bestBuy} at ${p[bestBuy]} and sell on day ${bestSell} at ${p[bestSell]}. Every day was tried as the selling day together with the cheapest day before it, and no other buying day could do better for that sale, so nothing was missed.</p>`
        : `<p><span class="no">No trade makes money.</span> ${n === 1 ? 'There is only one day, so there is no later day to sell on.' : 'Every day was tried as the selling day together with the cheapest day before it, and the price was never higher than that.'} The answer is <b>0</b>: do not buy at all.</p>`,
    });
    return r.finish();
  }

  const insight = mp => `<span class="k">invariant: ${mp} = lowest price on any day before today</span>
profit today = prices[day] - ${mp}
best = largest profit seen   <span class="k">stays 0 if prices only fall</span>`;

  AlgoLab.register({
    id: 'best-time-to-buy-and-sell-stock',
    category: 'Sliding Window',
    title: 'Best Time to Buy And Sell Stock',
    subtitle: 'Track the lowest price so far',
    goal: 'Pick one day to buy and a later day to sell so the profit is as large as possible.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Buy once and sell once later for the largest profit. Trying every pair of days takes about n² checks. For any selling day the best buying day is simply the cheapest day before it, so one pass that remembers the lowest price so far is enough.',
    insight: both(insight('minPrice'), insight('min_price')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int[] prices) {',
        '    int minPrice = prices[0];',
        '    int best = 0;',
        '    for (int day = 1; day < prices.length; day++) {',
        '        int profit = prices[day] - minPrice;',
        '        if (profit > best) best = profit;',
        '        if (prices[day] < minPrice) minPrice = prices[day];',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (up to 10)', type: 'ints', max: 10, min: 1, lo: 0, hi: 99, value: [7, 1, 5, 3, 6, 4] },
    ],
    presets: [
      { label: '7 1 5 3 6 4', values: { prices: [7, 1, 5, 3, 6, 4] } },
      { label: 'new low in the middle', values: { prices: [3, 8, 6, 2, 5, 9, 1, 4] } },
      { label: 'prices only fall', values: { prices: [7, 6, 4, 3, 1] } },
      { label: 'one day (edge)', values: { prices: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the day being tried as the selling day' },
      { tone: 'read', label: 'compared: the old lowest price, just beaten by a lower one' },
      { tone: 'match', label: 'accepted: the buying day and selling day of the answer' },
      { tone: 'path', label: 'remembered: the lowest price so far' },
      { tone: 'dim', label: 'ruled out: days not part of the answer' },
      { label: 'shaded band = from the buying day to the selling day' },
    ],
    answerHint: 'No profit found yet',
    openAt: 3,
    build,
  });
})();
