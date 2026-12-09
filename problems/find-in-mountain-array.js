/* Find in Mountain Array: binary search for the peak, then one binary search on each slope. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice(), n = a.length;
    let p = 0;
    while (p + 1 < n && a[p] < a[p + 1]) p++;
    let q = p;
    while (q + 1 < n && a[q] > a[q + 1]) q++;
    if (n < 3 || p === 0 || p === n - 1 || q !== n - 1) throw new Error('nums: enter a mountain: at least 3 numbers that strictly rise to one peak and then strictly fall, for example 1, 4, 6, 3, 2.');

    const r = recorder(['Find the peak', 'Search the rising side', 'Search the falling side']);
    let lo = 0, hi = n - 1, peak = null, calls = 0;
    let marks = {};
    let saidRounding = false, upSeen = 0, downSeen = 0;

    const views = (mid, extra) => [
      { type: 'array', kind: 'bars', label: 'arr (the mountain; the code can only read it with arr.get(i))', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi, mid, peak }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–', peak: peak ?? '–', 'get() calls': calls }, hot: mid == null ? [] : ['mid'] },
    ];
    const B = x => L(String(x), x ? 'True' : 'False');   /* a boolean as this language writes it */
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    r.step({
      phase: 0, lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> find the smallest position that holds <b>${target}</b> in this <b>mountain array</b> (numbers that only rise up to one peak, then only fall), or report -1. The array is hidden behind <code>arr.get(i)</code>, which returns the number at position i, and only a limited number of calls is allowed.</p>`
        + `<p><b>The plan:</b> reading every position costs n calls, too many. The mountain is two sorted lists glued together. So: 1) find the peak with a binary search, 2) binary search the rising side, 3) only if that fails, binary search the falling side.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is one number of <code>arr</code>; a taller bar is a larger number, and the position (index) is printed under it. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position still in play, and the shaded band between them is the window being searched. <code>mid</code> marks the middle of the window and <code>peak</code> will mark the top once it is known. The chips also count how many times <code>arr.get</code> was called.</p>`,
    });

    /* ---- 1) the peak ---- */
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      calls += 2;
      r.step({
        lines: [4, 5, 6], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
        html: `<p>The peak is somewhere in ${range(lo, hi)}. Read the middle number and its right neighbour to see which way the ground slopes there.</p>`
          + `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, arr.get(${mid}) = <b>${a[mid]}</b>, arr.get(${mid + 1}) = <b>${a[mid + 1]}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
      });
      if (a[mid] < a[mid + 1]) {
        upSeen++;
        for (let k = lo; k <= mid; k++) marks[k] = 'dim';
        const oldLo = lo;
        lo = mid + 1;
        r.step({
          lines: [6], views: views(mid, { [mid]: 'read', [mid + 1]: 'read' }),
          html: `<p>${a[mid]} is smaller than ${a[mid + 1]}: the ground is still going <b>up</b> at <code>mid</code>. `
            + (upSeen === 1 ? `The peak is the highest point, so it must be to the right of <code>mid</code>. ` : `So the peak is to the right of <code>mid</code>. `)
            + `Drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
        });
      } else {
        downSeen++;
        for (let k = mid + 1; k <= hi; k++) marks[k] = 'dim';
        const oldHi = hi;
        hi = mid;
        r.step({
          lines: [6, 7], views: views(mid, { [mid]: 'read' }),
          html: `<p>${a[mid]} is larger than ${a[mid + 1]}: the ground is going <b>down</b> after <code>mid</code>. `
            + (downSeen === 1 ? `So the peak is at <code>mid</code> or to its left. Keep <code>mid</code>, because it may be the peak itself, and drop everything right of it` : `So the peak is at <code>mid</code> or left of it. Drop everything right of <code>mid</code>`)
            + ` (${range(mid + 1, oldHi)}): <code>hi = mid = ${hi}</code>.</p>`,
        });
      }
    }
    peak = lo;
    marks = { [peak]: 'path' };
    r.step({
      lines: [9], views: views(null),
      html: `<p><code>lo</code> and <code>hi</code> meet at position ${lo}, so the window holds one position and it must be the top: <code>peak = ${peak}</code>, with value ${a[peak]}. The peak is remembered (purple) because both searches that follow use it as a border.</p>`
        + `<p>Left of the peak, ${range(0, peak)}, the numbers only rise. Right of it, ${range(peak + 1, n - 1)}, they only fall. Each side is a sorted list, so binary search works on each.</p>`,
    });

    /* ---- 2) and 3) one binary search per side ---- */
    let explainedFlip = false;
    function search(from, to, rising, phase, callLine) {
      lo = from; hi = to;
      marks = { [peak]: 'path' };
      for (let k = 0; k < n; k++) if ((k < from || k > to) && k !== peak) marks[k] = 'dim';
      r.step({
        phase, lines: [callLine, 15], views: views(null),
        html: rising
          ? `<p><b>Search the rising side first</b>, ${range(from, to)}, peak included. The problem wants the smallest position, and every position on this side is smaller than every position on the falling side. The helper <code>search</code> is an ordinary binary search; <code>rising = ${L('true', 'True')}</code> tells it the numbers go up from left to right.</p>`
          : `<p>The window on the rising side became empty, so ${target} is not there and <code>i</code> is -1. Now <b>search the falling side</b>, ${range(from, to)}. The same helper is used with <code>rising = ${L('false', 'False')}</code>: here the numbers go <b>down</b> from left to right, so every decision is mirrored.</p>`,
      });
      let seen = 0;
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        const v = a[mid];
        const rounds = (hi - lo) % 2 === 1 && !saidRounding && v !== target;
        if (rounds) saidRounding = true;
        calls++;
        seen++;
        if (v === target) {
          r.step({
            lines: [16, 17, 18, 19], views: views(mid, { [mid]: 'match' }), done: true, answer: { label: 'Found at index', text: mid },
            html: `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>, v = arr.get(${mid}) = <b>${v}</b></div>`
              + `<p><span class="eq">${v} is the target, so the answer is index ${mid}.</span> `
              + (rising ? `It is the smallest such index because numbers on the rising side are all different and this side comes first.` : `It is the smallest such index because the rising side was searched first and did not contain ${target}.`)
              + ` The run used ${calls} calls to <code>arr.get</code>.</p>`,
          });
          return mid;
        }
        r.step({
          lines: [16, 17, 18, 19], views: views(mid, { [mid]: 'read' }),
          html: `<p>Look at the middle of the window (${range(lo, hi)}).</p><div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, v = arr.get(${mid}) = <b>${v}</b></div><p>${v} is not ${target}.</p>`
            + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
        });
        const goRight = (v < target) === rising;
        const flipNote = !explainedFlip
          ? `<p>The line <code>(v &lt; target) == rising</code> asks two yes/no questions and checks that the answers agree. "Is v too small?" and "do the numbers rise to the right?" If both are yes, larger numbers are on the right, so go right. If both are no (v too large, numbers falling), smaller numbers are on the right, so again go right. If the answers differ, go left.</p>`
          : '';
        explainedFlip = true;
        const why = rising
          ? (v < target ? `${v} is smaller than ${target}, and on the rising side larger numbers are to the <b>right</b>` : `${v} is larger than ${target}, and on the rising side smaller numbers are to the <b>left</b>`)
          : (v < target ? `${v} is smaller than ${target}, and on the falling side larger numbers are to the <b>left</b>` : `${v} is larger than ${target}, and on the falling side smaller numbers are to the <b>right</b>`);
        if (goRight) {
          for (let k = lo; k <= mid; k++) if (marks[k] !== 'path') marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [20], views: views(mid, { [mid]: 'read' }),
            html: `<p>${why}. Drop <code>mid</code> and everything left of it (${range(oldLo, mid)}): <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
              + `<div class="calc">(v &lt; target) == rising → (${v} &lt; ${target}) == ${B(rising)} → ${B(v < target)} == ${B(rising)} → <b>${B(true)}</b></div>` + flipNote,
          });
        } else {
          for (let k = mid; k <= hi; k++) if (marks[k] !== 'path') marks[k] = 'dim';
          const oldHi = hi;
          hi = mid - 1;
          r.step({
            lines: [20, 21], views: views(mid, { [mid]: 'read' }),
            html: `<p>${why}. Drop <code>mid</code> and everything right of it (${range(mid, oldHi)}): <code>hi = ${mid} - 1 = ${hi}</code>.</p>`
              + `<div class="calc">(v &lt; target) == rising → (${v} &lt; ${target}) == ${B(rising)} → ${B(v < target)} == ${B(rising)} → <b>${B(false)}</b></div>` + flipNote,
          });
        }
      }
      return -1;
    }

    let res = search(0, peak, true, 1, 10);
    if (res === -1) {
      res = search(peak + 1, n - 1, false, 2, 12);
      if (res === -1) {
        marks = { [peak]: 'path' };
        for (let k = 0; k < n; k++) if (k !== peak) marks[k] = 'dim';
        r.step({
          lines: [23, 12], views: views(null), done: true, answer: { label: 'Result', text: '-1 (not found)' },
          html: `<p><span class="no">The window is empty</span> (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so ${target} is not on the falling side either and the code returns -1. This is correct because the two sides together cover the whole mountain and each search dropped only parts that could not hold ${target}. The run used ${calls} calls to <code>arr.get</code>.</p>`,
        });
      }
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-in-mountain-array',
    category: 'Binary Search',
    title: 'Find in Mountain Array',
    subtitle: 'Find the peak, then binary search each slope',
    goal: 'Find the first position of a number in a list that rises to one peak and then falls, using very few reads.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A mountain array rises to a single peak and then falls, and it can only be read one position at a time through a call that is limited. Reading every position uses too many calls. The mountain is two sorted lists joined at the peak: find the peak with one binary search, then run a binary search on the rising side and, only if needed, on the falling side.',
    insight: `<span class="k">1) peak:</span> arr[mid] &lt; arr[mid+1]  <span class="k">→ still climbing: go right</span>
<span class="k">2) rising side 0..peak:</span> ordinary binary search
<span class="k">3) falling side peak+1..n-1:</span> the same search, mirrored`,
    code: {
      lang: 'Java',
      lines: [
        'static int findInMountainArray(int target, MountainArray arr) {',
        '    int n = arr.length();',
        '    int lo = 0, hi = n - 1;',
        '    while (lo < hi) {                    // 1) find the peak',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (arr.get(mid) < arr.get(mid + 1)) lo = mid + 1;',
        '        else hi = mid;',
        '    }',
        '    int peak = lo;',
        '    int i = search(arr, target, 0, peak, true);       // 2) rising side',
        '    if (i != -1) return i;',
        '    return search(arr, target, peak + 1, n - 1, false);  // 3) falling',
        '}',
        '',
        'static int search(MountainArray arr, int target, int lo, int hi, boolean rising) {',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        int v = arr.get(mid);',
        '        if (v == target) return mid;',
        '        if ((v < target) == rising) lo = mid + 1;',
        '        else hi = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'arr (rises to one peak, then falls; 3 to 12 numbers)', type: 'ints', max: 12, min: 3, lo: 0, hi: 99, value: [1, 3, 5, 7, 9, 8, 6, 4, 2, 0] },
      { id: 'target', label: 'target', type: 'int', lo: 0, hi: 99, value: 2 },
    ],
    presets: [
      { label: 'on the falling side', values: { nums: [1, 3, 5, 7, 9, 8, 6, 4, 2, 0], target: 2 } },
      { label: 'on both sides (take the first)', values: { nums: [1, 2, 3, 4, 5, 3, 1], target: 3 } },
      { label: 'not found', values: { nums: [0, 1, 2, 4, 2, 1], target: 3 } },
      { label: 'smallest mountain', values: { nums: [1, 5, 2], target: 2 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the numbers just read with arr.get' },
      { tone: 'match', label: 'accepted: the target, found' },
      { tone: 'path', label: 'remembered: the peak, the border between the two sides' },
      { tone: 'dim', label: 'ruled out: positions that are not in the current search' },
      { label: 'shaded band = current window' },
    ],
    openAt: 2,
    build,
  });
})();
