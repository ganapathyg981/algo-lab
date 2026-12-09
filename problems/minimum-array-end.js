/* Minimum Array End. Write n - 1 in binary into the 0-bits of x, lowest position first. */
(function () {
  const { recorder } = AlgoLab;
  const W = 8;
  const COLS = ['7', '6', '5', '4', '3', '2', '1', '0'];
  const bits = v => Array.from({ length: W }, (_, i) => String((v >> (W - 1 - i)) & 1));
  const bin = v => bits(v).join('');
  const nb = labels => labels.map(l => String(l).replace(/ /g, '\u00a0'));   /* row labels must not wrap */
  const places = v => { const p = []; for (let k = W - 1; k >= 0; k--) if ((v >> k) & 1) p.push(1 << k); return p.length ? p.join(' + ') : '0'; };

  function build({ n, x }, L) {
    const r = recorder(['Fill the 0-bits of x']);
    const arr = [x];
    for (let k = 1; k < n; k++) arr.push((arr[k - 1] + 1) | x);
    let ans = x, k = n - 1, bit = 1, pos = 0;
    const filled = {};                                     /* bit position -> true once a bit of k was written there */

    const views = (o = {}) => {
      const col = p => W - 1 - p;
      const m = {};
      for (let p = 0; p < W; p++) {
        if ((x >> p) & 1) { m['0,' + col(p)] = 'path'; m['3,' + col(p)] = 'path'; }
        if (filled[p]) m['3,' + col(p)] = 'match';
        if (o.final) m['3,' + col(p)] = 'match';
      }
      if (!o.final && !o.idle) { m['2,' + col(pos)] = 'cur'; if (!filled[pos] || o.curAns) m['3,' + col(pos)] = o.justFilled ? 'match' : 'cur'; }
      if (o.readK) m['1,' + col(0)] = 'read';
      const am = {};
      arr.forEach((_, rr) => { for (let p = 0; p < W; p++) if ((x >> p) & 1) am[rr + ',' + col(p)] = 'path'; });
      if (o.final) for (let c = 0; c < W; c++) am[(n - 1) + ',' + c] = 'match';
      return [
        { type: 'grid', label: 'what the code holds, as bits', cells: [bits(x), bits(k), bits(bit), bits(ans)],
          rowLabels: nb([`x = ${x}`, `k = ${k}`, `bit = ${bit}`, `ans = ${ans}`]), colLabels: COLS, marks: m },
        { type: 'grid', label: `the ${L('array', 'list')} the answer belongs to: the ${n} smallest number${n === 1 ? '' : 's'} that keep every 1 of x`, cells: arr.map(bits),
          rowLabels: nb(arr.map((v, i) => `nums[${i}] = ${v}`)), colLabels: COLS, marks: am },
        { type: 'vars', items: { n, x, k, bit, ans }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views({ idle: true }),
      html: `<p><b>Goal:</b> build a list of <b>${n}</b> number${n === 1 ? '' : 's'}, each larger than the one before, whose AND is exactly <b>${x}</b>, and make the last number as small as possible. Return that last number.</p>`
        + `<p><b>The plan:</b> counting up from ${x} one number at a time takes n steps, and n can be a hundred million. Every number in the list must keep all the 1s of x, so only the 0 positions of x are free, and the list simply counts 0, 1, 2, … in those free positions. The last number is x with <b>n − 1 = ${n - 1}</b> written into its 0 positions.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views({ idle: true }),
      html: `<p><b>Reading the picture:</b> each row is a number written in <b>bits</b>, the 0-or-1 switches a computer stores. From right to left the columns (bit 0 to bit 7) are worth 1, 2, 4, 8, 16, 32, 64 and 128; a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">x = ${x} is ${bin(x)}: ${places(x)} = <b>${x}</b></div>`
        + `<p><code>&amp;</code> is <b>AND</b>: column by column, the result is 1 only if every number has a 1 there (6 &amp; 3 = 110 &amp; 011 = 010). So for the AND to equal x, every number needs a 1 wherever x has one: the purple columns.</p>`
        + `<p>The lower table is the list the problem describes. Look at its columns that are not purple: going down the rows they count 0, 1, 2, … in binary. The code never builds this list; it builds the last row directly in <code>ans</code>, in the upper table.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views({ hot: ['ans', 'k', 'bit'] }),
      html: `<p>Set up. <code>ans</code> starts as x = ${x}. <code>k</code> = n − 1 = <b>${k}</b> (${bin(k)}) is the number still to be written into the free positions. <code>bit</code> = 1 has a single 1; it marks the column being looked at (blue), starting at column 0.</p>`
        + L(`<p><code>long</code> is a whole-number type with 64 bits instead of the 32 of <code>int</code>; the answer can be too big for an int.</p>`, `<p>A Python <code>int</code> grows to as many bits as it needs, so the answer always fits, however big it gets.</p>`)
        + (k === 0 ? `<p>k is 0: a list of one number is just x itself, so there is nothing to write.</p>` : ''),
    });

    const said = { test: false, or: false, shr: false, shl: false, skip: 0, zero: 0 };
    while (k > 0) {
      const testNote = said.test ? '' : `<p><code>ans &amp; bit</code> tests one column: <code>bit</code> has a 1 only in column ${pos}, so the AND wipes every other column and is 0 exactly when ans has a 0 there.</p>`;
      said.test = true;
      if ((ans & bit) !== 0) {
        const shlNote = said.shl ? '' : ` <code>&lt;&lt;= 1</code> is <b>shift left by one</b>: every bit moves one column left (001 becomes 010), so the marker steps to the next column.`;
        said.shl = true;
        said.skip++;
        r.step({
          lines: [5, 6, 10], views: views({ curAns: true, hot: ['bit'] }),
          html: `<p>k = ${k} still has bits to place. Column ${pos} of ans holds a <b>1</b>.</p>` + testNote
            + `<div class="calc">ans &amp; bit = ${bin(ans)} &amp; ${bin(bit)} = ${bin(ans & bit)} ≠ 0</div>`
            + `<p><span class="rd">This 1 belongs to x and must stay</span>, so nothing of k goes here. Skip it: <code>bit &lt;&lt;= 1</code> moves on to column ${pos + 1}.${shlNote}</p>`,
        });
        bit <<= 1; pos++;
        continue;
      }
      const kb = k & 1, oldAns = ans;
      if (kb === 1) ans |= bit;
      filled[pos] = true;
      const orNote = kb === 1 && !said.or ? `<p><code>|</code> is <b>OR</b>: column by column it writes 1 if either number has a 1 (100 | 010 = 110). OR with <code>bit</code> switches on that one column and leaves the rest alone.</p>` : '';
      if (kb === 1) said.or = true;
      r.step({
        lines: kb === 1 ? [5, 6, 7] : [5, 6, 7],
        views: views({ readK: true, justFilled: true, curAns: true, hot: kb === 1 ? ['ans'] : [] }),
        html: `<p>Column ${pos} of ans holds a <b>0</b>: a free position.</p>` + testNote
          + `<div class="calc">ans &amp; bit = ${bin(oldAns)} &amp; ${bin(bit)} = 00000000</div>`
          + `<p>It takes the next bit of k, its last one (amber). <code>k &amp; 1</code> keeps only column 0 of k = ${bin(k)}: <b>${kb}</b>.</p>`
          + (kb === 1
            ? orNote + `<div class="calc">ans |= bit: ${bin(oldAns)} | ${bin(bit)} = <b>${bin(ans)}</b> = ${ans}</div>`
            : `<p>That bit is 0, so the column stays 0${said.zero++ === 0 ? '. It still counts as filled (green): this free position has been used up' : ''}.</p>`),
      });
      const oldK = k, oldBit = bit;
      k >>= 1; bit <<= 1; pos++;
      const shrNote = said.shr ? '' : `<p><code>&gt;&gt;= 1</code> is <b>shift right by one</b>: every bit moves one column right and the last bit falls off (110 becomes 011). The bit of k just used is gone and the next one is now last.</p>`;
      said.shr = true;
      const shlNote2 = said.shl ? '' : `<p><code>&lt;&lt;= 1</code> is <b>shift left by one</b>: every bit moves one column left (001 becomes 010), so the marker steps to the next column.</p>`;
      said.shl = true;
      r.step({
        lines: [8, 10], views: views({ hot: ['k', 'bit'], idle: k === 0 }),
        html: `<p>Drop the used bit of k and move the marker one column left.</p>` + shrNote + shlNote2
          + `<div class="calc">k = ${bin(oldK)} &gt;&gt; 1 = <b>${bin(k)}</b> (${k}) &nbsp; bit = ${bin(oldBit)} &lt;&lt; 1 = <b>${bin(bit)}</b></div>`
          + (k === 0 ? `<p><span class="eq">k is 0: every bit of n − 1 has been placed</span>, so the loop ends.</p>` : ''),
      });
    }

    r.step({
      lines: [12], views: views({ final: true, hot: ['ans'] }), done: true, answer: { label: 'Smallest last element', text: ans },
      html: (n === 1 ? `<p>The loop never runs: with one number the list is just [${x}].</p>` : '')
        + `<p><span class="eq">The smallest possible last number is ${ans}</span> (${bin(ans)}), the last row of the lower table.</p>`
        + `<p>It is correct because every number in the list must keep all the 1s of x, the numbers that do so are x with 0, 1, 2, … written into its 0 positions, and the ${['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n]} of them is x with n − 1 = ${n - 1} written there. The first number being x itself makes the AND exactly ${x}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-array-end',
    category: 'Bit Manipulation',
    title: 'Minimum Array End',
    subtitle: 'Write n − 1 into the 0-bits of x',
    goal: 'Build n increasing numbers whose AND is x, and make the last one as small as possible.',
    complexity: 'O(log n + log x) time · O(1) space',
    idea: 'Find the smallest possible last element of a strictly increasing array of n positive integers whose AND is x. Stepping from one valid number to the next n − 1 times is too slow for large n. Every element must contain all the 1-bits of x, so only the 0-bits of x can vary, and the smallest choices count 0, 1, 2, … in those positions. The last element is x with the bits of n − 1 poured into its 0-bits, lowest first.',
    insight: `every element keeps the 1-bits of x   <span class="k">or the AND would lose them</span>
free positions = the 0-bits of x      <span class="k">they hold 0, 1, 2, …, n − 1</span>
answer = x with (n − 1) written into its 0-bits`,
    code: {
      lang: 'Java',
      lines: [
        'static long minEnd(int n, int x) {',
        '    long ans = x;',
        '    long k = n - 1;',
        '    long bit = 1;',
        '    while (k > 0) {',
        '        if ((ans & bit) == 0) {',
        '            if ((k & 1) == 1) ans |= bit;',
        '            k >>= 1;',
        '        }',
        '        bit <<= 1;',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (1 to 8)', type: 'int', lo: 1, hi: 8, value: 3 },
      { id: 'x', label: 'x (1 to 31)', type: 'int', lo: 1, hi: 31, value: 4 },
    ],
    presets: [
      { label: 'n = 3, x = 4', values: { n: 3, x: 4 } },
      { label: 'n = 6, x = 5', values: { n: 6, x: 5 } },
      { label: 'x is all 1s: n = 2, x = 7', values: { n: 2, x: 7 } },
      { label: 'one number', values: { n: 1, x: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the column under bit' },
      { tone: 'read', label: 'being read: the last bit of k, the next one to place' },
      { tone: 'match', label: 'accepted: a free column filled from k, and the final answer' },
      { tone: 'path', label: 'kept: the 1-bits of x, which every number must have' },
    ],
    openAt: 3,
    build,
  });
})();
