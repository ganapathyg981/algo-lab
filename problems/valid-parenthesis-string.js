/* Valid Parenthesis String: track the range [lo, hi] of possible counts of open brackets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ s }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const str = String(s);
    if (!/^[()*]+$/.test(str)) throw new Error('String: use only ( ) and * characters.');
    const n = str.length;
    const r = recorder(['Scan']);
    let lo = 0, hi = 0;
    const line = Array.from({ length: n + 1 }, (_, k) => k);   /* the number line 0..n of possible open counts */

    const views = (i, o = {}) => {
      const sm = {};
      for (let k = 0; k < n; k++) if (i != null && k < i) sm[k] = 'done';
      Object.assign(sm, o.cells);
      const showLo = Math.max(lo, 0), band = hi >= 0 && !o.noBand;
      return [
        { type: 'array', label: 's', items: str.split(''), marks: sm, pointers: { c: i != null && i < n ? i : null } },
        { type: 'array', label: 'possible numbers of open brackets (band = lo to hi)', items: line, showIndex: false,
          marks: o.line || {}, pointers: { lo: band ? showLo : null, hi: band ? hi : null }, window: band ? [showLo, hi] : undefined },
        { type: 'vars', items: { c: i != null && i < n ? str[i] : '–', lo, hi }, hot: o.hot || [] },
      ];
    };
    const range = () => (lo === hi ? `exactly ${lo}` : `anything from ${lo} to ${hi}`);

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> is "${str}" a valid bracket string? Every <code>(</code> needs a later <code>)</code> to close it. A star <code>*</code> is a wildcard: it may act as <code>(</code>, as <code>)</code>, or as nothing at all.</p>`
        + `<p><b>The plan:</b> trying all three meanings for every star triples the work per star. The trick: only one number matters, how many brackets are open and still waiting to be closed. Stars make that number uncertain, so keep the smallest and the largest it could be, and update both in one pass.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string and the pointer <code>c</code> marks the character being read. The second row is a number line: the shaded band from <code>lo</code> to <code>hi</code> covers every number of open brackets that is possible so far, across all the ways of reading the stars. Before reading anything, zero brackets are open, so <code>lo</code> = <code>hi</code> = 0 and the band is the single cell 0. The chips repeat <code>c</code>, <code>lo</code> and <code>hi</code>.</p>`,
    });

    const seen = { '(': 0, ')': 0, '*': 0 };
    let clamps = 0, failed = false;
    for (let i = 0; i < n; i++) {
      const c = str[i], oLo = lo, oHi = hi;
      if (c === '(') { lo++; hi++; } else if (c === ')') { lo--; hi--; } else { lo--; hi++; }
      const first = seen[c] === 0;
      const routine = seen[c] >= 2 && hi >= 0 && lo >= 0;
      seen[c]++;
      const was = oLo === oHi ? `exactly ${oLo}` : `${oLo} to ${oHi}`;
      const say = c === '('
        ? `<p>Character ${i} is <code>(</code>. It opens one more bracket whatever the stars are, so both ends of the range go up by 1.${first ? ` <code>${L('lo++', 'lo += 1')}</code> means "add 1 to lo".` : ''}</p>`
        : c === ')'
          ? `<p>Character ${i} is <code>)</code>. It closes one bracket whatever the stars are, so both ends of the range go down by 1.${first ? ` <code>${L('lo--', 'lo -= 1')}</code> means "take 1 from lo".` : ''}</p>`
          : `<p>Character ${i} is <code>*</code>. ${first ? 'We do not decide what it is. If it acts as <code>)</code> the count drops by 1, if it acts as <code>(</code> the count rises by 1, and if it is nothing the count stays. So the range simply widens by 1 on each side.' : 'It could close, open or do nothing, so the range widens by 1 on each side.'}</p>`;
      r.step({
        routine, recap: `'${c}' moved the range to lo = ${lo}, hi = ${hi}`,
        lines: c === '(' ? [3, 4, 5] : c === ')' ? [3, 6, 7] : [3, 8, 9],
        views: views(i, { cells: { [i]: 'cur' }, hot: ['lo', 'hi'], noBand: lo < 0 && hi < 0 }),
        html: (i === 0 ? `<p><code>${L('for (char c : s.toCharArray())', 'for c in s')}</code> walks over the characters of the string one at a time, calling the current one <code>c</code>.</p>` : '')
          + say + `<div class="calc">open count was ${was}  →  lo = ${oLo} ${c === '(' ? '+' : '-'} 1 = <b>${lo}</b>,  hi = ${oHi} ${c === ')' ? '-' : '+'} 1 = <b>${hi}</b></div>`
          + (lo < 0 && hi >= 0 ? `<p>The band cannot show ${lo}, so it starts at 0 for now. The next step deals with that.</p>` : ''),
      });
      if (hi < 0) {
        failed = true;
        r.step({
          lines: [11], views: views(i, { cells: { [i]: 'bad' }, hot: ['hi'] }), done: true,
          answer: { label: 'Valid', text: F },
          html: `<p><span class="no"><code>hi</code> = ${hi} is below 0.</span> <code>hi</code> is the count in the most generous reading, with every star so far acting as <code>(</code>. Even then, this <code>)</code> at index ${i} has no open bracket to close. No reading of the stars can save it. Return <code>${F}</code>.</p>`,
        });
        break;
      }
      if (lo < 0) {
        lo = 0;
        r.step({
          routine: clamps >= 2, recap: `lo fell to -1 and was reset to 0, range is now ${lo} to ${hi}`,
          lines: [11, 12], views: views(i, { cells: { [i]: 'cur' }, line: { 0: 'cur' }, hot: ['lo'] }),
          html: `<p><code>hi</code> = ${hi} is not below 0, so the string is still alive. But <code>lo</code> = -1 is not a real count: it stands for a reading in which a closing bracket came with nothing open, and that reading is already broken.</p>`
            + `<div class="calc">lo = -1  →  lo = <b>0</b></div><p>Throw that reading away by lifting <code>lo</code> back to 0. The possible counts are now ${range()}.</p>`,
        });
        clamps++;
      }
    }

    if (!failed) {
      const ok = lo === 0;
      r.step({
        lines: [14], views: views(n, { line: { [lo]: ok ? 'match' : 'bad' }, hot: ['lo'] }), done: true,
        answer: { label: 'Valid', text: ok ? T : F },
        html: `<p>Every character is read. The open count at the end is ${range()}.</p><div class="calc">lo == 0 ?  ${lo} == 0  ${ok ? '<span class="eq">yes</span>' : '<span class="no">no</span>'}</div>`
          + (ok
            ? `<p><span class="eq">0 is a possible count,</span> so some reading of the stars closes every bracket. Return <code>${T}</code>.</p>`
            : `<p><span class="no">Even in the best case ${lo} bracket${lo > 1 ? 's stay' : ' stays'} open,</span> with every star that could help acting as <code>)</code>. Return <code>${F}</code>.</p>`)
          + `<p>This is a <b>greedy</b> method: it makes one pass, keeps only the two extreme counts, and never goes back to try a different reading of a star. That is safe because every count between <code>lo</code> and <code>hi</code> can really be reached by some reading, so the two ends describe all readings at once, and a reading that dips below 0 is dead for good, so dropping it loses nothing.</p>`,
      });
    }
    return r.finish();
  }

  const insight = no => `<span class="k">[lo, hi] = every possible number of open brackets so far</span>
