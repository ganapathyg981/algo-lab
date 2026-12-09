/* Merge Strings Alternately: one pointer per word, take a letter from each in turn. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const q = c => `'${esc(c)}'`;

  function build({ word1, word2 }, L) {
    const w1 = [...word1], w2 = [...word2];
    const r = recorder(['Take turns', 'Leftover']);
    let i = 0, j = 0;
    const res = [], m1 = {}, m2 = {}, mr = {};
    const pieces = [];                              /* what the Python list holds: letters, then the two leftover slices */
    const pyList = () => `[${pieces.map(x => `"${esc(x)}"`).join(', ')}]`;
    const resCalc = () => `<div class="calc">res = ${L(`"${esc(res.join(''))}"`, pyList())}</div>`;

    const views = (e1, e2, er, hot) => [
      { type: 'array', label: 'word1', items: w1, marks: { ...m1, ...e1 }, pointers: { i } },
      { type: 'array', label: 'word2', items: w2, marks: { ...m2, ...e2 }, pointers: { j } },
      { type: 'array', label: L('res (the merged string being built)', 'res (a list of pieces, joined at the end)'), items: L(res, pieces.map(x => (x === '' ? '""' : x))), marks: { ...mr, ...er }, emptyText: '(empty so far)' },
      { type: 'vars', items: { i, j }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> merge <b>${esc(word1)}</b> and <b>${esc(word2)}</b> by taking letters in turn: first from word1, then from word2, and so on. If one word is longer, its extra letters go at the end.</p>`
        + `<p><b>The plan:</b> keep one position marker per word. Each round copies one letter from each word into the result and moves both markers one step. When one word runs out, copy what is left of the other.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the rows <code>word1</code> and <code>word2</code> are the two inputs, one letter per cell, with positions (indices) counted from 0. <code>i</code> and <code>j</code> are pointers, markers that remember the next letter to take from each word. ${L(`The row <code>res</code> is the answer being built; a <code>StringBuilder</code> is Java's tool for building a string piece by piece, and <code>append</code> adds to its end.`, `The row <code>res</code> is the answer being built. It is a list of pieces: <code>res.append(x)</code> adds a piece to its end, and the pieces are joined into one string at the very end.`)} The chips show <code>i</code> and <code>j</code> as numbers.</p>`,
    });

    let round = 0;
    while (i < w1.length && j < w2.length) {
      round++;
      const routine = round > 2;
      const c1 = w1[i], at1 = i;
      res.push(c1); pieces.push(c1); m1[i] = 'done'; i++;
      r.step({
        phase: 0, lines: [4, 5], views: views({ [at1]: 'cur' }, null, { [res.length - 1]: 'cur' }, ['i']), routine,
        recap: routine ? `appended ${q(c1)} from word1` : undefined,
        html: `<p>${round === 1 ? `Both words still have letters (${L('<code>&amp;&amp;</code> means "and": both conditions must hold', '<code>and</code>: both conditions must hold')}). ` : ''}Take ${q(c1)} from <code>word1[${at1}]</code> and add it to the end of <code>res</code>.</p>`
          + (round === 1 ? L(`<p><code>i++</code> inside the brackets means: use the current <code>i</code> (${at1}) to read the letter, then add 1 to <code>i</code>. So <code>i</code> is now ${i}.</p>`, `<p><code>res.append(word1[i])</code> reads the letter at the current <code>i</code> (${at1}) and adds it. Then <code>i += 1</code> adds 1 to <code>i</code>, so <code>i</code> is now ${i}.</p>`) : `<p><code>i</code> moves to ${i}.</p>`)
          + resCalc(),
      });
      mr[res.length - 1] = 'done';
      const c2 = w2[j], at2 = j;
      res.push(c2); pieces.push(c2); m2[j] = 'done'; j++;
      r.step({
        lines: [6], views: views(null, { [at2]: 'cur' }, { [res.length - 1]: 'cur' }, ['j']), routine,
        recap: routine ? `appended ${q(c2)} from word2` : undefined,
        html: `<p>Now word2's turn: take ${q(c2)} from <code>word2[${at2}]</code>, add it to <code>res</code>, and move <code>j</code> to ${j}.</p>${resCalc()}`,
      });
      mr[res.length - 1] = 'done';
    }

    const rest1 = w1.slice(i), rest2 = w2.slice(j);
    const from = res.length;
    const er = {};
    rest1.concat(rest2).forEach((c, k) => { res.push(c); er[from + k] = 'cur'; });
    pieces.push(rest1.join(''), rest2.join(''));
    const erShown = L(er, { [from]: 'cur', [from + 1]: 'cur' });
    const e1 = {}, e2 = {};
    rest1.forEach((_, k) => { e1[i + k] = 'cur'; });
    rest2.forEach((_, k) => { e2[j + k] = 'cur'; });
    const ended = i >= w1.length && j >= w2.length ? `Both words ran out together (<code>i = ${i}</code>, <code>j = ${j}</code>)`
      : i >= w1.length ? `word1 has run out (<code>i = ${i}</code> is past its last index)` : `word2 has run out (<code>j = ${j}</code> is past its last index)`;
    const sub = L(`<code>substring(k)</code> means "everything from position k to the end"; when k is past the last letter it is an empty piece and adds nothing.`,
      `<code>word1[i:]</code> is a slice: "everything from position i to the end". When i is past the last letter the slice is the empty string <code>""</code>, which adds nothing to the answer.`);
    r.step({
      phase: 1, lines: [8, 9], views: views(e1, e2, erShown),
      html: `<p>${ended}, so the turn-taking loop stops. ${sub}</p>`
        + `<div class="calc">${L(`word1.substring(${i})`, `word1[${i}:]`)} = "${esc(rest1.join(''))}", ${L(`word2.substring(${j})`, `word2[${j}:]`)} = "${esc(rest2.join(''))}"</div>`
        + `<p>${L(rest1.length || rest2.length ? `The leftover <b>${esc(rest1.concat(rest2).join(''))}</b> is added to the end of <code>res</code> in one go.` : 'Nothing is left over, so nothing more is added.',
          `Both slices are appended to <code>res</code> as two more pieces. ${rest1.length || rest2.length ? `That puts the leftover <b>${esc(rest1.concat(rest2).join(''))}</b> at the end.` : 'Both are empty, so nothing is left over and the answer does not grow.'}`)}</p>`,
    });
    rest1.forEach((_, k) => { m1[i + k] = 'done'; });
    rest2.forEach((_, k) => { m2[j + k] = 'done'; });
    const all = {};
    L(res, pieces).forEach((_, k) => { all[k] = 'match'; });
    const out = res.join('');
    r.step({
      lines: [10], views: views(null, null, all), done: true, answer: { label: 'Merged', text: out },
      html: `<p><span class="eq">The merged string is ${esc(out)}.</span> It is correct because each round took exactly one letter from each word in order, and the longer word's remaining letters were added unchanged at the end. ${L('<code>toString()</code> turns the builder into a normal string.', '<code>"".join(res)</code> glues the pieces of the list together into one string.')}</p>`,
    });
    return r.finish();
  }

  const insight = (turn, rest) => `while both have letters   <span class="k">→ ${turn}</span>
<span class="k">after the loop at most one word has letters left</span>
${rest}   <span class="k">→ one of them is empty</span>`;

  AlgoLab.register({
    id: 'merge-strings-alternately',
    category: 'Two Pointers',
    title: 'Merge Strings Alternately',
    subtitle: 'One pointer per word, take letters in turn',
    goal: 'Weave two words together letter by letter, then add whatever is left of the longer one.',
    complexity: 'O(n + m) time · O(n + m) space for the result',
    idea: 'Merge two strings by alternating letters, starting with word1; extra letters of the longer word go at the end. One pointer per word remembers the next letter to take. While both words have letters, take one from each; afterwards append the leftover.',
    insight: both(insight('append word1[i++], then word2[j++]', 'append word1 from i, word2 from j'), insight('append word1[i], i += 1, then word2[j], j += 1', 'append word1[i:] and word2[j:]')),
    code: {
      lang: 'Java',
      lines: [
        'static String mergeAlternately(String word1, String word2) {',
        '    StringBuilder res = new StringBuilder();',
        '    int i = 0, j = 0;',
        '    while (i < word1.length() && j < word2.length()) {',
        '        res.append(word1.charAt(i++));',
        '        res.append(word2.charAt(j++));',
        '    }',
        '    res.append(word1.substring(i));',
        '    res.append(word2.substring(j));',
        '    return res.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'word1', label: 'word1 (1 to 8)', type: 'text', max: 8, min: 1, value: 'abc' },
      { id: 'word2', label: 'word2 (1 to 8)', type: 'text', max: 8, min: 1, value: 'pqrst' },
    ],
    presets: [
      { label: 'word2 longer', values: { word1: 'abc', word2: 'pqrst' } },
      { label: 'same length', values: { word1: 'abc', word2: 'pqr' } },
      { label: 'word1 longer', values: { word1: 'abcdef', word2: 'pq' } },
      { label: 'one letter each', values: { word1: 'a', word2: 'z' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter being copied' },
      { tone: 'match', label: 'accepted: the finished merged string' },
      { tone: 'done', label: 'finished: already copied' },
    ],
    answerHint: 'Nothing merged yet',
    openAt: 2,
    build,
  });
})();
