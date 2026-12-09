/* Sum of Two Integers. Add without + : XOR gives the column sums, AND shifted left gives the carries. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8;                                             /* the lowest 8 of an int's 32 bits are drawn */
  const COLS = ['7', '6', '5', '4', '3', '2', '1', '0'];
  const bits = v => Array.from({ length: W }, (_, i) => String((v >> (W - 1 - i)) & 1));
  const bin = v => bits(v).join('');
  const nb = labels => labels.map(l => String(l).replace(/ /g, '\u00a0'));   /* row labels must not wrap */
  const places = v => { const p = []; for (let k = W - 1; k >= 0; k--) if ((v >> k) & 1) p.push(1 << k); return p.length ? p.join(' + ') : '0'; };
  const BLANK = ['', '', '', '', '', '', '', ''];
  const colsOf = v => { const p = []; for (let k = W - 1; k >= 0; k--) if ((v >> k) & 1) p.push(k); return p; };
  const hid = v => v > 255 || v < -256;                   /* some of its bits lie outside the 8 columns drawn */
  const list = a => a.length === 1 ? `column ${a[0]}` : `columns ${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;

  function build({ a: a0, b: b0 }, L) {
    let a = a0 | 0, b = b0 | 0;
    const total = (a + b) | 0;
    const negative = a < 0 || b < 0;
    const r = recorder(['Add without +']);
    /* Python works on 32-bit patterns held as non-negative ints (a & MASK), so inside the loop it shows those values */
    let masked = false;
    const sh = v => (L.py && masked ? v >>> 0 : v);

    /* rows: and / carry / xor are null until computed in this round */
    const views = (st, tones, hot) => {
      const rows = [
        [`a = ${sh(a)}`, bits(a)],
        [`b = ${sh(b)}`, bits(b)],
        [st.and == null ? 'a & b' : `a & b = ${sh(st.and)}`, st.and == null ? BLANK : bits(st.and)],
        [st.carry == null ? 'carry' : `carry = ${sh(st.carry)}`, st.carry == null ? BLANK : bits(st.carry)],
        [st.xor == null ? 'a ^ b' : `a ^ b = ${sh(st.xor)}`, st.xor == null ? BLANK : bits(st.xor)],
      ];
      const marks = {};
      Object.entries(tones || {}).forEach(([rr, tone]) => { for (let c = 0; c < W; c++) marks[rr + ',' + c] = tone; });
      return [
        { type: 'grid', label: 'the numbers as bits (columns = bit positions, bit 0 on the right)', cells: rows.map(x => x[1]), rowLabels: nb(rows.map(x => x[0])), colLabels: COLS, marks },
        { type: 'vars', items: { a: sh(a), b: sh(b), carry: st.carry == null ? '–' : sh(st.carry) }, hot: hot || [] },
      ];
    };

    const worked = a >= 0 ? a : (b >= 0 ? b : 5);
    r.step({
      lines: [1, 2], views: views({}),
      html: `<p><b>Goal:</b> work out <b>${a} + ${b}</b> without using <code>+</code> or <code>-</code>.</p>`
        + `<p><b>The plan:</b> adding on paper does two jobs in every column: write a digit and pass a carry to the left. On bits, one operator does each job. XOR writes the column sums, AND finds where carries are born. Add the carries back the same way until there are none left.</p>`,
    });
    masked = true;
    r.step({
      lines: [1, 2], views: views({}),
      html: `<p><b>Reading the picture:</b> each row is one number written in <b>bits</b>, the 0-or-1 switches a computer stores. From right to left the columns (bit 0 to bit 7) are worth 1, 2, 4, 8, 16, 32, 64 and 128, and a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${worked} is ${bin(worked)}: ${places(worked)} = <b>${worked}</b></div>`
        + `<p>Rows <code>a</code> and <code>b</code> are the two numbers still to be added. The three rows below them are filled in each round. The chips show the values as ordinary numbers.</p>`
        + L(negative ? `<p>A Java <code>int</code> really has 32 bits; only the lowest 8 are drawn. A negative number is stored as the pattern reached by counting down from 0, like a car's mileage counter rolling back from 0000 to 9999: −1 is all 1s, −3 is …11111101. For a negative number every hidden bit to the left of the picture is 1. The adding rules below work on these patterns unchanged. Labels and chips always show the full 32-bit value.</p>` : '',
          negative
            ? `<p>A Python int has no fixed number of bits, and a negative number acts as if it had 1s going left forever, so a carry would never stop moving left. The code therefore works on 32 bits only: <code>a &amp; MASK</code> keeps the lowest 32 bits, and <code>MASK</code> is 32 ones. That turns a negative number into the pattern reached by counting down from 0, like a car's mileage counter rolling back from 0000 to 9999: −1 becomes 32 ones, −3 becomes …11111101.</p>`
              + `<p>Python shows such a pattern as a large positive number: ${[a, b].filter(v => v < 0).map(v => `${v} is now ${v >>> 0}`).join(' and ')}. Only the lowest 8 bits are drawn, and the hidden bits 8 to 31 of that pattern are all 1. The adding rules below work on these patterns unchanged. Labels and chips show the value Python holds.</p>`
            : `<p>The line <code>a, b = a &amp; MASK, b &amp; MASK</code> keeps only the lowest 32 bits of each number (<code>MASK</code> is 32 ones). Both numbers fit, so nothing changes here. It matters for negative numbers.</p>`),
    });

    let round = 0;
    const seen = { and: 0, shift: 0, xor: 0, move: 0 };
    while (b !== 0) {
      round++;
      const quiet = round > 2;
      const and = a & b, carry = and << 1, xor = a ^ b;
      const ac = colsOf(and);

      /* A: where are carries born? */
      r.step({
        lines: [3], views: views({ and }, { 0: 'read', 1: 'read', 2: 'match' }),
        html: `<p>Round ${round}: a = ${sh(a)} (${bin(a)}), b = ${sh(b)} (${bin(b)}). Find the columns where a carry is born.</p>`
          + (seen.and++ === 0
            ? `<p><code>&amp;</code> is <b>AND</b>. It looks at one column at a time and writes 1 only when <b>both</b> bits are 1.</p><div class="calc">6 &amp; 3 = 110 &amp; 011 = 010 = 2</div><p>In binary 1 + 1 = 10: write 0, carry 1. So a carry is born exactly in the columns where both rows hold a 1.</p>`
            : '')
          + (hid(a) || hid(b) ? `<p>Part of ${hid(a) && hid(b) ? 'a and b' : hid(a) ? 'a' : 'b'} now lies in the hidden columns left of the picture, which is why the label does not match the 8 bits drawn.</p>` : '')
          + `<div class="calc">a &amp; b = ${bin(a)} &amp; ${bin(b)} = <b>${bin(and)}</b></div>`
          + (and === 0 ? `<p><span class="eq">No column has two 1s</span>, so this round creates no carry.</p>` : `<p>Both rows hold a 1 in ${list(ac)}.</p>`),
      });

      /* B: a carry belongs one column to the left */
      const leaves = hid(carry);
      r.step({
        lines: [3], views: views({ and, carry }, { 2: 'read', 3: 'match' }, ['carry']),
        routine: (quiet && !leaves) || undefined, recap: quiet && !leaves ? `shifted the carries one column left: carry = ${bin(carry)}` : undefined,
        html: (seen.shift++ === 0
          ? `<p>A carry is added to the <b>next column on the left</b>. <code>&lt;&lt; 1</code> is <b>shift left by one</b>: every bit moves one column to the left and a 0 enters on the right.</p><div class="calc">3 &lt;&lt; 1 = 011 &lt;&lt; 1 = 110 = 6</div>${L('', '<p>Then <code>&amp; MASK</code> keeps the lowest 32 bits, so a carry pushed past bit 31 is dropped.</p>')}`
          : `<p>Move the carries one column left, to where they must be added.</p>`)
          + `<div class="calc">carry = ${L(`${bin(and)} &lt;&lt; 1`, `(${bin(and)} &lt;&lt; 1) &amp; MASK`)} = <b>${bin(carry)}</b>${leaves ? '' : ` = ${sh(carry)}`}</div>`
          + (leaves ? `<p>A carry bit moved out of column 7 into the hidden columns, left of the 8 bits drawn. It still exists: the full value is carry = ${sh(carry)}.</p>` : (and === 0 ? `<p>Shifting 0 still gives 0.</p>` : '')),
      });

      /* C: the column sums without carries */
      r.step({
        lines: [4], views: views({ and, carry, xor }, { 0: 'read', 1: 'read', 4: 'match' }, ['carry']),
        routine: quiet || undefined, recap: quiet ? `a ^ b = ${bin(xor)}` : undefined,
        html: (seen.xor++ === 0
          ? `<p>Now the digit of each column, ignoring carries. <code>^</code> is <b>XOR</b>: it writes 1 where the two bits <b>differ</b>, 0 where they are the same.</p><div class="calc">6 ^ 3 = 110 ^ 011 = 101 = 5</div><p>That is exactly one-column addition: 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1, and 1 + 1 writes 0 (its carry is already saved in the row above).</p>`
          : `<p>Add each column of a and b, ignoring carries: 1 where the bits differ.</p>`)
          + `<div class="calc">a ^ b = ${bin(a)} ^ ${bin(b)} = <b>${bin(xor)}</b></div>`,
      });

      /* D: a = partial sum, b = carries still to add */
      const oldA = a, oldB = b;
      a = xor; b = carry;
      let extra = 0;
      if (b !== 0 && (b & 0xFF) === 0) {                   /* the carry is outside the picture: finish the rounds in one go */
        while (b !== 0) { const c2 = (a & b) << 1; a ^= b; b = c2; extra++; }
        r.step({
          lines: [4, 5, 2], views: views({}, {}, ['a', 'b']),
          html: `<p>The 8 bits drawn are settled: ${bin(a)}. What is left of the carry is now in the hidden columns 8 to 31, where a still holds 1s. The same rounds go on there, ${extra} more in all: each one turns 1s of a into 0s and pushes the carry further left, until it ${L('drops off the left end of the 32-bit <code>int</code>', 'passes bit 31 and <code>&amp; MASK</code> drops it')}.</p>`
            + `<p><span class="eq">That leaves b = 0</span> and a = ${bin(a)} = <b>${sh(a)}</b>, so the loop ends.</p>`,
        });
        break;
      }
      const last = b === 0;
      r.step({
        lines: [4, 5, 2], views: views({}, {}, ['a', 'b']),
        routine: (quiet && !last) || undefined,
        recap: quiet && !last ? `a became ${bin(a)} (${sh(a)}), b became the carry ${bin(b)} (${sh(b)})` : undefined,
        html: `<p><code>a</code> takes the column sums and <code>b</code> takes the carries that still have to be added in.</p>`
          + `<div class="calc">a = <b>${sh(a)}</b> (${bin(a)}), b = <b>${sh(b)}</b> (${bin(b)})</div>`
          + (seen.move++ === 0 ? L(`<p>Nothing was lost: before, a + b was ${oldA} + ${oldB} = ${total}; now it is ${a} + ${b} = ${total}. The job is the same, with a smaller <code>b</code>.</p>`,
            sh(oldA) + sh(oldB) === sh(a) + sh(b)
              ? `<p>Nothing was lost: before, a + b was ${sh(oldA)} + ${sh(oldB)} = ${sh(oldA) + sh(oldB)}; now it is ${sh(a)} + ${sh(b)} = ${sh(a) + sh(b)}. The job is the same, with the carries moved into <code>b</code>.</p>`
              : `<p>Only one thing was dropped: a carry pushed past bit 31, which <code>&amp; MASK</code> cut off on purpose. In the 32 bits that are kept, a + b is still the same sum.</p>`) : '')
          + (last ? `<p><span class="eq">b is 0: no carry is left</span>, so the loop ends.</p>` : `<p>b is not 0, so go round again.</p>`),
      });
    }

    const loopA = a >>> 0;
    masked = false;
    r.step({
      lines: [7], done: true, answer: { label: 'Sum', text: a },
      views: views({}, { 0: 'match' }, ['a']),
      html: (round === 0 ? `<p>b is already 0, so the loop body never runs: adding 0 changes nothing.</p>` : '')
        + L('', a < 0
          ? `<p>The loop ended with a = ${loopA}, a 32-bit pattern whose top bit (bit 31) is 1. That bit marks a negative number, so <code>if a &gt; 0x7FFFFFFF</code> is true and <code>~(a ^ MASK)</code> turns the pattern back into the negative number ${a}.</p>`
          : `<p><code>a</code> is not above <code>0x7FFFFFFF</code>, so its top bit (bit 31) is 0: it is not a negative pattern and is returned as it is.</p>`)
        + `<p><span class="eq">${a0} + ${b0} = ${a}</span> (${bin(a)}). Every round kept a + b the same${L('', ' in the 32 bits that count')}: XOR added the columns and the shifted AND put the carries back. Once b is 0, a alone is the whole sum.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'sum-of-two-integers',
    category: 'Bit Manipulation',
    title: 'Sum of Two Integers',
    subtitle: 'XOR adds the columns, AND << 1 carries',
    goal: 'Add two whole numbers without using the + or - operators.',
    complexity: 'O(1) time (at most 32 rounds) · O(1) space',
    idea: 'Add two integers without <code>+</code> or <code>-</code>. Counting up one by one would take as many steps as the number is large. Binary addition splits into two bit operations: <code>a ^ b</code> is the sum of each column without carries, and <code>(a &amp; b) &lt;&lt; 1</code> is the carries, moved to the column they belong to. Repeat with those two numbers until no carry is left.',
    insight: `a ^ b          <span class="k">column sums, carries ignored</span>
(a &amp; b) &lt;&lt; 1   <span class="k">the carries, one column to the left</span>
a + b  ==  (a ^ b) + ((a &amp; b) &lt;&lt; 1)   <span class="k">repeat until the carry is 0</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int getSum(int a, int b) {',
        '    while (b != 0) {',
        '        int carry = (a & b) << 1;',
        '        a = a ^ b;',
        '        b = carry;',
        '    }',
        '    return a;',
        '}',
      ],
    },
    inputs: [
      { id: 'a', label: 'a (−60 to 60)', type: 'int', lo: -60, hi: 60, value: 9 },
      { id: 'b', label: 'b (−60 to 60)', type: 'int', lo: -60, hi: 60, value: 11 },
    ],
    presets: [
      { label: '9 + 11', values: { a: 9, b: 11 } },
      { label: 'carry ripples: 15 + 1', values: { a: 15, b: 1 } },
      { label: 'negative: -3 + 5', values: { a: -3, b: 5 } },
      { label: 'b is 0', values: { a: 7, b: 0 } },
    ],
    legend: [
      { tone: 'read', label: 'being read: the rows that go into the operation' },
      { tone: 'match', label: 'result: the row the operation produced, and the final sum' },
      { label: both('only the lowest 8 of the 32 bits of an int are drawn', 'only the lowest 8 of the 32 bits the code keeps are drawn') },
    ],
    openAt: 2,
    build,
  });
})();
