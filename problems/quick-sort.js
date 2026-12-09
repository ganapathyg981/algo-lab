/* Quick Sort with Lomuto partition (pivot = last element of the range). */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Sort']);
    const fixed = {};            /* index -> 'match' once the element is in its final position */
    const pending = [];          /* right halves waiting on the call stack, innermost last */
    let comparisons = 0, lopsided = 0, partitions = 0;
    let saidRecursion = false;   /* explain the method calling itself once, at the first recursive call */
    let saidWaiting = false;     /* explain the "still to sort" chip once, the first time a right part is postponed */
    /* Pacing: a comparison or an empty-part return is routine once that kind of move has been shown in full twice.
       Entering a range, placing a pivot and settling a single element are always shown. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const rng = (lo, hi) => (lo > hi ? '[]' : `[${lo}..${hi}]`);

    /* cur = { lo, hi, i, j } for the range being worked on; any field may be missing. */
    const views = (cur, extra) => {
      const c = cur || {}, live = c.lo != null && c.lo <= c.hi;
      const waiting = pending.filter(p => p[0] <= p[1]);   /* empty right parts are not worth listing */
      return [
        { type: 'vars',
          items: [['range', c.lo == null ? '–' : live ? rng(c.lo, c.hi) : 'empty'], ['pivot', c.pivot ?? '–'], ['i', c.i ?? '–'], ['j', c.j ?? '–'], ['comparisons', comparisons]],
          hot: c.hot || [] },
        { type: 'vars', items: [['still to sort (next one first)', waiting.length ? waiting.slice().reverse().map(p => rng(p[0], p[1])).join('  ') : 'none']] },
        { type: 'array', kind: 'bars', label: 'a', items: a, marks: { ...fixed, ...extra },
          pointers: { i: c.i, j: c.j, ...(c.at || {}) }, window: live ? [c.lo, c.hi] : undefined },
      ];
    };

    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Goal:</b> put these ${n} numbers in order from smallest to largest: ${a.join(', ')}.</p>`
        + `<p><b>The plan:</b> pick one value as the pivot and move every smaller value to its left, which puts the pivot in its final position. Then do the same to the part on each side of it.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar in <code>a</code> is one number, a taller bar is a larger number, and the shaded band is the <code>range</code>, the part of the list being worked on now. The <code>pivot</code> is the value the rest of the range is compared with, always the last number of the range here. Pointer <code>j</code> marks the bar being compared with the pivot, and pointer <code>i</code> marks the slot where the next smaller value will go. <code>comparisons</code> counts the compares so far, and "still to sort" lists the ranges set aside to sort later.</p>`,
    });

    function sort(lo, hi, via) {
      const call = via ? [via, 2] : [2];
      /* via 4 = the left part of the parent's pivot, via 5 = its postponed right part */
      const lead = via === 5 ? (lo <= hi ? `Left part done, now the postponed right part <code>[${lo}..${hi}]</code>. ` : 'Left part done, now the right part. ')
        : via === 4 ? `First the left part${lo <= hi ? ` <code>[${lo}..${hi}]</code>` : ''}. ` : '';
      let again = '';
      if (via === 4 && !saidRecursion) {
        saidRecursion = true;
        const w = pending[pending.length - 1];
        again = `<p><code>${L('quickSort', 'quick_sort')}</code> now runs again on just the left part${lo <= hi ? ` <code>[${lo}..${hi}]</code>` : ''}. When that finishes it comes back here and does the right part${w && w[0] <= w[1] ? ` <code>[${w[0]}..${w[1]}]</code>` : ''}.</p>`;
      }
      if (lo > hi) {
        const p = via === 4 ? lo : hi;               /* the parent's pivot sits right next to the empty part */
        const side = via === 4 ? 'left' : 'right';
        r.step({
          routine: repeat('empty-' + side), recap: `the part ${side} of pivot ${a[p]} is empty, nothing to sort`,
          lines: call, views: views({ lo, hi, pivot: a[p], hot: ['range'], at: { pivot: p } }),
          html: `${again}<p>${lead}The part ${side} of the pivot <b>${a[p]}</b> (index ${p}) would run from index ${lo} to index ${hi}, so it has no elements: ${side === 'left' ? 'no value in the range was' : 'every other value in the range was'} smaller than ${a[p]}. There is nothing to sort. Return.</p>`,
        });
        return;
      }
      if (lo === hi) {
        fixed[lo] = 'match';
        r.step({
          lines: call, views: views({ lo, hi, hot: ['range'] }),
          html: `${again}<p>${lead || `The range <code>[${lo}..${hi}]</code>. `}It holds one element, <b>${a[lo]}</b>. One element is always sorted, so it is in its final position. Return.</p>`,
        });
        return;
      }
      const pivot = a[hi];
      let i = lo;
      r.step({
        lines: [3, 9, 10], views: views({ lo, hi, pivot, i, hot: ['range', 'pivot'] }, { [hi]: 'path' }),
        html: `${again}<p>${lead || `Sort the range <code>[${lo}..${hi}]</code>. `}The pivot is its last element, <b>${pivot}</b>.</p><p><code>i = ${lo}</code> marks the slot where the next value smaller than the pivot will go. Everything left of <code>i</code> in this range is smaller than ${pivot}.</p>`,
      });
      /* The first comparison and the first real swap of every partition are always shown. */
      let seenCompare = false, seenSwap = false;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        const v = a[j];
        const first = !seenCompare;
        seenCompare = true;
        if (v < pivot) {
          if (i === j) {
            const again2 = repeat('smaller-in-place');
            r.step({
              routine: again2 && !first, recap: `a value smaller than pivot ${pivot} was already in its slot, i moved one slot right`,
              lines: [11, 12, 13, 14], views: views({ lo, hi, pivot, i: i + 1, j, hot: ['j', 'i'] }, { [hi]: 'path', [j]: 'read' }),
              html: `<p>Compare <code>a[${j}]</code> with the pivot.</p><div class="calc">${v} &lt; ${pivot}</div><p>It belongs on the left side. Before this step <code>i</code> and <code>j</code> were both on slot ${j}, so the swap changes nothing and ${v} is already in the right slot. The picture shows the moment after: <code>i</code> has moved on to ${i + 1}, the next free slot, and <code>j</code> is still on ${j}.</p>`,
            });
          } else {
            const routine = repeat('smaller-swap') && seenSwap;
            seenSwap = true;
            r.step({
              routine, recap: `${v} is smaller than pivot ${pivot}`, lines: [11, 12], views: views({ lo, hi, pivot, i, j, hot: ['j'] }, { [hi]: 'path', [j]: 'read' }),
              html: `<p>Compare <code>a[${j}]</code> with the pivot.</p><div class="calc">${v} &lt; ${pivot}</div><p>It belongs on the left side, but it sits to the right of a value that is not smaller than the pivot.</p>`,
            });
            const other = a[i];
            a[i] = v; a[j] = other;
            r.step({
              routine, recap: `swapped ${v} and ${other}, i moved on to ${i + 1}`, lines: [13, 14], views: views({ lo, hi, pivot, i: i + 1, j, hot: ['i'] }, { [hi]: 'path', [i]: 'cur', [j]: 'cur' }),
              html: `<p>Swap <code>a[${i}]</code> and <code>a[${j}]</code>: <b>${v}</b> goes to slot ${i} and <b>${other}</b> moves right.</p><p>This is safe because ${other} is not smaller than ${pivot}, so it may sit anywhere on the right side. Then <code>i</code> moves on to ${i + 1}, the next free slot.</p>`,
            });
          }
          i++;
        } else {
          const again2 = repeat(v === pivot ? 'equal' : 'larger');
          r.step({
            routine: again2 && !first, recap: `a value not smaller than pivot ${pivot} was left in place`,
            lines: [11, 12], views: views({ lo, hi, pivot, i, j, hot: ['j'] }, { [hi]: 'path', [j]: 'read' }),
            html: `<p>Compare <code>a[${j}]</code> with the pivot.</p><div class="calc">${v} ${v === pivot ? '=' : '&gt;'} ${pivot}</div><p>${v === pivot ? 'Equal is not smaller, so it' : 'It'} stays on the right side. <code>i</code> does not move, only <code>j</code> goes on.</p>`,
          });
        }
      }
      const p = i, moved = a[p];
      a[hi] = moved; a[p] = pivot;
      fixed[p] = 'match';
      partitions++;
      const left = p - lo, right = hi - p;
      const skew = left === 0 || right === 0;
      if (skew && hi - lo >= 2) lopsided++;
      pending.push([p + 1, hi]);                     /* the right part waits while the left part is sorted */
      let waitNote = '';
      if (!saidWaiting && p + 1 <= hi) {
        saidWaiting = true;
        waitNote = lo > p - 1
          ? `<p>Nothing is left of ${pivot}, so only the part <code>[${p + 1}..${hi}]</code> on its right is still to sort. It waits in "still to sort" for a moment while the empty left part is checked first.</p>`
          : `<p>Two parts are left: <code>${rng(lo, p - 1)}</code> on the left of ${pivot} and <code>[${p + 1}..${hi}]</code> on its right. The left part is sorted first, so the right part waits in "still to sort" until the left part is done.</p>`;
      }
      r.step({
        lines: [17, 18], views: views({ lo, hi, pivot, i: p, hot: ['pivot', 'i'] }, p === hi ? {} : { [hi]: 'cur' }),
        html: `<p>The scan is over. In this range, everything left of index ${p} is smaller than ${pivot} and everything from ${p} on is not.</p>`
          + (p === hi ? `<p>The pivot is already at index ${p}, so the swap changes nothing.` : `<p>Swap the pivot with <code>a[${p}]</code> = ${moved}.`)
          + ` <span class="eq">${pivot} is now in its final position</span>: ${left} smaller value${left === 1 ? '' : 's'} on its left, ${right} on its right.</p>`
          + (skew && hi - lo >= 2 ? `<p><span class="rd">Lopsided split.</span> One side is empty, so the next range is only one element shorter.</p>` : '') + waitNote,
      });
      sort(lo, p - 1, 4);
      pending.pop();
      sort(p + 1, hi, 5);
    }
    sort(0, n - 1, 0);

    const worst = n * (n - 1) / 2;
    let verdict = '';
    if (n > 2 && comparisons === worst) {
      verdict = `<p><span class="rd">This is the worst case.</span> Every pivot was the largest or smallest value of its range, so each partition removed only one element. That costs ${n - 1} + ${n - 2} + … + 1 = <b>${worst}</b> comparisons, which grows like n². It happens with a last-element pivot when the input is already sorted or reversed.</p>`;
    } else if (n > 2) {
      verdict = `<p>Comparing every value with every other value would take ${n} × ${n - 1} / 2 = <b>${worst}</b> comparisons. Pivots that split a range near the middle keep the count well below that.</p>`;
    }
    r.step({
      lines: [6], views: views(null), done: true, answer: { label: 'Sorted', text: a.join(', ') },
      html: `<p><span class="eq">Every element is in its final position.</span> The sort used <b>${comparisons}</b> comparison${comparisons === 1 ? '' : 's'}.</p>${verdict}`,
    });
    return r.finish();
  }

  const idea = what => `Sort ${what} in place. Pick a pivot and rearrange the range so smaller values are on its left and the rest on its right. The pivot is then exactly where it belongs, and the two sides can be sorted independently.`;

  AlgoLab.register({
    id: 'quick-sort',
    category: 'Arrays & Hashing',
    title: 'Quick Sort',
    subtitle: 'Partition around a pivot, then sort each side',
    goal: 'Put a list of numbers in order from smallest to largest.',
    complexity: 'O(n log n) average · O(n²) worst · O(log n) stack on average',
    idea: both(idea('an array'), idea('a list')),
    insight: `<span class="k">Lomuto partition of [lo, hi], pivot = a[hi]</span>
