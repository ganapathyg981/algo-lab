/* Maximum Frequency Stack: a count per value, plus one stack per count. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ ops }, L) {
    const MF = L('maxFreq', 'max_freq');
    if (!Array.isArray(ops) || !ops.length) throw new Error('This problem needs a list of operations from a preset.');
    /* Dry run: find the distinct values, the highest count reached, and reject a pop on an empty stack. */
    const vals = [];
    let levels = 1;
    {
      const f = {};
      let size = 0;
      ops.forEach(([op, v], k) => {
        if (op === 'push') {
          if (!vals.includes(v)) vals.push(v);
          f[v] = (f[v] || 0) + 1; size++;
          levels = Math.max(levels, f[v]);
        } else {
          if (!size) throw new Error(`Operation ${k + 1} pops from an empty stack.`);
          size--;                               /* which value leaves does not matter for these checks */
        }
      });
    }

    const r = recorder(['Operations']);
    const freq = {}, group = {};
    vals.forEach(v => { freq[v] = 0; });
    for (let f = 1; f <= levels; f++) group[f] = [];
    let maxFreq = 0;
    const popped = [], opState = {};
    const opText = ([op, v]) => (op === 'push' ? `push ${v}` : 'pop');
    const ord = f => (f === 1 ? 'once' : f === 2 ? 'twice' : `${f} times`);

    const views = (k, o = {}) => {
      const out = [
        { type: 'array', label: 'operations', items: ops.map(opText), marks: { ...opState, ...(k == null ? {} : { [k]: 'cur' }) }, pointers: { now: k }, showIndex: false },
        { type: 'vars', items: [['val', o.val ?? '–'], ['f', o.f ?? '–'], [MF, maxFreq]], hot: o.hot || [] },
        { type: 'grid', label: 'freq: how many copies of each value are in the stack', cells: [vals.map(v => freq[v])], colLabels: vals.map(String), rowLabels: ['copies'],
          marks: o.freqOf == null ? {} : { ['0,' + vals.indexOf(o.freqOf)]: o.freqTone || 'cur' } },
      ];
      for (let f = levels; f >= 1; f--) {
        const g = group[f];
        out.push({ type: 'array', label: `group ${f}: values in the stack at least ${ord(f)}, newest on the right`, items: g.slice(), showIndex: false,
          marks: o.groupOf === f ? { [g.length - 1]: o.groupTone } : {}, pointers: { top: g.length ? g.length - 1 : null }, emptyText: '(empty)' });
      }
      const pm = {};
      popped.forEach((_, x) => { pm[x] = 'match'; });
      out.push({ type: 'array', label: 'returned by pop, in order', items: popped.slice(), marks: pm, showIndex: false, emptyText: '(nothing yet)' });
      return out;
    };

    r.step({
      lines: [1, 2, 3, 4], views: views(null),
      html: `<p><b>Goal:</b> build a stack with a twist. <code>push(val)</code> adds a value as usual, but <code>pop()</code> removes the value that appears <b>most often</b> in the stack. If several values are tied for most often, it removes the one pushed most recently. This run performs: ${ops.map(opText).join(', ')}.</p>`
        + `<p><b>The plan:</b> searching the whole stack for the most common value on every pop is slow. Instead keep a count for each value, and a separate small stack for each count. A value pushed for the 3rd time goes on the stack for count 3, so the top of the highest non-empty stack is always the answer.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row lists the operations, with <code>now</code> on the one running. The table <code>freq</code> is ${L('a <b>hash map</b>', 'a <b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}, a lookup table from a key to a value: here from each number to how many copies of it are in the stack. Each <code>group</code> row is one stack (a pile where the last item in is the first out, its <code>top</code> on the right): group 1 receives a value on its first push, group 2 on its second, and so on. <code>group</code> is also ${L('a hash map, from a count to that stack', 'a dictionary, from a count to that stack; each stack is a plain list whose end is the top')}. <code>${MF}</code> is the highest count any value has now, and the last row collects what <code>pop</code> returns.</p>`,
    });

    let saidPush = false, saidStay = false, saidPop = false, saidDrop = false, saidNoDrop = false;
    ops.forEach(([op, val], k) => {
      if (op === 'push') {
        const old = freq[val], f = old + 1, oldMax = maxFreq;
        freq[val] = f;
        maxFreq = Math.max(maxFreq, f);
        const first = !saidPush;
        r.step({
          lines: [6, 7, 8, 9], views: views(k, { val, f, freqOf: val, hot: ['val', 'f', ...(maxFreq > oldMax ? [MF] : [])] }),
          html: `<p><code>push(${val})</code>. Look up how many copies of ${val} are already in the stack and add one.</p><div class="calc">f = ${old} + 1 = <b>${f}</b>     ${MF} = max(${oldMax}, ${f}) = <b>${maxFreq}</b></div>`
            + (first ? `<p>${L('<code>getOrDefault(val, 0)</code> reads the count from the map', '<code>self.freq.get(val, 0)</code> reads the count from the dictionary')}, or gives 0 when ${val} has never been seen. ${L('<code>put</code> stores', '<code>self.freq[val] = f</code> stores')} the new count.</p>` : '')
            + (maxFreq > oldMax && !first ? `<p>No value had ${f} copies before, so <code>${MF}</code> rises to ${f}.</p>` : ''),
        });
        group[f].push(val);
        let extra = '';
        if (first) {
          extra = L(`<p><code>putIfAbsent</code> stores a new empty stack for count ${f} only if the map has none yet. Then <code>group.get(f)</code> fetches that stack and <code>push</code> puts ${val} on it.</p>`,
            `<p><code>if f not in self.group</code> stores a new empty list for count ${f} only if the dictionary has none yet. Then <code>self.group[f]</code> fetches that list and <code>append</code> puts ${val} on its end, the top of that stack.</p>`);
        } else if (f > 1 && !saidStay) {
          saidStay = true;
          extra = `<p>${val} is <b>not</b> removed from group ${f - 1}. Each group keeps one entry per copy: the entry in group ${f - 1} stands for an earlier copy of ${val}, this one for the newest.</p>`;
        }
        saidPush = true;
        r.step({
          lines: [10, 11], views: views(k, { val, f, groupOf: f, groupTone: 'cur', hot: [] }),
          html: `<p>This is copy number ${f} of ${val}, so push it on <b>group ${f}</b>. ${group[f].length > 1 ? `It sits to the right of ${group[f][group[f].length - 2]}, because it arrived later.` : `It is the only value there.`}</p>${extra}`,
        });
        opState[k] = 'done';
      } else {
        const g = group[maxFreq], v = g[g.length - 1];
        const first = !saidPop;
        saidPop = true;
        r.step({
          lines: [14, 15], views: views(k, { val: v, groupOf: maxFreq, groupTone: 'match', hot: [MF, 'val'] }),
          html: `<p><code>pop()</code>. <code>${MF}</code> is ${maxFreq}, so group ${maxFreq} holds every value that has ${maxFreq} cop${maxFreq === 1 ? 'y' : 'ies'}, the most of any. Its top is the one pushed most recently: <span class="eq">${v}</span>. That is the value to remove.</p>`
            + (first ? `<p>No searching is needed: the highest group gives "most frequent", and its top gives "most recent among those".</p>` : ''),
        });
        g.pop();
        const before = freq[v];
        freq[v] = before - 1;
        const oldMax = maxFreq;
        const dropped = g.length === 0;
        if (dropped) maxFreq--;
        popped.push(v);
        let tail;
        if (dropped) {
          tail = `Group ${oldMax} is now empty, so no value has ${oldMax} cop${oldMax === 1 ? 'y' : 'ies'} any more: <code>${MF}</code> drops to ${maxFreq}.`;
          if (!saidDrop) { saidDrop = true; if (maxFreq > 0) tail += ` It can only drop by one, because every value in group ${oldMax} also has an entry in group ${maxFreq}.`; }
        } else {
          tail = `Group ${oldMax} still holds ${g.join(', ')}, so <code>${MF}</code> stays ${maxFreq}.`;
          if (!saidNoDrop) saidNoDrop = true;
        }
        r.step({
          lines: [15, 16, 17, 18], views: views(k, { val: v, freqOf: v, hot: dropped ? [MF] : [] }),
          html: `<p>Take ${v} off group ${oldMax} and lower its count.</p><div class="calc">freq[${v}] = ${before} - 1 = <b>${before - 1}</b></div><p>${tail} Return ${v}.</p>`,
        });
        opState[k] = 'done';
      }
    });

    const left = vals.reduce((a, v) => a + freq[v], 0);
    r.step({
      lines: [18], views: views(null), done: true, answer: { label: 'Values popped', text: popped.length ? popped.join(', ') : 'none' },
      html: (popped.length
        ? `<p>All ${ops.length} operations are done. <span class="eq">The pops returned ${popped.join(', ')}.</span>`
        : `<p>All ${ops.length} operations are done and nothing was popped.`)
        + ` ${left ? `${left} value${left === 1 ? ' is' : 's are'} still in the stack.` : 'The stack is empty again.'}</p><p>Each answer is right because group <code>${MF}</code> always holds exactly the values tied for the most copies, in the order they were pushed.</p>`,
    });
    return r.finish();
  }

  const P = v => ['push', v], POP = ['pop'];
  AlgoLab.register({
    id: 'maximum-frequency-stack',
    category: 'Stack',
    title: 'Maximum Frequency Stack',
    subtitle: 'One stack per count; pop from the highest',
    goal: 'Build a stack whose pop removes the value that appears most often, and the newest one when there is a tie.',
    complexity: 'O(1) per push and pop · O(n) space',
    idea: both(...['map', 'dictionary'].map(m => 'Design a stack where <code>pop</code> removes the most frequent value, breaking ties by the most recent push. Scanning the whole stack on every pop takes n steps. Keeping a count per value and one stack per count makes both operations a handful of ' + m + ' lookups.')),
    insight: both(`push(val)  <span class="k">→ f = ++freq[val]; put val on group[f]</span>
pop()      <span class="k">→ take the top of group[maxFreq]; freq[val]--</span>
           <span class="k">→ if group[maxFreq] is now empty, maxFreq--</span>`,
    `push(val)  <span class="k">→ f = freq[val] + 1, stored back; put val on group[f]</span>
pop()      <span class="k">→ take the top of group[max_freq]; freq[val] goes down by 1</span>
           <span class="k">→ if group[max_freq] is now empty, max_freq -= 1</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class FreqStack {',
        '    Map<Integer, Integer> freq = new HashMap<>();',
        '    Map<Integer, Deque<Integer>> group = new HashMap<>();',
        '    int maxFreq = 0;',
        '',
        '    public void push(int val) {',
        '        int f = freq.getOrDefault(val, 0) + 1;',
        '        freq.put(val, f);',
        '        maxFreq = Math.max(maxFreq, f);',
        '        group.putIfAbsent(f, new ArrayDeque<>());',
        '        group.get(f).push(val);',
        '    }',
        '',
        '    public int pop() {',
        '        int val = group.get(maxFreq).pop();',
        '        freq.put(val, freq.get(val) - 1);',
        '        if (group.get(maxFreq).isEmpty()) maxFreq--;',
        '        return val;',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'classic', values: { ops: [P(5), P(7), P(5), P(7), P(4), P(5), POP, POP, POP, POP] } },
      { label: 'pushes between pops', values: { ops: [P(1), P(1), P(2), POP, P(2), POP, POP, POP] } },
      { label: 'all different (a plain stack)', values: { ops: [P(1), P(2), P(3), POP, POP, POP] } },
      { label: 'single value', values: { ops: [P(9), POP] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the operation running, the count being changed, the entry just pushed' },
      { tone: 'match', label: 'accepted: the value pop returns' },
      { tone: 'done', label: 'finished: operations already carried out' },
    ],
    answerHint: 'The answer lists what each pop returned.',
    openAt: 6,
    build,
  });
})();
