/* Valid Palindrome: two pointers inward, skipping anything that is not a letter or digit. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const q = c => `'${esc(c)}'`;
  const isAN = c => /^[a-z0-9]$/i.test(c);

  function build({ s }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const a = [...s], n = a.length;
    const r = recorder(['Compare inward']);
    let lo = 0, hi = n - 1, ca = null, cb = null;
    const marks = {};                                /* skipped cells stay dim, matched cells stay green */
    const seen = { skipL: 0, skipR: 0, pair: 0 };

    const views = (extra, hot) => [
      { type: 'array', label: 's (indices from 0)', items: a, marks: { ...marks, ...extra },
        pointers: { l: lo, r: hi }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { l: lo, r: hi, a: ca == null ? '–' : `'${ca}'`, b: cb == null ? '–' : `'${cb}'` }, hot: hot || [] },
    ];

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> decide whether <b>${esc(s)}</b> is a palindrome: text that reads the same forwards and backwards once you ignore capital letters and everything that is not a letter or a digit.</p>`
        + `<p><b>The plan:</b> the obvious way builds a cleaned copy and a reversed copy and compares them, which needs extra memory. The trick: compare the first and last characters directly, then move inward, stepping over punctuation as you go.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> shows one character per cell, with positions (indices) counted from 0. <code>l</code> and <code>r</code> are pointers, markers that each remember one position: <code>l</code> starts on the first cell, <code>r</code> on the last. The shaded band covers the part not yet checked. The chips show <code>l</code>, <code>r</code>, and <code>a</code> and <code>b</code>, the two characters being compared after turning them into lower case.</p>`,
    });

    const skipStep = (side) => {
      const at = side === 'l' ? lo : hi, c = a[at];
      marks[at] = 'dim';
      if (side === 'l') lo++; else hi--;
      const k = side === 'l' ? ++seen.skipL : ++seen.skipR;
      const first = seen.skipL + seen.skipR === 1;
      const routine = k > 2;
      r.step({
        lines: [side === 'l' ? 4 : 5], views: views(null, [side]), routine,
        recap: routine ? `skipped ${q(c)} at index ${at}` : undefined,
        html: `<p><code>s[${at}]</code> is ${q(c)}, which is not a letter or a digit, so it is ignored: <code>${side}</code> moves ${side === 'l' ? 'right' : 'left'} to ${side === 'l' ? lo : hi}.</p>`
          + (first ? L(`<p><code>s.charAt(i)</code> reads the character at position i. <code>Character.isLetterOrDigit(c)</code> answers true for a to z, A to Z and 0 to 9. The <code>!</code> in front means "not", and <code>&amp;&amp;</code> means "and": keep skipping while the pointers have not met and the character is not a letter or digit.</p>`,
            `<p><code>s[i]</code> reads the character at position i. <code>.isalnum()</code> answers <code>True</code> when that character is a letter or a digit. <code>not</code> in front flips the answer, and <code>and</code> needs both parts to hold: keep skipping while the pointers have not met and the character is not a letter or digit.</p>`) : ''),
      });
    };

    let ok = true;
    while (lo < hi) {
      while (lo < hi && !isAN(a[lo])) skipStep('l');
      while (lo < hi && !isAN(a[hi])) skipStep('r');
      ca = a[lo].toLowerCase(); cb = a[hi].toLowerCase();
      if (lo === hi) {
        r.step({
          lines: [6, 7, 8], views: views({ [lo]: 'read' }, ['a', 'b']),
          html: `<p>Both pointers stopped on the same position, index ${lo}. No pair is left to compare: a character compared with itself is always equal, so this check passes.</p>`,
        });
        lo++; hi--;
        break;
      }
      seen.pair++;
      const same = ca === cb, at = lo, R = hi;
      const routine = same && seen.pair > 2;
      const lower = (seen.pair === 1)
        ? `<p><code>${L('Character.toLowerCase', '.lower()')}</code> turns a capital letter into its small form (and leaves anything else unchanged), so 'A' and 'a' count as equal.</p>` : '';
      r.step({
        lines: [6, 7, 8], views: views({ [lo]: 'read', [hi]: 'read' }, ['a', 'b']), routine,
        recap: routine ? `compared ${q(a[at])} and ${q(a[R])} at indices ${at} and ${R}` : undefined,
        html: `<p>Both pointers are on a letter or digit. Compare them in lower case.</p>`
          + `<div class="calc">${L(`a = lower(s[${lo}]) = lower(${q(a[lo])}) = <b>${q(ca)}</b>, b = lower(s[${hi}]) = lower(${q(a[hi])}) = <b>${q(cb)}</b>`, `a = s[${lo}].lower() = ${q(a[lo])}.lower() = <b>${q(ca)}</b>, b = s[${hi}].lower() = ${q(a[hi])}.lower() = <b>${q(cb)}</b>`)}</div>` + lower,
      });
      if (!same) {
        ok = false;
        r.step({
          lines: [8], views: views({ [lo]: 'bad', [hi]: 'bad' }, ['a', 'b']), done: true,
          answer: { label: 'Palindrome', text: `${F} (${q(ca)} at index ${lo} ≠ ${q(cb)} at index ${hi})` },
          html: `<p><span class="no">${q(ca)} and ${q(cb)} are different.</span> Read forwards, this spot holds ${q(ca)}; read backwards, it holds ${q(cb)}. One mismatch is enough, so the answer is <b>${F}</b>: the text does not read the same in both directions.</p>`,
        });
        break;
      }
      marks[lo] = 'match'; marks[hi] = 'match';
      lo++; hi--;
      r.step({
        lines: [9, 10], views: views(null, ['l', 'r']), routine,
        recap: routine ? `${q(ca)} matched ${q(cb)}: pointers moved to ${lo} and ${hi}` : undefined,
        html: `<p><span class="eq">${q(ca)} equals ${q(cb)}.</span> This pair is fine (green), so both pointers step inward: <code>l = ${lo}</code>, <code>r = ${hi}</code>.</p>`,
      });
    }
    if (ok) {
      const end = lo === hi
        ? `The pointers met at index ${lo}: ${isAN(a[lo]) ? `the middle character ${q(a[lo])} has no partner and needs none` : `only ${q(a[lo])} is left, and it is ignored`}.`
        : `The pointers have passed each other (<code>l = ${lo}</code>, <code>r = ${hi}</code>), so nothing is left to compare.`;
      const kept = a.filter(isAN).length;
      r.step({
        lines: [3, 12], views: views(), done: true, answer: { label: 'Palindrome', text: T },
        html: `<p>${end}</p><p><span class="eq">The answer is ${T}.</span> ${kept ? 'Every letter and digit was matched with the one at the same distance from the other end, so the text reads the same in both directions.' : 'There are no letters or digits at all, and empty text reads the same in both directions.'}</p>`,
      });
    }
    return r.finish();
  }

  const insight = (inc, dec, cmp, no) => `<span class="k">invariant: every letter/digit outside [l, r] already matched its mirror</span>
