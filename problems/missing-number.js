/* Missing Number. XOR every index and every value together: pairs cancel, the missing number is left. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 4;                                             /* bits drawn per number: enough for 0..15 */
  const COLS = ['3', '2', '1', '0'];
  const bits = v => Array.from({ length: W }, (_, i) => String((v >> (W - 1 - i)) & 1));
  const bin = v => bits(v).join('');
  const nb = labels => labels.map(l => String(l).replace(/ /g, '\u00a0'));   /* row labels must not wrap */
  const places = v => { const p = []; for (let k = W - 1; k >= 0; k--) if ((v >> k) & 1) p.push(1 << k); return p.length ? p.join(' + ') : '0'; };
  const BLANK = ['', '', '', ''];

  function build({ nums }) {
    const n = nums.length;
    const uniq = new Set(nums);
    if (uniq.size !== n) throw new Error('The numbers must all be different.');
    if (nums.some(v => v < 0 || v > n)) throw new Error(`With ${n} numbers, every value must be between 0 and ${n}.`);

    const r = recorder(['XOR everything together']);
    const all = Array.from({ length: n + 1 }, (_, k) => k);
    const seen = new Array(n + 1).fill(0);                 /* how many times each number 0..n has been XORed in */
    let xor = n;

    const tally = (extra) => {
      const m = {};
      seen.forEach((c, k) => { if (c === 1) m[k] = 'path'; else if (c >= 2) m[k] = 'done'; });
      return { ...m, ...extra };
    };
    /* g: { rows: [[label, bitsOrNull, tone], ...4] } */
    const views = (i, rows, hot, tallyExtra) => {
      const marks = {};
      rows.forEach((row, rr) => { if (row[2]) for (let c = 0; c < W; c++) marks[rr + ',' + c] = row[2]; });
      return [
        { type: 'array', label: 'nums', items: nums, marks: i == null ? {} : { [i]: 'cur' }, pointers: { i }, showIndex: true },
        { type: 'grid', label: 'the numbers of this step, written in bits (columns = bit positions)', cells: rows.map(row => row[1] || BLANK),
          rowLabels: nb(rows.map(row => row[0])), colLabels: COLS, marks },
        { type: 'array', label: `every number from 0 to ${n}: purple = XORed in once, grey = XORed in twice (cancelled)`, items: all, marks: tally(tallyExtra) },
        { type: 'vars', items: { n, i: i == null ? '–' : i, xor }, hot: hot || [] },
      ];
    };
    const idle = (label) => [[label, bits(xor)], ['i', null], ['nums[i]', null], ['new xor', null]];

    r.step({
      lines: [2, 3], views: views(null, idle(`n = ${n}`)),
      html: `<p><b>Goal:</b> <code>nums</code> holds ${n} different number${n === 1 ? '' : 's'} taken from 0 to ${n}, so exactly one number in that range is missing. Find it.</p>`
        + `<p><b>The plan:</b> searching the list once for every candidate is slow (${n + 1} candidates × ${n} cells). Instead, mix every index 0..${n} and every value into one variable with XOR. XOR cancels anything it sees twice, so only the number seen once, the missing one, is left.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null, idle(`n = ${n}`)),
      html: `<p><b>Reading the picture:</b> the top row is <code>nums</code> with its indices (positions, counted from 0), and <code>i</code> will mark the cell being read. The table shows numbers the way the computer stores them, as <b>bits</b>: each column is a switch that is 0 or 1, and from right to left the columns (bit 0, 1, 2, 3) are worth 1, 2, 4 and 8. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">n = ${n} is ${bin(n)}: ${places(n)} = <b>${n}</b></div>`
        + `<p>The third row lists every number from 0 to ${n} and keeps count of what has been mixed in. The chips show <code>n</code>, <code>i</code> and <code>xor</code>.</p>`,
    });

    seen[n]++;
    r.step({
      lines: [3], views: views(null, idle(`xor = ${n}`), ['xor']),
      html: `<p>Start <code>xor</code> at n = <b>${n}</b>. The loop will cover the indices 0..${n - 1}, so ${n} itself is put in here. It turns purple below: mixed in once.</p>`
        + `<p><code>^</code> is <b>XOR</b>. It compares two numbers one column at a time and writes 1 where the two bits <b>differ</b>, 0 where they are the same.</p>`
        + `<div class="calc">5 ^ 3 = 0101 ^ 0011 = 0110 = 6</div>`
        + `<p>Two facts follow. A number XORed with itself gives 0 (every column is the same): <code>5 ^ 5 = 0</code>. And XOR with 0 changes nothing: <code>5 ^ 0 = 5</code>. The order does not matter either, so equal numbers cancel wherever they appear.</p>`,
    });

    for (let i = 0; i < n; i++) {
      const v = nums[i], old = xor;
      xor = old ^ i ^ v;
      seen[i]++; seen[v]++;
      const say = (k, role) => seen[k] >= 2
        ? `${k} has now gone in twice (${role}), so it has cancelled itself: grey.`
        : `${k} has gone in once so far (${role}): purple, waiting for its twin.`;
      const tallyText = i === v
        ? `<p>Index ${i} holds the value ${v}: the same number goes in twice in one go and cancels at once (grey).</p>`
        : `<p>${say(i, 'this time as an index')} ${say(v, 'this time as a value')}</p>`;
      r.step({
        lines: [4, 5],
        views: views(i, [[`xor = ${old}`, bits(old), 'read'], [`i = ${i}`, bits(i), 'read'], [`nums[${i}] = ${v}`, bits(v), 'read'], [`new xor = ${xor}`, bits(xor), 'match']], ['i', 'xor']),
        html: `<p>Mix index <b>${i}</b> and the value <b>nums[${i}] = ${v}</b> into <code>xor</code>.${i === 0 ? ' With three rows, the rule per column becomes: write 1 if the column holds an <b>odd</b> number of 1s (amber rows in, green row out).' : ''}</p>`
          + `<div class="calc">xor = ${old} ^ ${i} ^ ${v} = ${bin(old)} ^ ${bin(i)} ^ ${bin(v)} = ${bin(xor)} = <b>${xor}</b></div>`
          + tallyText,
      });
    }

    r.step({
      lines: [7], done: true, answer: { label: 'Missing number', text: xor },
      views: views(null, [[`xor = ${xor}`, bits(xor), 'match'], ['i', null], ['nums[i]', null], ['new xor', null]], ['xor'], { [xor]: 'match' }),
      html: `<p><span class="eq">The missing number is ${xor}.</span> Every number that is in the list went in twice, once as an index (or as n) and once as a value, and cancelled to 0. Only ${xor} went in a single time, so it is all that is left in <code>xor</code> (${bin(xor)}).</p>`,
    });
    return r.finish();
  }

  const idea = aside => `The list has n different numbers from the range 0..n, so one is missing. Checking each candidate against the whole list takes n × n steps. XOR every index 0..n and every value together instead: each number that is present appears twice and cancels, leaving the missing one. ${aside}`;

  AlgoLab.register({
    id: 'missing-number',
    category: 'Bit Manipulation',
    title: 'Missing Number',
    subtitle: 'XOR indices and values: pairs cancel',
    goal: 'A list holds n different numbers from 0 to n. Find the one number in that range that is not in the list.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('(Adding 0..n and subtracting the values also works; XOR can never overflow.)'), idea('(Adding 0..n and subtracting the values also works.)')),
    insight: `a ^ a = 0        <span class="k">a number cancels itself</span>
a ^ 0 = a        <span class="k">0 changes nothing</span>
(0 ^ 1 ^ … ^ n) ^ (all values) = the number seen once`,
    code: {
      lang: 'Java',
      lines: [
        'static int missingNumber(int[] nums) {',
        '    int n = nums.length;',
        '    int xor = n;',
        '    for (int i = 0; i < n; i++) {',
        '        xor ^= i ^ nums[i];',
        '    }',
        '    return xor;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums: n different numbers from 0..n (up to 9)', type: 'ints', max: 9, min: 1, lo: 0, hi: 9, value: [3, 0, 1] },
    ],
    presets: [
      { label: 'middle one missing', values: { nums: [3, 0, 1] } },
      { label: 'n itself missing', values: { nums: [0, 1] } },
      { label: 'longer list', values: { nums: [9, 6, 4, 2, 3, 5, 7, 0, 1] } },
      { label: 'one cell, 0 missing', values: { nums: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell of nums being mixed in' },
      { tone: 'read', label: 'being read: the three rows that go into the XOR' },
      { tone: 'match', label: 'result: the new xor, and at the end the missing number' },
      { tone: 'path', label: 'remembered: a number XORed in once so far' },
      { tone: 'done', label: 'finished: a number XORed in twice, cancelled' },
    ],
    openAt: 3,
    build,
  });
})();
