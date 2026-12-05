/* Reverse Integer. Pop the last digit of x, push it onto rev; check for int overflow before each push. */
(function () {
  const { recorder } = AlgoLab;
  const MAX = 2147483647, MIN = -2147483648;
  const MAX10 = 214748364, MIN10 = -214748364;             /* Java: MAX / 10 and MIN / 10 (fraction dropped) */
  const neg = v => String(v).replace('-', '−');             /* a proper minus sign for display */

  function build({ x: x0 }) {
    if (!(x0 >= MIN && x0 <= MAX)) throw new Error('x must fit in an int: −2147483648 to 2147483647.');
    const r = recorder(['Pop and push digits']);
    const isNeg = x0 < 0;
    const digs = String(Math.abs(x0)).split('');
    const off = isNeg ? 1 : 0;
    const cells = (isNeg ? ['−'] : []).concat(digs);
    let x = x0, rev = 0, digit = null, popped = 0;

    const views = (o = {}) => {
      const xm = {};
      for (let k = 0; k < popped; k++) xm[off + digs.length - 1 - k] = 'done';
      if (o.cur) xm[off + digs.length - popped] = 'cur';
      const left = digs.length - popped;
      const rc = String(rev).replace('-', '−').split('');
      const rm = {};
      if (o.pushed) rm[rc.length - 1] = 'match';
      if (o.bad) rc.forEach((_, k) => { rm[k] = 'bad'; });
      if (o.final) rc.forEach((_, k) => { rm[k] = 'match'; });
      return [
        { type: 'array', label: 'digits of the input x (band = digits still in x)', items: cells, marks: xm,
          window: left > 0 && x0 !== 0 ? [0, off + left - 1] : undefined, showIndex: false },
        { type: 'array', label: 'rev (the reversed number so far)', items: rc, marks: rm, showIndex: false },
        { type: 'vars', items: [['x', neg(x)], ['digit', digit == null ? '–' : neg(digit)], ['rev', neg(rev)], ['MAX / 10', MAX10], ['MIN / 10', neg(MIN10)]], hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> write the digits of <b>${neg(x0)}</b> in the opposite order and return that number${isNeg ? ', keeping the minus sign' : ''}. If the result is too large for an <code>int</code>, return 0.</p>`
        + `<p><b>The plan:</b> take the last digit off <code>x</code> and attach it to the end of <code>rev</code>, again and again, using only arithmetic. Before each attach, check that <code>rev</code> will still fit. (This problem works on decimal digits, not on bits.)</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is the input, one digit per cell; the shaded band covers the digits still inside <code>x</code>. The second row is <code>rev</code>, built one digit at a time. The chips show <code>x</code>, the <code>digit</code> just taken, <code>rev</code>, and the two safety limits.</p>`
        + `<p>An <code>int</code> is stored in 32 bits, so it can only hold values from <code>MIN</code> = −2147483648 to <code>MAX</code> = 2147483647. The limits on the chips are those two with the last digit dropped.</p>`,
    });

    let checks = 0, pops = 0, pushes = 0, failed = false, saidNeg = false;
    while (x !== 0) {
      const before = x;
      digit = x % 10;                                      /* JS % and Java % both keep the sign of x */
      x = Math.trunc(x / 10);
      popped++;
      r.step({
        lines: [6, 7], views: views({ cur: false, hot: ['digit', 'x'] }).map((v, k) => k === 0 ? { ...v, marks: { ...v.marks, [off + digs.length - popped]: 'cur' } } : v),
        html: `<p><b>Pop</b> the last digit of x = ${neg(before)}.</p>`
          + `<div class="calc">digit = ${neg(before)} % 10 = <b>${neg(digit)}</b> &nbsp; x = ${neg(before)} / 10 = <b>${neg(x)}</b></div>`
          + (pops++ === 0
            ? `<p><code>%</code> gives the remainder of a division, and the remainder after dividing by 10 is the last digit. Dividing two <code>int</code> values drops the fraction, so <code>/ 10</code> removes that digit from x.</p>`
            : '')
          + (digit < 0 && !saidNeg ? (saidNeg = true, `<p>x is negative, and in Java the remainder keeps the sign of x, so the digit comes out as ${neg(digit)}. The division still just drops the last digit.</p>`) : '')
          + (x === 0 ? `<p>x is now 0: this was the last digit.</p>` : ''),
      });

      const tight = rev > MAX10 || rev < MIN10 || rev === MAX10 || rev === MIN10 || Math.abs(rev) >= 100000000;
      const over = rev > MAX10 || (rev === MAX10 && digit > 7);
      const under = rev < MIN10 || (rev === MIN10 && digit < -8);
      if (over || under) {
        failed = true;
        const why = over
          ? (rev > MAX10 ? `rev = ${rev} is larger than MAX / 10 = ${MAX10}, so rev * 10 would be at least ${(MAX10 + 1) * 10}, past MAX = ${MAX}.`
            : `rev equals MAX / 10 = ${MAX10}, so rev * 10 = 2147483640 and only a digit up to 7 still fits. The digit is ${digit}.`)
          : (rev < MIN10 ? `rev = ${neg(rev)} is below MIN / 10 = ${neg(MIN10)}, so rev * 10 would be at most ${neg((MIN10 - 1) * 10)}, past MIN = ${neg(MIN)}.`
            : `rev equals MIN / 10 = ${neg(MIN10)}, so rev * 10 = −2147483640 and only a digit down to −8 still fits. The digit is ${neg(digit)}.`);
        r.step({
          lines: [over ? (rev > MAX10 ? 8 : 9) : (rev < MIN10 ? 10 : 11)], views: views({ bad: true, hot: ['rev', over ? 'MAX / 10' : 'MIN / 10'] }),
          done: true, answer: { label: 'Reversed', text: '0 (does not fit in an int)' },
          html: `<p>Check before pushing ${neg(digit)}: will <code>rev * 10 + digit</code> still fit in an int?</p>`
            + `<p><span class="no">No.</span> ${why}</p>`
            + `<p>Java would not report an error here; the value would silently wrap around to a wrong number. So the method returns <b>0</b>, as the problem asks. The check ran before the multiplication, so nothing ever overflowed.</p>`,
        });
        break;
      }
      const first = checks++ === 0;
      const quiet = !tight && checks > 2;
      let detail;
      if (first) {
        detail = `<p>Before pushing, make sure <code>rev * 10 + digit</code> will still fit in an int. Going past MAX or MIN does not raise an error in Java; the number silently wraps around to a wrong value. The test must not overflow itself, so it compares <code>rev</code> with MAX / 10 = ${MAX10} (and MIN / 10 = ${neg(MIN10)}) instead of multiplying first.</p>`
          + `<div class="calc">${neg(MIN10)} &lt; rev = ${neg(rev)} &lt; ${MAX10} → rev * 10 + digit fits: <b>safe</b></div>`;
      } else if (rev === MAX10 || rev === MIN10) {
        detail = rev === MAX10
          ? `<p>The close call: rev = ${rev} is <b>exactly</b> MAX / 10. Then rev * 10 = 2147483640, and MAX = 2147483647 leaves room for a last digit of 7 or less.</p><div class="calc">digit = ${digit} ≤ 7 → <b>safe</b></div>`
          : `<p>The close call: rev = ${neg(rev)} is <b>exactly</b> MIN / 10. Then rev * 10 = −2147483640, and MIN = −2147483648 leaves room for a last digit of −8 or more.</p><div class="calc">digit = ${neg(digit)} ≥ −8 → <b>safe</b></div>`;
      } else if (tight) {
        detail = `<p>rev now has 9 digits, so this is the check that matters: one more digit makes a 10-digit number, the same length as MAX.</p>`
          + `<div class="calc">${neg(MIN10)} &lt; rev = ${neg(rev)} &lt; ${MAX10} → rev * 10 + digit stays inside the int range: <b>safe</b></div>`;
      } else {
        detail = `<p>Check before pushing ${neg(digit)}: rev = ${neg(rev)} is far inside the limits ${neg(MIN10)} and ${MAX10}.</p><div class="calc">rev * 10 + digit fits: <b>safe</b></div>`;
      }
      r.step({
        lines: [8, 9, 10, 11], views: views({ hot: ['rev', 'MAX / 10', 'MIN / 10'] }),
        routine: quiet || undefined, recap: quiet ? `overflow check passed: rev = ${neg(rev)} is far from the limits` : undefined,
        html: detail,
      });

      const oldRev = rev;
      rev = rev * 10 + digit;
      r.step({
        lines: [12], views: views({ pushed: true, hot: ['rev'] }),
        html: `<p><b>Push</b> the digit onto the end of rev.</p>`
          + `<div class="calc">rev = ${neg(oldRev)} * 10 + ${digit < 0 ? '(' + neg(digit) + ')' : digit} = <b>${neg(rev)}</b></div>`
          + (pushes++ === 0 ? `<p>Multiplying by 10 moves every digit of rev one place to the left and leaves a 0 at the end; adding the digit fills that place.</p>` : '')
          + (oldRev === 0 && digit === 0 ? `<p>The digit is 0 and rev is still 0, so nothing shows yet: a number cannot start with 0.</p>` : ''),
      });
    }

    if (!failed) {
      r.step({
        lines: [14], views: views({ final: true, hot: ['rev'] }), done: true, answer: { label: 'Reversed', text: neg(rev) },
        html: (x0 === 0 ? `<p>x is 0 from the start, so the loop never runs.</p>` : `<p>x is 0: every digit has been moved.</p>`)
          + `<p><span class="eq">${neg(x0)} reversed is ${neg(rev)}.</span> Each pop took the last digit of x and each push made it the next digit of rev, so the digits come out in the opposite order, and the check before every push kept rev inside the int range.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'reverse-integer',
    category: 'Bit Manipulation',
    title: 'Reverse Integer',
    subtitle: 'Pop the last digit, push it, watch for overflow',
    goal: 'Write the digits of a whole number in the opposite order. If the result is too big for an int, answer 0.',
    complexity: 'O(number of digits) time · O(1) space',
    idea: 'Reverse the decimal digits of a 32-bit integer; return 0 if the result does not fit in 32 bits. Converting to text and back needs extra memory and still has to deal with the sign and the limit. Arithmetic does it directly: <code>x % 10</code> pops the last digit, <code>rev * 10 + digit</code> pushes it, and one comparison against <code>MAX / 10</code> before each push catches overflow before it happens.',
    insight: `digit = x % 10;  x = x / 10          <span class="k">pop the last digit</span>
rev = rev * 10 + digit              <span class="k">push it</span>
rev &gt; 214748364                     <span class="k">→ rev * 10 is past MAX</span>
rev == 214748364 and digit &gt; 7     <span class="k">→ the digit pushes it past</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int reverse(int x) {',
        '    int MAX = Integer.MAX_VALUE;   //  2147483647',
        '    int MIN = Integer.MIN_VALUE;   // -2147483648',
        '    int rev = 0;',
        '    while (x != 0) {',
        '        int digit = x % 10;',
        '        x = x / 10;',
        '        if (rev > MAX / 10) return 0;',
        '        if (rev == MAX / 10 && digit > 7) return 0;',
        '        if (rev < MIN / 10) return 0;',
        '        if (rev == MIN / 10 && digit < -8) return 0;',
        '        rev = rev * 10 + digit;',
        '    }',
        '    return rev;',
        '}',
      ],
    },
    inputs: [
      { id: 'x', label: 'x (any int)', type: 'int', lo: MIN, hi: MAX, value: 123 },
    ],
    presets: [
      { label: '123', values: { x: 123 } },
      { label: 'negative, ends in 0', values: { x: -120 } },
      { label: 'overflows', values: { x: 1534236469 } },
      { label: 'just fits', values: { x: 1463847412 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the digit being popped off x' },
      { tone: 'match', label: 'accepted: the digit just pushed onto rev, and the final answer' },
      { tone: 'bad', label: 'rejected: rev would overflow the int range' },
      { tone: 'done', label: 'finished: digits already moved out of x' },
      { label: 'shaded band = digits still in x' },
    ],
    openAt: 2,
    build,
  });
})();
