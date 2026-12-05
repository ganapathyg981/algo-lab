/* IPO: a min-heap of locked projects ordered by capital needed feeds a max-heap of affordable profits.
   Both heaps are drawn as sorted rows, front cell = what the heap hands back next. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static int findMaximizedCapital(int k, int w,',
    '        int[] profits, int[] capital) {',
    '    // locked: {capital, profit}, least capital on top',
    '    PriorityQueue<int[]> locked =',
    '        new PriorityQueue<>((a, b) -> a[0] - b[0]);',
    '    // ready: profits we can afford, largest on top',
    '    PriorityQueue<Integer> ready =',
    '        new PriorityQueue<>((a, b) -> b - a);',
    '    for (int i = 0; i < profits.length; i++)',
    '        locked.offer(new int[]{capital[i], profits[i]});',
    '    for (int round = 0; round < k; round++) {',
    '        while (!locked.isEmpty() && locked.peek()[0] <= w)',
    '            ready.offer(locked.poll()[1]);',
    '        if (ready.isEmpty()) break;',
    '        w += ready.poll();',
    '    }',
    '    return w;',
    '}',
  ];
  const L = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = { locked: L('PriorityQueue<int[]> locked'), ready: L('PriorityQueue<Integer> ready'), fill: L('i < profits.length'), fill2: L('locked.offer'), round: L('round < k'),
    wh: L('while ('), move: L('ready.offer'), brk: L('break;'), take: L('w += ready.poll()'), ret: L('return w;') };

  function build({ k, w, profits, capital }) {
    if (profits.length !== capital.length) throw new Error('Profits and capital need the same number of entries: one per project.');
    const n = profits.length, w0 = w;
    const r = recorder(['Load the projects', 'Pick projects']);
    let locked = [], ready = [];
    const taken = [];
    const state = Array(n).fill('');                    /* '' | 'path' (ready) | 'match' (done) */
    const ordL = () => locked.sort((x, y) => capital[x] - capital[y] || x - y);
    const ordR = () => ready.sort((x, y) => profits[y] - profits[x] || x - y);
    const views = (o = {}) => {
      const gm = {}, lm = {}, rm = {};
      for (let i = 0; i < n; i++) {
        const t = (o.tone && o.tone[i]) || state[i];
        if (t) { gm[`0,${i}`] = t; gm[`1,${i}`] = t; }
      }
      locked.forEach((i, j) => { const t = o.tone && o.tone[i]; if (t) lm[j] = t; });
      ready.forEach((i, j) => { rm[j] = (o.tone && o.tone[i]) || 'path'; });
      return [
        { type: 'grid', label: 'projects (one column each)', cells: [profits, capital], rowLabels: ['profit', 'capital needed'],
          colLabels: profits.map((_, i) => String(i)), marks: gm },
        { type: 'vars', items: { k, round: o.round ?? '–', w }, hot: o.hot || [] },
        { type: 'array', label: 'locked: min-heap by capital needed (smallest first)', items: locked.map(i => `needs ${capital[i]}: +${profits[i]}`),
          marks: lm, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'ready: max-heap of affordable profits (largest first)', items: ready.map(i => `+${profits[i]}`),
          marks: rm, showIndex: false, emptyText: '(empty)' },
      ];
    };
    const ans = () => ({ label: 'Capital', text: w });

    r.step({
      phase: 0, lines: [LN.locked, LN.locked + 1, LN.ready, LN.ready + 1], views: views(),
      html: `<p><b>Goal:</b> you start with capital (money) <b>w = ${w}</b> and may finish at most <b>k = ${k}</b> of these ${n} project${n === 1 ? '' : 's'}, one after another. A project can only be started if your capital is at least its "capital needed"; finishing it adds its profit to your capital, and the capital needed is not used up. End with as much capital as possible.</p>`
        + `<p><b>The plan:</b> trying every order of projects is far too slow. Each round, look only at the projects you can afford right now and take the one with the largest profit. More capital can only unlock more projects, so the biggest profit is never a mistake.</p>`,
    });
    r.step({
      phase: 0, lines: [LN.locked, LN.locked + 1, LN.ready, LN.ready + 1], views: views(),
      html: `<p><b>Reading the picture:</b> the table has one column per project: its profit and the capital needed to start it. The chips show <code>k</code>, the current <code>round</code> and the capital <code>w</code>.</p>`
        + `<p><code>locked</code> and <code>ready</code> are two heaps. A heap, also called a priority queue, is a collection that always hands back its top item first: <code>locked</code> is a min-heap (the project needing the least capital on top) and <code>ready</code> is a max-heap (the largest profit on top). How a heap arranges itself inside is not the point here, so each is drawn as a sorted row with its top at the front: <b>smallest first</b> for <code>locked</code>, <b>largest first</b> for <code>ready</code>. An entry "needs 2: +5" is a project that needs capital 2 and pays 5.</p>`,
    });

    locked = profits.map((_, i) => i); ordL();
    r.step({
      phase: 0, lines: [LN.fill, LN.fill2], views: views(),
      html: `<p>Put every project into <code>locked</code> as a pair <code>{capital, profit}</code>. The part <code>(a, b) -&gt; a[0] - b[0]</code> tells the heap to rank pairs by capital needed, smallest first, so the easiest project to unlock is always on top. <code>ready</code> stays empty: nothing has been checked against <code>w</code> yet.</p>`,
    });

    const seen = {};
    const repeat = key => (seen[key] = (seen[key] || 0) + 1) > 2;
    let stuck = false, round = 0;
    for (; round < k; round++) {
      let moved = 0;
      while (locked.length && capital[locked[0]] <= w) {
        const i = locked.shift();
        ready.push(i); ordR();
        state[i] = 'path';
        r.step({
          phase: 1, routine: repeat('unlock') && moved > 0, recap: `project ${i} (needs ${capital[i]}, +${profits[i]}) moved to ready`,
          lines: moved === 0 ? [LN.round, LN.wh, LN.move] : [LN.wh, LN.move], views: views({ round, tone: { [i]: 'cur' }, hot: moved === 0 ? ['round'] : [] }), answer: ans(),
          html: (moved === 0 ? `<p>Round ${round} of ${k} (counted from 0), with capital w = ${w}. First unlock everything that has become affordable.</p>` : '')
            + `<p>The top of <code>locked</code> is project ${i}, which needs ${capital[i]}.</p><div class="calc">${capital[i]} ≤ w = ${w}? <b>yes</b></div>`
            + `<p>It is affordable, so it leaves <code>locked</code> and its profit <b>+${profits[i]}</b> goes into <code>ready</code>.${seen.unlock === 1 ? ' <code>peek()</code> looks at the top of a heap without removing it; <code>poll()</code> removes it.' : ''}</p>`,
        });
        moved++;
      }
      const why = !locked.length ? `<code>locked</code> is empty, so there is nothing more to unlock.`
        : `The top of <code>locked</code> now needs ${capital[locked[0]]}, more than w = ${w}. Every project behind it needs at least as much, so the <code>while</code> loop stops${moved ? '' : ' at once'}.`;
      const head = moved === 0 ? `<p>Round ${round} of ${k} (counted from 0), with capital w = ${w}.</p>` : '';
      if (!ready.length) {
        stuck = true;
        r.step({
          phase: 1, lines: [LN.round, LN.wh, LN.brk], views: views({ round, tone: locked.length ? { [locked[0]]: 'bad' } : {} }), answer: ans(),
          html: `${head}<p>${why}</p><p><span class="no"><code>ready</code> is empty: there is no project you can afford.</span> No later round can change that, because the capital only grows when a project is finished. Leave the loop (<code>break</code>).</p>`,
        });
        break;
      }
      const i = ready.shift(), before = w;
      w += profits[i];
      state[i] = 'match'; taken.push(i);
      r.step({
        phase: 1, lines: moved === 0 ? [LN.round, LN.wh, LN.brk, LN.take] : [LN.wh, LN.brk, LN.take], views: views({ round, hot: ['w'] }), answer: ans(),
        html: `${head}<p>${why}</p><p>Take the top of <code>ready</code>, the largest affordable profit: project ${i}, <b>+${profits[i]}</b>.</p>`
          + `<div class="calc">w = ${before} + ${profits[i]} = <b>${w}</b></div>`
          + (ready.length ? `<p>The other affordable ${ready.length === 1 ? 'project stays' : 'projects stay'} in <code>ready</code> for later rounds.</p>` : ''),
      });
    }
    const list = taken.length ? `project${taken.length === 1 ? '' : 's'} ${taken.join(', then ')}` : 'no projects';
    r.step({
      phase: 1, lines: [LN.ret], views: views(), done: true, answer: { label: 'Final capital', text: w },
      html: `<p>${stuck ? `The loop ended early after ${taken.length} project${taken.length === 1 ? '' : 's'}.` : `All ${k} round${k === 1 ? ' is' : 's are'} used.`} You finished ${list}, and the capital ${w === w0 ? `stays at <b>${w}</b>` : `grew from ${w0} to <b>${w}</b>`}.</p>`
        + `<p><span class="eq">Return ${w}.</span> ${taken.length ? 'It is the most possible because every round took the largest profit that was affordable, and a larger capital never makes any project harder to reach.' : 'It is the most possible because no project can be started with this capital, so nothing can be added to it.'}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'ipo',
    category: 'Heap / Priority Queue',
    title: 'IPO',
    subtitle: 'Unlock what you can afford, take the best profit',
    goal: 'Starting with some money, finish at most k projects, each needing a minimum amount to start, and end with as much money as possible.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Each project needs a minimum capital to start and adds its profit when finished; you may do at most k. Trying every order is hopeless. Greedy works with two heaps (a heap, or priority queue, hands back its top item first): a min-heap by capital releases the projects you can now afford into a max-heap by profit, and each round you take that heap\'s top.',
    insight: `locked.peek() needs ≤ w   <span class="k">→ move its profit into ready</span>
ready.poll()              <span class="k">→ the best profit you can afford: w += it</span>
ready empty               <span class="k">→ stuck, stop early</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'k', label: 'k (projects allowed)', type: 'int', lo: 1, hi: 5, value: 2 },
      { id: 'w', label: 'w (starting capital)', type: 'int', lo: 0, hi: 20, value: 2 },
      { id: 'profits', label: 'profits (up to 6)', type: 'ints', max: 6, lo: 0, hi: 20, value: [2, 5, 3, 8, 1] },
      { id: 'capital', label: 'capital needed (same count)', type: 'ints', max: 6, lo: 0, hi: 20, value: [1, 4, 2, 6, 0] },
    ],
    presets: [
      { label: 'unlock as you grow', values: { k: 2, w: 2, profits: [2, 5, 3, 8, 1], capital: [1, 4, 2, 6, 0] } },
      { label: 'k=2 of three', values: { k: 2, w: 0, profits: [1, 2, 3], capital: [0, 1, 1] } },
      { label: 'k=3, a chain', values: { k: 3, w: 0, profits: [1, 2, 3], capital: [0, 1, 2] } },
      { label: 'cannot afford any', values: { k: 3, w: 1, profits: [4, 5, 6], capital: [2, 3, 4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the project being unlocked' },
      { tone: 'match', label: 'accepted: a project that was finished' },
      { tone: 'bad', label: 'rejected: the cheapest locked project, still too expensive' },
      { tone: 'path', label: 'kept aside: affordable projects waiting in ready' },
      { label: 'heap rows = sorted views, front cell is the top' },
    ],
    openAt: 4,
    build,
  });
})();
