/* Cheapest Flights Within K Stops: Bellman-Ford for k + 1 rounds, writing each round into a copy. Graphs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;
  const INF = Infinity;

  function build({ nodes, flights, src, dst, k }, L) {
    const RN = L('round', 'round_no');
    const n = nodes.length;
    if (n > 6 || flights.length > 7) throw new Error('At most 6 cities and 7 flights.');
    if (!Number.isInteger(k) || k < 0 || k > 3) throw new Error('k must be between 0 and 3.');
    const r = recorder(['Rounds of relaxing']);
    let prices = Array(n).fill(INF), tmp = null;
    const show = v => (v === INF ? '∞' : v);
    const ids = nodes.map(x => String(x.id));
    const fl = f => `${f[0]}→${f[1]}`;

    /* One helper draws every step. o: { fi: flight index, from, to, round, hot, marks } */
    const views = (o = {}) => {
      const marks = { ...(o.marks || {}) }, tmarks = {};
      if (o.from != null) { marks[o.from] = 'cur'; tmarks['0,' + o.from] = 'cur'; }
      if (o.to != null) { marks[o.to] = 'read'; tmarks['1,' + o.to] = 'read'; }
      Object.keys(o.marks || {}).forEach(id => { tmarks['0,' + id] = o.marks[id]; });
      return [
        { type: 'graph', label: `flights (number on an arrow = ticket price; number above a city = prices[city])`, height: 240, nodes,
          edges: flights.map(f => ({ a: f[0], b: f[1], w: f[2], directed: true })),
          marks, edgeMarks: o.fi == null ? {} : { [flights[o.fi][0] + '-' + flights[o.fi][1]]: 'cur' },
          notes: Object.fromEntries(nodes.map(x => [x.id, show(prices[x.id])])) },
        { type: 'array', label: 'flights (checked in this order in every round)', items: flights.map(f => `${fl(f)} $${f[2]}`),
          marks: o.fi == null ? {} : { [o.fi]: 'cur' }, pointers: { f: o.fi ?? null }, showIndex: false },
        { type: 'grid', label: 'prices (read from) and tmp (written to)', colLabels: ids, rowLabels: ['prices', 'tmp'],
          cells: [prices.map(show), tmp ? tmp.map(show) : prices.map(() => '')], marks: tmarks },
        { type: 'vars', items: { src, dst, k, [RN]: o.round ?? '–', 'flights allowed': o.round == null ? '–' : o.round + 1 }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the cheapest way to fly from city <b>${src}</b> to city <b>${dst}</b> with at most <b>${k}</b> stop${k === 1 ? '' : 's'} on the way, which means at most ${k + 1} flight${k === 0 ? '' : 's'}. Return -1 if it cannot be done.</p>`
        + `<p><b>The plan:</b> listing every possible route is far too slow, and the cheapest route overall may use too many flights. So work in rounds: each round lets every route grow by one flight, and after ${k + 1} round${k === 0 ? '' : 's'} the table holds the cheapest prices that use at most ${k + 1} flight${k === 0 ? '' : 's'}.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> each circle is a city and each arrow is a one-way flight; the number beside it is its price, which makes it a <b>weighted edge</b> (a link with a number on it). The row <code>flights</code> lists them in input order, and <code>f</code> will mark the one being checked. The table has two rows: <code>prices</code>, the cheapest price known for each city before the current round, and <code>tmp</code>, the copy this round writes into. The chips show <code>src</code>, <code>dst</code>, <code>k</code>, the <code>${RN}</code> number and how many flights a route may use in it.</p>`,
    });

    prices[src] = 0;
    r.step({
      lines: [3, 4, 5, 6], views: views({ marks: { [src]: 'cur' } }),
      html: `<p>Before any flight is taken, only city ${src} can be reached, and being there costs nothing: <code>prices[${src}] = 0</code>. Every other city starts at ∞, meaning "not reachable yet" (the code calls it <code>INF</code> and uses ${L('<code>Integer.MAX_VALUE</code>, the largest <code>int</code>', '<code>float("inf")</code>, Python\'s infinity')}, for it).</p>`,
    });

    const count = {};
    const repeat = kind => (count[kind] = (count[kind] || 0) + 1) > 2;
    let firstImprove = true, copySaid = false, olderSaid = false;

    for (let round = 0; round <= k; round++) {
      tmp = prices.slice();
      r.step({
        lines: [7, 8], views: views({ round, hot: [RN, 'flights allowed'] }),
        html: `<p><b>Round ${round}</b> begins. Routes may now use up to ${round + 1} flight${round === 0 ? '' : 's'}${round === 0 ? '' : `: one more than the routes in <code>prices</code>, which use at most ${round}`}. <code>${L('prices.clone()', 'prices.copy()')}</code> makes a copy called <code>tmp</code>.</p>`
          + (round === 0
            ? `<p>For the whole round the code <b>reads</b> only from <code>prices</code> and <b>writes</b> only into <code>tmp</code>. That way every new price is an old route plus exactly one more flight.</p>`
            : `<p>As before, the round reads from <code>prices</code> and writes into <code>tmp</code>.</p>`),
      });
      for (let fi = 0; fi < flights.length; fi++) {
        const [from, to, cost] = flights[fi];
        const base = { fi, from, to, round };
        const fresh = tmp[from] < prices[from];           /* `from` got cheaper earlier in this same round */
        if (prices[from] === INF) {
          const chain = fresh ? tmp[from] + cost : null;
          const wouldWin = fresh && chain < tmp[to];
          const breaks = wouldWin && to === dst && round === k;   /* without the copy, the answer would be wrong */
          const lesson = fresh && (!copySaid || breaks);
          r.step({
            routine: !lesson && repeat(fresh ? 'skip-fresh' : 'skip'),
            recap: `flight ${fl(flights[fi])} skipped: prices[${from}] is ∞`,
            lines: [9, 10, 11], views: views(base),
            html: `<p>Flight ${fl(flights[fi])}, $${cost}. <span class="rd"><code>prices[${from}]</code> is ∞</span>: ${round === 0 ? `before this round only city ${src} can be reached` : `no route of at most ${round} flight${round === 1 ? '' : 's'} reaches city ${from}`}, so this flight cannot be used yet. Skip it.</p>`
              + (lesson
                ? `<p><b>${copySaid ? 'The copy matters again.' : 'This is why the copy is needed.'}</b> <code>tmp[${from}]</code> is already ${tmp[from]}, written a moment ago in this same round. Reading it here would give ${tmp[from]} + ${cost} = ${chain} for city ${to}, a route that adds <b>two</b> flights in one round${breaks ? `. That route has ${round + 2} flights, one more than the ${k + 1} allowed, and it would wrongly become the answer` : ''}. Reading the untouched <code>prices</code> keeps each round to one extra flight.</p>`
                : fresh ? `<p><code>tmp[${from}]</code> is ${tmp[from]}, but that was written in this round, and the code reads only <code>prices</code>.</p>` : ''),
          });
          if (lesson) copySaid = true;
          continue;
        }
        const cand = prices[from] + cost, old = tmp[to];
        const older = fresh && !olderSaid
          ? ` Note that the code uses <code>prices[${from}] = ${prices[from]}</code>, not the newer <code>tmp[${from}] = ${tmp[from]}</code>: the newer price already used this round's extra flight.`
          : '';
        if (fresh && !olderSaid) olderSaid = true;
        if (cand < old) {
          tmp[to] = cand;
          r.step({
            lines: [9, 10, 11, 12, 13], views: views(base),
            html: `<p>Flight ${fl(flights[fi])}, $${cost}. City ${from} is reachable for ${prices[from]}, so flying on to city ${to} costs:</p><div class="calc">prices[${from}] + cost = ${prices[from]} + ${cost} = <b>${cand}</b> &lt; tmp[${to}] = ${show(old)}</div>`
              + `<p><span class="eq">Improved.</span> <code>tmp[${to}]</code> drops from ${show(old)} to <b>${cand}</b>.${firstImprove ? ' Checking whether a flight gives its end city a cheaper price, and writing it down if so, is called <b>relaxing</b> that edge.' : ''}${older}</p>`,
          });
          firstImprove = false;
        } else {
          r.step({
            routine: !older && repeat('not-cheaper'),
            recap: `flight ${fl(flights[fi])}: ${prices[from]} + ${cost} = ${cand} is not below tmp[${to}] = ${show(old)}`,
            lines: [9, 10, 11, 12], views: views(base),
            html: `<p>Flight ${fl(flights[fi])}, $${cost}.</p><div class="calc">prices[${from}] + cost = ${prices[from]} + ${cost} = <b>${cand}</b>, not smaller than tmp[${to}] = ${show(old)}</div><p><span class="rd">No improvement.</span> City ${to} can already be reached at least as cheaply, so <code>tmp[${to}]</code> stays ${show(old)}.${older}</p>`,
          });
        }
      }
      const changed = tmp.map((v, i) => (v !== prices[i] ? i : -1)).filter(i => i >= 0);
      prices = tmp; tmp = null;
      r.step({
        lines: [15], views: views({ round, marks: Object.fromEntries(changed.map(i => [i, 'match'])) }),
        html: `<p>Round ${round} has checked every flight. <code>prices = tmp</code> makes the copy the new <code>prices</code>${changed.length ? `; the green cities got cheaper in this round` : `; nothing changed in this round`}.</p><div class="calc">prices = [${prices.map(show).join(', ')}]</div><p>These are the cheapest prices using at most <b>${round + 1}</b> flight${round === 0 ? '' : 's'}. ${round < k ? `<code>${RN}</code> ${round} is still below <code>k</code> = ${k}, so another round follows.` : `That was round <code>k</code> = ${k}, the last one.`}</p>`,
      });
    }

    const ok = prices[dst] !== INF;
    r.step({
      lines: ok ? [17, 18] : [17], done: true, views: views({ marks: { [dst]: ok ? 'match' : 'bad' } }),
      answer: { label: 'Cheapest price', text: ok ? prices[dst] : `-1 (city ${dst} cannot be reached within ${k} stop${k === 1 ? '' : 's'})` },
      html: (ok
          ? `<p><span class="eq"><code>prices[${dst}]</code> is ${prices[dst]}, so return ${prices[dst]}.</span></p>`
          : `<p><span class="no"><code>prices[${dst}]</code> is still ∞, so return -1.</span> City ${dst} cannot be reached with at most ${k + 1} flight${k === 0 ? '' : 's'}.</p>`)
        + `<p>This is correct because each of the ${k + 1} round${k === 0 ? '' : 's'} added at most one flight to every route, so <code>prices</code> holds the cheapest price over all routes of at most ${k + 1} flight${k === 0 ? '' : 's'}, which is at most ${k} stop${k === 1 ? '' : 's'}.</p>`,
    });
    return r.finish();
  }

  const insight = from => `<span class="k">after round r: prices[c] = cheapest way to c with at most r + 1 flights</span>
relax flight ${from} → to:
  if prices[${from}] + cost &lt; tmp[to]:  tmp[to] = prices[${from}] + cost
<span class="k">read prices, write tmp: one round = one more flight, never two</span>`;
  const triangle = [{ id: 0, x: 0, y: 85 }, { id: 1, x: 50, y: 5 }, { id: 2, x: 100, y: 85 }];
  AlgoLab.register({
    id: 'cheapest-flights-within-k-stops',
    category: 'Advanced Graphs',
    title: 'Cheapest Flights Within K Stops',
    subtitle: 'Bellman-Ford: k + 1 rounds, one more flight per round',
    goal: 'Find the lowest total ticket price from one city to another when you may change planes at most k times.',
    complexity: 'O(k × E) time · O(n) space',
    idea: 'Flights are one-way and have prices; find the cheapest trip from src to dst with at most k stops, so at most k + 1 flights. Listing every route is exponential, and the plain cheapest route may use too many flights. The Bellman-Ford idea: do k + 1 rounds, and in each round try every flight once, extending the routes of the previous round by one flight. Writing into a copy keeps a round from chaining two new flights.',
    insight: both(insight('from'), insight('frm')),
    code: {
      lang: 'Java',
      lines: [
        'int findCheapestPrice(int n, int[][] flights,',
        '                      int src, int dst, int k) {',
        '    int INF = Integer.MAX_VALUE;',
        '    int[] prices = new int[n];',
        '    Arrays.fill(prices, INF);',
        '    prices[src] = 0;',
        '    for (int round = 0; round <= k; round++) {',
        '        int[] tmp = prices.clone();  // the copy',
        '        for (int[] f : flights) {  // {from, to, cost}',
        '            int from = f[0], to = f[1], cost = f[2];',
        '            if (prices[from] == INF) continue;',
        '            if (prices[from] + cost < tmp[to])',
        '                tmp[to] = prices[from] + cost;',
        '        }',
        '        prices = tmp;',
        '    }',
        '    if (prices[dst] == INF) return -1;',
        '    return prices[dst];',
        '}',
      ],
    },
    presets: [
      { label: 'cheaper route has too many stops (k = 1)', values: {
        nodes: [{ id: 0, x: 0, y: 50 }, { id: 1, x: 30, y: 5 }, { id: 2, x: 65, y: 100 }, { id: 3, x: 100, y: 50 }],
        flights: [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, k: 1 } },
      { label: 'no stops allowed (k = 0)', values: { nodes: triangle, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 0 } },
      { label: 'one stop allowed (k = 1)', values: { nodes: triangle, flights: [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src: 0, dst: 2, k: 1 } },
      { label: 'too far to reach (k = 1)', values: {
        nodes: [{ id: 0, x: 0, y: 50 }, { id: 1, x: 33, y: 10 }, { id: 2, x: 67, y: 90 }, { id: 3, x: 100, y: 50 }],
        flights: [[0, 1, 100], [1, 2, 100], [2, 3, 100]], src: 0, dst: 3, k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the flight being checked and the city it leaves from' },
      { tone: 'read', label: 'comparing: the city the flight lands in, and its tmp price' },
      { tone: 'match', label: 'accepted: prices that improved in a round, and the answer' },
      { tone: 'bad', label: 'rejected: a destination that cannot be reached in time' },
      { label: '∞ = not reachable yet' },
    ],
    answerHint: 'prices[dst] after k + 1 rounds',
    openAt: 5,
    build,
  });
})();
