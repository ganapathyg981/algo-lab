/* Kth largest element with a min-heap of size k. The heap is drawn both as a tree and as its backing array. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  function build(vals, L) {
    const { nums, k } = vals;
    const off = x => L(`offer(${x})`, `heapq.heappush(heap, ${x})`);
    const POP = L('poll()', 'heapq.heappop(heap)'), HS = L('heap size', 'len(heap)');
    const SIDE = L('left', 'right');                 /* which child wins when both are equal: Java's PriorityQueue goes left, Python's heapq goes right */
    if (k > nums.length) throw new Error('k must be at most the array length.');
    const r = recorder(['Build the heap']);
    const heap = [];
    const kth = k === 1 ? 'largest' : `${ord(k)} largest`;

    /* One helper draws every step. The tree comes last so its growth never pushes other views around. */
    const views = (i, o = {}) => {
      const hm = o.marks || rootTone();
      const im = {};
      for (let j = 0; j < nums.length; j++) if (j < i) im[j] = 'done';
      if (i < nums.length && !o.final) im[i] = 'cur';
      return [
        { type: 'array', label: 'nums', items: nums, marks: im, pointers: { x: o.final ? null : i } },
        { type: 'vars', items: { k, x: o.x ?? '–', [HS]: heap.length, removed: o.removed ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: L('heap as an array (children of index p are 2p+1 and 2p+2)', 'heap: the list itself (children of index p are 2p+1 and 2p+2)'), items: heap, marks: hm, emptyText: '(empty)' },
        { type: 'tree', label: 'the same heap as a tree (smallest on top)', root: 0, marks: hm, emptyText: '(empty heap)',
          nodes: heap.map((v, j) => ({ id: j, label: String(v), left: 2 * j + 1 < heap.length ? 2 * j + 1 : undefined, right: 2 * j + 2 < heap.length ? 2 * j + 2 : undefined })) },
      ];
    };
    /* The root is green only when it really is the kth largest so far: exactly k items, heap rule intact. */
    const isHeap = () => heap.every((v, j) => j === 0 || heap[(j - 1) >> 1] <= v);
    const rootTone = () => heap.length === k && isHeap() ? { 0: 'match' } : {};
    const best = () => heap.length === k ? { label: `${kth} so far`, text: heap[0] } : undefined;

    r.step({
      lines: [3], views: views(0, { final: true }),
      html: `<p>Goal: find the <b>${kth}</b> of the ${nums.length} numbers in <code>nums</code>: lined up from biggest to smallest they read ${nums.slice().sort((a, b) => b - a).join(', ')}, and we want the ${ord(k)} in that line, without sorting.</p><p>Plan: add the numbers one by one to a small store called a heap, and whenever it holds more than k = ${k}, throw out its smallest. What stays is ${k === 1 ? 'the largest number' : `the ${k} largest numbers`}, and the smallest of them is the answer.</p>`,
    });
    r.step({
      lines: [3], views: views(0, { final: true }),
      html: `<p>Reading the picture: the tool is a <b>min-heap</b>, a tree in which no parent is bigger than its children, so its top (the root) is always its smallest value. ${L('It is drawn twice, as the array that stores it and as the same values in tree shape (the two children of the value at array index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.', 'In Python the heap is a plain list, <code>heap</code>, and the <code>heapq</code> module keeps it in heap order. It is drawn twice, as that list and as the same values in tree shape (the two children of the value at list index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.')} Pointer <code>x</code> will mark the number of <code>nums</code> being added. The chips show <code>k</code>, <code>x</code> (the number being added), <code>${HS}</code> and <code>removed</code> (the number just thrown out).</p>`,
    });

    /* Pacing: each kind of move is shown in full twice, later repeats are routine. `quiet` is true while the
       step just recorded was routine. html may be a function: it gets true when this step is shown right after
       a skipped stretch, so it can say with real values what happened in between. */
    const seen = {};
    let quiet = false, siftSaid = false, routeSaid = false;
    const siftUp = () => { if (siftSaid) return 'sift up'; siftSaid = true; return 'sift up (swap upward with its parent)'; };
    /* Python's heapq takes the RIGHT child when two children are equal, Java's PriorityQueue the left one. With equal
       numbers the two lists can then differ and need a different number of swaps. Both languages must record the same
       steps, so in Python the Java run gives the skeleton (how many steps per number, their lines, which are routine)
       and the real heapq moves are fitted to it: extra swaps share one step, missing ones become a short "it stays" step. */
    const skel = L.py ? build(vals, Object.assign(a => a, { py: false })).steps.map(s => ({ lines: s.lines, routine: s.routine })) : null;
    let buf = [], cursor = 2;              /* cursor: place in the skeleton, after the two opening steps */
    const snap = v => JSON.parse(JSON.stringify(v));
    const hold = (g, o) => buf.push({ g, o: { ...o, views: snap(o.views) }, hq: typeof o.html === 'function' ? o.html(true) : o.html, hn: typeof o.html === 'function' ? o.html(false) : o.html });
    const fit = (have, n, spare, carry) => {
      const out = have.slice(0, n);
      if (have.length > n) {
        const extra = have.slice(n), into = n ? out[n - 1] : carry, end = extra[extra.length - 1];
        const more = extra.map(e => e.hn).join('');
        into.hq += more; into.hn += more;
        into.o = { ...into.o, views: end.o.views, answer: end.o.answer, recap: into.o.recap && end.o.recap };
      }
      for (let j = 0; out.length < n; j++) out.push(spare[Math.min(j, spare.length - 1)]);
      return out;
    };
    const flush = () => {
      let end = cursor + 1;
      while (end < skel.length - 1 && skel[end].lines.join() !== '4,5') end++;
      const want = skel.slice(cursor, end), nUp = want.filter(s => s.lines.join() === '5').length;
      const pick = g => buf.filter(b => b.g === g);
      const first = buf[0];
      const ups = fit(pick('up'), nUp, pick('up-spare'), first), tail = fit(pick('tail'), want.length - 1 - nUp, pick('tail-spare'), first);
      [first, ...ups, ...tail].forEach((d, j) => {
        const s = want[j], q = skel[cursor + j - 1].routine && !s.routine;
        r.step({ ...d.o, lines: s.lines, routine: s.routine, html: q ? d.hq : d.hn });
      });
      cursor = end; buf = [];
    };
    const emit = (kind, o, keep) => {
      if (L.py) { hold(kind.startsWith('offer') ? 'offer' : kind === 'up' ? 'up' : 'tail', o); return; }
      const n = seen[kind] = (seen[kind] || 0) + 1;
      const routine = !keep && n > 2;
      r.step({ ...o, html: typeof o.html === 'function' ? o.html(quiet && !routine) : o.html, routine });
      quiet = routine;
    };

    const addOne = (x, i) => {
      /* ---- offer: append at the end, then sift up ---- */
      const full = heap.length === k, rootBefore = heap[0];
      heap.push(x);
      let c = heap.length - 1;
      const parentOf = j => (j - 1) >> 1;
      let note;
      if (c === 0) note = 'The heap was empty, so it becomes the root.';
      else if (heap[parentOf(c)] <= x) note = `Its parent is ${heap[parentOf(c)]}, which is not larger than ${x}, so the heap rule (parent ≤ child) already holds. No swap needed.`;
      else note = `Its parent is ${heap[parentOf(c)]}, which is larger than ${x}. That breaks the heap rule (parent ≤ child), so ${x} must ${siftUp()}.`;
      const doomed = full && x < rootBefore
        ? `<p>Notice ${x} is smaller than the root ${rootBefore}. It cannot be among the ${k} largest, so it will rise to the root and be removed straight away.</p>` : '';
      emit(doomed ? 'offer-doomed' : c === 0 ? 'offer-empty' : heap[parentOf(c)] <= x ? 'offer-stay' : 'offer-sift', {
        lines: [4, 5], views: views(i, { x, marks: { ...rootTone(), [c]: 'cur' }, hot: ['x', HS] }), answer: undefined,
        html: `<p><code>${off(x)}</code>: ${L('PriorityQueue', 'it')} first puts ${x} in the next free slot, index ${c}, ${L('which is', 'the end of the list, which is')} the next free leaf of the tree.</p><p>${note}</p>${doomed}`,
      }, true);   /* the offer that starts a number's turn is always shown */
      while (c > 0 && heap[parentOf(c)] > heap[c]) {
        const p = parentOf(c);
        [heap[p], heap[c]] = [heap[c], heap[p]];
        emit('up', {
          recap: `sift-up swapped ${x} with its parent ${heap[c]}, so ${x} is at index ${p}`,
          lines: [5], views: views(i, { x, marks: { ...rootTone(), [p]: 'cur', [c]: 'read' } }),
          html: q => `<p>${q ? `<code>${off(x)}</code> put ${x} in the next free slot, index ${c}. ` : ''}Sift-up, inside <code>${L('offer', 'heappush')}</code>: ${x} is smaller than its parent ${heap[c]}, so they swap. ${x} moves up to index ${p} and ${heap[c]} drops to index ${c}.</p><p>${p === 0 ? `${x} is now the root, so it has nowhere higher to go.` : heap[parentOf(p)] > x ? `Its new parent ${heap[parentOf(p)]} is still larger, so keep going.` : `Its new parent ${heap[parentOf(p)]} is not larger, so ${x} stops here.`}</p>`,
        });
        c = p;
      }
      if (L.py) {
        const at = { recap: `${x} stayed at index ${c}`, lines: [5], views: views(i, { x, marks: { ...rootTone(), [c]: 'cur' } }) };
        hold('up-spare', { ...at, html: `<p>Still inside <code>heappush</code>: ${x} now sits at index ${c}. ${c === 0 ? 'That is the root, so there is no parent above it.' : `Its parent ${heap[parentOf(c)]} is not larger, so the heap rule (parent ≤ child) holds.`}</p>` });
        hold('up-spare', { ...at, html: `<p><code>heappush</code> is done. The list is a valid heap again, with ${x} at index ${c}.</p>` });
      }

      /* ---- size check, poll, sift down ---- */
      if (heap.length <= k) {
        emit('fill', {
          recap: `the heap holds ${heap.length} ${heap.length === 1 ? 'number' : 'numbers'}, not more than k = ${k}, so nothing was removed`,
          lines: [6], views: views(i, { x }), answer: best(),
          html: q => `<p>${q ? `<code>${off(x)}</code> left ${x} at index ${c}. The` : 'The'} heap holds ${heap.length} ${heap.length === 1 ? 'number' : 'numbers'}, which is not more than k = ${k}, so nothing is removed.</p><p>${heap.length === k ? `It now holds the ${k} largest numbers seen so far, and the root <b>${heap[0]}</b> is the ${kth} of them.` : `We need ${k - heap.length} more before the root means anything.`}</p>`,
        }, heap.length === k);
        return;
      }
      const removed = heap[0], last = heap.pop();
      heap[0] = last;
      /* Plan the sift-down swaps first, so the last step of this iteration can sum up. */
      const swaps = [];
      { const h = heap.slice(); let p = 0;
        for (;;) {
          let ch = 2 * p + 1;
          if (ch >= h.length) break;
          if (ch + 1 < h.length && (L.py ? h[ch] >= h[ch + 1] : h[ch] > h[ch + 1])) ch++;   /* equal children: heapq takes the right one */
          if (h[p] <= h[ch]) break;
          [h[p], h[ch]] = [h[ch], h[p]]; swaps.push([p, ch]); p = ch;
        } }
      const kids = [1, 2].filter(j => j < heap.length);
      const summary = () => `<p>The heap is back to ${k} ${k === 1 ? 'number' : 'numbers'}. Its root <b>${heap[0]}</b> is the ${kth} seen so far.</p>`;
      const gone = x < rootBefore
        ? `That is the ${x} we just added: it was the smallest of the ${k + 1}, so it was never one of the ${k} largest.`
        : `${removed} was the smallest of the ${k + 1} numbers, so it cannot be one of the ${k} largest. Dropping it is safe.`;
      const tie = kids.length === 2 && heap[1] === heap[2];
      let settle;
      if (!swaps.length) settle = `${last} is not larger than its ${kids.length === 1 ? 'child' : 'children'} (${kids.map(j => heap[j]).join(' and ')}), so the heap rule holds and it stays.`;
      else if (tie) settle = `Both children are ${heap[1]}, and ${last} is larger than ${heap[1]}. On a tie ${L('the code', '<code>heapq</code>')} picks the ${SIDE} one, so ${last} must sift down and swap with the ${SIDE} child.`;
      else settle = `${last} is larger than its ${kids.length === 1 ? 'only' : 'smaller'} child ${heap[swaps[0][1]]}, so it must sift down.`;
      /* the step that leaves the heap back at k numbers is always shown when the root (the answer so far) changed,
         and also when the step before it was shown, so a started removal is never left hanging */
      const newRoot = () => heap[0] !== rootBefore || !quiet;
      const sofar = `<code>${off(x)}</code> made the heap one too big, so <code>${POP}</code> removed its root ${removed} and moved the last element ${last} to the top. `;
      const route = routeSaid || !kids.length ? '' : (routeSaid = true, L('', ' (Inside, <code>heapq</code> takes a slightly different route to the same final list. The picture shows the simple version.)'));
      emit('poll', {
        recap: `${POP} removed the root ${removed} and moved the last element ${last} to the top`,
        lines: [6], views: views(i, { x, removed, marks: kids.length ? { 0: 'cur' } : rootTone(), hot: ['removed', HS] }),
        answer: kids.length ? undefined : best(),
        html: q => `<p>${q ? `<code>${off(x)}</code> left ${x} at index ${c}. The` : 'The'} heap has ${k + 1} numbers, one more than k = ${k}, so <code>${POP}</code> removes the root <b>${removed}</b>. ${gone}</p><p>The smallest is removed. The last element, ${last}, moves into the empty top spot.${kids.length ? ' It may be too large to sit there, so it is compared with its children next.' + route : ` ${last} is alone in the heap, so it is the root.`}</p>${kids.length ? '' : summary()}`,
      }, !kids.length && newRoot());
      if (kids.length) emit(!swaps.length ? 'cmp-stay' : tie ? 'cmp-tie' : 'cmp-down', {
        recap: swaps.length ? `the new root ${last} is larger than its smaller child ${heap[swaps[0][1]]}, so it must sift down` : `the new root ${last} is not larger than its children, so it stays`,
        lines: [6], views: views(i, { x, removed, marks: { ...Object.fromEntries(kids.map(j => [j, 'read'])), 0: swaps.length ? 'cur' : 'match' } }),
        answer: swaps.length ? undefined : best(),
        html: q => `<p>${q ? sofar + 'Compare' : `Still inside <code>${L('poll', 'heappop')}</code>: compare`} the new root ${last} with its ${kids.length === 1 ? 'child' : 'children'}. ${settle}</p>${swaps.length ? '' : summary()}`,
      }, !swaps.length && newRoot());
      swaps.forEach(([p, ch], n) => {
        const other = ch % 2 === 1 ? ch + 1 : ch - 1;
        const hasOther = other < heap.length && other > 0;
        const down = heap[p], up = heap[ch];
        [heap[p], heap[ch]] = [heap[ch], heap[p]];
        const isLast = n === swaps.length - 1;
        const tied = hasOther && heap[other] === up;
        const pick = !hasOther ? `${down} swaps with its only child ${up}. ${up} is smaller, so it belongs on top.`
          : tied ? `Both children are ${up}, and ${L('the code', '<code>heapq</code>')} picks the ${SIDE} one on a tie, so ${down} swaps with its ${SIDE} child ${up}. The new parent ${up} is still ≤ both children.`
          : `${down} swaps with its smaller child ${up} (the other child is ${heap[other]}). Picking the smaller child keeps the new parent ≤ both children.`;
        emit(tied ? 'down-tie' : 'down', {
          recap: `sift-down swapped ${down} with its smaller child ${up}, so ${down} is at index ${ch}`,
          lines: [6], views: views(i, { x, removed, marks: { [p]: 'read', [ch]: 'cur', ...rootTone() } }),
          answer: isLast ? best() : undefined,
          html: q => `<p>${q ? (n === 0 ? sofar : `<code>${off(x)}</code> made the heap one too big, so <code>${POP}</code> removed its root ${removed}. The last element ${down} moved to the top and is sinking. `) : ''}Sift-down, inside <code>${L('poll', 'heappop')}</code>: ${pick}</p><p>${isLast ? `${down} now sits at index ${ch} and has no smaller child below it, so it stops.` : `${down} is still larger than a child, so keep going.`}</p>${isLast ? summary() : ''}`,
        }, isLast && newRoot());
      });
      if (L.py) {
        const at = swaps.length ? swaps[swaps.length - 1][1] : 0, below = [2 * at + 1, 2 * at + 2].filter(j => j < heap.length);
        const o = { recap: `the heap is back to ${k} with root ${heap[0]}`, lines: [6], answer: best() };
        hold('tail-spare', { ...o, views: views(i, { x, removed, marks: { [at]: 'cur', ...rootTone() } }),
          html: `<p>Still inside <code>heappop</code>: ${last} now sits at index ${at}${below.length ? ` and is not larger than its ${below.length === 1 ? 'child' : 'children'} (${below.map(j => heap[j]).join(' and ')})` : ', a leaf with no children below it'}. Nothing more to swap.</p>` });
        hold('tail-spare', { ...o, views: views(i, { x, removed }),
          html: `<p><code>heappop</code> is done and nothing else moves. The root is still <b>${heap[0]}</b>, the ${kth} seen so far.</p>` });
      }
    };
    nums.forEach((x, i) => { addOne(x, i); if (L.py) flush(); });

    r.step({
      lines: [8], done: true, views: views(nums.length, { final: true }),
      answer: { label: `${kth} element`, text: heap[0] },
      html: `<p>Every number has been offered. The heap holds the ${k} largest: <b>${heap.slice().sort((a, b) => b - a).join(', ')}</b>.</p><p><span class="eq">The root is the smallest of them, so ${L(`<code>peek()</code> returns ${heap[0]}`, `<code>heap[0]</code>, the first item of the list, is ${heap[0]}`)}, the ${kth} element.</span></p>`,
    });
    return r.finish();
  }

  const idea = arr => `Find the kth largest number in an unsorted ${arr}. Sorting everything costs O(n log n) and does more work than needed. Keep a min-heap of the k largest numbers seen so far: when it grows past k, remove its smallest. The root is then always the kth largest.`;

  AlgoLab.register({
    id: 'kth-largest',
    category: 'Heap / Priority Queue',
    title: 'Kth Largest Element',
    subtitle: 'A min-heap that keeps only the k largest',
    goal: 'Find the number that would be in position k if the list were sorted from biggest to smallest.',
    complexity: 'O(n log k) time · O(k) space',
    idea: both(idea('array'), idea('list')),
    insight: both(`<span class="k">invariant: the heap holds the k largest numbers seen so far</span>
heap.size() &gt; k   <span class="k">→ poll() drops the smallest: never the answer</span>
heap.peek()       <span class="k">→ smallest of the k largest = kth largest</span>`,
    `<span class="k">invariant: the heap holds the k largest numbers seen so far</span>
len(heap) &gt; k   <span class="k">→ heapq.heappop(heap) drops the smallest: never the answer</span>
heap[0]         <span class="k">→ smallest of the k largest = kth largest</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int findKthLargest(int[] nums, int k) {',
        '    // min-heap: the smallest number sits at the root',
        '    PriorityQueue<Integer> heap = new PriorityQueue<>();',
        '    for (int x : nums) {',
        '        heap.offer(x);  // append, then sift up',
        '        if (heap.size() > k) heap.poll();  // drop root',
        '    }',
        '    return heap.peek();',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 9)', type: 'ints', max: 9, min: 1, value: [3, 2, 1, 5, 6, 4] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 5, value: 2 },
    ],
    presets: [
      { label: 'k = 2', values: { nums: [3, 2, 1, 5, 6, 4], k: 2 } },
      { label: 'duplicates', values: { nums: [3, 2, 3, 1, 2, 4, 5, 5, 6], k: 4 } },
      { label: 'k = 1 (max)', values: { nums: [7, 2, 9, 4, 1], k: 1 } },
      { label: 'k = n (min)', values: { nums: [5, 3, 8, 1], k: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: number being added, element sifting up or down' },
      { tone: 'read', label: 'comparing: element it is compared or swapped with' },
      { tone: 'match', label: 'accepted: root = kth largest so far' },
      { tone: 'done', label: 'finished: already offered' },
    ],
    answerHint: 'The root becomes meaningful once the heap holds k numbers.',
    openAt: 12,
    build,
  });
})();
