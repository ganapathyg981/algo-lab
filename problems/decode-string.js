/* Decode String: two stacks, one for repeat counts and one for the text written before each "[". */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s }, L) {
    const chars = [...s];
    const isDigit = c => c >= '0' && c <= '9';
    let depth = 0;
    chars.forEach((c, k) => {
      const next = chars[k + 1];
      if (isDigit(c)) {
        if (next == null || !(isDigit(next) || next === '[')) throw new Error(`The number at character ${k + 1} must be followed by "[".`);
      } else if (c === '[') {
        if (k === 0 || !isDigit(chars[k - 1])) throw new Error(`The "[" at character ${k + 1} needs a number in front of it.`);
        depth++;
      } else if (c === ']') {
        if (--depth < 0) throw new Error(`The "]" at character ${k + 1} has no "[" to close.`);
      } else if (!(c >= 'a' && c <= 'z')) {
        throw new Error(`Use lowercase letters, digits, "[" and "]". Character ${k + 1} is "${c}".`);
      }
    });
    if (depth) throw new Error('Every "[" needs a closing "]".');

    const r = recorder(['Scan']);
    const counts = [], texts = [], starts = [];   /* starts: index of the first digit of each open group */
    let cur = '', k = 0, numStart = -1;
    const q = t => `"${t}"`;
    const qb = t => `<b>"${esc(t)}"</b>`;
    /* Python holds a text as a list of its letters (joined once, at the return), so that is what gets drawn */
    const pl = t => '[' + [...t].map(ch => `"${ch}"`).join(', ') + ']';
    const sh = t => L(q(t), pl(t));                       /* a text as the code in use stores it */
    const shb = t => L(qb(t), `<b>${esc(pl(t))}</b>`);
    /* on the stack a long Python list is cut short, with its size said, so one entry never runs off the panel */
    const shStack = t => (L.py && t.length > 8 ? '[' + [...t].slice(0, 4).map(ch => `"${ch}"`).join(', ') + `, … ${t.length} letters in all]` : sh(t));
    const check = () => { if (cur.length > 40) throw new Error('The decoded text grows past 40 characters. Use smaller counts.'); };

    /* cur gets its own picture, one cell per letter, wrapped at 12 per row so a long text never runs off the panel */
    const PER = 12;
    const curView = o => {
      const ls = [...cur], rows = [];
      for (let j = 0; j < ls.length; j += PER) rows.push(ls.slice(j, j + PER));
      if (!rows.length) rows.push(['']);
      const from = (o.hot || []).includes('cur') ? o.curFrom ?? 0 : ls.length;
      return { type: 'grid', label: L('cur: the text built so far, one cell per letter', 'cur: the list of letters built so far, one cell per letter') + (ls.length ? '' : L(' (empty now: "")', ' (empty now: [])')),
        cells: rows, marks: Object.fromEntries(ls.map((_, j) => [`${Math.floor(j / PER)},${j % PER}`, 'cur']).slice(from)) };
    };
    const views = (i, o = {}) => [
      { type: 'array', label: 's', items: chars, marks: o.marks || {}, pointers: { i }, window: o.window },
      { type: 'vars', items: [['c', i == null || i >= chars.length ? '–' : chars[i]], ['k', k]], hot: o.hot || [] },
      curView(o),
      { type: 'array', kind: 'stack', label: 'counts: how many times each open group repeats', items: counts.slice(), marks: o.countMarks || {}, emptyText: '(empty)' },
      { type: 'array', kind: 'stack', label: 'texts: what was written before each open "["', items: texts.map(shStack), marks: o.textMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      lines: [2, 3, 4, 5], views: views(null),
      html: `<p><b>Goal:</b> decode <b>${esc(s)}</b>. A number followed by square brackets, such as <code>3[ab]</code>, means "write what is inside 3 times", and groups may sit inside other groups.</p>`
        + `<p><b>The plan:</b> an inner group must be finished before the group around it can be repeated, so the most recently opened group is always closed first. That is what a <b>stack</b> does: a pile where the last item put in is the first taken out. At every <code>[</code>, put the unfinished work aside on a stack and start fresh; at every <code>]</code>, take it back and attach the repeated text.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the input, with the pointer <b>i</b> on the character being read, also shown in the chip <code>c</code>. <code>k</code> is the number being read, and the row <code>cur</code> is the text built so far for the group we are inside, one cell per letter (${L('a <code>StringBuilder</code> is a piece of text that can grow', 'a list of its letters, which starts empty as <code>[]</code>. A Python string cannot grow in place, so the code collects the letters in a list and joins them into one string at the very end')}). Below are two stacks, newest on top: <code>counts</code> holds the repeat number of every group still open, and <code>texts</code> holds what had been written just before each of those groups began.</p>`,
    });

    let saidDigit = false, saidOpen = false, saidClose = false, saidLetter = false;
    chars.forEach((c, i) => {
      if (isDigit(c)) {
        const before = k;
        if (k === 0 && numStart < 0) numStart = i;
        k = k * 10 + Number(c);
        const first = !saidDigit;
        saidDigit = true;
        r.step({
          lines: [6, 7, 8], views: views(i, { marks: { [i]: 'cur' }, hot: ['c', 'k'] }),
          html: `<p><b>${c}</b> is a digit, so it is part of a repeat count.</p><div class="calc">k = ${before} × 10 + ${c} = <b>${k}</b></div>`
            + (first ? `<p>Multiplying the old <code>k</code> by 10 makes room for the new digit, so a count with several digits, such as 12, is read one digit at a time. <code>${L("c - '0'", 'int(c)')}</code> turns the character <code>${L(`'${c}'`, `"${c}"`)}</code> into the number ${c}.</p>` : (before ? `<p>The earlier digit moves one place to the left and ${c} takes the last place.</p>` : '')),
        });
        return;
      }
      if (c === '[') {
        counts.push(k);
        texts.push(cur);
        starts.push(numStart);
        const kept = cur, times = k;
        cur = ''; k = 0; numStart = -1;
        const first = !saidOpen;
        saidOpen = true;
        r.step({
          lines: [9, 10, 11, 12, 13], views: views(i, { marks: { [i]: 'cur' }, countMarks: { [counts.length - 1]: 'cur' }, textMarks: { [texts.length - 1]: 'cur' }, hot: ['k', 'cur'] }),
          html: `<p><b>[</b> opens a group that will be repeated ${times} time${times === 1 ? '' : 's'}. Put aside what is needed later: push the count <b>${times}</b> on <code>counts</code> and the text so far, ${shb(kept)}, on <code>texts</code>. Then start the group with an empty <code>cur</code> and reset <code>k</code> to 0.</p>`
            + (first ? `<p>${kept === '' ? `Nothing had been written yet, so the saved text is empty, drawn as <code>${L('""', '[]')}</code>. ` : ''}The two stacks always have the same height: one count and one saved text per open group.</p>` : ''),
        });
        return;
      }
      if (c === ']') {
        const times = counts.pop(), before = texts.pop(), from = starts.pop(), inner = cur;
        cur = before + inner.repeat(times);
        check();
        const first = !saidClose;
        saidClose = true;
        r.step({
          lines: [14, 15, 16, 17, 18], views: views(i, { marks: { [i]: 'cur' }, window: [from, i], hot: ['cur'], curFrom: before.length }),
          html: `<p><b>]</b> closes the newest group, shaded in <code>s</code>. Its text is ${shb(inner)}. Pop its count, <b>${times}</b>, and the text saved before it, ${shb(before)}, then append the group to that text ${times} time${times === 1 ? '' : 's'}.</p><div class="calc">${esc(sh(before))} + ${esc(sh(inner))} × ${times} = <b>${esc(sh(cur))}</b></div>`
            + (first ? `<p>${L('', 'In the code, <code>cur * times</code> is the list of letters repeated, and <code>before.extend(...)</code> adds those letters to the end of <code>before</code>. Then <code>cur = before</code>. ')}The result becomes the new <code>cur</code>: it is now the text of ${counts.length ? 'the group around this one, which is still open' : 'the whole answer so far'}.</p>` : `<p>${counts.length ? `One group is closed; ${counts.length} ${counts.length === 1 ? 'is' : 'are'} still open.` : 'No group is open now.'}</p>`),
        });
        return;
      }
      cur += c;
      check();
      const first = !saidLetter;
      saidLetter = true;
      r.step({
        lines: [6, 19, 20], views: views(i, { marks: { [i]: 'cur' }, hot: ['c', 'cur'], curFrom: cur.length - 1 }),
        html: `<p><b>${c}</b> is a plain letter. Append it to <code>cur</code>, which is now ${shb(cur)}.${first ? (counts.length ? ' It belongs to the group that is open, and will be repeated when that group closes.' : ' No group is open, so it goes straight into the answer.') : ''}</p>`,
      });
    });

    r.step({
      lines: [23], views: views(chars.length, { hot: ['cur'] }), done: true, answer: { label: 'Decoded', text: cur },
      html: `<p>The whole string is read and both stacks are empty, so every group has been closed. ${L('', '<code>"".join(cur)</code> glues the letters of <code>cur</code> into one string. ')}<span class="eq">Return ${esc(q(cur))}.</span></p><p>It is correct because each <code>]</code> repeated exactly the text written since its own <code>[</code> and attached it to exactly what came before that <code>[</code>.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'decode-string',
    category: 'Stack',
    title: 'Decode String',
    subtitle: 'Save the work at "[", repeat and rejoin at "]"',
    goal: 'Expand a string in which a number followed by brackets means "repeat what is inside that many times".',
    complexity: 'O(length of the output) time and space',
    idea: 'Decode strings such as <code>3[a2[c]]</code>, where <code>k[text]</code> means the text repeated k times and groups can be nested. Expanding from the outside does not work, because the inner groups are not known yet. Two stacks remember, for every open bracket, its count and the text written before it.',
    insight: `digit   <span class="k">→ k = k * 10 + digit</span>
[       <span class="k">→ push k and cur, start a fresh cur</span>
]       <span class="k">→ cur = popped text + cur repeated popped-count times</span>
letter  <span class="k">→ append to cur</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String decodeString(String s) {',
        '    Deque<Integer> counts = new ArrayDeque<>();',
        '    Deque<StringBuilder> texts = new ArrayDeque<>();',
        '    StringBuilder cur = new StringBuilder();',
        '    int k = 0;',
        '    for (char c : s.toCharArray()) {',
        '        if (Character.isDigit(c)) {',
        "            k = k * 10 + (c - '0');",
        "        } else if (c == '[') {",
        '            counts.push(k);',
        '            texts.push(cur);',
        '            cur = new StringBuilder();',
        '            k = 0;',
        "        } else if (c == ']') {",
        '            int times = counts.pop();',
        '            StringBuilder before = texts.pop();',
        '            for (int j = 0; j < times; j++) before.append(cur);',
        '            cur = before;',
        '        } else {',
        '            cur.append(c);',
        '        }',
        '    }',
        '    return cur.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Encoded string (up to 14)', type: 'text', max: 14, min: 1, value: '3[a2[c]]' },
    ],
    presets: [
      { label: 'nested', values: { s: '3[a2[c]]' } },
      { label: 'side by side', values: { s: '2[abc]3[cd]ef' } },
      { label: 'two-digit count', values: { s: '12[z]' } },
      { label: 'no brackets', values: { s: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the character being read, anything just pushed, and letters just added to cur' },
      { label: 'shaded band = the group being closed by "]"' },
    ],
    answerHint: both('The answer is cur after the last character.', 'The answer is the letters of cur, joined into one string, after the last character.'),
    openAt: 5,
    build,
  });
})();
