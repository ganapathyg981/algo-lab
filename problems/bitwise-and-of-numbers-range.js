/* Bitwise AND of Numbers Range. Shift left and right down until they are equal: what is left is their common prefix. */
(function () {
  const { recorder } = AlgoLab;
  const W = 8;
  const COLS = ['7', '6', '5', '4', '3', '2', '1', '0'];
  const bits = v => Array.from({ length: W }, (_, i) => String((v >> (W - 1 - i)) & 1));
  const bin = v => bits(v).join('');
  const nb = labels => labels.map(l => String(l).replace(/ /g, '\u00a0'));   /* row labels must not wrap */
  const places = v => { const p = []; for (let k = W - 1; k >= 0; k--) if ((v >> k) & 1) p.push(1 << k); return p.length ? p.join(' + ') : '0'; };

  function build({ left: L, right: R }) {
    if (L > R) throw new Error('left must not be larger than right.');
    const r = recorder(['Drop bits until equal', 'Shift back']);
    const count = R - L + 1;
    const shown = count <= 8 ? Array.from({ length: count }, (_, k) => L + k) : [L, L + 1, null, R - 1, R];
    let left = L, right = R, shift = 0;
    const andRow = new Array(W).fill('');                  /* the answer row, filled in as columns are decided */

    /* o.curCol: bit position dropped this step; o.witness: number whose 0 kills that column; o.prefix: mark the common prefix */
    const views = (o = {}) => {
      const marks = {};
      const col = p => W - 1 - p;
      shown.forEach((v, rr) => {
        if (v == null) return;
        for (let p = 0; p < W; p++) {
          let t;
          if (o.prefix) t = p >= shift ? 'match' : 'dim';
          else if (o.curCol === p) t = v === o.witness ? 'read' : 'cur';
          else if (p < shift) t = 'dim';
          if (t) marks[rr + ',' + col(p)] = t;
        }
      });
      const ar = shown.length;
      for (let p = 0; p < W; p++) {
        if (o.prefix && andRow[col(p)] !== '') marks[ar + ',' + col(p)] = 'match';
        else if (o.curCol === p) marks[ar + ',' + col(p)] = 'cur';
      }
      const m2 = {};
      if (o.equal) for (let c = 0; c < W; c++) { m2['0,' + c] = 'match'; m2['1,' + c] = 'match'; }
      else if (o.diff) for (let c = 0; c < W; c++) if (bits(left)[c] !== bits(right)[c]) { m2['0,' + c] = 'read'; m2['1,' + c] = 'read'; }
      if (o.result) for (let c = 0; c < W; c++) m2['2,' + c] = 'match';
      return [
        { type: 'grid', label: count <= 8 ? 'every number in the range, as bits, and their AND' : 'the range as bits (the middle rows are not drawn), and the AND of all of it',
          cells: shown.map(v => v == null ? new Array(W).fill('⋮') : bits(v)).concat([andRow.slice()]),
          rowLabels: nb(shown.map(v => v == null ? '…' : String(v)).concat(['AND of all'])), colLabels: COLS, marks },
        { type: 'grid', label: 'what the code holds', cells: [bits(left), bits(right), o.result ? bits(o.value) : new Array(W).fill('')],
          rowLabels: nb([`left = ${left}`, `right = ${right}`, o.result ? `left << ${shift} = ${o.value}` : 'answer']), colLabels: COLS, marks: m2 },
        { type: 'vars', items: { left, right, shift }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> AND together every number from <b>${L}</b> to <b>${R}</b> (${count} number${count === 1 ? '' : 's'}) and return the result.</p>`
        + `<p><b>The plan:</b> AND-ing them one by one is too slow when the range holds billions of numbers. Only <code>left</code> and <code>right</code> are needed: the answer keeps the leading bits the two share and is 0 everywhere after that. Chop bits off the right end of both until they are equal to find that shared start.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> each row is a number written in <b>bits</b>, the 0-or-1 switches a computer stores. From right to left the columns (bit 0 to bit 7) are worth 1, 2, 4, 8, 16, 32, 64 and 128; a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${R} is ${bin(R)}: ${places(R)} = <b>${R}</b></div>`
        + `<p><code>&amp;</code> is <b>AND</b>: column by column it writes 1 only if <b>every</b> number has a 1 there. A single 0 in a column makes the result 0 in that column.</p><div class="calc">6 &amp; 3 = 110 &amp; 011 = 010 = 2</div>`
        + `<p>The top table is the range with its AND in the last row, filled in as columns are decided. The second table is all the code has: <code>left</code>, <code>right</code>, and later the answer. <code>shift</code> counts the bits chopped off.</p>`,
    });

    let rounds = 0;
    while (left !== right) {
      const p = shift;
      /* a number in the range with a 0 in column p: left itself, or the next number whose low bits roll over */
      const witness = ((L >> p) & 1) === 0 ? L : (((L >> p) + 1) << p);
      const ol = left, or_ = right;
      left >>= 1; right >>= 1; shift++;
      andRow[W - 1 - p] = '0';
      const visible = shown.includes(witness);
      r.step({
        phase: 0, lines: [3, 4, 5, 6], views: views({ curCol: p, witness, diff: left !== right, hot: ['left', 'right', 'shift'] }),
        html: `<p>left = ${ol} and right = ${or_} are different, so column ${p} of the range cannot survive: chop the last bit off both.</p>`
          + (rounds === 0
            ? `<p><code>&gt;&gt;= 1</code> is <b>shift right by one</b>: every bit moves one column to the right and the last bit falls off. It is like dropping the last digit of a decimal number.</p><div class="calc">6 &gt;&gt; 1 = 110 &gt;&gt; 1 = 011 = 3</div>`
            : '')
          + `<div class="calc">left = ${bin(ol)} &gt;&gt; 1 = <b>${bin(left)}</b> (${left}) &nbsp; right = ${bin(or_)} &gt;&gt; 1 = <b>${bin(right)}</b> (${right}) &nbsp; shift = <b>${shift}</b></div>`
          + `<p>Why column ${p} is 0 in the answer: ${rounds === 0 ? `counting from ${L} up to ${R} flips the last bit at every step, so the range holds both a 0 and a 1 there` : `${L} and ${R} differ somewhere in columns ${p} and up, so counting from ${L} up to ${R} passes a number with a 0 in column ${p}`}. ${visible ? `${witness} (amber) has a 0 in it` : `${witness} = ${bin(witness)}, one of the rows not drawn, has a 0 in it`}, and one 0 is enough to make the AND 0.</p>`
          + (left === right ? '' : `<p>Amber in the lower table: the columns where the shortened left and right still differ.</p>`),
      });
      rounds++;
    }

    for (let p = shift; p < W; p++) andRow[W - 1 - p] = String((L >> p) & 1);
    r.step({
      phase: 0, lines: [3], views: views({ prefix: true, equal: true, hot: ['left', 'right'] }),
      html: (rounds === 0
        ? `<p><span class="eq">left and right are equal from the start</span>: the range is the single number ${L}, and its AND is itself. No bits are chopped.</p>`
        : `<p><span class="eq">left and right are now equal: ${left} (${bin(left)}).</span> After chopping ${shift} bit${shift === 1 ? '' : 's'}, what remains is the leading part that ${L} and ${R} share.</p>`
          + `<p>Every number between them starts with the same bits too (green columns in the top table), so those columns have no 0 to spoil them and the AND copies them. The ${shift} chopped column${shift === 1 ? '' : 's'} on the right ${shift === 1 ? 'is' : 'are'} 0.</p>`),
    });

    const value = left << shift;
    r.step({
      phase: 1, lines: [8], views: views({ prefix: true, equal: true, result: true, value, hot: ['shift'] }),
      done: true, answer: { label: 'AND of the range', text: value },
      html: `<p>Put the shared bits back in their own columns. <code>&lt;&lt;</code> is <b>shift left</b>: every bit moves left and 0s enter on the right${shift === 0 ? ' (here by 0 places, so nothing moves)' : ''}.</p>`
        + `<div class="calc">${left} &lt;&lt; ${shift} = ${bin(left)} &lt;&lt; ${shift} = ${bin(value)} = <b>${value}</b></div>`
        + `<p><span class="eq">The AND of ${L}..${R} is ${value}.</span> ${shift === 0 ? 'It is correct because the range holds only this one number.' : 'It is correct because the shared leading bits are 1 or 0 in every number alike, and every column after them contains at least one 0 somewhere in the range.'}</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'bitwise-and-of-numbers-range',
    category: 'Bit Manipulation',
    title: 'Bitwise AND of Numbers Range',
    subtitle: 'Keep only the leading bits left and right share',
    goal: 'AND together every whole number from left to right and return the result.',
    complexity: 'O(1) time (at most 32 shifts) · O(1) space',
    idea: 'Return the AND of all numbers in [left, right]. AND-ing them one at a time can mean two billion operations. A column of the answer is 1 only if no number in the range has a 0 there, and that is true exactly for the leading bits that <code>left</code> and <code>right</code> have in common. Shift both right until they are equal, then shift the shared part back.',
    insight: `left != right   <span class="k">→ the last column has a 0 somewhere: drop it</span>
left == right   <span class="k">→ what remains is the common prefix</span>
answer = prefix &lt;&lt; (number of bits dropped)`,
    code: {
      lang: 'Java',
      lines: [
        'static int rangeBitwiseAnd(int left, int right) {',
        '    int shift = 0;',
        '    while (left != right) {',
        '        left >>= 1;',
        '        right >>= 1;',
        '        shift++;',
        '    }',
        '    return left << shift;',
        '}',
      ],
    },
    inputs: [
      { id: 'left', label: 'left (0 to 255)', type: 'int', lo: 0, hi: 255, value: 5 },
      { id: 'right', label: 'right (left to 255)', type: 'int', lo: 0, hi: 255, value: 7 },
    ],
    presets: [
      { label: '5 to 7', values: { left: 5, right: 7 } },
      { label: '26 to 30', values: { left: 26, right: 30 } },
      { label: 'one number', values: { left: 9, right: 9 } },
      { label: 'wide range: 3 to 200', values: { left: 3, right: 200 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the column being dropped' },
      { tone: 'read', label: 'being read: a 0 that makes this column 0 in the AND; columns where left and right still differ' },
      { tone: 'match', label: 'accepted: the shared leading bits, and the answer' },
      { tone: 'dim', label: 'ruled out: columns already dropped (0 in the answer)' },
    ],
    openAt: 2,
    build,
  });
})();
