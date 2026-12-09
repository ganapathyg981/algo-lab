/* Median of Two Sorted Arrays: binary search where to cut the shorter list; the cut in the other list follows. */
(function () {
  const { recorder, both } = AlgoLab;
  const CUT = '│';

  function build({ nums1, nums2 }, L) {
    const AL = L('aLeft', 'a_left'), AR = L('aRight', 'a_right'), BL = L('bLeft', 'b_left'), BR = L('bRight', 'b_right');
    const s1 = nums1.slice().sort((x, y) => x - y), s2 = nums2.slice().sort((x, y) => x - y);
    if (!s1.length && !s2.length) throw new Error('Enter at least one number in one of the lists.');
    const swapped = s1.length > s2.length;
    const a = swapped ? s2 : s1, b = swapped ? s1 : s2;
    const m = a.length, n = b.length, total = m + n, half = Math.floor((total + 1) / 2);
    const merged = a.concat(b).sort((x, y) => x - y);

    const r = recorder(['Search for the cut']);
    let lo = null, hi = null;
    const INF = '+∞', NINF = '-∞';
    const row = (xs, cut) => cut == null ? [NINF, ...xs, INF] : [NINF, ...xs.slice(0, cut), CUT, ...xs.slice(cut), INF];

    /* s: { i, j, marksA, marksB, marksM, borders: { aLeft, aRight, bLeft, bRight }, hot } ; marks use the names L (left of cut) and R (right of cut) */
    const views = (s = {}) => {
      const pos = (cut, side) => side === 'L' ? cut : cut + 2;      /* cell index in row(): [-∞, left..., │, right..., +∞] */
      const mk = (cut, mm) => { const o = {}; Object.entries(mm || {}).forEach(([side, tone]) => { o[pos(cut, side)] = tone; }); return o; };
      const bd = s.borders || {};
      return [
        { type: 'array', label: `a (the shorter list)${s.i != null ? `: ${s.i} number${s.i === 1 ? '' : 's'} left of the cut ${CUT}` : ''}`, items: row(a, s.i), marks: s.i != null ? mk(s.i, s.marksA) : {}, showIndex: false },
        { type: 'array', label: `b${s.j != null ? `: ${s.j} number${s.j === 1 ? '' : 's'} left of the cut ${CUT}` : ''}`, items: row(b, s.j), marks: s.j != null ? mk(s.j, s.marksB) : {}, showIndex: false },
        { type: 'array', label: 'all numbers in order (for reference only: the code never builds this row)', items: merged, marks: s.marksM || {} },
        { type: 'vars', items: { half, lo: lo ?? '–', hi: hi ?? '–', i: s.i ?? '–', j: s.j ?? '–', [AL]: bd.aLeft ?? '–', [AR]: bd.aRight ?? '–', [BL]: bd.bLeft ?? '–', [BR]: bd.bRight ?? '–' }, hot: s.hot || [] },
      ];
    };
    const list = xs => `[${xs.join(', ')}]`;
    const fmt = x => Number.isInteger(x) ? x.toFixed(1) : String(x);
    const show = x => x === -Infinity ? NINF : x === Infinity ? INF : x;

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> find the <b>median</b> of ${list(s1)} and ${list(s2)} taken together. The median is the middle number when all ${total} numbers are put in order, or the average of the two middle numbers when the count is even.</p>`
        + `<p><b>The plan:</b> merging the two lists and reading the middle takes a step for every number. The trick: the median splits all the numbers into a left half and a right half. If the left half takes <code>i</code> numbers from the front of <code>a</code>, it must take the rest, <code>j</code>, from the front of <code>b</code>. So only <code>i</code> has to be found, and a binary search on the shorter list finds it: a cut is right when every number left of the two cuts is no larger than every number right of them.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> rows <code>a</code> and <code>b</code> are the two sorted lists, with <code>a</code> the shorter one. The cells <code>-∞</code> and <code>+∞</code> at the ends are not real numbers: they stand for "nothing here" and count as smaller, or larger, than everything. A bar <code>${CUT}</code> will appear in each row as its <b>cut</b>: numbers before the bar go to the left half. The third row shows all numbers in order so you can see where the median really is. The chips show the search range <code>lo</code> to <code>hi</code>, the cut positions <code>i</code> and <code>j</code>, and the four numbers that touch the cuts.</p>`,
    });

    lo = 0; hi = m;
    r.step({
      lines: [2, 3, 4], views: views({ hot: ['half', 'lo', 'hi'] }),
      html: (swapped
        ? `<p>The first list given, ${list(s1)}, is longer than the second, so ${L('line 2 makes the method', 'the <code>if</code> at the top makes the function')} <b>call itself</b> with the two lists swapped and returns whatever that call returns (a ${L('method', 'function')} calling itself is called recursion). From here on <code>a</code> is the shorter list ${list(a)}, as the picture already shows.</p>`
        : `<p><code>a</code> is not longer than <code>b</code>, so ${L('line 2', 'the <code>if</code> at the top')} does nothing. (If it were longer, the ${L('method', 'function')} would call itself with the two lists swapped, so that <code>a</code> is always the shorter one.)</p>`)
        + `<div class="calc">total = ${m} + ${n} = ${total}, half = (${total} + 1) ${L('/', '//')} 2 = <b>${half}</b>${(total + 1) % 2 ? ' (integer division drops the fraction)' : ''}</div>`
        + `<p>The left half will hold ${half} number${half === 1 ? '' : 's'}. <code>i</code>, how many of them come from <code>a</code>, can be anything from <code>lo = 0</code> (none) to <code>hi = ${m}</code> (all of <code>a</code>). Searching the shorter list keeps the search short and makes sure <code>j = half - i</code> never goes below 0 or past the end of <code>b</code>.</p>`,
    });

    let round = 0, tooFar = 0, tooShort = 0;
    for (;;) {
      round++;
      const i = lo + Math.floor((hi - lo) / 2), j = half - i;
      r.step({
        lines: [5, 6, 7], views: views({ i, j, hot: ['i', 'j'] }),
        html: `<p>Try the middle of the range ${lo} to ${hi} as the number of values taken from <code>a</code>.</p>`
          + `<div class="calc">${L(`i = ${lo} + (${hi} - ${lo}) / 2`, `i = (${lo} + ${hi}) // 2`)} = <b>${i}</b>${(hi - lo) % 2 ? ' (rounded down)' : ''}, j = half - i = ${half} - ${i} = <b>${j}</b></div>`
          + `<p>The bars show the cuts: ${i} number${i === 1 ? '' : 's'} of <code>a</code> and ${j} of <code>b</code> are on the left, ${half} in all.`
          + (round === 1 ? ` <code>${L('while (true)', 'while True')}</code> simply repeats until a <code>return</code> inside it ends the ${L('method', 'function')}.` : '') + `</p>`,
      });
      const aLeft = i > 0 ? a[i - 1] : -Infinity, aRight = i < m ? a[i] : Infinity;
      const bLeft = j > 0 ? b[j - 1] : -Infinity, bRight = j < n ? b[j] : Infinity;
      const borders = { aLeft: show(aLeft), aRight: show(aRight), bLeft: show(bLeft), bRight: show(bRight) };
      const edge = [aLeft, bLeft].includes(-Infinity) || [aRight, bRight].includes(Infinity);
      r.step({
        lines: [8, 9, 10, 11], views: views({ i, j, borders, marksA: { L: 'read', R: 'read' }, marksB: { L: 'read', R: 'read' }, hot: [AL, AR, BL, BR] }),
        html: `<p>Read the four numbers that touch the cuts.</p>`
          + `<div class="calc">${AL} = <b>${show(aLeft)}</b>, ${AR} = <b>${show(aRight)}</b>, ${BL} = <b>${show(bLeft)}</b>, ${BR} = <b>${show(bRight)}</b></div>`
          + (round === 1
            ? `<p>Each list is sorted, so <code>${AL}</code> is the largest number on <code>a</code>'s left side and <code>${AR}</code> the smallest on its right, and the same for <code>b</code>. Only these four can break the rule.</p>`
              + L(`<p>The form <code>test ? x : y</code> means "if the test is true use x, otherwise y". When a cut is at the very start or end of a list there is no number on that side, so the code uses <code>Integer.MIN_VALUE</code> or <code>Integer.MAX_VALUE</code>, the smallest and largest <code>int</code>, drawn here as -∞ and +∞.</p>`,
                `<p>The form <code>x if test else y</code> means "use x if the test is true, otherwise y". When a cut is at the very start or end of a list there is no number on that side, so the code uses <code>float("-inf")</code> or <code>float("inf")</code>, minus and plus infinity. They are smaller and larger than every number, and are drawn here as -∞ and +∞.</p>`)
            : (edge ? `<p>A cut at the edge of a list has no number on that side, so -∞ or +∞ stands in.</p>` : '')),
      });
      const c1 = aLeft <= bRight, c2 = bLeft <= aRight;
      if (c1 && c2) {
        const leftMax = Math.max(aLeft, bLeft), rightMin = Math.min(aRight, bRight);
        const odd = total % 2 === 1;
        const med = odd ? leftMax : (leftMax + rightMin) / 2;
        const marksA = {}, marksB = {}, marksM = { [half - 1]: 'match' };
        if (aLeft >= bLeft) marksA.L = 'match'; else marksB.L = 'match';
        if (!odd) { marksM[half] = 'match'; if (aRight <= bRight) marksA.R = 'match'; else marksB.R = 'match'; }
        r.step({
          lines: odd ? [12, 13] : [12, 13, 14], views: views({ i, j, borders, marksA, marksB, marksM }), done: true, answer: { label: 'Median', text: fmt(med) },
          html: `<div class="calc">${AL} ≤ ${BR}: ${show(aLeft)} ≤ ${show(bRight)} <b>yes</b> · ${BL} ≤ ${AR}: ${show(bLeft)} ≤ ${show(aRight)} <b>yes</b></div>`
            + `<p>Both checks pass, so every number left of the cuts is no larger than every number right of them: the left side is exactly the smaller half.</p>`
            + (odd
              ? `<div class="calc">total = ${total} is odd → median = ${L(`max(aLeft, bLeft) = max(${show(aLeft)}, ${show(bLeft)}) = <b>${leftMax}</b>`, `float(max(a_left, b_left)) = float(max(${show(aLeft)}, ${show(bLeft)})) = <b>${fmt(leftMax)}</b>`)}</div><p><span class="eq">The median is ${fmt(med)}.</span> With an odd count the left half has one number more than the right, and its largest number is the middle one.`
              : `<div class="calc">total = ${total} is even → median = (max(${show(aLeft)}, ${show(bLeft)}) + min(${show(aRight)}, ${show(bRight)})) / ${L('2.0', '2')} = (${leftMax} + ${rightMin}) / ${L('2.0', '2')} = <b>${fmt(med)}</b></div><p><span class="eq">The median is ${fmt(med)}.</span> With an even count the two middle numbers are the largest of the left half and the smallest of the right half, and the median is their average. ${L('Dividing by <code>2.0</code> instead of <code>2</code> keeps the fraction.', 'A single <code>/</code> keeps the fraction in Python; <code>//</code> would drop it.')}`)
            + ` The reference row agrees: the middle of all ${total} numbers is marked green.</p>`,
        });
        break;
      }
      if (!c1) {
        tooFar++;
        const oldHi = hi;
        hi = i - 1;
        r.step({
          lines: [12, 16], views: views({ i, j, borders, marksA: { L: 'bad' }, marksB: { R: 'bad' }, hot: ['hi'] }),
          html: `<div class="calc">${AL} ≤ ${BR}: ${show(aLeft)} ≤ ${show(bRight)} <b>no</b></div>`
            + `<p><span class="no">${show(aLeft)} is on the left side but is larger than ${show(bRight)} on the right side.</span> `
            + (tooFar === 1 ? `The left side must hold the smaller numbers, so too many were taken from <code>a</code>. Taking fewer from <code>a</code> moves its cut left, and <code>b</code>'s cut moves right to keep ${half} on the left. ` : `Too many numbers were taken from <code>a</code>. `)
            + `Every <code>i</code> from ${i} to ${oldHi} is ruled out: <code>hi = i - 1 = ${hi}</code>.</p>`,
        });
      } else {
        tooShort++;
        const oldLo = lo;
        lo = i + 1;
        r.step({
          lines: [12, 16, 17], views: views({ i, j, borders, marksA: { R: 'bad' }, marksB: { L: 'bad' }, hot: ['lo'] }),
          html: `<div class="calc">${AL} ≤ ${BR}: ${show(aLeft)} ≤ ${show(bRight)} <b>yes</b> · ${BL} ≤ ${AR}: ${show(bLeft)} ≤ ${show(aRight)} <b>no</b></div>`
            + `<p><span class="no">${show(bLeft)} is on the left side but is larger than ${show(aRight)} on the right side.</span> `
            + (tooShort === 1 ? `${show(aRight)} belongs in the smaller half, so too few numbers were taken from <code>a</code>. Taking more from <code>a</code> moves its cut right, and <code>b</code>'s cut moves left to keep ${half} on the left. ` : `Too few numbers were taken from <code>a</code>. `)
            + `Every <code>i</code> from ${oldLo} to ${i} is ruled out: <code>lo = i + 1 = ${lo}</code>.</p>`,
        });
      }
    }
    return r.finish();
  }

  const insight = (al, ar, bl, br) => `i numbers from a, j = half - i numbers from b <span class="k">form the left half</span>
correct cut:  ${al} &lt;= ${br}  and  ${bl} &lt;= ${ar}
${al} &gt; ${br}  <span class="k">→ took too many from a: hi = i - 1</span>
${bl} &gt; ${ar}  <span class="k">→ took too few from a:  lo = i + 1</span>`;

  AlgoLab.register({
    id: 'median-of-two-sorted-arrays',
    category: 'Binary Search',
    title: 'Median of Two Sorted Arrays',
    subtitle: 'Cut the shorter list; the other cut follows',
    goal: 'Find the middle value of two sorted lists taken together, without merging them.',
    complexity: 'O(log(min(m, n))) time · O(1) space',
    idea: 'Find the median of two sorted lists as if they were one. Merging them takes m + n steps. The median splits all numbers into a smaller half and a larger half; once you choose how many numbers the smaller half takes from the shorter list, the count from the other list is fixed. Binary search that one choice until nothing on the left is larger than anything on the right.',
    insight: both(insight('aLeft', 'aRight', 'bLeft', 'bRight'), insight('a_left', 'a_right', 'b_left', 'b_right')),
    code: {
      lang: 'Java',
      lines: [
        'static double findMedianSortedArrays(int[] a, int[] b) {',
        '    if (a.length > b.length) return findMedianSortedArrays(b, a);',
        '    int total = a.length + b.length, half = (total + 1) / 2;',
        '    int lo = 0, hi = a.length;',
        '    while (true) {',
        '        int i = lo + (hi - lo) / 2;      // numbers taken from a',
        '        int j = half - i;                // numbers taken from b',
        '        int aLeft  = i > 0 ? a[i - 1] : Integer.MIN_VALUE;',
        '        int aRight = i < a.length ? a[i] : Integer.MAX_VALUE;',
        '        int bLeft  = j > 0 ? b[j - 1] : Integer.MIN_VALUE;',
        '        int bRight = j < b.length ? b[j] : Integer.MAX_VALUE;',
        '        if (aLeft <= bRight && bLeft <= aRight) {',
        '            if (total % 2 == 1) return Math.max(aLeft, bLeft);',
        '            return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2.0;',
        '        }',
        '        if (aLeft > bRight) hi = i - 1;',
        '        else lo = i + 1;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'nums1', label: 'first list (sorted for you, 0 to 7 numbers)', type: 'ints', max: 7, min: 0, value: [1, 3, 8, 9, 15] },
      { id: 'nums2', label: 'second list (sorted for you, 0 to 7 numbers)', type: 'ints', max: 7, min: 0, value: [7, 11, 18, 19, 21, 25] },
    ],
    presets: [
      { label: 'odd count', values: { nums1: [1, 3, 8, 9, 15], nums2: [7, 11, 18, 19, 21, 25] } },
      { label: 'even count', values: { nums1: [1, 2], nums2: [3, 4] } },
      { label: 'longer list first (swap)', values: { nums1: [4, 6, 8, 10, 12], nums2: [5, 7] } },
      { label: 'one list empty', values: { nums1: [], nums2: [2, 3] } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the four numbers that touch the cuts' },
      { tone: 'match', label: 'accepted: the number or two numbers that give the median' },
      { tone: 'bad', label: 'rejected: a left number that is larger than a right number' },
      { label: `${CUT} = the cut: numbers before it are in the left half` },
    ],
    openAt: 3,
    build,
  });
})();
