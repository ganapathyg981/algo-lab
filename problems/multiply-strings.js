/* Multiply Strings: grade-school multiplication, digit by digit, into an array of result digits. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ num1, num2 }, L) {
    const SUM = L('sum', 'total'), DIV = L('/', '//');
    [num1, num2].forEach(s => {
      if (!/^\d+$/.test(s)) throw new Error('Use digits 0 to 9 only.');
      if (s.length > 1 && s[0] === '0') throw new Error('A number with more than one digit cannot start with 0.');
    });
    const r = recorder(['Multiply digit pairs', 'Build the answer']);
    const a = num1.split('').map(Number), b = num2.split('').map(Number);
    const m = a.length, n = b.length;
    let res = [];
    let product = '–', sum = '–';

    const views = (i, j, o = {}) => {
      const rm = { ...(o.resMarks || {}) }, ptr = {};
      if (i != null && j != null) { rm[i + j] = 'cur'; rm[i + j + 1] = 'cur'; ptr['i+j'] = i + j; ptr['i+j+1'] = i + j + 1; }
      return [
        { type: 'array', label: 'num1', items: a, marks: i == null ? {} : { [i]: 'read' }, pointers: { i } },
        { type: 'array', label: 'num2', items: b, marks: j == null ? {} : { [j]: 'read' }, pointers: { j } },
        { type: 'array', label: 'res: the digits of the answer', items: res.slice(), marks: rm, pointers: ptr, emptyText: '(not created yet)' },
        { type: 'vars', items: { 'a × b': product, [SUM]: sum }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(null, null),
      html: `<p><b>Goal:</b> multiply <b>${esc(num1)}</b> by <b>${esc(num2)}</b>. Both numbers arrive as text, and the answer must be text too.</p>`
        + `<p><b>The plan:</b> ${L('turning the text into an <code>int</code> and multiplying does not work, because the numbers may have hundreds of digits, far more than any number type can hold. So', 'the task does not allow turning a whole string into a number. (Python could do it, because its whole numbers can be any size, but in most languages hundreds of digits fit in no number type.) So')} multiply the way it is done on paper: take one digit from each number, multiply the two, and add that small product into the right place of ${L('an array', 'a list')} of result digits, carrying to the left when a place goes above 9.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the rows <code>num1</code> and <code>num2</code> show the two numbers one digit per cell, with positions (indices) counted from 0 on the left. The markers <code>i</code> and <code>j</code> will sit under the two digits being multiplied. The row <code>res</code> will hold the answer, one digit per cell, and two markers show the two cells each product is added into. The chips show the product of the two digits, <code>a × b</code>, and <code>${SUM}</code> for the current pair.</p>`,
    });

    if (num1 === '0' || num2 === '0') {
      r.step({
        phase: 1, lines: [2], views: views(null, null), done: true, answer: { label: 'Product', text: '0' },
        html: `<p>One of the numbers is 0. <span class="eq">Anything times 0 is 0, so return "0" straight away.</span></p><p>This check comes first because the digit-by-digit work would fill <code>res</code> with nothing but zeros, and the answer has to be the single digit 0.</p>`,
      });
      return r.finish();
    }

    res = Array(m + n).fill(0);
    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null, null),
      html: `<p>Neither number is 0, so the real work starts. <code>num1</code> has m = ${m} digit${m === 1 ? '' : 's'} and <code>num2</code> has n = ${n}. A product of the two never has more than m + n = ${m + n} digits (for example ${'9'.repeat(m)} × ${'9'.repeat(n)} = ${String(BigInt('9'.repeat(m)) * BigInt('9'.repeat(n)))}), so <code>res</code> gets ${m + n} cells, ${L('which Java fills with zeros', 'all holding 0: <code>[0] * (m + n)</code> makes a list of that many zeros')}.</p>`,
    });

    let pairs = 0;
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        const lo = i + j + 1, hi = i + j, oldLo = res[lo], oldHi = res[hi];
        product = a[i] * b[j];
        sum = product + oldLo;
        res[lo] = sum % 10;
        res[hi] += Math.floor(sum / 10);
        const first = pairs === 0;
        const calc = `<div class="calc">a × b = ${a[i]} × ${b[j]} = <b>${product}</b><br>${SUM} = ${product} + res[${lo}] = ${product} + ${oldLo} = <b>${sum}</b><br>res[${lo}] = ${sum} % 10 = <b>${res[lo]}</b><br>res[${hi}] = ${oldHi} + ${sum} ${DIV} 10 = ${oldHi} + ${Math.floor(sum / 10)} = <b>${res[hi]}</b></div>`;
        let text;
        if (first) {
          text = `<p>Start with the last digit of each number: ${a[i]} (index i = ${i}) and ${b[j]} (index j = ${j}). ${L(`<code>num1.charAt(i) - '0'</code> turns the character '${a[i]}' into the number ${a[i]}: characters are stored as codes, and the codes of '0' to '9' are in order, so subtracting the code of '0' leaves the digit's value.`, `<code>int(num1[i])</code> turns the one-character text "${a[i]}" into the number ${a[i]}.`)}</p>`
            + `<p>Where does the product go? The digits at i and j always land in cells <code>i + j</code> and <code>i + j + 1</code> of <code>res</code>: the ones part of the sum in cell ${lo}, and the tens part, the carry, in cell ${hi} to its left.</p>` + calc
            + `<p><code>% 10</code> keeps the last digit of the sum, and ${L('<code>/ 10</code> on whole numbers', '<code>// 10</code> (division that drops the fraction)')} keeps the rest.</p>`;
        } else {
          text = `<p>Multiply ${a[i]} (num1, index ${i}) by ${b[j]} (num2, index ${j}). Their cells are res[${lo}] and res[${hi}]. ${pairs === 1 ? `Cell ${lo} may already hold something from an earlier pair, so the product is added to it first. Then the last digit of the sum stays in cell ${lo} and the rest is carried into cell ${hi}.` : `Add the product to what cell ${lo} holds, keep the last digit there, and carry the rest into cell ${hi}.`}</p>` + calc;
        }
        if (res[hi] >= 10) text += `<p>res[${hi}] is now ${res[hi]}, more than one digit. That is fine for a moment: the very next pair uses it as its ones cell and splits it again.</p>`;
        r.step({
          routine: pairs >= 3 && j !== n - 1 && !(i === 0 && j === 0), recap: `${a[i]} × ${b[j]} = ${product}, plus ${oldLo} in res[${lo}]: res[${lo}] = ${res[lo]}, res[${hi}] = ${res[hi]}`,
          phase: 0, lines: [5, 6, 7, 8, 9, 10, 11], views: views(i, j, { hot: ['a × b', SUM] }),
          html: text + (j === n - 1 && i < m - 1 ? `<p>This starts a new row of the paper method: digit ${a[i]} of <code>num1</code> against every digit of <code>num2</code>, right to left.</p>` : ''),
        });
        pairs++;
      }
    }

    const lead = res[0] === 0 ? 1 : 0;
    const out = res.slice(lead).join('');
    const rm = {};
    res.forEach((_, k) => { rm[k] = k < lead ? 'dim' : 'match'; });
    product = '–'; sum = '–';
    r.step({
      phase: 1, lines: [14, 15, 16, 18], views: views(null, null, { resMarks: rm }), done: true, answer: { label: 'Product', text: out },
      html: `<p>All ${m * n} digit pair${m * n === 1 ? ' has' : 's have'} been added in, so <code>res</code> holds the digits of the answer. ${L('Glue them into text with a <code>StringBuilder</code>, Java\'s tool for building a string piece by piece. The test <code>sb.length() &gt; 0 || d != 0</code>', 'Glue them into text: <code>str(d)</code> turns each digit into text, the list <code>pieces</code> collects them, and <code>"".join(pieces)</code> joins them into one string. The test <code>pieces or d != 0</code> (an empty list counts as false)')} skips a 0 only while nothing has been written yet${lead ? `, which drops the unused 0 at the front` : `. Here the first cell is not 0, so nothing is skipped`}.</p>`
        + `<p><span class="eq">${esc(num1)} × ${esc(num2)} = ${out}.</span> This is correct because every digit of one number met every digit of the other exactly once, and each small product was added at the place value the two digits share.</p>`,
    });
    return r.finish();
  }

  const idea = why => `${why} Do what is done on paper: multiply every digit of one by every digit of the other. The product of the digits at positions <code>i</code> and <code>j</code> always belongs in result cells <code>i + j</code> and <code>i + j + 1</code>.`;
  const insight = (sum, div) => `res has m + n cells   <span class="k">a product never needs more digits</span>
${sum} = digit1 × digit2 + res[i + j + 1]
res[i + j + 1] = ${sum} % 10   <span class="k">ones stay</span>
res[i + j]    += ${sum} ${div} 10   <span class="k">carry moves left</span>`;

  AlgoLab.register({
    id: 'multiply-strings',
    category: 'Math & Geometry',
    title: 'Multiply Strings',
    subtitle: 'Paper multiplication: digit pair i, j lands in cells i+j and i+j+1',
    goal: 'Multiply two whole numbers that are given as text, and return the product as text.',
    complexity: 'O(m · n) time · O(m + n) space',
    idea: both(idea('Two numbers come as strings that may be far too long for any number type, so they cannot simply be converted and multiplied.'), idea('Two numbers come as strings, and the task does not allow converting a whole string to a number.')),
    insight: both(insight('sum', '/'), insight('total', '//')),

    code: {
      lang: 'Java',
      lines: [
        'static String multiply(String num1, String num2) {',
        '    if (num1.equals("0") || num2.equals("0")) return "0";',
        '    int m = num1.length(), n = num2.length();',
        '    int[] res = new int[m + n];',
        '    for (int i = m - 1; i >= 0; i--) {',
        '        for (int j = n - 1; j >= 0; j--) {',
        "            int a = num1.charAt(i) - '0';",
        "            int b = num2.charAt(j) - '0';",
        '            int sum = a * b + res[i + j + 1];',
        '            res[i + j + 1] = sum % 10;',
        '            res[i + j] += sum / 10;',
        '        }',
        '    }',
        '    StringBuilder sb = new StringBuilder();',
        '    for (int d : res) {',
        '        if (sb.length() > 0 || d != 0) sb.append(d);',
        '    }',
        '    return sb.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'num1', label: 'num1 (up to 4 digits)', type: 'text', max: 4, min: 1, value: '123' },
      { id: 'num2', label: 'num2 (up to 4 digits)', type: 'text', max: 4, min: 1, value: '456' },
    ],
    presets: [
      { label: '123 × 456', values: { num1: '123', num2: '456' } },
      { label: '99 × 99 (big carries)', values: { num1: '99', num2: '99' } },
      { label: '2 × 3 (leading zero)', values: { num1: '2', num2: '3' } },
      { label: '408 × 0', values: { num1: '408', num2: '0' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the two result cells being written' },
      { tone: 'read', label: 'being read: the two digits being multiplied' },
      { tone: 'match', label: 'accepted: digits of the final answer' },
      { tone: 'dim', label: 'ruled out: an unused leading zero' },
    ],
    openAt: 3,
    build,
  });
})();
