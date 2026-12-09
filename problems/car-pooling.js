/* Car Pooling: a difference array over the stops (how the load changes at each stop), then one drive along the road. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static boolean carPooling(int[][] trips, int capacity) {',
    '    int[] change = new int[1001];',
    '    for (int[] t : trips) {',
    '        change[t[1]] += t[0];',
    '        change[t[2]] -= t[0];',
    '    }',
    '    int load = 0;',
    '    for (int stop = 0; stop <= 1000; stop++) {',
    '        load += change[stop];',
    '        if (load > capacity) return false;',
    '    }',
    '    return true;',
    '}',
  ];
  const signed = v => (v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0');

  function build({ people, from, to, capacity }, L) {
    const FALSE = L('false', 'False'), TRUE = L('true', 'True');
    if (from.length !== people.length || to.length !== people.length) throw new Error('People, from and to need the same number of entries: one per trip.');
    const T = people.length;
    for (let k = 0; k < T; k++) if (from[k] >= to[k]) throw new Error(`Trip ${k}: the drop-off stop must come after the pick-up stop.`);
    const last = Math.max(...to);
    const r = recorder(['Record the changes', 'Drive the route']);
    const change = Array(last + 1).fill(0);
    const loads = Array(last + 1).fill(null);
    const P = n => `${n} ${n === 1 ? 'person' : 'people'}`;

    const views = (o = {}) => [
      { type: 'grid', label: 'trips (one row per group of passengers)', cells: people.map((p, k) => [p, from[k], to[k]]),
        rowLabels: people.map((_, k) => 'trip ' + k), colLabels: ['people', 'from stop', 'to stop'], marks: o.grid || {} },
      { type: 'array', label: 'change (index = stop number): + people getting in, − people getting out', items: change.map(signed), marks: o.change || {},
        pointers: { stop: o.stop ?? null } },
      { type: 'array', label: 'load: people in the car when it leaves each stop', items: loads, marks: o.load || {}, pointers: { stop: o.stop ?? null } },
      { type: 'vars', items: { capacity, stop: o.stop ?? '–', load: o.loadNow ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p><b>Goal:</b> a car with ${capacity} free seat${capacity === 1 ? '' : 's'} drives along one road, from stop 0 upward, and never turns back. Each trip is a group that gets in at one stop and out at a later one. Decide whether all ${T === 1 ? 'of this 1 trip' : T + ' trips'} can be served without ever having more than ${capacity} ${capacity === 1 ? 'person' : 'people'} in the car.</p>`
        + `<p><b>The plan:</b> checking every stop against every trip repeats a lot of work. Instead write down, for each stop, only how the number of passengers <i>changes</i> there. Then drive the road once, adding up the changes.</p>`,
    });
    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the table lists the trips: how many people, where they get in, where they get out. The row <code>change</code> has one cell per stop (its index is the stop number), all 0 for now. The row <code>load</code> will be filled during the drive with the number of people in the car at each stop. The pointer <code>stop</code> and the chips show where the car is, the running <code>load</code> and the <code>capacity</code>.</p>`
        + `<p>The code makes <code>change</code> 1001 cells long, because stops are numbered 0 to 1000. The picture stops at stop ${last}, the last drop-off: every later cell stays 0.</p>`,
    });

    /* ---- record ---- */
    let shown = 0, saidMix = false;
    for (let k = 0; k < T; k++) {
      const p = people[k], f = from[k], t = to[k];
      const bf = change[f], bt = change[t];
      change[f] += p; change[t] -= p;
      const mix = bf !== 0 || bt !== 0, showMix = mix && !saidMix;
      if (showMix) saidMix = true;
      r.step({
        phase: 0, routine: ++shown > 2 && !showMix, recap: `trip ${k}: change[${f}] became ${signed(change[f])} and change[${t}] became ${signed(change[t])}`,
        lines: [3, 4, 5], views: views({ grid: { [`${k},0`]: 'cur', [`${k},1`]: 'cur', [`${k},2`]: 'cur' }, change: { [f]: 'cur', [t]: 'cur' } }),
        html: `<p>Trip ${k}: ${P(p)} get${p === 1 ? 's' : ''} in at stop ${f} and out at stop ${t}. Record just those two events.${k === 0 ? ' In the code, <code>t[0]</code> is the number of people, <code>t[1]</code> the pick-up stop and <code>t[2]</code> the drop-off stop.' : ''}</p>`
          + `<div class="calc">change[${f}] = ${bf} + ${p} = <b>${change[f]}</b> &nbsp; change[${t}] = ${bt} - ${p} = <b>${change[t]}</b></div>`
          + (k === 0 ? `<p>Nothing is written for the stops in between: the passengers simply stay in the car there. ${L('An array', 'A list')} that stores only the changes like this is called a <b>difference array</b>.</p>` : '')
          + (showMix ? `<p>A cell that was already used by another trip is not overwritten. The new number is added to it, so one cell can hold the net change of several groups at the same stop.</p>` : ''),
      });
    }

    /* ---- drive ---- */
    let load = 0, over = -1, zeros = 0, firstDrive = true, saidSwap = false;
    for (let stop = 0; stop <= last; stop++) {
      const before = load, ch = change[stop];
      load += ch;
      loads[stop] = load;
      const bad = load > capacity;
      const ins = people.reduce((s, p, k) => s + (from[k] === stop ? p : 0), 0), outs = people.reduce((s, p, k) => s + (to[k] === stop ? p : 0), 0);
      const swap = ins > 0 && outs > 0 && !saidSwap;
      if (swap) saidSwap = true;
      const quietZero = ch === 0 && !swap && ++zeros > 2 && !firstDrive;
      let what;
      if (ins && outs) what = `At stop ${stop}, ${P(outs)} get${outs === 1 ? 's' : ''} out and ${P(ins)} get${ins === 1 ? 's' : ''} in, a net change of ${signed(ch)}.`;
      else if (ins) what = `At stop ${stop}, ${P(ins)} get${ins === 1 ? 's' : ''} in.`;
      else if (outs) what = `At stop ${stop}, ${P(outs)} get${outs === 1 ? 's' : ''} out.`;
      else what = `Nobody gets in or out at stop ${stop}, so the load stays the same.`;
      const done = bad;
      r.step({
        phase: 1, routine: quietZero, recap: ins ? `stop ${stop}: ${outs} out and ${ins} in, load stays ${load}` : `stop ${stop}: no change, load stays ${load}`,
        lines: firstDrive ? [7, 8, 9, 10] : [8, 9, 10],
        views: views({ stop, loadNow: load, hot: ['load'], change: { [stop]: 'read' }, load: { [stop]: bad ? 'bad' : 'cur' } }),
        done: done || undefined, answer: done ? { label: 'All trips fit', text: `${FALSE} (${load} people at stop ${stop}, capacity ${capacity})` } : undefined,
        html: (firstDrive ? `<p>Now drive. <code>load</code> is the number of people in the car, starting at 0. At each stop add that stop's change, then compare with the capacity.</p>` : '')
          + `<p>${what}</p><div class="calc">load = ${before} + (${ch}) = <b>${load}</b> &nbsp; ${load} &gt; ${capacity}? ${bad ? '<b>yes</b>' : 'no'}</div>`
          + (swap && !bad ? `<p>Because the people getting out are subtracted in the same cell, their seats are free for the people getting in at the same stop.</p>` : '')
          + (bad ? `<p><span class="no">${load} people need seats but the car has only ${capacity}.</span> Return <code>${FALSE}</code>. This is correct because <code>load</code> is exactly the number of passengers who have got in and not yet got out, and at stop ${stop} it is above the capacity.</p>` : ''),
      });
      firstDrive = false;
      if (bad) { over = stop; break; }
    }
    if (over < 0) {
      const peak = Math.max(...loads), m = {};
      loads.forEach((_, i) => { m[i] = 'match'; });
      r.step({
        phase: 1, lines: [8, 12], views: views({ load: m, loadNow: load }), done: true, answer: { label: 'All trips fit', text: `${TRUE} (at most ${peak} of ${capacity} seats used)` },
        html: `<p>The car has passed stop ${last}, the last drop-off, and is empty again. The code keeps looping up to stop 1000, but every remaining cell of <code>change</code> is 0, so the load stays 0.</p>`
          + `<p><span class="eq">Return ${TRUE}.</span> It is correct because <code>load</code> was the exact number of people in the car at every stop, and its largest value, ${peak}, never went above the capacity ${capacity}.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'car-pooling',
    category: 'Intervals',
    title: 'Car Pooling',
    subtitle: 'Add up the changes stop by stop',
    goal: 'Decide whether a car with a fixed number of seats can carry every group of passengers between their stops.',
    complexity: 'O(n + stops) time · O(stops) space',
    idea: 'Each trip is a group that rides from one stop to a later one; the car must never hold more people than it has seats. Checking every stop against every trip is slow. Instead record only the change at each pick-up (+) and drop-off (−), then add the changes up along the road. The same problem can be solved with a min-heap of drop-off stops (a heap, or priority queue, is a collection that hands back its smallest item first); the difference array shown here is shorter and easier to follow.',
    insight: (no => both(no('false'), no('False')))(no => `change[from] += people   <span class="k">→ they get in here</span>
change[to]   -= people   <span class="k">→ they get out here</span>
load = sum of change[0..stop]   <span class="k">→ people in the car at that stop</span>
load &gt; capacity anywhere   <span class="k">→ ${no}</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'people', label: 'People per trip (up to 5 trips)', type: 'ints', max: 5, lo: 1, hi: 9, value: [2, 3] },
      { id: 'from', label: 'Pick-up stop per trip', type: 'ints', max: 5, lo: 0, hi: 11, value: [1, 3] },
      { id: 'to', label: 'Drop-off stop per trip', type: 'ints', max: 5, lo: 1, hi: 12, value: [5, 7] },
      { id: 'capacity', label: 'capacity', type: 'int', lo: 1, hi: 30, value: 4 },
    ],
    presets: [
      { label: 'too full', values: { people: [2, 3], from: [1, 3], to: [5, 7], capacity: 4 } },
      { label: 'one more seat', values: { people: [2, 3], from: [1, 3], to: [5, 7], capacity: 5 } },
      { label: 'swap at a stop', values: { people: [3, 3, 8], from: [2, 7, 3], to: [7, 9, 9], capacity: 11 } },
      { label: 'exactly full', values: { people: [4], from: [0], to: [3], capacity: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the trip being recorded, or the load just computed' },
      { tone: 'read', label: 'reading: the change added at this stop' },
      { tone: 'match', label: 'accepted: every load fits in the car' },
      { tone: 'bad', label: 'rejected: more people than seats' },
    ],
    openAt: 5,
    build,
  });
})();