s[l] not a letter/digit   <span class="k">→ ${inc} (ignore it)</span>
s[r] not a letter/digit   <span class="k">→ ${dec} (ignore it)</span>
${cmp} <span class="k">→ ${no}</span>`;

  AlgoLab.register({
    id: 'valid-palindrome',
    category: 'Two Pointers',
    title: 'Valid Palindrome',
    subtitle: 'Compare both ends, skip what is not a letter or digit',
    goal: 'Decide whether a sentence reads the same forwards and backwards, ignoring capitals, spaces and punctuation.',
    complexity: 'O(n) time · O(1) space',
    idea: 'A palindrome reads the same in both directions once capitals and non-alphanumeric characters (anything that is not a letter or digit) are ignored. Building a cleaned, reversed copy costs extra memory. Two pointers moving inward from both ends compare the characters in place and simply step over punctuation.',
    insight: both(insight('l++', 'r--', 'lower(s[l]) != lower(s[r])', 'false'), insight('l += 1', 'r -= 1', 's[l].lower() != s[r].lower()', 'return False')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isPalindrome(String s) {',
        '    int l = 0, r = s.length() - 1;',
        '    while (l < r) {',
        '        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;',
        '        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;',
        '        char a = Character.toLowerCase(s.charAt(l));',
        '        char b = Character.toLowerCase(s.charAt(r));',
        '        if (a != b) return false;',
        '        l++;',
        '        r--;',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Text (1 to 16, spaces are removed)', type: 'text', max: 16, min: 1, value: "Madam,I'm:Adam" },
    ],
    presets: [
      { label: 'palindrome with punctuation', values: { s: "Madam,I'm:Adam" } },
      { label: 'not a palindrome', values: { s: 'Race,a-Car!' } },
      { label: 'only punctuation', values: { s: '.,!' } },
      { label: 'digit vs letter', values: { s: '0P' } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the two characters checked against each other' },
      { tone: 'match', label: 'accepted: a pair that matched' },
      { tone: 'bad', label: 'rejected: the pair that differs' },
      { tone: 'dim', label: 'ruled out: not a letter or digit, ignored' },
      { label: 'shaded band = the part not yet checked' },
    ],
    answerHint: 'Not decided yet',
    openAt: 4,
    build,
  });
})();