(  <span class="k">→ lo+1, hi+1</span>      )  <span class="k">→ lo-1, hi-1</span>      *  <span class="k">→ lo-1, hi+1</span>
hi &lt; 0  <span class="k">→ too many ')' even in the best case: ${no}</span>
lo &lt; 0  <span class="k">→ that reading is broken: lo = 0</span>`;

  AlgoLab.register({
    id: 'valid-parenthesis-string',
    category: 'Greedy',
    title: 'Valid Parenthesis String',
    subtitle: 'Track the lowest and highest possible open count',
    goal: 'Decide whether a string of brackets and wildcard stars can be read as correctly matched brackets.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Each <code>*</code> may be <code>(</code>, <code>)</code> or nothing. Trying every meaning costs 3 to the power of the number of stars. All that matters is how many brackets are open, and stars only make that number a range. Keep the lowest and highest possible open count: the string is valid if the highest never drops below 0 and the lowest can end at 0.',
    insight: both(insight('false'), insight('False')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean checkValidString(String s) {',
        '    int lo = 0, hi = 0;',
        '    for (char c : s.toCharArray()) {',
        "        if (c == '(') {",
        '            lo++; hi++;',
        "        } else if (c == ')') {",
        '            lo--; hi--;',
        '        } else {',
        '            lo--; hi++;',
        '        }',
        '        if (hi < 0) return false;',
        '        if (lo < 0) lo = 0;',
        '    }',
        '    return lo == 0;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String of ( ) * (up to 12)', type: 'text', max: 12, min: 1, value: '(*)*))' },
    ],
    presets: [
      { label: 'stars save it', values: { s: '(*)*))' } },
      { label: 'closes too early', values: { s: '())*' } },
      { label: 'left open at the end', values: { s: '(((**' } },
      { label: 'a single star', values: { s: '*' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the character being read, or the value lo is reset to' },
      { tone: 'match', label: 'accepted: an open count of 0 is possible at the end' },
      { tone: 'bad', label: 'rejected: a ) with nothing to close, or brackets left open' },
      { tone: 'done', label: 'finished: characters already read' },
      { label: 'shaded band = every possible number of open brackets (lo to hi)' },
    ],
    answerHint: 'Not decided yet',
    openAt: 3,
    build,
  });
})();
