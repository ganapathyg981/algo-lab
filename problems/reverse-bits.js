/* Reverse Bits: read bit i of n, place it at the mirrored column 31 - i. All 32 columns are drawn, 8 per row. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 32, TOP = W - 1, TWO32 = 4294967296;
  const ROWS = ['31..24', '23..16', '15..8', '7..0'];
  const u = x => x >>> 0;                                              /* the 32 bits as a plain non-negative number */
  const bs = x => u(x).toString(2).padStart(W, '0').replace(/(.{8})(?=.)/g, '$1 ');   /* 32 bits, a space between bytes */
  const cells = x => { const s = u(x).toString(2).padStart(W, '0'); return [0, 8, 16, 24].map(k => s.slice(k, k + 8).split('')); };
  const at = col => (3 - (col >> 3)) + ',' + (7 - (col & 7));          /* grid cell "row,col" of bit column col */

  function build({ n }, L) {
    const SHR = L('>>>', '>>');                        /* Python has one right shift; n is never negative here */
    const show = x => L(String(x | 0), String(u(x)));  /* a Java int is signed; a Python integer is not */
    const r = recorder(['Move one bit per round']);
    let res = 0;
    const nMarks = {}, resMarks = {};
    const views = (mN, mRes, vars, hot) => [
      { type: 'grid', label: 'n: its 32 bits, 8 columns per row', rowLabels: ROWS, cells: cells(n), marks: { ...nMarks, ...mN } },
      { type: 'grid', label: 'res: the reversed bits, same layout', rowLabels: ROWS, cells: cells(res), marks: { ...resMarks, ...mRes } },
      { type: 'vars', items: vars, hot: hot || [] },
    ];
    const chips = (i, bit, to) => ({ i, bit, '31 - i': to, res: show(res) });

    r.step({
      lines: [1, 2], views: views({}, {}, chips('–', '–', '–')),
      html: `<p><b>Goal:</b> the number <b>${n}</b> is stored as 32 <b>bits</b>, switches that are each 0 or 1. Write those 32 bits in the opposite order: the rightmost bit becomes the leftmost, and so on.</p>`
        + `<p><b>The plan:</b> start with <code>res = 0</code>. Take the bits of <code>n</code> one at a time from the right, and drop each one into the mirrored column of <code>res</code>: the bit in column i goes to column 31 - i.</p>`,
    });
    r.step({
      lines: [1, 2], views: views({}, {}, chips('–', '–', '–')),
      html: `<p><b>Reading the picture:</b> the 32 columns are numbered 31 down to 0. Column 0 is the rightmost bit; it is worth 1, and each column to its left is worth double.</p>`
        + `<p>32 cells do not fit on one line, so each grid shows 8 columns per row, and the label left of a row gives its column numbers from left to right. Read a grid row by row and you get the whole number:</p>`
        + `<div class="calc">n = ${bs(n)}</div>`
        + `<p>The top grid is <code>n</code>. The bottom grid is <code>res</code>, all zeros for now. The chips show the loop counter <code>i</code>, the bit just read, its target column <code>31 - i</code> and the value of <code>res</code>.</p>`,
    });

    let zeros = 0, ones = 0;
    for (let i = 0; i < W; i++) {
      const shifted = n >>> i, bit = shifted & 1, to = TOP - i, moved = u(bit << to), before = res;
      const calcA = `<div class="calc">n ${SHR} ${i} = ${bs(shifted)}</div><div class="calc">(n ${SHR} ${i}) & 1 → bit = <b>${bit}</b></div>`;
      const calcB = now => `<div class="calc">bit &lt;&lt; ${to} = ${bs(moved)}</div><div class="calc">res = ${bs(now)}</div>`;
      const sign = bit === 1 && i === 0
        ? L(`<p>Column 31 is special in a Java <code>int</code>: it is the <b>sign</b> column. With a 1 there, Java counts the value as negative, so <code>res</code> prints as ${show(moved)} (2147483648 - ${TWO32}). The bits are still exactly the ones in the grid.</p>`,
            `<p>Python integers have no fixed size and no sign column, so <code>res</code> is simply the number ${show(moved)}.</p>`)
        : '';
      if (i < 2) {
        r.step({
          lines: [3, 4], views: views({ [at(i)]: 'read' }, {}, chips(i, bit, to), ['bit']),
          html: (i === 0
            ? `<p>Round i = 0: read the bit in column 0 of <code>n</code> (amber). Two operators do it. <code>${SHR}</code> (shift right) slides every bit <code>i</code> columns to the right; bits pushed past column 0 fall off and 0s come in on the left. With i = 0 nothing moves yet.</p>`
              + `<p>Then <code>&</code> (AND) works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p><div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div><p>The number 1 has a 1 in column 0 and 0s everywhere else, so <code>& 1</code> wipes every column except column 0.</p>`
            : `<p>Round i = 1: read the bit in column 1 of <code>n</code> (amber). <code>n ${SHR} 1</code> slides everything one column right, so that bit now sits in column 0, and <code>& 1</code> keeps only it. ${L('Java also has <code>>></code>, which can bring in 1s on the left when the number is negative; <code>>>></code> always brings in 0s, which is what we want for plain bits.', 'n is never negative here, so <code>>></code> always brings in 0s on the left, which is what we want for plain bits.')}</p>`)
            + calcA,
        });
        res = u(before | moved);
        r.step({
          lines: [5], views: views({ [at(i)]: 'read' }, { [at(to)]: 'cur' }, chips(i, bit, to), ['res']),
          html: (i === 0
            ? `<p>Now put that bit in the mirrored column, 31 - 0 = 31. <code>&lt;&lt;</code> (shift left) slides bits to the left and fills the right with 0s: <code>bit &lt;&lt; 31</code> moves the bit from column 0 to column 31.</p>`
              + `<p><code>|</code> (OR) works on each column by itself: the result bit is 1 when <b>at least one</b> of the bits is 1.</p><div class="calc">0 | 0 = 0&nbsp;&nbsp;&nbsp;0 | 1 = 1&nbsp;&nbsp;&nbsp;1 | 0 = 1&nbsp;&nbsp;&nbsp;1 | 1 = 1</div><p>So OR-ing with <code>res</code> drops the bit into its column and leaves every other column of <code>res</code> as it was.</p>`
            : `<p>Its mirrored column is 31 - 1 = 30. <code>bit &lt;&lt; 30</code> slides the bit up to column 30, and <code>|</code> drops it into <code>res</code> without disturbing the column already placed.</p>`)
            + calcB(res)
            + `<p>Column ${to} of <code>res</code> (blue) now holds its final bit${bit === 0 ? '. The bit was 0, so the column simply stays 0' : ''}. Written columns turn green from the next step on.</p>`
            + sign
            + (i === 1 ? `<p>From here on, both moves are shown in one step.</p>` : ''),
          answer: { label: 'res so far', text: show(res) },
        });
      } else {
        res = u(before | moved);
        const repeat = bit === 0 && zeros >= 2 && i >= 3;
        r.step({
          lines: [3, 4, 5], views: views({ [at(i)]: 'read' }, { [at(to)]: 'cur' }, chips(i, bit, to), ['bit', 'res']),
          html: `<p>Round i = ${i}: slide <code>n</code> right by ${i} so its column ${i} (amber) lands in column 0, and keep only that bit: <b>${bit}</b>. Slide it left to the mirrored column 31 - ${i} = ${to} (blue) and OR it into <code>res</code>. `
            + (bit === 0 ? `It is a 0, so column ${to} stays 0 and <code>res</code> does not change.` : `It is a 1, so column ${to} of <code>res</code> becomes 1${ones === 0 ? ', the first 1 to arrive' : ''}.`) + `</p>`
            + calcA + calcB(res),
          answer: { label: 'res so far', text: show(res) },
          ...(repeat ? { routine: true, recap: 'a 0 bit of n: its mirrored column of res stays 0' } : {}),
        });
      }
      if (bit) ones++; else zeros++;
      nMarks[at(i)] = 'done'; resMarks[at(to)] = 'match';
    }

    const big = res >= 2147483648;
    r.step({
      lines: [7], views: views({}, {}, chips('–', '–', '–')), done: true,
      answer: { label: 'Reversed', text: show(res) },
      html: `<p><span class="eq">All 32 columns are copied. Read backwards, the bits of n are the bits of res:</span></p>`
        + `<div class="calc">n&nbsp;&nbsp; = ${bs(n)}</div><div class="calc">res = ${bs(res)}</div>`
        + (big
          ? L(`<p>As a plain binary number these bits are worth ${res}. Column 31 holds a 1, and that is the sign column of a Java <code>int</code>, so Java counts the value as ${res} - ${TWO32} and returns <b>${show(res)}</b>. The bits are exactly right; only the way Java prints them differs.</p>`,
              `<p>These bits are worth <b>${show(res)}</b>. Python integers have no fixed size and no sign column, so the result is this plain non-negative number, even though it is larger than 2147483647.</p>`)
          : `<p>These bits are worth <b>${show(res)}</b>, and that is what the function returns.</p>`)
        + `<p>Why it is correct: each round copied the bit in column i of <code>n</code> into column 31 - i of <code>res</code>, so the first column became the last, the second became the second to last, and so on for all 32.</p>`,
    });
    return r.finish();
  }

  const idea = (shr, tail) => `Reverse the 32 bits of a number. No trick is needed: read the bits one at a time from the right with <code>(n ${shr} i) &amp; 1</code> and write each into the mirrored column with <code>bit &lt;&lt; (31 - i)</code>. ${tail}`;
  const insight = read => `${read}<span class="k">read the bit in column i</span>
bit &lt;&lt; (31 - i)    <span class="k">move it to the mirrored column</span>
res | ...          <span class="k">drop it into res, keep the rest</span>
<span class="k">32 rounds, one per column: i = 0 .. 31</span>`;

  AlgoLab.register({
    id: 'reverse-bits',
    category: 'Bit Manipulation',
    title: 'Reverse Bits',
    subtitle: 'Bit i moves to the mirrored column',
    goal: 'Write the 32 bits of a number in the opposite order.',
    complexity: 'O(32) = O(1) time · O(1) space',
    idea: both(
      idea('&gt;&gt;&gt;', 'When the result has a 1 in column 31, a Java <code>int</code> prints it as a negative number; the bits are still right.'),
      idea('&gt;&gt;', 'Python integers have no fixed size, so the result is always a plain number from 0 to 4294967295.')),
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
      { id: 'n', label: 'n (0 to 2147483647)', type: 'int', lo: 0, hi: 2147483647, value: 43261596 },
    ],
    presets: [
      { label: '43261596: a typical number', values: { n: 43261596 } },
      { label: both('19: odd, so the result is negative', '19: odd, so the result is large'), values: { n: 19 } },
      { label: '1: lowest bit only', values: { n: 1 } },
      { label: '0: all zeros', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the column of res being written this round' },
      { tone: 'read', label: 'reading: the column of n being read this round' },
      { tone: 'match', label: 'result: columns of res already written, final' },
      { tone: 'done', label: 'finished: columns of n already copied' },
      { label: both('column 31 is the sign of an int: a 1 there makes Java print a negative number', 'Python integers have no sign column: res is never negative') },
    ],
    openAt: 13,
    build,
  });
})();
