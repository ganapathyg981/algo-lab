/* k-th happy string: build strings over a, b, c in dictionary order, never repeating the previous letter, and count them. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int count = 0;',
    'static String ans = "";',
    '',
    'static String getHappyString(int n, int k) {',
    '    dfs(new StringBuilder(), n, k);',
    '    return ans;',
    '}',
    '',
    'static boolean dfs(StringBuilder cur, int n, int k) {',
    '    if (cur.length() == n) {  // a full string',
    '        count++;',
    '        if (count == k) ans = cur.toString();',
    '        return count == k;',
    '    }',
    '    for (char ch = \'a\'; ch <= \'c\'; ch++) {',
    '        int len = cur.length();',
    '        if (len > 0 && cur.charAt(len - 1) == ch)',
    '            continue;  // same as last letter',
    '        cur.append(ch);  // choose',
    '        if (dfs(cur, n, k)) return true;  // found: stop',
    '        cur.deleteCharAt(len);  // undo',
    '    }',
    '    return false;',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const ABC = ['a', 'b', 'c'];
  const q = t => `"${t}"`;
  const nth = x => x + (x % 10 === 1 && x !== 11 ? 'st' : x % 10 === 2 && x !== 12 ? 'nd' : x % 10 === 3 && x !== 13 ? 'rd' : 'th');

  function build({ n, k }, pick) {
    const T = pick('true', 'True'), F = pick('false', 'False'), fn = pick('method', 'function');
    if (n < 1 || n > 3) throw new Error('n must be between 1 and 3, so the tree fits on the page.');
    if (k < 1 || k > 15) throw new Error('k must be between 1 and 15.');
    const r = recorder(['Backtrack']);
    const total = 3 * Math.pow(2, n - 1);

    const nodes = [{ id: 0, label: '•', children: [] }];
    const state = {}, notes = {};
    const stack = [0];
    const cur = [];
    let count = 0, ansText = '';
    const add = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label, children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    /* ci = index of the letter the loop is at (null hides), tone = how it is shown; lastTone marks the last letter of cur */
    const views = (ci, tone, hot, lastTone) => {
      const marks = { ...state }, edgeMarks = {};
      stack.forEach((id, i) => {
        const top = i === stack.length - 1;
        if (state[id] === 'match') { if (i) edgeMarks[stack[i - 1] + '>' + id] = 'match'; return; }
        marks[id] = top ? (lastTone || 'cur') : 'path';
        if (i) edgeMarks[stack[i - 1] + '>' + id] = top ? 'cur' : 'path';
      });
      const topTone = state[stack[stack.length - 1]] === 'match' ? 'match' : (lastTone || 'cur');
      const curMarks = {};
      cur.forEach((_, i) => { curMarks[i] = i === cur.length - 1 ? topTone : (topTone === 'match' ? 'match' : 'path'); });
      return [
        { type: 'tree', wide: true, label: 'decision tree: each node is one letter added to cur; under a full string is its number in the list', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'array', label: 'the letters to choose from', items: ABC, marks: ci != null && tone ? { [ci]: tone } : {}, pointers: { ch: ci }, showIndex: false },
        { type: 'array', label: pick(`cur (the string being built, needs ${n} letter${n > 1 ? 's' : ''})`, `cur (the list of letters chosen so far, needs ${n} letter${n > 1 ? 's' : ''})`), items: cur, marks: curMarks, showIndex: false, emptyText: pick('""  (empty)', '[]  (empty)') },
        { type: 'vars', items: { n, k, count, ans: q(ansText) }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Happy strings counted', text: `${count} of the ${k} needed` });
    const setup = [L('getHappyString('), L('dfs(new StringBuilder(), n, k)')];

    r.step({
      lines: setup, views: views(null, null), answer: ans(),
      html: `<p><b>Goal:</b> a <b>happy string</b> uses only the letters a, b and c, and never has the same letter twice in a row ("aba" is happy, "abb" is not). Sort all happy strings of length <b>${n}</b> like words in a dictionary and return the <b>${nth(k)}</b> one, or the empty string if there are fewer than ${k}.</p>`
        + `<p><b>The plan:</b> writing out every string of a, b, c and filtering afterwards wastes work on strings that were already ruined by their first two letters. Instead, build strings one letter at a time, always trying a, then b, then c, and refuse a letter the moment it repeats the one before it. Strings then come out already in dictionary order, so just count them and stop at number ${k}.</p>`,
    });
    r.step({
      lines: setup, views: views(null, null), answer: ans(),
      html: `<p><b>Reading the picture:</b> the <b>decision tree</b> grows as the code runs. The dot is the empty string, and every other node is one letter added. A path from the dot down to a node spells a string. The row <b>a b c</b> shows the letters, where the pointer <code>ch</code> marks the one the loop is trying. <b>cur</b> is the string being built ${pick('(a <code>StringBuilder</code>, Java\'s editable string)', '(a <code>list</code> of letters, because a Python string cannot be changed; the letters are joined into a string at the end)')}. The chips show <code>n</code>, <code>k</code>, <code>count</code>, how many full happy strings have been seen, and <code>ans</code>.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let firstChoose = true, firstLeaf = true, firstReject = true, firstUndo = true;

    function dfs(id) {
      if (cur.length === n) {
        count++;
        notes[id] = '#' + count;
        const word = cur.join('');
        if (count === k) {
          state[id] = 'match'; ansText = word;
          r.step({
            lines: [L('cur.length() == n'), L('count++'), L('count == k) ans'), L('return count == k')], views: views(null, null, ['count', 'ans']), answer: ans(),
            html: `<p>cur = ${q(word)} has ${n} letter${n > 1 ? 's' : ''}: a full happy string${firstLeaf ? '. This stopping point of a recursion is called a <b>base case</b>' : ''}.</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b> <span class="eq">= k</span></div><p><span class="eq">This is the ${nth(k)} happy string.</span> Store it in <code>ans</code> and return <code>${T}</code>, the signal that the search is over.</p>`,
          });
          firstLeaf = false;
          return true;
        }
        state[id] = 'done';
        const routine = rep('leaf', 3);
        r.step({
          routine, recap: `${q(word)} counted as number ${count}`,
          lines: [L('cur.length() == n'), L('count++'), L('count == k) ans'), L('return count == k')], views: views(null, null, ['count']), answer: ans(),
          html: firstLeaf
            ? `<p>cur = ${q(word)} has ${n} letter${n > 1 ? 's' : ''}, so it is a full happy string. This stopping point of a recursion is called a <b>base case</b>. Count it.</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b>, k = ${k}</div><p>${count} is not ${k} yet, so this is not the one. Return <code>${F}</code>, which tells the caller to keep searching. The small <b>#${count}</b> under the node is this string's number in the list.</p>`
            : `<p>cur = ${q(word)} is a full happy string, number <b>${count}</b>.</p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b>, k = ${k}</div><p>Not the ${nth(k)} yet: return <code>${F}</code> and keep searching.</p>`,
        });
        firstLeaf = false;
        return false;
      }
      for (let ci = 0; ci < 3; ci++) {
        const ch = ABC[ci], len = cur.length, before = q(cur.join(''));
        if (len > 0 && cur[len - 1] === ch) {
          const routine = rep('reject', 2);
          r.step({
            routine, recap: `${ch} would repeat the last letter of ${before}: skipped`,
            lines: [L('for (char ch'), L('int len'), L('cur.charAt(len - 1) == ch'), L('same as last letter')], views: views(ci, 'bad', [], 'read'), answer: ans(),
            html: firstReject
              ? `<p>With cur = ${before}, try <b>${ch}</b>. <code>${pick('cur.charAt(len - 1)', 'cur[length - 1]')}</code> reads the last letter of cur, and it is also ${ch}.</p><div class="calc"><span class="no">last letter ${ch} == ${ch}</span> → "${cur.join('')}${ch}" would have two ${ch}'s in a row</div><p><span class="no">Rejected.</span> <code>continue</code> jumps to the next letter, and no string starting with "${cur.join('')}${ch}" is ever built.</p>`
              : `<p>With cur = ${before}, try <b>${ch}</b>. <span class="no">Rejected:</span> the last letter of cur is also ${ch}, and a happy string never repeats a letter side by side.${ci === 2 ? ' c was the last letter to try here.' : ''}</p>`,
          });
          firstReject = false;
          continue;
        }
        const child = add(id, ch);
        stack.push(child); cur.push(ch);
        const routine = rep('choose', 4) && len > 0;
        let extra = '';
        if (firstChoose) {
          extra = `<p><code>${pick('dfs(cur, n, k)', 'dfs(cur)')}</code>: the ${fn} calls itself to pick the next letter. That is recursion: a ${fn} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on. The call answers <code>${T}</code> if the ${nth(k)} string was found below it.</p>`;
        }
        r.step({
          routine, recap: `chose ${ch}: cur = ${q(cur.join(''))}`,
          lines: [L('for (char ch'), L('int len'), L('cur.charAt(len - 1) == ch'), L('// choose'), L('// found: stop')], views: views(ci, 'cur', []), answer: ans(),
          html: (firstChoose
            ? `<p><b>Choose.</b> The loop tries the letters in the order a, b, c. cur is empty, so there is no last letter to clash with: append <b>${ch}</b>. cur = ${q(cur.join(''))}, and a node "${ch}" appears in the tree.</p>`
            : len === 0
              ? `<p>Back at the first letter, with cur empty. Try <b>${ch}</b>: nothing to clash with, so choose it. cur = ${q(cur.join(''))}. Every string from here on starts with ${ch}, so they all come after the ${count} counted so far.</p>`
              : `<p>With cur = ${before}, try <b>${ch}</b>: it differs from the last letter, ${cur[len - 1]}, so choose it. cur = ${q(cur.join(''))}.</p>`)
            + extra,
        });
        firstChoose = false;
        if (dfs(child)) return true;
        const full = q(cur.join(''));
        stack.pop(); cur.pop();
        state[child] = 'done';
        const routineU = rep('undo', 3) && len > 0;
        r.step({
          routine: routineU, recap: `removed ${ch}, cur back to ${q(cur.join(''))}`,
          lines: [L('// found: stop'), L('// undo')], views: views(ci, null, []), answer: ans(),
          html: firstUndo
            ? `<p>The inner call returned <code>${F}</code>: ${len + 1 === n ? `${full} was not the ${nth(k)} string` : `the ${nth(k)} string does not start with ${full}`}. The code is back in the call where cur was ${q(cur.join(''))}.</p><p><b>Undo.</b> ${pick(`<code>cur.deleteCharAt(len)</code> removes the letter at position ${len}, the ${ch} just added,`, `<code>cur.pop()</code> removes the last letter of the list, the ${ch} just added,`)} so cur is ${q(cur.join(''))} again, exactly as it was before the choice. cur is one shared ${pick('string', 'list')}, so without this line the ${ch} would wrongly stay in everything tried next. Grey nodes are finished.</p>`
            : `<p>${len + 1 === n ? `${full} was not the ${nth(k)} string.` : `Every happy string starting with ${full} has been counted (${count} so far), and none was the ${nth(k)}.`} <b>Undo</b>: remove ${ch}, cur is back to ${q(cur.join(''))}. ${ci < 2 ? `The loop moves on to <b>${ABC[ci + 1]}</b>.` : 'c was the last letter to try here, so this call returns ' + F + ' too.'}</p>`,
        });
        firstUndo = false;
      }
      return false;
    }
    const found = dfs(0);

    if (found) {
      r.step({
        lines: [L('// found: stop'), L('return ans')], views: views(null, null, ['ans']), done: true,
        answer: { label: `Happy string number ${k}`, text: q(ansText) },
        html: `<p>The <code>${T}</code> travels back up: every call that was waiting sees it and returns <code>${T}</code> at once, so no more letters are tried${count < total ? ` and the remaining ${total - count} happy string${total - count > 1 ? 's are' : ' is'} never built` : ''}.</p><p><span class="eq">The ${nth(k)} happy string of length ${n} is ${q(ansText)}.</span> It is correct because trying a before b before c at every position produces the strings in dictionary order, and exactly ${k - 1} happy string${k - 1 === 1 ? ' was' : 's were'} counted before it.</p>`,
      });
    } else {
      stack.length = 0; state[0] = 'done';
      r.step({
        lines: [L('return false'), L('return ans')], views: views(null, null, ['count', 'ans']), done: true,
        answer: { label: `Happy string number ${k}`, text: '"" (there is none)' },
        html: `<p>The first loop has finished and every call returned <code>${F}</code>: the whole tree has been built.</p><p><span class="no">Only ${count} happy strings of length ${n} exist, fewer than k = ${k}.</span> <code>ans</code> was never set, so the ${fn} returns the empty string. That is certain because every happy string was counted once: 3 choices for the first letter, then 2 for each later one, which is ${n > 1 ? `3${' × 2'.repeat(n - 1)} = ` : ''}${total}.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'kth-happy-string',
    category: 'Backtracking',
    title: 'The k-th Lexicographical String of All Happy Strings of Length n',
    subtitle: 'Build strings in dictionary order, count them, stop at number k',
    goal: 'Find the k-th string, in dictionary order, among the strings of a, b, c of length n that never repeat a letter side by side.',
    complexity: 'O(k · n) time, at most O(3 · 2ⁿ⁻¹) · O(n) space',
    idea: 'A happy string uses only a, b, c and has no two equal neighbours. Return the k-th one of length n in dictionary order, or "" if there are fewer than k. Generating all 3ⁿ strings and filtering is wasteful. Backtracking that always tries a, then b, then c, and skips a letter equal to the previous one, produces exactly the happy strings, already sorted, so count them and stop at the k-th.',
    insight: both(`try 'a', 'b', 'c' in that order   <span class="k">→ strings come out in dictionary order</span>
ch == last letter of cur         <span class="k">→ skip</span>
cur.length() == n                <span class="k">→ count++; if count == k, this is the answer</span>
<span class="k">return true stops every waiting call at once</span>`, `try "a", "b", "c" in that order   <span class="k">→ strings come out in dictionary order</span>
ch == last letter of cur         <span class="k">→ skip</span>
len(cur) == n                    <span class="k">→ count += 1; if count == k, this is the answer</span>
<span class="k">return True stops every waiting call at once</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n, the length (1 to 3)', type: 'int', lo: 1, hi: 3, value: 3 },
      { id: 'k', label: 'k (1 to 15)', type: 'int', lo: 1, hi: 15, value: 9 },
    ],
    presets: [
      { label: 'n = 3, k = 9', values: { n: 3, k: 9 } },
      { label: 'n = 2, k = 4', values: { n: 2, k: 4 } },
      { label: 'n = 1, k = 3', values: { n: 1, k: 3 } },
      { label: 'too few: n = 2, k = 7', values: { n: 2, k: 7 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the letter just chosen' },
      { tone: 'read', label: 'comparing: the last letter of cur, checked against the new letter' },
      { tone: 'match', label: 'accepted: the k-th happy string' },
      { tone: 'bad', label: 'rejected: a letter equal to the one before it' },
      { tone: 'path', label: 'kept aside: letters chosen earlier, waiting for the calls below them' },
      { tone: 'done', label: 'finished: counted strings and fully explored branches' },
      { label: '#3 under a node: the third happy string in dictionary order' },
    ],
    answerHint: 'The answer appears when count reaches k',
    openAt: 5,
    build,
  });
})();
