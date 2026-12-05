/* Valid Palindrome II: at the first mismatch, try deleting either of the two letters. */
(function () {
  const { recorder, esc } = AlgoLab;
  const q = c => `'${esc(c)}'`;

  function build({ s }) {
    const a = [...s], n = a.length;
    const r = recorder(['Scan inward', 'Try deleting the left letter', 'Try deleting the right letter']);
    const outer = {};                                /* pairs matched by the main scan stay green */
    let note = '–';                                  /* which letter is being left out */

    const views = (L, R, extra, hot) => [
      { type: 'array', label: 's (indices from 0)', items: a, marks: { ...outer, ...extra },
        pointers: { l: L, r: R }, window: L <= R ? [L, R] : undefined },
      { type: 'vars', items: { l: L, r: R, 'left out': note }, hot: hot || [] },
    ];

    let lo = 0, hi = n - 1;
    r.step({
      phase: 0, lines: [2], views: views(lo, hi),
      html: `<p><b>Goal:</b> decide whether <b>${esc(s)}</b> can be a palindrome (text that reads the same forwards and backwards) after deleting <b>at most one</b> character.</p>`
        + `<p><b>The plan:</b> the obvious way deletes each character in turn and re-checks the whole string, about n × n comparisons. The trick: compare from both ends inward. At the first pair that differs, one of those two letters must go, so only two deletions are worth trying.</p>`,
    });
    r.step({
      lines: [2], views: views(lo, hi),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> shows one character per cell, with positions (indices) counted from 0. <code>l</code> and <code>r</code> are pointers, markers that each remember one position, starting on the first and last cell. The shaded band is the part not yet checked. The chips show <code>l</code>, <code>r</code>, and <code>left out</code>: the letter we are pretending to delete, once a deletion is tried.</p>`,
    });

    /* isPal(s, L, R) with deleted index `gone` faded; returns true/false and records its steps */
    const helper = (L, R, gone, phase) => {
      const hm = { [gone]: 'dim' };
      note = `s[${gone}] = '${a[gone]}'`;
      const other = phase === 1 ? '' : ` The first try failed, so Java now runs the right side of <code>||</code>.`;
      r.step({
        phase, lines: [12], views: views(L, R, hm, ['left out']),
        html: `<p>${other} Pretend <code>s[${gone}]</code> = ${q(a[gone])} is deleted (faded). The helper method <code>isPal(s, ${L}, ${R})</code> checks whether what remains, indices ${L} to ${R}, is a palindrome. It has its own <code>l</code> and <code>r</code>, starting at ${L} and ${R}.</p>`,
      });
      let pair = 0;
      while (L < R) {
        pair++;
        const x = a[L], y = a[R], same = x === y, routine = same && pair > 2;
        r.step({
          lines: [13, 14], views: views(L, R, { ...hm, [L]: 'read', [R]: 'read' }), routine,
          recap: routine ? `compared ${q(x)} and ${q(y)} at indices ${L} and ${R}` : undefined,
          html: `<p>Compare the two ends of the remaining stretch.</p><div class="calc">s[${L}] = <b>${q(x)}</b>, s[${R}] = <b>${q(y)}</b></div>`,
        });
        if (!same) {
          r.step({
            lines: [14], views: views(L, R, { ...hm, [L]: 'bad', [R]: 'bad' }),
            html: `<p><span class="no">${q(x)} and ${q(y)} differ.</span> The one allowed deletion is already used up on ${q(a[gone])}, so <code>isPal</code> returns false: deleting <code>s[${gone}]</code> does not work.</p>`,
          });
          return { ok: false, marks: hm, L, R };
        }
        hm[L] = 'match'; hm[R] = 'match';
        L++; R--;
        r.step({
          lines: [15, 16], views: views(L, R, hm, ['l', 'r']), routine,
          recap: routine ? `${q(x)} matched: pointers moved to ${L} and ${R}` : undefined,
          html: `<p><span class="eq">${q(x)} equals ${q(y)}.</span> Both pointers step inward: <code>l = ${L}</code>, <code>r = ${R}</code>.</p>`,
        });
      }
      r.step({
        lines: [13, 18], views: views(L, R, hm),
        html: `<p>${L === R ? `The helper's pointers are both on index ${L}. A single letter has no partner to disagree with` : `The helper's pointers have passed each other (<code>l = ${L}</code>, <code>r = ${R}</code>), so nothing is left to compare`}. <span class="eq"><code>isPal</code> returns true:</span> without ${q(a[gone])} the remaining stretch reads the same both ways.</p>`,
      });
      return { ok: true, marks: hm, L, R };
    };

    let pair = 0, broke = false;
    while (lo < hi) {
      pair++;
      const x = a[lo], y = a[hi], same = x === y, routine = same && pair > 2;
      r.step({
        phase: 0, lines: [3, 4], views: views(lo, hi, { [lo]: 'read', [hi]: 'read' }), routine,
        recap: routine ? `compared ${q(x)} and ${q(y)} at indices ${lo} and ${hi}` : undefined,
        html: `<p>Compare the characters under the two pointers.${pair === 1 ? ' <code>s.charAt(i)</code> reads the character at position i, and <code>!=</code> means "is not equal to".' : ''}</p><div class="calc">s[${lo}] = <b>${q(x)}</b>, s[${hi}] = <b>${q(y)}</b></div>`,
      });
      if (same) {
        outer[lo] = 'match'; outer[hi] = 'match';
        lo++; hi--;
        r.step({
          lines: [6, 7], views: views(lo, hi, null, ['l', 'r']), routine,
          recap: routine ? `${q(x)} matched: pointers moved to ${lo} and ${hi}` : undefined,
          html: `<p><span class="eq">${q(x)} equals ${q(y)}.</span> This pair is fine (green), so both pointers step inward: <code>l = ${lo}</code>, <code>r = ${hi}</code>.</p>`,
        });
        continue;
      }
      broke = true;
      r.step({
        lines: [4, 5], views: views(lo, hi, { [lo]: 'bad', [hi]: 'bad' }),
        html: `<p><span class="no">${q(x)} and ${q(y)} differ.</span> Every pair outside them already matched, so the letter to delete must be one of these two: deleting anything else would leave this pair still clashing.</p>`
          + `<p>So try both. <code>isPal(s, ${lo + 1}, ${hi})</code> checks the rest without <code>s[${lo}]</code>; <code>isPal(s, ${lo}, ${hi - 1})</code> checks it without <code>s[${hi}]</code>. <code>||</code> means "or": Java runs the first check, and only if it says false runs the second.</p>`,
      });
      let res = helper(lo + 1, hi, lo, 1), gone = lo;
      if (!res.ok) { res = helper(lo, hi - 1, hi, 2); gone = hi; }
      if (res.ok) {
        r.step({
          lines: [5], views: views(res.L, res.R, res.marks), done: true,
          answer: { label: 'Palindrome after ≤ 1 deletion', text: `true (delete s[${gone}] = ${q(a[gone])})` },
          html: `<p><span class="eq">The answer is true.</span> Delete <code>s[${gone}]</code> = ${q(a[gone])} and the string reads <b>${esc(a.filter((_, i) => i !== gone).join(''))}</b>. It is correct because the outer pairs matched in the first scan and the middle stretch matched once that one letter was left out.</p>`,
        });
      } else {
        note = 'neither works';
        r.step({
          lines: [5], views: views(lo, hi, { [lo]: 'bad', [hi]: 'bad' }), done: true,
          answer: { label: 'Palindrome after ≤ 1 deletion', text: 'false' },
          html: `<p><span class="no">The answer is false.</span> The pair ${q(a[lo])} (index ${lo}) and ${q(a[hi])} (index ${hi}) clashes, and only deleting one of them could fix that. Both were tried and each left another mismatch, so one deletion is not enough.</p>`,
        });
      }
      break;
    }
    if (!broke) {
      r.step({
        phase: 0, lines: [3, 9], views: views(lo, hi), done: true,
        answer: { label: 'Palindrome after ≤ 1 deletion', text: 'true (no deletion needed)' },
        html: `<p>${lo === hi ? `The pointers met at index ${lo}; the middle letter ${q(a[lo])} needs no partner.` : n === 1 ? '' : `The pointers have passed each other, so nothing is left to compare.`}</p><p><span class="eq">The answer is true.</span> Every pair matched, so the string is already a palindrome and no deletion is needed.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'valid-palindrome-ii',
    category: 'Two Pointers',
    title: 'Valid Palindrome II',
    subtitle: 'One deletion allowed: at a mismatch, try both sides',
    goal: 'Decide whether a word reads the same forwards and backwards after removing at most one letter.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Can the string become a palindrome by deleting at most one character? Trying every deletion and re-checking costs n² comparisons. Scan inward with two pointers instead: at the first mismatch the deleted letter must be one of those two, so check the rest once without the left one and once without the right one.',
    insight: `<span class="k">s[l] == s[r]   → l++, r--</span>
s[l] != s[r]   <span class="k">→ answer = isPal(l + 1, r) || isPal(l, r - 1)</span>
<span class="k">only the first mismatch can use the one deletion</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean validPalindrome(String s) {',
        '    int l = 0, r = s.length() - 1;',
        '    while (l < r) {',
        '        if (s.charAt(l) != s.charAt(r))',
        '            return isPal(s, l + 1, r) || isPal(s, l, r - 1);',
        '        l++;',
        '        r--;',
        '    }',
        '    return true;',
        '}',
        '',
        'static boolean isPal(String s, int l, int r) {',
        '    while (l < r) {',
        '        if (s.charAt(l) != s.charAt(r)) return false;',
        '        l++;',
        '        r--;',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (1 to 12)', type: 'text', max: 12, min: 1, value: 'racecbar' },
    ],
    presets: [
      { label: 'second try works', values: { s: 'racecbar' } },
      { label: 'first try works', values: { s: 'abca' } },
      { label: 'impossible', values: { s: 'abcdea' } },
      { label: 'already a palindrome', values: { s: 'level' } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the two characters checked against each other' },
      { tone: 'match', label: 'accepted: a pair that matched' },
      { tone: 'bad', label: 'rejected: a pair that differs' },
      { tone: 'dim', label: 'ruled out: the letter we pretend is deleted' },
      { label: 'shaded band = the part still being checked' },
    ],
    answerHint: 'Not decided yet',
    openAt: 6,
    build,
  });
})();
