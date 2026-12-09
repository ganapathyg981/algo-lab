/* Single Number II: count the 1s in each bit column; a count that is not a multiple of 3 belongs to the single number. */
(function () {
  const { recorder } = AlgoLab;
  const W = 5, COLS = ['4', '3', '2', '1', '0'], WORTH = [16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';

  function build({ nums }, L) {
    const seen = new Map();
    nums.forEach(v => seen.set(v, (seen.get(v) || 0) + 1));
    const singles = [...seen].filter(([, c]) => c === 1), others = [...seen].filter(([, c]) => c !== 1);
    if (singles.length !== 1 || others.some(([, c]) => c !== 3)) throw new Error('Every number must appear exactly three times, except one number that appears once.');

    const n = nums.length, r = recorder(['Count each column']);
    const CNT = n + 1, RES = n + 2;                  /* grid rows: 0 = worth, 1..n = the numbers, then count and res */
    const counts = Array(W).fill('');                /* per grid column, filled as columns are counted */
    const decided = {};                              /* res cells already decided */
    let res = 0, i = null, count = null;
    const views = (marks, hot) => [
      { type: 'grid', label: 'each number written in bits (columns 4..0)', colLabels: COLS,
        rowLabels: ['worth', ...nums.map(String), 'count', 'res'],
        cells: [WORTH.map(String), ...nums.map(bits), counts.map(String), bits(res)],
        marks: { ...decided, ...marks } },
      { type: 'vars', items: { i: i == null ? '–' : i, count: count == null ? '–' : count, res }, hot: hot || [] },
    ];
    const colMarks = (c, tone) => { const m = {}; for (let k = 0; k < n; k++) m[(k + 1) + ',' + c] = tone; return m; };

    r.step({
      lines: [1, 2], views: views({}),
      html: `<p><b>Goal:</b> in the list ${nums.join(', ')} every number appears three times except one, which appears once. Find that one.</p>`
        + `<p><b>The plan:</b> counting how often each number appears needs a table that grows with the list. Instead, write the numbers in bits and count the 1s in each column. Three equal numbers add 0 or 3 to a column, so if a count is not a multiple of 3, the extra 1 comes from the single number.</p>`,
    });
    const big = nums.reduce((best, v) => (bs(v).split('1').length > bs(best).split('1').length ? v : best), nums[0]);
    const ex = big === 0 ? 5 : big, bigRow = nums.indexOf(big) + 1;
    const m1 = {};
    bits(big).forEach((b, c) => { if (b === '1') m1[bigRow + ',' + c] = 'read'; });
    r.step({
      lines: [1, 2], views: views(m1),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p>Each row is one number of the list${big === 0 ? '' : ` (the amber cells are the 1s of ${big})`}. Row <code>count</code> will hold how many 1s each column has, and row <code>res</code> is the answer being built, starting at 0. <code>i</code> is the column being counted. ${L('A Java <code>int</code> has 32 columns; only 5 are drawn because the rest are all 0 here.', 'The code works on 32 columns, the size of the numbers in this problem; only 5 are drawn because the rest are all 0 here.')}</p>`,
    });

    let saidShift = false, saidSet = false, saidSkip = false, saidMod = false;
    for (i = 0; i < W; i++) {
      const c = W - 1 - i;
      const col = nums.map(v => (v >> i) & 1);
      count = col.reduce((a, b) => a + b, 0);
      counts[c] = count;
      let html;
      if (!saidShift) {
        saidShift = true;
        const v = nums[0];
        html = `<p>Start with column i = ${i} (amber). To read one bit of a number <code>x</code>, the code uses two operators.</p>`
          + `<p><code>>></code> (shift right) slides every bit to the right: <code>x >> i</code> moves them i columns, so column i lands in column 0. Example: 00110 (6) >> 1 = 00011 (3).</p>`
          + `<p><code>&</code> (AND) compares two numbers column by column and gives 1 only where <b>both</b> have a 1. The number 1 is 00001, so <code>& 1</code> wipes everything except column 0. Example: 00011 & 00001 = 00001.</p>`
          + `<div class="calc">x = ${v}: (${bs(v)} >> ${i}) & 1 = ${bs(v >> i)} & 00001 = <b>${(v >> i) & 1}</b></div>`
          + `<p>So <code>(x >> i) & 1</code> is the bit of <code>x</code> in column i. Add it up for every number:</p>`
          + `<div class="calc">count = ${col.join(' + ')} = <b>${count}</b></div>`;
      } else {
        html = `<p>Next column, i = ${i} (amber). Go down the column and add up the bits, each one read with <code>(x >> ${i}) & 1</code>.</p>`
          + `<div class="calc">count = ${col.join(' + ')} = <b>${count}</b></div>`;
      }
      r.step({
        lines: [3, 4, 5, 6], views: views({ ...colMarks(c, 'read'), [CNT + ',' + c]: 'cur' }, ['i', 'count']), html,
        answer: { label: 'res so far', text: `${bs(res)} (${res})` },
      });

      const rem = count % 3, before = res;
      if (rem !== 0) res = res | (1 << i);
      decided[RES + ',' + c] = 'match';
      const calc = `<div class="calc">${count} % 3 = <b>${rem}</b></div>`;
      if (rem !== 0) {
        html = (saidSet
          ? `<p>Column ${i} has ${count} ones, not a multiple of 3, so the single number has a 1 here. Switch on column ${i} of <code>res</code>.</p>` + calc
          : `<p>${saidMod ? '' : '<code>%</code> gives the remainder after dividing. '}The triples together put a multiple of 3 into every column, so a remainder means one extra 1, and only the single number can supply it.</p>` + calc
            + `<p>So <code>res</code> needs a 1 in column ${i}. <code>&lt;&lt;</code> (shift left) slides bits to the left: <code>1 &lt;&lt; ${i}</code> is a lone 1 moved to column ${i}. Example: 00001 &lt;&lt; 2 = 00100. <code>|</code> (OR) gives 1 where <b>either</b> number has a 1, so it switches that column on and leaves the others alone. Example: 01000 | 00010 = 01010.</p>`)
          + `<div class="calc">res = ${bs(before)} | (1 &lt;&lt; ${i}) = ${bs(before)} | ${bs(1 << i)} = <b>${bs(res)}</b> (${res})</div>`;
        saidSet = true;
      } else {
        html = (saidSkip
          ? `<p>Column ${i} has ${count} ones, a multiple of 3, so the single number has a 0 here. <code>res</code> keeps its 0 in column ${i}.</p>` + calc
          : `<p>${saidMod ? '' : '<code>%</code> gives the remainder after dividing. '}Column ${i} has ${count} ones. ${count === 0 ? 'Zero counts as a multiple of 3' : 'That is a multiple of 3'}: every 1 here is explained by triples, so the single number has a 0 in this column.</p>` + calc
            + `<p>The <code>if</code> is skipped and <code>res</code> keeps its 0 in column ${i} (green means this bit of the answer is settled).</p>`);
        saidSkip = true;
      }
      saidMod = true;
      r.step({
        lines: rem !== 0 ? [8, 9] : [8], views: views({ ...colMarks(c, 'read'), [CNT + ',' + c]: 'cur' }, rem !== 0 ? ['res'] : []), html,
        answer: { label: 'res so far', text: `${bs(res)} (${res})` },
      });
      for (let k = 0; k < n; k++) decided[(k + 1) + ',' + c] = 'done';
      decided[CNT + ',' + c] = 'done';
    }

    i = null; count = null;
    const single = singles[0][0], sRow = nums.indexOf(single) + 1;
    const fin = {};
    for (let c = 0; c < W; c++) { fin[sRow + ',' + c] = 'match'; fin[RES + ',' + c] = 'match'; }
    r.step({
      lines: [3, 12], views: views(fin), done: true, answer: { label: 'Single number', text: res },
      html: `<p>The loop still visits columns 5 to 31, but every number here is below 32, so those columns hold only 0s: each count is 0 and nothing more is switched on. <span class="eq">res = ${bs(res)} = ${res}, the number that appears once.</span></p>`
        + L('', `<p>The two lines before <code>return</code> matter only for a negative answer. A Python <code>int</code> has no fixed width, so a 1 in column 31 would read as a huge positive number; <code>res -= 2**32</code> turns it back into the negative number it stands for. Here <code>res</code> is below <code>2**31</code>, so they do nothing.</p>`)
        + `<p>Why it is correct: in any column, each triple adds 0 or 3 ones, so the remainder after dividing by 3 is exactly the single number's bit, and <code>res</code> was built from those bits.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'single-number-ii',
    category: 'Bit Manipulation',
    title: 'Single Number II',
    subtitle: 'Count each bit column, keep count % 3',
    goal: 'Every number in the list appears three times except one. Find that one.',
    complexity: 'O(32 · n) time · O(1) space',
    idea: 'Every number appears three times except one. A table of how often each number appears costs extra memory, and the XOR trick from Single Number fails because three equal numbers do not cancel. Counting the 1s in each bit column works: triples add a multiple of 3, so the remainder is the single number\'s bit.',
    insight: `(x &gt;&gt; i) &amp; 1      <span class="k">the bit of x in column i</span>
count % 3 != 0    <span class="k">the single number has a 1 in column i</span>
res | (1 &lt;&lt; i)    <span class="k">switch on column i of res</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int singleNumber(int[] nums) {',
        '    int res = 0;',
        '    for (int i = 0; i < 32; i++) {',
        '        int count = 0;',
        '        for (int x : nums) {',
        '            count += (x >> i) & 1;',
        '        }',
        '        if (count % 3 != 0) {',
        '            res = res | (1 << i);',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 31, up to 7; triples plus one single)', type: 'ints', max: 7, min: 1, lo: 0, hi: 31, value: [2, 2, 3, 2] },
    ],
    presets: [
      { label: 'one triple', values: { nums: [2, 2, 3, 2] } },
      { label: 'two triples, mixed', values: { nums: [5, 9, 5, 12, 9, 5, 9] } },
      { label: 'single is 0', values: { nums: [7, 7, 0, 7] } },
      { label: 'one number only', values: { nums: [6] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the count of the current column' },
      { tone: 'read', label: 'reading: the bits of column i being added up (in step 2: the 1 bits of the example number)' },
      { tone: 'match', label: 'answer: bits of res that are settled, and at the end the single number' },
      { tone: 'done', label: 'finished: columns already counted' },
      { label: 'columns 4..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 3,
    build,
  });
})();
