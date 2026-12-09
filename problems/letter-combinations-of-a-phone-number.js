/* Letter Combinations of a Phone Number: backtracking over one letter per digit, drawn as a decision tree. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const KEYS = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];

  const CODE = [
    'static String[] KEYS = {"", "", "abc", "def", "ghi",',
    '        "jkl", "mno", "pqrs", "tuv", "wxyz"};',
    'static List<String> res = new ArrayList<>();',
    '',
    'static List<String> letterCombinations(String digits) {',
    '    if (digits.isEmpty()) return res;',
    '    backtrack(digits, 0, new StringBuilder());',
    '    return res;',
    '}',
    '',
    'static void backtrack(String digits, int i,',
    '                      StringBuilder cur) {',
    '    if (i == digits.length()) {',
    '        res.add(cur.toString());',
    '        return;',
    '    }',
    '    String letters = KEYS[digits.charAt(i) - \'0\'];',
    '    for (char c : letters.toCharArray()) {',
    '        cur.append(c);                       // choose',
    '        backtrack(digits, i + 1, cur);       // explore',
    '        cur.deleteCharAt(cur.length() - 1);  // undo',
    '    }',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    keys: 1, keys2: 2, res: 3, empty: L('digits.isEmpty()'), start: L('backtrack(digits, 0'), ret: L('    return res;'),
    base: L('i == digits.length()'), add: L('res.add'), back: L('        return;'),
    letters: L('String letters'), loop: L('for (char c'), choose: L('cur.append'), explore: L('backtrack(digits, i + 1'), undo: L('cur.deleteCharAt'),
  };

  function build({ digits }, pick) {
    digits = String(digits);
    const fn = pick('method', 'function');
    const ch = c => pick(`'${c}'`, `"${c}"`);                      /* one letter, as the code writes it */
    if (!/^[2-9]*$/.test(digits)) throw new Error('Digits: use 2 to 9 only. The keys 0 and 1 have no letters.');
    if (digits.length > 3) throw new Error('Digits: use at most 3 digits.');
    const n = digits.length;
    const total = [...digits].reduce((p, d) => p * KEYS[d].length, 1);
    if (n && total > 36) throw new Error(`These digits make ${total} combinations, too many to draw. Use at most one 7 or 9 when there are three digits.`);

    const r = recorder(['Backtrack']);
    const nodes = [{ id: 0, label: '•', children: [] }];
    const marks = {}, notes = {};
    const res = [];
    const q = s => `"${s}"`;
    const qc = s => pick(q(s), '[' + [...s].map(q).join(', ') + ']');   /* cur: a StringBuilder in Java, a list of letters in Python */
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

    /* path = node ids from the root to the node being worked on; extra = marks for this step only */
    const views = (i, cur, path, extra, hot, newest) => {
      const m = { ...marks };
      (path || []).forEach(id => { m[id] = 'cur'; });
      const em = {};
      (path || []).forEach((id, k) => { if (k) em[path[k - 1] + '>' + id] = 'cur'; });
      const d = i != null && i < n ? digits[i] : null;
      return [
        { type: 'tree', label: 'decision tree: one level per digit, one branch per letter', root: 0,
          nodes: nodes.map(x => ({ id: x.id, label: x.label, children: x.children })), marks: { ...m, ...extra }, edgeMarks: em, notes },
        { type: 'vars', items: [['digits', q(digits)], ['i', i ?? '–'], ['digit', d ?? '–'], ['letters', d ? q(KEYS[d]) : '–'], ['cur', cur == null ? '–' : qc(cur)]], hot: hot || [] },
        { type: 'array', label: 'res: the combinations found so far', items: res.slice(), showIndex: false, emptyText: '(none yet)',
          marks: newest ? { [res.length - 1]: 'match' } : {} },
      ];
    };
    const ans = () => ({ label: 'Combinations', text: res.length ? `${res.length}: ${res.join(', ')}` : '0 so far' });

    r.step({
      lines: [LN.keys, LN.keys2, LN.res], views: views(null, null, [0]),
      html: n
        ? `<p>Goal: on an old phone keypad each digit stands for a few letters${[...digits].map(d => `, ${d} for ${q(KEYS[d])}`).join('')}. List every word that the digits <b>${q(digits)}</b> can spell, taking one letter per digit. There are ${[...digits].map(d => KEYS[d].length).join(' × ')}${n > 1 ? ' = ' + total : ''} of them.</p>`
          + `<p>Plan: <b>backtracking</b>, which means three moves repeated: <b>choose</b> a letter for the current digit, <b>explore</b> everything that can follow it, then <b>undo</b> the choice and choose the next letter. Writing ${n} nested loops would work for exactly ${n} digit${n > 1 ? 's' : ''} only; this method works for any number of digits.</p>`
        : `<p>Goal: on an old phone keypad each digit stands for a few letters, for example 2 for "abc". List every word the given digits can spell, taking one letter per digit. Here <b>the input has no digits at all</b>.</p><p>Plan: normally the code uses <b>backtracking</b>: <b>choose</b> a letter, <b>explore</b> what can follow, <b>undo</b> and choose the next. With no digits there is nothing to choose, and the code must say so before it starts.</p>`,
    });
    r.step({
      lines: [LN.keys, LN.keys2, LN.res], views: views(null, null, [0]),
      html: `<p>Reading the picture: the <b>decision tree</b> starts as one empty node •, the point where no letter has been chosen yet. Every letter the code chooses adds a node below, so a path from the top down spells the letters chosen so far. The chips show <code>i</code>, the position of the digit being handled (counted from 0), its <code>letters</code> from the table <code>KEYS</code>, and <code>cur</code>, the letters chosen so far; it is ${pick('a <code>StringBuilder</code>, a piece of text that letters can be added to and removed from at the end', 'a <code>list</code> of letters, because a Python string cannot be changed: letters are added to and removed from the end of the list')}. The row <code>res</code> collects the finished combinations.</p>`,
    });

    if (!n) {
      r.step({
        lines: [LN.empty], views: views(null, null, [0]), done: true, answer: { label: 'Combinations', text: '0 (empty list)' },
        html: `<p><code>${pick('digits.isEmpty()', 'not digits')}</code> is ${pick('true', 'True')}: there are no digits. <span class="no">Return the empty list.</span> This is correct because there is no digit to take a letter from, so nothing can be spelled. Without this test the code would add one empty word "" to <code>res</code>, which is not a real combination.</p>`,
      });
      return r.finish();
    }

    /* Pacing: nothing is routine when the whole run fits in 45 steps (any 1 or 2 digits). With 3 digits, every choice
       and undo above the last level is always shown; on the last level the first group of leaves is shown in full,
       and in every later group only the first leaf is shown, the rest (and the leaf undos) are routine. */
    const nodeCount = [...digits].reduce((acc, d) => { acc.w *= KEYS[d].length; acc.sum += acc.w; return acc; }, { w: 1, sum: 0 }).sum;
    const tight = 2 * nodeCount + 3 > 45;
    let group = -1;                       /* number of the leaf group being filled, 0 for the first */
    let saidRec = false, saidBase = false, saidUndo = false, saidKeys = false;

    function backtrack(i, cur, path) {
      const d = digits[i], letters = KEYS[d], leaf = i === n - 1;
      if (leaf) group++;
      const added = [];
      [...letters].forEach((c, k) => {
        const parent = path[path.length - 1];
        const node = { id: nodes.length, label: c, children: [] };
        nodes.push(node);
        nodes[parent].children.push(node.id);
        const now = cur + c, p2 = [...path, node.id];
        const keyNote = saidKeys ? '' : ` In the code, <code>${pick(`digits.charAt(${i}) - '0'`, `int(digits[${i}])`)}</code> turns the character ${ch(d)} into the number ${d}, which is the slot to read in <code>KEYS</code>.`;
        saidKeys = true;
        const lead = k === 0
          ? `Digit ${i} is <b>${d}</b>, whose letters are ${q(letters)}.${keyNote} <b>Choose</b> the first one, <b>${ch(c)}</b>`
          : `Back in the loop over ${q(letters)} for digit ${i}. <b>Choose</b> the next letter, <b>${ch(c)}</b>`;
        if (!leaf) {
          const rec = saidRec ? `<b>Explore</b>: call <code>backtrack</code> for digit ${i + 1}.`
            : `<b>Explore</b>: the ${fn} now calls itself for the next digit, <code>i = ${i + 1}</code>. This is recursion: a ${fn} calling itself, and coming back to this exact spot when that call is finished.`;
          saidRec = true;
          r.step({
            lines: k === 0 ? [LN.letters, LN.loop, LN.choose, LN.explore] : [LN.loop, LN.choose, LN.explore], views: views(i, now, p2, {}, ['cur']), answer: ans(),
            html: `<p>${lead}: <code>cur</code> grows from ${qc(cur)} to ${qc(now)}.</p><p>${rec}</p>`,
          });
          const got = backtrack(i + 1, now, p2);
          added.push(...got);
          marks[node.id] = 'done';
          const next = k + 1 < letters.length ? `Next the loop chooses ${ch(letters[k + 1])}.` : `${ch(c)} was the last letter of digit ${i}${i === 0 ? ', so the search is over' : ', so this call returns too'}.`;
          const undoNote = saidUndo ? '' : ` Without the undo, the next choice would be glued onto the old one.`;
          saidUndo = true;
          r.step({
            lines: [LN.undo], views: views(i, cur, path, { [node.id]: 'done' }, ['cur']), answer: ans(),
            html: `<p>Every letter of digit ${i + 1} has been tried after ${q(now)}, which added ${list(got.map(q))} to <code>res</code>. <b>Undo</b>: remove ${ch(c)}, so <code>cur</code> goes back from ${qc(now)} to ${qc(cur)}.${undoNote} ${next}</p>`,
          });
          return;
        }
        /* last digit: choosing a letter completes a combination */
        res.push(now);
        added.push(now);
        marks[node.id] = 'match';
        notes[node.id] = now;
        const baseNote = saidBase
          ? `<b>Explore</b>: the call for <code>i = ${n}</code> finds no digit left, so ${q(now)} is complete and joins <code>res</code>.`
          : `<b>Explore</b>: the ${fn} calls itself with <code>i = ${n}</code>${saidRec ? '' : ` (a ${fn} calling itself is called recursion; it comes back to this spot when the call finishes)`}. There is no digit ${n}: <code>${pick('i == digits.length()', 'i == len(digits)')}</code>. This stopping test is called the <b>base case</b>. Every digit has its letter, so <span class="eq">${q(now)} is complete</span>: ${pick('copy it into <code>res</code>', 'join the letters into one string, add it to <code>res</code>,')} and return.`;
        saidBase = saidRec = true;
        r.step({
          routine: tight && group > 0 && k > 0, recap: `chose ${ch(c)}: ${q(now)} is complete and joined res`,
          lines: k === 0 ? [LN.letters, LN.loop, LN.choose, LN.explore, LN.base, LN.add, LN.back] : [LN.loop, LN.choose, LN.explore, LN.base, LN.add, LN.back],
          views: views(i, now, p2, { [node.id]: 'match' }, ['cur'], true), answer: ans(),
          html: `<p>${lead}: <code>cur</code> grows from ${qc(cur)} to ${qc(now)}.</p><p>${baseNote}</p><div class="calc">res now holds ${res.length} of ${total}</div>`,
        });
        const next = k + 1 < letters.length ? `The loop can now choose ${ch(letters[k + 1])} in its place.`
          : `${ch(c)} was the last letter of digit ${i}, so this call is finished and returns${i === 0 ? '' : ' to the digit above'}.`;
        const undoNote = saidUndo ? '' : ` Without the undo, the next letter would be glued on after ${ch(c)} and the word would be too long.`;
        saidUndo = true;
        r.step({
          routine: tight && group > 0, recap: `removed ${ch(c)}: cur back to ${qc(cur)}`,
          lines: [LN.undo], views: views(i, cur, path, {}, ['cur']), answer: ans(),
          html: `<p><b>Undo</b>: the call came back, so remove ${ch(c)} from the end. <code>cur</code> goes back from ${qc(now)} to ${qc(cur)}.${undoNote} The finished word stays in <code>res</code>, because ${pick('a copy was stored', 'the joined string is a separate copy')}. ${next}</p>`,
        });
      });
      return added;
    }
    backtrack(0, '', [0]);

    r.step({
      lines: [LN.ret], views: views(null, '', [0]), done: true, answer: { label: 'Combinations', text: `${res.length}: ${res.join(', ')}` },
      html: `<p><span class="eq">Done: ${res.length} combination${res.length > 1 ? 's' : ''}.</span> The list is complete because every letter of every digit was chosen once under every choice above it, and each bottom node of the tree is one word.</p><div class="calc">${[...digits].map(d => KEYS[d].length).join(' × ')} = ${total}</div>`,
    });
    return r.finish();
  }

  const idea = fn => `Each digit from 2 to 9 stands for three or four letters, and every way of picking one letter per digit is wanted. Nested loops only work when the number of digits is known in advance. Backtracking handles any length with one small ${fn}: choose a letter for this digit, let the ${fn} call itself for the next digit, then take the letter back and choose the next one.`;

  AlgoLab.register({
    id: 'letter-combinations-of-a-phone-number',
    category: 'Backtracking',
    title: 'Letter Combinations of a Phone Number',
    subtitle: 'Choose a letter, explore the next digit, undo',
    goal: 'List every word that a short string of phone-keypad digits can spell, one letter per digit.',
    complexity: 'O(4ⁿ · n) time · O(n) extra space',
    idea: both(idea('method'), idea('function')),
    insight: both(`<span class="k">choose</span>   cur.append(c)
<span class="k">explore</span>  backtrack(digits, i + 1, cur)
<span class="k">undo</span>     cur.deleteCharAt(cur.length() - 1)
<span class="k">a word is complete when i == digits.length()</span>`, `<span class="k">choose</span>   cur.append(c)
<span class="k">explore</span>  backtrack(i + 1, cur)
<span class="k">undo</span>     cur.pop()
<span class="k">a word is complete when i == len(digits)</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'digits', label: 'Digits 2 to 9 (up to 3)', type: 'text', max: 3, min: 0, value: '23' },
    ],
    presets: [
      { label: '"23"', values: { digits: '23' } },
      { label: 'three digits', values: { digits: '234' } },
      { label: 'one digit, four letters', values: { digits: '7' } },
      { label: 'no digits', values: { digits: '' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the letters chosen right now (the path from the top)' },
      { tone: 'match', label: 'accepted: a complete combination' },
      { tone: 'done', label: 'finished: a letter whose branch is fully explored and undone' },
    ],
    answerHint: 'Combinations appear as the tree reaches its bottom level',
    openAt: 3,
    build,
  });
})();
