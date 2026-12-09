/* Kth Largest Element in a Stream: a min-heap that never holds more than k numbers. The heap is drawn as a tree. */
(function () {
  const { recorder, both } = AlgoLab;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  function build({ k, nums, stream }, L) {
    const POP = L('poll()', 'heapq.heappop(self.heap)'), PEEK = L('peek()', 'self.heap[0]'), HS = L('heap size', 'len(self.heap)');
    const off = v => L(`heap.offer(${v})`, `heapq.heappush(self.heap, ${v})`);
    if (nums.length < k - 1) throw new Error(`nums needs at least k - 1 = ${k - 1} numbers, so that every add() has a ${ord(k)} largest to return.`);
    const r = recorder(['Constructor', 'add() calls']);
    const heap = [];                      /* a real binary min-heap, so the tree is what the code would hold (equal children: Java sinks left, Python's heapq right) */
    const push = x => {
      heap.push(x);
      let c = heap.length - 1;
      while (c > 0 && heap[(c - 1) >> 1] > heap[c]) { const p = (c - 1) >> 1; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; }
      return c;
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let p = 0; ;) {
          let ch = 2 * p + 1;
          if (ch >= heap.length) break;
          if (ch + 1 < heap.length && (L.py ? heap[ch + 1] <= heap[ch] : heap[ch + 1] < heap[ch])) ch++;
          if (heap[p] <= heap[ch]) break;
          [heap[p], heap[ch]] = [heap[ch], heap[p]]; p = ch;
        }
      }
      return top;
    };
    const kth = k === 1 ? 'largest' : `${ord(k)} largest`;
    const calls = stream.map(v => `add(${v})`), results = stream.map(() => '');
    let ni = 0, at = -1;                   /* ni: numbers of nums already added; at: index of the add() call running */

    const views = (o = {}) => {
      const cm = {}, nm = {};
      for (let j = 0; j < stream.length; j++) if (j < at) { cm['0,' + j] = 'done'; cm['1,' + j] = 'done'; }
      if (at >= 0 && at < stream.length) cm['0,' + at] = 'cur';
      if (o.res) cm['1,' + at] = 'match';
      for (let j = 0; j < nums.length; j++) if (j < ni) nm[j] = 'done';
      if (o.numCur != null) nm[o.numCur] = 'cur';
      const hm = o.marks || (heap.length === k ? { 0: 'match' } : {});
      return [
        { type: 'grid', label: 'the add() calls, in order, and what each one returned', cells: [calls, results], rowLabels: ['call', 'returns'], marks: cm },
        { type: 'array', label: 'nums: the numbers handed to the constructor', items: nums, marks: nm, emptyText: '(none)' },
        { type: 'vars', items: { k, val: o.val ?? '–', [HS]: heap.length, removed: o.removed ?? '–' }, hot: o.hot || [] },
        { type: 'tree', label: 'heap, drawn as a tree (smallest on top)', root: 0, marks: hm, emptyText: '(empty heap)',
          nodes: heap.map((v, j) => ({ id: j, label: String(v), left: 2 * j + 1 < heap.length ? 2 * j + 1 : undefined, right: 2 * j + 2 < heap.length ? 2 * j + 2 : undefined })) },
      ];
    };

    r.step({
      phase: 0, lines: [1, 3, 4], views: views(),
      html: `<p><b>Goal:</b> numbers keep arriving one at a time (a stream). After each <code>add</code>, report the <b>${kth}</b> of all numbers seen so far${nums.length ? `, counting the ${nums.length} in <code>nums</code>` : ''}.</p>`
        + `<p><b>The plan:</b> sorting everything again after every arrival is slow, and most of that work is wasted: numbers below the ${kth} never matter. So keep only the ${k} largest seen so far, in a store whose smallest is instant to read. That smallest is the answer.</p>`,
    });
    r.step({
      lines: [1, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the store is a <b>min-heap</b> (${L('Java\'s <code>PriorityQueue</code>', 'in Python a plain list, <code>self.heap</code>, kept in heap order by the <code>heapq</code> module; <code>self</code> is the KthLargest object itself')}), a collection that always hands back its smallest value first. It is drawn as a tree: no parent is bigger than its children, so the smallest sits on top (the root). The table lists the <code>add</code> calls and fills in what each returns, and <code>nums</code> is the starting list. The chips show <code>k</code>, <code>val</code> (the number being added), <code>${HS}</code> and <code>removed</code> (the number just thrown out).</p>`,
    });

    /* One add = two steps: offer, then the size check (with poll) and the return. Used by the constructor too. */
    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    let saidSift = false;
    const addOne = (val, inCtor, firstOfPhase) => {
      const rootBefore = heap[0], sizeBefore = heap.length;
      const c = push(val);
      const where = c === 0 ? (sizeBefore ? `${val} is smaller than everything in the heap, so it rises to the top` : `the heap was empty, so ${val} is the root`)
        : `it settles under ${heap[(c - 1) >> 1]}, a parent that is not bigger than it`;
      let sift = '';
      if (!saidSift && sizeBefore) { saidSift = true; sift = ` The heap does this itself: the new number starts at the bottom and swaps upward while its parent is bigger. That takes a few swaps, not a full sort.`; }
      const lead = inCtor ? `The ${L('constructor loop', 'loop in <code>__init__</code> (the constructor)')} reaches ${val} and calls <code>${L('', 'self.')}add(${val})</code>.` : `<code>add(${val})</code>: a new number arrives.`;
      r.step({
        phase: inCtor ? 0 : 1, lines: inCtor ? [7, 10] : [10],
        routine: !firstOfPhase && again((inCtor ? 'c' : 'a') + (c === 0 ? '-top' : '-stay')), recap: `${L(`offer(${val})`, `heapq.heappush(self.heap, ${val})`)} put ${val} in the heap`,
        views: views({ val, numCur: inCtor ? ni : null, marks: { [c]: 'cur' }, hot: ['val', HS] }),
        html: `<p>${lead} <code>${off(val)}</code> puts it in the heap: ${where}.${sift}</p>`,
      });
      if (inCtor) ni++;
      if (heap.length > k) {
        const removed = pop();
        const why = removed === val && val <= rootBefore
          ? `That is the ${val} we just added: ${k} numbers at least as big are already kept, so it can never be the ${kth}.`
          : `The other ${k} numbers in the heap are all at least as big as ${removed}, so it can never be the ${kth} again. Dropping it is safe.`;
        if (!inCtor) results[at] = String(heap[0]);
        r.step({
          lines: inCtor ? [11] : [11, 12],
          routine: inCtor && again('c-poll'), recap: `the heap held ${k + 1}, so ${POP} removed its smallest, ${removed}`,
          views: views({ val, removed, res: !inCtor, hot: ['removed', HS] }),
          answer: inCtor ? undefined : { label: `${kth} so far`, text: heap[0] },
          html: `<p>${inCtor ? '' : `<code>add(${val})</code> put ${val} in the heap. `}The heap holds ${k + 1} numbers, one more than k = ${k}, so <code>${POP}</code> removes the root, its smallest: <b>${removed}</b>. ${why}</p>`
            + (inCtor ? `<p>The heap is back to ${k}, and its root ${heap[0]} is the ${kth} so far.</p>`
              : `<p><span class="eq"><code>${PEEK}</code> reads the root without removing it: return ${heap[0]}.</span> The heap holds the ${k} largest numbers seen, and the root is the smallest of them, which is the ${kth}.</p>`),
        });
      } else {
        if (!inCtor) results[at] = String(heap[0]);
        const full = heap.length === k;
        r.step({
          lines: inCtor ? [11] : [11, 12],
          routine: inCtor && !full && again('c-fill'), recap: `the heap holds ${heap.length}, not more than k = ${k}, so nothing was removed`,
          views: views({ val, res: !inCtor, hot: [HS] }),
          answer: inCtor ? undefined : { label: `${kth} so far`, text: heap[0] },
          html: `<p>${inCtor ? '' : `<code>add(${val})</code> put ${val} in the heap. `}The heap holds ${heap.length} ${heap.length === 1 ? 'number' : 'numbers'}, which is not more than k = ${k}, so nothing is removed.</p>`
            + (inCtor ? `<p>${full ? `It now holds exactly ${k}, so its root <b>${heap[0]}</b> is the ${kth} so far.` : `It needs ${k - heap.length} more before the root means anything.`}</p>`
              : `<p><span class="eq"><code>${PEEK}</code> reads the root without removing it: return ${heap[0]}.</span> ${full ? `The heap holds exactly the ${k} largest numbers seen, and the root is the smallest of them.` : ''}</p>`),
        });
      }
    };

    nums.forEach((x, j) => addOne(x, true, j === 0));
    if (!nums.length) r.step({
      phase: 0, lines: [7], views: views(),
      html: `<p><code>nums</code> is empty, so the constructor's loop adds nothing and the heap starts empty.</p>`,
    });
    stream.forEach((v, j) => { at = j; addOne(v, false, j === 0); });

    at = stream.length;
    r.step({
      lines: [12], done: true, views: views(),
      answer: { label: 'Returned', text: results.join(', ') },
      html: `<p><span class="eq">All ${stream.length} calls are answered: ${results.join(', ')}.</span> The heap ends holding ${heap.slice().sort((a, b) => b - a).join(', ')}.</p>`
        + `<p>Each answer is correct because the heap always holds the ${k} largest numbers seen so far (a number is dropped only when ${k} others at least as big are kept), and the root is the smallest of those ${k}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'kth-largest-element-in-a-stream',
    category: 'Heap / Priority Queue',
    title: 'Kth Largest Element In a Stream',
    subtitle: 'A min-heap capped at k numbers',
    goal: 'Numbers arrive one at a time. After each arrival, say which number would be in position k if all of them were lined up from biggest to smallest.',
    complexity: 'O(log k) time per add · O(k) space',
    idea: 'After every new number, report the kth largest seen so far. Re-sorting the whole list on each arrival costs O(n log n) every time. Keep only the k largest numbers in a min-heap (a store that gives back its smallest first): when it grows past k, remove the smallest. The root is then always the kth largest.',
    insight: both(`<span class="k">invariant: the heap holds the k largest numbers seen so far</span>
heap.size() &gt; k   <span class="k">→ poll() drops the smallest: it can never be the answer again</span>
heap.peek()       <span class="k">→ smallest of the k largest = kth largest</span>`,
    `<span class="k">invariant: the heap holds the k largest numbers seen so far</span>
len(self.heap) &gt; self.k   <span class="k">→ heapq.heappop(self.heap) drops the smallest: it can never be the answer again</span>
self.heap[0]              <span class="k">→ smallest of the k largest = kth largest</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class KthLargest {',
        '    // min-heap: the smallest number sits at the root',
        '    PriorityQueue<Integer> heap = new PriorityQueue<>();',
        '    int k;',
        '    KthLargest(int k, int[] nums) {',
        '        this.k = k;',
        '        for (int x : nums) add(x);',
        '    }',
        '    int add(int val) {',
        '        heap.offer(val);',
        '        if (heap.size() > k) heap.poll();  // drop smallest',
        '        return heap.peek();  // the kth largest',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 5, value: 3 },
      { id: 'nums', label: 'nums (up to 7, at least k - 1)', type: 'ints', max: 7, min: 0, value: [4, 5, 8, 2] },
      { id: 'stream', label: 'numbers to add (up to 7)', type: 'ints', max: 7, min: 1, value: [3, 5, 10, 9, 4] },
    ],
    presets: [
      { label: 'k = 3', values: { k: 3, nums: [4, 5, 8, 2], stream: [3, 5, 10, 9, 4] } },
      { label: 'duplicates, k = 4', values: { k: 4, nums: [7, 7, 7, 7, 8, 3], stream: [2, 10, 9, 9] } },
      { label: 'empty start, k = 1', values: { k: 1, nums: [], stream: [-3, -2, -4, 0, 4] } },
      { label: 'starts one short', values: { k: 2, nums: [5], stream: [1, 6, 6, 2] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call being run, the number just put in the heap' },
      { tone: 'match', label: 'accepted: the root when the heap holds k numbers = the kth largest, and the value returned' },
      { tone: 'done', label: 'finished: numbers and calls already handled' },
    ],
    answerHint: 'Each add() returns the root of the heap.',
    openAt: 9,
    build,
  });
})();
