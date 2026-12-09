/* Kth largest element with a min-heap of size k. The heap is drawn both as a tree and as its backing array.
   Every sift is drawn the way the library really does it: the moving number is held aside, the numbers in its way
   are copied into the gap one slot at a time, and the held number is written once at the end. No swaps.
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
    const heap = [];                       /* the array or list exactly as the code holds it; null is Java's empty slot */
    let size = 0;                          /* how many numbers the heap counts (Java's size field, Python's len) */
    const kth = k === 1 ? 'largest' : `${ord(k)} largest`;

    /* One helper draws every step. The tree comes last so its growth never pushes other views around. */
    const views = (i, o = {}) => {
      const hm = o.marks || rootTone();
      const im = {};
      for (let j = 0; j < nums.length; j++) if (j < i) im[j] = 'done';
      if (i < nums.length && !o.final) im[i] = 'cur';
      return [
        { type: 'array', label: 'nums', items: nums, marks: im, pointers: { x: o.final ? null : i } },
        { type: 'vars', items: { k, x: o.x ?? '–', [HS]: size, removed: o.removed ?? '–', held: o.held ?? '–' }, hot: o.hot || [] },
        { type: 'array', label: L('heap as an array (children of index p are 2p+1 and 2p+2)', 'heap: the list itself (children of index p are 2p+1 and 2p+2)'), items: heap, marks: hm, emptyText: '(empty)' },
        { type: 'tree', label: 'the same heap as a tree (smallest on top)', root: 0, marks: hm, emptyText: '(empty heap)',
          nodes: heap.map((v, j) => ({ id: j, label: v == null ? '' : String(v), left: 2 * j + 1 < heap.length ? 2 * j + 1 : undefined, right: 2 * j + 2 < heap.length ? 2 * j + 2 : undefined })) },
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
      html: `<p>Reading the picture: the tool is a <b>min-heap</b>, a tree in which no parent is bigger than its children, so its top (the root) is always its smallest value. ${L('It is drawn twice, as the array that stores it and as the same values in tree shape (the two children of the value at array index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.', 'In Python the heap is a plain list, <code>heap</code>, and the <code>heapq</code> module keeps it in heap order. It is drawn twice, as that list and as the same values in tree shape (the two children of the value at list index p sit at indexes 2p+1 and 2p+2, so index 0 has its children at indexes 1 and 2), and both are empty now.')} Pointer <code>x</code> will mark the number of <code>nums</code> being added. The chips show <code>k</code>, <code>x</code> (the number being added), <code>${HS}</code>, <code>removed</code> (the number just thrown out) and <code>held</code> (a number ${L('PriorityQueue is holding outside the array', '<code>heapq</code> has lifted out of the list')} for a moment, while it makes room for it).</p>`,
    });

    /* Pacing: each kind of move is shown in full twice, later repeats are routine. `quiet` is true while the
       step just recorded was routine. html may be a function: it gets true when this step is shown right after
       a skipped stretch, so it can say with real values what happened in between.
       `show`: true = always shown, false = always routine, left out = shown the first two times of its kind. */
    const seen = {};
    let quiet = false, heldSaid = false, whySaid = false;
    const emit = (kind, o, show) => {
      const n = seen[kind] = (seen[kind] || 0) + 1;
      const routine = show === undefined ? n > 2 : !show;
      r.step({ ...o, html: typeof o.html === 'function' ? o.html(quiet && !routine) : o.html, routine });
      quiet = routine;
    };
    const LIB = L('PriorityQueue', '<code>heapq</code>'), ARR = L('array', 'list');
    /* Said once, on the first move of the first sift: why the moving number is held aside. */
    const explain = v => heldSaid ? '' : (heldSaid = true, `<p>Why hold ${v} aside? A swap would write ${v} again at every level. ${LIB} slides the other numbers into the gap one slot at a time and writes ${v} only once, when the gap is where ${v} belongs.</p>`);

    /* What each library does. Neither swaps: the moving number is held in a variable, the numbers in its way are
       copied into the gap one slot at a time (the slot they leave keeps its old copy until it is overwritten), and
       the held number is written once at the end. The picture shows the array or list exactly as the code leaves it.
       On a push both sift up the same way. On a removal they differ: Java's PriorityQueue compares the held number
       with the gap's smaller child (the left one on a tie) and stops as soon as it is not larger. Python's heapq
       never compares it on the way down: the smaller child (the right one on a tie) moves up until the gap is a
       leaf, the number is written there, and then it moves back up while it is smaller than its parent. With equal
       numbers the two heaps can end up arranged differently.
       Each language's run records its own moves; the moves only one of them makes are steps marked `own`.
       pushOn / javaPlan / pyPlan work out the moves on a copy (as swaps, which give the same positions). */
    const parentOf = j => (j - 1) >> 1;
    const pushOn = (h, x) => { h.push(x); let c = h.length - 1, n = 0; while (c > 0 && h[parentOf(c)] > h[c]) { const p = parentOf(c); [h[p], h[c]] = [h[c], h[p]]; c = p; n++; } return n; };
    const javaPlan = h0 => {                 /* h0: the heap with the last element put at index 0; swaps: [gap index, child that moves up] */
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
    /* The other language's heap, kept only to know how many sift-up moves its push makes: the moves both make are
       shared steps, and a move only one of them needs is that language's own step. */
    let shadow = [];
    const faded = v => `That slot still shows an old copy of ${v}, drawn faded: nothing has overwritten it yet.`;

    const addOne = (x, i) => {
      /* ---- push: the gap starts at the next free slot and moves up; x is written once ---- */
      const full = heap.length === k, rootBefore = heap[0];
      const ups = pushOn(heap.slice(), x), sharedUps = Math.min(ups, pushOn(shadow, x));
      const upShown = (seen.up || 0) < 2;      /* the first sift-up move of this push will be shown in full */
      let c = heap.length;
      /* Python appends x first and picks it up again if it has to move. Java holds x from the start: the free slot stays empty. */
      if (L.py || !ups) { heap.push(x); size++; } else heap.push(null);
      const INSIDE = `inside <code>${L('offer', 'heappush')}</code>`;
      const par0 = c ? heap[parentOf(c)] : null;
      const doomed = full && x < rootBefore
        ? `<p>Notice ${x} is smaller than the root ${rootBefore}. It cannot be among the ${k} largest, so it will rise to the root and be removed straight away.</p>` : '';
      let note;
      if (c === 0) note = L(`<code>${off(x)}</code>: PriorityQueue writes ${x} into the first slot, index 0.</p><p>The heap was empty, so ${x} is the root.`,
        `<code>${off(x)}</code>: it puts ${x} at the end of the list, index 0.</p><p>The heap was empty, so ${x} is the root.`);
      else if (!ups) note = L(`<code>${off(x)}</code>: PriorityQueue looks at the next free slot, index ${c}, which is the next free leaf of the tree.</p><p>The parent of that slot is ${par0}, which is not larger than ${x}, so the heap rule (parent ≤ child) holds with ${x} there. ${x} is written into index ${c}. Nothing has to move.`,
        `<code>${off(x)}</code>: it first puts ${x} at the end of the list, index ${c}, which is the next free leaf of the tree.</p><p>Its parent is ${par0}, which is not larger than ${x}, so the heap rule (parent ≤ child) already holds. Nothing has to move.`);
      else note = L(`<code>${off(x)}</code>: PriorityQueue holds ${x} aside (chip <code>held</code>) and looks at the next free slot, index ${c}, which is the next free leaf of the tree. That empty slot, drawn faded, is the gap where ${x} could go.</p><p>The parent of the gap is ${par0}, which is larger than ${x}. Writing ${x} here would break the heap rule (parent ≤ child), so the gap must move up first. The heap size goes up once ${x} is written.`,
        `<code>${off(x)}</code>: it first puts ${x} at the end of the list, index ${c}, which is the next free leaf of the tree.</p><p>Its parent is ${par0}, which is larger than ${x}. That breaks the heap rule (parent ≤ child), so ${x} must move up.`);
      const waiting = ups > 0 && !L.py;
      emit('offer', {
        lines: [4, 5], answer: undefined,
        views: views(i, { x, held: waiting ? x : undefined, marks: waiting ? { [c]: 'dim' } : { ...rootTone(), [c]: 'cur' }, hot: waiting ? ['x', 'held'] : ['x', HS] }),
        html: `<p>${note}</p>${doomed}`,
      }, true);   /* the push that starts a number's turn is always shown */
      for (let n = 0; n < ups; n++) {
        const p = parentOf(c), from = c, par = heap[p], own = n >= sharedUps;
        heap[from] = par;                    /* the parent is copied down; index p keeps its old copy and is the gap now */
        const more = p === 0 ? ' Index 0 is the root, so the gap cannot go higher.'
          : heap[parentOf(p)] > x ? ` Its parent ${heap[parentOf(p)]} is larger than ${x} as well, so the gap keeps going up.`
          : ` Its parent ${heap[parentOf(p)]} is not larger than ${x}, so the gap stops here.`;
        const lead = q => n ? `${q ? `<code>${off(x)}</code> is adding ${x}: it is held aside while a gap moves up the tree, and the gap is at index ${from}. ` : ''}Sift-up, ${INSIDE}: the gap's parent ${par} is larger than the held ${x} too, so ${par} is copied down into the gap at index ${from}.`
          : L(`${q ? `<code>${off(x)}</code> is holding ${x} aside, and the gap is the free slot at index ${from}. ` : ''}Sift-up, ${INSIDE}: the gap's parent ${par} is larger than the held ${x}, so ${par} is copied down into the gap at index ${from}.`,
            `${q ? `<code>${off(x)}</code> put ${x} at the end of the list, index ${from}. ` : ''}Sift-up, ${INSIDE}: <code>heapq</code> picks ${x} up again and holds it aside (chip <code>held</code>). Its parent ${par} is larger, so ${par} is copied down into index ${from}, where ${x} was.`);
        const why = n ? '' : explain(x);
        emit(own ? 'up-own' : n ? 'up-more' : 'up', {
          own,
          recap: `sift-up copied the parent ${par} down into index ${from}, with ${x} held aside; the gap is at index ${p}`,
          lines: [5], views: views(i, { x, held: x, marks: { [from]: 'cur', [p]: 'dim' }, hot: n || !L.py ? [] : ['held'] }),
          html: q => `<p>${lead(q)}</p><p>The gap is now at index ${p}. ${faded(par)}${more}</p>${why}`,
        });
        c = p;
      }
      if (ups) {
        heap[c] = x;                         /* the one write of x */
        if (!L.py) size++;
        const own = !sharedUps;
        emit(own ? 'up-write-own' : 'up-write', {
          own,
          recap: `sift-up wrote the held ${x} into index ${c}`,
          lines: [5], views: views(i, { x, marks: { ...(c ? { [parentOf(c)]: 'read' } : {}), ...rootTone(), [c]: 'cur' }, hot: L.py ? [] : [HS] }),
          html: q => `<p>${q ? `<code>${off(x)}</code> held ${x} aside while a gap moved up the tree to index ${c}. ` : ''}Still ${INSIDE}: the gap is at index ${c}${c ? `, and its parent ${heap[parentOf(c)]} is not larger than ${x}` : ', the root'}, so the held ${x} is written there.</p><p>The ${ARR} has no gap and no old copy any more, and the heap rule (parent ≤ child) holds again.</p>`,
        }, own ? undefined : upShown);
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

      /* ---- one too many: remove the root ---- */
      { const l = shadow.pop(); shadow[0] = l; shadow = (L.py ? javaPlan : pyPlan)(shadow).end; }
      const removed = heap[0], last = heap.pop();
      size--;
      const kids = [1, 2].filter(j => j < heap.length);
      const plan = (L.py ? pyPlan : javaPlan)([last, ...heap.slice(1)]);
      /* Python writes the last element at index 0 and picks it up again. Java holds it: index 0 keeps the old root until
         something is written there. With nothing else in the heap, both write it at index 0 at once. */
      if (L.py || !kids.length) heap[0] = last;
      const summary = () => `<p>The heap is back to ${k} ${k === 1 ? 'number' : 'numbers'}. Its root <b>${heap[0]}</b> is the ${kth} seen so far.</p>`;
      const gone = x < rootBefore
        ? `That is the ${x} we just added: it was the smallest of the ${k + 1}, so it was never one of the ${k} largest.`
        : `${removed} was the smallest of the ${k + 1} numbers, so it cannot be one of the ${k} largest. Dropping it is safe.`;
      /* The step that leaves the heap back at k numbers ends the removal in both languages. It is shown whenever the
         removal's first step is shown, and whenever the root (the answer so far) changed. Both facts are the same in
         Java and Python, so the two runs agree on it. */
      const endShown = (seen.poll || 0) < 2 || plan.end[0] !== rootBefore;
      /* A move in the middle of a removal whose last step will be skipped is shown only if its kind is new,
         so a removal is never left half told. */
      const mid = kind => endShown ? undefined : !seen[kind];
      const was = `<code>${off(x)}</code> made the heap one too big, so <code>${POP}</code> removed its root ${removed}`;
      const sofar = L(`${was} and took the last element ${last} out of the array. `, `${was} and moved the last element ${last} to the top. `);
      const next = L(`</p><p>The array gets one slot shorter, so the last element, ${last}, is taken out and held aside (chip <code>held</code>). Index 0 still shows an old copy of ${removed}, drawn faded: it is a gap now, and something must be written there. Next, the held ${last} is compared with the gap's ${kids.length === 1 ? 'child' : 'children'}.`,
        `</p><p>The smallest is removed. The last element, ${last}, moves into the empty top spot. It may be too large to sit there. <code>heapq</code> does not compare it with its children now: it takes ${last} down to the bottom of the tree first and then lets it climb back to where it fits. The next steps show both parts.`);
      emit('poll', {
        recap: L(`${POP} removed the root ${removed} and held the last element ${last} aside`, `${POP} removed the root ${removed} and moved the last element ${last} to the top`),
        lines: [6], answer: kids.length ? undefined : best(),
        views: views(i, { x, removed, held: kids.length && !L.py ? last : undefined, marks: !kids.length ? rootTone() : L.py ? { 0: 'cur' } : { 0: 'dim' }, hot: kids.length && !L.py ? ['removed', HS, 'held'] : ['removed', HS] }),
        html: q => `<p>${q ? `<code>${off(x)}</code> left ${x} at index ${c}. The` : 'The'} heap has ${k + 1} numbers, one more than k = ${k}, so <code>${POP}</code> removes the root <b>${removed}</b>. ${gone}${kids.length ? next : `</p><p>The smallest is removed. The last element, ${last}, moves into the empty top spot. ${last} is alone in the heap, so it is the root.`}</p>${kids.length ? '' : summary()}`,
      }, kids.length ? undefined : endShown);
      if (!kids.length) return;

      if (!L.py) {
        /* ---- Java: while the held number is larger than the gap's smaller child, that child moves up; then one write ---- */
        const { swaps } = plan;
        swaps.forEach(([p, ch], n) => {
          const sib = ch % 2 === 1 ? ch + 1 : ch - 1, hasSib = sib < heap.length;
          const up = heap[ch], tied = hasSib && heap[sib] === up;
          heap[p] = up;                      /* the child is copied up; index ch keeps its old copy and is the gap now */
          const choice = !hasSib ? `has only one child, ${up}` : tied ? `has two children, both ${up}, and on a tie the code takes the left one` : `has ${up} as its smaller child (the other child is ${heap[sib]})`;
          const kind = tied ? 'down-tie' : n ? 'down-more' : 'down';
          const why = explain(last);
          emit(kind, {
            own: true,
            recap: `sift-down copied the ${!hasSib ? 'only' : tied ? 'left' : 'smaller'} child ${up} up into index ${p}, with ${last} held aside; the gap is at index ${ch}`,
            lines: [6], views: views(i, { x, removed, held: last, marks: { [p]: 'cur', [ch]: 'dim', ...(hasSib ? { [sib]: 'read' } : {}) } }),
            answer: undefined,
            html: q => `<p>${q ? `${was}. The last element ${last} is held aside while a gap moves down the tree, and the gap is at index ${p}. ` : ''}Sift-down, inside <code>poll</code>: the gap at index ${p} ${choice}. The held ${last} is larger than ${up}, so ${up} is copied up into the gap.${hasSib ? ' Moving the smaller child up keeps the new parent ≤ both children.' : ''}</p><p>The gap is now at index ${ch}. ${faded(up)}</p>${why}`,
          }, mid(kind));
        });
        const g = swaps.length ? swaps[swaps.length - 1][1] : 0;
        const below = [2 * g + 1, 2 * g + 2].filter(j => j < heap.length);
        const small = below.length ? Math.min(...below.map(j => heap[j])) : null;
        heap[g] = last;                      /* the one write of the held number */
        emit('down-write', {
          recap: `${POP} wrote the held ${last} into index ${g}`,
          lines: [6], views: views(i, { x, removed, marks: { ...Object.fromEntries(below.map(j => [j, 'read'])), [g]: 'cur', ...rootTone() } }),
          answer: best(),
          html: q => `<p>${q ? `${was}. The last element ${last} was held aside${swaps.length ? ` while a gap moved down the tree to index ${g}` : ', and the gap is the root, index 0'}. ` : ''}Still inside <code>poll</code>: ${!below.length ? `the gap at index ${g} has no children` : `the held ${last} is not larger than ${below.length === 1 ? `the gap's only child, ${small}` : `the smaller child of the gap (the children are ${below.map(j => heap[j]).join(' and ')})`}`}, so ${last} is written into the gap at index ${g}.</p><p>The array has no gap and no old copy any more.</p>${summary()}`,
        }, endShown);
        return;
      }

      /* ---- Python: the gap goes down to a leaf, the number is written there, then it moves back up ---- */
      const { gaps, climbs } = plan;
      gaps.forEach(([pos, ch], n) => {
        const sib = ch % 2 === 1 ? ch + 1 : ch - 1, hasSib = sib < heap.length;
        const up = heap[ch], tied = hasSib && heap[sib] === up;
        heap[pos] = up;                      /* heap[ch] keeps its old copy: that slot is the gap now */
        const below = [2 * ch + 1, 2 * ch + 2].filter(j => j < heap.length).length;
        const choice = !hasSib ? `index ${pos} has only one child, ${up}`
          : tied ? `both children are ${up}, and on a tie <code>heapq</code> takes the right one`
          : `the smaller child is ${up} (the other child is ${heap[sib]})`;
        const where = `<p>The gap is now at index ${ch}. ${faded(up)} ${below ? `Index ${ch} has ${below === 1 ? 'a child' : 'children'}, so the gap keeps going down.` : `Index ${ch} has no children, so the gap has reached the bottom.`}</p>`;
        const why = n ? '' : (whySaid ? '' : (whySaid = true, `<p>Why no comparison on the way down? The last element of a heap is usually large and ends up near the bottom anyway. Going straight down and fixing up afterwards needs fewer comparisons.</p>`)) + explain(last);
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
        const top = heap[p];
        heap[ch] = top;                      /* the parent is copied down; index p keeps its old copy and is the gap now */
        const more = p === 0 ? ' Index 0 is the root, so the gap cannot go higher.'
          : heap[parentOf(p)] > last ? ` Its parent ${heap[parentOf(p)]} is larger than ${last} as well, so the gap keeps going up.`
          : ` Its parent ${heap[parentOf(p)]} is not larger than ${last}, so the gap stops here.`;
        const kind = n ? 'climb-more' : 'climb';
        emit(kind, {
          own: true,
          recap: `on the way back up, the parent ${top} was copied down into index ${ch}, with ${last} held aside; the gap is at index ${p}`,
          lines: [6], views: views(i, { x, removed, held: last, marks: { [ch]: 'cur', [p]: 'dim' }, hot: n ? [] : ['held'] }),
          answer: undefined,
          html: q => `<p>${q ? `${was}. The last element ${last} was taken down to a leaf and is on its way back up${n ? `: it is held aside, and the gap is at index ${ch}` : `. It is at index ${ch}`}. ` : ''}Moving back up, inside <code>heappop</code>: ${n ? `the gap's parent ${top} is larger than the held ${last} too, so ${top} is copied down into the gap at index ${ch}.` : `<code>heapq</code> picks ${last} up again and holds it aside (chip <code>held</code>). Its parent ${top} is larger, so ${top} is copied down into index ${ch}, where ${last} was.`}</p><p>The gap is now at index ${p}. ${faded(top)}${more}</p>`,
        }, mid(kind));
      });
      if (climbs.length) {
        const g = climbs[climbs.length - 1][0];
        heap[g] = last;                      /* the one write of the way back up */
        emit('climb-write', {
          recap: `heappop wrote the held ${last} into index ${g}`,
          lines: [6], views: views(i, { x, removed, marks: { ...(g ? { [parentOf(g)]: 'read' } : {}), [g]: 'cur', ...rootTone() } }),
          answer: best(),
          html: q => `<p>${q ? `${was}. The last element ${last} was taken down to a leaf, then held aside again while a gap moved back up to index ${g}. ` : ''}Still inside <code>heappop</code>: the gap is at index ${g}${g ? `, and its parent ${heap[parentOf(g)]} is not larger than ${last}` : ', the root'}, so the held ${last} is written there.</p><p>The list has no gap and no old copy any more.</p>${summary()}`,
        }, endShown);
      }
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
        '        heap.offer(x);  // add x, sift up',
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
      { tone: 'cur', label: 'working on: number being added, slot just written' },
      { tone: 'read', label: 'comparing: number the held one is compared with' },
      { tone: 'match', label: 'accepted: root = kth largest so far' },
      { tone: 'done', label: 'finished: already offered' },
      { tone: 'dim', label: 'ruled out: the gap. It is empty or shows an old copy, and will be overwritten' },
    ], [
      { tone: 'cur', label: 'working on: number being added, slot just written' },
      { tone: 'read', label: 'comparing: number the held one is compared with' },
      { tone: 'match', label: 'accepted: root = kth largest so far' },
      { tone: 'done', label: 'finished: already pushed' },
      { tone: 'dim', label: 'ruled out: the gap. It shows an old copy that will be overwritten' },
    ]),
    answerHint: 'The root becomes meaningful once the heap holds k numbers.',
    openAt: 5,
    build,
  });
})();
