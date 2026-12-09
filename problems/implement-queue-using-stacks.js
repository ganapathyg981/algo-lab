/* Implement Queue using Stacks: an "in" stack takes pushes, an "out" stack serves pops; pouring one into the other reverses the order. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ ops }, L) {
    const IN = L('in', 'in_stack'), OUT = L('out', 'out_stack');   /* the two stacks, as each language names them */
    if (!Array.isArray(ops) || !ops.length) throw new Error('This problem runs from its presets.');
    const names = ops.map(o => (o[0] === 'push' ? `push(${o[1]})` : `${o[0]}()`));
    const r = recorder(['Operations']);
    const inS = [], outS = [];
    const out = ops.map(() => null);
    const ran = {};
    const b = x => `<b>${x}</b>`;

    const views = (k, inMarks, outMarks, outMark, pouring) => [
      { type: 'array', label: 'calls, in order', items: names, marks: { ...ran, ...(k != null && k < ops.length ? { [k]: 'cur' } : {}) }, pointers: { call: k } },
      { type: 'array', label: 'returned: what each call gave back', items: out, marks: outMark == null ? {} : { [outMark]: 'match' } },
      { type: 'vars',
        items: [[`top of ${IN}`, inS.length ? inS[inS.length - 1] : 'none'], [`top of ${OUT}`, outS.length ? outS[outS.length - 1] : 'none'],
          ['oldest item', pouring && inS.length ? inS[0] : outS.length ? outS[outS.length - 1] : inS.length ? inS[0] : 'none']] },
      { type: 'array', kind: 'stack', label: `${IN}: new items are pushed here (newest on top)`, items: inS.slice(), marks: inMarks || {}, emptyText: '(empty)' },
      { type: 'array', kind: 'stack', label: `${OUT}: items leave from here (oldest on top)`, items: outS.slice(), marks: outMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p>Goal: build a <b>queue</b>, a line where the first item put in is the first one taken out, using only <b>stacks</b>, piles where only the top item can be reached and the last item put in is the first one out. Then run these ${ops.length} calls: ${names.map(b).join(', ')}.</p>`
        + `<p>Plan: use two stacks. Push every new item onto <code>${IN}</code>. The oldest item is then buried at the bottom of <code>${IN}</code>. Pouring <code>${IN}</code> into <code>${OUT}</code>, one item at a time, turns the pile upside down, so the oldest item ends up on top of <code>${OUT}</code>, ready to leave.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p>Reading the picture: the top row lists the <b>calls</b>, with the pointer <b>call</b> on the one running, and <b>returned</b> fills in with what each call gives back (<code>push</code> gives back nothing, written <code>${L('null', 'None')}</code>). Below are the two stacks, <b>${IN}</b> and <b>${OUT}</b>, each drawn bottom to top with its <b>top</b> labelled.${L('', ' In the code each stack is a plain list: <code>append(x)</code> pushes on top, <code>pop()</code> takes the top one off, and <code>[-1]</code> reads the top one.')} The chips show the top of each stack and the <b>oldest item</b>, the one a queue must hand out next.</p>`,
    });

    let poursShown = 0, movesShown = 0, readyShown = 0;
    /* peek() in the code: make sure the oldest item is on top of out. Records the pour-over when it happens. */
    const settle = (k, who) => {
      if (outS.length) {
        if (who === 'pop' && readyShown++ < 1) return ` <code>${OUT}</code> is not empty, so nothing is poured: its top is already the oldest item.`;
        return ` <code>${OUT}</code> is not empty, so its top is the oldest item.`;
      }
      if (!inS.length) throw new Error(`Call ${k + 1} is ${who}() on an empty queue.`);
      const count = inS.length;
      r.step({
        lines: who === 'pop' ? [7, 8, 11, 12] : [11, 12], views: views(k, { [inS.length - 1]: 'read' }, {}),
        html: `<p>${b(names[k])} needs the oldest item, ${b(inS[0])}.${who === 'pop' ? ` <code>pop</code> first calls <code>${L('peek()', 'peek')}</code>, which makes sure the oldest item is on top of <code>${OUT}</code>.` : ''} <span class="rd"><code>${OUT}</code> is empty</span>, and ${b(inS[0])} sits at the bottom of <code>${IN}</code>`
          + (count === 1 ? `, which holds just that one item.</p><p>Move it over to <code>${OUT}</code>.</p>`
            : `, under ${count - 1} newer item${count === 2 ? '' : 's'}.</p><p>So pour: pop each item off <code>${IN}</code> and push it onto <code>${OUT}</code>, until <code>${IN}</code> is empty. ${poursShown ? '' : `The top of <code>${IN}</code>, ${b(inS[inS.length - 1])}, goes first.`}</p>`),
      });
      poursShown++;
      let m = 0;
      while (inS.length) {
        const v = inS.pop();
        outS.push(v);
        m++;
        const last = !inS.length;
        r.step({
          routine: movesShown >= 3 && !last && m > 1, recap: `${v} moved from in to out`,
          lines: [13, 14], views: views(k, {}, { [outS.length - 1]: 'cur' }, null, true),
          html: `<p>Pop ${b(v)} off <code>${IN}</code> and push it onto <code>${OUT}</code>.</p>`
            + (last
              ? `<p><span class="eq"><code>${IN}</code> is empty, so the pour is done.</span> ${count === 1 ? `${b(v)} is on top of <code>${OUT}</code>.` : `The items came off <code>${IN}</code> newest first, so the newest is at the bottom of <code>${OUT}</code> and the oldest, ${b(v)}, is on top. Reading <code>${OUT}</code> from the top down gives the order the items arrived: ${outS.slice().reverse().join(', ')}.`}</p>`
              : `<p>${movesShown === 0 ? `${b(v)} was the newest item, and it lands at the bottom of <code>${OUT}</code>. Each pile comes out in the opposite order from how it went in. ` : ''}${inS.length} item${inS.length === 1 ? '' : 's'} left in <code>${IN}</code>.</p>`),
        });
        movesShown++;
      }
      return '';
    };

    ops.forEach((o, k) => {
      const [op, x] = o;
      if (op === 'push') {
        inS.push(x);
        out[k] = L('null', 'None');
        r.step({
          lines: [4, 5], views: views(k, { [inS.length - 1]: 'cur' }, {}),
          html: `<p>${b(names[k])}: push ${b(x)} onto <code>${IN}</code>. A push never touches <code>${OUT}</code>.`
            + (outS.length ? ` The items in <code>${OUT}</code> are all older than ${b(x)}, so they must leave first, and they will, because pops take from <code>${OUT}</code>.` : '') + `</p>`,
        });
      } else if (op === 'pop') {
        const note = settle(k, 'pop');
        const v = outS.pop();
        out[k] = v;
        r.step({
          lines: note ? [7, 8, 9, 11, 12, 17] : [9, 17], views: views(k, {}, {}, k),
          html: `<p>${b('pop()')}: remove the oldest item and give it back.${note} Pop it off <code>${OUT}</code>.</p><div class="calc">${L('out.pop()', 'self.out_stack.pop()')} = <b>${v}</b></div>`
            + `<p>${outS.length ? `${b(outS[outS.length - 1])}, the next oldest, is on top of <code>${OUT}</code> now.` : inS.length ? `<code>${OUT}</code> is empty again. The next pop or peek will pour <code>${IN}</code> over.` : `<span class="rd">Both stacks are empty now.</span>`}</p>`,
        });
      } else if (op === 'peek') {
        const note = settle(k, 'peek');
        const v = outS[outS.length - 1];
        out[k] = v;
        r.step({
          lines: note ? [11, 12, 17] : [17], views: views(k, {}, { [outS.length - 1]: 'read' }, k),
          html: `<p>${b('peek()')}: report the oldest item without removing it.${note} Read the top of <code>${OUT}</code> and leave it there.</p><div class="calc">${L('out.peek()', 'self.out_stack[-1]')} = <b>${v}</b></div>`,
        });
      } else {
        const tf = v => L(String(v), v ? 'True' : 'False');
        out[k] = tf(!inS.length && !outS.length);
        r.step({
          lines: [19, 20], views: views(k, {}, {}, k),
          html: `<p>${b('empty()')}: items can be waiting in either stack, so the queue is empty only when both stacks are. <code>${IN}</code> holds ${inS.length} and <code>${OUT}</code> holds ${outS.length}.${L('', ' In Python an empty list counts as false, so <code>not self.in_stack</code> is <code>True</code> exactly when that stack is empty.')}</p><div class="calc">${L('in.isEmpty() &amp;&amp; out.isEmpty()', 'not self.in_stack and not self.out_stack')} = ${tf(!inS.length)} ${L('&amp;&amp;', 'and')} ${tf(!outS.length)} = <b>${out[k]}</b></div>`,
        });
      }
      ran[k] = 'done';
    });

    r.step({
      lines: [1], views: views(ops.length), done: true, answer: { label: 'Returned', text: `[${out.join(', ')}]` },
      html: `<p><span class="eq">All ${ops.length} calls are done.</span> The values given back are [${out.join(', ')}], the same as a real queue would give.</p>`
        + `<p>It is correct because <code>${OUT}</code> always holds the older items with the oldest on top, and <code>${IN}</code> is only poured over when <code>${OUT}</code> is empty, so no newer item can ever land on top of an older one. Each item is pushed twice and popped twice at most, so the average cost per call stays constant.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'implement-queue-using-stacks',
    category: 'Stack',
    title: 'Implement Queue using Stacks',
    subtitle: 'Pour one stack into another to reverse the order',
    goal: 'Make a first-in, first-out queue when the only storage allowed is last-in, first-out stacks.',
    complexity: 'O(1) per call on average · O(n) space',
    idea: 'A stack gives back its newest item, a queue must give back its oldest. Moving every item from one stack to a second stack reverses their order, so the oldest lands on top. Pour only when the second stack is empty, and each item is moved just once.',
    insight: both(`push(x)  <span class="k">→ in.push(x)</span>
peek()   <span class="k">→ if out is empty, pour all of in into out; read top of out</span>
pop()    <span class="k">→ peek(), then out.pop()</span>
<span class="k">invariant: everything in out is older than everything in in</span>`,
    `push(x)  <span class="k">→ self.in_stack.append(x)</span>
peek()   <span class="k">→ if out_stack is empty, pour all of in_stack into out_stack; read top of out_stack</span>
pop()    <span class="k">→ run peek first, then self.out_stack.pop()</span>
<span class="k">invariant: everything in out_stack is older than everything in in_stack</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class MyQueue {',
        '    Deque<Integer> in = new ArrayDeque<>();',
        '    Deque<Integer> out = new ArrayDeque<>();',
        '    void push(int x) {',
        '        in.push(x);',
        '    }',
        '    int pop() {',
        '        peek();',
        '        return out.pop();',
        '    }',
        '    int peek() {',
        '        if (out.isEmpty()) {',
        '            while (!in.isEmpty()) {',
        '                out.push(in.pop());',
        '            }',
        '        }',
        '        return out.peek();',
        '    }',
        '    boolean empty() {',
        '        return in.isEmpty() && out.isEmpty();',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'push 1, 2, 3 then pop', values: { ops: [['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['peek'], ['pop'], ['pop'], ['pop'], ['empty']] } },
      { label: 'LeetCode example', values: { ops: [['push', 1], ['push', 2], ['peek'], ['pop'], ['empty']] } },
      { label: 'two pour-overs', values: { ops: [['push', 4], ['push', 9], ['push', 2], ['push', 6], ['pop'], ['pop'], ['push', 5], ['pop'], ['pop'], ['peek'], ['pop']] } },
      { label: 'one item', values: { ops: [['empty'], ['push', 7], ['peek'], ['pop'], ['empty']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call running and the item just pushed or moved' },
      { tone: 'read', label: 'reading: the top item being looked at' },
      { tone: 'match', label: 'accepted: the value a call returned' },
      { tone: 'done', label: 'finished: calls already run' },
    ],
    answerHint: 'The returned values appear after the last call.',
    openAt: 6,
    build,
  });
})();
