/* Sum of Subarray Minimums: instead of listing subarrays, ask of each element "in how many subarrays am I the
   minimum?" A monotonic stack gives the span to the left and to the right; the count is left × right. */
(function () {
  const { recorder } = AlgoLab;

  function build({ arr }, L) {
    const A = arr, n = A.length;
    const r = recorder(['Scan']);
    const stack = [];                         /* indices still waiting, values strictly rising toward the top */
    const count = Array(n).fill(null);        /* how many subarrays each element is the minimum of */
    const finished = {};
    let total = 0;
    const at = k => `index ${k} (value ${A[k]})`;
    const subs = n * (n + 1) / 2;

    const views = (i, o = {}) => {
      const marks = { ...finished };
      stack.forEach(k => { marks[k] = 'path'; });
      Object.assign(marks, o.marks || {});
      const sm = {};
      stack.forEach((_, d) => { sm[d] = 'path'; });
      return [
        { type: 'array', kind: 'bars', label: 'arr', items: A, marks, pointers: { i, j: o.j ?? null }, window: o.window },
        { type: 'array', label: 'count: in how many subarrays each element is the minimum', items: count.map(c => (c == null ? '' : c)), marks: o.countMarks || {} },
        { type: 'vars', items: [['x', o.x ?? '–'], ['left', o.left ?? '–'], ['right', o.right ?? '–'], ['adds', o.adds ?? '–'], ['total', total]], hot: o.hot || [] },
        { type: 'array', kind: 'stack', label: 'stack: [index] value of the elements whose span is not finished, smallest at the bottom',
          items: stack.map(k => `[${k}] ${A[k]}`), marks: { ...sm, ...(o.stackMarks || {}) }, emptyText: '(empty)' },
      ];
    };

    r.step({
      lines: [1, 2, 3, 4], views: views(null),
      html: `<p><b>Goal:</b> a subarray is a run of neighbouring elements, such as the first two, or just one element on its own. arr = [${A.join(', ')}] has ${subs} of them. Take the smallest number (the minimum) of each subarray and add all those minimums together.</p>`
        + `<p><b>The plan:</b> listing every subarray and searching it for its minimum is slow (about n × n subarrays). Turn the question around: for each element, <b>in how many subarrays is it the minimum?</b> If the answer is 6, that element adds 6 times its value to the sum. A <b>stack</b>, a pile where the last item put in is the first taken out, finds that count for every element in one pass.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is one element of <code>arr</code>, with its index underneath; the pointer <b>i</b> marks the element being read and <b>j</b> the one being counted. The row <b>count</b> fills in with the number of subarrays each element is the minimum of. The <b>stack</b>${L('', ' (in the Python code a plain list, with the top at its end)')} holds the indices of elements still waiting, written as <code>[index] value</code>. The chips show <code>x</code> (the value at <code>i</code>), the spans <code>left</code> and <code>right</code>, what the counted element <code>adds</code>, and the running <code>total</code>.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidPop = false, saidEnd = false, saidTie = false, saidStop = false, saidMono = false, saidLoop = false;

    for (let i = 0; i <= n; i++) {
      const x = i === n ? 0 : A[i];
      let pops = 0;
      while (stack.length && A[stack[stack.length - 1]] >= x) {
        const j = stack.pop(), v = A[j];
        const prev = stack.length ? stack[stack.length - 1] : -1;
        const left = j - prev, right = i - j, adds = v * left * right;
        total += adds;
        count[j] = left * right;
        finished[j] = 'done';
        const first = !saidPop;
        saidPop = true;
        const tie = i < n && v === x;
        let lead;
        if (i === n && !saidEnd) {
          saidEnd = true;
          lead = `<code>i</code> has reached ${n}, one past the last element. The code pretends there is a 0 here (<code>x = 0</code>), smaller than every real element, so everything still on the stack gets counted now. Start with the top, ${at(j)}.`;
        } else if (i === n) {
          lead = `Still at the pretend 0 past the end. Next on top was ${at(j)}.`;
        } else if (pops === 0) {
          lead = `<code>x</code> = ${x}, at index ${i}. The top of the stack was ${at(j)}. <b>${v} &gt;= ${x}</b>, so ${v === x ? `subarrays that reach index ${i} are left for the ${x} there to count` : `${v} cannot be the minimum of any subarray that reaches index ${i}`}: its span to the right is now known. Pop it and count it.`;
        } else {
          lead = `${x} at index ${i} is also not larger than the next top, ${at(j)}. Pop it and count it too.`;
          if (!saidLoop) { saidLoop = true; lead += ` The <code>while</code> loop keeps popping as long as the top is at least <code>x</code>.`; }
        }
        const prevWhy = prev === -1
          ? `the stack is now empty, so nothing to the left of index ${j} is smaller: <code>prev = -1</code>`
          : `the new top, ${at(prev)}, is the nearest smaller element on the left: <code>prev = ${prev}</code>`;
        r.step({
          lines: pops === 0 ? [5, 6, 7, 8, 9, 10, 11, 12] : [7, 8, 9, 10, 11, 12],
          views: views(i, { x, j, left, right, adds, window: [prev + 1, i - 1], marks: { [j]: 'cur', ...(i < n ? { [i]: 'read' } : {}) }, countMarks: { [j]: 'match' }, hot: ['left', 'right', 'adds', 'total'] }),
          answer: { label: 'Total so far', text: total },
          html: `<p>${lead}</p>`
            + `<div class="calc">left = j − prev = ${j} − ${prev === -1 ? '(−1)' : prev} = <b>${left}</b>    right = i − j = ${i} − ${j} = <b>${right}</b></div>`
            + `<div class="calc">total += ${v} × ${left} × ${right} = <b>${adds}</b>  →  total = ${total}</div>`
            + (first
              ? `<p>Why: ${prevWhy}. The shaded band, index ${prev + 1} to ${i - 1}, is the stretch in which ${v} is the smallest. A subarray with minimum ${v} must contain index ${j} and stay inside the band: it can start anywhere from index ${prev + 1} to ${j} (<b>${left}</b> choice${left === 1 ? '' : 's'}, that is <code>left</code>) and end anywhere from index ${j} to ${i - 1} (<b>${right}</b> choice${right === 1 ? '' : 's'}, that is <code>right</code>). Every start pairs with every end, so ${v} is the minimum of ${left} × ${right} = ${left * right} subarray${left * right === 1 ? '' : 's'}, and each of them adds ${v} to the sum.</p>`
              : `<p>Left: ${prevWhy}. The band runs from index ${prev + 1} to ${i - 1}: ${left} possible start${left === 1 ? '' : 's'} × ${right} possible end${right === 1 ? '' : 's'} = <span class="eq">${left * right} subarray${left * right === 1 ? '' : 's'} with minimum ${v}</span>.</p>`)
            + (tie && !saidTie ? `<p>Note the tie: the two values are equal, and <code>&gt;=</code> pops on equal. So a subarray holding both ${v}s is counted for the later one only (index ${i}), never twice.</p>` : ''),
        });
        if (tie) saidTie = true;
        pops++;
      }
      if (i === n) break;
      const top = stack.length ? stack[stack.length - 1] : null;
      const kind = top == null ? 'push-empty' : 'push-behind';
      stack.push(i);
      let why;
      if (pops) {
        why = (top == null ? `The stack is empty now, so the popping stops.` : `The top is now ${at(top)}, which is smaller than ${x}, so the popping stops.`)
          + ` Push index ${i}: ${x} waits until its own span is known.`;
      } else if (top == null) {
        why = `<code>x</code> = ${x}, at index ${i}. The stack is empty, so there is nothing to count. Push index ${i}: this element waits until a smaller or equal element shows where its span ends.`;
      } else {
        why = `<code>x</code> = ${x}, at index ${i}. The top of the stack is ${at(top)}. <b>${A[top]} &gt;= ${x}</b> is false, so ${A[top]} can still be the minimum of subarrays that run through index ${i}: its span is not finished. Nothing is counted. Push index ${i}.`;
        if (!saidStop) why += ` There is no need to look deeper in the stack: everything below the top is smaller still.`;
        saidStop = true;
      }
      const mono = !saidMono && stack.length >= 2;
      if (mono) saidMono = true;
      r.step({
        routine: repeat(kind) && pops > 0 && !mono, recap: `index ${i} (value ${x}) joined the stack to wait`,
        lines: pops ? [7, 14] : [5, 6, 7, 14],
        views: views(i, { x, marks: { [i]: 'cur', ...(top != null ? { [top]: 'read' } : {}) }, stackMarks: { [stack.length - 1]: 'cur', ...(top != null ? { [stack.length - 2]: 'read' } : {}) }, hot: ['x'] }),
        answer: total ? { label: 'Total so far', text: total } : undefined,
        html: `<p>${why}</p>`
          + (mono ? `<p>Read the stack from the bottom up: ${stack.map(k => A[k]).join(', ')}. The values only rise. A stack kept in order like this is called a <b>monotonic stack</b> ("monotonic" means the values only ever go one way). So the element just below any entry is always its nearest smaller element on the left.</p>` : ''),
      });
    }

    const cm = {};
    count.forEach((_, k) => { cm[k] = 'match'; });
    r.step({
      lines: [16], views: views(null, { countMarks: cm, hot: ['total'] }), done: true,
      answer: { label: 'Sum of minimums', text: total },
      html: `<p>Every element has been counted.</p><div class="calc">${A.map((v, k) => `${v}×${count[k]}`).join(' + ')} = <b>${total}</b></div>`
        + `<p><span class="eq">Return ${total}.</span> The counts add up to ${count.reduce((s, c) => s + c, 0)}, the number of subarrays, so each subarray was counted exactly once, for its minimum: that is why the sum is correct. The last line, <code>total % 1_000_000_007</code>, keeps only the remainder after dividing by 1,000,000,007 because the sum can become enormous for long ${L('arrays', 'lists, and the problem asks for the answer in that form')}; here it changes nothing.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'sum-of-subarray-minimums',
    category: 'Stack',
    title: 'Sum of Subarray Minimums',
    subtitle: 'Count the subarrays each element is the minimum of: left × right',
    goal: 'Add up the smallest number of every run of neighbouring elements.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Find the minimum of every subarray and add them all. Listing the subarrays is O(n²) or worse. Instead count, for each element, how many subarrays it is the minimum of: it may stretch left until a smaller element and right until a smaller-or-equal one, giving <code>left × right</code> subarrays. A stack of indices with rising values finds both spans at the moment the element is popped.',
    insight: `<span class="k">stack: indices, values rising toward the top</span>
arr[top] &gt;= x          <span class="k">→ pop j; its span ends at i - 1</span>
left = j - prev         <span class="k">prev = new top, or -1 if the stack is empty</span>
right = i - j           total += arr[j] * left * right`,
    code: {
      lang: 'Java',
      lines: [
        'int sumSubarrayMins(int[] arr) {',
        '    int n = arr.length;',
        '    long total = 0;',
        '    Deque<Integer> stack = new ArrayDeque<>();  // indices',
        '    for (int i = 0; i <= n; i++) {',
        '        int x = (i == n) ? 0 : arr[i];',
        '        while (!stack.isEmpty() && arr[stack.peek()] >= x) {',
        '            int j = stack.pop();',
        '            int prev = stack.isEmpty() ? -1 : stack.peek();',
        '            long left = j - prev;',
        '            long right = i - j;',
        '            total += arr[j] * left * right;',
        '        }',
        '        stack.push(i);',
        '    }',
        '    return (int) (total % 1_000_000_007);',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (up to 7, each at least 1)', type: 'ints', max: 7, min: 1, lo: 1, hi: 99, value: [3, 1, 2, 4] },
    ],
    presets: [
      { label: 'classic', values: { arr: [3, 1, 2, 4] } },
      { label: 'longer', values: { arr: [11, 81, 94, 43, 3] } },
      { label: 'equal values', values: { arr: [2, 2, 2] } },
      { label: 'single element', values: { arr: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the element being counted, or the one just pushed' },
      { tone: 'read', label: 'comparing: the element checked against it' },
      { tone: 'match', label: 'accepted: a finished count' },
      { tone: 'path', label: 'kept aside: elements waiting on the stack' },
      { tone: 'done', label: 'finished: elements already counted' },
      { label: 'shaded band = the stretch in which the counted element is the smallest' },
    ],
    answerHint: 'The total grows each time an element is counted.',
    openAt: 8,
    build,
  });
})();
