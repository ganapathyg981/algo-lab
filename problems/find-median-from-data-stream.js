/* Find Median From Data Stream: two heaps. `small` (max-heap) holds the lower half, `large` (min-heap) the upper half.
   Both heaps are drawn as sorted rows, so the two front cells are the middle of the stream. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'class MedianFinder {',
    '    // small: the lower half, largest on top (max-heap)',
    '    PriorityQueue<Integer> small =',
    '        new PriorityQueue<>((a, b) -> b - a);',
    '    // large: the upper half, smallest on top (min-heap)',
    '    PriorityQueue<Integer> large = new PriorityQueue<>();',
    '',
    '    void addNum(int num) {',
    '        small.offer(num);',
    '        large.offer(small.poll());',
    '        if (large.size() > small.size())',
    '            small.offer(large.poll());',
    '    }',
    '',
    '    double findMedian() {',
    '        if (small.size() > large.size())',
    '            return small.peek();',
    '        return (small.peek() + large.peek()) / 2.0;',
    '    }',
    '}',
  ];
  const L = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = { small: L('PriorityQueue<Integer> small'), large: L('large = new'), add: L('void addNum'), s1: L('small.offer(num)'), s2: L('large.offer(small.poll())'),
    s3: L('if (large.size() > small.size())'), s4: L('small.offer(large.poll())'), find: L('double findMedian'), oddIf: L('if (small.size() > large.size())'), odd: L('return small.peek()'), even: L('/ 2.0') };

  function build({ nums }) {
    const r = recorder(['Add numbers, ask for the median']);
    const small = [], large = [], medians = [];
    const desc = () => small.sort((x, y) => y - x), asc = () => large.sort((x, y) => x - y);
    const fmt = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));
    const views = (i, o = {}) => {
      const sm = {};
      for (let j = 0; j < nums.length; j++) if (j < i || o.final) sm[j] = 'done';
      if (i != null && i < nums.length && !o.final) sm[i] = 'cur';
      return [
        { type: 'array', label: 'stream: the numbers arrive one at a time', items: nums, marks: sm, pointers: { num: o.final ? null : i } },
        { type: 'array', label: 'small: lower half, max-heap (largest first)', items: small, marks: o.small || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'large: upper half, min-heap (smallest first)', items: large, marks: o.large || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'median after each number', items: medians.map(fmt), marks: o.med || {}, emptyText: '(none yet)' },
        { type: 'vars', items: { num: o.num ?? '–', 'small.size()': small.length, 'large.size()': large.length }, hot: o.hot || [] },
      ];
    };
    const ans = () => (medians.length ? { label: 'Medians', text: medians.map(fmt).join(', ') } : undefined);

    r.step({
      lines: [LN.small, LN.small + 1, LN.large], views: views(null),
      html: `<p><b>Goal:</b> the numbers ${nums.join(', ')} arrive one at a time. After each one, report the <b>median</b> of everything seen so far: the middle number when they are put in order, or the average of the two middle numbers when the count is even.</p>`
        + `<p><b>The plan:</b> sorting everything again after each new number is slow. Only the middle matters, so keep the numbers in two halves, a lower half and an upper half, each able to hand over the one number that sits next to the middle.</p>`,
    });
    r.step({
      lines: [LN.small, LN.small + 1, LN.large], views: views(null),
      html: `<p><b>Reading the picture:</b> <code>stream</code> is the input, with the pointer <code>num</code> on the number arriving. <code>small</code> and <code>large</code> are two heaps. A heap, also called a priority queue, is a collection that always hands back its top item first: <code>small</code> is a max-heap (its largest is on top) and <code>large</code> is a min-heap (its smallest is on top). The <code>(a, b) -&gt; b - a</code> in the code is what flips <code>small</code> to largest-first.</p>`
        + `<p>How a heap arranges itself inside is not the point here, so each is drawn as a sorted row with its top at the front: <b>largest first</b> for <code>small</code>, <b>smallest first</b> for <code>large</code>. The two front cells, one above the other, are the middle of the stream. The last row collects the medians, and the chips show <code>num</code> and both sizes.</p>`,
    });

    const seen = {};
    const repeat = k => (seen[k] = (seen[k] || 0) + 1) > 2;
    nums.forEach((num, i) => {
      small.push(num); desc();
      r.step({
        routine: repeat('in'), recap: `${num} went into small`,
        lines: [LN.add, LN.s1], views: views(i, { num, small: { [small.indexOf(num)]: 'cur' }, hot: ['num', 'small.size()'] }), answer: ans(),
        html: `<p><code>addNum(${num})</code>: every new number first goes into <code>small</code>. ${small.length === 1 ? 'It is alone there for now.' : `The heap puts it in its place: ${small[0] === num ? `${num} is now the largest of the lower half, so it sits on top.` : `the top is still ${small[0]}.`}`}</p>`
          + (i === 0 ? `<p>${num} may not really belong to the lower half. The next line takes care of that.</p>` : ''),
      });
      const moved = small.shift();
      large.push(moved); asc();
      const back = large.length > small.length;
      const kind = back ? 'up-back' : 'up-stay';
      r.step({
        routine: repeat(kind), recap: `small's largest, ${moved}, moved to large${back ? '' : `; sizes ${small.length} and ${large.length}, nothing moves back`}`,
        lines: back ? [LN.s2] : [LN.s2, LN.s3], views: views(i, { num, large: { [large.indexOf(moved)]: 'cur' }, hot: ['small.size()', 'large.size()'] }), answer: ans(),
        html: `<p><code>small.poll()</code> removes the top of <code>small</code>, its largest number <b>${moved}</b>, and <code>large.offer</code> puts it into <code>large</code>. ${moved === num ? `That is the ${num} that just arrived: it was bigger than everything else in the lower half.` : `The new number ${num} stays in the lower half; ${moved} was bigger.`}</p>`
          + `<p>Passing the largest of <code>small</code> across keeps the one rule that matters: every number in <code>small</code> is ≤ every number in <code>large</code>.</p>`
          + (back ? '' : `<div class="calc">large.size() &gt; small.size()? ${large.length} &gt; ${small.length}? no</div><p><code>large</code> is not the bigger half, so nothing moves back.</p>`),
      });
      if (back) {
        const ret = large.shift();
        small.push(ret); desc();
        r.step({
          routine: repeat('back'), recap: `large had more, so its smallest, ${ret}, moved back to small`,
          lines: [LN.s3, LN.s4], views: views(i, { num, small: { [small.indexOf(ret)]: 'cur' }, hot: ['small.size()', 'large.size()'] }), answer: ans(),
          html: `<div class="calc">large.size() &gt; small.size()? ${large.length + 1} &gt; ${small.length - 1}? <b>yes</b></div>`
            + `<p><code>large</code> has become the bigger half. Move its top, the smallest number <b>${ret}</b>, back into <code>small</code>. Now <code>small</code> has ${small.length} and <code>large</code> has ${large.length}: <code>small</code> is always the same size as <code>large</code> or exactly one bigger.</p>`,
        });
      }
      const odd = small.length > large.length;
      const med = odd ? small[0] : (small[0] + large[0]) / 2;
      medians.push(med);
      const count = i + 1;
      r.step({
        lines: odd ? [LN.find, LN.oddIf, LN.odd] : [LN.find, LN.oddIf, LN.even],
        views: views(i, { num, small: { 0: 'match' }, large: odd ? {} : { 0: 'match' }, med: { [medians.length - 1]: 'match' } }), answer: ans(),
        html: `<p><code>findMedian()</code> after ${count} number${count === 1 ? '' : 's'}: <code>small</code> holds ${small.join(', ')} and <code>large</code> holds ${large.length ? large.join(', ') : 'nothing'}.${i === 0 ? ' <code>peek()</code> looks at the top of a heap without removing it.' : ''}</p>`
          + (odd
            ? `<p>${count} is odd and <code>small</code> has the extra number, so the middle one is the top of <code>small</code>.</p><div class="calc">median = small.peek() = <b>${fmt(med)}</b></div>`
            : `<p>${count} is even, so the two middle numbers are the two tops. Take their average.</p><div class="calc">median = (${small[0]} + ${large[0]}) / 2.0 = <b>${fmt(med)}</b></div>`
              + (i === 1 ? `<p>Dividing by <code>2.0</code> instead of <code>2</code> makes Java keep the fraction.</p>` : '')),
      });
    });

    const m = {};
    medians.forEach((_, j) => { m[j] = 'match'; });
    r.step({
      lines: [LN.find], views: views(nums.length, { final: true, med: m }), done: true, answer: ans(),
      html: `<p>The stream has ended. <span class="eq">The medians were ${medians.map(fmt).join(', ')}.</span></p>`
        + `<p>They are correct because <code>small</code> always held the lower half and <code>large</code> the upper half, with sizes equal or <code>small</code> one bigger, so the middle of all numbers was always sitting on the two tops.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-median-from-data-stream',
    category: 'Heap / Priority Queue',
    title: 'Find Median From Data Stream',
    subtitle: 'Two heaps that meet in the middle',
    goal: 'Numbers arrive one at a time; after each one, report the middle value of everything seen so far.',
    complexity: 'addNum O(log n) · findMedian O(1) · O(n) space',
    idea: 'After every new number, report the median (the middle value in sorted order). Sorting again each time is slow. Keep two heaps instead (a heap, or priority queue, hands back its top item first): a max-heap with the lower half and a min-heap with the upper half. The median is always on their tops.',
    insight: `everything in small ≤ everything in large
small.size() == large.size()   <span class="k">→ median = average of the two tops</span>
small.size() == large.size() + 1   <span class="k">→ median = top of small</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'Stream (up to 8 numbers)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [5, 2, 8, 1, 9, 3] },
    ],
    presets: [
      { label: 'mixed', values: { nums: [5, 2, 8, 1, 9, 3] } },
      { label: 'rising', values: { nums: [1, 2, 3, 4, 5] } },
      { label: 'repeats and negatives', values: { nums: [-4, 7, 7, -4] } },
      { label: 'one number', values: { nums: [6] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number arriving, or the number that just moved between heaps' },
      { tone: 'match', label: 'accepted: the top or tops that give the median' },
      { tone: 'done', label: 'finished: numbers already added' },
      { label: 'heap rows = sorted views, front cell is the top' },
    ],
    openAt: 6,
    build,
  });
})();
