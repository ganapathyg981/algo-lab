/* Implement Stack Using Queues: one queue, rotated after every push so the newest item sits at the front. */
(function () {
  const { recorder } = AlgoLab;

  function build({ ops }, L) {
    const tf = v => L(String(v), v ? 'True' : 'False');
    if (!Array.isArray(ops) || !ops.length) throw new Error('This problem runs from its presets.');
    const names = ops.map(o => (o[0] === 'push' ? `push(${o[1]})` : `${o[0]}()`));
    const r = recorder(['Operations']);
    const q = [];
    const out = ops.map(() => null);            /* what each call returned; '' until it runs */
    const ran = {};
    const b = x => `<b>${x}</b>`;

    const views = (k, qMarks, vars, outMark) => [
      { type: 'array', label: 'calls, in order', items: names, marks: { ...ran, ...(k != null && k < ops.length ? { [k]: 'cur' } : {}) }, pointers: { call: k } },
      { type: 'array', label: 'returned: what each call gave back', items: out, marks: outMark == null ? {} : { [outMark]: 'match' } },
      { type: 'vars',
        items: [['front of queue', q.length ? q[0] : 'none'], ['queue size', q.length], ['moves left', vars && vars.left != null ? vars.left : '–']],
        hot: vars && vars.left != null ? ['moves left'] : [] },
      { type: 'array', kind: 'queue', label: 'q: the only storage. Items leave from the front and join at the back', showIndex: false,
        items: q.slice(), marks: qMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Goal: build a <b>stack</b>, a pile where the last item put in is the first one taken out, using only a <b>queue</b>, a line where items join at the back and leave from the front. Then run these ${ops.length} calls on it: ${names.map(b).join(', ')}.</p>`
        + `<p>Plan: a queue hands out its oldest item, but a stack must hand out its newest. So after every <code>push</code>, move all the older items from the front to the back, one at a time. That leaves the newest item at the front, and <code>pop</code> and <code>top</code> can simply use the front.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Reading the picture: the top row lists the <b>calls</b>, and the pointer <b>call</b> marks the one running. <b>returned</b> fills in with what each call gives back (<code>push</code> gives back nothing, written <code>${L('null', 'None')}</code>). The last row is the queue <b>q</b>, with its <b>front</b> and <b>back</b> labelled.${L('', ' In the code <code>q</code> is a <code>deque</code> from the <code>collections</code> module, used only as a queue: <code>append</code> adds at the back and <code>popleft</code> takes from the front.')} The chips show the <b>front of queue</b>, the <b>queue size</b> and, during a push, how many <b>moves</b> are still left.</p>`,
    });

    let saidRotate = false, saidWhy = false;
    ops.forEach((o, k) => {
      const [op, x] = o;
      if (op === 'push') {
        q.push(x);
        const moves = q.length - 1;
        out[k] = L('null', 'None');
        r.step({
          lines: [3, 4], views: views(k, { [q.length - 1]: 'cur' }, { left: moves }),
          html: `<p>${b(names[k])}: a queue can only add at the back, so ${b(x)} joins at the back.</p>`
            + (moves === 0
              ? `<p>It is the only item, so it is already at the front. ${L('The loop on line 5', 'The <code>for</code> loop')} runs <code>${L('q.size() - 1', 'len(self.q) - 1')}</code> = 0 times, and nothing moves.</p>`
              : `<p>But ${b(x)} is the newest item, and a stack must give the newest back first. ${moves === 1 ? `The 1 older item in front of it has` : `The ${moves} older items in front of it have`} to move behind it.</p><div class="calc">moves = ${L('q.size() - 1', 'len(self.q) - 1')} = ${q.length} - 1 = <b>${moves}</b></div>`),
        });
        for (let m = 0; m < moves; m++) {
          const f = q.shift();
          q.push(f);
          const left = moves - m - 1;
          r.step({
            lines: [5, 6], views: views(k, { [q.length - 1]: 'read', [left]: 'cur' }, { left }),
            html: `<p>Take ${b(f)} from the front and add it again at the back.`
              + (saidRotate ? '' : ` <code>${L('q.remove()', 'self.q.popleft()')}</code> takes the front item out and hands it over, and <code>${L('q.add(...)', 'self.q.append(...)')}</code> puts it at the back, so the item just walks around the line.`) + `</p>`
              + (left
                ? `<p>${left} more move${left === 1 ? '' : 's'} to go before ${b(x)} reaches the front.</p>`
                : `<p><span class="eq">${b(x)} is now at the front.</span> ${saidWhy ? `From front to back the queue reads newest to oldest: ${q.join(', ')}.` : `Every older item went around exactly once, so they kept their order behind it. From front to back the queue now reads newest to oldest (${q.join(', ')}), which is exactly a stack read from the top down.`}</p>`),
          });
          saidRotate = true;
          if (!left) saidWhy = true;
        }
      } else if (op === 'pop') {
        if (!q.length) throw new Error(`Call ${k + 1} is pop() on an empty stack.`);
        const f = q.shift();
        out[k] = f;
        r.step({
          lines: [9, 10], views: views(k, {}, null, k),
          html: `<p>${b('pop()')}: remove the newest item and give it back. Every push left the newest item at the front, so just remove the front.</p><div class="calc">${L('q.remove()', 'self.q.popleft()')} = <b>${f}</b></div>`
            + `<p>${q.length ? `${b(q[0])}, the newest of what is left, is at the front now.` : `<span class="rd">The queue is empty now.</span>`}</p>`,
        });
      } else if (op === 'top') {
        if (!q.length) throw new Error(`Call ${k + 1} is top() on an empty stack.`);
        out[k] = q[0];
        r.step({
          lines: [12, 13], views: views(k, { 0: 'read' }, null, k),
          html: `<p>${b('top()')}: report the newest item without removing it. That is the front of the queue, and <code>${L('q.peek()', 'self.q[0]')}</code> reads the front and leaves it in place.</p><div class="calc">${L('q.peek()', 'self.q[0]')} = <b>${q[0]}</b></div>`,
        });
      } else {
        out[k] = tf(q.length === 0);
        r.step({
          lines: [15, 16], views: views(k, {}, null, k),
          html: `<p>${b('empty()')}: the stack is empty exactly when the queue holds nothing. The queue holds ${q.length} item${q.length === 1 ? '' : 's'}.${L('', ' In Python an empty deque counts as false, so <code>not self.q</code> is <code>True</code> exactly when it is empty.')}</p><div class="calc">${L('q.isEmpty()', 'not self.q')} = <b>${out[k]}</b></div>`,
        });
      }
      ran[k] = 'done';
    });

    r.step({
      lines: [1], views: views(ops.length), done: true, answer: { label: 'Returned', text: `[${out.join(', ')}]` },
      html: `<p><span class="eq">All ${ops.length} calls are done.</span> The values given back are [${out.join(', ')}], the same as a real stack would give.</p>`
        + `<p>It is correct because every push ends with the newest item at the front and the older ones behind it in order, so the front of the queue is always the top of the stack. The price is that <code>push</code> does one move per item already stored, while <code>pop</code>, <code>top</code> and <code>empty</code> take a single move.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'implement-stack-using-queues',
    category: 'Stack',
    title: 'Implement Stack Using Queues',
    subtitle: 'Rotate the queue after each push so the newest is at the front',
    goal: 'Make a last-in, first-out stack when the only storage allowed is a first-in, first-out queue.',
    complexity: 'push O(n) · pop, top, empty O(1)',
    idea: 'A queue gives back its oldest item, a stack must give back its newest. After adding a new item at the back, move every older item from the front to the back. The new item ends up at the front, so the queue, read front to back, is the stack read top to bottom.',
    insight: `push(x)  <span class="k">→ add x at the back, then move size - 1 items front → back</span>
pop()    <span class="k">→ remove the front</span>
top()    <span class="k">→ read the front</span>
<span class="k">invariant: front of q = newest item = top of the stack</span>`,
    code: {
      lang: 'Java',
      lines: [
        'class MyStack {',
        '    Queue<Integer> q = new LinkedList<>();',
        '    void push(int x) {',
        '        q.add(x);',
        '        for (int i = 0; i < q.size() - 1; i++) {',
        '            q.add(q.remove());',
        '        }',
        '    }',
        '    int pop() {',
        '        return q.remove();',
        '    }',
        '    int top() {',
        '        return q.peek();',
        '    }',
        '    boolean empty() {',
        '        return q.isEmpty();',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'push 1, 2, 3 then pop', values: { ops: [['push', 1], ['push', 2], ['push', 3], ['top'], ['pop'], ['pop'], ['empty']] } },
      { label: 'LeetCode example', values: { ops: [['push', 1], ['push', 2], ['top'], ['pop'], ['empty']] } },
      { label: 'push between pops', values: { ops: [['push', 5], ['push', 8], ['pop'], ['push', 6], ['push', 9], ['pop'], ['pop'], ['top']] } },
      { label: 'emptied', values: { ops: [['empty'], ['push', 7], ['pop'], ['empty']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call running and the item just pushed' },
      { tone: 'read', label: 'reading: the item taken from the front (moved to the back, or reported by top)' },
      { tone: 'match', label: 'accepted: the value a call returned' },
      { tone: 'done', label: 'finished: calls already run' },
    ],
    answerHint: 'The returned values appear after the last call.',
    openAt: 4,
    build,
  });
})();
