/* Regular Expression Matching ('.' and '*'). A true/false table: rows = letters of the text, columns = pattern symbols. */
(function () {
  const { recorder, esc, quote: q } = AlgoLab;
  const sub = k => String(k).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  function build({ s, p }, L) {
    if (!/^[a-z]*$/.test(s)) throw new Error('Text: use lowercase letters only.');
    if (!/^[a-z.*]*$/.test(p)) throw new Error("Pattern: use lowercase letters, '.' and '*' only.");
    if (!/^([a-z.]\*?)*$/.test(p)) throw new Error("Pattern: every '*' must come right after a letter or '.'.");
    const m = s.length, n = p.length;
    const r = recorder(['Base cases', 'Fill the table']);
    const pre = x => (x ? `"${esc(x)}"` : 'the empty string ∅');
    const txt = x => (x ? `the text "${esc(x)}"` : 'the empty text ∅');
    const pat = x => (x ? `the pattern "${esc(x)}"` : 'the empty pattern ∅');
    const tf = v => (v ? 'T' : 'F');

    /* Column 0 below the first cell is false from the start, exactly as a new Java boolean array is. */
    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (j === 0 && i > 0 ? false : null)));
    const rowLabels = ['∅' + sub(0), ...[...s].map((ch, k) => ch + sub(k + 1))];
    const colLabels = ['∅' + sub(0), ...[...p].map((ch, k) => ch + sub(k + 1))];
    /* Every finished cell keeps its verdict colour (T green, F red); this step's cells are drawn over that. */
    const views = (i, j, extra, hot) => {
      const marks = {};
      dp.forEach((row, a) => row.forEach((v, b) => { if (v != null) marks[a + ',' + b] = v ? 'match' : 'bad'; }));
      return [
        { type: 'grid', label: 'dp table: rows = letters of the text s, columns = symbols of the pattern p', cells: dp.map(row => row.map(v => (v == null ? '' : tf(v)))), marks: { ...marks, ...extra }, rowLabels, colLabels },
        { type: 'vars', items: { i: i ?? '–', j: j ?? '–', 'text letter': i > 0 ? s[i - 1] : '–', 'pattern symbol': j > 0 ? p[j - 1] : '–' }, hot: hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> decide whether the pattern p = <b>${pre(p)}</b> matches the <em>whole</em> text s = <b>${pre(s)}</b>. In a pattern a letter matches itself, <code>.</code> matches any one letter, and <code>*</code> means "any number of the symbol just before it, including none".</p><p><b>The plan:</b> answer the question for every starting piece of the text against every starting piece of the pattern, store T or F in a table, and build up to the whole text and the whole pattern.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the table has one row per letter of the text and one column per symbol of the pattern, plus a row and a column marked ∅ for "nothing yet" (the empty string). A starting piece of a string is called a <b>prefix</b>. Cell <code>dp[i][j]</code> will be T (${L('true', '<code>True</code>')}) if the first <code>i</code> letters of the text match the first <code>j</code> symbols of the pattern, and F (${L('false', '<code>False</code>')}) if not. Column ∅ already shows F below its first cell: an empty pattern cannot match text that has letters, and ${L('Java fills a new <code>boolean</code> table with false', 'the code builds the table full of <code>False</code>')}. The chips show <code>i</code>, <code>j</code>, the text letter and the pattern symbol they point at.</p>`,
    });

    dp[0][0] = true;
    r.step({
      phase: 0, lines: [4], views: views(0, 0, { '0,0': 'cur' }),
      html: `<p>The one answer that needs no thinking, called the <b>base case</b>: the empty text matches the empty pattern, because there is nothing left over on either side.</p><div class="calc">dp[0][0] = <b>T</b></div>`,
    });

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let first = true, saidStar = false, saidOne = false;
    for (let i = 0; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const pc = p[j - 1], S = s.slice(0, i), P = p.slice(0, j), last = i === m && j === n;
        const x = i > 0 ? s[i - 1] : null;
        const offset = first ? ` Column <code>j</code> stands for symbol number <code>j</code> of the pattern, but ${L('Java', 'Python')} counts positions from 0, so the code reads it with <code>${L('charAt(j - 1)', 'p[j - 1]')}</code>; the same goes for <code>i</code> and the text.` : '';
        first = false;
        const ask = `<p>Cell <code>dp[${i}][${j}]</code>: does ${txt(S)} match ${pat(P)}? Look at the last pattern symbol, ${q(pc)}.${offset}</p>`;
        const extra = {};
        let v, kind, lines, body, calc, recap;

        if (pc === '*') {
          const prev = p[j - 2], unit = esc(prev) + '*';
          const zero = dp[i][j - 2];
          const fits = i > 0 && (prev === '.' || prev === x);
          const more = i > 0 && dp[i - 1][j] && fits;
          v = zero || more;
          extra[i + ',' + (j - 2)] = 'read';
          if (i > 0) extra[(i - 1) + ',' + j] = 'read';
          lines = [8, 9, 10, 11, 12, 13, 14];
          const intro = saidStar
            ? `<p>${q('*')} belongs to the ${q(prev)} before it: <b>"${unit}"</b> means any number of ${prev === '.' ? 'letters' : `${q(prev)}`}, including none.</p>`
            : `<p>${q('*')} never stands alone. It belongs to the symbol before it, here ${q(prev)}, and together <b>"${unit}"</b> means: any number of ${prev === '.' ? 'letters (each one can be any letter)' : `${q(prev)}`}, including none. So the star has two meanings to try, and the cell is T if either works.</p>`;
          const zeroText = saidStar
            ? `<p><b>Zero copies:</b> drop "${unit}" from the pattern. The cell <span class="rd">two columns to the left</span> says ${txt(S)} against ${pat(p.slice(0, j - 2))} is ${tf(zero)}.</p>`
            : `<p><b>Zero copies</b> (the star's first meaning): pretend "${unit}" is not there. Then ${txt(S)} must match what is left of the pattern, ${pat(p.slice(0, j - 2))}. That answer is already in the cell <span class="rd">two columns to the left</span>: ${tf(zero)}.</p>`;
          let moreText;
          if (i === 0) {
            moreText = `<p><b>One more copy:</b> not possible in row ∅, because the text has no letter for the star to cover (<code>i &gt; 0</code> is ${L('false', '<code>False</code>')}).</p>`;
          } else {
            const fitsText = fits
              ? (prev === '.' ? `${q(x)} fits, because ${q('.')} accepts any letter` : `${q(x)} fits, because it equals ${q(prev)}`)
              : `${q(x)} does not fit, because it is not ${q(prev)}`;
            const head = saidOne ? `<b>One more copy:</b> let the star cover the last text letter, ${q(x)}.` : `<b>One more copy</b> (the star's second meaning, possible now that the text has a letter): let the star cover the last text letter, ${q(x)}. Two things must hold. The letter must fit the symbol before the star. And the rest of the text, ${txt(s.slice(0, i - 1))}, must match the <em>same</em> pattern ${pre(P)}, star included, because the star may already be covering earlier copies; that answer is in the cell <span class="rd">above</span>.`;
            moreText = `<p>${head} Here ${fitsText}, and the cell <span class="rd">above</span> (${txt(s.slice(0, i - 1))} against ${pat(P)}) is ${tf(dp[i - 1][j])}. So this meaning gives ${tf(more)}.</p>`;
            saidOne = true;
          }
          saidStar = true;
          body = intro + zeroText + moreText;
          calc = `dp[${i}][${j}] = zero copies (dp[${i}][${j - 2}] = ${tf(zero)}) or one more copy (${i === 0 ? 'no text letter' : `dp[${i - 1}][${j}] = ${tf(dp[i - 1][j])} and '${esc(x)}' ${fits ? 'fits' : 'does not fit'} '${esc(prev)}'`}) = ${tf(zero)} or ${tf(more)} = <b>${tf(v)}</b>`;
          kind = i === 0 ? 'star row0 ' + tf(v) : zero && more ? 'star both' : zero ? 'star zero' : more ? 'star more' : 'star F';
          recap = !v ? "'*' cell is F: neither zero copies nor one more copy works"
            : zero && more ? "'*' cell is T: zero copies and one more copy both work"
              : zero ? "'*' cell is T: zero copies (copied the cell two columns left)"
                : "'*' cell is T: one more copy (the cell above is T and the letter fits)";
        } else {
          const what = pc === '.' ? `${q('.')} must match exactly one letter, and any letter will do` : `The letter ${q(pc)} must match exactly one letter of the text, and it has to be the same letter`;
          lines = [8, 9, 15, 16, 17];
          if (i === 0) {
            v = false;
            body = `<p>${what}. Row ∅ is the empty text: there is no letter to match it with (<code>i &gt; 0</code> is ${L('false', '<code>False</code>')}), so the cell is F.</p>`;
            calc = `dp[0][${j}] = <b>F</b>`;
            kind = 'lit row0';
            recap = 'row ∅: a letter or dot needs a text letter, so F';
          } else {
            const diag = dp[i - 1][j - 1], fits = pc === '.' || pc === x;
            v = diag && fits;
            extra[(i - 1) + ',' + (j - 1)] = 'read';
            const fitsText = fits ? (pc === '.' ? `<span class="eq">${q(x)} fits ${q('.')}</span>` : `<span class="eq">${q(x)} equals ${q(pc)}</span>`) : `<span class="no">${q(x)} is not ${q(pc)}</span>`;
            body = `<p>${what}: the last letter of the text, ${q(x)}. Pair those two up and what is left is ${txt(s.slice(0, i - 1))} against ${pat(p.slice(0, j - 1))}, which must match as well. That answer is in the <span class="rd">diagonal</span> cell (up and to the left): ${tf(diag)}.</p>
                    <p>${fitsText}, and the diagonal cell is ${tf(diag)}, so the cell is ${tf(v)}${v ? '' : diag ? ': the last symbols do not pair up' : fits ? ': the last symbols pair up, but what comes before them does not match' : ''}.</p>`;
            calc = `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] and '${esc(x)}' ${fits ? 'fits' : 'does not fit'} '${esc(pc)}' = ${tf(diag)} and ${tf(fits)} = <b>${tf(v)}</b>`;
            kind = v ? (pc === '.' ? 'dot T' : 'lit T') : !diag ? 'lit diagF' : 'lit letterF';
            recap = v ? 'letter or dot cell is T: the symbols pair up and the diagonal cell is T'
              : !diag ? 'letter or dot cell is F: the diagonal cell is F' : 'letter or dot cell is F: the text letter does not fit the pattern symbol';
          }
        }
        dp[i][j] = v;
        extra[i + ',' + j] = last ? (v ? 'match' : 'bad') : 'cur';
        const again = repeat(kind);
        r.step({
          phase: 1, lines, views: views(i, j, extra, ['i', 'j']),
          routine: again && j !== 1 && !last, recap,
          html: `${ask}${body}<div class="calc">${calc}</div>`,
        });
      }
    }

    const ans = dp[m][n];
    r.step({
      lines: [21], done: true, answer: { label: 'Matches', text: L(String(ans), ans ? 'True' : 'False') },
      views: views(m, n, { [m + ',' + n]: ans ? 'match' : 'bad' }),
      html: ans
        ? `<p>The bottom-right cell compares all of ${txt(s)} with all of ${pat(p)}, and it is T: <span class="eq">the pattern matches. The answer is <b>${L('true', 'True')}</b>.</span></p><p>It is correct because every cell tried every legal use of its last pattern symbol (pair it with one letter, or for a star: zero copies or one more copy) on top of answers already known.</p><div class="calc">dp[${m}][${n}] = <b>T</b></div>`
        : `<p>The bottom-right cell compares all of ${txt(s)} with all of ${pat(p)}, and it is F: <span class="no">the pattern does not match. The answer is <b>${L('false', 'False')}</b>.</span></p><p>It is correct because every cell tried every legal use of its last pattern symbol (pair it with one letter, or for a star: zero copies or one more copy), and none of them leads to a full match.</p><div class="calc">dp[${m}][${n}] = <b>F</b></div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'regular-expression-matching',
    category: '2-D DP',
    title: 'Regular Expression Matching',
    subtitle: "'.' is any letter, '*' is zero or more of the one before",
    goal: "Decide whether a pattern with '.' (any letter) and '*' (repeat the previous symbol any number of times) matches a whole word.",
    complexity: 'O(m·n) time · O(m·n) space',
    idea: "Decide whether a pattern matches an entire text, where <code>.</code> matches any single letter and <code>*</code> lets the symbol before it repeat zero or more times. Trying every possible repeat count for every star is exponential. The trick: a star only ever needs two questions, <em>use zero copies</em> or <em>cover one more letter</em>, and both are answered by cells already in the table.",
    insight: `<span class="k">dp[i][j] = first i letters of s match the first j symbols of p</span>
p[j-1] is a letter or '.':  dp[i][j] = dp[i-1][j-1] and s[i-1] fits p[j-1]
p[j-1] is '*':              dp[i][j] = dp[i][j-2]                        <span class="k">zero copies</span>
                                    or dp[i-1][j] and s[i-1] fits p[j-2] <span class="k">one more copy</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean isMatch(String s, String p) {',
        '    int m = s.length(), n = p.length();',
        '    boolean[][] dp = new boolean[m + 1][n + 1];',
        '    dp[0][0] = true;',
        '',
        '    for (int i = 0; i <= m; i++) {',
        '        for (int j = 1; j <= n; j++) {',
        '            char pc = p.charAt(j - 1);',
        "            if (pc == '*') {",
        '                boolean zero = dp[i][j - 2];',
        '                char prev = p.charAt(j - 2);',
        '                boolean more = i > 0 && dp[i - 1][j]',
        "                        && (prev == '.' || prev == s.charAt(i - 1));",
        '                dp[i][j] = zero || more;',
        '            } else {',
        '                dp[i][j] = i > 0 && dp[i - 1][j - 1]',
        "                        && (pc == '.' || pc == s.charAt(i - 1));",
        '            }',
        '        }',
        '    }',
        '    return dp[m][n];',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Text s (rows, up to 6)', type: 'text', max: 6, value: 'aab' },
      { id: 'p', label: "Pattern p (columns, up to 7: letters, '.', '*')", type: 'text', max: 7, value: 'c*a*b' },
    ],
    presets: [
      { label: 'aab / c*a*b', values: { s: 'aab', p: 'c*a*b' } },
      { label: 'ab / .*', values: { s: 'ab', p: '.*' } },
      { label: 'aa / a (no match)', values: { s: 'aa', p: 'a' } },
      { label: 'empty text / a*b*', values: { s: '', p: 'a*b*' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell being written' },
      { tone: 'read', label: 'comparing: the cells it reads (diagonal, two to the left, or above)' },
      { tone: 'match', label: 'accepted: T, this text prefix matches this pattern prefix' },
      { tone: 'bad', label: 'rejected: F, it does not match' },
      { label: 'small numbers on the labels are i and j' },
    ],
    answerHint: 'The answer is the bottom-right cell, once the table is full.',
    openAt: 3, /* dp[0][1]: the first cell that applies the rules */
    build,
  });
})();
