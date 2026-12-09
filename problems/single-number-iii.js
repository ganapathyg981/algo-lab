/* Single Number III: XOR everything to get a ^ b, pick one bit where a and b differ, split the list by that bit. */
(function () {
  const { recorder } = AlgoLab;
  const W = 5, COLS = ['4', '3', '2', '1', '0'], WORTH = [16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ nums }, L) {
    const seen = new Map();
    nums.forEach(v => seen.set(v, (seen.get(v) || 0) + 1));
    const singles = [...seen].filter(([, c]) => c === 1), others = [...seen].filter(([, c]) => c !== 1);
    if (singles.length !== 2 || others.some(([, c]) => c !== 2)) throw new Error('Every number must appear exactly twice, except two numbers that appear once.');

    const n = nums.length, r = recorder(['XOR everything', 'Find a differing bit', 'Split into two groups']);
    const XR = n + 1, LO = n + 2, RA = n + 3, RB = n + 4;   /* grid rows after worth and the numbers */
    let xor = 0, low = null, a = null, b = null, x = null;
    const group = Array(n).fill('');                 /* '→ a' or '→ b' once a number is placed */
    const rowMarks = (row, tone) => { const m = {}; for (let c = 0; c < W; c++) m[row + ',' + c] = tone; return m; };
    const doneRows = upto => { const m = {}; for (let k = 0; k < upto; k++) Object.assign(m, rowMarks(k + 1, 'done')); return m; };
    const views = (marks, hot) => [
      { type: 'grid', label: 'each number written in bits (columns 4..0)', colLabels: COLS,
        rowLabels: ['worth', ...nums.map((v, k) => v + (group[k] ? ' ' + group[k] : '')), 'xor', 'low', 'a', 'b'],
        cells: [WORTH.map(String), ...nums.map(bits), bits(xor), low == null ? BLANK : bits(low), a == null ? BLANK : bits(a), b == null ? BLANK : bits(b)],
        marks },
      { type: 'vars', items: { x: x == null ? '–' : x, xor, low: low == null ? '–' : low, a: a == null ? '–' : a, b: b == null ? '–' : b }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views({}),
      html: `<p><b>Goal:</b> in the list ${nums.join(', ')} every number appears twice except two numbers that appear once. Find those two.</p>`
        + `<p><b>The plan:</b> a table of how often each number appears costs extra memory. Instead, combine all numbers with XOR, a bit operation in which equal numbers cancel. What is left is the two singles mixed together. Any column where that mix has a 1 is a column where the two singles differ, and it splits the list into two groups with one single in each.</p>`,
    });
    const big = nums.reduce((best, v) => (bs(v).split('1').length > bs(best).split('1').length ? v : best), nums[0]);
    const bigRow = nums.indexOf(big) + 1;
    const m1 = {};
    bits(big).forEach((bit, c) => { if (bit === '1') m1[bigRow + ',' + c] = 'read'; });
    r.step({
      lines: [1, 2], views: views(m1),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${big} = ${bs(big)} = ${sumOf(big)}</div>`
        + `<p>Each row is one number of the list (the amber cells are the 1s of ${big}). Row <code>xor</code> is the running mix of all numbers, starting at 0. Rows <code>low</code>, <code>a</code> and <code>b</code> stay empty until the code reaches them: <code>low</code> will mark one column, and <code>a</code> and <code>b</code> will become the two answers.</p>`,
    });

    /* Phase 1: xor of everything */
    const met = new Set();
    let saidTwin = false;
    for (let k = 0; k < n; k++) {
      x = nums[k];
      const before = xor;
      xor = xor ^ x;
      let html;
      if (k === 0) {
        html = `<p><code>${L('for (int x : nums)', 'for x in nums')}</code> hands us the numbers one at a time; first x = ${x}. The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
          + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>`
          + `<div class="calc">xor = ${bs(before)} ^ ${bs(x)} = <b>${bs(xor)}</b> (${xor})</div>`
          + `<p><code>xor</code> was all zeros, so the result is a copy of ${x}: any number ^ 0 is itself.</p>`;
      } else if (met.has(x)) {
        html = `<p>x = ${x}, the <b>second ${x}</b>. ${saidTwin ? `It flips back the columns the first ${x} flipped, so the two ${x}s cancel.` : `A 1 in <code>x</code> flips that column of <code>xor</code>. The first ${x} flipped these columns once and now they are flipped back, so the two ${x}s cancel, even with other numbers in between.`}</p>`
          + `<div class="calc">xor = ${bs(before)} ^ ${bs(x)} = <b>${bs(xor)}</b> (${xor})</div>`;
        saidTwin = true;
      } else {
        html = `<p>x = ${x}. Go down each column of <code>xor</code> and the blue row: write 1 where the two bits differ, 0 where they match.</p>`
          + `<div class="calc">xor = ${bs(before)} ^ ${bs(x)} = <b>${bs(xor)}</b> (${xor})</div>`;
      }
      r.step({ lines: [3, 4], views: views({ ...doneRows(k), ...rowMarks(k + 1, 'cur'), ...rowMarks(XR, 'match') }, ['x', 'xor']), html });
      met.add(x);
    }
    x = null;

    /* Phase 2: find the lowest 1 of xor */
    const [s1, s2] = singles.map(([v]) => v);
    const sRows = [nums.indexOf(s1) + 1, nums.indexOf(s2) + 1];
    low = 1;
    {
      const m = { ...doneRows(n) };
      bits(xor).forEach((bit, c) => { if (bit === '1') { m[XR + ',' + c] = 'read'; sRows.forEach(row => { m[row + ',' + c] = 'read'; }); } });
      r.step({
        phase: 1, lines: [6], views: views(m, ['low']),
        html: `<p>${n === 2 ? 'There are no pairs in this list' : 'Every pair has cancelled'}, so <code>xor</code> = ${bs(xor)} is just the two singles XOR-ed together. We cannot read the two numbers out of it directly, but each 1 in it (amber) is a column where the two singles <b>differ</b>: one has a 1 there, the other a 0. Check the amber cells in rows ${s1} and ${s2}.</p>`
          + `<p>One such column is enough. <code>low</code> starts as 1 = ${bs(1)}, a single 1 in column 0, and will walk left until it sits on a 1 of <code>xor</code>.</p>`,
      });
    }
    let saidAnd = false, saidShl = false;
    for (;;) {
      const c = bs(low).indexOf('1'), col = W - 1 - c, hit = (xor & low) !== 0;
      const andTxt = saidAnd ? '' : `<p>The operator <code>&</code> (AND) gives 1 only in columns where <b>both</b> numbers have a 1. Example: 00110 & 00010 = 00010. Since <code>low</code> has a single 1, <code>xor & low</code> is 0 unless <code>xor</code> has a 1 in that same column.</p>`;
      saidAnd = true;
      const calc = `<div class="calc">xor & low = ${bs(xor)} & ${bs(low)} = <b>${bs(xor & low)}</b></div>`;
      if (hit) {
        r.step({
          lines: [7], views: views({ ...doneRows(n), [XR + ',' + c]: 'match', [LO + ',' + c]: 'match' }, ['low']),
          html: andTxt + calc + `<p>Not 0: <code>xor</code> has a 1 in column ${col}, so the loop stops with <code>low</code> = ${low}. The two singles differ in column ${col} (green).</p>`,
        });
        break;
      }
      const next = low << 1;
      const shlTxt = saidShl ? `<p>The result is 0, so the singles agree in column ${col}. Move the 1 of <code>low</code> one more column left.</p>`
        : `<p>The result is 0: <code>xor</code> has a 0 in column ${col}, so the singles agree there and that column cannot tell them apart. <code>&lt;&lt;</code> (shift left) slides every bit to the left: <code>low &lt;&lt; 1</code> moves the 1 of <code>low</code> one column over.</p>`;
      saidShl = true;
      r.step({
        lines: [7, 8], views: views({ ...doneRows(n), [XR + ',' + c]: 'read', [LO + ',' + c]: 'cur' }, ['low']),
        html: andTxt + calc + shlTxt + `<div class="calc">low = ${bs(low)} &lt;&lt; 1 = <b>${bs(next)}</b> (${next})</div>`,
      });
      low = next;
    }

    /* Phase 3: split by that bit */
    const lc = bs(low).indexOf('1'), lcol = W - 1 - lc;
    a = 0; b = 0;
    let firstA = true, firstB = true;
    for (let k = 0; k < n; k++) {
      x = nums[k];
      const inA = (x & low) !== 0, before = inA ? a : b;
      if (inA) a = a ^ x; else b = b ^ x;
      group[k] = inA ? '→ a' : '→ b';
      const name = inA ? 'a' : 'b', after = inA ? a : b;
      const intro = k === 0
        ? `<p>Go through the list again with two results, <code>a</code> and <code>b</code>, both starting at 0. A number with a 1 in column ${lcol} is XOR-ed into <code>a</code>; a number with a 0 there goes into <code>b</code>. Equal numbers have equal bits, so both copies of a pair land in the same group and cancel there, while the two singles land in different groups.</p>`
        : '';
      const test = `<div class="calc">x & low = ${bs(x)} & ${bs(low)} = ${bs(x & low)} → ${inA ? 'not 0' : '0'}</div>`;
      const first = inA ? firstA : firstB;
      const say = `<p>x = ${x} has a ${inA ? 1 : 0} in column ${lcol} (amber), so ${first && k > 0 ? `this time the ${inA ? '<code>if</code>' : '<code>else</code>'} branch runs and it` : 'it'} joins group <code>${name}</code>.</p>`;
      if (inA) firstA = false; else firstB = false;
      const m = { ...rowMarks(k + 1, 'cur'), [(k + 1) + ',' + lc]: 'read', [LO + ',' + lc]: 'read', ...rowMarks(inA ? RA : RB, 'match') };
      for (let j = 0; j < k; j++) Object.assign(m, rowMarks(j + 1, 'done'));
      r.step({
        phase: 2, lines: [...(k === 0 ? [10] : []), 11, 12, inA ? 13 : 15], views: views(m, ['x', name]),
        html: intro + say + test + `<div class="calc">${name} = ${bs(before)} ^ ${bs(x)} = <b>${bs(after)}</b> (${after})</div>`,
        answer: { label: 'a, b so far', text: `${a}, ${b}` },
      });
    }

    x = null;
    const fin = { ...doneRows(n), ...rowMarks(RA, 'match'), ...rowMarks(RB, 'match') };
    sRows.forEach(row => Object.assign(fin, rowMarks(row, 'match')));
    r.step({
      lines: [18], views: views(fin), done: true, answer: { label: 'The two singles', text: `[${a}, ${b}]` },
      html: `<p><span class="eq">a = ${bs(a)} = ${a} and b = ${bs(b)} = ${b}: the two numbers that appear once.</span></p>`
        + `<p>Why it is correct: column ${lcol} is one where the two singles differ, so they fell into different groups. Each pair stayed together and cancelled, so each group's XOR is exactly its one single.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'single-number-iii',
    category: 'Bit Manipulation',
    title: 'Single Number III',
    subtitle: 'XOR all, then split by one differing bit',
    goal: 'Every number in the list appears twice except two. Find those two.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Every number appears twice except two numbers that appear once. A table of how often each number appears costs extra memory. XOR-ing everything cancels the pairs and leaves the two singles mixed together; any 1 in that mix is a column where they differ, and splitting the list by that column puts one single in each half.',
    insight: `xor = a ^ b            <span class="k">pairs cancel, the two singles remain mixed</span>
a 1 in xor             <span class="k">a column where a and b differ</span>
split by that column   <span class="k">each group: pairs + one single</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] singleNumber(int[] nums) {',
        '    int xor = 0;',
        '    for (int x : nums) {',
        '        xor = xor ^ x;',
        '    }',
        '    int low = 1;',
        '    while ((xor & low) == 0) {',
        '        low = low << 1;',
        '    }',
        '    int a = 0, b = 0;',
        '    for (int x : nums) {',
        '        if ((x & low) != 0) {',
        '            a = a ^ x;',
        '        } else {',
        '            b = b ^ x;',
        '        }',
        '    }',
        '    return new int[] { a, b };',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 31, up to 8; pairs plus two singles)', type: 'ints', max: 8, min: 2, lo: 0, hi: 31, value: [1, 2, 1, 3, 2, 5] },
    ],
    presets: [
      { label: 'two pairs, two singles', values: { nums: [1, 2, 1, 3, 2, 5] } },
      { label: 'singles differ high up', values: { nums: [6, 4, 9, 6, 9, 12] } },
      { label: 'eight numbers', values: { nums: [10, 3, 7, 3, 20, 14, 20, 14] } },
      { label: 'only two numbers', values: { nums: [0, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number x being mixed in, or the column low is testing' },
      { tone: 'read', label: 'reading: the bit being tested (earlier: the 1 bits of an example, and the columns where the singles differ)' },
      { tone: 'match', label: 'result: the row just updated, the chosen column, and at the end the two singles' },
      { tone: 'done', label: 'finished: numbers already handled in this pass' },
      { label: 'columns 4..0 are bit positions; "→ a" / "→ b" beside a number is the group it joined' },
    ],
    openAt: 9,
    build,
  });
})();
