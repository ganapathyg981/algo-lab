/* Kth largest element with a min-heap of size k. The heap is drawn both as a tree and as its backing array.
   Java's PriorityQueue and Python's heapq restore the heap differently after a removal. Each language's run shows
   what its own library does; the steps only one of them has are marked `own`. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  function build(vals, L) {
    const { nums, k } = vals;
    const off = x => L(`offer(${x})`, `heapq.heappush(heap, ${x})`);
    const POP = L('poll()', 'heapq.heappop(heap)'), HS = L('heap size', 'len(heap)');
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
        { type: 'vars', items: { k, x: o.x ?? '–', [HS]: heap.length, removed: o.removed ?? '–', ...(L.py ? { held: o.held ?? '–' } : {}) }, hot: o.hot || [] },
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
      html: `<p>Reading the picture: the tool is a <b>min-heap</b>, a tree in which no parent is bigger than its children, so its top (the root) is always its smallest value. ${L('It is drawn twice, as the array that stores it and as the same values in tree shape (the two children of the value at array index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.', 'In Python the heap is a plain list, <code>heap</code>, and the <code>heapq</code> module keeps it in heap order. It is drawn twice, as that list and as the same values in tree shape (the two children of the value at list index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.')} Pointer <code>x</code> will mark the number of <code>nums</code> being added. The chips show <code>k</code>, <code>x</code> (the number being added), <code>${HS}</code>${L(' and', ',')} <code>removed</code> (the number just thrown out)${L('', ' and <code>held</code> (a number <code>heapq</code> has lifted out of the list for a moment, while it makes room for it)')}.</p>`,
    });

    /* Pacing: each kind of move is shown in full twice, later repeats are routine. `quiet` is true while the
       step just recorded was routine. html may be a function: it gets true when this step is shown right after
       a skipped stretch, so it can say with real values what happened in between.
       `show`: true = always shown, false = always routine, left out = shown the first two times of its kind. */
    const seen = {};
    let quiet = false, siftSaid = false, whySaid = false;
    const siftUp = () => { if (siftSaid) return 'sift up'; siftSaid = true; return 'sift up (swap upward with its parent)'; };
    const emit = (kind, o, show) => {
      const n = seen[kind] = (seen[kind] || 0) + 1;
      const routine = show === undefined ? n > 2 : !show;
      r.step({ ...o, html: typeof o.html === 'function' ? o.html(quiet && !routine) : o.html, routine });
      quiet = routine;
    };

    /* What each library does, on a plain array. Both append and sift up the same way on a push. On a removal they differ:
       Java's PriorityQueue compares the moved element with its smaller child (the left one on a tie) and stops as soon
       as it is not larger. Python's heapq never compares it on the way down: the smaller child (the right one on a tie)
       moves up into the gap until the gap is a leaf, the element is written there, and then it moves back up while it
       is smaller than its parent. With equal numbers the two heaps can end up arranged differently.
       Each language's run records its own moves; the moves only one of them makes are steps marked `own`. */
    const parentOf = j => (j - 1) >> 1;
    const pushOn = (h, x) => { h.push(x); let c = h.length - 1, n = 0; while (c > 0 && h[parentOf(c)] > h[c]) { const p = parentOf(c); [h[p], h[c]] = [h[c], h[p]]; c = p; n++; } return n; };
    const javaPlan = h0 => {                 /* h0: the heap with the last element already at index 0 */
      const h = h0.slice(), swaps = []; let p = 0;
      for (;;) {
        let ch = 2 * p + 1;
        if (ch >= h.length) break;
        if (ch + 1 < h.length && h[ch] > h[ch + 1]) ch++;
        if (h[p] <= h[ch]) break;
        [h[p], h[ch]] = [h[ch], h[p]]; swaps.push([p, ch]); p = ch;
      }
      return { swaps, end: h };
    };
    const pyPlan = h0 => {                   /* gaps: [gap index, index of the child that moves up into it]; climbs: [parent, child] */
      const h = h0.slice(), gaps = [], climbs = []; let p = 0;
      for (;;) {
        let ch = 2 * p + 1;
        if (ch >= h.length) break;
        if (ch + 1 < h.length && !(h[ch] < h[ch + 1])) ch++;
        [h[p], h[ch]] = [h[ch], h[p]]; gaps.push([p, ch]); p = ch;
      }
      while (p > 0 && h[p] < h[parentOf(p)]) { const q = parentOf(p); [h[p], h[q]] = [h[q], h[p]]; climbs.push([q, p]); p = q; }
      return { gaps, climbs, end: h };
    };
    /* The other language's heap, kept only to know how many sift-up swaps its push makes: the swaps both make are
       shared steps, and a swap only one of them needs is that language's own step. */
    let shadow = [];

    const addOne = (x, i) => {
      /* ---- push: append at the end, then sift up ---- */
      const full = heap.length === k, rootBefore = heap[0];
      const sharedUps = Math.min(pushOn(heap.slice(), x), pushOn(shadow, x));
      heap.push(x);
      let c = heap.length - 1;
      let note;
      if (c === 0) note = 'The heap was empty, so it becomes the root.';
      else if (heap[parentOf(c)] <= x) note = `Its parent is ${heap[parentOf(c)]}, which is not larger than ${x}, so the heap rule (parent ≤ child) already holds. No swap needed.`;
      else note = `Its parent is ${heap[parentOf(c)]}, which is larger than ${x}. That breaks the heap rule (parent ≤ child), so ${x} must ${siftUp()}.`;
      const doomed = full && x < rootBefore
        ? `<p>Notice ${x} is smaller than the root ${rootBefore}. It cannot be among the ${k} largest, so it will rise to the root and be removed straight away.</p>` : '';
      emit('offer', {
        lines: [4, 5], views: views(i, { x, marks: { ...rootTone(), [c]: 'cur' }, hot: ['x', HS] }), answer: undefined,
        html: `<p><code>${off(x)}</code>: ${L('PriorityQueue', 'it')} first puts ${x} in the next free slot, index ${c}, ${L('which is', 'the end of the list, which is')} the next free leaf of the tree.</p><p>${note}</p>${doomed}`,
      }, true);   /* the push that starts a number's turn is always shown */
      for (let n = 0; c > 0 && heap[parentOf(c)] > heap[c]; n++) {
        const p = parentOf(c), from = c;
        [heap[p], heap[c]] = [heap[c], heap[p]];
        emit(n < sharedUps ? 'up' : 'up-own', {
          own: n >= sharedUps,
          recap: `sift-up swapped ${x} with its parent ${heap[c]}, so ${x} is at index ${p}`,
          lines: [5], views: views(i, { x, marks: { ...rootTone(), [p]: 'cur', [c]: 'read' } }),
          html: q => `<p>${q ? `<code>${off(x)}</code> put ${x} in the next free slot${n ? ` and it has been moving up. It is at index ${from}` : `, index ${from}`}. ` : ''}Sift-up, inside <code>${L('offer', 'heappush')}</code>: ${x} is smaller than its parent ${heap[from]}, so they swap. ${x} moves up to index ${p} and ${heap[from]} drops to index ${from}.</p><p>${p === 0 ? `${x} is now the root, so it has nowhere higher to go.` : heap[parentOf(p)] > x ? `Its new parent ${heap[parentOf(p)]} is still larger, so keep going.` : `Its new parent ${heap[parentOf(p)]} is not larger, so ${x} stops here.`}</p>`,
        });
        c = p;
      }

      /* ---- size check ---- */
      if (heap.length <= k) {
        emit('fill', {
          recap: `the heap holds ${heap.length} ${heap.length === 1 ? 'number' : 'numbers'}, not more than k = ${k}, so nothing was removed`,
          lines: [6], views: views(i, { x }), answer: best(),
          html: q => `<p>${q ? `<code>${off(x)}</code> left ${x} at index ${c}. The` : 'The'} heap holds ${heap.length} ${heap.length === 1 ? 'number' : 'numbers'}, which is not more than k = ${k}, so nothing is removed.</p><p>${heap.length === k ? `It now holds the ${k} largest numbers seen so far, and the root <b>${heap[0]}</b> is the ${kth} of them.` : `We need ${k - heap.length} more before the root means anything.`}</p>`,
        }, heap.length === k ? true : undefined);
        return;
      }

      /* ---- one too many: remove the root. The last element goes to the top (the same in both languages) ---- */
      { const l = shadow.pop(); shadow[0] = l; shadow = (L.py ? javaPlan : pyPlan)(shadow).end; }
      const removed = heap[0], last = heap.pop();
      heap[0] = last;
      const kids = [1, 2].filter(j => j < heap.length);
      const summary = () => `<p>The heap is back to ${k} ${k === 1 ? 'number' : 'numbers'}. Its root <b>${heap[0]}</b> is the ${kth} seen so far.</p>`;
      const gone = x < rootBefore
        ? `That is the ${x} we just added: it was the smallest of the ${k + 1}, so it was never one of the ${k} largest.`
        : `${removed} was the smallest of the ${k + 1} numbers, so it cannot be one of the ${k} largest. Dropping it is safe.`;
      /* The step that leaves the heap back at k numbers ends the removal in both languages. It is shown whenever the
         removal's first step is shown, and whenever the root (the answer so far) changed. Both facts are the same in
         Java and Python, so the two runs agree on it. */
      const plan = (L.py ? pyPlan : javaPlan)(heap);
      const endShown = (seen.poll || 0) < 2 || plan.end[0] !== rootBefore;
      /* A move in the middle of a removal whose last step will be skipped is shown only if its kind is new,
         so a removal is never left half told. */
      const mid = kind => endShown ? undefined : !seen[kind];
      const was = `<code>${off(x)}</code> made the heap one too big, so <code>${POP}</code> removed its root ${removed}`;
      const sofar = `${was} and moved the last element ${last} to the top. `;
      const next = L(' It may be too large to sit there, so it is compared with its children next.',
        ` It may be too large to sit there. <code>heapq</code> does not compare it with its children now: it takes ${last} down to the bottom of the tree first and then lets it climb back to where it fits. The next steps show both parts.`);
      emit('poll', {
        recap: `${POP} removed the root ${removed} and moved the last element ${last} to the top`,
        lines: [6], views: views(i, { x, removed, marks: kids.length ? { 0: 'cur' } : rootTone(), hot: ['removed', HS] }),
        answer: kids.length ? undefined : best(),
        html: q => `<p>${q ? `<code>${off(x)}</code> left ${x} at index ${c}. The` : 'The'} heap has ${k + 1} numbers, one more than k = ${k}, so <code>${POP}</code> removes the root <b>${removed}</b>. ${gone}</p><p>The smallest is removed. The last element, ${last}, moves into the empty top spot.${kids.length ? next : ` ${last} is alone in the heap, so it is the root.`}</p>${kids.length ? '' : summary()}`,
      }, kids.length ? undefined : endShown);
      if (!kids.length) return;

      if (!L.py) {
        /* ---- Java: compare with the smaller child, swap down, stop as soon as it is not larger ---- */
        const { swaps } = plan;
        const tie = kids.length === 2 && heap[1] === heap[2];
        let settle;
        if (!swaps.length) settle = `${last} is not larger than its ${kids.length === 1 ? 'child' : 'children'} (${kids.map(j => heap[j]).join(' and ')}), so the heap rule holds and it stays.`;
        else if (tie) settle = `Both children are ${heap[1]}, and ${last} is larger than ${heap[1]}. On a tie the code picks the left one, so ${last} must sift down and swap with the left child.`;
        else settle = `${last} is larger than its ${kids.length === 1 ? 'only' : 'smaller'} child ${heap[swaps[0][1]]}, so it must sift down.`;
        const cmpKind = !swaps.length ? 'cmp-stay' : tie ? 'cmp-tie' : 'cmp-down';
        emit(cmpKind, {
          own: swaps.length > 0,
          recap: swaps.length ? `the new root ${last} is larger than its smaller child ${heap[swaps[0][1]]}, so it must sift down` : `the new root ${last} is not larger than its children, so it stays`,
          lines: [6], views: views(i, { x, removed, marks: { ...Object.fromEntries(kids.map(j => [j, 'read'])), 0: swaps.length ? 'cur' : 'match' } }),
          answer: swaps.length ? undefined : best(),
          html: q => `<p>${q ? sofar + 'Compare' : 'Still inside <code>poll</code>: compare'} the new root ${last} with its ${kids.length === 1 ? 'child' : 'children'}. ${settle}</p>${swaps.length ? '' : summary()}`,
        }, swaps.length ? mid(cmpKind) : endShown);
        swaps.forEach(([p, ch], n) => {
          const other = ch % 2 === 1 ? ch + 1 : ch - 1;
          const hasOther = other < heap.length;
          const down = heap[p], up = heap[ch];
          [heap[p], heap[ch]] = [heap[ch], heap[p]];
          const isLast = n === swaps.length - 1;
          const tied = hasOther && heap[other] === up;
          const below = [2 * ch + 1, 2 * ch + 2].filter(j => j < heap.length);
          const pick = !hasOther ? `${down} swaps with its only child ${up}. ${up} is smaller, so it belongs on top.`
            : tied ? `Both children are ${up}, and the code picks the left one on a tie, so ${down} swaps with its left child ${up}. The new parent ${up} is still ≤ both children.`
            : `${down} swaps with its smaller child ${up} (the other child is ${heap[other]}). Picking the smaller child keeps the new parent ≤ both children.`;
          emit(tied ? 'down-tie' : 'down', {
            own: !isLast,
            recap: `sift-down swapped ${down} with its smaller child ${up}, so ${down} is at index ${ch}`,
            lines: [6], views: views(i, { x, removed, marks: { [p]: 'read', [ch]: 'cur', ...(isLast ? rootTone() : {}) } }),
            answer: isLast ? best() : undefined,
            html: q => `<p>${q ? (n === 0 ? sofar : `${was}. The last element ${down} moved to the top and is sinking. `) : ''}Sift-down, inside <code>poll</code>: ${pick}</p><p>${isLast ? `${down} now sits at index ${ch} and ${below.length ? `is not larger than its ${below.length === 1 ? 'child' : 'children'} (${below.map(j => heap[j]).join(' and ')})` : 'has no children below it'}, so it stops.` : `${down} is still larger than a child, so keep going.`}</p>${isLast ? summary() : ''}`,
          }, isLast ? endShown : mid(tied ? 'down-tie' : 'down'));
        });
        return;
      }

      /* ---- Python: the gap goes down to a leaf, the element is written there, then it moves back up ----
         The list is drawn exactly as heapq leaves it: while the element is held aside, the slot the gap is at still
         holds an old copy of the child that was copied up (faded). */
      const { gaps, climbs } = plan;
      gaps.forEach(([pos, ch], n) => {
        const sib = ch % 2 === 1 ? ch + 1 : ch - 1, hasSib = sib < heap.length;
        const up = heap[ch], tied = hasSib && heap[sib] === up;
        heap[pos] = up;                      /* heap[ch] keeps its old copy: that slot is the gap now */
        const below = [2 * ch + 1, 2 * ch + 2].filter(j => j < heap.length).length;
        const choice = !hasSib ? `index ${pos} has only one child, ${up}`
          : tied ? `both children are ${up}, and on a tie <code>heapq</code> takes the right one`
          : `the smaller child is ${up} (the other child is ${heap[sib]})`;
        const where = `<p>The gap is now at index ${ch}. That slot still shows an old copy of ${up}, drawn faded: nothing has overwritten it yet. ${below ? `Index ${ch} has ${below === 1 ? 'a child' : 'children'}, so the gap keeps going down.` : `Index ${ch} has no children, so the gap has reached the bottom.`}</p>`;
        const why = n || whySaid ? '' : (whySaid = true, `<p>Why no comparison on the way down? The last element of a heap is usually large and ends up near the bottom anyway. Going straight down and fixing up afterwards needs fewer comparisons.</p>`);
        const gapKind = tied ? 'gap-tie' : n ? 'gap-more' : 'gap';
        emit(gapKind, {
          own: true,
          recap: n ? `the gap moved down: ${up} was copied up into index ${pos}` : `heappop held ${last} aside and copied its ${!hasSib ? 'only' : tied ? 'right' : 'smaller'} child ${up} up into index 0`,
          lines: [6], views: views(i, { x, removed, held: last, marks: { [pos]: 'cur', [ch]: 'dim', ...(hasSib ? { [sib]: 'read' } : {}) }, hot: n ? [] : ['held'] }),
          answer: undefined,
          html: q => n
            ? `<p>${q ? `${was}. The last element ${last} is held aside while the gap it left moves down the tree. ` : ''}Still inside <code>heappop</code>, with ${last} held aside: the gap at index ${pos} is filled the same way. Here ${choice}, so ${up} is copied up into index ${pos}.</p>${where}`
            : `<p>${q ? sofar : ''}Inside <code>heappop</code>: <code>heapq</code> picks ${last} up again and holds it aside (chip <code>held</code>). That leaves index 0 as a gap, an empty spot. The gap is filled from below: ${choice}, so ${up} is copied up into index 0. The held ${last} was not compared with anything.</p>${where}${why}`,
        }, mid(gapKind));
      });
      const leaf = gaps[gaps.length - 1][1], par = heap[parentOf(leaf)], stays = !climbs.length;
      heap[leaf] = last;
      emit(stays ? 'drop-stay' : 'drop-climb', {
        own: !stays,
        recap: `the held ${last} was written into the leaf at index ${leaf}${stays ? ' and stayed there' : ''}`,
        lines: [6], views: views(i, { x, removed, marks: { [parentOf(leaf)]: 'read', [leaf]: 'cur', ...(stays ? rootTone() : {}) } }),
        answer: stays ? best() : undefined,
        html: q => `<p>${q ? `${was}. The last element ${last} was held aside while the gap it left moved down the tree. ` : ''}Still inside <code>heappop</code>: the gap is at index ${leaf}, a leaf, so the held ${last} is written there. The list has no gap and no old copy any more.</p><p>${last} may now sit too low, so it is checked against its parent, the same way <code>heappush</code> checks a new number. ${stays ? `Its parent ${par} is not larger than ${last}, so the heap rule (parent ≤ child) holds and ${last} stays.` : `Its parent ${par} is larger than ${last}. That breaks the heap rule (parent ≤ child), so ${last} must move back up.`}</p>${stays ? summary() : ''}`,
      }, stays ? endShown : mid('drop-climb'));
      climbs.forEach(([p, ch], n) => {
        const top = heap[p], isLast = n === climbs.length - 1;
        [heap[p], heap[ch]] = [heap[ch], heap[p]];
        emit('climb', {
          own: !isLast,
          recap: `${last} moved back up past its parent ${top}, so ${last} is at index ${p}`,
          lines: [6], views: views(i, { x, removed, marks: { [p]: 'cur', [ch]: 'read', ...(isLast ? rootTone() : {}) } }),
          answer: isLast ? best() : undefined,
          html: q => `<p>${q ? `${was}. The last element ${last} was taken down to a leaf and is ${n ? `moving back up. It is at index ${ch}` : `now at index ${ch}`}. ` : ''}Moving back up, inside <code>heappop</code>: ${last} is smaller than its parent ${top}, so they swap. ${last} moves up to index ${p} and ${top} drops to index ${ch}.</p><p>${p === 0 ? `${last} is back at the root, so it has nowhere higher to go.` : isLast ? `Its new parent ${heap[parentOf(p)]} is not larger, so ${last} stops here.` : `Its new parent ${heap[parentOf(p)]} is still larger, so keep going.`}</p>${isLast ? summary() : ''}`,
        }, isLast ? endShown : mid('climb'));
      });
    };
    nums.forEach(addOne);

    r.step({
      lines: [8], done: true, views: views(nums.length, { final: true }),
      answer: { label: `${kth} element`, text: heap[0] },
      html: `<p>Every number has been ${L('offered', 'pushed')}. The heap holds the ${k} largest: <b>${heap.slice().sort((a, b) => b - a).join(', ')}</b>.</p><p><span class="eq">The root is the smallest of them, so ${L(`<code>peek()</code> returns ${heap[0]}`, `<code>heap[0]</code>, the first item of the list, is ${heap[0]}`)}, the ${kth} element.</span></p>`,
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
    legend: both([
      { tone: 'cur', label: 'working on: number being added, element sifting up or down' },
      { tone: 'read', label: 'comparing: element it is compared or swapped with' },
      { tone: 'match', label: 'accepted: root = kth largest so far' },
      { tone: 'done', label: 'finished: already offered' },
    ], [
      { tone: 'cur', label: 'working on: number being added, element moving up or down, slot just written' },
      { tone: 'read', label: 'comparing: element it is compared or swapped with' },
      { tone: 'match', label: 'accepted: root = kth largest so far' },
      { tone: 'done', label: 'finished: already pushed' },
      { tone: 'dim', label: 'ruled out: an old copy left in the gap, waiting to be overwritten' },
    ]),
    answerHint: 'The root becomes meaningful once the heap holds k numbers.',
    openAt: 10,
    build,
  });
})();
