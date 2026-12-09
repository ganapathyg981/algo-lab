/* Valid Parentheses: a stack of open brackets waiting for their partner. */
(function () {
  const { recorder, esc } = AlgoLab;
  const OPEN_FOR = { ')': '(', ']': '[', '}': '{' };
  const CLOSE_LINE = { ')': 11, ']': 12, '}': 13 };

  function build({ s }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const chars = [...s];
    chars.forEach((c, k) => {
      if (!'()[]{}'.includes(c)) throw new Error(`Use only the brackets ( ) [ ] { }. Character ${k + 1} is "${c}".`);
    });
    const r = recorder(['Scan']);
    const stack = [];            /* indices into s of the open brackets still waiting */
    const paired = {};           /* index -> 'match' for brackets that found their partner */
    const b = c => `<b>${esc(c)}</b>`;

    const views = (i, c, extra, stackMarks) => [
      { type: 'array', label: 's', items: chars, marks: { ...paired, ...extra }, pointers: { i } },
      { type: 'vars',
        items: [['c', c ?? '–'], ['top of stack', stack.length ? chars[stack[stack.length - 1]] : 'none'], ['stack size', stack.length]],
        hot: c == null ? [] : ['c'] },
      { type: 'array', kind: 'stack', label: 'stack: open brackets waiting for their partner', items: stack.map(k => chars[k]),
        marks: stackMarks || {}, emptyText: '(empty)' },
    ];
    const fail = (lines, i, c, extra, html) => r.step({
      lines, views: views(i, c, extra), html, done: true, answer: { label: 'Valid', text: F },
    });

    r.step({
      lines: [2], views: views(null, null),
      html: `<p>Goal: decide whether every bracket in <b>${esc(s)}</b> is closed by the same kind of bracket, in the right order.</p><p>Plan: read left to right and push every opening bracket onto a <b>stack</b>, a pile where the last item put in is the first one taken out. For every closing bracket, pop the top and check that the two are the same kind.</p>`,
    });
    r.step({
      lines: [2], views: views(null, null),
      html: `<p>Reading the picture: the top row is the string <code>s</code>, where the pointer <b>i</b> will mark the character being read and the chip <b>c</b> shows it. Below is the <b>stack</b> of open brackets, newest on top. ${L('The <code>Deque</code> in the code is the Java class used as that stack.', 'In the code that stack is a plain Python list: <code>stack.append(c)</code> pushes onto its end, and <code>stack.pop()</code> takes the newest one back off.')} The chips <b>top of stack</b> and <b>stack size</b> describe it.</p>`,
    });

    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (!OPEN_FOR[c]) {
        stack.push(i);
        r.step({
          lines: [4, 5, 6, 7], views: views(i, c, { [i]: 'cur' }, { [stack.length - 1]: 'cur' }),
          html: `<p>${b(c)} opens a bracket. Push it. It now waits on top of the stack, because it must be closed before anything opened earlier.</p>`,
        });
        continue;
      }
      if (!stack.length) {
        fail([4, 5, 9], i, c, { [i]: 'bad' },
          `<p>${b(c)} closes a bracket, but <span class="no">the stack is empty</span>. Nothing is open, so this closer has no partner.</p><p>Return <code>${F}</code>.</p>`);
        return r.finish();
      }
      const top = stack[stack.length - 1], open = chars[top];
      r.step({
        lines: [4, 5, 9], views: views(i, c, { [i]: 'read', [top]: 'read' }, { [stack.length - 1]: 'read' }),
        html: `<p>${b(c)} closes a bracket. The stack is not empty, so there is something to close. It must close the most recent opener, which is the top of the stack: ${b(open)} from index ${top}.</p>`,
      });
      stack.pop();
      if (open === OPEN_FOR[c]) {
        paired[top] = paired[i] = 'match';
        r.step({
          lines: [10, 11, 12, 13], views: views(i, c),
          html: `<p>Pop ${b(open)} and compare it with ${b(c)}.</p><div class="calc">${esc(open)} ${esc(c)}  same kind</div><p><span class="eq">They form a pair.</span> Both are done, and ${stack.length ? `the opener before ${b(open)}, ${b(chars[stack[stack.length - 1]])}, is on top again` : 'the stack is now empty'}.</p>`,
        });
      } else {
        const lines = [10];
        for (let l = 11; l <= CLOSE_LINE[c]; l++) lines.push(l);
        fail(lines, i, c, { [i]: 'bad', [top]: 'bad' },
          `<p>${b(open)} has been popped off the stack, so ${stack.length ? `the stack now shows what is left, with ${b(chars[stack[stack.length - 1]])} on top` : 'the stack is now empty'}. Compare the popped ${b(open)} with ${b(c)}.</p><div class="calc">${esc(open)} ${esc(c)}  different kinds</div><p><span class="no">${b(open)} needed ${b({ '(': ')', '[': ']', '{': '}' }[open])} but got ${b(c)}.</span> The brackets cross each other, so the string is not valid. Return <code>${F}</code>.</p>`);
        return r.finish();
      }
    }

    if (!stack.length) {
      r.step({
        lines: [15], views: views(chars.length, null), done: true, answer: { label: 'Valid', text: T },
        html: `<p>The whole string is read and <span class="eq">the stack is empty</span>. Every opener found its partner in the right order. Return <code>${T}</code>.</p>`,
      });
    } else {
      const left = {}, sm = {};
      stack.forEach((k, d) => { left[k] = 'bad'; sm[d] = 'bad'; });
      r.step({
        lines: [15], views: views(chars.length, null, left, sm), done: true, answer: { label: 'Valid', text: F },
        html: `<p>The whole string is read, but <span class="no">the stack still holds ${stack.length} opener${stack.length === 1 ? '' : 's'}</span>. ${stack.length === 1 ? 'It was' : 'They were'} never closed. Return <code>${F}</code>.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'valid-parentheses',
    category: 'Stack',
    title: 'Valid Parentheses',
    subtitle: 'Match each closer with the most recent opener',
    goal: 'Decide whether every bracket in a string is closed by the same kind of bracket, in the right order.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Decide whether every bracket in a string is closed by the same kind of bracket, in the right order. Counting each kind is not enough: <code>([)]</code> has matching counts but the pairs cross. A stack remembers the order in which brackets were opened.',
    insight: `opener  <span class="k">→ push</span>
closer  <span class="k">→ stack empty: invalid</span>
        <span class="k">→ else pop, it must be the same kind</span>
end     <span class="k">→ valid only if the stack is empty</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean isValid(String s) {',
        '    Deque<Character> stack = new ArrayDeque<>();',
        '    for (int i = 0; i < s.length(); i++) {',
        '        char c = s.charAt(i);',
        "        if (c == '(' || c == '[' || c == '{') {",
        '            stack.push(c);',
        '            continue;',
        '        }',
        '        if (stack.isEmpty()) return false;',
        '        char open = stack.pop();',
        "        if (c == ')' && open != '(') return false;",
        "        if (c == ']' && open != '[') return false;",
        "        if (c == '}' && open != '{') return false;",
        '    }',
        '    return stack.isEmpty();',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Brackets (up to 12)', type: 'text', max: 12, min: 1, value: '{[()]}()' },
    ],
    presets: [
      { label: 'valid, nested', values: { s: '{[()]}()' } },
      { label: 'crossed pairs', values: { s: '([)]' } },
      { label: 'left open', values: { s: '(((' } },
      { label: 'closer with empty stack', values: { s: '())' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the opener being pushed' },
      { tone: 'read', label: 'comparing: a closer and the top of the stack it must match' },
      { tone: 'match', label: 'accepted: a matched pair' },
      { tone: 'bad', label: 'rejected: the bracket that makes the string invalid' },
    ],
    answerHint: 'The answer appears when the scan ends or fails.',
    openAt: 5,
    build,
  });
})();
