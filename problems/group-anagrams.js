/* Group Anagrams: sorted letters are the key of a hash map from key to list of words. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ strs }, L) {
    const MAP = L('map', 'dictionary');
    const n = strs.length;
    const keyOf = w => w.split('').sort().join('');
    const rows = new Set(strs.map(keyOf)).size;     /* fixed table size, so the picture never jumps */
    const counts = {};
    strs.forEach(w => { counts[keyOf(w)] = (counts[keyOf(w)] || 0) + 1; });
    const cols = Math.max(...Object.values(counts));
    const r = recorder(['Group the words']);
    const groups = [];                              /* [key, [words]] in the order the keys were created */
    const strMarks = {};
    const find = key => groups.findIndex(g => g[0] === key);

    const views = (i, o = {}) => [
      { type: 'array', label: 'strs', items: strs, marks: { ...strMarks, ...o.strMarks }, pointers: { s: i } },
      { type: 'vars', items: { s: i == null ? '–' : `"${strs[i]}"`, 'key (letters of s, sorted)': o.key == null ? '–' : `"${o.key}"` }, hot: o.hot || [] },
      { type: 'grid', label: L('groups: the hash map (key → list of words with those letters)', 'groups: the dictionary (key → list of words with those letters)'),
        colLabels: ['key', ...Array.from({ length: cols }, (_, k) => `word ${k + 1}`)],
        cells: Array.from({ length: rows }, (_, g) => (g < groups.length
          ? [`"${groups[g][0]}"`, ...Array.from({ length: cols }, (_, k) => groups[g][1][k] || '')]
          : Array.from({ length: cols + 1 }, () => ''))),
        marks: o.gridMarks || {} },
    ];
    const show = () => '[' + groups.map(g => '[' + g[1].join(', ') + ']').join(', ') + ']';

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> sort the words <b>${strs.map(w => esc(w)).join(', ')}</b> into groups of anagrams: words made of exactly the same letters in a different order.</p>`
        + `<p><b>The plan:</b> comparing every word with every other word is slow. Instead give each word a label that all its anagrams share: its own letters in alphabetical order. Words with the same label go into the same group.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>strs</code> is the list of words, and <code>s</code> marks the word being handled. The chips show that word and its <code>key</code>, the label made by sorting its letters. The table <code>groups</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}: a lookup table that stores a value for each key and finds a key in one quick step. Here each row is one entry: the key on the left, and its value, the list of words that produced that key, on the right. It starts empty.</p>`,
    });

    const shown = { sort: 0 };
    for (let i = 0; i < n; i++) {
      const w = strs[i], key = keyOf(w);
      const sortRoutine = shown.sort >= 2;
      if (!sortRoutine) shown.sort++;
      r.step({
        routine: sortRoutine, recap: `"${w}" sorted gives the key "${key}"`,
        lines: [3, 4, 5, 6], views: views(i, { strMarks: { [i]: 'cur' }, key, hot: ['key (letters of s, sorted)'] }),
        html: `<p>Take the word "${esc(w)}". ${L('<code>toCharArray()</code> splits it into its letters, <code>Arrays.sort</code> puts them in alphabetical order, and <code>new String(letters)</code> glues them back into one piece of text.', '<code>sorted(s)</code> gives its letters as a list in alphabetical order, and <code>"".join(letters)</code> glues them back into one piece of text.')}</p><div class="calc">${w.split('').join(' ')}  → sorted →  ${key.split('').join(' ')}  → key = <b>"${key}"</b></div>`
          + (i === 0 ? `<p>Any anagram of "${esc(w)}" has the same letters, so sorting it gives this same key.</p>` : ''),
      });
      const g = find(key);
      if (g < 0) {
        groups.push([key, [w]]);
        const row = groups.length - 1;
        r.step({
          lines: [7, 8, 10], views: views(i, { strMarks: { [i]: 'cur' }, key, gridMarks: { [`${row},0`]: 'cur', [`${row},1`]: 'cur' } }),
          html: `<p>The word "${esc(w)}" has the key "${key}". Is that key in the ${MAP}? ${row === 0 ? `No, the ${MAP} is empty.` : `No: the ${MAP} holds ${groups.slice(0, row).map(x => `"${x[0]}"`).join(', ')}.`} So this is the first word with these letters. Create an entry for "${key}" with an empty list (<code>${L('new ArrayList&lt;&gt;()', '[]')}</code>), then add "${esc(w)}" to that list.</p><div class="calc">groups["${key}"] = [${esc(w)}]</div>`,
        });
      } else {
        const before = groups[g][1].slice();
        groups[g][1].push(w);
        r.step({
          lines: [7, 10], views: views(i, { strMarks: { [i]: 'cur' }, key, gridMarks: { [`${g},0`]: 'read', [`${g},${groups[g][1].length}`]: 'cur' } }),
          html: `<p>The word "${esc(w)}" has the key "${key}". Is that key in the ${MAP}? <span class="eq">Yes,</span> it already holds ${before.map(x => `"${esc(x)}"`).join(', ')}. Same key means same letters, so "${esc(w)}" is an anagram of ${before.length === 1 ? 'that word' : 'those words'}. <code>${L('groups.get(key)', 'groups[key]')}</code> fetches the list, and <code>${L('add', 'append')}</code> puts "${esc(w)}" at its end.</p><div class="calc">groups["${key}"] = [${groups[g][1].map(x => esc(x)).join(', ')}]</div>`,
        });
      }
      strMarks[i] = 'done';
    }

    const fin = {};
    groups.forEach((g, row) => { fin[`${row},0`] = 'match'; g[1].forEach((_, k) => { fin[`${row},${k + 1}`] = 'match'; }); });
    r.step({
      lines: [12], views: views(null, { gridMarks: fin }), done: true,
      answer: { label: 'Groups', text: show() },
      html: `<p><span class="eq">Return ${esc(show())}.</span> <code>groups.values()</code> hands back just the lists, without the keys. Two words landed in the same list exactly when their sorted letters were equal, which is exactly when they are anagrams, so the ${groups.length} list${groups.length === 1 ? ' is' : 's are'} the anagram group${groups.length === 1 ? '' : 's'}. The order of the groups does not matter.</p>`,
    });
    return r.finish();
  }

  const idea = table => `Group the words that are anagrams of each other. Checking every pair of words is slow. Sorting the letters of a word gives a label that is identical for all its anagrams, so ${table} from that label to a list of words builds every group in one pass.`;
  const insight = (miss, add) => `key = the letters of s in alphabetical order
