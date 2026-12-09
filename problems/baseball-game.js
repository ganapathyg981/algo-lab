/* Baseball Game: a stack of scores; each operation looks only at the newest ones. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ ops }, L) {
    const toks = String(ops).split(',').filter(Boolean);
    if (!toks.length) throw new Error('Enter at least one operation, separated by commas.');
    if (toks.length > 10) throw new Error('Use at most 10 operations.');
    /* Check the whole list first, so a bad input shows a message instead of half a run. */
    let depth = 0;
    toks.forEach((t, k) => {
      if (t === '+') { if (depth < 2) throw new Error(`Operation ${k + 1} is "+", which needs two earlier scores on the record.`); depth++; }
      else if (t === 'D') { if (depth < 1) throw new Error(`Operation ${k + 1} is "D", which needs one earlier score on the record.`); depth++; }
      else if (t === 'C') { if (depth < 1) throw new Error(`Operation ${k + 1} is "C", but there is no score to cancel.`); depth--; }
      else if (/^-?\d{1,2}$/.test(t)) depth++;
      else throw new Error(`Operation ${k + 1} is "${t}". Use a whole number from -99 to 99, or +, D, C.`);
    });

    const r = recorder(['Record', 'Total']);
    const stack = [];
    const done = {};                                   /* index in ops -> 'done' once handled */
    const b = x => `<b>${esc(x)}</b>`;
    const views = (i, stackMarks) => [
      { type: 'array', label: 'operations', items: toks, marks: { ...done, ...(i != null && i < toks.length ? { [i]: 'cur' } : {}) }, pointers: { op: i } },
      { type: 'vars',
        items: [['op', i == null || i >= toks.length ? '–' : toks[i]], ['top of stack', stack.length ? stack[stack.length - 1] : 'none'], ['scores on record', stack.length]],
        hot: i == null || i >= toks.length ? [] : ['op'] },
      { type: 'array', kind: 'stack', label: 'stack: the record of scores, newest on top', items: stack.slice(), marks: stackMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p>Goal: follow the ${toks.length} operation${toks.length === 1 ? '' : 's'} <b>${esc(toks.join(' '))}</b> to keep a record of scores, then add up the scores left on the record.</p>`
        + `<p>Plan: every operation only touches the newest scores (add the last two, double the last one, cancel the last one). So keep the record in a <b>stack</b>, a pile where the last item put in is the first one taken out. The newest score is always on top, ready to be read or removed.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Reading the picture: the top row is the list of <b>operations</b>, and the pointer <b>op</b> will mark the one being handled. Below is the <b>stack</b> of scores, newest on top. ${L('The <code>Deque</code> in the code is the Java class used as that stack: <code>push</code> puts a score on top, <code>pop</code> takes the top one off, <code>peek</code> reads the top without removing it.', 'In the code the stack is a plain list: <code>stack.append(x)</code> puts a score on top, <code>stack.pop()</code> takes the top one off, <code>stack[-1]</code> reads the top without removing it.')} The chips show the current <b>op</b>, the <b>top of stack</b> and how many <b>scores</b> are on the record.</p>`,
    });

    let saidPlus = false, saidParse = false;
    toks.forEach((t, i) => {
      const n = stack.length;
      if (t === '+') {
        const top = stack[n - 1], below = stack[n - 2], sum = top + below;
        stack.push(sum);
        r.step({
          lines: [3, 4, 5, 6, 7, 8], views: views(i, { [n - 2]: 'read', [n - 1]: 'read', [n]: 'cur' }),
          html: `<p>${b('+')} means: the new score is the sum of the last two scores, ${b(below)} and ${b(top)}.</p><div class="calc">${L('sum', 'new_score')} = ${top} + ${below < 0 ? `(${below})` : below} = <b>${sum}</b></div>`
            + (saidPlus ? `<p>Both stay on the record, and ${b(sum)} is pushed on top.</p>`
              : `<p>A stack only shows its top. To reach the score under it, the code pops the top (${top}), ${L('peeks at', 'reads')} the one below (${below})${L('', ' with <code>stack[-1]</code>')}, then pushes ${top} back. Both stay on the record, and ${b(sum)} is pushed on top.</p>`),
        });
        saidPlus = true;
      } else if (t === 'D') {
        const top = stack[n - 1];
        stack.push(2 * top);
        r.step({
          lines: [3, 4, 9, 10], views: views(i, { [n - 1]: 'read', [n]: 'cur' }),
          html: `<p>${b('D')} means: the new score is double the last score. Peek at the top, ${b(top)}, and push twice that.</p><div class="calc">2 × ${top < 0 ? `(${top})` : top} = <b>${2 * top}</b></div>`,
        });
      } else if (t === 'C') {
        const gone = stack.pop();
        r.step({
          lines: [3, 4, 9, 11, 12], views: views(i),
          html: `<p>${b('C')} means: cancel the last score. The last score is the top of the stack, ${b(gone)}, so pop it. `
            + (stack.length ? `The score before it, ${b(stack[stack.length - 1])}, is on top again, as if ${b(gone)} had never been recorded.` : `<span class="rd">The record is now empty.</span>`) + `</p>`,
        });
      } else {
        stack.push(Number(t));
        r.step({
          lines: [3, 4, 9, 11, 13, 14], views: views(i, { [n]: 'cur' }),
          html: `<p>${b(t)} is not one of <code>+</code>, <code>D</code>, <code>C</code>, so it is a plain score. Push ${b(Number(t))} on top of the stack.</p>`
            + (saidParse ? '' : `<p>The operations arrive as text, so <code>${L('Integer.parseInt', 'int(op)')}</code> turns the text "${esc(t)}" into the number ${Number(t)}.</p>`),
        });
        saidParse = true;
      }
      done[i] = 'done';
    });

    const total = stack.reduce((s, x) => s + x, 0);
    const all = {};
    stack.forEach((_, k) => { all[k] = 'match'; });
    r.step({
      phase: 1, lines: [17, 18, 19], views: views(toks.length, all), done: true, answer: { label: 'Total score', text: total },
      html: (stack.length
        ? `<p>All operations are handled. Add up every score still on the record.</p><div class="calc">total = ${stack.map((x, k) => (k && x < 0 ? `(${x})` : x)).join(' + ')} = <b>${total}</b></div>`
        : `<p>All operations are handled and <span class="rd">the record is empty</span>, so there is nothing to add.</p><div class="calc">total = <b>0</b></div>`)
        + `<p><span class="eq">Return ${total}.</span> It is correct because the stack holds exactly the scores that were recorded and never cancelled, in the order they were made.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'baseball-game',
    category: 'Stack',
    title: 'Baseball Game',
    subtitle: 'Every operation touches only the newest scores',
    goal: 'Follow a list of scoring operations and report the sum of the scores left on the record.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Each operation is a new score, <code>+</code> (sum of the last two scores), <code>D</code> (double the last score) or <code>C</code> (cancel the last score). Every one of them only needs the most recent scores, so a stack, which keeps the newest item on top, does each operation in one move.',
    insight: `number  <span class="k">→ push it</span>
+       <span class="k">→ push (top + the one below top)</span>
D       <span class="k">→ push 2 × top</span>
C       <span class="k">→ pop</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int calPoints(String[] operations) {',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (String op : operations) {',
        '        if (op.equals("+")) {',
        '            int top = stack.pop();',
        '            int sum = top + stack.peek();',
        '            stack.push(top);',
        '            stack.push(sum);',
        '        } else if (op.equals("D")) {',
        '            stack.push(2 * stack.peek());',
        '        } else if (op.equals("C")) {',
        '            stack.pop();',
        '        } else {',
        '            stack.push(Integer.parseInt(op));',
        '        }',
        '    }',
        '    int total = 0;',
        '    for (int score : stack) total += score;',
        '    return total;',
        '}',
      ],
    },
    inputs: [
      { id: 'ops', label: 'Operations, comma-separated (up to 10): numbers, +, D, C', type: 'text', max: 40, min: 1, value: '5,2,C,D,+' },
    ],
    presets: [
      { label: 'classic', values: { ops: '5,2,C,D,+' } },
      { label: 'negative scores', values: { ops: '5,-2,4,C,D,9,+,+' } },
      { label: 'everything cancelled', values: { ops: '1,C' } },
      { label: 'only + and D', values: { ops: '3,4,+,D,+' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the operation being handled and the score it pushes' },
      { tone: 'read', label: 'reading: the earlier scores the operation uses' },
      { tone: 'match', label: 'accepted: scores counted in the total' },
      { tone: 'done', label: 'finished: operations already handled' },
    ],
    answerHint: 'The total appears after the last operation.',
    openAt: 6,
    build,
  });
})();
