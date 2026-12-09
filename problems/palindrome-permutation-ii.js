/* Palindrome Permutation II: count letters, keep half of each, permute the half, mirror it. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static List<String> res = new ArrayList<>();',
    'static int[] count = new int[26];',
    '',
    'static List<String> generatePalindromes(String s) {',
    '    for (char ch : s.toCharArray()) count[ch - \'a\']++;',
    '    String mid = "";',
    '    int half = 0;',
    '    for (int c = 0; c < 26; c++) {',
    '        if (count[c] % 2 == 1) {',
    '            if (!mid.isEmpty()) return res;  // 2nd odd',
    '            mid = "" + (char) (\'a\' + c);',
    '        }',
    '        count[c] /= 2;  // keep one of each pair',
    '        half += count[c];',
    '    }',
    '    dfs(new StringBuilder(), half, mid);',
    '    return res;',
    '}',
    '',
    'static void dfs(StringBuilder left, int half, String mid) {',
    '    if (left.length() == half) {',
    '        String right =',
    '            new StringBuilder(left).reverse().toString();',
    '        res.add(left + mid + right);',
    '        return;',
    '    }',
    '    for (int c = 0; c < 26; c++) {',
    '        if (count[c] == 0) continue;  // none left',
    '        count[c]--;  // choose',
    '        left.append((char) (\'a\' + c));',
    '        dfs(left, half, mid);  // explore',
    '        left.deleteCharAt(left.length() - 1);  // undo',
    '        count[c]++;',
    '    }',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LOOP2 = CODE.lastIndexOf('    for (int c = 0; c < 26; c++) {') + 1, RET = CODE.lastIndexOf('    return res;') + 1;
  const q = t => `"${t}"`;
  const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

  function build({ s }, pick) {
    const fn = pick('method', 'function'), div = pick('/', '//');
    s = String(s).toLowerCase();
    if (!/^[a-z]+$/.test(s)) throw new Error('Use letters a to z only.');
    if (s.length > 7) throw new Error('Use at most 7 letters, so the tree fits on the page.');
    const r = recorder(['Count letters', 'Build the left half']);
    const letters = [...new Set(s.split(''))].sort();
    const count = letters.map(() => 0);
    let mid = '', half = 0, counted = false;

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = {};
    const stack = [0];
    const left = [], res = [];
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label, children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* o: sMarks, cMarks (count column -> tone), hot, phase1 (tree is live) */
    const views = (o = {}) => {
      const marks = { ...state }, edgeMarks = {};
      if (o.tree) {
        stack.forEach((id, i) => {
          const top = i === stack.length - 1;
          if (!(top && state[id] === 'match')) marks[id] = top ? 'cur' : 'path';
          if (i) edgeMarks[stack[i - 1] + '>' + id] = top ? 'cur' : 'path';
        });
      }
      const topTone = state[stack[stack.length - 1]] === 'match' ? 'match' : 'cur';
      const leftMarks = {};
      left.forEach((_, i) => { leftMarks[i] = i === left.length - 1 ? topTone : 'path'; });
      const cm = {};
      Object.entries(o.cMarks || {}).forEach(([i, t]) => { cm['0,' + i] = t; });
      return [
        { type: 'array', label: 's (the letters to rearrange)', items: s.split(''), marks: o.sMarks || {}, showIndex: false },
        { type: 'grid', label: 'count, one counter per letter', cells: [count.map(x => (counted ? x : '·'))], colLabels: letters, rowLabels: ['count'], marks: cm },
        { type: 'tree', wide: true, label: 'decision tree: each node is one letter added to left; under a finished half is its palindrome', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: pick('left (the left half being built)', 'left (the left half being built, a list of letters)'), items: left, marks: leftMarks, showIndex: false, emptyText: pick('""  (empty)', '[]  (empty)') },
        { type: 'array', label: 'res (palindromes saved so far)', items: res, marks: Object.fromEntries(res.map((_, i) => [i, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { mid: q(mid), half }, hot: o.hot || [] },
      ];
    };
    const ans = () => ({ label: 'Palindromes saved', text: res.length ? res.join(' ') : 'none yet' });
    const setup = [L('generatePalindromes(')];

    r.step({
      phase: 0, lines: setup, views: views(), answer: ans(),
      html: `<p><b>Goal:</b> list every different way to rearrange the letters of <b>${q(esc(s))}</b> into a palindrome, a word that reads the same forwards and backwards (like "abba" or "level").</p>`
        + `<p><b>The plan:</b> trying every ordering of ${s.length} letters and testing each one is slow (${s.length} letters have up to ${[1, 1, 2, 6, 24, 120, 720, 5040][s.length]} orderings) and mostly wasted. The trick: a palindrome is a left half, an optional middle letter, and the left half mirrored. So count the letters, keep half of each, build only the <b>left half</b> in every possible order, and mirror it.</p>`,
    });
    r.step({
      lines: setup, views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> <b>s</b> is the input. <b>count</b> has one counter per letter; the code keeps 26 of them, one for each letter of the alphabet, and the picture shows only the letters that occur in s. The <b>decision tree</b> grows later: each node is one letter added to <b>left</b>, the left half being built. <b>res</b> collects the finished palindromes. The chips show <code>mid</code>, the middle letter if there is one, and <code>half</code>, how long the left half must be.</p>`,
    });

    /* Phase 1: count */
    s.split('').forEach(ch => { count[letters.indexOf(ch)]++; });
    counted = true;
    r.step({
      lines: [L('count[ch - \'a\']++')], views: views({ cMarks: Object.fromEntries(letters.map((_, i) => [i, 'cur'])) }), answer: ans(),
      html: `<p>Walk over s once and add 1 to the counter of each letter seen.</p><div class="calc">${letters.map((l, i) => `${l}: ${count[i]}`).join(' &nbsp; ')}</div><p>${pick(`<code>ch - 'a'</code> turns a letter into a number: 'a' gives 0, 'b' gives 1, up to 'z' giving 25. That number is the letter's slot in the <code>count</code> array.`, `<code>ord(ch) - ord("a")</code> turns a letter into a number. <code>ord</code> gives the code number of a character, and the letters a to z have codes in a row, so "a" gives 0, "b" gives 1, up to "z" giving 25. That number is the letter's slot in the <code>count</code> list.`)}</p>`,
    });

    let firstEven = true, firstOdd = true, evens = 0, twoOdd = null;
    for (let i = 0; i < letters.length; i++) {
      const l = letters[i], was = count[i], odd = was % 2 === 1;
      if (odd && mid) { twoOdd = l; break; }
      if (odd) mid = l;
      count[i] = Math.floor(was / 2);
      half += count[i];
      const routine = !odd && ++evens > 2;
      const lines = odd ? [L('for (int c = 0; c < 26; c++) {'), L('count[c] % 2 == 1'), L('mid = ""'), L('count[c] /= 2'), L('half += count[c]')]
        : [L('for (int c = 0; c < 26; c++) {'), L('count[c] % 2 == 1'), L('count[c] /= 2'), L('half += count[c]')];
      const intro = i === 0 ? `<p>Now go through the letters in alphabetical order. Letters that are not in s have count 0, and nothing changes for them.</p>` : '';
      r.step({
        routine, recap: `${l}: ${was} is even, halved to ${count[i]}, half = ${half}`,
        lines, views: views({ cMarks: { [i]: 'cur' }, hot: odd ? ['mid', 'half'] : ['half'] }), answer: ans(),
        html: intro + (odd
          ? `<p>Letter <b>${l}</b> appears ${was} time${was > 1 ? 's' : ''}, an odd number. (<code>%</code> gives the remainder of a division, and ${was} % 2 = 1.) ${firstOdd ? `In a palindrome every letter left of the centre has a twin on the right, so letters come in pairs. One ${l} is left without a twin; the only place for it is the exact middle.` : ''}</p><div class="calc">mid = ${q(l)} &nbsp; count[${l}] = ${was} ${div} 2 = <b>${count[i]}</b> ${pick('(integer division drops the fraction)', '(<code>//</code> is integer division: it drops the fraction)')} &nbsp; half = <b>${half}</b></div>`
          : `<p>Letter <b>${l}</b> appears ${was} times, an even number${firstEven ? ` (<code>%</code> gives the remainder of a division, and ${was} % 2 = 0)` : ''}. ${firstEven ? `In a palindrome every letter left of the centre has a twin on the right. So ${was} ${l}'s make ${was / 2} pair${was > 2 ? 's' : ''}: ${was / 2} go${was > 2 ? '' : 'es'} in the left half, and the mirror supplies the rest.` : `That is ${was / 2} pair${was > 2 ? 's' : ''}: ${was / 2} for the left half.`}</p><div class="calc">count[${l}] = ${was} ${div} 2 = <b>${count[i]}</b> &nbsp; half = <b>${half}</b></div>`)
          + (firstEven && firstOdd ? `<p>From here on, <code>count</code> means: how many of this letter may still go into the left half.</p>` : ''),
      });
      if (odd) firstOdd = false; else firstEven = false;
    }
    if (twoOdd) {
      const i = letters.indexOf(twoOdd);
      r.step({
        lines: [L('count[c] % 2 == 1'), L('2nd odd')], views: views({ cMarks: { [i]: 'bad', [letters.indexOf(mid)]: 'read' } }), done: true,
        answer: { label: 'Palindromes', text: 'none' },
        html: `<p>Letter <b>${twoOdd}</b> appears ${count[i]} time${count[i] > 1 ? 's' : ''}, an odd number too, but <code>mid</code> already holds ${q(mid)}.</p><p><span class="no">No palindrome is possible.</span> A palindrome has only one middle position, so at most one letter may be left without a twin. Here both ${mid} and ${twoOdd} would need it, so the code returns the empty list without building anything.</p>`,
      });
      return r.finish();
    }

    /* Phase 2: build the left half */
    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let skipShown = false, firstChoose = true, firstSkip = true, firstUndo = true, firstSave = true, phaseStart = true;
    const pal = () => left.join('') + mid + left.slice().reverse().join('');

    function dfs(id) {
      if (left.length === half) {
        const p = pal();
        state[id] = 'match'; notes[id] = p;
        res.push(p);
        const lt = left.join(''), rt = left.slice().reverse().join('');
        r.step({
          phase: 1, lines: [L('left.length() == half'), L('String right'), L('.reverse().toString()'), L('res.add(left + mid + right)'), L('        return;')],
          views: views({ tree: true, hot: ['half'] }), answer: ans(),
          html: (half === 0
            ? `<p><code>half = 0</code>, so the left half is already complete while still empty. This stopping point of a recursion is called a <b>base case</b>.</p>`
            : firstSave
              ? `<p>left = ${q(lt)} has ${half} letter${half > 1 ? 's' : ''}, which is <code>half</code>: the left half is complete. This stopping point of a recursion is called a <b>base case</b>.</p><p>Mirror it: ${pick('<code>reverse()</code> gives the same letters in the opposite order. A <code>StringBuilder</code> is Java\'s editable string; a copy is reversed so that left itself stays as it is.', '<code>reversed(left)</code> gives the same letters in the opposite order, and <code>"".join(...)</code> glues letters into one string. left itself stays as it is.')}</p>`
              : `<p>left = ${q(lt)} has ${half} letter${half > 1 ? 's' : ''}: the left half is complete. Mirror it.</p>`)
            + `<div class="calc">${q(lt)} + ${q(mid)} + ${q(rt)} = <b>${q(p)}</b></div><p><span class="eq">Save ${q(p)} in res</span> and return to the caller.</p>`,
        });
        firstSave = false; phaseStart = false;
        return;
      }
      let shown = -1;                                 /* index of the last letter this call reported on */
      for (let i = 0; i < letters.length; i++) {
        if (count[i] === 0) continue;
        const skipped = letters.slice(shown + 1, i);
        shown = i;
        const l = letters[i], before = q(left.join(''));
        count[i]--;
        const child = add(id, l);
        stack.push(child); left.push(l);
        let skipText = '';
        if (skipped.length) {
          skipText = firstSkip
            ? `<p>${list(skipped.map(x => `<b>${x}</b>`))} ${skipped.length > 1 ? 'have' : 'has'} count 0: every copy meant for the left half is already in it, so <code>continue</code> skips ${skipped.length > 1 ? 'them' : 'it'}.</p>`
            : `<p>${list(skipped)} ${skipped.length > 1 ? 'have' : 'has'} count 0 and ${skipped.length > 1 ? 'are' : 'is'} skipped.</p>`;
          firstSkip = false;
        }
        const routine = rep('choose', 4) && left.length > 1 && !(skipped.length && !skipShown);
        if (skipped.length) skipShown = true;
        r.step({
          phase: 1, routine, recap: `chose ${l}: left = ${q(left.join(''))}`,
          lines: [LOOP2, L('none left'), L('// choose'), L('left.append'), L('// explore')],
          views: views({ tree: true, cMarks: { [i]: 'cur' } }), answer: ans(),
          html: (phaseStart ? `<p>Now build the left half, ${half} letter${half > 1 ? 's' : ''} long, in every possible order.</p>` : '') + skipText
            + (firstChoose
              ? `<p><b>Choose.</b> The loop tries the letters in alphabetical order. <b>${l}</b> has count ${count[i] + 1}, so one may be used: lower its count to ${count[i]} and append it. left = ${q(left.join(''))}, and a node "${l}" appears in the tree.</p><p><b>Explore.</b> <code>${pick('dfs(left, half, mid)', 'dfs(left)')}</code>: the ${fn} calls itself to pick the next letter. That is recursion: a ${fn} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`
              : `<p>With left = ${before}, try <b>${l}</b>: its count is ${count[i] + 1}, so choose it. Count drops to ${count[i]}, left = ${q(left.join(''))}.</p>`),
        });
        firstChoose = false; phaseStart = false;
        dfs(child);
        const full = q(left.join(''));
        stack.pop(); left.pop();
        count[i]++;
        state[child] = state[child] || 'done';
        const next = letters.findIndex((_, j) => j > i && count[j] > 0);
        const routineU = rep('undo', 3) && left.length > 0;
        r.step({
          phase: 1, routine: routineU, recap: `removed ${l}, left back to ${q(left.join(''))}, count[${l}] back to ${count[i]}`,
          lines: [L('// undo'), L('count[c]++')], views: views({ tree: true, cMarks: { [i]: 'cur' } }), answer: ans(),
          html: firstUndo
            ? `<p>The inner call has returned: everything that starts with ${full} is done. The code is back in the call where left was ${q(left.join(''))}.</p><p><b>Undo.</b> Delete the last letter, ${l}, and give its count back: count[${l}] = ${count[i]}. Now left and count are exactly as they were before the choice, so the next letter starts from a clean state. Without the undo, the ${l} would wrongly stay in every half built next.</p>`
            : `<p>Everything that starts with ${full} is done. <b>Undo</b>: remove ${l}, left is back to ${q(left.join(''))} and count[${l}] is back to ${count[i]}. ${next < 0 ? 'No later letter has any count left, so this call is finished too.' : `The loop moves on to <b>${letters[next]}</b>.`}</p>`,
        });
        firstUndo = false;
      }
    }
    dfs(0);

    state[0] = 'done';
    stack.length = 0;
    r.step({
      phase: 1, lines: [RET], views: views({ tree: true }), done: true,
      answer: { label: 'Palindromes', text: res.join(' ') },
      html: `<p>Every order of the left half has been built.</p><p><span class="eq">${res.length} palindrome${res.length > 1 ? 's' : ''}: ${res.map(q).join(', ')}.</span> None is missed, because a palindrome is fixed completely by its left half and every possible left half was built; none appears twice, because at each position each different letter is tried only once.</p>`,
    });
    return r.finish();
  }

  const insight = (rev, halve) => `<span class="k">palindrome = left + mid + ${rev}</span>
more than one letter with an odd count  <span class="k">→ impossible</span>
count[c] ${halve}   <span class="k">→ copies of c that go in the left half</span>
count[c] == 0    <span class="k">→ skip: none left for this half</span>`;

  AlgoLab.register({
    id: 'palindrome-permutation-ii',
    category: 'Backtracking',
    title: 'Palindrome Permutation II',
    subtitle: 'Build only the left half, then mirror it',
    goal: 'List every different palindrome that can be made by rearranging the letters of a word.',
    complexity: 'O((n/2)! · n) time · O(n) space',
    idea: 'Return all palindromes that are rearrangements of s, without duplicates. Generating every ordering of the letters and testing each one is far too slow and produces repeats. A palindrome is decided by its left half, so count the letters, check that at most one letter has an odd count, and backtrack over half of the letters only.',
    insight: both(insight('reverse(left)', '/= 2 '), insight('reversed(left)', '//= 2')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 's', label: 'Letters (up to 7)', type: 'text', max: 7, min: 1, value: 'aabbc' },
    ],
    presets: [
      { label: 'aabbc', values: { s: 'aabbc' } },
      { label: 'racecar', values: { s: 'racecar' } },
      { label: 'repeated pair: aaaabb', values: { s: 'aaaabb' } },
      { label: 'impossible: abc', values: { s: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the letter just counted or chosen' },
      { tone: 'read', label: 'comparing: the letter that already took the middle' },
      { tone: 'match', label: 'accepted: a finished left half, its palindrome saved in res' },
      { tone: 'bad', label: 'rejected: a second letter with an odd count' },
      { tone: 'path', label: 'kept aside: letters chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: branch fully explored and undone' },
    ],
    answerHint: 'Palindromes appear each time the left half is complete',
    openAt: 6,
    build,
  });
})();
