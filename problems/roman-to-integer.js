/* Roman to Integer: add each symbol's value, but subtract it when a larger symbol follows. */
(function () {
  const { recorder, esc } = AlgoLab;
  const SYM = ['I', 'V', 'X', 'L', 'C', 'D', 'M'], VAL = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

  function build({ s }, L) {
    s = s.toUpperCase();
    if (!/^[IVXLCDM]+$/.test(s)) throw new Error('Use only the Roman symbols I, V, X, L, C, D and M.');
    const r = recorder(['Read the symbols']);
    const n = s.length, chars = s.split('');
    const signed = chars.map(() => '');
    let total = 0;

    const views = (i, o = {}) => {
      const sm = {}, tm = {}, cm = {};
      for (let k = 0; k < n; k++) if (signed[k] !== '' && k !== i) { sm[k] = 'done'; cm[k] = 'done'; }
      if (i != null && i < n) {
        if (o.next) { sm[i + 1] = 'read'; tm[SYM.indexOf(chars[i + 1])] = 'read'; }
        sm[i] = 'cur'; cm[i] = 'cur'; tm[SYM.indexOf(chars[i])] = 'cur';
      }
      return [
        { type: 'array', label: 's', items: chars, marks: sm, pointers: { i: i != null && i < n ? i : null } },
        { type: 'array', label: 'what each symbol did to total', items: signed.slice(), marks: cm, showIndex: false },
        { type: 'array', label: L('value: the map from symbol to number', 'value: the dictionary from symbol to number'), items: SYM.map(c => `${c} = ${VAL[c]}`), marks: tm, showIndex: false },
        { type: 'vars', items: { cur: o.cur ?? '–', 'next symbol': o.nextVal ?? '–', total }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 3, 4, 5, 6], views: views(null),
      html: `<p><b>Goal:</b> turn the Roman numeral <b>${esc(s)}</b> into an ordinary number.</p>`
        + `<p><b>The plan:</b> each symbol has a fixed value, and normally they are written from large to small and simply added (VI = 5 + 1 = 6). The one twist: a smaller symbol standing <i>before</i> a larger one is subtracted (IV = 5 - 1 = 4). Listing every special pair (IV, IX, XL...) by hand is long and easy to get wrong. One rule covers them all: read left to right, and subtract a symbol when the symbol after it is larger, otherwise add it.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4, 5, 6], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the numeral, one symbol per cell, with the marker <code>i</code> under the symbol being read. The second row records what each symbol did to the running sum, such as +10 or -1. The third row is <code>value</code>, ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}: a lookup table that gives the number for a symbol in one step. The chips show <code>cur</code> (the value of the symbol at <code>i</code>), the value of the symbol after it, and <code>total</code>.</p>`,
    });

    const count = { add: 0, sub: 0 };
    let saidGuard = false;
    for (let i = 0; i < n; i++) {
      const c = chars[i], cur = VAL[c], hasNext = i + 1 < n, nx = hasNext ? VAL[chars[i + 1]] : null;
      const old = total;
      if (hasNext && cur < nx) {
        total -= cur;
        signed[i] = '-' + cur;
        const k = ++count.sub;
        r.step({
          routine: k > 2, recap: `${c} (${cur}) stands before ${chars[i + 1]} (${nx}): subtracted, total ${total}`,
          lines: [8, 9, 10, 11, 12], views: views(i, { next: true, cur, nextVal: nx, hot: ['total'] }),
          html: `<p>Symbol ${c} at index ${i} is worth ${cur}. The symbol after it, ${chars[i + 1]}, is worth ${nx}. <span class="rd">${cur} is smaller than ${nx}</span>, so this ${c} is one of the "written before a larger symbol" cases: subtract it.</p>`
            + `<div class="calc">total = ${old} - ${cur} = <b>${total}</b></div>`
            + (k === 1 ? `<p>${total < 0 ? 'A total below zero is fine for a moment. ' : ''}The ${chars[i + 1]} is added on the next step, so the pair ${c}${chars[i + 1]} together counts ${nx} - ${cur} = ${nx - cur}.</p>` : '')
            + (i === 0 ? L(`<p><code>s.charAt(i)</code> is the symbol at position i, and <code>value.get(...)</code> looks up its number in the map.</p>`, `<p><code>s[i]</code> is the symbol at position i, and <code>value[...]</code> looks up its number in the dictionary.</p>`) : ''),
        });
      } else {
        total += cur;
        signed[i] = '+' + cur;
        const k = ++count.add;
        const lastOne = !hasNext;
        let why;
        if (lastOne) why = `It is the last symbol, so there is nothing after it to compare with: add it.` + (!saidGuard ? ` The code notices this with <code>last</code>, which is ${L('true', 'True')} when <code>i + 1</code> equals the length of <code>s</code>. ${L('In the <code>if</code>, <code>!last</code> means "not last" and <code>&amp;&amp;</code> means "and". Java checks <code>!last</code> first', 'In the <code>if</code>, Python checks <code>not last</code> first')} and stops there when it is false, so it never tries to read a symbol past the end.` : '');
        else why = `The symbol after it, ${chars[i + 1]}, is worth ${nx}, which is ${nx === cur ? 'the same' : 'smaller'}. Nothing larger follows, so add it.`;
        if (lastOne) saidGuard = true;
        r.step({
          routine: k > 2 && !lastOne, recap: `${c} added ${cur}, total ${total}`,
          lines: [8, 9, 10, 11, 13, 14], views: views(i, { next: hasNext, cur, nextVal: hasNext ? nx : 'none', hot: ['total'] }),
          html: `<p>Symbol ${c} at index ${i} is worth ${cur}. ${why}</p><div class="calc">total = ${old} + ${cur} = <b>${total}</b></div>`
            + (i === 0 ? L(`<p><code>s.charAt(i)</code> is the symbol at position i, and <code>value.get(...)</code> looks up its number in the map.</p>`, `<p><code>s[i]</code> is the symbol at position i, and <code>value[...]</code> looks up its number in the dictionary.</p>`) : ''),
        });
      }
    }
    const parts = signed.map((x, k) => (k === 0 ? x.replace('+', '') : x[0] + ' ' + x.slice(1))).join(' ');
    r.step({
      lines: [17], views: views(n), done: true, answer: { label: 'Value', text: total },
      html: `<p>Every symbol has been read. <span class="eq">${esc(s)} = ${total}.</span></p><div class="calc">${parts} = <b>${total}</b></div>`
        + `<p>Why this is right: each symbol was counted exactly once, with a minus sign exactly when a larger symbol came right after it, which is the rule Roman numerals are written by.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'roman-to-integer',
    category: 'Math & Geometry',
    title: 'Roman to Integer',
    subtitle: 'Add each symbol, subtract it when a larger one follows',
    goal: 'Turn a Roman numeral such as MCMXCIV into the ordinary number it stands for.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Each Roman symbol has a value, and a numeral is the sum of its symbols, except that a smaller symbol written before a larger one is subtracted (IV = 4, CM = 900). Handling each special pair separately is fiddly. Reading left to right and comparing every symbol with the one after it settles all cases with one test.',
    insight: `value[s[i]] &lt; value[s[i+1]]   <span class="k">→ total -= value[s[i]]</span>
otherwise                    <span class="k">→ total += value[s[i]]</span>
<span class="k">MCMXCIV = 1000 - 100 + 1000 - 10 + 100 - 1 + 5 = 1994</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int romanToInt(String s) {',
        '    Map<Character, Integer> value = new HashMap<>();',
        "    value.put('I', 1);   value.put('V', 5);",
        "    value.put('X', 10);  value.put('L', 50);",
        "    value.put('C', 100); value.put('D', 500);",
        "    value.put('M', 1000);",
        '    int total = 0;',
        '    for (int i = 0; i < s.length(); i++) {',
        '        int cur = value.get(s.charAt(i));',
        '        boolean last = i + 1 == s.length();',
        '        if (!last && cur < value.get(s.charAt(i + 1))) {',
        '            total -= cur;',
        '        } else {',
        '            total += cur;',
        '        }',
        '    }',
        '    return total;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Roman numeral (up to 9 symbols)', type: 'text', max: 9, min: 1, value: 'MCMXCIV' },
    ],
    presets: [
      { label: 'MCMXCIV (three subtractions)', values: { s: 'MCMXCIV' } },
      { label: 'LVIII (only additions)', values: { s: 'LVIII' } },
      { label: 'XLIX', values: { s: 'XLIX' } },
      { label: 'single symbol: V', values: { s: 'V' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the symbol at i and its value' },
      { tone: 'read', label: 'comparing: the symbol after it, checked to see if it is larger' },
      { tone: 'done', label: 'finished: symbols already counted' },
    ],
    openAt: 3,
    build,
  });
})();
