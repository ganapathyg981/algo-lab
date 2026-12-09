/* Sequence Reconstruction: the order is unique exactly when Kahn's queue never holds two numbers at once. Inputs come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, sequences }, L) {
    const T = L('true', 'True'), F = L('false', 'False'), QSIZE = L('queue.size()', 'len(queue)');
    const n = nums.length;
    if (n < 1 || n > 7) throw new Error('nums needs 1 to 7 numbers.');
    if (nums.slice().sort((a, b) => a - b).some((v, i) => v !== i + 1)) throw new Error('nums must use each number from 1 to n exactly once.');
    const r = recorder(['Draw the arrows', 'Take numbers one by one', 'Answer']);

    /* nodes sit in nums order on a zigzag, so the arrows of a correct answer all run left to right */
    const nodes = nums.map((v, i) => ({ id: v, x: n === 1 ? 50 : Math.round(100 * i / (n - 1)), y: n === 1 ? 50 : (i % 2 ? 88 : 14) }));
    const adj = Array.from({ length: n + 1 }, () => []);
    const indeg = new Array(n + 1).fill(0);
    const pairs = [];
    sequences.forEach(seq => { for (let k = 0; k + 1 < seq.length; k++) pairs.push([seq[k], seq[k + 1]]); });
    const drawn = {};
    const edges = [];
    pairs.forEach(([a, b]) => { if (!drawn[a + '-' + b]) { drawn[a + '-' + b] = true; edges.push({ a, b, directed: true }); } });
    const queue = [], state = {}, used = {}, order = [];
    let index = 0;
    const list = a => a.join(', ');
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

    /* One helper draws every step. o: { marks, edgeMarks, inMarks, numsMarks, qMarks, num, hot, noPtr } */
    const views = (o = {}) => {
      const notes = {};
      for (let i = 1; i <= n; i++) notes[i] = 'in ' + indeg[i];
      const nm = {};
      for (let k = 0; k < index; k++) nm[k] = 'done';
      return [
        { type: 'array', label: 'nums (the order we hope is the only one)', items: nums, marks: { ...nm, ...(o.numsMarks || {}) },
          pointers: { index: o.noPtr ? null : index }, showIndex: true },
        { type: 'graph', label: 'numbers (arrow a → b: a must come before b; "in" = arrows still pointing at it)', height: 210,
          nodes, edges, marks: { ...state, ...(o.marks || {}) }, edgeMarks: { ...used, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'indegree (index = number; cell 0 is unused)', items: indeg.map((d, i) => (i === 0 ? '–' : d)), marks: { 0: 'dim', ...(o.inMarks || {}) }, showIndex: true },
        { type: 'array', kind: 'queue', label: 'queue (numbers that could come next)', items: queue,
          marks: o.qMarks || Object.fromEntries(queue.map((_, k) => [k, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { n, index, num: o.num ?? '–' }, hot: o.hot || [] },
      ];
    };
    const seqText = sequences.map(s => `[${list(s)}]`).join(', ');

    r.step({
      phase: 0, lines: [1, 2, 3, 4, 5], views: views({ noPtr: true }),
      html: `<p><b>Goal:</b> each of the sequences ${seqText || '(none)'} is a clue: its numbers appear in <code>nums = [${list(nums)}]</code> in the same left-to-right order. Decide whether <code>nums</code> is the <b>only</b> ordering of 1..${n} that agrees with all the clues. If another ordering agrees too, the clues cannot rebuild <code>nums</code>, and the answer is ${F}.</p>`
        + `<p>Testing every ordering of ${n} numbers means ${[1, 1, 2, 6, 24, 120, 720, 5040][n]} orderings. <b>The plan:</b> turn the clues into "comes before" arrows and build the ordering one number at a time. If at some moment two numbers could both come next, there are at least two orderings.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4, 5], views: views({ noPtr: true }),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is on top; the pointer <code>index</code> will mark the position we expect to fill next. Below is a <b>graph</b>: one circle (node) per number, drawn in <code>nums</code> order, and soon an arrow (directed edge) <code>a → b</code> for every "a comes before b".</p>`
        + `<p><code>indegree</code> will hold, for each number, how many arrows point at it: the numbers that must still come before it (cell 0 is unused, numbers start at 1). The <b>queue</b> is a waiting line${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')} holding the numbers that are free to come next. The chips show <code>n</code>, <code>index</code> and the number <code>num</code> just taken.</p>`,
    });

    pairs.forEach(([a, b]) => { adj[a].push(b); indeg[b]++; });
    r.step({
      lines: [6, 7, 8, 9], views: views({ noPtr: true, inMarks: Object.fromEntries(indeg.map((d, i) => [i, d && i ? 'cur' : null]).filter(x => x[1])) }),
      html: pairs.length
        ? `<p>Read every clue. Two numbers that stand next to each other in a clue give one arrow, from the earlier to the later, and the later number's <code>indegree</code> goes up by 1. Neighbours are enough: in [a, b, c], "a before c" already follows from a → b and b → c.</p>`
          + `<div class="calc">${sequences.map(s => `[${list(s)}]: ${s.length > 1 ? s.slice(0, -1).map((a, k) => `${a} → ${s[k + 1]}`).join(', ') : 'no arrow'}`).join('<br>')}</div>`
          + `<div class="calc">indegree[1..${n}] = [${list(indeg.slice(1))}]</div>`
        : `<p>No clue has two numbers next to each other, so there are no arrows and every <code>indegree</code> stays 0. Nothing is forced to come before anything else.</p>`,
    });

    for (let i = 1; i <= n; i++) if (indeg[i] === 0) { queue.push(i); state[i] = 'path'; }
    r.step({
      lines: [12, 13, 14, 15], views: views({ inMarks: Object.fromEntries(queue.map(i => [i, 'read'])), hot: ['index'] }),
      html: `<p>A number with indegree 0 has nothing that must come before it, so it is free to be placed next. Right now that is true for <b>${list(queue)}</b>. ${queue.length === 1 ? 'It goes' : 'They go'} into the queue (<code>${L('offer', 'append')}</code> adds at the back), and <code>index</code> starts at 0.</p>`,
    });

    /* a full valid ordering that continues from the current state, taking `first` next */
    const finishWith = first => {
      const d = indeg.slice(), q = [first].concat(queue.filter(x => x !== first)), out = order.slice();
      while (q.length) { const x = q.shift(); out.push(x); adj[x].forEach(v => { if (--d[v] === 0) q.push(v); }); }
      return out;
    };

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let saidOne = false;
    while (queue.length) {
      if (queue.length > 1) {
        const [a, b] = queue;
        const o1 = finishWith(a), o2 = finishWith(b);
        const bad = Object.fromEntries(queue.map(x => [x, 'bad']));
        r.step({
          phase: 2, lines: [16, 17], done: true, answer: { label: 'Only one order', text: F },
          views: views({ marks: bad, qMarks: Object.fromEntries(queue.map((_, k) => [k, 'bad'])), inMarks: bad }),
          html: `<p>Before taking a number, the code counts the queue.</p><div class="calc">${QSIZE} = ${queue.length} &gt; 1</div>`
            + `<p><span class="no">${queue.length === 2 ? `Both ${a} and ${b}` : `All of ${list(queue)}`} are free to come next, so the clues do not say which goes first. Return ${F}.</span></p>`
            + `<div class="calc">[${list(o1)}]<br>[${list(o2)}]</div>`
            + `<p>This is correct because both of these orderings agree with every clue (every arrow points from left to right in each), so <code>nums</code> is not the only one.</p>`,
        });
        return r.finish();
      }
      const num = queue.shift();
      if (num !== nums[index]) {
        r.step({
          phase: 2, lines: [18, 19], done: true, answer: { label: 'Only one order', text: F },
          views: views({ num, marks: { [num]: 'bad' }, numsMarks: { [index]: 'bad' } }),
          html: `<p>The only free number is <b>${num}</b>, but <code>nums[${index}] = ${nums[index]}</code>.</p>`
            + `<p><span class="no">The clues force ${num} into this position, so they disagree with <code>nums</code>. Return ${F}.</span> This is correct because any ordering that follows the arrows must place ${num} here.</p>`,
        });
        return r.finish();
      }
      order.push(num); state[num] = 'cur';
      index++;
      const at = index - 1;
      const outs = adj[num];
      const first = !saidOne;
      saidOne = true;
      r.step({
        phase: 1, lines: [16, 17, 18, 19, 20], views: views({ num, numsMarks: { [at]: 'read' }, hot: ['num', 'index'] }),
        html: `<p>${first ? `The queue holds exactly one number, <b>${num}</b>. That is the key check: with one free number there is no choice about what comes next.` : `The queue holds exactly one number, <b>${num}</b>: no choice.`} Take it out (<code>${L('poll', 'popleft')}</code>) and compare it with <code>nums</code>.</p>`
          + `<div class="calc">${QSIZE} = 1 &nbsp; num = ${num} &nbsp; nums[${at}] = ${nums[at]} → equal, index = ${at} + 1 = <b>${index}</b></div>`
          + (outs.length
            ? `<p>Next, cross off the ${outs.length === 1 ? 'arrow' : plural(outs.length, 'arrow')} leaving ${num}: ${outs.map(v => `${num} → ${v}`).join(', ')}.</p>`
            : `<p>No arrows leave ${num}, so it frees nothing.</p>`),
      });
      for (const v of outs) {
        indeg[v]--; used[num + '-' + v] = 'dim';
        const free = indeg[v] === 0;
        if (free) { queue.push(v); state[v] = 'path'; }
        const quiet = !free && rep('stay', 2);
        r.step({
          lines: [21, 22, 23], routine: quiet || undefined,
          recap: quiet ? `arrow ${num} → ${v} crossed off: indegree[${v}] is now ${indeg[v]}` : undefined,
          views: views({ num, marks: { [v]: 'read' }, edgeMarks: { [num + '-' + v]: 'cur' }, inMarks: { [v]: 'read' } }),
          html: `<p>Arrow ${num} → ${v}: ${num} is placed, so ${v} waits for one number fewer.</p>`
            + `<div class="calc">indegree[${v}] = ${indeg[v] + 1} - 1 = <b>${indeg[v]}</b></div>`
            + (free
              ? `<p><span class="eq">It reached 0.</span> ${v} is free to come next and joins the queue, which now holds ${plural(queue.length, 'number')}.</p>`
              : `<p><span class="rd">Not 0 yet.</span> ${v} still waits for ${plural(indeg[v], 'other number')}, so it stays out of the queue.</p>`),
        });
      }
      state[num] = 'done';
    }

    if (index === n) {
      const all = {};
      for (let i = 1; i <= n; i++) all[i] = 'match';
      r.step({
        phase: 2, lines: [26], done: true, answer: { label: 'Only one order', text: T },
        views: views({ noPtr: true, marks: all, numsMarks: Object.fromEntries(nums.map((_, k) => [k, 'match'])), hot: ['index'] }),
        html: `<p>The queue is empty and <code>index = ${index}</code> equals <code>n = ${n}</code>: every number was placed. <span class="eq">Return ${T}.</span></p>`
          + `<div class="calc">[${list(order)}]</div>`
          + `<p>This is correct because at every position exactly one number was free, so the clues allowed no other choice anywhere, and the forced ordering is <code>nums</code> itself.</p>`,
      });
      return r.finish();
    }
    const stuck = [];
    for (let i = 1; i <= n; i++) if (state[i] !== 'done') stuck.push(i);
    r.step({
      phase: 2, lines: [26], done: true, answer: { label: 'Only one order', text: F },
      views: views({ marks: Object.fromEntries(stuck.map(i => [i, 'bad'])), inMarks: Object.fromEntries(stuck.map(i => [i, 'bad'])) }),
      html: `<p>The queue is empty but <code>index = ${index}</code> is less than <code>n = ${n}</code>. <span class="no">${stuck.length === 1 ? `Number ${stuck[0]}` : `Numbers ${list(stuck)}`} never became free. Return ${F}.</span></p>`
        + `<p>This is correct because the left-over numbers wait for each other in a loop of arrows, so the clues contradict themselves and fit no ordering at all.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'sequence-reconstruction',
    category: 'Graphs',
    title: 'Sequence Reconstruction',
    subtitle: 'The order is forced only if exactly one number is free at every turn',
    goal: 'Decide whether a set of shorter "this comes before that" clues pins down one single ordering of the numbers.',
    complexity: 'O(V + E) time · O(V + E) space',
    idea: 'nums is an ordering of 1..n, and every given sequence lists some of those numbers in the same order as nums. The question is whether nums is the only ordering that agrees with all of them. Testing all n! orderings is too slow. Instead draw an arrow a → b for neighbours in each sequence and build the ordering by repeatedly taking a number that nothing points at (a <b>topological order</b>). The ordering is unique exactly when there is never more than one such number to choose from.',
    insight: both(`<span class="k">Kahn's algorithm with one extra check</span>
indegree[x] == 0    <span class="k">→ x is free to come next, queue it</span>
queue.size() &gt; 1    <span class="k">→ two numbers could come next: false</span>
queue.size() == 1   <span class="k">→ forced; it must equal nums[index]</span>`, `<span class="k">Kahn's algorithm with one extra check</span>
indegree[x] == 0    <span class="k">→ x is free to come next, queue it</span>
len(queue) &gt; 1      <span class="k">→ two numbers could come next: False</span>
len(queue) == 1     <span class="k">→ forced; it must equal nums[index]</span>`),
    code: { lang: 'Java', lines: [
      'boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {',
      '    int n = nums.length;',
      '    List<List<Integer>> adj = new ArrayList<>();',
      '    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());',
      '    int[] indegree = new int[n + 1];',
      '    for (List<Integer> seq : sequences) {',
      '        for (int k = 0; k + 1 < seq.size(); k++) {',
      '            adj.get(seq.get(k)).add(seq.get(k + 1));  // earlier -> later',
      '            indegree[seq.get(k + 1)]++;',
      '        }',
      '    }',
      '    Queue<Integer> queue = new LinkedList<>();',
      '    for (int i = 1; i <= n; i++)',
      '        if (indegree[i] == 0) queue.offer(i);',
      '    int index = 0;',
      '    while (!queue.isEmpty()) {',
      '        if (queue.size() > 1) return false;  // a choice: not unique',
      '        int num = queue.poll();',
      '        if (num != nums[index]) return false;',
      '        index++;',
      '        for (int next : adj.get(num)) {',
      '            indegree[next]--;',
      '            if (indegree[next] == 0) queue.offer(next);',
      '        }',
      '    }',
      '    return index == n;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'three clues pin it down', values: { nums: [4, 1, 5, 2, 6, 3], sequences: [[4, 1, 5, 2], [1, 2, 6], [5, 6, 3]] } },
      { label: both('a tie in the middle: false', 'a tie in the middle: False'), values: { nums: [1, 2, 3, 4], sequences: [[1, 2], [1, 3], [2, 4], [3, 4]] } },
      { label: both('three pairs: true', 'three pairs: True'), values: { nums: [1, 2, 3], sequences: [[1, 2], [1, 3], [2, 3]] } },
      { label: both('a number no clue mentions: false', 'a number no clue mentions: False'), values: { nums: [1, 2, 3], sequences: [[1, 2]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number being placed, the arrow being crossed off' },
      { tone: 'read', label: 'comparing: the nums cell or indegree being checked' },
      { tone: 'match', label: 'accepted: the one forced ordering' },
      { tone: 'bad', label: 'rejected: numbers that could both come next' },
      { tone: 'path', label: 'remembered: the free number waiting in the queue' },
      { tone: 'done', label: 'finished: number already placed' },
      { tone: 'dim', label: 'ruled out: arrow crossed off; the unused cell 0' },
    ],
    answerHint: both('false the moment the queue holds two numbers.', 'False the moment the queue holds two numbers.'),
    openAt: 4,
    build,
  });
})();
