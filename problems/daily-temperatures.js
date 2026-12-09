/* Daily Temperatures: a monotonic stack of day indices still waiting for a warmer day. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ temperatures }, L) {
    const T = temperatures, n = T.length;
    const r = recorder(['Scan', 'Result']);
    const stack = [];                         /* indices of days still waiting */
    const res = Array(n).fill(0);
    const solved = {};                        /* index -> 'done' once its answer is written */
    const b = x => `<b>${x}</b>`;
    const day = k => `day ${k} (${T[k]}°)`;

    const views = (i, extra, sm, resMarks, final) => {
      const wait = {};
      if (!final) stack.forEach(k => { wait[k] = 'path'; });
      const live = i != null && i < n;
      return [
        { type: 'array', kind: 'bars', label: 'temperatures: one bar per day', items: T, marks: { ...solved, ...wait, ...extra }, pointers: { i } },
        { type: 'array', label: 'res: days to wait for a warmer day (0 = none found)', items: res.slice(), marks: resMarks || {} },
        { type: 'vars',
          items: [['i', live ? i : '–'], ['today', live ? `${T[i]}°` : '–'], ['top of stack', stack.length ? `day ${stack[stack.length - 1]}, ${T[stack[stack.length - 1]]}°` : 'none'], ['days waiting', stack.length]],
          hot: live ? ['i'] : [] },
        { type: 'array', kind: 'stack', label: 'stack: [day] temperature of the days still waiting, newest on top', items: stack.map(k => `[${k}] ${T[k]}°`),
          marks: final ? { ...sm } : { ...stack.map(() => 'path'), ...sm }, emptyText: '(empty)' },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3, 4], views: views(null),
      html: `<p>Goal: for each day in [${T.join(', ')}], count how many days pass until a warmer day comes. If no warmer day ever comes, the answer for that day is 0.</p>`
        + `<p>Plan: looking ahead from every day separately can re-read the same days again and again (O(n²)). Instead, walk through the days once and keep the days still waiting for a warmer day in a <b>stack</b>, a pile where the last item put in is the first one taken out. Each new day answers every waiting day that is colder than it.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(null),
      html: `<p>Reading the picture: each bar is one day's temperature, with its position (index) underneath, and the pointer <b>i</b> will mark today. <b>res</b> holds the answer for each day and starts as all 0. The <b>stack</b> holds the days still waiting, written as <code>[day] temperature</code>. It stores the day's index, not the temperature, because the answer is a distance between two indices.${L('', ' In the code the stack is a plain list: <code>stack.append(i)</code> pushes on top, <code>stack.pop()</code> takes the top off, and <code>stack[-1]</code> reads the top.')} The chips show <b>i</b>, <b>today</b>'s temperature, the <b>top of stack</b> and how many <b>days</b> are waiting.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidMono = false, saidStop = false, saidLoop = false;

    for (let i = 0; i < n; i++) {
      let fresh = true, pops = 0;
      while (stack.length && T[stack[stack.length - 1]] < T[i]) {
        const j = stack[stack.length - 1];
        pops++;
        const second = pops === 2 && !saidLoop;
        if (second) saidLoop = true;
        repeat('pop');                          /* every pop writes an answer into res, so pops are never hidden */
        stack.pop();
        res[j] = i - j;
        solved[j] = 'done';
        const next = stack.length ? stack[stack.length - 1] : null;
        r.step({
          lines: fresh ? [5, 6, 7, 8] : [6, 7, 8], views: views(i, { [i]: 'cur', [j]: 'read' }, {}, { [j]: 'match' }),
          html: `<p>Today is ${day(i)}. The top of the stack is ${day(j)}, which is colder.</p><div class="calc">${T[j]} &lt; ${T[i]}, so res[${j}] = i - j = ${i} - ${j} = <b>${i - j}</b></div>`
            + `<p><span class="eq">Day ${i} is the first warmer day after day ${j}</span>${pops === 1 && fresh && shown.pop <= 2 ? `: any earlier warmer day would already have popped it. Its wait is over, so it is popped off the stack` : `, so it is popped`}.</p>`
            + (second ? `<p>One warm day can answer several waiting days in a row. The <code>while</code> loop keeps popping as long as the top is colder than today.</p>` : '')
            + (next == null ? '' : T[next] < T[i] ? `<p>The new top, ${day(next)}, is colder than ${T[i]}° as well.</p>` : ''),
        });
        fresh = false;
      }
      const top = stack.length ? stack[stack.length - 1] : null;
      const kind = top == null ? 'push-empty' : 'push-behind';
      let why;
      if (top == null) {
        why = `<p>${fresh ? `Today is ${day(i)}. ` : ''}${fresh && i === 0 ? 'The stack is empty, so no day is waiting for an answer' : fresh ? 'The stack is empty, so no day is waiting' : 'The stack is now empty: every waiting day has been answered'}. Day ${i} does not know its own warmer day yet, so push its index to wait.</p>`;
      } else {
        why = `<p>${fresh ? `Today is ${day(i)}. ` : ''}The top of the stack is ${day(top)}, which is ${T[top] === T[i] ? 'equally warm, and equal is not warmer' : 'not colder than today'}.</p>`
          + `<div class="calc">${T[top]} &lt; ${T[i]} is ${L('false', 'False')}</div>`
          + (saidStop ? `<p>The loop stops, and day ${i} is pushed to wait for its own warmer day.</p>`
            : `<p>So today answers nobody${fresh ? '' : ' else'}: the loop stops. There is no need to look deeper, because every day below the top is at least as warm as the top. Push day ${i} to wait for its own warmer day.</p>`);
        saidStop = true;
      }
      stack.push(i);
      const mono = !saidMono && stack.length >= 2;
      if (mono) saidMono = true;
      r.step({
        routine: repeat(kind) && !fresh && !mono, recap: `day ${i} (${T[i]}°) joined the stack to wait`,
        lines: fresh ? [5, 6, 10] : [6, 10], views: views(i, { [i]: 'cur' }, { [stack.length - 1]: 'cur' }),
        html: why
          + (mono ? `<p>Read the stack from the bottom up: ${stack.map(k => `${T[k]}°`).join(', ')}. The temperatures never rise. A stack kept in order like this is called a <b>monotonic stack</b> ("monotonic" means the values only ever go one way). It stays that way by itself, because any colder day is popped before a warmer one is pushed on top of it.</p>` : ''),
      });
    }

    const left = stack.slice();
    const lm = {}, sm = {};
    left.forEach((k, d) => { lm[k] = 'dim'; sm[d] = 'dim'; });
    const rm = {};
    res.forEach((_, k) => { rm[k] = 'match'; });
    r.step({
      phase: 1, lines: [12], views: views(n, lm, sm, rm, true), done: true, answer: { label: 'Days to wait', text: `[${res.join(', ')}]` },
      html: `<p>All ${n} days are read. `
        + (left.length === 1 ? `Day ${left[0]} is still on the stack: no warmer day ever came after it, so its answer stays 0.` : `Days ${left.join(', ')} are still on the stack: no warmer day ever came after them, so their answers stay 0.`)
        + ` <span class="eq">Return [${res.join(', ')}].</span></p>`
        + `<p>It is correct because a day leaves the stack only at the first later day that is warmer, and <code>i - j</code> is the number of days between them. Each day is pushed once and popped at most once, so the work grows only in step with the number of days. That is what O(n) means.</p>`,
    });
    return r.finish();
  }

  const insight = (pop, push) => `<span class="k">for each day i:</span>
while temps[top] &lt; temps[i]<span class="k">→ ${pop}, res[j] = i - j</span>
${push}            <span class="k">→ day i now waits</span>
<span class="k">invariant: temperatures on the stack never rise from bottom to top</span>`;

  AlgoLab.register({
    id: 'daily-temperatures',
    category: 'Stack',
    title: 'Daily Temperatures',
    subtitle: 'A monotonic stack of days waiting for a warmer day',
    goal: 'For each day, count how many days you must wait until a warmer one.',
    complexity: 'O(n) time · O(n) space',
    idea: 'For every day, find the distance to the next warmer day. Scanning ahead from each day is O(n²). Keep a stack of the days that have no answer yet. Their temperatures never rise from bottom to top (a monotonic stack), so a new day only has to compare itself with the top.',
    insight: both(insight('j = pop', 'push i         '), insight('j = stack.pop()', 'stack.append(i)')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] dailyTemperatures(int[] temps) {',
        '    int n = temps.length;',
        '    int[] res = new int[n];   // all 0 at first',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (int i = 0; i < n; i++) {',
        '        while (!stack.isEmpty() && temps[stack.peek()] < temps[i]) {',
        '            int j = stack.pop();',
        '            res[j] = i - j;',
        '        }',
        '        stack.push(i);',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'temperatures', label: 'temperatures (up to 10)', type: 'ints', max: 10, min: 1, lo: 1, hi: 120, value: [73, 74, 75, 71, 69, 72, 76, 73] },
    ],
    presets: [
      { label: 'classic', values: { temperatures: [73, 74, 75, 71, 69, 72, 76, 73] } },
      { label: 'always warmer', values: { temperatures: [30, 40, 50, 60] } },
      { label: 'always colder', values: { temperatures: [90, 80, 70, 60] } },
      { label: 'equal days', values: { temperatures: [70, 70, 75, 70, 71] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: today, day i' },
      { tone: 'read', label: 'comparing: the waiting day on top of the stack' },
      { tone: 'match', label: 'accepted: an answer written into res' },
      { tone: 'path', label: 'kept aside: days waiting on the stack' },
      { tone: 'done', label: 'finished: days that have their answer' },
      { tone: 'dim', label: 'ruled out: days that never get a warmer day' },
    ],
    answerHint: 'res fills in as waiting days find their warmer day.',
    openAt: 9,
    build,
  });
})();
