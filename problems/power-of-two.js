/* Power of Two: a power of two has exactly one 1 bit, and n & (n - 1) switches off the lowest 1, so the result must be 0. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ n }, L) {
    const FALSE = L('false', 'False'), TRUE = L('true', 'True'), fn = L('method', 'function');
    const r = recorder(['Test n']);
    const neg = n < 0;
    const views = (minus, out, marks, vars, hot) => [
      { type: 'grid', label: 'n in bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', 'n', 'n − 1', 'n & (n − 1)'],
        cells: [WORTH.map(String), neg ? BLANK : bits(n), minus == null ? BLANK : bits(minus), out == null ? BLANK : bits(out)],
        marks },
      { type: 'vars', items: { n, 'n − 1': '–', 'n & (n − 1)': '–', ...vars }, hot: hot || [] },
    ];
    const onesOf = v => bs(v).split('1').length - 1;

    r.step({
      lines: [1], views: views(null, null, {}, {}),
      html: `<p><b>Goal:</b> decide whether <b>${n}</b> is a power of two: one of 1, 2, 4, 8, 16, ... (start at 1 and keep doubling).</p>`
        + `<p><b>The plan:</b> the obvious way keeps halving n and checks that it never turns odd before reaching 1, ${L('up to 31 rounds', 'one round per bit of n')}. Written in bits, a power of two is a single 1 followed by zeros. So the question becomes "does n have exactly one 1?", and one small calculation, <code>n & (n - 1)</code>, answers it without a loop.</p>`,
    });
    const ex = n > 0 ? n : 5;
    const m1 = {};
    if (!neg) bits(n).forEach((b, c) => { if (b === '1') m1['1,' + c] = 'read'; });
    r.step({
      lines: [1], views: views(null, null, m1, {}),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p>The <code>worth</code> values 1, 2, 4, 8, ... are the powers of two themselves, so a power of two is a number with a 1 in exactly one column. `
        + (neg ? `Row <code>n</code> is left empty here: ${n} is negative, and the code rejects it before looking at any bits.` : n === 0 ? `Here n is 0, so every bit is 0.` : `The amber cells are the 1s of n: ${onesOf(n)} of them.`)
        + ` Rows <code>n - 1</code> and <code>n & (n - 1)</code> are filled in as the code computes them.</p>`,
    });

    if (n <= 0) {
      r.step({
        lines: [2, 3], views: views(null, null, {}, {}, ['n']), done: true, answer: { label: 'Power of two', text: FALSE },
        html: `<p><code>n &lt;= 0</code> is true for n = ${n}, so the ${fn} returns <code>${FALSE}</code> at once. <span class="no">${n} is not a power of two.</span></p>`
          + `<p>Why it is correct: the powers of two are 1, 2, 4, 8, ..., all positive. ${n === 0 ? 'Zero has no 1 bit at all, and the bit test below would wrongly accept it (0 & anything is 0), which is why this check comes first.' : 'A negative number can never be one of them.'}</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [2], views: views(null, null, m1, {}, ['n']),
      html: `<p><code>n &lt;= 0</code> asks whether n is zero or negative. Powers of two are all positive, so such a number would be rejected here. n = ${n} is positive, so the check passes and the bit test decides.</p>`,
    });

    const p = bs(n).lastIndexOf('1'), col = W - 1 - p, minus = n - 1, out = n & minus;
    const mA = { ['1,' + p]: 'cur' };
    for (let c = p; c < W; c++) mA['2,' + c] = 'read';
    r.step({
      lines: [5], views: views(minus, null, mA, { 'n − 1': minus }, ['n − 1']),
      html: `<p>First work out <code>n - 1</code>. Subtracting 1 in bits works like 1000 - 1 = 999 in everyday numbers: the <b>lowest 1</b> of n (blue, column ${col}) turns into 0${p < W - 1 ? ', and every 0 to its right turns into 1' : ''}. Nothing to its left changes. The amber cells are the ones that changed.</p>`
        + `<div class="calc">n&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= ${bs(n)} (${n})</div><div class="calc">n - 1 = ${bs(minus)} (${minus})</div>`,
    });

    const mB = { ['1,' + p]: 'cur' };
    for (let c = 0; c < W; c++) { mB['1,' + c] = mB['1,' + c] || 'read'; mB['2,' + c] = 'read'; mB['3,' + c] = bits(out)[c] === '1' ? 'bad' : 'match'; }
    const left = bits(out).map((b, c) => (b === '1' ? W - 1 - c : -1)).filter(c => c >= 0);
    r.step({
      lines: [5], views: views(minus, out, mB, { 'n − 1': minus, 'n & (n − 1)': out }, ['n & (n − 1)']),
      html: `<p>Now combine the two rows with <code>&</code> (AND). It works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p>`
        + `<div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div>`
        + `<div class="calc">${bs(n)} & ${bs(minus)} = <b>${bs(out)}</b> (${out})</div>`
        + `<p>From column ${col} to the right the two rows are opposites, so <code>&</code> gives 0 there: the lowest 1 of n is switched off. Left of column ${col} the rows are equal, so any other 1 of n survives. `
        + (out === 0 ? `Nothing survived: the result is all zeros (green).` : `Here ${left.length === 1 ? `a 1 survived in column ${left[0]}` : `1s survived in columns ${left.join(', ')}`} (red).`) + `</p>`,
    });

    const ok = out === 0;
    const mC = {};
    bits(n).forEach((b, c) => { if (b === '1') mC['1,' + c] = ok ? 'match' : 'bad'; });
    for (let c = 0; c < W; c++) mC['3,' + c] = bits(out)[c] === '1' ? 'bad' : ok ? 'match' : undefined;
    Object.keys(mC).forEach(k => { if (!mC[k]) delete mC[k]; });
    r.step({
      lines: [5], views: views(minus, out, mC, { 'n − 1': minus, 'n & (n − 1)': out }), done: true, answer: { label: 'Power of two', text: ok ? TRUE : FALSE },
      html: (ok
        ? `<p><code>(n & (n - 1)) == 0</code> is true, so the ${fn} returns <code>${TRUE}</code>. <span class="eq">${n} = ${bs(n)} is a power of two: it is the worth of column ${col}${col ? `, which is 1 doubled ${col} time${col === 1 ? '' : 's'}` : ', the very first power (1 before any doubling)'}.</span></p>`
        : `<p><code>(n & (n - 1)) == 0</code> is false: the result is ${out}, not 0, so the ${fn} returns <code>${FALSE}</code>. <span class="no">${n} = ${bs(n)} has ${onesOf(n)} one-bits (${sumOf(n)}), so it is not a power of two.</span></p>`)
        + `<p>Why it is correct: <code>n & (n - 1)</code> removes exactly one 1 from n, the lowest. The result is 0 only when that was the only 1, and a positive number with a single 1 is exactly a power of two.</p>`,
    });
    return r.finish();
  }

  const idea = rounds => `Decide whether n is a power of two. Halving n again and again takes ${rounds}. In bits a power of two is a single 1 followed by zeros, and <code>n &amp; (n - 1)</code> switches off the lowest 1, so the result is 0 exactly when n had only one.`;

  AlgoLab.register({
    id: 'power-of-two',
    category: 'Bit Manipulation',
    title: 'Power of Two',
    subtitle: 'n & (n − 1) == 0 means a single 1 bit',
    goal: 'Decide whether a number is one of 1, 2, 4, 8, 16, ...',
    complexity: 'O(1) time · O(1) space',
    idea: both(idea('up to 31 rounds'), idea('one round per bit of n')),
    insight: `n       = 0 1 0 0 0     <span class="k">a power of two: one 1</span>
n - 1   = 0 0 1 1 1     <span class="k">that 1 flips, the zeros after it flip</span>
n &amp; n-1 = 0 0 0 0 0     <span class="k">nothing in common</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean isPowerOfTwo(int n) {',
        '    if (n <= 0) {',
        '        return false;',
        '    }',
        '    return (n & (n - 1)) == 0;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (-99 to 255)', type: 'int', lo: -99, hi: 255, value: 16 },
    ],
    presets: [
      { label: '16: a power of two', values: { n: 16 } },
      { label: '12: two 1 bits', values: { n: 12 } },
      { label: '1: the smallest power', values: { n: 1 } },
      { label: '0: no bits at all', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the lowest 1 of n, the bit that n - 1 switches off' },
      { tone: 'read', label: 'reading: bits being compared (in n - 1: the bits that changed)' },
      { tone: 'match', label: 'accepted: result bits that are 0, and at the end the single 1 of n' },
      { tone: 'bad', label: 'rejected: a 1 that survived, so n has more than one 1' },
      { label: 'columns 7..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 4,
    build,
  });
})();
