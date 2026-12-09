/* Maximum Product of Word Lengths: one bit per letter turns each word into a mask; two words share no letter when mask & mask is 0. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], LETTERS = ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const BLANK = Array(W).fill('');
  const rowMarks = (row, tone) => { const m = {}; for (let c = 0; c < W; c++) m[row + ',' + c] = tone; return m; };
  const lettersOf = m => LETTERS.filter((l, c) => bits(m)[c] === '1').reverse();

  function build({ words }, L) {
    if (words.some(w => !/^[a-h]+$/.test(w))) throw new Error('Use only the letters a to h. The picture shows bit columns 0 to 7; the real code handles all 26 letters the same way.');
    const n = words.length, r = recorder(['Turn each word into a mask', 'Compare every pair']);
    const mask = words.map(() => 0);
    const WORK = n + 1;                                /* grid rows: 0 = letters, 1..n = masks, n + 1 = work row */
    let res = 0, best = null;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const q = w => `"${w}"`;
    const qc = ch => L(`'${ch}'`, `"${ch}"`);            /* a single letter: a Java char, a one-letter Python string */

    const views = (o = {}) => [
      { type: 'array', label: 'words', items: words, marks: o.wordMarks || {}, pointers: { i: o.i ?? null, j: o.j ?? null } },
      { type: 'grid', label: 'mask of each word: one bit column per letter (columns 7..0)', colLabels: COLS,
        rowLabels: ['letter', ...words, o.workLabel || ' '],
        cells: [LETTERS, ...mask.map(bits), o.work == null ? BLANK : bits(o.work)], marks: o.gridMarks || {} },
      { type: 'vars', items: { product: o.product ?? '–', res }, hot: o.hot || [] },
    ];
    const soFar = () => ({ label: 'Best product so far', text: res });

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> from the words ${words.map(q).join(', ')} pick two that have <b>no letter in common</b>, so that length × length is as large as possible. If no such pair exists the answer is 0.</p>`
        + `<p><b>The plan:</b> checking a pair by comparing every letter of one word with every letter of the other is slow, and there are many pairs. The trick: describe each word once by a row of switches, one per letter of the alphabet, on if the word contains that letter. Then a single operation on two rows tells whether the words share a letter.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1, numbered from 0 on the right. Here column 0 stands for the letter a, column 1 for b, and so on (row <code>letter</code>). Each word gets one row, its <b>mask</b>, starting as all zeros.</p>`
        + `<p>${L('A Java <code>int</code> has 32 bits, enough for all 26 letters.', 'A Python <code>int</code> grows to as many bits as it needs, so all 26 letters fit.')} The picture shows only columns 0 to 7, so these words use only a to h. The last grid row shows the value being combined in the current step; <code>res</code> is the best product so far.</p>`,
    });

    let saidShift = false, saidAgain = false;
    words.forEach((w, i) => {
      [...w].forEach((ch, t) => {
        const k = ch.charCodeAt(0) - 97, g = W - 1 - k, bit = 1 << k, old = mask[i], isNew = (old & bit) === 0;
        mask[i] = old | bit;
        const last = t === w.length - 1;
        const routine = t !== 0 && !last && repeat(isNew ? 'on' : 'again');
        let html;
        if (!saidShift) {
          html = `<p>Start with ${q(w)}, letter by letter. First letter: ${L(`'${ch}'`, `"${ch}"`)}. ${L(`<code>ch - 'a'</code> is`, `<code>ord(ch)</code> is the number code of a letter, and the codes of a to z are in a row. So <code>ord(ch) - ord("a")</code> is`)} the letter's place in the alphabet counted from 0: ${L(`'a' gives 0, 'b' gives 1, and '${ch}' gives ${k}`, `"a" gives 0, "b" gives 1, and "${ch}" gives ${k}`)}.</p>`
            + `<p><code>1 &lt;&lt; ${k}</code> ("shift left") takes the number 1, which is 00000001, and slides its single 1 ${k} column${k === 1 ? '' : 's'} to the left. The result has exactly one switch on, in column ${k}.</p>`
            + `<div class="calc">1 &lt;&lt; ${k} = <b>${bs(bit)}</b></div>`
            + `<p><code>|=</code> combines that into the mask with OR: the result bit is 1 when <b>at least one</b> of the two bits is 1. So column ${k} switches on and every other column stays as it was.</p>`
            + `<div class="calc">mask[${i}] = ${bs(old)} | ${bs(bit)} = <b>${bs(mask[i])}</b></div>`;
          saidShift = true;
        } else if (isNew) {
          html = `<p>${t === 0 ? `Next word: ${q(w)}. Its first letter` : `Next letter of ${q(w)}`}: ${qc(ch)} is letter number ${k}, so <code>1 &lt;&lt; ${k}</code> has its single 1 in column ${k}. OR switches that column on.</p>`
            + `<div class="calc">mask[${i}] = ${bs(old)} | ${bs(bit)} = <b>${bs(mask[i])}</b></div>`;
        } else {
          html = `<p>${t === 0 ? `Next word: ${q(w)}. Its first letter` : `Next letter of ${q(w)}`}: ${qc(ch)} again. Column ${k} is <span class="rd">already on</span>, and 1 | 1 = 1, so the mask does not change.${saidAgain ? '' : ' A mask records <b>which</b> letters appear, not how many times.'}</p>`
            + `<div class="calc">mask[${i}] = ${bs(old)} | ${bs(bit)} = <b>${bs(mask[i])}</b></div>`;
          saidAgain = true;
        }
        if (last) html += `<p>${q(w)} is finished: its mask has a 1 under each of its letters (${lettersOf(mask[i]).join(', ')}).</p>`;
        r.step({
          routine, recap: isNew ? `${qc(ch)} switched on column ${k} for ${q(w)}` : `${qc(ch)} again in ${q(w)}: column ${k} was already on`,
          phase: 0, lines: [4, 5, 6], answer: soFar(),
          views: views({ i, wordMarks: { [i]: 'cur' }, workLabel: `1 << ${k}`, work: bit,
            gridMarks: { ['0,' + g]: 'read', [(i + 1) + ',' + g]: 'cur', [WORK + ',' + g]: 'read' } }),
          html,
        });
      });
    });

    let saidAnd = false;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const both = mask[i] & mask[j], free = both === 0;
        const gm = { ...rowMarks(i + 1, 'cur'), ...rowMarks(j + 1, 'read') };
        const intro = saidAnd ? '' : `<p>All masks are ready. Now try every pair of words. The operator <code>&amp;</code> (AND) works on each column by itself: the result bit is 1 only when <b>both</b> bits are 1. A 1 in the result therefore means: this letter is in both words.</p><div class="calc">0 &amp; 0 = 0&nbsp;&nbsp;&nbsp;0 &amp; 1 = 0&nbsp;&nbsp;&nbsp;1 &amp; 0 = 0&nbsp;&nbsp;&nbsp;1 &amp; 1 = 1</div>`;
        saidAnd = true;
        const calc = `<div class="calc">${bs(mask[i])} &amp; ${bs(mask[j])} = <b>${bs(both)}</b></div>`;
        const base = { i, j, wordMarks: { [i]: 'cur', [j]: 'read' }, workLabel: `mask[${i}] & mask[${j}]`, work: both };
        if (!free) {
          bits(both).forEach((b, c) => { if (b === '1') { gm[WORK + ',' + c] = 'bad'; gm[(i + 1) + ',' + c] = 'bad'; gm[(j + 1) + ',' + c] = 'bad'; } });
          const sh = lettersOf(both);
          const routine = j !== i + 1 && repeat('share');
          r.step({
            routine, recap: `${q(words[i])} and ${q(words[j])} share ${sh.join(', ')}`, phase: 1, lines: [10, 11, 12], answer: soFar(),
            views: views({ ...base, gridMarks: gm }),
            html: intro + `<p>${q(words[i])} and ${q(words[j])}:</p>${calc}<p><span class="no">The result is not 0:</span> the red column${sh.length === 1 ? '' : 's'} show${sh.length === 1 ? 's' : ''} that both words contain ${sh.length > 1 ? sh.slice(0, -1).join(', ') + ' and ' + sh[sh.length - 1] : sh[0]}. This pair is not allowed, so <code>res</code> stays ${res}.</p>`,
          });
        } else {
          Object.assign(gm, rowMarks(WORK, 'match'));
          const p = words[i].length * words[j].length, better = p > res, old = res;
          if (better) { res = p; best = [i, j]; }
          const routine = !better && j !== i + 1 && repeat('nobetter');
          r.step({
            routine, recap: `${q(words[i])} and ${q(words[j])} share nothing: ${words[i].length} × ${words[j].length} = ${p}, not above ${old}`,
            phase: 1, lines: [10, 11, 12, 13], answer: soFar(),
            views: views({ ...base, gridMarks: gm, product: p, hot: better ? ['product', 'res'] : ['product'] }),
            html: intro + `<p>${q(words[i])} and ${q(words[j])}:</p>${calc}<p><span class="eq">The result is 0:</span> no column is on in both rows, so the words share no letter. Multiply their lengths.</p>`
              + `<div class="calc">${L('product', `len(words[${i}]) * len(words[${j}])`)} = ${words[i].length} × ${words[j].length} = <b>${p}</b></div>`
              + (better ? `<div class="calc">res = max(${old}, ${p}) = <b>${res}</b></div><p><code>${L('Math.max', 'max')}</code> keeps the larger of its two numbers, so this pair is the best so far.</p>`
                : `<div class="calc">res = max(${old}, ${p}) = <b>${res}</b></div><p>${p} is not above ${old}, so <code>res</code> stays.</p>`),
          });
        }
      }
    }

    const fm = {}, wm = {};
    if (best) { Object.assign(fm, rowMarks(best[0] + 1, 'match'), rowMarks(best[1] + 1, 'match')); wm[best[0]] = 'match'; wm[best[1]] = 'match'; }
    r.step({
      phase: 1, lines: [17], views: views({ gridMarks: fm, wordMarks: wm, hot: ['res'] }), done: true, answer: { label: 'Largest product', text: res },
      html: (n < 2 ? `<p>There is only one word, so there is no pair to compare. <span class="no">The answer is 0.</span></p>`
        : best ? `<p>Every pair has been tried. <span class="eq">The best pair is ${q(words[best[0]])} and ${q(words[best[1]])}: ${words[best[0]].length} × ${words[best[1]].length} = ${res}.</span></p>`
          : `<p>Every pair has been tried and every pair shares a letter. <span class="no">The answer is 0.</span></p>`)
        + `<p>Why it is correct: a word's mask has a 1 exactly under its letters, so <code>&amp;</code> gives 0 exactly when no letter is in both words; all pairs were tested and the largest allowed product was kept.</p>`,
    });
    return r.finish();
  }

  const insight = (setBit, lens) => `${setBit}<span class="k">switch on the bit of letter ch</span>
(mask[i] &amp; mask[j]) == 0     <span class="k">no bit on in both = no shared letter</span>
res = max(res, ${lens})`;

  AlgoLab.register({
    id: 'maximum-product-of-word-lengths',
    category: 'Bit Manipulation',
    title: 'Maximum Product of Word Lengths',
    subtitle: 'One bit per letter; AND tests for shared letters',
    goal: 'Pick two words with no letter in common so that length × length is as large as possible.',
    complexity: 'O(total letters + n²) time · O(n) space',
    idea: 'Find two words that share no letter and have the largest product of lengths. Comparing the letters of every pair directly is slow. Give each word a 26-bit mask with one bit per letter; then <code>mask[i] &amp; mask[j] == 0</code> answers "no common letter?" in one step.',
    insight: both(insight(`mask |= 1 &lt;&lt; (ch - 'a')     `, 'len[i] * len[j]'), insight('mask[i] |= 1 &lt;&lt; (ord(ch) - ord("a"))     ', 'len(words[i]) * len(words[j])')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxProduct(String[] words) {',
        '    int n = words.length;',
        '    int[] mask = new int[n];',
        '    for (int i = 0; i < n; i++) {',
        '        for (char ch : words[i].toCharArray()) {',
        "            mask[i] |= 1 << (ch - 'a');",
        '        }',
        '    }',
        '    int res = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        for (int j = i + 1; j < n; j++) {',
        '            if ((mask[i] & mask[j]) == 0) {',
        '                res = Math.max(res, words[i].length() * words[j].length());',
        '            }',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'words', label: 'Words (1 to 6, letters a to h only)', type: 'words', max: 6, maxLen: 6, value: ['ghee', 'cab', 'fad', 'hedge', 'bead'] },
    ],
    presets: [
      { label: 'five words', values: { words: ['ghee', 'cab', 'fad', 'hedge', 'bead'] } },
      { label: 'a ab abc d cd bcd', values: { words: ['a', 'ab', 'abc', 'd', 'cd', 'bcd'] } },
      { label: 'all share a letter', values: { words: ['a', 'aa', 'aaa'] } },
      { label: 'one word', values: { words: ['cab'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the bit being switched on; later the mask of words[i]' },
      { tone: 'read', label: 'being read: the letter and its single bit; later the mask of words[j]' },
      { tone: 'match', label: 'accepted: the AND is 0, the words share no letter (at the end: the best pair)' },
      { tone: 'bad', label: 'rejected: a letter that is in both words' },
      { label: 'columns 7..0 are bit positions; the letter row shows which letter each column stands for' },
    ],
    answerHint: 'Best product so far: 0',
    openAt: 2,
    build,
  });
})();
