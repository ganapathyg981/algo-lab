/* Best Time to Buy and Sell Stock II: prices as bars, collect every day-to-day rise. */
(function () {
  const { recorder } = AlgoLab;

  function build({ prices }) {
    const p = prices, n = p.length;
    const r = recorder(['Walk the days']);
    let profit = 0;
    const gain = p.map(() => '·');                  /* per day: the rise collected, or '–' for a day that did not rise */
    gain[0] = '–';
    const kept = {};                                /* day -> 'match' once its rise is collected, 'dim' once skipped */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let rises = 0, lastRise = -2, saidChain = false;

    const views = (i, extra, hot) => [
      { type: 'array', kind: 'bars', label: 'prices (one bar per day, index = day)', items: p, marks: { ...kept, ...extra }, pointers: { i } },
      { type: 'array', label: 'collected: how much the price rose from the day before', items: gain, marks: { ...kept, ...(i != null && extra && extra[i] ? { [i]: extra[i] } : {}) } },
      { type: 'vars', items: { i: i ?? '–', profit }, hot: hot || [] },
    ];
    const soFar = () => ({ label: 'Profit so far', text: profit });

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> these are the prices of one share on ${n} day${n === 1 ? '' : 's'} in a row. You may buy and sell as often as you like, holding at most one share at a time. Find the most profit you can make.</p>`
        + `<p><b>The plan:</b> trying every way of choosing buy and sell days is far too many. The trick: look at each day next to the day before, and whenever the price went up, pocket that rise.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is the price on one day, a taller bar is a higher price, and the number under it is the day (index), counted from 0. The pointer <code>i</code> marks today. The row <code>collected</code> will show, for each day, how much was pocketed for the step up from the day before. The chips show <code>i</code> and <code>profit</code>, the money made so far.</p>`,
    });

    for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i];
      if (b > a) {
        rises++;
        const chain = lastRise === i - 1 && !saidChain;
        r.step({
          answer: soFar(), lines: [3, 4], views: views(i, { [i - 1]: 'read', [i]: 'cur' }, ['i']),
          html: `<p>Day ${i}: compare today's price with yesterday's.</p><div class="calc">prices[${i}] = ${b}  &gt;  prices[${i - 1}] = ${a}</div><p><span class="eq">The price went up.</span> Someone who bought yesterday at ${a} and sells today at ${b} makes money.</p>`,
        });
        profit += b - a;
        gain[i] = '+' + (b - a);
        kept[i] = 'match';
        if (chain) saidChain = true;
        r.step({
          answer: soFar(), lines: [5], views: views(i, { [i - 1]: 'read' }, ['profit']),
          html: `<p>Pocket the rise.</p><div class="calc">profit = ${profit - (b - a)} + (${b} - ${a}) = <b>${profit}</b></div>`
            + (rises === 1 ? `<p>The code never names a "buy day" or a "sell day". It only adds up the steps that go up. That is enough, because any buy-then-sell is made of such daily steps.</p>` : '')
            + (chain ? `<p>Two rises in a row: ${p[i - 2]} → ${a} → ${b}. Adding them gives ${a - p[i - 2]} + ${b - a} = ${b - p[i - 2]}, exactly the same as buying at ${p[i - 2]} and holding until ${b}. So collecting day by day loses nothing.</p>` : ''),
        });
        lastRise = i;
      } else {
        gain[i] = '–';
        kept[i] = 'dim';
        const flat = b === a;
        const routine = repeat(flat ? 'flat' : 'fall');
        r.step({
          routine, recap: `day ${i}: ${b} is not above ${a}, nothing collected`, answer: soFar(),
          lines: [3, 4], views: views(i, { [i - 1]: 'read', [i]: 'cur' }, ['i']),
          html: `<p>Day ${i}: compare today's price with yesterday's.</p><div class="calc">prices[${i}] = ${b}  ${flat ? '=' : '&lt;'}  prices[${i - 1}] = ${a}</div>`
            + `<p><span class="rd">${flat ? 'No change' : 'The price fell'}.</span> ${flat ? 'There is nothing to gain here' : `Holding the share over this step would lose ${a - b}`}, so add nothing.${flat ? '' : ' It is as if we had sold yesterday and stayed out.'}</p>`,
        });
      }
    }

    const ups = gain.filter(g => String(g).startsWith('+'));
    r.step({
      lines: [8], views: views(null), done: true, answer: { label: 'Max profit', text: profit },
      html: (n === 1 ? `<p>With one day there is no later day to sell on, so the loop never runs.</p>` : '')
        + `<p><span class="eq">The most profit is ${profit}</span>${ups.length ? `: ${ups.map(g => g.slice(1)).join(' + ')} = ${profit}` : ': the price never rose, so the best choice is not to trade at all'}.</p>`
        + `<p>This is correct because the profit of any buy and sell is the sum of the daily steps between them, and this total takes every step that goes up and none that goes down. No plan can do better than that.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'best-time-to-buy-and-sell-stock-ii',
    category: 'Arrays & Hashing',
    title: 'Best Time to Buy And Sell Stock II',
    subtitle: 'Prices as bars: add up every rise',
    goal: 'Given the price of a share on each day, find the most money you can make if you may buy and sell as many times as you like.',
    complexity: 'O(n) time · O(1) space',
    idea: 'You may buy and sell a share many times, holding at most one at a time. Trying every set of buy and sell days grows explosively. But any trade from a low day to a high day is just the daily steps in between added together, so the best total is simply every upward step, added up.',
    insight: `prices[i] &gt; prices[i-1]   <span class="k">→ profit += prices[i] - prices[i-1]</span>
otherwise                <span class="k">→ add nothing (do not hold over a fall)</span>
<span class="k">a climb 1 → 3 → 6 gives 2 + 3 = 5, the same as buying at 1 and selling at 6</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int maxProfit(int[] prices) {',
        '    int profit = 0;',
        '    for (int i = 1; i < prices.length; i++) {',
        '        if (prices[i] > prices[i - 1]) {',
        '            profit += prices[i] - prices[i - 1];',
        '        }',
        '    }',
        '    return profit;',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (1 to 10, each 0 to 99)', type: 'ints', max: 10, min: 1, lo: 0, hi: 99, value: [7, 1, 5, 3, 6, 4] },
    ],
    presets: [
      { label: 'ups and downs', values: { prices: [7, 1, 5, 3, 6, 4] } },
      { label: 'long climbs', values: { prices: [2, 4, 4, 9, 3, 1, 6, 8] } },
      { label: 'always rising', values: { prices: [1, 2, 3, 4, 5] } },
      { label: 'always falling', values: { prices: [7, 6, 4, 3, 1] } },
    ],
    legend: [
      { tone: 'cur', label: "working on now: today's price" },
      { tone: 'read', label: "comparing: yesterday's price" },
      { tone: 'match', label: 'accepted: a day whose rise was collected' },
      { tone: 'dim', label: 'ruled out: a day that did not rise, nothing collected' },
    ],
    answerHint: 'Profit so far: 0',
    openAt: 4,
    build,
  });
})();
