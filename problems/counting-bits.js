/* Counting Bits: dp[i] = dp[i >> 1] + (i & 1). Reuse the count of i without its last bit. */
(function () {
  const { recorder } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ n }, L) {
    const r = recorder(['Fill dp']);
    const dp = Array(n + 1).fill('');
    const dpMarks = {};
    /* top = number shown in the first bit row (n during the opening, then i); half = i >> 1 or null */
    const views = (topLabel, top, half, gridMarks, i, extraDp, vars, hot) => [
      { type: 'grid', label: 'bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', topLabel, 'i\u00a0>>\u00a01'],
        cells: [WORTH.map(String), bits(top), half == null ? BLANK : bits(half)], marks: gridMarks },
      { type: 'array', label: 'dp: dp[k] = how many 1 bits the number k has', items: dp, showIndex: true,
        marks: { ...dpMarks, ...extraDp }, pointers: { i } },
      { type: 'vars', items: vars, hot: hot || [] },
    ];
    const none = { i: '–', 'i\u00a0>>\u00a01': '–', 'i & 1': '–' };
    const shiftMarks = () => { const m = {}; for (let c = 0; c < W - 1; c++) { m['1,' + c] = 'read'; m['2,' + (c + 1)] = 'read'; } return m; };

    r.step({
      lines: [1, 2], views: views('n', n, null, {}, null, {}, none),
      html: `<p><b>Goal:</b> for every number from 0 to <b>${n}</b>, count how many 1s it has when written in bits. The answer is a list of ${n + 1} counts.</p>`
        + `<p><b>The plan:</b> counting each number's bits from scratch repeats a lot of work. Instead, chop the last bit off a number: what remains is a smaller number whose count is already in the list. Look that count up and add the chopped bit back.</p>`,
    });
    const m1 = {};
    bits(n).forEach((b, c) => { if (b === '1') m1['1,' + c] = 'read'; });
    const ex = n === 0 ? 5 : n;
    r.step({
      lines: [1, 2], views: views('n', n, null, m1, null, {}, none),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}, so it has ${bs(ex).split('1').length - 1} one-bit${bs(ex).split('1').length === 2 ? '' : 's'}</div>`
        + `<p>The bit rows will show the current number <code>i</code> and <code>i >> 1</code>, which is <code>i</code> with its last bit chopped off. The row <code>dp</code> is the list of answers: box k will hold the count for the number k. A pointer (marker) <code>i</code> shows the box being filled.</p>`,
    });
    dp[0] = 0; dpMarks[0] = 'done';
    r.step({
      lines: [2], views: views('n', n, null, {}, null, { 0: 'match' }, none),
      html: `<p><code>${L(`new int[${n} + 1]`, `[0] * (${n} + 1)`)}</code> makes ${n + 1} boxes, numbered 0 to ${n}, all holding 0 (drawn empty until they are filled in). Box 0 is already right: the number 0 is ${bs(0)}, which has no 1s, so <code>dp[0] = 0</code>. This is the <b>base case</b>, the one answer known without any work, and every other answer builds on it.</p>`,
    });

    for (let i = 1; i <= n; i++) {
      const half = i >> 1, last = i & 1;
      const calc = `<div class="calc">i&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= ${bs(i)} (${i})</div><div class="calc">i >> 1 = ${bs(half)} (${half})</div>`;
      if (i <= 3) {
        r.step({
          lines: [3, 4], views: views('i', i, half, shiftMarks(), i, { [half]: 'read' }, { i, 'i\u00a0>>\u00a01': half, 'i & 1': '–' }, ['i\u00a0>>\u00a01']),
          html: (i === 1
            ? `<p>Start with i = 1. The operator <code>>></code> (shift right) slides every bit to the right: <code>i >> 1</code> moves each bit one column over. The bit in column 0 falls off the end and a 0 comes in on the left. Example: 00000110 (6) >> 1 = 00000011 (3). It is the same as halving and dropping the remainder.</p>`
            : `<p>i = ${i}. Slide its bits one column right: the amber bits of <code>i</code> land one column over and the last bit falls off.</p>`)
            + calc
            + `<p>The amber bits are exactly the number ${half}, and its count is already known: <code>dp[${half}] = ${dp[half]}</code> (amber box).</p>`,
        });
        dp[i] = dp[half] + last;
        r.step({
          lines: [4], views: views('i', i, half, { ['1,' + (W - 1)]: 'cur' }, i, { [half]: 'read', [i]: 'cur' }, { i, 'i\u00a0>>\u00a01': half, 'i & 1': last }, ['i & 1']),
          html: (i === 1
            ? `<p>Now the bit that fell off. The operator <code>&</code> (AND) works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1.</p><div class="calc">0 & 0 = 0&nbsp;&nbsp;&nbsp;0 & 1 = 0&nbsp;&nbsp;&nbsp;1 & 0 = 0&nbsp;&nbsp;&nbsp;1 & 1 = 1</div><p>The number 1 is 00000001, with a 1 only in column 0, so <code>i & 1</code> wipes every column except the last: it reads the last bit of <code>i</code> (blue).</p>`
            : `<p>The bit that fell off is the last bit of ${i} (blue): <code>${i} & 1</code>.</p>`)
            + `<div class="calc">${bs(i)} & 00000001 = ${bs(last)} → i & 1 = <b>${last}</b></div>`
            + `<div class="calc">dp[${i}] = dp[${half}] + ${last} = ${dp[half]} + ${last} = <b>${dp[i]}</b></div>`
            + (i === 3 ? `<p>From here on, both moves are shown in one step.</p>` : ''),
          answer: { label: 'dp so far', text: '[' + dp.filter(v => v !== '').join(', ') + ']' },
        });
      } else {
        dp[i] = dp[half] + last;
        r.step({
          lines: [3, 4], views: views('i', i, half, { ...shiftMarks(), ['1,' + (W - 1)]: 'cur' }, i, { [half]: 'read', [i]: 'cur' }, { i, 'i\u00a0>>\u00a01': half, 'i & 1': last }, ['i\u00a0>>\u00a01', 'i & 1']),
          html: `<p>i = ${i}. Chop off the last bit: <code>${i} >> 1 = ${half}</code>, and <code>dp[${half}] = ${dp[half]}</code> is already known (amber). The chopped bit is <code>${i} & 1 = ${last}</code> (blue)${last ? ', one more 1 to count' : ', so nothing is added'}.</p>`
            + calc
            + `<div class="calc">dp[${i}] = dp[${half}] + ${last} = ${dp[half]} + ${last} = <b>${dp[i]}</b></div>`,
          answer: { label: 'dp so far', text: '[' + dp.filter(v => v !== '').join(', ') + ']' },
        });
      }
      dpMarks[i] = 'done';
    }

    const all = {};
    dp.forEach((v, k) => { all[k] = 'match'; });
    r.step({
      lines: [6], views: views('n', n, null, {}, null, all, none), done: true, answer: { label: 'Counts for 0..' + n, text: '[' + dp.join(', ') + ']' },
      html: `<p><span class="eq">Every box is filled: [${dp.join(', ')}].</span></p>`
        + `<p>Why it is correct: a number's 1s are the 1s of the number without its last bit, plus the last bit itself. The shorter number is always smaller, so its box was filled earlier, and each answer costs one lookup and one addition.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'counting-bits',
    category: 'Bit Manipulation',
    title: 'Counting Bits',
    subtitle: 'dp[i] = dp[i >> 1] + (i & 1)',
    goal: 'For every number from 0 to n, count the 1s in its bits.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Return the number of 1 bits for every number from 0 to n. Counting each number separately checks up to 32 bits per number. A number without its last bit is a smaller number that was already counted, so each answer is one lookup plus the last bit.',
    insight: `i >> 1   <span class="k">i with its last bit chopped off (already counted)</span>
i &amp; 1    <span class="k">the last bit of i: 0 or 1</span>
dp[i] = dp[i &gt;&gt; 1] + (i &amp; 1)`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] countBits(int n) {',
        '    int[] dp = new int[n + 1];',
        '    for (int i = 1; i <= n; i++) {',
        '        dp[i] = dp[i >> 1] + (i & 1);',
        '    }',
        '    return dp;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (0 to 16)', type: 'int', lo: 0, hi: 16, value: 10 },
    ],
    presets: [
      { label: 'n = 10', values: { n: 10 } },
      { label: 'n = 5', values: { n: 5 } },
      { label: 'n = 16', values: { n: 16 } },
      { label: 'n = 0', values: { n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the last bit of i, and the dp box being filled' },
      { tone: 'read', label: 'reading: the bits kept by i >> 1, and the dp box looked up' },
      { tone: 'match', label: 'answer: a count that is known to be right' },
      { tone: 'done', label: 'finished: dp boxes already filled' },
      { label: 'columns 7..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 7,
    build,
  });
})();