a[lo .. i-1]  &lt; pivot    <span class="k">smaller side</span>
a[i .. j-1]  &gt;= pivot   <span class="k">not smaller</span>
a[j .. hi-1]             <span class="k">not looked at yet</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static void quickSort(int[] a, int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int p = partition(a, lo, hi);',
        '    quickSort(a, lo, p - 1);',
        '    quickSort(a, p + 1, hi);',
        '}',
        '',
        'static int partition(int[] a, int lo, int hi) {',
        '    int pivot = a[hi];',
        '    int i = lo;',
        '    for (int j = lo; j < hi; j++) {',
        '        if (a[j] < pivot) {',
        '            swap(a, i, j);',
        '            i++;',
        '        }',
        '    }',
        '    swap(a, i, hi);',
        '    return i;',
        '}',
        '',
        'static void swap(int[] a, int x, int y) {',
        '    int t = a[x]; a[x] = a[y]; a[y] = t;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 9)', type: 'ints', max: 9, min: 1, lo: 1, hi: 99, value: [34, 71, 12, 58, 5, 90, 23, 66, 41] },
    ],
    presets: [
      { label: 'random', values: { nums: [34, 71, 12, 58, 5, 90, 23, 66, 41] } },
      { label: 'already sorted (worst case)', values: { nums: [8, 15, 23, 34, 42, 57, 61, 78, 90] } },
      { label: 'reversed', values: { nums: [90, 78, 61, 57, 42, 34, 23, 15, 8] } },
      { label: 'duplicates', values: { nums: [5, 3, 8, 3, 5, 1, 8, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the two values being swapped' },
      { tone: 'read', label: 'comparing: a[j], checked against the pivot' },
      { tone: 'match', label: 'accepted: in its final position' },
      { tone: 'path', label: 'kept aside: the pivot, waiting at the end of the range' },
      { label: 'shaded band = range being partitioned' },
    ],
    answerHint: 'Green bars are in their final position.',
    openAt: 8,
    build,
  });
})();
