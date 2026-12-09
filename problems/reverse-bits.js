/* Reverse Bits: read bit i of n, place it at the mirrored column. Drawn with 8 columns; the real code uses 32. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');
  const TOP = W - 1;                                 /* 7 in the picture, 31 in the real code */

  function build({ n }, L) {
    const SHR = L('>>>', '>>');                        /* Python has one right shift; n is never negative here */
    const r = recorder(['Move one bit per round']);
    let res = 0;
    const readMarks = {}, resMarks = {};
    const views = (shifted, moved, marks, vars, hot) => [
      { type: 'grid', label: L('8-bit picture (columns 7..0); the real int has 32 columns', '8-bit picture (columns 7..0); the real code works on 32 columns'), colLabels: COLS,
        rowLabels: ['worth', 'n', `n\u00a0${SHR}\u00a0i`, 'bit\u00a0moved', 'res'],
        cells: [WORTH.map(String), bits(n), shifted == null ? BLANK : bits(shifted), moved == null ? BLANK : bits(moved), bits(res)],
        marks: { ...readMarks, ...resMarks, ...marks } },
      { type: 'vars', items: vars, hot: hot || [] },
    ];
    const none = { i: '–', bit: '–', '7 - i': '–', res: 0 };

    r.step({
      lines: [1, 2], views: views(null, null, {}, none),
      html: `<p><b>Goal:</b> write the bits of <b>${n}</b> in the opposite order: the rightmost bit becomes the leftmost, and so on.</p>`
        + `<p><b>The plan:</b> start with an empty result. Take the bits of <code>n</code> one at a time from the right, and drop each one into the mirrored column of the result.</p>`
        + `<p>The picture uses <b>8 columns</b> so it fits on the screen, so a bit from column i goes to column 7 - i. ${L('A real Java <code>int</code> has 32 columns: the code on the left', 'The problem gives a number of 32 columns: the code')} runs its loop <b>32 times</b> and uses 31 - i.</p>`,
    });
    const ex = n === 0 ? 5 : n;
    const m1 = {};
    bits(n).forEach((b, c) => { if (b === '1') m1['1,' + c] = 'read'; });
    r.step({
      lines: [1, 2], views: views(null, null, m1, none),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + (n === 0 ? `<p>Here n is 0, so every bit is 0.</p>` : '')
        + `<p>Row <code>n</code> is the input and row <code>res</code> is the result, all zeros for now. The two rows between them show the working of one round: <code>n ${SHR} i</code> (n slid to the right) and <code>bit moved</code> (the one bit after it is slid left to its new column).</p>`,
    });

    for (let i = 0; i < W; i++) {
      const shifted = n >>> i, bit = shifted & 1, to = TOP - i, moved = bit << to, before = res;
      const cFrom = W - 1 - i, cTo = W - 1 - to;      /* grid columns */
      const mA = { ['1,' + cFrom]: 'read', ['2,' + (W - 1)]: 'cur' };
      const mB = { ['3,' + cTo]: 'cur', ['4,' + cTo]: 'match' };
      const calcA = `<div class="calc">n ${SHR} ${i}&nbsp;&nbsp;= ${bs(shifted)}</div><div class="calc">${L('&nbsp;', '')}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;& 1 = ${bs(bit)} → bit = <b>${bit}</b></div>`;
      const calcB = `<div class="calc">bit &lt;&lt; ${to} = ${bs(moved)}</div><div class="calc">res&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= ${bs(before)} | ${bs(moved)} = <b>${bs(before | moved)}</b></div>`;
      if (i < 2) {
        r.step({
          lines: [3, 4], views: views(shifted, null, mA, { i, bit, '7 - i': to, res }, ['bit']),
          html: (i === 0
            ? `<p>Round i = 0: read the bit in column 0 of <code>n</code> (amber). Two operators do it. <code>${SHR}</code> (shift right) slides every bit <code>i</code> columns to the right; bits pushed past column 0 fall off and 0s come in on the left. With i = 0 nothing moves yet.</p>`
              + `<p>Then <code>&</code> (AND) works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p><div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div><p>The number 1 is 00000001, so <code>& 1</code> wipes every column except column 0 (blue).</p>`
            : `<p>Round i = 1: read the bit in column 1 of <code>n</code> (amber). <code>n ${SHR} 1</code> slides everything one column right, so that bit now sits in column 0 (blue), and <code>& 1</code> keeps only it. ${L('Java also has <code>>></code>, which can bring in 1s on the left when the number is negative; <code>>>></code> always brings in 0s, which is what we want for plain bits.', 'n is never negative here, so <code>>></code> always brings in 0s on the left, which is what we want for plain bits.')}</p>`)
            + calcA,
        });
        res = before | moved;
        resMarks['4,' + cTo] = 'match'; readMarks['1,' + cFrom] = 'done';
        r.step({
          lines: [5], views: views(shifted, moved, mB, { i, bit, '7 - i': to, res }, ['res']),
          html: (i === 0
            ? `<p>Now put that bit in the mirrored column, 7 - 0 = 7. <code>&lt;&lt;</code> (shift left) slides bits to the left and fills the right with 0s: <code>bit &lt;&lt; 7</code> moves the bit from column 0 to column 7 (blue).</p>`
              + `<p><code>|</code> (OR) works on each column by itself: the result bit is 1 when <b>at least one</b> of the bits is 1.</p><div class="calc">0 | 0 = 0&nbsp;&nbsp;&nbsp;0 | 1 = 1&nbsp;&nbsp;&nbsp;1 | 0 = 1&nbsp;&nbsp;&nbsp;1 | 1 = 1</div><p>So OR-ing with <code>res</code> drops the bit into its column and leaves every other column of <code>res</code> as it was.</p>`
            : `<p>Its mirrored column is 7 - 1 = 6. <code>bit &lt;&lt; 6</code> slides the bit up to column 6 (blue), and <code>|</code> drops it into <code>res</code> without disturbing the column already placed.</p>`)
            + calcB
            + `<p>Column ${to} of <code>res</code> is now final (green)${bit === 0 ? '. The bit was 0, so the column simply stays 0' : ''}.</p>`
            + (i === 1 ? `<p>From here on, both moves are shown in one step.</p>` : ''),
          answer: { label: 'res so far', text: bs(res) },
        });
      } else {
        res = before | moved;
        resMarks['4,' + cTo] = 'match';
        r.step({
          lines: [3, 4, 5], views: views(shifted, moved, { ...mA, ...mB }, { i, bit, '7 - i': to, res }, ['bit', 'res']),
          html: `<p>Round i = ${i}: slide <code>n</code> right by ${i} so its column ${i} (amber) lands in column 0, and keep only that bit: <b>${bit}</b>. Slide it left to the mirrored column 7 - ${i} = ${to} and OR it into <code>res</code>${bit === 0 ? '. It is a 0, so that column stays 0' : ''}.</p>`
            + calcA + calcB,
          answer: { label: 'res so far', text: bs(res) },
        });
        readMarks['1,' + cFrom] = 'done';
      }
    }

    r.step({
      lines: [7], views: views(null, null, {}, { i: '–', bit: '–', '7 - i': '–', res }), done: true,
      answer: { label: 'Reversed (8-bit picture)', text: `${bs(res)} = ${res}` },
      html: `<p><span class="eq">${bs(n)} read backwards is ${bs(res)}, which is ${sumOf(res)} = ${res}.</span></p>`
        + `<p>Why it is correct: each round copied the bit in column i of <code>n</code> into column 7 - i of <code>res</code>, so the first column became the last, the second became the second to last, and so on. The real code does the same 32 times with 31 - i, so there the bits land in the top columns of a 32-bit number.</p>`,
    });
    return r.finish();
  }

  const idea = shr => `Reverse the 32 bits of a number. There is no shortcut needed: read the bits one at a time from the right with <code>(n ${shr} i) &amp; 1</code> and write each into the mirrored column with <code>bit &lt;&lt; (31 - i)</code>. The picture shows an 8-bit version (7 - i); the real loop runs 32 times.`;
  const insight = read => `${read}<span class="k">read the bit in column i</span>
bit &lt;&lt; (31 - i)    <span class="k">move it to the mirrored column</span>
res | ...          <span class="k">drop it into res, keep the rest</span>
<span class="k">picture: 8 columns and 7 - i; real code: 32 columns and 31 - i</span>`;

  AlgoLab.register({
    id: 'reverse-bits',
    category: 'Bit Manipulation',
    title: 'Reverse Bits',
    subtitle: 'Bit i moves to the mirrored column',
    goal: 'Write the bits of a number in the opposite order.',
    complexity: 'O(32) = O(1) time · O(1) space',
    idea: both(idea('&gt;&gt;&gt;'), idea('&gt;&gt;')),
    insight: both(insight('(n &gt;&gt;&gt; i) &amp; 1      '), insight('(n &gt;&gt; i) &amp; 1       ')),
    code: {
      lang: 'Java',
      lines: [
        'static int reverseBits(int n) {',
        '    int res = 0;',
        '    for (int i = 0; i < 32; i++) {',
        '        int bit = (n >>> i) & 1;',
        '        res = res | (bit << (31 - i));',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (0 to 255, shown as 8 bits)', type: 'int', lo: 0, hi: 255, value: 19 },
    ],
    presets: [
      { label: '19 = 00010011', values: { n: 19 } },
      { label: '150 = 10010110', values: { n: 150 } },
      { label: '1: lowest bit only', values: { n: 1 } },
      { label: '0: all zeros', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the bit being moved this round' },
      { tone: 'read', label: 'reading: the column of n being read (in step 2: the 1 bits of n)' },
      { tone: 'match', label: 'result: columns of res that are final' },
      { tone: 'done', label: 'finished: columns of n already copied' },
      { label: '8 columns drawn; the real code handles 32 (loop runs 32 times, 31 - i)' },
    ],
    openAt: 4,
    build,
  });
})();
