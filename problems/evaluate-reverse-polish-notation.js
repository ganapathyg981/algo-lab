/* Evaluate Reverse Polish Notation: numbers wait on a stack until an operator uses the top two. */
(function () {
  const { recorder, esc } = AlgoLab;
  const OPS = ['+', '-', '*', '/'];
  const OP_LINE = { '+': 7, '-': 8, '*': 9, '/': 10 };
  const SIGN = { '+': '+', '-': '-', '*': '×', '/': '÷' };
  const apply = (t, a, b) => (t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));

  function build({ tokens }, L) {
    const toks = String(tokens).split(',').filter(Boolean);
    if (!toks.length) throw new Error('Enter at least one token, separated by commas.');
    if (toks.length > 13) throw new Error('Use at most 13 tokens.');
    /* Dry run first, so a broken expression shows a message instead of half a run. */
    const dry = [];
    toks.forEach((t, k) => {
      if (OPS.includes(t)) {
        if (dry.length < 2) throw new Error(`Token ${k + 1} is "${t}", but it needs two numbers before it.`);
        const y = dry.pop(), x = dry.pop();
        if (t === '/' && y === 0) throw new Error(`Token ${k + 1} would divide ${x} by 0.`);
        dry.push(apply(t, x, y));
      } else if (/^-?\d{1,3}$/.test(t)) dry.push(Number(t));
      else throw new Error(`Token ${k + 1} is "${t}". Use whole numbers from -999 to 999 and the signs + - * /.`);
    });
    if (dry.length !== 1) throw new Error(`This is not a complete expression: ${dry.length} numbers would be left over. Add operators or remove numbers.`);

    const r = recorder(['Evaluate']);
    const stack = [];
    const done = {};
    const p = x => (x < 0 ? `(${x})` : `${x}`);
    const bb = x => `<b>${esc(x)}</b>`;
    const views = (i, ab, stackMarks, hot) => [
      { type: 'array', label: 'tokens', items: toks, marks: { ...done, ...(i != null && i < toks.length ? { [i]: 'cur' } : {}) }, pointers: { t: i } },
      { type: 'vars',
        items: [['t', i == null || i >= toks.length ? '–' : toks[i]], ['a (left)', ab ? ab[0] : '–'], ['b (right)', ab ? ab[1] : '–'], ['stack size', stack.length]],
        hot: hot || [] },
      { type: 'array', kind: 'stack', label: 'stack: numbers waiting for an operator, newest on top', items: stack.slice(), marks: stackMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Goal: work out the value of <b>${esc(toks.join(' '))}</b>. It is written in <b>Reverse Polish Notation</b>, where an operator comes after the two numbers it works on, so <code>2 1 +</code> means 2 + 1. No brackets are ever needed.</p>`
        + `<p>Plan: read left to right. Push every number onto a <b>stack</b>, a pile where the last item put in is the first one taken out. An operator always applies to the two most recent values, so pop two, compute, and push the result back as a new number.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Reading the picture: the top row is the list of <b>tokens</b> (each number or sign is one token), and the pointer <b>t</b> marks the one being read. Below is the <b>stack</b> of numbers, newest on top. ${L('The <code>Deque</code> in the code is the Java class used as that stack.', 'In the code the stack is a plain list: <code>stack.append(x)</code> pushes a number on top and <code>stack.pop()</code> takes the top one off.')} The chips show the token <b>t</b>, the two numbers <b>a</b> and <b>b</b> an operator takes off the stack, and the <b>stack size</b>.</p>`,
    });

    let saidParse = false, saidContains = false, saidOrder = false, saidTrunc = false, opsShown = 0;
    toks.forEach((t, i) => {
      if (!OPS.includes(t)) {
        const n = stack.length;
        stack.push(Number(t));
        r.step({
          lines: [3, 4, 11, 12], views: views(i, null, { [n]: 'cur' }, ['t']),
          html: `<p>${bb(t)} is a number. It cannot be used yet, because its operator comes later, so push it onto the stack to wait.</p>`
            + (saidParse ? '' : `<p>Tokens arrive as text, so <code>${L('Integer.parseInt', 'int(t)')}</code> turns the text "${esc(t)}" into the number ${Number(t)}.</p>`),
        });
        saidParse = true;
      } else {
        const n = stack.length, y = stack[n - 1], x = stack[n - 2];
        r.step({
          lines: [3, 4, 5, 6], views: views(i, [x, y], { [n - 2]: 'read', [n - 1]: 'read' }, ['t', 'a (left)', 'b (right)']),
          html: `<p>${bb(t)} is an operator. It works on the two newest numbers, the top two of the stack: ${bb(x)} and ${bb(y)}.</p>`
            + (saidOrder
              ? `<p>The first pop is the right-hand number <code>b</code> = ${y}, the second is the left-hand number <code>a</code> = ${x}.</p>`
              : `<p>Order matters. The top, ${bb(y)}, was pushed last, so it is the <b>right-hand</b> number <code>b</code>. The one under it, ${bb(x)}, came first, so it is the <b>left-hand</b> number <code>a</code>. That is why the code pops <code>b</code> before <code>a</code>.</p>`)
            + (saidContains ? '' : `<p>On line 4, ${L('<code>"+-*/".contains(t)</code> asks whether the token is one of the four signs. A number such as <code>-11</code> is not, because the text "-11" does not appear inside "+-*/".', '<code>t in ("+", "-", "*", "/")</code> asks whether the token is one of the four signs. A number such as <code>-11</code> is not: the whole token must equal one of them.')}</p>`),
        });
        saidOrder = saidContains = true;
        stack.pop(); stack.pop();
        const v = apply(t, x, y);
        const inexact = t === '/' && x % y !== 0;
        stack.push(v);
        const lines = [];
        for (let l = 7; l <= OP_LINE[t]; l++) lines.push(l);
        r.step({
          lines, views: views(i, [x, y], { [stack.length - 1]: 'cur' }, ['t']),
          html: `<p>Both numbers are popped. Compute and push the result.</p><div class="calc">a ${SIGN[t]} b = ${p(x)} ${SIGN[t]} ${p(y)} = <b>${v}</b></div>`
            + (inexact
              ? (saidTrunc ? `<p>${x} ÷ ${y} is ${(x / y).toFixed(2)}, and the fraction is dropped: ${v}.</p>`
                : `<p>${x} ÷ ${y} is ${(x / y).toFixed(2)}, ${L('but dividing two <code>int</code> values in Java drops the fraction, moving toward zero.', 'and <code>a / b</code> keeps that fraction in Python. <code>int(...)</code> then drops it, moving toward zero.')} So the result is ${v}${v <= 0 && x / y < 0 ? `, not ${Math.floor(x / y)}` : ''}.</p>`)
              : '')
            + (opsShown ? `<p>${bb(v)} now stands in for <code>${esc(x)} ${esc(y)} ${esc(t)}</code>${stack.length > 1 ? `, on top of ${bb(stack[stack.length - 2])}` : ''}.</p>`
              : `<p>${bb(v)} replaces the two numbers on the stack. From now on it is just another number waiting for an operator, which is how a small result feeds a bigger calculation.</p>`),
        });
        if (inexact) saidTrunc = true;
        opsShown++;
      }
      done[i] = 'done';
    });

    const ans = stack[0];
    r.step({
      lines: [15], views: views(toks.length, null, { 0: 'match' }, []), done: true, answer: { label: 'Value', text: ans },
      html: `<p>Every token is read and exactly one number is left on the stack. ${L('Line 15', 'The last line')} pops it and returns it: <span class="eq">the value of the expression is ${bb(ans)}.</span></p>`
        + `<p>It is correct because each operator was applied to the two values written just before it, in the order they were written, which is exactly what Reverse Polish Notation means.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'evaluate-reverse-polish-notation',
    category: 'Stack',
    title: 'Evaluate Reverse Polish Notation',
    subtitle: 'Numbers wait on a stack until their operator arrives',
    goal: 'Work out the value of an arithmetic expression written with each operator after its two numbers.',
    complexity: 'O(n) time · O(n) space',
    idea: 'In Reverse Polish Notation, <code>2 1 + 3 *</code> means (2 + 1) × 3. An operator always applies to the two most recent values, and its result becomes a value itself. "Most recent first" is what a stack gives, so one pass with a stack evaluates the whole expression.',
    insight: `number    <span class="k">→ push</span>
operator  <span class="k">→ b = pop, a = pop, push (a op b)</span>
end       <span class="k">→ the one number left is the answer</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int evalRPN(String[] tokens) {',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (String t : tokens) {',
        '        if ("+-*/".contains(t)) {',
        '            int b = stack.pop();',
        '            int a = stack.pop();',
        '            if (t.equals("+")) stack.push(a + b);',
        '            else if (t.equals("-")) stack.push(a - b);',
        '            else if (t.equals("*")) stack.push(a * b);',
        '            else stack.push(a / b);',
        '        } else {',
        '            stack.push(Integer.parseInt(t));',
        '        }',
        '    }',
        '    return stack.pop();',
        '}',
      ],
    },
    inputs: [
      { id: 'tokens', label: 'Tokens, comma-separated (up to 13): numbers and + - * /', type: 'text', max: 48, min: 1, value: '2,1,+,3,*' },
    ],
    presets: [
      { label: '(2 + 1) × 3', values: { tokens: '2,1,+,3,*' } },
      { label: 'division inside', values: { tokens: '4,13,5,/,+' } },
      { label: 'long expression', values: { tokens: '10,6,9,3,+,-11,*,/,*,17,+,5,+' } },
      { label: 'negative division', values: { tokens: '-7,2,/' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the token being read and the number it pushes' },
      { tone: 'read', label: 'reading: the two numbers an operator takes' },
      { tone: 'match', label: 'accepted: the final value' },
      { tone: 'done', label: 'finished: tokens already read' },
    ],
    answerHint: 'The value appears after the last token.',
    openAt: 5,
    build,
  });
})();
