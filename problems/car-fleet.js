/* Car Fleet: sort by position (closest to the target first), keep a stack of fleet arrival times. */
(function () {
  const { recorder } = AlgoLab;
  const fmt = t => String(Math.round(t * 100) / 100);

  function build({ target, position, speed }, L) {
    const n = position.length;
    if (speed.length !== n) throw new Error('position and speed need the same number of values, one pair per car.');
    if (new Set(position).size !== n) throw new Error('Every car needs its own starting position.');
    if (position.some(p => p >= target)) throw new Error('Every position must be smaller than the target.');

    const r = recorder(['Sort', 'Scan']);
    let order = position.map((_, k) => k);      /* car ids in the order drawn */
    const times = {}, status = {};              /* car id -> time, car id -> tone */
    const stack = [];                           /* arrival times, one per fleet */
    const name = c => `the car at position ${position[c]}`;

    const views = (k, time, o = {}) => {
      const marks = {};
      order.forEach((c, x) => { if (status[c]) marks[x] = status[c]; });
      Object.assign(marks, o.marks || {});
      return [
        { type: 'array', label: o.sorted === false ? 'position (as given)' : 'position (closest to the target first)', items: order.map(c => position[c]), marks, pointers: { car: k } },
        { type: 'array', label: 'speed', items: order.map(c => speed[c]), marks },
        { type: 'array', label: 'time to reach the target alone', items: order.map(c => (times[c] == null ? null : fmt(times[c]))), marks },
        { type: 'vars', items: [['target', target], ['time', time == null ? '–' : fmt(time)], ['top of stack', stack.length ? fmt(stack[stack.length - 1]) : 'none'], ['fleets', stack.length]], hot: o.hot || [] },
        { type: 'array', kind: 'stack', label: 'stack: arrival time of each fleet, the fleet furthest back on top', items: stack.map(fmt), marks: o.stackMarks || {}, emptyText: '(empty)' },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null, null, { sorted: false }),
      html: `<p><b>Goal:</b> ${n} car${n === 1 ? '' : 's'} drive${n === 1 ? 's' : ''} along one lane toward position <b>${target}</b>. A faster car that catches a slower one cannot pass, so it slows down and the two travel on together as a <b>fleet</b>. Count the fleets that arrive.</p>`
        + `<p><b>The plan:</b> moving every car forward moment by moment is slow and fiddly. Instead work out when each car would arrive if the road were empty, and handle the cars from the front of the road to the back: a car catches the fleet ahead exactly when it would arrive no later than that fleet.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null, { sorted: false }),
      html: `<p><b>Reading the picture:</b> each column is one car, with its <code>position</code>, its <code>speed</code>, and below them the time it needs to reach the target, filled in as the code computes it. The pointer <code>car</code> will mark the car being handled. The chips show the <code>target</code>, the current car's <code>time</code>, the top of the stack and the number of fleets so far. The <b>stack</b> at the bottom is a pile where the last item put in sits on top; it holds one arrival time per fleet.</p>`,
    });

    order = order.slice().sort((a, b) => position[b] - position[a]);
    r.step({
      phase: 0, lines: [2, 3, 4, 5, 6, 7, 8], views: views(null, null),
      html: `<p>Pair each position with its speed in <code>cars</code>, then sort the pairs so the car closest to the target comes first: positions ${order.map(c => position[c]).join(', ')}.</p><p>${L('<code>(a, b) -&gt; b[0] - a[0]</code> is the rule handed to <code>sort</code>: it says "the pair with the larger position goes first".', '<code>key=lambda car: car[0]</code> tells <code>sort</code> to order the pairs by their first value, the position, and <code>reverse=True</code> puts the largest first.')} This order matters because a car can only be held up by cars ahead of it, so those must be settled before it.</p>`,
    });

    let saidCast = false, saidJoin = false, saidNew = false;
    order.forEach((c, k) => {
      const time = (target - position[c]) / speed[c];
      times[c] = time;
      const whole = Number.isInteger(time);
      const cast = !saidCast;
      saidCast = true;
      r.step({
        phase: 1, lines: [9, 10], views: views(k, time, { marks: { [k]: 'cur' }, hot: ['time'] }),
        html: `<p>Take ${name(c)}, speed ${speed[c]}. How long would it need with nothing in its way?</p><div class="calc">time = (${target} - ${position[c]}) / ${speed[c]} = ${target - position[c]} / ${speed[c]} = <b>${fmt(time)}</b>${whole ? '' : ' (rounded here)'}</div>`
          + (cast ? `<p>Distance left divided by speed. ${L('<code>(double)</code> tells Java to keep the fraction; dividing two <code>int</code> values would drop it.', 'In Python, <code>/</code> always keeps the fraction, so 5 / 2 is 2.5.')}</p>` : ''),
      });
      if (!stack.length) {
        stack.push(time);
        status[c] = 'match';
        r.step({
          phase: 1, lines: [11, 12], views: views(k, time, { stackMarks: { 0: 'cur' }, hot: ['fleets'] }),
          html: `<p>The stack is empty: this is the car nearest the target, so nothing is ahead to slow it down. <span class="eq">It leads the first fleet.</span> Push its arrival time, ${fmt(time)}.</p>`,
        });
        return;
      }
      const top = stack[stack.length - 1];
      if (time > top) {
        stack.push(time);
        status[c] = 'match';
        const first = !saidNew;
        saidNew = true;
        r.step({
          phase: 1, lines: [11, 12], views: views(k, time, { stackMarks: { [stack.length - 1]: 'cur', [stack.length - 2]: 'read' }, hot: ['fleets'] }),
          html: `<p>Compare with the top of the stack, the fleet directly ahead.</p><div class="calc">${fmt(time)} &gt; ${fmt(top)}</div><p>This car would arrive later than the fleet ahead, so it never catches it. <span class="eq">It leads a new fleet.</span> Push ${fmt(time)}.</p>`
            + (first ? `<p>Only the top needs checking: it is the fleet right in front, and every fleet further ahead arrives even earlier.</p>` : ''),
        });
      } else {
        status[c] = 'done';
        const first = !saidJoin;
        saidJoin = true;
        r.step({
          phase: 1, lines: [11], views: views(k, time, { stackMarks: { [stack.length - 1]: 'read' }, hot: ['top of stack'] }),
          html: `<p>Compare with the top of the stack, the fleet directly ahead.</p><div class="calc">${fmt(time)} ${time === top ? '=' : '&lt;'} ${fmt(top)}</div><p>${time === top ? 'Alone, this car would reach the target at the same moment as the fleet ahead, and meeting exactly at the target still counts as one fleet.' : 'Alone, this car would arrive sooner than the fleet ahead. It cannot pass, so it catches up before the target.'} It joins that fleet and arrives at time ${fmt(top)}. Nothing is pushed.</p>`
            + (first ? `<p>The top stays ${fmt(top)}${time === top ? '' : ', the slower time'}, because that is when the whole fleet arrives. Cars further back are compared with it.</p>` : ''),
        });
      }
    });

    const sm = {};
    stack.forEach((_, d) => { sm[d] = 'match'; });
    r.step({
      phase: 1, lines: [15], views: views(null, null, { stackMarks: sm, hot: ['fleets'] }), done: true, answer: { label: 'Fleets', text: stack.length },
      html: `<p>The stack holds ${stack.length} arrival time${stack.length === 1 ? '' : 's'}, one per fleet. <span class="eq">Return ${stack.length}.</span></p><p>This is correct because each car was compared with the fleet directly ahead of it, the only one that can block it: it either caught that fleet or started a new one.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'car-fleet',
    category: 'Stack',
    title: 'Car Fleet',
    subtitle: 'Sort by position, then compare arrival times',
    goal: 'Count how many groups of cars reach the target when faster cars cannot pass slower ones.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Cars drive toward a target on one lane and cannot pass, so a faster car that catches a slower one joins it as a fleet. Simulating the drive moment by moment is slow. Sorting the cars from the front of the road to the back and comparing arrival times gives the answer in one pass.',
    insight: `time = (target - position) / speed   <span class="k">arrival time on an empty road</span>
<span class="k">from the car closest to the target to the furthest:</span>
time &gt; top of stack    <span class="k">→ never catches up: new fleet, push</span>
time &lt;= top of stack   <span class="k">→ catches up: joins the fleet ahead</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int carFleet(int target, int[] position, int[] speed) {',
        '    int n = position.length;',
        '    int[][] cars = new int[n][2];',
        '    for (int i = 0; i < n; i++) {',
        '        cars[i] = new int[]{position[i], speed[i]};',
        '    }',
        '    Arrays.sort(cars, (a, b) -> b[0] - a[0]);',
        '    Deque<Double> stack = new ArrayDeque<>();',
        '    for (int[] car : cars) {',
        '        double time = (double) (target - car[0]) / car[1];',
        '        if (stack.isEmpty() || time > stack.peek()) {',
        '            stack.push(time);',
        '        }',
        '    }',
        '    return stack.size();',
        '}',
      ],
    },
    inputs: [
      { id: 'target', label: 'target', type: 'int', lo: 1, hi: 100, value: 12 },
      { id: 'position', label: 'position (up to 8, all different)', type: 'ints', max: 8, min: 1, lo: 0, hi: 99, value: [10, 8, 0, 5, 3] },
      { id: 'speed', label: 'speed (one per car)', type: 'ints', max: 8, min: 1, lo: 1, hi: 20, value: [2, 4, 1, 1, 3] },
    ],
    presets: [
      { label: 'classic', values: { target: 12, position: [10, 8, 0, 5, 3], speed: [2, 4, 1, 1, 3] } },
      { label: 'all merge into one', values: { target: 100, position: [0, 2, 4], speed: [4, 2, 1] } },
      { label: 'nobody catches up', values: { target: 10, position: [6, 3, 0], speed: [3, 2, 1] } },
      { label: 'single car', values: { target: 10, position: [3], speed: [3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the car being handled, or the time just pushed' },
      { tone: 'read', label: 'comparing: the arrival time of the fleet directly ahead' },
      { tone: 'match', label: 'accepted: a car that leads a fleet' },
      { tone: 'done', label: 'finished: a car that joined the fleet ahead' },
    ],
    answerHint: 'The answer is the number of times left on the stack.',
    openAt: 6,
    build,
  });
})();
