/* Gas Station: one pass; whenever the tank goes negative, the start moves just past the failing station. */
(function () {
  const { recorder } = AlgoLab;

  function build({ gas, cost }) {
    if (gas.length !== cost.length) throw new Error('gas and cost must have the same number of entries (one pair per station).');
    const n = gas.length;
    const gains = gas.map((g, k) => g - cost[k]);
    const r = recorder(['Scan']);
    let total = 0, tank = 0, start = 0;
    const shown = new Array(n).fill('·');          /* gain row fills in as stations are visited */
    let fails = 0, visits = 0;
    const p = v => (v < 0 ? `(${v})` : `${v}`);

    const views = (i, o = {}) => {
      const marks = {};
      for (let k = 0; k < n; k++) if (k < start && (i == null || k <= i)) marks[k] = 'dim';
      Object.assign(marks, o.marks);
      const ptr = { i: i != null && i < n ? i : null, start: o.hideStart ? null : start };
      return [
        { type: 'array', label: 'gas (fuel you pick up at each station)', items: gas, marks, pointers: ptr },
        { type: 'array', label: 'cost (fuel burned driving to the next station)', items: cost, marks },
        { type: 'array', label: 'gain = gas − cost (filled in as we go)', items: shown.slice(), marks, window: o.win || undefined },
        { type: 'vars', items: { total, tank, start: start >= n ? `${start} (past the end)` : start }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> ${n} gas station${n === 1 ? '' : 's'} stand${n === 1 ? 's' : ''} on a circular road. At station i you pick up <code>gas[i]</code> units of fuel, and driving on to the next station burns <code>cost[i]</code>. Starting with an empty tank, from which station can you drive the whole circle once? Return its index, or -1 if no station works.</p>`
        + `<p><b>The plan:</b> testing every start by driving the full circle is about n × n work. Instead drive past the stations once, tracking the tank. If the tank ever goes below zero, the current start has failed, and so has every station since it, so the next candidate is the station right after. A grand total tells at the end whether any start can work at all.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> rows <code>gas</code> and <code>cost</code> are the input, one column per station, with stations numbered from 0. The third row will fill in with each station's <b>gain</b>, gas minus cost: positive means the station gives more than its road burns. Pointer <code>i</code> marks the station being visited and <code>start</code> the current candidate, with a shaded band from <code>start</code> to <code>i</code> on the gain row. The chips: <code>tank</code> is the fuel left since <code>start</code>, and <code>total</code> is the sum of all gains so far.</p>`,
    });

    for (let i = 0; i < n; i++) {
      const g = gains[i], oTotal = total, oTank = tank;
      total += g; tank += g;
      shown[i] = g;
      visits++;
      const neg = tank < 0;
      r.step({
        lines: [3, 4, 5, 6], views: views(i, { marks: { [i]: 'cur' }, win: [start, i], hot: ['total', 'tank'] }),
        html: `<p>Station ${i}: pick up ${gas[i]}, then burn ${cost[i]} driving on.${visits === 1 ? ' <code>total += gain</code> means "add gain to total".' : ''}</p>`
          + `<div class="calc">gain = ${gas[i]} − ${cost[i]} = <b>${g}</b></div><div class="calc">total = ${oTotal} + ${p(g)} = <b>${total}</b></div><div class="calc">tank = ${oTank} + ${p(g)} = <b>${tank}</b>  ${neg ? '<span class="no">below zero</span>' : '<span class="eq">enough to drive on</span>'}</div>`
          + (neg ? '' : `<p>Starting from station ${start}, the car gets past station ${i} with ${tank} left.</p>`),
      });
      if (neg) {
        const oldStart = start;
        const bad = {};
        for (let k = oldStart; k <= i; k++) bad[k] = 'bad';
        fails++;
        start = i + 1; tank = 0;
        const many = i > oldStart;
        r.step({
          lines: [7, 8, 9], views: views(i, { marks: bad, hot: ['tank', 'start'] }),
          html: `<p><span class="no">The tank would be ${oTank + g}: the car starting at station ${oldStart} runs dry on the road after station ${i}.</span> So station ${oldStart} is not the answer.</p>`
            + (many
              ? `<p>${i === oldStart + 1 ? `Station ${i} is` : `Stations ${oldStart + 1} to ${i} are`} ruled out too. The car reached ${i === oldStart + 1 ? 'it' : 'each of them'} with a tank of 0 or more. Starting there with an empty tank can only be worse, so it would also run dry by station ${i}.</p>`
              : '')
            + `<p>The next candidate is station ${i + 1}${i + 1 >= n ? ', which is past the last station, so the pointer sits on the empty cell' : ''}, with an empty tank.</p>`
            + `<div class="calc">start = ${i} + 1 = <b>${start}</b>,  tank = <b>0</b></div>`
            + (fails === 1 ? `<p><code>total</code> is not reset: it keeps the sum over all stations.</p>` : ''),
        });
      }
    }

    if (total < 0) {
      const m = {};
      for (let k = 0; k < n; k++) m[k] = 'dim';
      r.step({
        lines: [12], views: views(n, { marks: m, hideStart: start >= n, hot: ['total'] }), done: true,
        answer: { label: 'Start station', text: '-1 (impossible)' },
        html: `<p>All stations are visited. <span class="no">total = ${total} is below zero</span>: all the fuel on the circle is less than what the full circle burns, so no start can work. Return <code>-1</code>.</p>`
          + `<p>The pass was greedy: at each failure it took the choice that looks best right now, the very next station, and never went back. That is safe because every skipped station would have run dry in the same stretch.</p>`,
      });
    } else {
      const m = { [start]: 'match' };
      const before = start > 0;
      r.step({
        lines: [12, 13], views: views(n, { marks: m, win: [start, n - 1], hot: ['total', 'start'] }), done: true,
        answer: { label: 'Start station', text: start },
        html: `<p>All stations are visited. total = ${total} is not below zero, so the circle holds enough fuel overall. <span class="eq">Return start = ${start}.</span></p>`
          + `<p>Why station ${start} works: from ${start} to the last station the tank never went negative${before ? `, and it ends with ${tank}. The stretches before ${start} only dipped below zero at their very ends, and together they lose ${tank - total}. The ${tank} saved covers that (${tank} + ${p(total - tank)} = ${total} ≥ 0), so the tank never goes negative on the way round` : ', and that already is the whole circle'}.</p>`
          + `<p>This is a greedy method: at each failure it takes the choice that looks best right now, the station just after the failure, and never goes back. That is safe because the car reached every station in a failed stretch with 0 or more fuel, so starting from any of them with an empty tank would run dry at the same place or sooner.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'gas-station',
    category: 'Greedy',
    title: 'Gas Station',
    subtitle: 'When the tank goes negative, restart just past that station',
    goal: 'Find the gas station on a circular road from which a car with an empty tank can drive the whole circle once, or report that none exists.',
    complexity: 'O(n) time · O(1) space',
    idea: 'At station i you gain gas[i] and spend cost[i] to reach the next one. Simulating a full lap from every station is O(n²). Two facts make one pass enough: if the total gain is negative no start works, and if a car starting at s runs dry after station i, every station from s to i fails too, so the next candidate is i + 1.',
    insight: `<span class="k">gain = gas[i] − cost[i]</span>
tank &lt; 0   <span class="k">→ start..i all fail: start = i + 1, tank = 0</span>
total &lt; 0  <span class="k">→ not enough fuel on the whole circle: -1</span>
otherwise  <span class="k">→ start is the answer</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int canCompleteCircuit(int[] gas, int[] cost) {',
        '    int total = 0, tank = 0, start = 0;',
        '    for (int i = 0; i < gas.length; i++) {',
        '        int gain = gas[i] - cost[i];',
        '        total += gain;',
        '        tank += gain;',
        '        if (tank < 0) {',
        '            start = i + 1;',
        '            tank = 0;',
        '        }',
        '    }',
        '    if (total < 0) return -1;',
        '    return start;',
        '}',
      ],
    },
    inputs: [
      { id: 'gas', label: 'gas (0 to 20, up to 8)', type: 'ints', max: 8, min: 1, lo: 0, hi: 20, value: [1, 2, 3, 4, 5] },
      { id: 'cost', label: 'cost (same count as gas)', type: 'ints', max: 8, min: 1, lo: 0, hi: 20, value: [3, 4, 5, 1, 2] },
    ],
    presets: [
      { label: 'start at 3', values: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] } },
      { label: 'not enough fuel', values: { gas: [2, 3, 4], cost: [3, 4, 3] } },
      { label: 'two restarts', values: { gas: [5, 1, 2, 3, 4], cost: [4, 4, 1, 5, 1] } },
      { label: 'one station', values: { gas: [3], cost: [3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: station i being visited' },
      { tone: 'match', label: 'accepted: the start station that completes the circle' },
      { tone: 'bad', label: 'rejected: a stretch of start stations that runs dry' },
      { tone: 'dim', label: 'ruled out: stations that cannot be the start' },
      { label: 'shaded band = the stretch driven since start, whose fuel balance is tank' },
    ],
    answerHint: 'Not decided yet',
    openAt: 4,
    build,
  });
})();
