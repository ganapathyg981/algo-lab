/* Min Stack: a second stack, the same height as the first, remembers the minimum at every level. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ ops }, L) {
    const GM = L('getMin', 'get_min'), NONE = L('null', 'None');
    const fn = o => (o[0] === 'getMin' ? GM : o[0]);
    if (!Array.isArray(ops) || !ops.length) throw new Error('This problem runs from its presets.');
    const names = ops.map(o => (o[0] === 'push' ? `push(${o[1]})` : `${fn(o)}()`));
    /* The tallest the stacks ever get, so the side-by-side picture keeps one height for the whole run. */
    let d = 0, H = 1;
    ops.forEach((o, k) => {
      if (o[0] === 'push') H = Math.max(H, ++d);
      else if (!d) throw new Error(`Call ${k + 1} is ${fn(o)}() on an empty stack.`);
      else if (o[0] === 'pop') d--;
    });

    const r = recorder(['Operations']);
    const stack = [], mins = [];
    const out = ops.map(() => null);
    const ran = {};
    const b = x => `<b>${x}</b>`;

    /* marks: { 's3': tone, 'm3': tone } keyed by level (0 = bottom). Drawn top row first. */
    const views = (k, marks, outMark) => {
      const cells = [], gm = {}, rowLabels = [];
      for (let row = 0; row < H; row++) {
        const lvl = H - 1 - row;
        cells.push([lvl < stack.length ? stack[lvl] : '', lvl < mins.length ? mins[lvl] : '']);
        rowLabels.push(lvl === stack.length - 1 ? 'top' : '');
        if (marks && marks['s' + lvl]) gm[row + ',0'] = marks['s' + lvl];
        if (marks && marks['m' + lvl]) gm[row + ',1'] = marks['m' + lvl];
      }
      return [
        { type: 'array', label: 'calls, in order', items: names, marks: { ...ran, ...(k != null && k < ops.length ? { [k]: 'cur' } : {}) }, pointers: { call: k } },
        { type: 'array', label: 'returned: what each call gave back', items: out, marks: outMark == null ? {} : { [outMark]: 'match' } },
        { type: 'vars', items: [['top', stack.length ? stack[stack.length - 1] : 'none'], ['minimum', mins.length ? mins[mins.length - 1] : 'none'], ['size', stack.length]] },
        { type: 'grid', label: 'the two stacks side by side, bottom row = oldest. mins[level] = smallest value from the bottom up to that level',
          cells, marks: gm, rowLabels, colLabels: ['stack', 'mins'] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p>Goal: build a <b>stack</b>, a pile where the last item put in is the first one taken out, that can also report its smallest value at any moment, with every call taking the same short time however tall the pile is. Then run these ${ops.length} calls: ${names.map(b).join(', ')}.</p>`
        + `<p>Plan: searching the whole pile for the smallest value on every <code>${GM}</code> is slow, and one "smallest so far" variable breaks when that value is popped. So keep a second stack, <code>mins</code>, of the same height. Beside each value it stores the smallest value in the pile up to that level. The answer to <code>${GM}</code> is then always the top of <code>mins</code>.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p>Reading the picture: the top row lists the <b>calls</b>, with the pointer <b>call</b> on the one running, and <b>returned</b> fills in with what each call gives back (<code>push</code> and <code>pop</code> give back nothing here, written <code>${NONE}</code>). The table draws the two stacks side by side${L('', ' (in the Python code each one is a plain list, and the end of the list is the top)')}: column <b>stack</b> holds the values, column <b>mins</b> holds the minimum at each level, and <b>top</b> marks the top row of both. The chips show the <b>top</b> value, the current <b>minimum</b> and the <b>size</b>.</p>`,
    });

    let saidOr = false, popsShown = 0, newMinShown = 0, keepShown = 0;
    ops.forEach((o, k) => {
      const [op, x] = o;
      const n = stack.length;
      if (op === 'push') {
        const prev = n ? mins[n - 1] : null;
        const min = prev == null ? x : Math.min(x, prev);
        stack.push(x); mins.push(min);
        out[k] = NONE;
        const marks = { ['s' + n]: 'cur', ['m' + n]: 'cur' };
        if (prev != null) marks['m' + (n - 1)] = 'read';
        let why;
        if (prev == null) {
          why = `<p><code>mins</code> is empty, so ${b(x)} is the only value in the pile and therefore the smallest. Push ${b(x)} onto <code>mins</code> too.</p>`;
        } else {
          why = `<p>The smallest value before this push is the top of <code>mins</code>, ${b(prev)}. Compare the new value with it, and push whichever is smaller onto <code>mins</code>.</p><div class="calc">${L('val &lt; mins.peek()', 'val &lt; self.mins[-1]')}: ${x} &lt; ${prev} is ${L(String(x < prev), x < prev ? 'True' : 'False')}, so push <b>${min}</b></div>`
            + (x < prev ? (newMinShown++ ? `<p><span class="eq">${x} is the new minimum.</span></p>` : `<p><span class="eq">${x} is smaller, so it is the new minimum</span> for as long as it stays in the pile.</p>`)
              : x === prev ? `<p>They are equal, so the minimum stays ${prev}, and <code>mins</code> gets one more copy of it for this level.</p>`
                : (keepShown++ ? `<p>${prev} stays the minimum, so <code>mins</code> repeats it at this level.</p>` : `<p>${x} is larger, so the minimum is still ${prev}. <code>mins</code> repeats ${prev} at this level, which keeps the two stacks the same height.</p>`));
        }
        r.step({
          lines: prev == null || x < prev ? [4, 5, 6, 7] : [4, 5, 6, 8, 9], views: views(k, marks),
          html: `<p>${b(names[k])}: push ${b(x)} onto <code>stack</code>.</p>` + why
            + (saidOr ? '' : L(`<p>On line 6, <code>||</code> means "or": push <code>val</code> itself when <code>mins</code> is empty or when <code>val</code> is smaller than the current minimum. Otherwise line 9 pushes the current minimum again.</p>`,
              `<p>In the <code>if</code> line, <code>not self.mins</code> is true when <code>mins</code> is empty, and <code>or</code> joins it to the second test: push <code>val</code> itself when <code>mins</code> is empty or when <code>val</code> is smaller than the current minimum. Otherwise the <code>else</code> branch pushes the current minimum again. <code>append</code> is how a Python list pushes: it adds at the end, the top.</p>`)),
        });
        saidOr = true;
      } else if (op === 'pop') {
        const v = stack.pop(), m = mins.pop();
        out[k] = NONE;
        const back = mins.length ? mins[mins.length - 1] : null;
        r.step({
          lines: [12, 13, 14], views: views(k, back == null ? {} : { ['m' + (mins.length - 1)]: 'read' }),
          html: `<p>${b('pop()')}: remove the top of both stacks together, ${b(v)} from <code>stack</code> and its minimum ${b(m)} from <code>mins</code>.</p>`
            + (back == null ? `<p><span class="rd">Both stacks are empty now</span>, so there is no minimum.</p>`
              : back !== m ? `<p><span class="eq">The minimum goes back to ${b(back)}</span> without any searching: the row below already holds the minimum of the pile as it was before ${v} was pushed.</p>`
                : `<p>The new top of <code>mins</code> is ${b(back)}, so the minimum does not change${v === m ? `: another ${m} is still in the pile` : `: ${v} was not the smallest value`}.</p>`)
            + (popsShown++ ? '' : `<p>Popping both keeps the two stacks the same height, so each row of <code>mins</code> still belongs to the value beside it.</p>`),
        });
      } else if (op === 'top') {
        out[k] = stack[n - 1];
        r.step({
          lines: [16, 17], views: views(k, { ['s' + (n - 1)]: 'read' }, k),
          html: `<p>${b('top()')}: report the newest value without removing it. That is the top of <code>stack</code>.</p><div class="calc">${L('stack.peek()', 'self.stack[-1]')} = <b>${stack[n - 1]}</b></div>`,
        });
      } else {
        out[k] = mins[n - 1];
        const lvl = stack.lastIndexOf(mins[n - 1]);
        r.step({
          lines: [19, 20], views: views(k, { ['m' + (n - 1)]: 'read' }, k),
          html: `<p>${b(names[k])}: the smallest value in the pile is waiting on top of <code>mins</code>. No search is needed.</p><div class="calc">${L('mins.peek()', 'self.mins[-1]')} = <b>${mins[n - 1]}</b></div>`
            + `<p>Check against the <b>stack</b> column: its values from the bottom up are ${stack.join(', ')}, and the smallest is ${mins[n - 1]}${lvl === n - 1 ? ', the top value itself' : ''}.</p>`,
        });
      }
      ran[k] = 'done';
    });

    r.step({
      lines: [1], views: views(ops.length), done: true, answer: { label: 'Returned', text: `[${out.join(', ')}]` },
      html: `<p><span class="eq">All ${ops.length} calls are done.</span> The values given back are [${out.join(', ')}].</p>`
        + `<p>It is correct because each row of <code>mins</code> holds the smallest value from the bottom of the pile up to that row, and both stacks grow and shrink together, so the top of <code>mins</code> is always the minimum of what is in the pile right now. Every call does a fixed number of pushes, pops or ${L('peeks', 'reads of the top')}, which is what O(1) means.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'min-stack',
    category: 'Stack',
    title: 'Min Stack',
    subtitle: 'A second stack remembers the minimum at every level',
    goal: 'Build a stack that can also tell you its smallest value instantly, at any moment.',
    complexity: 'O(1) per call · O(n) space',
    idea: both(...['getMin', 'get_min'].map(g => 'A stack with <code>push</code>, <code>pop</code>, <code>top</code> and <code>' + g + '</code>, all in constant time. Scanning the pile for the minimum is O(n), and a single "minimum" variable is lost when that value is popped. A second stack that stores, beside every value, the minimum of everything at or below it brings the old minimum back automatically after a pop.')),
    insight: both(`push(v)   <span class="k">→ stack.push(v); mins.push(smaller of v and mins.top)</span>
pop()     <span class="k">→ pop both</span>
getMin()  <span class="k">→ mins.top</span>
<span class="k">invariant: mins[level] = smallest of stack[0..level]</span>`,
    `push(v)    <span class="k">→ stack.append(v); mins.append(smaller of v and mins[-1])</span>
pop()      <span class="k">→ pop both</span>
get_min()  <span class="k">→ mins[-1]</span>
<span class="k">invariant: mins[level] = smallest of stack[0..level]</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class MinStack {',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    Deque<Integer> mins = new ArrayDeque<>();',
        '    void push(int val) {',
        '        stack.push(val);',
        '        if (mins.isEmpty() || val < mins.peek()) {',
        '            mins.push(val);',
        '        } else {',
        '            mins.push(mins.peek());',
        '        }',
        '    }',
        '    void pop() {',
        '        stack.pop();',
        '        mins.pop();',
        '    }',
        '    int top() {',
        '        return stack.peek();',
        '    }',
        '    int getMin() {',
        '        return mins.peek();',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'minimum popped, old one returns', values: { ops: [['push', 5], ['push', 8], ['push', 2], ['push', 6], ['getMin'], ['pop'], ['pop'], ['getMin'], ['top']] } },
      { label: 'LeetCode example', values: { ops: [['push', -2], ['push', 0], ['push', -3], ['getMin'], ['pop'], ['top'], ['getMin']] } },
      { label: 'equal minimums', values: { ops: [['push', 3], ['push', 1], ['push', 1], ['pop'], ['getMin'], ['pop'], ['getMin']] } },
      { label: 'emptied and refilled', values: { ops: [['push', 4], ['getMin'], ['pop'], ['push', 9], ['getMin']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call running and the row just pushed' },
      { tone: 'read', label: 'reading: the value being compared or reported' },
      { tone: 'match', label: 'accepted: the value a call returned' },
      { tone: 'done', label: 'finished: calls already run' },
    ],
    answerHint: 'The returned values appear after the last call.',
    openAt: 4,
    build,
  });
})();
