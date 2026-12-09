/* Power of Four: exactly one 1 bit (n & (n - 1) == 0) and that 1 sits in an even column (n & 0x55555555 != 0). */
(function () {
  const { recorder } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const MASK = 0x55;                                 /* the drawn 8 columns of 0x55555555 */
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');
  const NM1 = 'n − 1', AND1 = 'n & (n − 1)', AND2 = 'n & mask';

  function build({ n }, L) {
    const FALSE = L('false', 'False'), TRUE = L('true', 'True'), fn = L('method', 'function');
    const r = recorder(['One 1 bit?', 'In an even column?']);
    const neg = n < 0;
    const views = (minus, out, hit, marks, hot) => [
      { type: 'grid', label: 'n in bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', 'n', NM1, AND1, 'mask', AND2],
        cells: [WORTH.map(String), neg ? BLANK : bits(n), minus == null ? BLANK : bits(minus), out == null ? BLANK : bits(out), bits(MASK), hit == null ? BLANK : bits(hit)],
        marks },
      { type: 'vars', items: { n, [AND1]: out == null ? '–' : out, [AND2]: hit == null ? '–' : hit }, hot: hot || [] },
    ];
    const onesOf = v => bs(v).split('1').length - 1;
    const fours = WORTH.filter((w, c) => (W - 1 - c) % 2 === 0).reverse().join(', ');

    r.step({
      phase: 0, lines: [1], views: views(null, null, null, {}),
      html: `<p><b>Goal:</b> decide whether <b>${n}</b> is a power of four: one of 1, 4, 16, 64, ... (start at 1 and keep multiplying by 4).</p>`
        + `<p><b>The plan:</b> the obvious way keeps dividing n by 4 and checks that nothing is left over, round after round. Written in bits, a power of four is a single 1 that sits in column 0, 2, 4 or 6, an even column. Two quick bit tests check exactly that: "only one 1?" and "is it in an even column?".</p>`,
    });
    const ex = n > 0 ? n : 5;
    const m1 = {};
    if (!neg) bits(n).forEach((b, c) => { if (b === '1') m1['1,' + c] = 'read'; });
    r.step({
      lines: [1], views: views(null, null, null, m1),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p>${neg ? `Row <code>n</code> is left empty: ${n} is negative and is rejected before any bits are looked at.` : n === 0 ? 'Here n is 0, so every bit is 0.' : `The amber cells are the 1s of n: ${onesOf(n)} of them.`} Multiplying by 4 is doubling twice, so the powers of four are the worths of every second column: ${fours}. Row <code>mask</code> is a fixed pattern with a 1 in each of those columns; the other rows are filled in as the code computes them.</p>`,
    });

    if (n <= 0) {
      r.step({
        lines: [2, 3], views: views(null, null, null, {}, ['n']), done: true, answer: { label: 'Power of four', text: FALSE },
        html: `<p><code>n &lt;= 0</code> is true for n = ${n}, so the ${fn} returns <code>${FALSE}</code> at once. <span class="no">${n} is not a power of four.</span></p>`
          + `<p>Why it is correct: the powers of four are 1, 4, 16, 64, ..., all positive, so ${n === 0 ? 'zero' : 'a negative number'} can never be one of them.</p>`,
      });
      return r.finish();
    }

    const p = bs(n).lastIndexOf('1'), col = W - 1 - p, minus = n - 1, out = n & minus;
    const mA = { ['1,' + p]: 'cur' };
    for (let c = p; c < W; c++) mA['2,' + c] = 'read';
    r.step({
      lines: [2, 5], views: views(minus, null, null, mA),
      html: `<p>n = ${n} is positive, so the check <code>n &lt;= 0</code> on line 2 lets it through. First test: does n have only one 1? Work out <code>n - 1</code>. Subtracting 1 in bits works like 1000 - 1 = 999 in everyday numbers: the <b>lowest 1</b> of n (blue, column ${col}) turns into 0${p < W - 1 ? ', and every 0 to its right turns into 1' : ''}. Nothing to its left changes.</p>`
        + `<div class="calc">n&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= ${bs(n)} (${n})</div><div class="calc">n - 1 = ${bs(minus)} (${minus})</div>`,
    });

    const one = out === 0;
    const mB = {};
    for (let c = 0; c < W; c++) { mB['1,' + c] = c === p ? 'cur' : 'read'; mB['2,' + c] = 'read'; mB['3,' + c] = bits(out)[c] === '1' ? 'bad' : 'match'; }
    const left = bits(out).map((b, c) => (b === '1' ? W - 1 - c : -1)).filter(c => c >= 0);
    r.step({
      lines: [5], views: views(minus, out, null, mB, [AND1]),
      html: `<p>Combine the two rows with <code>&</code> (AND). It works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p>`
        + `<div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div>`
        + `<div class="calc">${bs(n)} & ${bs(minus)} = <b>${bs(out)}</b> (${out})</div>`
        + `<p>From column ${col} to the right the two rows are opposites, so the lowest 1 of n is switched off. Any other 1 of n, further left, survives. `
        + (one ? `Nothing survived (green): n has exactly one 1, so it is a power of <b>two</b>. Whether it is also a power of four depends on where that 1 sits.` : `Here ${left.length === 1 ? `a 1 survived in column ${left[0]}` : `1s survived in columns ${left.join(', ')}`} (red), so n has more than one 1.`) + `</p>`,
    });

    if (!one) {
      const mC = {};
      bits(n).forEach((b, c) => { if (b === '1') mC['1,' + c] = 'bad'; });
      bits(out).forEach((b, c) => { if (b === '1') mC['3,' + c] = 'bad'; });
      r.step({
        lines: [5, 6], views: views(minus, out, null, mC), done: true, answer: { label: 'Power of four', text: FALSE },
        html: `<p><code>(n & (n - 1)) != 0</code> is true: the result is ${out}, so the ${fn} returns <code>${FALSE}</code> without needing the mask. <span class="no">${n} = ${bs(n)} has ${onesOf(n)} one-bits (${sumOf(n)}), so it is not a power of four.</span></p>`
          + `<p>Why it is correct: every power of four is a single column's worth, so it has exactly one 1. <code>n & (n - 1)</code> removes only the lowest 1, and something was still left.</p>`,
      });
      return r.finish();
    }

    const hit = n & MASK, ok = hit !== 0;
    const mD = { ['1,' + p]: 'cur', ['4,' + p]: 'read', ['5,' + p]: ok ? 'match' : 'bad' };
    r.step({
      phase: 1, lines: [8], views: views(minus, out, hit, mD, [AND2]),
      html: `<p>Second test: is the single 1 in an even column? <code>0x55555555</code> is a number written in hexadecimal, a shorthand where each digit stands for 4 bits and the digit 5 is 0101. So it is the bit pattern 0101...0101, with a 1 in every even column (0, 2, 4, ...) and a 0 in every odd one. Row <code>mask</code> shows its last 8 columns. A fixed pattern used to pick out certain columns is called a <b>mask</b>.</p>`
        + `<div class="calc">n & mask = ${bs(n)} & ${bs(MASK)} = <b>${bs(hit)}</b> (${hit})</div>`
        + `<p><code>&</code> keeps a 1 only where both rows have one. The 1 of n is in column ${col}, ${col % 2 === 0 ? `an even column, where the mask has a 1, so it survives (green).` : `an odd column, where the mask has a 0, so it is wiped out (red).`}</p>`,
    });

    const mE = { ['1,' + p]: ok ? 'match' : 'bad', ['5,' + p]: ok ? 'match' : 'bad' };
    r.step({
      lines: [8], views: views(minus, out, hit, mE), done: true, answer: { label: 'Power of four', text: ok ? TRUE : FALSE },
      html: (ok
        ? `<p><code>(n & 0x55555555) != 0</code> is true, so the ${fn} returns <code>${TRUE}</code>. <span class="eq">${n} = ${bs(n)} is a power of four: ${col === 0 ? 'it is 1, the starting value before any multiplying' : `1 multiplied by 4 ${col / 2 === 1 ? 'once' : col / 2 + ' times'}`}.</span></p>`
        : `<p><code>(n & 0x55555555) != 0</code> is false: the result is 0, so the ${fn} returns <code>${FALSE}</code>. <span class="no">${n} = ${bs(n)} is a power of two, but its 1 is in odd column ${col}, so it is not a power of four.</span> It lies between ${n / 2} and ${n * 2}, which are.</p>`)
        + `<p>Why it is correct: multiplying by 4 moves a 1 two columns to the left, so starting from column 0 the powers of four are the numbers with one 1 in an even column. The first test checks "one 1", the mask checks "even column".</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'power-of-four',
    category: 'Bit Manipulation',
    title: 'Power of Four',
    subtitle: 'One 1 bit, sitting in an even column',
    goal: 'Decide whether a number is one of 1, 4, 16, 64, ...',
    complexity: 'O(1) time · O(1) space',
    idea: 'Decide whether n is a power of four. Dividing by 4 again and again takes a loop. In bits a power of four is a single 1 in an even column, so two tests settle it: <code>n &amp; (n - 1)</code> is 0 when there is only one 1, and <code>n &amp; 0x55555555</code> is not 0 when that 1 is in an even column.',
    insight: `1 = 00000001   4 = 00000100   16 = 00010000   <span class="k">one 1, columns 0, 2, 4</span>
n &amp; (n - 1) == 0        <span class="k">exactly one 1</span>
n &amp; 0101...0101 != 0    <span class="k">that 1 is in an even column</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean isPowerOfFour(int n) {',
        '    if (n <= 0) {',
        '        return false;',
        '    }',
        '    if ((n & (n - 1)) != 0) {',
        '        return false;',
        '    }',
        '    return (n & 0x55555555) != 0;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (-99 to 255)', type: 'int', lo: -99, hi: 255, value: 16 },
    ],
    presets: [
      { label: '16: a power of four', values: { n: 16 } },
      { label: '8: power of two only', values: { n: 8 } },
      { label: '20: two 1 bits', values: { n: 20 } },
      { label: '1: the smallest power', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the lowest 1 of n' },
      { tone: 'read', label: 'reading: bits being compared (in n - 1: the bits that changed)' },
      { tone: 'match', label: 'accepted: a test that passed, and at the end the 1 that makes n a power of four' },
      { tone: 'bad', label: 'rejected: a 1 that survived the first test, or was wiped by the mask' },
      { label: 'columns 7..0 are bit positions; mask shows the last 8 bits of 0x55555555' },
    ],
    openAt: 3,
    build,
  });
})();
