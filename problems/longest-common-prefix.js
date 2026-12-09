/* Longest Common Prefix: compare the words column by column (vertical scan). */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ strs }, L) {
    const at = (j, i) => L(`strs[${j}].charAt(${i})`, `strs[${j}][${i}]`);   /* how each language reads one letter */
    const m = strs.length, first = strs[0];
    const width = Math.max(...strs.map(w => w.length));
    const r = recorder(['Compare column by column']);
    const marks = {};                               /* 'row,col' -> tone, for columns already decided */
    const q = c => `'${esc(c)}'`;
    let agreed = 0;                                 /* columns proven equal in every word */

    const views = (i, j, o = {}) => [
      { type: 'grid', label: 'strs: one word per row, one letter per column', rowLabels: strs.map((_, k) => `strs[${k}]`),
        colLabels: Array.from({ length: width }, (_, k) => String(k)),
        cells: strs.map(w => Array.from({ length: width }, (_, k) => w[k] || '')), marks: { ...marks, ...o.marks } },
      { type: 'vars', items: { i: i ?? '–', c: i == null || i >= first.length ? '–' : `'${first[i]}'`, j: j ?? '–', 'prefix so far': `"${first.slice(0, agreed)}"` }, hot: o.hot || [] },
    ];
    const list = strs.map(w => `"${esc(w)}"`).join(', ');

    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> find the longest prefix, a run of letters at the very start, that ${m === 1 ? `the word ${list} begins with` : `all of ${list} begin with`}.</p>`
        + `<p><b>The plan:</b> stack the words and read them column by column: all the first letters, then all the second letters, and so on. The prefix ends at the first column where some word has a different letter or has run out of letters.</p>`,
    });
    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the table shows one word per row, and the numbers on top are the letter positions (indices), counted from 0. <code>i</code> is the column being checked and <code>c</code> is the letter the first word, <code>strs[0]</code>, has there. <code>j</code> is the row of the word being compared with <code>c</code>. The chip <code>prefix so far</code> shows the letters already proven equal in every word.</p>`,
    });

    const shown = { same: 0, col: 0 };
    let stop = null;                                /* { i, j, ranOut } when a column fails */
    for (let i = 0; i < first.length && !stop; i++) {
      const c = first[i];
      const colRoutine = shown.col >= 2 && m > 1;   /* with one word a column has no other step, so it stays */
      if (!colRoutine) shown.col++;
      r.step({
        routine: colRoutine, recap: `column ${i}: c = ${q(c)}`,
        lines: [2, 3], views: views(i, null, { marks: { [`0,${i}`]: 'cur' }, hot: ['i', 'c'] }),
        html: (i > 0 ? `<p>Column ${i - 1} agreed in every word, so it is part of the prefix and turns green.</p>` : '')
          + `<p>Column ${i}: take the letter the first word has there. ${L(`<code>charAt(${i})</code> means "the letter at index ${i}".`, `<code>strs[0][${i}]</code> means "the letter of the first word at index ${i}".`)}${m === 1 ? ' There is no other word that could disagree.' : ` Every other word must have ${q(c)} at index ${i} too.`}</p><div class="calc">c = ${at(0, i)} = <b>${q(c)}</b></div>`,
      });
      for (let j = 1; j < m; j++) {
        const w = strs[j];
        if (i === w.length) {
          r.step({
            lines: [4, 5], views: views(i, j, { marks: { [`0,${i}`]: 'cur', [`${j},${i}`]: 'bad' }, hot: ['j'] }),
            html: `<p>Compare with <code>strs[${j}]</code> = "${esc(w)}". <span class="no">It has no letter at index ${i}:</span> it is only ${w.length} letter${w.length === 1 ? '' : 's'} long. A common prefix cannot be longer than the shortest word, so the prefix stops here.</p><div class="calc">i == ${L(`strs[${j}].length()`, `len(strs[${j}])`)}: ${i} == ${w.length}</div>`,
          });
          stop = { i, j, ranOut: true };
          break;
        }
        if (w[i] !== c) {
          r.step({
            lines: [4, 5], views: views(i, j, { marks: { [`0,${i}`]: 'cur', [`${j},${i}`]: 'bad' }, hot: ['j'] }),
            html: `<p>Compare with <code>strs[${j}]</code> = "${esc(w)}". <span class="no">Its letter at index ${i} is ${q(w[i])}, not ${q(c)}.</span> The words stop agreeing in this column, so the prefix cannot include it.</p><div class="calc">${at(j, i)} = ${q(w[i])} != ${q(c)}</div>`,
          });
          stop = { i, j, ranOut: false };
          break;
        }
        const routine = shown.same >= 2 && !(colRoutine && j === 1);   /* a column never disappears entirely */
        if (!routine) shown.same++;
        r.step({
          routine, recap: `strs[${j}] also has ${q(c)} at index ${i}`,
          lines: [4, 5], views: views(i, j, { marks: { [`0,${i}`]: 'cur', [`${j},${i}`]: 'read' }, hot: ['j'] }),
          html: `<p>Column ${i}, <code>c = ${q(c)}</code>. Compare with <code>strs[${j}]</code> = "${esc(w)}": it is long enough, and its letter at index ${i} is also ${q(c)}. No disagreement${j === m - 1 ? `, and that was the last word: every word has ${q(c)} in column ${i}` : ', so go on to the next word'}.</p><div class="calc">${at(j, i)} = ${q(w[i])} == ${q(c)}</div>`,
        });
      }
      if (!stop) {
        for (let k = 0; k < m; k++) marks[`${k},${i}`] = 'match';
        agreed = i + 1;
      }
    }

    const prefix = first.slice(0, agreed);
    const fin = {};
    for (let k = 0; k < m; k++) for (let x = 0; x < width; x++) if (strs[k][x]) fin[`${k},${x}`] = x < agreed ? 'match' : 'dim';
    if (stop) fin[`${stop.j},${stop.i}`] = 'bad';
    const shownAns = prefix ? `"${prefix}"` : '"" (no common prefix)';
    r.step({
      lines: stop ? [6] : [10], views: views(stop ? stop.i : null, stop ? stop.j : null, { marks: fin, hot: ['prefix so far'] }), done: true,
      answer: { label: 'Longest common prefix', text: shownAns },
      html: stop
        ? `<p><span class="eq">Return ${esc(shownAns)}.</span> ${L(`<code>substring(0, ${stop.i})</code> means "the letters of <code>strs[0]</code> from index 0 up to, but not including, index ${stop.i}".`, `The slice <code>strs[0][:${stop.i}]</code> means "the letters of <code>strs[0]</code> from the start up to, but not including, index ${stop.i}".`)} ${agreed ? `Columns 0..${agreed - 1} matched in every word` : 'Not even the first column matched'}, and column ${stop.i} ${stop.ranOut ? `does not exist in "${esc(strs[stop.j])}"` : 'has two different letters'}, so no longer prefix is shared by all the words.</p>`
        : `<p><span class="eq">Return ${esc(shownAns)}.</span> ${m === 1 ? 'With a single word, the whole word is its own longest prefix.' : `Every column of the first word matched in every other word, so the whole first word is the common prefix. It cannot be longer than the first word itself.`}</p>`,
    });
    return r.finish();
  }

  const insight = cut => `<span class="k">column i joins the prefix only if every word has strs[0][i] there</span>
word j ends at i, or its letter differs   <span class="k">→ answer = ${cut}</span>
all columns of strs[0] pass               <span class="k">→ answer = strs[0]</span>`;

  AlgoLab.register({
    id: 'longest-common-prefix',
    category: 'Arrays & Hashing',
    title: 'Longest Common Prefix',
    subtitle: 'Read the words column by column until one disagrees',
    goal: 'Find the longest run of starting letters that every word in a list shares.',
    complexity: 'O(n · m) time · O(1) space, n words of length m',
    idea: 'Find the longest prefix (starting piece) shared by all the words. Comparing every word with every other word repeats a lot of work. It is enough to compare each word with the first one, one letter position at a time, and stop at the first position where any word differs or ends.',
    insight: both(insight('strs[0][0..i)'), insight('strs[0][:i]')),
    code: {
      lang: 'Java',
      lines: [
        'static String longestCommonPrefix(String[] strs) {',
        '    for (int i = 0; i < strs[0].length(); i++) {',
        '        char c = strs[0].charAt(i);',
        '        for (int j = 1; j < strs.length; j++) {',
        '            if (i == strs[j].length() || strs[j].charAt(i) != c) {',
        '                return strs[0].substring(0, i);',
        '            }',
        '        }',
        '    }',
        '    return strs[0];',
        '}',
      ],
    },
    inputs: [
      { id: 'strs', label: 'Words (1 to 5, up to 8 letters each)', type: 'words', max: 5, min: 1, maxLen: 8, value: ['flower', 'flow', 'flight'] },
    ],
    presets: [
      { label: 'flower flow flight', values: { strs: ['flower', 'flow', 'flight'] } },
      { label: 'a word runs out', values: { strs: ['interval', 'inter', 'internet'] } },
      { label: 'nothing in common', values: { strs: ['dog', 'racecar', 'car'] } },
      { label: 'one word', values: { strs: ['alone'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter c of the first word in column i' },
      { tone: 'read', label: 'comparing: the letter of word j checked against c' },
      { tone: 'match', label: 'accepted: a column every word agrees on, part of the prefix' },
      { tone: 'bad', label: 'rejected: a different letter, or a word with no letter there' },
      { tone: 'dim', label: 'ruled out: letters after the prefix' },
    ],
    answerHint: 'No column checked yet',
    openAt: 3,
    build,
  });
})();
