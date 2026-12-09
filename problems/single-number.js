/* Single Number: XOR every number together; pairs cancel, the single one is left. */
(function () {
  const { recorder } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';

  function build({ nums }, L) {
    const count = new Map();
    nums.forEach(v => count.set(v, (count.get(v) || 0) + 1));
    const singles = [...count].filter(([, c]) => c === 1), others = [...count].filter(([, c]) => c !== 1);
    if (singles.length !== 1 || others.some(([, c]) => c !== 2)) throw new Error('Every number must appear exactly twice, except one number that appears once.');

    const n = nums.length, r = recorder(['XOR everything']);
    const RES = n + 1, OUT = n + 2;                 /* grid rows: 0 = worth, 1..n = the numbers, then res and res ^ x */
    let res = 0, x = null;
    const rowMarks = (row, tone, only) => { const m = {}; for (let c = 0; c < W; c++) if (!only || only[c] === '1') m[row + ',' + c] = tone; return m; };
    /* upto = how many numbers are finished; out = value for the "res ^ x" row or null */
    const views = (upto, out, marks) => {
      const m = {};
      for (let k = 0; k < upto; k++) Object.assign(m, rowMarks(k + 1, 'done'));
      return [
        { type: 'grid', label: 'each number written in bits (columns 7..0)', colLabels: COLS,
          rowLabels: ['worth', ...nums.map(String), 'res', 'res\u00a0^\u00a0x'],
          cells: [WORTH.map(String), ...nums.map(bits), bits(res), out == null ? Array(W).fill('') : bits(out)],
          marks: { ...m, ...marks } },
        { type: 'vars', items: { x: x == null ? '–' : x, res: out == null ? res : out }, hot: out == null ? [] : ['res'] },
      ];
    };

    const big = nums.reduce((best, v) => (bs(v).split('1').length > bs(best).split('1').length ? v : best), nums[0]);
    const bigRow = nums.indexOf(big) + 1;
    r.step({
      lines: [1, 2], views: views(0, null, {}),
      html: `<p><b>Goal:</b> in the list ${nums.join(', ')} every number appears twice except one. Find the one without a twin.</p>`
        + `<p><b>The plan:</b> comparing every number with every other is slow, and remembering the seen numbers in a set costs extra memory. Instead, combine all the numbers with one bit operation, XOR, in which two equal numbers cancel each other. Whatever is left is the answer.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(0, null, rowMarks(bigRow, 'read', bits(big))),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${big} = ${bs(big)} = ${sumOf(big)}</div>`
        + `<p>Each row is one number of the list (the amber cells are the 1s of ${big}). The row <code>res</code> is the running result, starting at 0, and <code>res ^ x</code> will show the new result each time a number <code>x</code> is mixed in.</p>`,
    });

    const seen = new Set();
    let saidDiff = false;
    for (let k = 0; k < n; k++) {
      x = nums[k];
      const out = res ^ x, twin = seen.has(x);
      let html;
      if (k === 0) {
        html = `<p><code>${L('for (int x : nums)', 'for x in nums')}</code> hands us the numbers one at a time; first x = ${x}. The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
          + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>`
          + `<div class="calc">res = ${bs(res)} ^ ${bs(x)} = <b>${bs(out)}</b> (${out})</div>`
          + `<p><code>res</code> was all zeros, so the result is a copy of ${x}: any number ^ 0 is itself.</p>`;
      } else if (twin) {
        html = `<p>x = ${x}, and this is the <b>second ${x}</b>. A 1 in <code>x</code> flips that column of <code>res</code>. The first ${x} flipped these columns once, and now the same columns are flipped back, so the two ${x}s cancel.</p>`
          + `<div class="calc">res = ${bs(res)} ^ ${bs(x)} = <b>${bs(out)}</b> (${out})</div>`
          + `<p>It does not matter that other numbers came in between: a column only cares whether it has been flipped an odd or an even number of times.</p>`;
      } else {
        const both = bits(res).findIndex((b, c) => b === '1' && bits(x)[c] === '1');
        html = `<p>x = ${x}. Go down each column of the blue row and the amber row: write 1 where the two bits differ, 0 where they match.</p>`
          + `<div class="calc">res = ${bs(res)} ^ ${bs(x)} = <b>${bs(out)}</b> (${out})</div>`
          + (both >= 0 && !saidDiff ? `<p>Look at column ${W - 1 - both}: both rows hold a 1 there, and 1 ^ 1 = 0, so that column switches off.</p>` : '');
        if (both >= 0) saidDiff = true;
      }
      r.step({
        lines: [3, 4], views: views(k, out, { ...rowMarks(k + 1, 'cur'), ...rowMarks(RES, 'read'), ...rowMarks(OUT, 'match') }),
        html, answer: { label: 'res so far', text: `${bs(out)} (${out})` },
      });
      seen.add(x); res = out;
    }

    x = null;
    const single = singles[0][0], sRow = nums.indexOf(single) + 1;
    const m = {};
    for (let k = 0; k < n; k++) Object.assign(m, rowMarks(k + 1, k + 1 === sRow ? 'match' : 'done'));
    r.step({
      lines: [6], views: views(0, null, { ...m, ...rowMarks(RES, 'match') }), done: true, answer: { label: 'Single number', text: res },
      html: `<p><span class="eq">res = ${bs(res)} = ${res}, the number without a twin.</span></p>`
        + `<p>Why it is correct: look down any column. Each pair puts either zero or two 1s there, an even count, which XOR turns into 0. So only the bits of the single number, ${single}, are left in <code>res</code>.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'single-number',
    category: 'Bit Manipulation',
    title: 'Single Number',
    subtitle: 'XOR everything: pairs cancel',
    goal: 'Every number in the list appears twice except one. Find that one.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Every number appears twice except one. Checking each number against all the others takes n × n comparisons, and a set of seen numbers costs extra memory. XOR-ing all the numbers together makes each pair cancel itself, so the result is the single number.',
    insight: `x ^ x = 0     <span class="k">a number cancels its twin</span>
x ^ 0 = x     <span class="k">zero changes nothing</span>
<span class="k">order does not matter: a ^ b ^ a = b</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int singleNumber(int[] nums) {',
        '    int res = 0;',
        '    for (int x : nums) {',
        '        res = res ^ x;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 255, up to 7; pairs plus one single)', type: 'ints', max: 7, min: 1, lo: 0, hi: 255, value: [5, 3, 6, 3, 6] },
    ],
    presets: [
      { label: 'pairs apart', values: { nums: [5, 3, 6, 3, 6] } },
      { label: 'single last', values: { nums: [2, 2, 1] } },
      { label: 'seven numbers', values: { nums: [10, 4, 9, 4, 1, 9, 1] } },
      { label: 'one number only', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number x being mixed in now' },
      { tone: 'read', label: 'reading: res before this step (in step 2: the 1 bits of the example number)' },
      { tone: 'match', label: 'result: the new res, and at the end the single number' },
      { tone: 'done', label: 'finished: numbers already mixed in' },
      { label: 'columns 7..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 3,
    build,
  });
})();
