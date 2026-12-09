/* Number of 1 Bits: n & (n - 1) switches off the lowest 1; count how many times that can be done. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ n: start }, L) {
    const r = recorder(['Clear the lowest 1']);
    let n = start, res = 0;
    const counted = {};                              /* marks on the "n at start" row: 1 bits already counted */
    const views = (minus, out, marks, hot) => [
      { type: 'grid', label: 'n in bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', 'n\u00a0at\u00a0start', 'n', 'n\u00a0\u2212\u00a01', 'n\u00a0&\u00a0(n\u00a0\u2212\u00a01)'],
        cells: [WORTH.map(String), bits(start), bits(n), minus == null ? BLANK : bits(minus), out == null ? BLANK : bits(out)],
        marks: { ...counted, ...marks } },
      { type: 'vars', items: { n, res }, hot: hot || [] },
    ];
    const ones = bs(start).split('1').length - 1;

    r.step({
      lines: [1, 2], views: views(null, null, {}),
      html: `<p><b>Goal:</b> count how many 1s there are when the number <b>${start}</b> is written in bits.</p>`
        + `<p><b>The plan:</b> the obvious way looks at ${L('all 32 bits of an <code>int</code>', 'every bit of the number')} one by one, even the zeros. The trick: one small calculation, <code>n & (n - 1)</code>, switches off the lowest 1 of <code>n</code>. Repeat it until <code>n</code> is 0 and count the repeats: one round per 1, no time spent on zeros.</p>`,
    });
    const ex = start === 0 ? 5 : start;
    const m1 = {};
    bits(start).forEach((b, c) => { if (b === '1') { m1['1,' + c] = 'read'; m1['2,' + c] = 'read'; } });
    r.step({
      lines: [1, 2], views: views(null, null, m1),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + (start === 0 ? `<p>Here n is 0, so every bit is 0.</p>` : '')
        + `<p>${L('The picture shows 8 columns; a Java <code>int</code> has 32, and the extra ones are all 0 here.', 'The picture shows 8 columns. A Python <code>int</code> grows to as many bits as it needs; every column further left is 0 here.')} Row <code>n at start</code> never changes and collects the 1s counted so far. Rows <code>n</code>, <code>n - 1</code> and <code>n & (n - 1)</code> show one round of the loop. <code>res</code> is the count.</p>`,
    });

    let round = 0;
    while (n !== 0) {
      round++;
      const p = bs(n).lastIndexOf('1');               /* grid column of the lowest 1 */
      const col = W - 1 - p, minus = n - 1, out = n & minus;
      const mA = { ['2,' + p]: 'cur' };
      for (let c = p; c < W; c++) mA['3,' + c] = 'read';
      r.step({
        lines: [3, 4], views: views(minus, null, mA),
        html: (round === 1
          ? `<p>n is ${n}, not 0, so there is at least one 1 left. First work out <code>n - 1</code>. Subtracting 1 in bits works like 1000 - 1 = 999 in everyday numbers: the <b>lowest 1</b> (blue, column ${col}) turns into 0${p < W - 1 ? ', and every 0 to its right turns into 1' : ''}. Nothing to its left changes.</p>`
          : `<p>n is ${n}, still not 0. Its lowest 1 is now in column ${col} (blue). In <code>n - 1</code> that 1 becomes 0${p < W - 1 ? ' and the zeros to its right become 1s' : ''}; the amber cells are the ones that changed.</p>`)
          + `<div class="calc">n&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= ${bs(n)} (${n})</div><div class="calc">n - 1 = ${bs(minus)} (${minus})</div>`,
      });
      const mB = { ['2,' + p]: 'cur' };
      for (let c = 0; c < W; c++) mB['4,' + c] = 'match';
      counted['1,' + p] = 'match';
      res++;
      const before = n;
      const viewsB = views(minus, out, mB, ['res']);
      r.step({
        lines: [4, 5], views: viewsB, answer: { label: '1 bits so far', text: res },
        html: (round === 1
          ? `<p>Now combine the two rows with <code>&</code> (AND). It works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p><div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div>`
          : `<p>AND the two rows, column by column.</p>`)
          + `<div class="calc">${bs(before)} & ${bs(minus)} = <b>${bs(out)}</b> (${out})</div>`
          + `<p>Left of column ${col} the two rows are equal, so those bits survive. From column ${col} to the right the rows are opposites, so <code>&</code> gives 0 there. Exactly one 1 was switched off: count it, ${L(`<code>res = ${res}</code>`, `<code>res += 1</code> makes it ${res}`)}, and this result becomes the new <code>n</code>.</p>`,
      });
      n = out;
    }

    r.step({
      lines: [3, 7], views: views(null, null, {}), done: true, answer: { label: 'Number of 1 bits', text: res },
      html: (start === 0
        ? `<p>n is 0 from the start, so the loop never runs. <span class="eq">There are 0 one-bits.</span></p>`
        : `<p>n is now 0: no 1s are left, so the loop stops. <span class="eq">${start} = ${bs(start)} has ${res} one-bit${res === 1 ? '' : 's'}.</span></p>`)
        + `<p>Why it is correct: every round switches off exactly one 1 and touches nothing else, so the number of rounds, ${res}, equals the number of 1s${ones ? ' (the green cells)' : ''}.</p>`,
    });
    return r.finish();
  }

  const idea = all => `Count the 1s in the binary form of a number. Checking ${all} one at a time wastes work on the zeros. <code>n &amp; (n - 1)</code> switches off the lowest 1 in a single step, so the loop runs once per 1.`;

  AlgoLab.register({
    id: 'number-of-1-bits',
    category: 'Bit Manipulation',
    title: 'Number of 1 Bits',
    subtitle: 'n & (n − 1) clears the lowest 1',
    goal: 'Count how many 1s a number has when it is written in bits.',
    complexity: 'O(number of 1 bits) time · O(1) space',
    idea: both(idea('all 32 bits'), idea('every bit')),
    insight: `n       = ...1 0 0     <span class="k">lowest 1, then zeros</span>
n - 1   = ...0 1 1     <span class="k">that 1 flips, zeros flip</span>
n &amp; n-1 = ...0 0 0     <span class="k">lowest 1 is gone, the rest is kept</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int hammingWeight(int n) {',
        '    int res = 0;',
        '    while (n != 0) {',
        '        n = n & (n - 1);',
        '        res++;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (0 to 255)', type: 'int', lo: 0, hi: 255, value: 44 },
    ],
    presets: [
      { label: '44 = 00101100', values: { n: 44 } },
      { label: '11 = 00001011', values: { n: 11 } },
      { label: '255: all ones', values: { n: 255 } },
      { label: '0: no ones', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the lowest 1 of n, about to be switched off' },
      { tone: 'read', label: 'reading: the bits that changed in n - 1 (in step 2: the 1 bits of n)' },
      { tone: 'match', label: 'result: the new n, and in the top row the 1s counted so far' },
      { label: 'columns 7..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 3,
    build,
  });
})();
