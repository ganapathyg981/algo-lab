/* Longest Palindromic Substring: try every letter and every gap as the middle, widen while the two ends match. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const q = c => `'${esc(c)}'`;

  function build({ s }, L) {
    const a = [...s], n = a.length;
    const r = recorder(['Expand around each centre']);
    let bestL = 0, bestLen = 0;
    const BL = L('bestL', 'best_l'), BN = L('bestLen', 'best_len');   /* the two names as the code in use spells them */
    const seen = {};                                 /* kind of move -> times shown, for pacing */
    let saidLoop = false, saidGap = false, saidWhyStop = false, saidGrow = false;
    const sub = (l, rr) => `"${esc(a.slice(l, rr + 1).join(''))}"`;
    const best = () => (bestLen ? sub(bestL, bestL + bestLen - 1) : 'nothing yet');
    const bestRaw = () => `"${a.slice(bestL, bestL + bestLen).join('')}"`;   /* the answer strip escapes text itself */

    /* row 1: the string with l and r; row 2: the same string with the best palindrome so far in purple */
    const views = (o = {}) => {
      const bm = {};
      for (let k = bestL; k < bestL + bestLen; k++) bm[k] = o.final ? 'match' : 'path';
      return [
        { type: 'array', label: 's (l and r mark the two ends being compared)', items: a, marks: o.marks || {},
          pointers: { l: o.l != null && o.l >= 0 ? o.l : null, r: o.r != null ? o.r : null }, window: o.win },
        { type: 'array', label: 'longest palindrome found so far', items: a, marks: bm },
        { type: 'vars', items: { i: o.i ?? '–', l: o.l ?? '–', r: o.r ?? '–', [BL]: bestL, [BN]: bestLen }, hot: o.hot || [] },
      ];
    };
    const range = (l, rr, tone) => { const m = {}; for (let k = l; k <= rr; k++) m[k] = tone; return m; };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> find the longest palindrome inside "${esc(s)}": ${L('a substring (a run of neighbouring letters, with no gaps)', 'a run of neighbouring letters, with no gaps,')} that reads the same forwards and backwards, like "aba" or "noon".</p>`
        + `<p><b>The plan:</b> treat every letter, and every gap between two letters, as the middle of a palindrome, and widen outwards one letter on each side for as long as the two ends match.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is the string <code>s</code>, one letter per cell, with its position (index) counted from 0 underneath. <code>l</code> and <code>r</code> are pointers, markers on the left and right end of the piece being tested, and a shaded band will cover that piece. The second row is the same string, and the longest palindrome found so far will be coloured purple in it. The chips show <code>i</code> (the middle being tried), <code>l</code>, <code>r</code>, and the best so far as <code>${BL}</code> (the index where it starts) and <code>${BN}</code> (its length), both 0 because nothing has been found yet.</p>`,
    });

    const expand = (i, odd) => {
      const LN = odd ? { start: 4, loop: 5, keep: 6, move: 7 } : { start: 9, loop: 10, keep: 11, move: 12 };
      const mid = odd ? `the letter at index ${i}` : `the gap between index ${i} and index ${i + 1}`;
      let l = i, rr = odd ? i : i + 1, first = true;
      for (;;) {
        const lines = first ? [LN.start, LN.loop] : [LN.move, LN.loop];
        const inside = l >= 0 && rr < n;
        if (inside && a[l] === a[rr]) {
          const len = rr - l + 1, old = bestLen, oldBest = best();
          const improved = len > bestLen;
          if (improved) { bestL = l; bestLen = len; }
          const kind = first ? (odd ? 'single' : 'pair') : 'grow';
          let say;
          if (kind === 'single') {
            say = `<p>Take the letter ${q(a[i])} at index ${i} as the middle: <code>l</code> and <code>r</code> both start on index ${i}. One letter on its own always reads the same both ways, so ${sub(l, rr)} is a palindrome of length 1.</p>`;
            if (!saidLoop) {
              saidLoop = true;
              say += `<p>The <code>while</code> line keeps going only while three things are true: <code>l</code> has not fallen off the left end (<code>l &gt;= 0</code>), <code>r</code> has not fallen off the right end (<code>r &lt; ${L('s.length()', 'len(s)')}</code>), and the two letters are equal. ${L('<code>s.charAt(l)</code> is Java for "the letter at index <code>l</code> of <code>s</code>".', '<code>s[l]</code> is the letter at index <code>l</code> of <code>s</code>.')}</p>`;
            }
          } else if (kind === 'pair') {
            say = `<p>Now take ${mid} as the middle: <code>l = ${l}</code>, <code>r = ${rr}</code>.`
              + (saidGap ? '' : ` A palindrome of even length, like "abba", has no middle letter: its middle is a gap between two letters. That is why each index is tried a second time, with <code>r</code> one step to the right.`)
              + ` The two letters are both ${q(a[l])}, so ${sub(l, rr)} is a palindrome of length 2.</p>`;
            saidGap = true;
          } else {
            say = `<p>Still around ${mid}, widen by one letter on each side: <code>l = ${l}</code>, <code>r = ${rr}</code>. Both new letters are ${q(a[l])}.`
              + (saidGrow ? ` So ${sub(l, rr)} (index ${l} to ${rr}) is a palindrome too.</p>`
                : ` The piece between them, ${sub(l + 1, rr - 1)}, was already a palindrome, and putting the same letter on both ends keeps it reading the same both ways. So ${sub(l, rr)} (index ${l} to ${rr}) is a palindrome too.</p>`);
            saidGrow = true;
          }
          say += `<div class="calc">s[${l}] = ${q(a[l])}, s[${rr}] = ${q(a[rr])} <span class="eq">equal</span> · ${L('length = r - l + 1', 'r - l + 1')} = ${rr} - ${l} + 1 = <b>${len}</b></div>`;
          say += improved
            ? `<p><span class="eq">${len} is longer than the best so far (${old}).</span> Remember it: <code>${BL} = ${l}</code>, <code>${BN} = ${len}</code>.</p>`
            : `<p>Length ${len} is not longer than the best so far (${old}), so the best stays ${oldBest}.</p>`;
          const routine = !improved && kind !== 'single' && (seen[kind] || 0) >= 2;
          seen[kind] = (seen[kind] || 0) + 1;
          r.step({
            routine, recap: `${sub(l, rr)} (index ${l} to ${rr}) is a palindrome, but not longer than the best`,
            lines: improved || !routine ? [...lines, LN.keep] : lines,
            views: views({ i, l, r: rr, marks: range(l, rr, 'match'), win: [l, rr], hot: improved ? [BL, BN] : [] }),
            answer: { label: 'Longest so far', text: bestRaw() }, html: say,
          });
          l--; rr++; first = false;
          continue;
        }
        /* the loop stops: a pointer left the string, or the two letters differ */
        const has = !first, inner = has ? sub(l + 1, rr - 1) : '';
        const keepMarks = has ? range(l + 1, rr - 1, 'match') : {};
        const win = has ? [l + 1, rr - 1] : undefined;
        let say, kind, recap;
        if (!inside) {
          const offL = l < 0, offR = rr >= n;
          const where = offL && offR ? `<code>l = -1</code> and <code>r = ${rr}</code> are both off the ends of the string`
            : offL ? `<code>l = -1</code> is off the left end of the string`
              : `<code>r = ${rr}</code> is past the last index, ${n - 1}`;
          if (first) {
            kind = 'edge0';
            say = `<p>Now the gap after index ${i}: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${where}</span>: the last letter has no right neighbour, so there is no gap to use as a middle here.</p>`;
          } else {
            kind = 'edge';
            say = `<p>Around ${mid}, widen again: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${where}</span>, so there is no letter left to compare and the loop stops. ${inner} is the widest palindrome with this middle.</p>`;
          }
          say += `<div class="calc">${offL ? `l = ${l}: l &gt;= 0 is ${L('false', 'False')}` : `r = ${rr}: r &lt; ${n} is ${L('false', 'False')}`} <span class="no">stop</span></div>`;
          recap = has ? `around ${mid}, a pointer left the string, so the widening stopped at ${inner}` : `no gap after the last letter`;
        } else {
          kind = first ? 'pairFail' : 'growFail';
          if (first) {
            say = `<p>Now take ${mid} as the middle: <code>l = ${l}</code>, <code>r = ${rr}</code>.`
              + (saidGap ? '' : ` A palindrome of even length, like "abba", has no middle letter: its middle is a gap between two letters. That is why each index is tried a second time, with <code>r</code> one step to the right.`)
              + ` <span class="no">${q(a[l])} and ${q(a[rr])} differ</span>, so no palindrome has its middle in this gap.</p>`;
          } else {
            say = `<p>Around ${mid}, widen again: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${q(a[l])} and ${q(a[rr])} differ</span>, so ${sub(l, rr)} does not read the same both ways. ${inner} is the widest palindrome with this middle.`
              + (saidWhyStop ? '</p>' : ` Stopping is safe: any wider piece around the same middle would still contain this unequal pair.</p>`);
            saidWhyStop = true;
          }
          saidGap = saidGap || first;
          say += `<div class="calc">s[${l}] = ${q(a[l])}, s[${rr}] = ${q(a[rr])} <span class="no">different, stop</span></div>`;
          recap = has ? `around ${mid}, ${q(a[l])} and ${q(a[rr])} differ, so the widening stopped at ${inner}`
            : `${q(a[l])} and ${q(a[rr])} at index ${l} and ${rr} differ: no palindrome with its middle between them`;
        }
        const routine = (seen[kind] || 0) >= 2;
        seen[kind] = (seen[kind] || 0) + 1;
        r.step({
          routine, recap, lines,
          views: views({ i, l, r: rr, marks: inside ? { ...keepMarks, [l]: 'bad', [rr]: 'bad' } : keepMarks, win }),
          answer: { label: 'Longest so far', text: bestRaw() }, html: say,
        });
        return;
      }
    };

    for (let i = 0; i < n; i++) { expand(i, true); expand(i, false); }

    const from = bestL, to = bestL + bestLen;
    r.step({
      lines: [15], views: views({ marks: range(from, to - 1, 'match'), win: [from, to - 1], final: true }), done: true,
      answer: { label: 'Longest palindrome', text: bestRaw() },
      html: `<p>Every index has now been tried as a middle, so the loop is over. ${L(`<code>s.substring(${from}, ${to})</code> is Java for "the letters of <code>s</code> from index ${from} up to, but not including, index ${to}".`, `<code>s[${from}:${to}]</code> is a slice: the letters of <code>s</code> from index ${from} up to, but not including, index ${to}.`)}</p>`
        + `<div class="calc">${L(`s.substring(bestL, bestL + bestLen) = s.substring(${from}, ${from} + ${bestLen})`, `s[best_l:best_l + best_len] = s[${from}:${from} + ${bestLen}]`)} = <b>${best()}</b></div>`
        + `<p><span class="eq">The longest palindrome is ${best()}, length ${bestLen}.</span> This is correct because every palindrome has a middle, a letter or a gap, and each middle was widened as far as it can go, so the longest one was seen.</p>`,
    });
    return r.finish();
  }

  const insight = move => `<span class="k">a palindrome with the same letter added on both ends is still a palindrome</span>
