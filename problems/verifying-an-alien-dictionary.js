/* Verifying an Alien Dictionary: compare each pair of neighbouring words letter by letter, using the alien order. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ words, order }, L) {
    order = String(order || '').toLowerCase();
    if (order.length !== 26 || new Set(order).size !== 26 || /[^a-z]/.test(order)) throw new Error('The order must use each of the 26 letters a to z exactly once.');
    if (!Array.isArray(words) || !words.length) throw new Error('Enter at least one word.');

    const r = recorder(['Rank the letters', 'Compare neighbours']);
    const rank = {};
    let ranked = false;
    const used = [...new Set(words.join(''))].sort((x, y) => order.indexOf(x) - order.indexOf(y));
    const pairState = {};                          /* word index -> tone for the words row */
    const qt = c => L(`'${esc(c)}'`, `"${esc(c)}"`);   /* a letter as each language writes it */
    const q = c => `<b>${qt(c)}</b>`;
    const T = L('true', 'True'), F = L('false', 'False');

    /* One helper draws every step. o: { w, j, tones: [toneA, toneB], hotRank: [letters], vars } */
    const views = (o = {}) => {
      const w = o.w, a = w == null ? null : words[w], b = w == null ? null : words[w + 1];
      const wm = { ...pairState };
      if (w != null) { wm[w] = wm[w + 1] = 'cur'; }
      Object.assign(wm, o.wordMarks || {});
      const rm = {};
      (o.hotRank || []).forEach(c => { rm['0,' + used.indexOf(c)] = 'read'; });
      const lm = t => (o.j != null && t ? { [o.j]: t } : {});
      const tones = o.tones || [];
      return [
        { type: 'grid', label: 'rank: position of each letter in the alien alphabet (only the letters these words use)',
          colLabels: used, rowLabels: ['rank'], cells: [used.map(c => ranked ? rank[c] : '')], marks: rm },
        { type: 'array', label: 'words, in the order given', items: words, marks: wm, pointers: { w: w ?? null } },
        { type: 'array', label: 'a = the earlier word of the pair', items: a ? a.split('') : [], marks: lm(tones[0]),
          pointers: { j: a && o.j != null ? o.j : null }, emptyText: '(no pair yet)' },
        { type: 'array', label: 'b = the word right after it', items: b ? b.split('') : [], marks: lm(tones[1]),
          pointers: { j: b && o.j != null ? o.j : null }, emptyText: '(no pair yet)' },
        { type: 'vars', items: { w: w ?? '–', j: o.j ?? '–', ra: o.ra ?? '–', rb: o.rb ?? '–' }, hot: o.hot || [] },
      ];
    };

    const list = words.map(x => `"${esc(x)}"`).join(', ');
    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> an alien language uses our 26 letters in a different order: <code>${esc(order)}</code>. Decide whether the words ${list} are sorted the way an alien dictionary would sort them.</p>`
        + `<p><b>The plan:</b> a list is sorted exactly when every word and the word right after it are in the right order, so only neighbouring pairs need checking. For each pair, walk both words letter by letter until the first place they differ. That one letter decides the pair.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the <code>rank</code> table will say where each letter stands in the alien alphabet (0 = first), so two letters can be compared by comparing two numbers. The row <code>words</code> is the input, and <code>w</code> points at the earlier word of the pair being checked. The rows <code>a</code> and <code>b</code> spell out that pair, and the pointer <code>j</code> (a marker on one position) sits on the letter being compared in both. The chips show <code>ra</code> and <code>rb</code>, the ranks of those two letters.</p>`,
    });

    order.split('').forEach((c, i) => { rank[c] = i; });
    ranked = true;
    r.step({
      lines: [2, 3, 4], views: views({ hotRank: used }),
      html: `<p>Fill <code>rank</code>: walk the alien alphabet once and store each letter's position. ${L(`<code>order.charAt(i) - 'a'</code> turns a letter into a number from 0 to 25 (a → 0, b → 1, …), which is the slot of the array used for that letter.`, `<code>ord(order[i]) - ord("a")</code> turns a letter into a number from 0 to 25 (a → 0, b → 1, …): <code>ord</code> gives the code number of a character, and taking away the code of "a" leaves the distance from a. That number is the slot of the list used for that letter.`)}</p>`
        + `<div class="calc">${used.map(c => `${esc(c)} → ${rank[c]}`).join(' · ')}</div>`
        + `<p>Without this table, every comparison would have to search the 26-letter string for both letters. Now a comparison is one ${L('array', 'list')} look-up per letter.</p>`,
    });

    const seen = {};
    const repeat = (kind, keep = 2) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let result = true, saidBreak = false, saidPrefix = false;

    if (words.length === 1) {
      r.step({
        phase: 1, lines: [5, 15], views: views(), done: true, answer: { label: 'Sorted', text: T },
        html: `<p>There is only one word, so there is no pair of neighbours to check and the loop never runs.</p><p><span class="eq">A single word is always sorted.</span> Return <code>${T}</code>.</p>`,
      });
      return r.finish();
    }

    outer:
    for (let w = 0; w + 1 < words.length; w++) {
      const a = words[w], b = words[w + 1];
      r.step({
        phase: 1, lines: [5, 6], views: views({ w }), routine: repeat('pair', 2), recap: `next pair: "${esc(a)}" and "${esc(b)}"`,
        html: `<p>Pair ${w + 1} of ${words.length - 1}: <code>a</code> = "${esc(a)}" and <code>b</code> = "${esc(b)}". For the list to be sorted, <code>a</code> must come before <code>b</code> (or be equal to it).</p>`
          + (w === 0 ? `<p>Compare them one position at a time, starting at <code>j = 0</code>.</p>` : ''),
      });
      let settled = false;
      for (let j = 0; j < a.length; j++) {
        if (j === b.length) {
          result = false;
          pairState[w] = pairState[w + 1] = 'bad';
          r.step({
            lines: [7, 8], views: views({ w, j, tones: ['bad', null], wordMarks: { [w]: 'bad', [w + 1]: 'bad' }, hot: ['j'] }), done: true,
            answer: { label: 'Sorted', text: F },
            html: `<p><code>j = ${j}</code> has reached the end of <code>b</code> ("${esc(b)}"), but <code>a</code> ("${esc(a)}") still has the letter ${q(a[j])} left. Every letter so far was equal, so <code>b</code> is the start of <code>a</code>.</p>`
              + `<div class="calc">j == ${L('b.length()', 'len(b)')} → ${j} == ${b.length} → return ${F}</div>`
              + `<p><span class="no">Not sorted.</span> When one word is the beginning of another, the shorter word must come first in any dictionary ("app" before "apple"), and here the longer one is first. One wrong pair is enough, so return <code>${F}</code>.</p>`,
          });
          break outer;
        }
        const ra = rank[a[j]], rb = rank[b[j]];
        if (ra === rb) {
          r.step({
            lines: [7, 9, 10], views: views({ w, j, tones: ['read', 'read'], hotRank: [a[j]], ra, rb, hot: ['ra', 'rb'] }),
            routine: repeat('equal'), recap: `position ${j}: both words have ${qt(a[j])}, moved on`,
            html: `<p>Position ${j}: both words have ${q(a[j])}.</p><div class="calc">ra = rank[${esc(a[j])}] = ${ra}, rb = rank[${esc(b[j])}] = ${rb} → equal</div>`
              + `<p>Equal letters decide nothing. Neither <code>if</code> fires, so <code>j</code> moves to the next position.</p>`,
          });
          continue;
        }
        if (ra < rb) {
          pairState[w] = 'done';
          r.step({
            lines: [9, 10, 11], views: views({ w, j, tones: ['match', 'match'], hotRank: [a[j], b[j]], ra, rb, hot: ['ra', 'rb'] }),
            routine: repeat('less'), recap: `"${esc(a)}" before "${esc(b)}" is correct: ${qt(a[j])} (rank ${ra}) comes before ${qt(b[j])} (rank ${rb})`,
            html: `<p>Position ${j} is the first place the words differ: ${q(a[j])} in <code>a</code>, ${q(b[j])} in <code>b</code>.</p>`
              + `<div class="calc">ra = rank[${esc(a[j])}] = ${ra} &lt; rb = rank[${esc(b[j])}] = ${rb}</div>`
              + `<p><span class="eq">This pair is in the right order.</span> ${saidBreak ? 'The later letters do not matter, so <code>break</code> ends this pair.' : 'The first different letter decides a dictionary comparison all by itself ("cat" comes before "dog" whatever follows), so the remaining letters are never read. <code>break</code> leaves the inner loop and the code moves to the next pair.'}</p>`,
          });
          saidBreak = true;
          settled = true;
          break;
        }
        result = false;
        pairState[w] = pairState[w + 1] = 'bad';
        r.step({
          lines: [9, 10, 12], views: views({ w, j, tones: ['bad', 'bad'], wordMarks: { [w]: 'bad', [w + 1]: 'bad' }, hotRank: [a[j], b[j]], ra, rb, hot: ['ra', 'rb'] }), done: true,
          answer: { label: 'Sorted', text: F },
          html: `<p>Position ${j} is the first place the words differ: ${q(a[j])} in <code>a</code>, ${q(b[j])} in <code>b</code>.</p>`
            + `<div class="calc">ra = rank[${esc(a[j])}] = ${ra} &gt; rb = rank[${esc(b[j])}] = ${rb}</div>`
            + `<p><span class="no">Wrong order.</span> In the alien alphabet ${q(b[j])} comes before ${q(a[j])}, so "${esc(b)}" should stand before "${esc(a)}". One wrong pair means the list is not sorted, so return <code>${F}</code> without checking the rest.</p>`,
        });
        break outer;
      }
      if (!settled) {
        pairState[w] = 'done';
        const same = a === b;
        r.step({
          lines: [7, 5], views: views({ w, j: L(a.length, a.length ? a.length - 1 : null), hot: ['j'] }),
          routine: saidPrefix && repeat('prefix', 1), recap: `"${esc(a)}" before "${esc(b)}" is correct: ${same ? 'the words are equal' : 'the shorter word comes first'}`,
          html: `<p>${L(`<code>j = ${a.length}</code> has reached the end of <code>a</code> ("${esc(a)}") and no letter differed.`, `<code>range(len(a))</code> has no position after ${a.length - 1} to give, so <code>j</code> stops at the last letter of <code>a</code> ("${esc(a)}"). No letter differed.`)} ${same ? 'The two words are identical.' : `So "${esc(a)}" is the beginning of "${esc(b)}".`}</p>`
            + `<p><span class="eq">This pair is in the right order.</span> ${same ? 'Equal words may stand next to each other.' : 'A dictionary puts the shorter word first when it is the start of the longer one.'} The inner loop ends by itself and the code moves to the next pair.</p>`,
        });
        saidPrefix = true;
      }
    }

    if (result) {
      r.step({
        lines: [15], views: views(), done: true, answer: { label: 'Sorted', text: T },
        html: `<p>All ${words.length - 1} neighbouring ${words.length - 1 === 1 ? 'pair is' : 'pairs are'} in the right order and no <code>return ${F}</code> fired.</p>`
          + `<p><span class="eq">The list is sorted in the alien order: return ${T}.</span> If each word is no later than the next one, then the whole chain is in order, so checking neighbours was enough.</p>`,
      });
    }
    return r.finish();
  }

  const insight = no => `rank[letter] = its position in the alien alphabet
<span class="k">each neighbouring pair a, b: first j with a[j] != b[j]</span>
rank[a[j]] &lt; rank[b[j]] → pair fine
rank[a[j]] &gt; rank[b[j]] → ${no}
<span class="k">b runs out first (b is the start of a) → ${no}</span>`;

  AlgoLab.register({
    id: 'verifying-an-alien-dictionary',
    category: 'Arrays & Hashing',
    title: 'Verifying An Alien Dictionary',
    subtitle: 'Compare neighbouring words at the first letter that differs',
    goal: 'Given an alphabet in a strange order, decide whether a list of words is sorted according to it.',
    complexity: 'O(total letters) time · O(1) space',
    idea: 'An alien language uses the letters a to z in a different order, and we must say whether a word list is sorted in that order. Comparing every word with every other word is wasted work: a list is sorted exactly when each word and its <b>next</b> word are in order. For one pair, the first position where the letters differ decides it, and a table of letter ranks makes that comparison a number comparison.',
    insight: both(insight('false'), insight('False')),
    code: {
      lang: 'Java',
      lines: [
        'boolean isAlienSorted(String[] words, String order) {',
        '    int[] rank = new int[26];',
        '    for (int i = 0; i < 26; i++)',
        "        rank[order.charAt(i) - 'a'] = i;",
        '    for (int w = 0; w + 1 < words.length; w++) {',
        '        String a = words[w], b = words[w + 1];',
        '        for (int j = 0; j < a.length(); j++) {',
        '            if (j == b.length()) return false;  // b ended',
        "            int ra = rank[a.charAt(j) - 'a'];",
        "            int rb = rank[b.charAt(j) - 'a'];",
        '            if (ra < rb) break;         // pair is fine',
        '            if (ra > rb) return false;  // wrong order',
        '        }',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 'words', label: 'Words (up to 5)', type: 'words', max: 5, min: 1, maxLen: 8, value: ['hello', 'help', 'leet', 'leetcode'] },
      { id: 'order', label: 'Alien alphabet (26 letters)', type: 'text', max: 26, min: 26, value: 'hlabcdefgijkmnopqrstuvwxyz' },
    ],
    presets: [
      { label: 'sorted', values: { words: ['hello', 'help', 'leet', 'leetcode'], order: 'hlabcdefgijkmnopqrstuvwxyz' } },
      { label: 'wrong letter order', values: { words: ['word', 'world', 'row'], order: 'worldabcefghijkmnpqstuvxyz' } },
      { label: 'longer word first', values: { words: ['apple', 'app'], order: 'abcdefghijklmnopqrstuvwxyz' } },
      { label: 'one word', values: { words: ['kiwi'], order: 'zyxwvutsrqponmlkjihgfedcba' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the pair of words being checked' },
      { tone: 'read', label: 'comparing: the two letters at position j, and their ranks' },
      { tone: 'match', label: 'accepted: the letters that prove a pair is in order' },
      { tone: 'bad', label: 'rejected: the letters or words that break the order' },
      { tone: 'done', label: 'finished: a word whose pair with the next word passed' },
    ],
    answerHint: both('true only if every neighbouring pair passes.', 'True only if every neighbouring pair passes.'),
    openAt: 7,
    build,
  });
})();