<span class="k">"eat", "tea", "ate" all give the key "aet"</span>
${miss}<span class="k">→ start a new empty list for it</span>
${add}<span class="k">→ s joins the words that share its letters</span>`;

  AlgoLab.register({
    id: 'group-anagrams',
    category: 'Arrays & Hashing',
    title: 'Group Anagrams',
    subtitle: 'Sorted letters are the key of each group',
    goal: 'Put words that are made of the same letters into the same group.',
    complexity: 'O(n · k log k) time · O(n · k) space, n words of length k',
    idea: both(idea('a hash map (a lookup table from a key to a value)'), idea('a dictionary (Python\'s hash map: a lookup table from a key to a value)')),
    insight: both(insight('key not in groups   ', 'groups[key].add(s)  '), insight('key not in groups      ', 'groups[key].append(s)  ')),
    code: {
      lang: 'Java',
      lines: [
        'static List<List<String>> groupAnagrams(String[] strs) {',
        '    Map<String, List<String>> groups = new HashMap<>();',
        '    for (String s : strs) {',
        '        char[] letters = s.toCharArray();',
        '        Arrays.sort(letters);',
        '        String key = new String(letters);',
        '        if (!groups.containsKey(key)) {',
        '            groups.put(key, new ArrayList<>());',
        '        }',
        '        groups.get(key).add(s);',
        '    }',
        '    return new ArrayList<>(groups.values());',
        '}',
      ],
    },
    inputs: [
      { id: 'strs', label: 'Words (1 to 7, up to 6 letters each)', type: 'words', max: 7, min: 1, maxLen: 6, value: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] },
    ],
    presets: [
      { label: 'eat tea tan ate nat bat', values: { strs: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] } },
      { label: 'all one group', values: { strs: ['stop', 'pots', 'tops', 'spot'] } },
      { label: 'no anagrams at all', values: { strs: ['dog', 'cat', 'bird'] } },
      { label: 'one word', values: { strs: ['a'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the word under s, and the cells of groups being written' },
      { tone: 'read', label: 'looked at to decide: the key that was found in groups' },
      { tone: 'match', label: 'accepted: the finished groups' },
      { tone: 'done', label: 'finished: a word already placed in its group' },
    ],
    answerHint: 'No groups yet',
    openAt: 5,
    build,
  });
})();