middle = one letter   <span class="k">→ l = i, r = i      (odd length)</span>
middle = a gap        <span class="k">→ l = i, r = i + 1  (even length)</span>
s[l] == s[r]          <span class="k">→ keep it if longer, then ${move}</span>`;

  AlgoLab.register({
    id: 'longest-palindromic-substring',
    category: '1-D DP',
    title: 'Longest Palindromic Substring',
    subtitle: 'Widen outwards from every possible middle',
    goal: 'Find the longest run of neighbouring letters in a word that reads the same forwards and backwards.',
    complexity: 'O(n²) time · O(1) space',
    idea: 'A palindrome reads the same forwards and backwards. Checking every possible piece of the string and then testing each one takes about n³ letter comparisons. Every palindrome is symmetric around its middle, so start at each middle and grow outwards: one comparison per step, and you stop the moment the two ends differ.',
    insight: both(insight('l--, r++'), insight('l -= 1, r += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static String longestPalindrome(String s) {',
        '    int bestL = 0, bestLen = 0;',
        '    for (int i = 0; i < s.length(); i++) {',
        '        int l = i, r = i;                  // middle is the letter at i',
        '        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {',
        '            if (r - l + 1 > bestLen) { bestL = l; bestLen = r - l + 1; }',
        '            l--; r++;',
        '        }',
        '        l = i; r = i + 1;                  // middle is the gap after i',
        '        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {',
        '            if (r - l + 1 > bestLen) { bestL = l; bestLen = r - l + 1; }',
        '            l--; r++;',
        '        }',
        '    }',
        '    return s.substring(bestL, bestL + bestLen);',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (up to 10)', type: 'text', max: 10, min: 1, value: 'babad' },
    ],
    presets: [
      { label: 'odd length', values: { s: 'babad' } },
      { label: 'even length', values: { s: 'cbbd' } },
      { label: 'whole word', values: { s: 'racecar' } },
      { label: 'one letter', values: { s: 'a' } },
    ],
    legend: [
      { tone: 'match', label: 'accepted: a palindrome confirmed around the current middle (and the answer at the end)' },
      { tone: 'bad', label: 'rejected: the two end letters that differ and stop the widening' },
      { tone: 'path', label: 'remembered: the longest palindrome found so far' },
      { label: 'shaded band = the piece being tested · l, r = its two ends' },
    ],
    answerHint: 'Nothing found yet',
    openAt: 6,
    build,
  });
})();
