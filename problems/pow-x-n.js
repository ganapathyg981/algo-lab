/* Pow(x, n): fast power. Square x and halve the exponent; multiply into result when the exponent is odd. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ x, n }, L) {
    if (x === 0 && n < 0) throw new Error('0 cannot be raised to a negative power (it would divide by zero).');
    const r = recorder(['Set up', 'Square and halve']);
    const x0 = x, absN = Math.abs(n);
    const bits = absN.toString(2).split(''), B = bits.length;
    const fmt = v => (Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(6))));
    const par = v => (v < 0 || !Number.isInteger(v) ? `(${fmt(v)})` : fmt(v));
    let base = x0, cur = x0, exp = n, result = '–';
    const known = Array(B).fill(null);          /* known[k] = base^(2^k), filled as x is squared */
    const tone = {};                            /* k -> tone of the power slot */
    const bitTone = {};

    /* Slot k (bit k, counted from the right) is drawn at column B - 1 - k, so the rows line up like a written binary number. */
    const col = k => B - 1 - k;
    const views = (k, hot) => {
      const bm = {}, pm = {};
      Object.keys(bitTone).forEach(q => { bm[col(+q)] = bitTone[q]; });
      Object.keys(tone).forEach(q => { pm[col(+q)] = tone[q]; });
      return [
        { type: 'array', label: n < 0 ? `the exponent without its minus sign, ${absN}, in binary (read from the right)` : `the exponent ${absN} written in binary (read from the right)`, items: bits, marks: bm, pointers: { bit: k == null || k >= B ? null : col(k) }, showIndex: false },
        { type: 'array', label: `the powers x passes through, one under each binary digit`, showIndex: false, marks: pm,
          items: known.map((v, q) => `${par(base)}^${2 ** q} = ${v == null ? '?' : fmt(v)}`).reverse() },
        { type: 'vars', items: { x: fmt(cur), exp, result: result === '–' ? '–' : fmt(result) }, hot: hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> work out <b>${par(x0)} to the power ${n}</b>${n > 0 ? `, which means ${n} cop${n === 1 ? 'y' : 'ies'} of ${par(x0)} multiplied together` : ''}.</p>`
        + `<p><b>The plan:</b> multiplying one copy at a time takes as many steps as the exponent, far too slow when it is in the millions. The trick: squaring a number doubles its power in a single multiplication (x, x², x⁴, x⁸...). Any exponent is a sum of such doublings, and its binary form says which ones. So keep squaring <code>x</code>, keep halving the exponent, and multiply <code>x</code> into the result only when the exponent is odd.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is the exponent${n < 0 ? ' without its minus sign,' : ''} ${absN}${n < 0 ? ',' : ''} in binary, the 0-and-1 form in which the digits, from the right, stand for 1, 2, 4, 8 and so on. The marker <code>bit</code> will sit under the digit being checked. The row below has one cell per binary digit: the power that <code>x</code> holds when that digit is checked, filled in as <code>x</code> is squared. The chips show <code>x</code>, the remaining exponent <code>exp</code> and <code>result</code>.</p>`,
    });

    /* set-up */
    if (n < 0) {
      base = 1 / x0; cur = base; exp = absN; result = 1; known[0] = cur;
      r.step({
        phase: 0, lines: [2, 3, 4, 5, 7], views: views(null, ['x', 'exp', 'result']),
        html: `<p>The exponent ${n} is negative. A negative power means "one divided by the positive power": ${par(x0)}^${n} = 1 / ${par(x0)}^${absN} = (1/${par(x0)})^${absN}. So flip <code>x</code> to 1/${par(x0)} and make the exponent positive. After that the work is the same as for a positive exponent.</p>`
          + `<div class="calc">x = 1 / ${par(x0)} = <b>${fmt(cur)}</b>,  exp = <b>${exp}</b>,  result = 1</div>`
          + `<p>${L('<code>exp</code> is a <code>long</code>, a whole-number type with more room than <code>int</code>, because the most negative <code>int</code> has no positive twin that fits in an <code>int</code>.', '<code>exp</code> is a working copy of <code>n</code>. Python\'s whole numbers have no size limit, so flipping the sign is always safe.')} <code>result</code> starts at 1 because multiplying by 1 changes nothing.</p>`,
      });
    } else {
      result = 1; known[0] = cur;
      r.step({
        phase: 0, lines: [2, 3, 7], views: views(null, ['exp', 'result']),
        html: `<p>The exponent ${n} is not negative, so the <code>if</code> block is skipped. <code>exp</code> is a working copy of <code>n</code>, and <code>result</code> starts at 1 because multiplying by 1 changes nothing.</p>`
          + `<div class="calc">exp = <b>${exp}</b>,  result = <b>1</b></div>`
          + L(`<p><code>exp</code> is a <code>long</code>, a whole-number type with more room than <code>int</code>. It only matters for negative exponents, where the sign has to be flipped.</p>`, ''),
      });
    }

    let k = 0;
    while (exp > 0) {
      const odd = exp % 2 === 1;
      bitTone[k] = 'read';
      if (odd) {
        const old = result;
        result *= cur;
        tone[k] = 'match';
        r.step({
          phase: 1, lines: [8, 9], views: views(k, ['result']),
          html: `<p><code>exp</code> is ${exp}, an odd number: dividing by 2 leaves a remainder of 1, which is the same as saying its last binary digit is 1. So the power <code>x</code> holds right now, ${par(base)}^${2 ** k} = ${fmt(cur)}, is one of the pieces of the answer. Multiply it into <code>result</code>.</p>`
            + `<div class="calc">result = ${fmt(old)} × ${fmt(cur)} = <b>${fmt(result)}</b></div>`,
        });
      } else {
        tone[k] = 'dim';
        r.step({
          phase: 1, lines: [8, 9], views: views(k),
          html: `<p><code>exp</code> is ${exp}, an even number: dividing by 2 leaves a remainder of 0, which is the same as saying its last binary digit is 0. So the power <code>x</code> holds right now, ${par(base)}^${2 ** k} = ${fmt(cur)}, is <span class="rd">not a piece of the answer</span>. <code>result</code> stays ${fmt(result)}.</p>`
            + `<div class="calc">${exp} % 2 = 0, so nothing is multiplied</div>`,
        });
      }
      bitTone[k] = 'done';
      const oldX = cur, oldE = exp;
      cur *= cur;
      exp = Math.floor(exp / 2);
      if (k + 1 < B) { known[k + 1] = cur; tone[k + 1] = 'cur'; }
      r.step({
        phase: 1, lines: [10, 11], views: views(exp > 0 ? k + 1 : null, ['x', 'exp']),
        html: `<p>Get ready for the next binary digit. Squaring <code>x</code> doubles the power it holds, and halving <code>exp</code> throws away the binary digit just used${oldE % 2 === 1 && oldE > 1 ? ' (whole-number division drops the leftover half)' : ''}.</p>`
          + `<div class="calc">x = ${fmt(oldX)} × ${fmt(oldX)} = <b>${fmt(cur)}</b>${exp > 0 ? `  (that is ${par(base)}^${2 ** (k + 1)})` : ''},  exp = ${oldE} ${L('/', '//')} 2 = <b>${exp}</b></div>`
          + (exp === 0 ? `<p><code>exp</code> has reached 0, so this last square of <code>x</code> will never be used.</p>` : ''),
      });
      if (k + 1 < B) delete tone[k + 1];
      k++;
    }

    const used = [];
    for (let q = 0; q < B; q++) if (tone[q] === 'match') used.push(q);
    const sumText = used.map(q => 2 ** q).reverse().join(' + ');
    const prodText = used.map(q => fmt(known[q])).reverse().join(' × ');
    r.step({
      phase: 1, lines: [8, 13], views: views(null, ['result']), done: true, answer: { label: 'Result', text: fmt(result) },
      html: absN === 0
        ? `<p><code>exp</code> is 0, so the loop never runs and <code>result</code> is still 1. <span class="eq">${par(x0)}^0 = 1.</span></p><p>Why this is right: a power of 0 means "multiply no copies at all", which leaves the starting value 1.</p>`
        : `<p><code>exp</code> is 0: every binary digit has been used, so the loop ends. <span class="eq">${par(x0)}^${n} = ${fmt(result)}.</span></p>`
          + (used.length > 1 ? `<div class="calc">${absN} = ${sumText}, so ${par(base)}^${absN} = ${prodText} = <b>${fmt(result)}</b></div>` : `<div class="calc">${par(base)}^${absN} = <b>${fmt(result)}</b>, the one green cell</div>`)
          + `<p>Why this is right: the green cells are exactly the powers whose binary digit is 1, and their exponents add up to ${absN}. ${B < absN ? `It took ${B} rounds of the loop instead of ${absN} multiplications.` : 'For a tiny exponent this saves nothing, but the number of rounds only grows by one each time the exponent doubles.'}</p>`,
    });
    return r.finish();
  }

  const insight = div => `x^10 = x^8 × x^2      <span class="k">10 is 1010 in binary</span>
exp odd  <span class="k">→ result *= x</span>
always   <span class="k">→ x *= x, exp ${div} 2</span>
n &lt; 0    <span class="k">→ x = 1 / x, exp = -n</span>`;

  AlgoLab.register({
    id: 'pow-x-n',
    category: 'Math & Geometry',
    title: 'Pow(x, n)',
    subtitle: 'Square x and halve the exponent',
    goal: 'Raise a number x to a whole-number power n, without multiplying n times.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'Compute x to the power n. Multiplying x by itself n times is too slow when n is huge. Squaring doubles the power in one step, so x, x², x⁴, x⁸... are cheap to reach. The binary digits of n say which of these to multiply together. A negative n is handled by flipping x to 1/x first.',
    insight: both(insight('/='), insight('//=')),
    code: {
      lang: 'Java',
      lines: [
        'static double myPow(double x, int n) {',
        '    long exp = n;',
        '    if (exp < 0) {',
        '        x = 1 / x;',
        '        exp = -exp;',
        '    }',
        '    double result = 1;',
        '    while (exp > 0) {',
        '        if (exp % 2 == 1) result *= x;',
        '        x *= x;',
        '        exp /= 2;',
        '    }',
        '    return result;',
        '}',
      ],
    },
    inputs: [
      { id: 'x', label: 'x (-9 to 9)', type: 'int', lo: -9, hi: 9, value: 2 },
      { id: 'n', label: 'n (-12 to 12)', type: 'int', lo: -12, hi: 12, value: 10 },
    ],
    presets: [
      { label: '2 to the 10', values: { x: 2, n: 10 } },
      { label: 'negative n: 2 to the -2', values: { x: 2, n: -2 } },
      { label: '3 to the 5', values: { x: 3, n: 5 } },
      { label: 'n = 0', values: { x: 7, n: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the power x has just been squared into' },
      { tone: 'read', label: 'being read: the binary digit that decides whether to multiply' },
      { tone: 'match', label: 'accepted: a power multiplied into result' },
      { tone: 'done', label: 'finished: binary digits already used' },
      { tone: 'dim', label: 'ruled out: a power whose binary digit is 0' },
    ],
    openAt: 3,
    build,
  });
})();
