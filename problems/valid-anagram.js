/* Valid Anagram: count the letters of s in a hash map, then use the counts up with t. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s, t }, L) {
    const MAP = L('map', 'dictionary'), F = L('false', 'False'), T = L('true', 'True');
    s = String(s); t = String(t);
    const chars = [...new Set(s + t)];              /* fixed column order, so the table never jumps */
    const r = recorder(['Count the letters of s', 'Use them up with t']);
    const count = {};                               /* letter -> how many are still unused */
    const sMarks = {}, tMarks = {};
    const q = c => `'${esc(c)}'`;

    const views = (i, j, o = {}) => [
      { type: 'array', label: `s (length ${s.length})`, items: s.split(''), marks: { ...sMarks, ...o.sMarks }, pointers: { c: i } },
      { type: 'array', label: `t (length ${t.length})`, items: t.split(''), marks: { ...tMarks, ...o.tMarks }, pointers: { c: j } },
      { type: 'grid', label: L('count: the hash map (letter → how many still unused)', 'count: the dictionary (letter → how many still unused)'), colLabels: chars.map(c => `'${c}'`), rowLabels: ['count'],
        cells: [chars.map(c => (count[c] == null ? '–' : count[c]))], marks: o.mapMarks || {} },
      { type: 'vars', items: { c: o.c == null ? '–' : `'${o.c}'`, left: o.left ?? '–' }, hot: o.hot || [] },
    ];
    const col = c => '0,' + chars.indexOf(c);

    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> decide whether <b>"${esc(t)}"</b> is an anagram of <b>"${esc(s)}"</b>: the very same letters, each used the same number of times, in any order.</p>`
        + `<p><b>The plan:</b> sorting both words and comparing them works but sorting is slow. Instead count how many of each letter <code>s</code> has, then let every letter of <code>t</code> use one up. If a letter is ever needed and none is left, the answer is ${F}.</p>`,
    });
    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the rows <code>s</code> and <code>t</code> are the two words, one letter per cell, and <code>c</code> marks the letter being read. The table <code>count</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}: a lookup table that stores a value for each key and finds it in one quick step. Here the key is a letter and the value is how many of that letter are still unused; "–" means the letter has no entry yet. The chips show the letter <code>c</code> and <code>left</code>, the count found for it.</p>`,
    });

    if (s.length !== t.length) {
      r.step({
        lines: [2], views: views(null, null), done: true,
        answer: { label: 'Anagram', text: `${F} (lengths ${s.length} and ${t.length} differ)` },
        html: `<p><span class="no">Return ${F}.</span> "${esc(s)}" has ${s.length} letter${s.length === 1 ? '' : 's'} and "${esc(t)}" has ${t.length}. An anagram uses every letter exactly once, so two words of different lengths can never be anagrams, and no counting is needed.</p><div class="calc">${s.length} != ${t.length}</div>`,
      });
      return r.finish();
    }
    r.step({
      lines: [2, 3], views: views(null, null),
      html: `<p>Both words have ${s.length} letter${s.length === 1 ? '' : 's'}, so an anagram is still possible. Create the empty ${MAP} <code>count</code>.</p><div class="calc">${s.length} == ${t.length}</div>`,
    });

    const shown = { fresh: 0, again: 0, use: 0 };
    for (let i = 0; i < s.length; i++) {
      const c = s[i], old = count[c] || 0;
      const kind = count[c] == null ? 'fresh' : 'again';
      const routine = shown[kind] >= 2;
      if (!routine) shown[kind]++;
      count[c] = old + 1;
      r.step({
        phase: 0, routine, recap: `count[${q(c)}] went from ${old} to ${old + 1}`,
        lines: [4, 5], views: views(i, null, { sMarks: { [i]: 'cur' }, mapMarks: { [col(c)]: 'cur' }, c }),
        html: (i === 0 ? L(`<p><code>s.toCharArray()</code> turns the word into a list of its letters, and the loop hands them over one at a time as <code>c</code>.</p>`, `<p><code>for c in s</code> walks through the word and hands over its letters one at a time as <code>c</code>.</p>`) : '')
          + (kind === 'fresh'
            ? `<p>Letter ${q(c)} from <code>s</code> has no entry in the ${MAP} yet. <code>${L('getOrDefault(c, 0)', 'count.get(c, 0)')}</code> means "the stored count, or 0 if there is none", so it gives 0. Add one and store it.</p>`
            : `<p>Letter ${q(c)} from <code>s</code> is already in the ${MAP} with count ${old}. Add one and store it back.</p>`)
          + `<div class="calc">count[${q(c)}] = ${old} + 1 = <b>${old + 1}</b></div>`,
      });
      sMarks[i] = 'done';
    }

    let failAt = -1;
    for (let j = 0; j < t.length; j++) {
      const c = t[j], left = count[c] || 0;
      if (left === 0) {
        r.step({
          phase: 1, lines: [7, 8, 9], views: views(null, j, { tMarks: { [j]: 'bad' }, mapMarks: { [col(c)]: 'bad' }, c, left: 0, hot: ['left'] }),
          html: `<p>Letter ${q(c)} from <code>t</code> needs one unused ${q(c)} from <code>s</code>. ${count[c] == null ? `The ${MAP} has no entry for ${q(c)}: <code>s</code> never had this letter.` : `The ${MAP} says 0 are left: <code>s</code> has already given away every ${q(c)} it had.`} <span class="no">Nothing to pair it with.</span></p><div class="calc">left = count[${q(c)}] = <b>0</b></div>`,
        });
        failAt = j;
        break;
      }
      const routine = shown.use >= 2;
      if (!routine) shown.use++;
      count[c] = left - 1;
      r.step({
        phase: 1, routine, recap: `${q(c)} from t used one up: count[${q(c)}] went from ${left} to ${left - 1}`,
        lines: [7, 8, 9, 10], views: views(null, j, { tMarks: { [j]: 'cur' }, mapMarks: { [col(c)]: 'cur' }, c, left, hot: ['left'] }),
        html: (j === 0 ? `<p>Now walk through <code>t</code>. Every letter of <code>t</code> must be paired with one unused copy of the same letter from <code>s</code>.</p>` : '')
          + `<p>Letter ${q(c)} from <code>t</code>: the ${MAP} says ${left} ${left === 1 ? 'is' : 'are'} still unused, so this one can be paired. Use one up.</p><div class="calc">left = ${left}, count[${q(c)}] = ${left} - 1 = <b>${left - 1}</b></div>`,
      });
      tMarks[j] = 'done';
    }

    if (failAt >= 0) {
      const c = t[failAt];
      const inS = s.split(c).length - 1, inT = t.split(c).length - 1;
      r.step({
        phase: 1, lines: [9], views: views(null, failAt, { tMarks: { [failAt]: 'bad' }, mapMarks: { [col(c)]: 'bad' }, c, left: 0 }), done: true,
        answer: { label: 'Anagram', text: `${F} (t has more ${q(c)} than s)` },
        html: `<p><span class="no">Return ${F}.</span> "${esc(t)}" contains ${q(c)} ${inT} time${inT === 1 ? '' : 's'} but "${esc(s)}" ${inS === 0 ? 'does not contain it at all' : inS === 1 ? 'only once' : 'only ' + inS + ' times'}. The letter counts differ, so the words are not anagrams.</p>`,
      });
    } else {
      const all = {}, sm = {}, tm = {};
      chars.forEach((_, k) => { all['0,' + k] = 'match'; });
      for (let k = 0; k < s.length; k++) { sm[k] = 'match'; tm[k] = 'match'; }
      r.step({
        phase: 1, lines: [12], views: views(null, null, { sMarks: sm, tMarks: tm, mapMarks: all }), done: true,
        answer: { label: 'Anagram', text: T },
        html: `<p><span class="eq">Return ${T}.</span> Every letter of "${esc(t)}" was paired with its own unused letter of "${esc(s)}". The two words have the same length, so no letter of <code>s</code> is left over either: every count is back to 0. Same letters, same amounts.</p>`,
      });
    }
    return r.finish();
  }

  const idea = map => `Two words are anagrams when one is a reordering of the other. Sorting both and comparing takes n log n. Faster: count the letters of <code>s</code> in ${map} (a lookup table from a key to a value), then let each letter of <code>t</code> take one away. Running out of a letter means the words differ.`;
  const insight = (no, yes) => `<span class="k">different lengths → ${no} straight away</span>
for c in s:  count[c] += 1
for c in t:  count[c] == 0 <span class="k">→ ${no}</span>, else count[c] -= 1
<span class="k">same length and never ran out → every count ends at 0 → ${yes}</span>`;

  AlgoLab.register({
    id: 'valid-anagram',
    category: 'Arrays & Hashing',
    title: 'Valid Anagram',
    subtitle: both('Count letters in a hash map, then use them up', 'Count letters in a dictionary, then use them up'),
    goal: 'Decide whether two words are made of exactly the same letters, each used the same number of times.',
    complexity: 'O(n) time · O(k) space, k = distinct letters',
    idea: both(idea('a hash map'), idea('a dictionary')),
    insight: both(insight('false', 'true'), insight('False', 'True')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isAnagram(String s, String t) {',
        '    if (s.length() != t.length()) return false;',
        '    Map<Character, Integer> count = new HashMap<>();',
        '    for (char c : s.toCharArray()) {',
        '        count.put(c, count.getOrDefault(c, 0) + 1);',
        '    }',
        '    for (char c : t.toCharArray()) {',
        '        int left = count.getOrDefault(c, 0);',
        '        if (left == 0) return false;',
        '        count.put(c, left - 1);',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's (up to 8 letters)', type: 'text', max: 8, min: 1, value: 'anagram' },
      { id: 't', label: 't (up to 8 letters)', type: 'text', max: 8, min: 1, value: 'nagaram' },
    ],
    presets: [
      { label: 'anagram / nagaram', values: { s: 'anagram', t: 'nagaram' } },
      { label: 'rat / car (different letter)', values: { s: 'rat', t: 'car' } },
      { label: 'aacc / ccac (same letters, wrong amounts)', values: { s: 'aacc', t: 'ccac' } },
      { label: 'ab / abc (different lengths)', values: { s: 'ab', t: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter under c, and the cell of count being changed' },
      { tone: 'match', label: 'accepted: every letter paired, the words are anagrams' },
      { tone: 'bad', label: 'rejected: a letter of t with no unused copy left in s' },
      { tone: 'done', label: 'finished: a letter already counted or paired' },
    ],
    answerHint: 'Not decided yet',
    openAt: 4,
    build,
  });
})();
