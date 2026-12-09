/* Divide Two Integers: no *, / or %. Subtract the divisor in chunks that are doubled with a left shift for as long as they fit. */
(function () {
  const { recorder, both } = AlgoLab;
  const MIN = -2147483648, MAX = 2147483647;

  function build({ dividend, divisor }, L) {
    const tf = v => L(v, v ? 'True' : 'False');     /* how each language writes a yes/no value */
    if (divisor === 0) throw new Error('divisor: dividing by 0 is not allowed.');
    const special = dividend === MIN && divisor === -1;
    if (!special && Math.abs(dividend) > 1000) throw new Error('dividend: keep it between -1000 and 1000 here. The one exception is -2147483648 with divisor -1, the overflow case.');

    const r = recorder(['Set up', 'Subtract in doubling chunks']);
    let a = null, b = null, negative = null, chunk = null, count = null, quotient = null;
    let ladder = [], taken = [];                     /* [chunk, count] pairs */
    let doubleSeen = 0, failSeen = 0, takeSeen = 0, roundSeen = 0;
    const show = x => x == null ? '–' : x;
    const names = list => Object.fromEntries(list.map(([, c], i) => ['×' + c, i]));
    const times = k => k === 1 ? 'one' : k === 2 ? 'two' : String(k);

    const views = (ladderMarks, hot, extra) => {
      const lad = extra ? [...ladder, extra] : ladder;
      return [
        { type: 'vars', items: { dividend, divisor, negative: negative == null ? '–' : tf(negative), a: show(a), b: show(b), chunk: show(chunk), count: show(count), quotient: show(quotient) }, hot: hot || [] },
        { type: 'array', label: 'chunks tried this round: b, doubled again and again (the tag under a chunk says how many b\'s it holds)', items: lad.map(x => x[0]), showIndex: false,
          marks: ladderMarks || {}, pointers: names(lad), emptyText: '(no chunk yet)' },
        { type: 'array', label: 'chunks subtracted from a so far (their tags add up to the quotient)', items: taken.map(x => x[0]), showIndex: false,
          marks: Object.fromEntries(taken.map((_, i) => [i, 'match'])), pointers: names(taken), emptyText: '(nothing subtracted yet)' },
      ];
    };
    const curMark = () => ({ [ladder.length - 1]: 'cur' });

    const A = Math.abs(dividend), B = Math.abs(divisor);
    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> work out <b>${dividend} ÷ ${divisor}</b> as a whole number, dropping any fraction, without using multiplication (<code>*</code>), division (<code>/</code>) or remainder (<code>%</code>).</p>`
        + `<p><b>The plan:</b> dividing means counting how many times the divisor can be subtracted. Subtracting it once at a time is the slow way: ${special ? 'a dividend of about 2 billion would need about 2 billion subtractions' : `${A} ÷ ${B} needs ${Math.floor(A / B)} subtraction${Math.floor(A / B) === 1 ? '' : 's'}, and a dividend of 2 billion would need up to 2 billion`}. The trick is to subtract big <b>chunks</b>: keep doubling the divisor (1, 2, 4, 8, … copies of it) while it still fits, subtract the biggest chunk, and repeat with what is left.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the chips are the variables. <code>a</code> is what is still left of the dividend, <code>b</code> is the divisor, <code>chunk</code> is the piece about to be subtracted, <code>count</code> says how many copies of <code>b</code> that chunk holds, and <code>quotient</code> (the result of a division) adds up the counts. The first row shows the chunk growing during one round; the second row collects every chunk that was subtracted. A dash means "not set yet".</p>`,
    });

    if (special) {
      r.step({
        lines: [2, 3], views: views(), done: true, answer: { label: 'Quotient', text: MAX },
        html: L(`<p><b>The overflow case.</b> An <code>int</code> in Java can only hold whole numbers from -2,147,483,648 (<code>Integer.MIN_VALUE</code>) to 2,147,483,647 (<code>Integer.MAX_VALUE</code>). The negative side reaches one further than the positive side.</p>`
          + `<div class="calc">-2147483648 ÷ -1 = 2147483648, one more than the largest int 2147483647</div>`
          + `<p>The true answer does not fit in an <code>int</code>. Storing a number that is too large is called <b>overflow</b>, and Java would silently turn it into a wrong value. <span class="eq">The problem says to return the largest int in this case: 2147483647.</span> This is the only pair of inputs whose answer does not fit, so the first lines of the code check for it and nothing else needs to run.</p>`,
          `<p><b>The overflow case.</b> The problem only allows 32-bit whole numbers: from -2,147,483,648 (<code>INT_MIN</code>) to 2,147,483,647 (<code>INT_MAX</code>). The negative side reaches one further than the positive side.</p>`
          + `<div class="calc">-2147483648 ÷ -1 = 2147483648, one more than INT_MAX = 2147483647</div>`
          + `<p>The true answer is outside the allowed range. A result that is too large for its storage is called <b>overflow</b>. A Python whole number never runs out of room, so Python itself would not mind, but the problem sets the 32-bit limit. <span class="eq">It says to return the largest allowed value in this case: 2147483647.</span> This is the only pair of inputs whose answer is out of range, so the first lines of the code check for it and nothing else needs to run.</p>`),
      });
      return r.finish();
    }

    negative = (dividend < 0) !== (divisor < 0);
    r.step({
      lines: [2, 4], views: views(null, ['negative']),
      html: `<p>Line 2 guards one special pair of inputs whose answer is ${L('too large to store', 'outside the 32-bit range the problem allows')} (see the "overflow" example). It does not apply to ${dividend} ÷ ${divisor}.</p>`
        + `<p>Next, work out the <b>sign</b> of the answer separately, so the rest can use plain positive numbers.</p>`
        + `<div class="calc">negative = (${dividend} &lt; 0) != (${divisor} &lt; 0) → ${tf(dividend < 0)} != ${tf(divisor < 0)} → <b>${tf(negative)}</b></div>`
        + `<p><code>!=</code> means "is different from". The answer is negative only when exactly one of the two numbers is negative, that is, when the two yes/no answers differ.</p>`,
    });
    a = A; b = B; quotient = 0;
    r.step({
      lines: [5, 6, 7], views: views(null, ['a', 'b', 'quotient']),
      html: `<p>Take the size of both numbers without their sign: <code>${L('Math.abs', 'abs')}</code> gives the absolute value, so <code>a = ${a}</code> and <code>b = ${b}</code>. The quotient starts at 0.</p>`
        + L(`<p>They are stored as <code>long</code>, a whole-number type with far more room than <code>int</code>, and <code>(long)</code> converts each number first. The reason is the same limit as on line 2: the most negative <code>int</code> has no positive partner that fits in an <code>int</code>, and a doubled chunk could also grow past the limit.</p>`,
          `<p>Nothing more is needed here. A Python whole number has no size limit, so even the most negative input has a positive partner, and a doubled chunk can never grow too large to store.</p>`),
    });

    while (a >= b) {
      roundSeen++;
      chunk = b; count = 1;
      ladder = [[chunk, count]];
      r.step({
        phase: 1, lines: [8, 9], views: views(curMark(), ['chunk', 'count']),
        html: (roundSeen === 1
          ? `<p><code>a = ${a}</code> is at least <code>b = ${b}</code>, so at least one more ${b} fits and the loop runs. Each round starts with the smallest chunk: one copy of <code>b</code>.</p>`
          : `<p><code>a = ${a}</code> is still at least <code>b = ${b}</code>, so another round starts. The chunk goes back to one copy of <code>b</code>.</p>`)
          + `<div class="calc">chunk = <b>${chunk}</b>, count = <b>1</b></div>`,
      });
      while (a >= chunk * 2) {
        doubleSeen++;
        const old = chunk;
        chunk *= 2; count *= 2;
        ladder.push([chunk, count]);
        r.step({
          lines: [10, 11, 12], views: views(curMark(), ['chunk', 'count']),
          routine: doubleSeen > 2, recap: `chunk doubled from ${old} to ${chunk} (count ${count})`,
          html: `<p>Would a chunk twice as big still fit into <code>a</code>?</p>`
            + `<div class="calc">chunk &lt;&lt; 1 = ${old} × 2 = <b>${chunk}</b>, a = ${a} &gt;= ${chunk} → <b>yes</b></div>`
            + (doubleSeen === 1
              ? `<p><code>&lt;&lt; 1</code> is a <b>left shift</b>. The computer stores a number as binary digits (0s and 1s); shifting moves them all one place to the left and writes a 0 at the end. That <b>doubles</b> the number, just as writing a 0 at the end of a decimal number makes it ten times larger. ${old} is <code>${old.toString(2)}</code> in binary and <code>${chunk.toString(2)}</code> is ${chunk}. Shifting is allowed even though <code>*</code> is not.</p>`
                + `<p>It fits, so both values are doubled. <code>chunk &lt;&lt;= 1</code> is short for <code>chunk = chunk &lt;&lt; 1</code>: the chunk becomes ${chunk}, and <code>count</code> becomes ${count}, because a chunk of ${chunk} holds ${times(count)} copies of ${b}.</p>`
              : `<p>It fits, so shift both one place to the left: the chunk doubles to ${chunk} and now holds <code>count = ${count}</code> copies of ${b}.</p>`),
        });
      }
      failSeen++;
      r.step({
        lines: [10], views: views({ ...curMark(), [ladder.length]: 'bad' }, ['chunk'], [chunk * 2, count * 2]),
        html: `<p>The chunk is ${chunk}${count > 1 ? ` (${count} copies of ${b})` : ''}. Try to double it${ladder.length > 1 ? ' once more' : ''}.</p>`
          + `<div class="calc">chunk &lt;&lt; 1 = ${chunk} × 2 = <b>${chunk * 2}</b>, a = ${a} &gt;= ${chunk * 2} → <b>no</b></div>`
          + `<p><span class="no">${chunk * 2} is larger than what is left (${a})</span>, so the doubling stops. `
          + (failSeen === 1 ? `<code>chunk = ${chunk}</code> is the biggest doubled chunk that fits, and it is worth ${times(count)} cop${count === 1 ? 'y' : 'ies'} of ${b}.</p>` : `The biggest chunk that fits is ${chunk}, worth ${count} × ${b}.</p>`),
      });
      takeSeen++;
      const oldA = a, oldQ = quotient;
      a -= chunk; quotient += count;
      taken.push([chunk, count]);
      r.step({
        lines: [14, 15], views: views(curMark(), ['a', 'quotient']),
        html: `<p>Subtract the chunk from <code>a</code> and add its count to the quotient.</p>`
          + `<div class="calc">a = ${oldA} - ${chunk} = <b>${a}</b>, quotient = ${oldQ} + ${count} = <b>${quotient}</b></div>`
          + (takeSeen === 1 ? `<p>One subtraction did the work of ${count} single subtraction${count === 1 ? '' : 's'} of ${b}. The chunk moves to the second row (green): it is part of the answer.</p>` : ''),
      });
    }
    chunk = null; count = null; ladder = [];
    const result = quotient === 0 ? 0 : negative ? -quotient : quotient;
    const sum = taken.map(x => x[0]).join(' + ');
    r.step({
      phase: 1, lines: [8, 17], views: views(null, ['quotient']), done: true, answer: { label: 'Quotient', text: result },
      html: (taken.length
        ? `<p><code>a = ${a}</code> is now smaller than <code>b = ${b}</code>, so no more ${b} fits and the loop stops.${a > 0 ? ` The ${a} left over is the remainder, which the problem says to drop.` : ''}</p>`
        : `<p><code>a = ${a}</code> is smaller than <code>b = ${b}</code> from the start, so not even one ${b} fits. The loop never runs and the quotient stays 0.</p>`)
        + `<div class="calc">${L(`negative ? -quotient : quotient → ${negative} ? ${-quotient || 0} : ${quotient}`, `-quotient if negative else quotient → ${-quotient || 0} if ${tf(negative)} else ${quotient}`)} → <b>${result}</b></div>`
        + `<p>${L('<code>x ? y : z</code> means "if x is true use y, otherwise z"', '<code>y if x else z</code> means "use y if x is true, otherwise z"')}${negative && quotient > 0 ? `; the answer is negative, so the sign is put back` : ''}${L(', and <code>(int)</code> turns the <code>long</code> back into an <code>int</code>', '')}. <span class="eq">Return ${result}.</span></p>`
        + (taken.length
          ? `<p>This is correct because the chunks taken out of ${A} were ${taken.length > 1 ? `${sum} = ${A - a}` : `${A - a}`}, which is exactly ${quotient} × ${b}, and what is left (${a}) is too small for another ${b}.${negative && a > 0 ? ` The fraction is dropped towards zero, so the answer is ${result}, not ${result - 1}.` : ''}</p>`
          : `<p>This is correct because ${A} is smaller than ${B}, so ${dividend} ÷ ${divisor} is a fraction between -1 and 1, and dropping the fraction leaves 0.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'divide-two-integers',
    category: 'Bit Manipulation',
    title: 'Divide Two Integers',
    subtitle: 'Subtract chunks that double with a left shift',
    goal: 'Divide one whole number by another without using multiplication, division or remainder.',
    complexity: 'O(log² n) time · O(1) space',
    idea: 'Divide two whole numbers, dropping the fraction, without <code>*</code>, <code>/</code> or <code>%</code>. Subtracting the divisor one copy at a time can take 2 billion steps. Instead double the divisor with a left shift (<code>&lt;&lt; 1</code>) while it still fits, subtract that big chunk, add the number of copies it holds to the answer, and repeat on what is left.',
    insight: (fn => both(fn('an int'), fn('32 bits')))(room => `<span class="k">x &lt;&lt; 1 = x doubled (binary digits move one place left)</span>
while a &gt;= b:  grow chunk = b, 2b, 4b, …  <span class="k">while the next one fits</span>
               a -= chunk,  quotient += count
<span class="k">overflow: -2147483648 ÷ -1 does not fit in ${room} → return 2147483647</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int divide(int dividend, int divisor) {',
        '    if (dividend == Integer.MIN_VALUE && divisor == -1)',
        '        return Integer.MAX_VALUE;    // the overflow case',
        '    boolean negative = (dividend < 0) != (divisor < 0);',
        '    long a = Math.abs((long) dividend);',
        '    long b = Math.abs((long) divisor);',
        '    long quotient = 0;',
        '    while (a >= b) {',
        '        long chunk = b, count = 1;',
        '        while (a >= (chunk << 1)) {',
        '            chunk <<= 1;    // double the chunk',
        '            count <<= 1;    // it holds twice as many b',
        '        }',
        '        a -= chunk;',
        '        quotient += count;',
        '    }',
        '    return (int) (negative ? -quotient : quotient);',
        '}',
      ],
    },
    inputs: [
      { id: 'dividend', label: 'dividend (-1000 to 1000)', type: 'int', lo: MIN, hi: MAX, value: 43 },
      { id: 'divisor', label: 'divisor (not 0)', type: 'int', lo: MIN, hi: MAX, value: 3 },
    ],
    presets: [
      { label: '43 ÷ 3', values: { dividend: 43, divisor: 3 } },
      { label: 'negative: -100 ÷ 7', values: { dividend: -100, divisor: 7 } },
      { label: 'smaller than the divisor: 3 ÷ 5', values: { dividend: 3, divisor: 5 } },
      { label: 'overflow: -2147483648 ÷ -1', values: { dividend: MIN, divisor: -1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the current chunk' },
      { tone: 'match', label: 'accepted: chunks subtracted, their counts make up the quotient' },
      { tone: 'bad', label: 'rejected: a doubled chunk that no longer fits' },
      { label: 'tag ×k under a chunk = it holds k copies of b' },
    ],
    openAt: 5,
    build,
  });
})();
