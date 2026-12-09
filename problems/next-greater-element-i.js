/* Next Greater Element I: one pass over nums2 with a monotonic stack fills a hash map "number -> next greater",
   then every number of nums1 is answered by one look-up. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums1, nums2 }, L) {
    const MAP = L('map', 'dictionary'), NX = L('next', 'nxt');
    const A = nums1, B = nums2, n = B.length;
    if (new Set(B).size !== n) throw new Error('nums2: every number must be different.');
    if (new Set(A).size !== A.length) throw new Error('nums1: every number must be different.');
    const missing = A.find(x => !B.includes(x));
    if (missing !== undefined) throw new Error(`nums1: ${missing} does not appear in nums2. Every number of nums1 must also be in nums2.`);

    const r = recorder(['Scan nums2', 'Answer nums1']);
    const stack = [];                         /* indices into nums2 of the numbers still waiting (the code keeps the values) */
    const next = [];                          /* [number, its next greater] in the order the map was filled */
    const res = A.map(() => null);
    const solved = {};                        /* index in nums2 -> 'done' once its next greater is known */

    /* j = pointer into nums2, i = pointer into nums1 */
    const views = (j, i, o = {}) => {
      const wait = {};
      stack.forEach(k => { wait[k] = o.final ? 'dim' : 'path'; });
      const nm = {};
      next.forEach((_, k) => { if (k === o.hit) nm[k] = o.hitTone || 'cur'; });
      const sm = {};
      stack.forEach((_, d) => { sm[d] = o.final ? 'dim' : 'path'; });
      return [
        { type: 'array', kind: 'bars', label: 'nums2: one bar per number', items: B, marks: { ...solved, ...wait, ...(o.marks || {}) }, pointers: { x: j } },
        { type: 'array', kind: 'stack', label: 'stack: numbers still waiting for a greater one, newest on top', items: stack.map(k => B[k]), marks: { ...sm, ...(o.stackMarks || {}) }, emptyText: '(empty)' },
        { type: 'array', label: L('next (hash map): number → the next greater number after it', 'nxt (dictionary): number → the next greater number after it'), items: next.map(p => `${p[0]} → ${p[1]}`), marks: nm, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'nums1: the numbers asked about', items: A, marks: o.aMarks || {}, pointers: { i } },
        { type: 'array', label: 'res: the answer for each number of nums1', items: res.map(v => (v == null ? '' : v)), marks: o.resMarks || {} },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> for each number in nums1 = [${A.join(', ')}], find it in nums2 = [${B.join(', ')}] and report the first number to its <b>right</b> there that is larger. If nothing larger follows, the answer is −1.</p>`
        + `<p><b>The plan:</b> searching nums2 again for every number of nums1 repeats the same work. Instead walk through nums2 <b>once</b> and work out the next greater number of every element in it, saving the results in ${L('a <b>hash map</b>', 'a <b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')} (a table that finds the value stored under a key in one step). After that, each number of nums1 is a single look-up.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> each bar is one number of nums2, and the pointer <b>x</b> marks the one being read. The <b>stack</b> is a pile where the last item put in is the first taken out${L('', ' (in the Python code a plain list, with the top at its end)')}; it holds the numbers that have not met a greater one yet. <b>${NX}</b> is the ${L('hash map', 'dictionary')}, drawn as "number → its next greater". At the bottom, <b>nums1</b> with its pointer <b>i</b>, and <b>res</b>, the answers in the same order.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidMono = false, saidStop = false, saidLoop = false, firstPop = true;

    for (let j = 0; j < n; j++) {
      const x = B[j];
      let fresh = true, pops = 0;
      while (stack.length && B[stack[stack.length - 1]] < x) {
        const t = stack.pop(), v = B[t];
        pops++;
        const second = pops === 2 && !saidLoop;
        if (second) saidLoop = true;
        next.push([v, x]);
        solved[t] = 'done';
        const under = stack.length ? B[stack[stack.length - 1]] : null;
        r.step({
          lines: fresh ? [4, 5, 6] : [5, 6], views: views(j, null, { marks: { [j]: 'cur', [t]: 'read' }, hit: next.length - 1 }),
          html: `<p>${fresh ? `Read <code>x</code> = ${x}. ` : ''}The top of the stack is ${v}, which is smaller.</p><div class="calc">${v} &lt; ${x}, so ${L(`next.put(${v}, ${x})`, `nxt[${v}] = ${x}`)}</div>`
            + `<p><span class="eq">${x} is the next greater number of ${v}</span>${firstPop ? `: it is the first number after ${v} that is larger, because any earlier larger number would already have removed ${v} from the stack. ${v} is popped (taken off the top) and the pair is saved in the ${MAP}` : `, so ${v} is popped and the pair is saved`}.</p>`
            + (second ? `<p>One large number can answer several waiting numbers in a row. The <code>while</code> loop keeps popping as long as the top is smaller than <code>x</code>.</p>` : '')
            + (under != null && under < x ? `<p>The new top, ${under}, is smaller than ${x} as well.</p>` : ''),
        });
        firstPop = false;
        fresh = false;
      }
      const top = stack.length ? stack[stack.length - 1] : null;
      const kind = top == null ? 'push-empty' : 'push-behind';
      let why;
      if (top == null) {
        why = `<p>${fresh ? `Read <code>x</code> = ${x}. ` : ''}${fresh ? 'The stack is empty, so no number is waiting' : 'The stack is now empty: every waiting number has been answered'}. ${x} does not know its own next greater number yet, so it is pushed onto the stack to wait.</p>`;
      } else {
        why = `<p>${fresh ? `Read <code>x</code> = ${x}. ` : ''}The top of the stack is ${B[top]}, which is larger.</p>`
          + `<div class="calc">${B[top]} &lt; ${x} is ${L('false', 'False')}</div>`
          + (saidStop ? `<p>The loop stops, and ${x} is pushed to wait for its own next greater number.</p>`
            : `<p>So ${x} answers nobody${fresh ? '' : ' else'}: the loop stops. There is no need to look deeper, because every number below the top is larger than the top. Push ${x} to wait for its own next greater number.</p>`);
        saidStop = true;
      }
      stack.push(j);
      const mono = !saidMono && stack.length >= 2;
      if (mono) saidMono = true;
      r.step({
        routine: repeat(kind) && !fresh && !mono, recap: `${x} joined the stack to wait`,
        lines: fresh ? [4, 5, 8] : [5, 8], views: views(j, null, { marks: { [j]: 'cur' }, stackMarks: { [stack.length - 1]: 'cur' } }),
        html: why
          + (mono ? `<p>Read the stack from the bottom up: ${stack.map(k => B[k]).join(', ')}. The numbers only get smaller. A stack kept in order like this is called a <b>monotonic stack</b> ("monotonic" means the values only ever go one way). It stays that way by itself, because any smaller number is popped before a larger one is pushed on top of it.</p>` : ''),
      });
    }

    const left = stack.map(k => B[k]);
    r.step({
      phase: 1, lines: [10], views: views(null, null, { final: true }),
      html: `<p>All of nums2 has been read. ${left.length === 1 ? `${left[0]} is still on the stack: no larger number ever came after it, so it has no entry in the ${MAP}.` : `${left.join(', ')} are still on the stack: no larger number ever came after them, so they have no entry in the ${MAP}.`}</p>`
        + `<p>The ${MAP} now knows the next greater number of every other element${next.length ? `: ${next.map(p => `${p[0]} → ${p[1]}`).join(', ')}` : ' (here there are none)'}. <code>res</code> gets one empty slot per number of nums1.</p>`,
    });

    let saidGet = false;
    const aDone = {}, rDone = {};
    for (let i = 0; i < A.length; i++) {
      const q = A[i], at = next.findIndex(p => p[0] === q), pos = B.indexOf(q);
      res[i] = at < 0 ? -1 : next[at][1];
      const found = at >= 0;
      const GET = L(`next.getOrDefault(${q}, -1)`, `nxt.get(${q}, -1)`);
      r.step({
        lines: [11, 12], views: views(null, i, { final: true, marks: { [pos]: 'cur', ...(found ? { [B.indexOf(res[i])]: 'match' } : {}) }, hit: found ? at : undefined, hitTone: 'read', aMarks: { ...aDone, [i]: 'cur' }, resMarks: { ...rDone, [i]: found ? 'match' : 'bad' } }),
        answer: { label: 'res so far', slots: res.slice() },
        html: `<p>nums1[${i}] is ${q}. Look it up in the ${MAP}.</p>`
          + (found
            ? `<div class="calc">${GET} = <b>${res[i]}</b></div><p><span class="eq">The ${MAP} holds ${q} → ${res[i]}, so res[${i}] = ${res[i]}.</span> In nums2, ${res[i]} is the first larger number to the right of ${q}.</p>`
            : `<div class="calc">${GET} = <b>-1</b></div><p><span class="no">The ${MAP} has no entry for ${q}</span>: it was still on the stack at the end, so nothing larger follows it in nums2. res[${i}] = −1.</p>`)
          + (saidGet ? '' : `<p><code>${L('getOrDefault(key, -1)', 'nxt.get(key, -1)')}</code> returns the value stored under the key, or the fallback −1 when the key is not in the ${MAP}.</p>`),
      });
      saidGet = true;
      aDone[i] = 'done'; rDone[i] = found ? 'match' : 'bad';
    }

    r.step({
      lines: [14], views: views(null, null, { final: true, aMarks: aDone, resMarks: rDone }), done: true,
      answer: { label: 'Next greater', text: `[${res.join(', ')}]` },
      html: `<p><span class="eq">Return [${res.join(', ')}].</span></p>`
        + `<p>It is correct because a number leaves the stack only when the first larger number after it arrives, and that pair is exactly what the ${MAP} stores; numbers that never leave have nothing larger after them, which is the −1 case. Each number is pushed once and popped at most once, so nums2 is handled in one pass.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'next-greater-element-i',
    category: 'Stack',
    title: 'Next Greater Element I',
    subtitle: both('A monotonic stack fills a map, then each query is one look-up', 'A monotonic stack fills a dictionary, then each query is one look-up'),
    goal: 'For each number in a small list, find the first larger number to its right in a big list.',
    complexity: 'O(n + m) time · O(n) space',
    idea: both(...['a hash map', 'a dictionary (Python\'s hash map)'].map(m => 'nums1 is a subset of nums2 and all numbers are different. For each number of nums1, find the first larger number to its right in nums2, or −1. Scanning nums2 again for every query is O(n · m). Walk nums2 once with a stack of numbers still waiting for a larger one, save every answer in ' + m + ', then answer each query with one look-up.')),
    insight: both(...['next', 'nxt'].map(nx => `<span class="k">for each x in nums2:</span>
while top &lt; x     <span class="k">→ ${nx}[pop] = x</span>
push x             <span class="k">→ x now waits</span>
res[i] = ${nx}[nums1[i]]   <span class="k">or -1 if it never got an entry</span>`)),
    code: {
      lang: 'Java',
      lines: [
        'int[] nextGreaterElement(int[] nums1, int[] nums2) {',
        '    Map<Integer, Integer> next = new HashMap<>();',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (int x : nums2) {',
        '        while (!stack.isEmpty() && stack.peek() < x) {',
        '            next.put(stack.pop(), x);',
        '        }',
        '        stack.push(x);',
        '    }',
        '    int[] res = new int[nums1.length];',
        '    for (int i = 0; i < nums1.length; i++) {',
        '        res[i] = next.getOrDefault(nums1[i], -1);',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums1', label: 'nums1 (up to 4, all in nums2)', type: 'ints', max: 4, min: 1, lo: 0, hi: 99, value: [3, 2, 5] },
      { id: 'nums2', label: 'nums2 (up to 8, all different)', type: 'ints', max: 8, min: 1, lo: 0, hi: 99, value: [6, 1, 3, 2, 4, 8, 5] },
    ],
    presets: [
      { label: 'typical', values: { nums1: [3, 2, 5], nums2: [6, 1, 3, 2, 4, 8, 5] } },
      { label: 'classic', values: { nums1: [4, 1, 2], nums2: [1, 3, 4, 2] } },
      { label: 'falling: nothing is greater', values: { nums1: [7, 3], nums2: [9, 7, 5, 3] } },
      { label: 'rising: the neighbour answers', values: { nums1: [2, 4], nums2: [1, 2, 3, 4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read or asked about' },
      { tone: 'read', label: both('comparing: the top of the stack, or the map entry being read', 'comparing: the top of the stack, or the dictionary entry being read') },
      { tone: 'match', label: 'accepted: a next greater number, an answer' },
      { tone: 'bad', label: 'rejected: no greater number exists, answer −1' },
      { tone: 'path', label: 'kept aside: numbers waiting on the stack' },
      { tone: 'done', label: 'finished: numbers whose next greater is known' },
      { tone: 'dim', label: 'ruled out: numbers that never meet a greater one' },
    ],
    answerHint: 'res fills in during the second phase.',
    openAt: 6,
    build,
  });
})();
