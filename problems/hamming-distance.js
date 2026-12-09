/* Hamming Distance: x ^ y has a 1 exactly where x and y differ; count those 1s by reading the last bit and shifting right. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ x, y }, L) {
    const r = recorder(['Mark the differences', 'Count the 1s']);
    const all = x ^ y;
    let diff = null, res = null;
    const counted = {};                              /* marks kept on rows x, y and x ^ y for columns already checked */
    const views = (showXor, marks, hot) => [
      { type: 'grid', label: 'x and y in bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', 'x', 'y', 'x ^ y', 'diff'],
        cells: [WORTH.map(String), bits(x), bits(y), showXor ? bits(all) : BLANK, diff == null ? BLANK : bits(diff)],
        marks: { ...counted, ...marks } },
      { type: 'vars', items: { x, y, diff: diff == null ? '–' : diff, res: res == null ? '–' : res }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(false, {}),
      html: `<p><b>Goal:</b> write <b>${x}</b> and <b>${y}</b> in bits and count the positions where one has a 0 and the other a 1. That count is called the Hamming distance.</p>`
        + `<p><b>The plan:</b> comparing the two numbers position by position needs a test for ${L('every one of the 32 bits', 'every bit position')}. Instead, one operation, XOR, builds a number with a 1 in exactly the positions where they differ. Then the answer is the number of 1s in it.</p>`,
    });
    const ex = x || y || 5, exRow = x ? 1 : y ? 2 : 0;
    const m1 = {};
    if (exRow) bits(ex).forEach((b, c) => { if (b === '1') m1[exRow + ',' + c] = 'read'; });
    r.step({
      lines: [1], views: views(false, m1),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p>Rows <code>x</code> and <code>y</code> are the two inputs${exRow ? ` (the amber cells are the 1s of ${ex})` : ''}. Row <code>x ^ y</code> will mark the columns where they differ, and row <code>diff</code> is the working copy the loop uses up. <code>res</code> is the count. ${L(`Only 8 of an <code>int</code>'s 32 columns are drawn; the rest are all 0 here.`, `Only 8 columns are drawn. A Python <code>int</code> grows to as many bits as it needs; every column further left is 0 here.`)}</p>`,
    });

    diff = all; res = 0;
    {
      const m = {};
      for (let c = 0; c < W; c++) { m['1,' + c] = 'read'; m['2,' + c] = 'read'; m['3,' + c] = 'cur'; }
      const dc = bits(all).indexOf('1'), sc = bits(all).indexOf('0');
      r.step({
        lines: [2, 3], views: views(true, m, ['diff', 'res']),
        html: `<p>The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
          + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>`
          + `<div class="calc">diff = ${bs(x)} ^ ${bs(y)} = <b>${bs(all)}</b> (${all})</div>`
          + `<p>${dc >= 0 ? `In column ${W - 1 - dc} the bits are ${bits(x)[dc]} and ${bits(y)[dc]}, different, so the result has a 1 there. ` : ''}${sc >= 0 ? `In column ${W - 1 - sc} they are ${bits(x)[sc]} and ${bits(y)[sc]}, the same, so the result has a 0. ` : ''}${all === 0 ? 'The two numbers are equal, so every column gives 0. ' : ''}<code>diff</code> starts as a copy of this row and <code>res</code> starts at 0.</p>`,
      });
    }

    let round = 0;
    const note = (col, last) => { const c = W - 1 - col; counted['3,' + c] = last ? 'match' : 'done'; if (last) { counted['1,' + c] = 'match'; counted['2,' + c] = 'match'; } };
    while (diff !== 0) {
      const col = round, c = W - 1 - col, last = diff & 1, before = diff;
      round++;
      const colM = { ['3,' + c]: 'cur', ['1,' + c]: 'read', ['2,' + c]: 'read' };
      if (round === 1) {
        res += last;
        r.step({
          phase: 1, lines: [4, 5], views: views(true, { ...colM, ['4,' + (W - 1)]: 'cur' }, ['res']),
          html: `<p><code>diff</code> is ${diff}, not 0, so it still holds at least one 1. The loop looks only at its <b>last</b> bit, column 0 (blue). The operator <code>&</code> (AND) gives 1 only in columns where <b>both</b> numbers have a 1. The number 1 is 00000001, so <code>diff & 1</code> wipes every column except the last.</p>`
            + `<div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div>`
            + `<div class="calc">diff & 1 = ${bs(diff)} & 00000001 = <b>${last}</b></div>`
            + `<div class="calc">res = ${res - last} + ${last} = <b>${res}</b></div>`
            + `<p>${last ? `It is 1: x and y differ in column 0 (${bits(x)[c]} against ${bits(y)[c]}), so that is one difference counted.` : `It is 0: x and y agree in column 0 (both ${bits(x)[c]}), so nothing is added.`}</p>`,
          answer: { label: 'Differences so far', text: res },
        });
        note(col, last);
        diff = diff >> 1;
        const m = {};
        for (let k = 0; k < W - 1; k++) m['4,' + (k + 1)] = 'read';
        r.step({
          lines: [6], views: views(true, m, ['diff']),
          html: `<p>Column 0 is dealt with, so throw it away. The operator <code>>></code> (shift right) slides every bit to the right: <code>diff >> 1</code> moves each bit one column over. The bit in column 0 falls off the end and a 0 comes in on the left.</p>`
            + `<div class="calc">diff = ${bs(before)} >> 1 = <b>${bs(diff)}</b> (${diff})</div>`
            + `<p>What was column 1 now sits in column 0, ready to be read by the same <code>& 1</code>. From here on, reading and shifting are shown in one step.</p>`,
        });
      } else {
        res += last;
        note(col, last);
        diff = diff >> 1;
        const m = { ...colM };
        delete m['3,' + c];
        for (let k = 0; k < W - 1; k++) m['4,' + (k + 1)] = 'read';
        r.step({
          lines: [4, 5, 6], views: views(true, { ...m, ['3,' + c]: 'cur' }, ['res', 'diff']),
          html: `<p>The bit that started in column ${col} (blue in row <code>x ^ y</code>) had reached the end of <code>diff</code>, so <code>diff & 1</code> reads it; row <code>diff</code> shows the bits after the shift that follows. ${last ? `It is 1: x has ${bits(x)[c]} and y has ${bits(y)[c]} there, a difference, so <code>res</code> goes up.` : `It is 0: x and y both have ${bits(x)[c]} there, so <code>res</code> stays.`}</p>`
            + `<div class="calc">diff & 1 = ${bs(before)} & 00000001 = <b>${last}</b> → res = ${res - last} + ${last} = <b>${res}</b></div>`
            + `<div class="calc">diff = ${bs(before)} >> 1 = <b>${bs(diff)}</b> (${diff})</div>`
            + (diff === 0 ? `<p><code>diff</code> is now 0: no 1s are left to find.</p>` : ''),
          answer: { label: 'Differences so far', text: res },
        });
      }
    }

    r.step({
      phase: 1, lines: [4, 8], views: views(true, {}), done: true, answer: { label: 'Hamming distance', text: res },
      html: (all === 0
        ? `<p><code>diff</code> is 0 from the start, so the loop never runs. <span class="eq">${x} and ${y} are the same number: the distance is 0.</span></p>`
        : `<p><code>diff</code> is 0, so the loop stops${round < W ? ` early: the columns to the left of column ${round - 1} held no 1s` : ''}. <span class="eq">${x} and ${y} differ in ${res} position${res === 1 ? '' : 's'} (green).</span></p>`)
        + `<p>Why it is correct: <code>x ^ y</code> has a 1 in exactly the columns where the two numbers differ, and the loop passed every 1 of it through column 0 once, adding it to <code>res</code>.</p>`,
    });
    return r.finish();
  }

  const idea = each => `The Hamming distance of two numbers is how many bit positions hold different values. Testing ${each} of both numbers is clumsy. <code>x ^ y</code> puts a 1 in exactly the positions that differ, so the task becomes counting the 1s of one number.`;

  AlgoLab.register({
    id: 'hamming-distance',
    category: 'Bit Manipulation',
    title: 'Hamming Distance',
    subtitle: 'x ^ y marks the differences, then count the 1s',
    goal: 'Count the bit positions where two numbers differ.',
    complexity: 'O(number of bits) time · O(1) space',
    idea: both(idea('each of the 32 positions'), idea('each position')),
    insight: `x ^ y       <span class="k">1 where the bits differ, 0 where they match</span>
diff &amp; 1    <span class="k">the last bit of diff</span>
diff &gt;&gt; 1   <span class="k">drop the last bit, the next one moves into its place</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int hammingDistance(int x, int y) {',
        '    int diff = x ^ y;',
        '    int res = 0;',
        '    while (diff != 0) {',
        '        res += diff & 1;',
        '        diff = diff >> 1;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'x', label: 'x (0 to 255)', type: 'int', lo: 0, hi: 255, value: 1 },
      { id: 'y', label: 'y (0 to 255)', type: 'int', lo: 0, hi: 255, value: 4 },
    ],
    presets: [
      { label: '1 and 4', values: { x: 1, y: 4 } },
      { label: '93 and 73', values: { x: 93, y: 73 } },
      { label: '0 and 255: all differ', values: { x: 0, y: 255 } },
      { label: '7 and 7: equal', values: { x: 7, y: 7 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the bit being checked now' },
      { tone: 'read', label: 'reading: the bits of x and y in that column, and the bits of diff that slide right' },
      { tone: 'match', label: 'answer: a column where x and y differ, already counted' },
      { tone: 'done', label: 'finished: a column checked that holds no difference' },
      { label: 'columns 7..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 3,
    build,
  });
})();
