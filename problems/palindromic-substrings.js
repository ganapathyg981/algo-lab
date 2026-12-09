/* Palindromic Substrings: count them by widening from every letter and every gap. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const q = c => `'${esc(c)}'`;

  function build({ s }, L) {
    const a = [...s], n = a.length;
    const r = recorder(['Expand around each centre']);
    let count = 0;
    const tally = Array(n).fill(null);               /* palindromes found with their middle at i (letter or the gap after it) */
    const seen = {};                                 /* kind of move -> times shown, for pacing */
    let saidLoop = false, saidGap = false, saidWhyStop = false, saidGrow = false;
    const sub = (l, rr) => `"${esc(a.slice(l, rr + 1).join(''))}"`;

    /* row 1: the string with l and r; row 2: how many palindromes each middle has given so far */
    const views = (o = {}) => {
      const tm = {};
      for (let k = 0; k < n; k++) if (tally[k] != null && (o.i == null || k < o.i)) tm[k] = 'done';
      if (o.wrote != null) tm[o.wrote] = 'cur';
      return [
        { type: 'array', label: 's (l and r mark the two ends being compared)', items: a, marks: o.marks || {},
          pointers: { l: o.l != null && o.l >= 0 ? o.l : null, r: o.r != null ? o.r : null }, window: o.win },
        { type: 'array', label: 'palindromes found so far with their middle at index i (the letter, or the gap after it)', items: tally, marks: tm },
        { type: 'vars', items: { i: o.i ?? '–', l: o.l ?? '–', r: o.r ?? '–', count }, hot: o.hot || [] },
      ];
    };
    const range = (l, rr, tone) => { const m = {}; for (let k = l; k <= rr; k++) m[k] = tone; return m; };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> count the palindromes inside "${esc(s)}": ${L('every substring (a run of neighbouring letters, with no gaps) that reads', 'all the substrings (runs of neighbouring letters, with no gaps) that read')} the same forwards and backwards, like "aba" or "noon". The same letters at a different position count again.</p>`
        + `<p><b>The plan:</b> treat every letter, and every gap between two letters, as the middle of a palindrome, and widen outwards one letter on each side, adding 1 to the count each time the two ends match.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is the string <code>s</code>, one letter per cell, with its position (index) counted from 0 underneath. <code>l</code> and <code>r</code> are pointers, markers on the left and right end of the piece being tested, and a shaded band will cover that piece. The second row is a tally for you, not a variable in the code: cell <code>i</code> will show how many palindromes were found with their middle at index <code>i</code>. The chips show <code>i</code> (the middle being tried), <code>l</code>, <code>r</code> and <code>count</code>, the running total, 0 for now.</p>`,
    });

    const expand = (i, odd) => {
      const LN = odd ? { start: 4, loop: 5, add: 6, move: 7 } : { start: 9, loop: 10, add: 11, move: 12 };
      const mid = odd ? `the letter at index ${i}` : `the gap between index ${i} and index ${i + 1}`;
      let l = i, rr = odd ? i : i + 1, first = true;
      for (;;) {
        const lines = first ? [LN.start, LN.loop] : [LN.move, LN.loop];
        const inside = l >= 0 && rr < n;
        if (inside && a[l] === a[rr]) {
          const old = count;
          count++;
          tally[i] = (tally[i] || 0) + 1;
          const kind = first ? (odd ? 'single' : 'pair') : 'grow';
          let say;
          if (kind === 'single') {
            say = `<p>Take the letter ${q(a[i])} at index ${i} as the middle: <code>l</code> and <code>r</code> both start on index ${i}. One letter on its own always reads the same both ways, so ${sub(l, rr)} is a palindrome. Count it.</p>`;
            if (!saidLoop) {
              saidLoop = true;
              say += `<p>The <code>while</code> line keeps going only while three things are true: <code>l</code> has not fallen off the left end (<code>l &gt;= 0</code>), <code>r</code> has not fallen off the right end (<code>${L('r &lt; s.length()', 'r &lt; len(s)')}</code>), and the two letters are equal. ${L('<code>s.charAt(l)</code> is Java for "the letter at index <code>l</code> of <code>s</code>", and <code>count++</code> adds 1 to <code>count</code>.', '<code>s[l]</code> is Python for "the letter at index <code>l</code> of <code>s</code>", <code>and</code> means both sides must be true, and <code>count += 1</code> adds 1 to <code>count</code>.')}</p>`;
            }
          } else if (kind === 'pair') {
            say = `<p>Now take ${mid} as the middle: <code>l = ${l}</code>, <code>r = ${rr}</code>.`
              + (saidGap ? '' : ` A palindrome of even length, like "abba", has no middle letter: its middle is a gap between two letters. That is why each index is tried a second time, with <code>r</code> one step to the right.`)
              + ` The two letters are both ${q(a[l])}, so ${sub(l, rr)} (index ${l} to ${rr}) is a palindrome. Count it.</p>`;
            saidGap = true;
          } else {
            say = `<p>Still around ${mid}, widen by one letter on each side: <code>l = ${l}</code>, <code>r = ${rr}</code>. Both new letters are ${q(a[l])}.`
              + (saidGrow ? ` So ${sub(l, rr)} (index ${l} to ${rr}) is a palindrome too. Count it.</p>`
                : ` The piece between them, ${sub(l + 1, rr - 1)}, was already a palindrome, and putting the same letter on both ends keeps it reading the same both ways. So ${sub(l, rr)} (index ${l} to ${rr}) is a palindrome too. Count it.</p>`);
            saidGrow = true;
          }
          say += `<div class="calc">s[${l}] = ${q(a[l])}, s[${rr}] = ${q(a[rr])} <span class="eq">equal</span> · count = ${old} + 1 = <b>${count}</b></div>`;
          const routine = kind !== 'single' && (seen[kind] || 0) >= 2;
          seen[kind] = (seen[kind] || 0) + 1;
          r.step({
            routine, recap: `${sub(l, rr)} (index ${l} to ${rr}) is a palindrome, count rose to ${count}`,
            lines: [...lines, LN.add],
            views: views({ i, l, r: rr, marks: range(l, rr, 'match'), win: [l, rr], hot: ['count'], wrote: i }),
            answer: { label: 'Count so far', text: count }, html: say,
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
            say = `<p>Now the gap after index ${i}: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${where}</span>: the last letter has no right neighbour, so there is no gap to use as a middle here. <code>count</code> stays ${count}.</p>`;
          } else {
            kind = 'edge';
            say = `<p>Around ${mid}, widen again: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${where}</span>, so there is no letter left to compare and the loop stops. Nothing wider than ${inner} has this middle, and <code>count</code> stays ${count}.</p>`;
          }
          say += `<div class="calc">${offL ? `l = ${l}: l &gt;= 0 is ${L('false', 'False')}` : `r = ${rr}: r &lt; ${n} is ${L('false', 'False')}`} <span class="no">stop</span></div>`;
          recap = has ? `around ${mid}, a pointer left the string, so the widening stopped at ${inner}` : `no gap after the last letter`;
        } else {
          kind = first ? 'pairFail' : 'growFail';
          if (first) {
            say = `<p>Now take ${mid} as the middle: <code>l = ${l}</code>, <code>r = ${rr}</code>.`
              + (saidGap ? '' : ` A palindrome of even length, like "abba", has no middle letter: its middle is a gap between two letters. That is why each index is tried a second time, with <code>r</code> one step to the right.`)
              + ` <span class="no">${q(a[l])} and ${q(a[rr])} differ</span>, so no palindrome has its middle in this gap. <code>count</code> stays ${count}.</p>`;
            saidGap = true;
          } else {
            say = `<p>Around ${mid}, widen again: <code>l = ${l}</code>, <code>r = ${rr}</code>. <span class="no">${q(a[l])} and ${q(a[rr])} differ</span>, so ${sub(l, rr)} does not read the same both ways and is not counted. <code>count</code> stays ${count}.`
              + (saidWhyStop ? '</p>' : ` Stopping is safe: any wider piece around the same middle would still contain this unequal pair.</p>`);
            saidWhyStop = true;
          }
          say += `<div class="calc">s[${l}] = ${q(a[l])}, s[${rr}] = ${q(a[rr])} <span class="no">different, stop</span></div>`;
          recap = has ? `around ${mid}, ${q(a[l])} and ${q(a[rr])} differ, so the widening stopped at ${inner}`
            : `${q(a[l])} and ${q(a[rr])} at index ${l} and ${rr} differ: no palindrome with its middle between them`;
        }
        const routine = (seen[kind] || 0) >= 2;
        seen[kind] = (seen[kind] || 0) + 1;
        r.step({
          routine, recap, lines,
          views: views({ i, l, r: rr, marks: inside ? { ...keepMarks, [l]: 'bad', [rr]: 'bad' } : keepMarks, win }),
          answer: { label: 'Count so far', text: count }, html: say,
        });
        return;
      }
    };

    for (let i = 0; i < n; i++) { expand(i, true); expand(i, false); }

    r.step({
      lines: [15], views: views(), done: true,
      answer: { label: 'Palindromic substrings', text: count },
      html: `<p>Every index has now been tried as a middle, so the loop is over. The tally row adds up to the total.</p>`
        + `<div class="calc">count = ${n > 1 ? tally.join(' + ') + ' = ' : ''}<b>${count}</b></div>`
        + `<p><span class="eq">${L(`"${esc(s)}" contains ${count} palindromic substring${count === 1 ? '' : 's'}.`, `The number of palindromic substrings in "${esc(s)}" is ${count}.`)}</span> This is correct because every palindrome has exactly one middle, a letter or a gap, and it is met exactly once while widening from that middle, so none is missed and none is counted twice.</p>`,
    });
    return r.finish();
  }

  const insight = move => `<span class="k">a palindrome with the same letter added on both ends is still a palindrome</span>
middle = one letter   <span class="k">→ l = i, r = i      (odd length)</span>
middle = a gap        <span class="k">→ l = i, r = i + 1  (even length)</span>
s[l] == s[r]          <span class="k">→ ${move}</span>`;

  AlgoLab.register({
    id: 'palindromic-substrings',
    category: '1-D DP',
    title: 'Palindromic Substrings',
    subtitle: 'Count palindromes by widening from every middle',
    goal: 'Count how many runs of neighbouring letters in a word read the same forwards and backwards.',
    complexity: 'O(n²) time · O(1) space',
    idea: 'A palindrome reads the same forwards and backwards. Listing every piece of the string and testing each one takes about n³ letter comparisons. Every palindrome is symmetric around its middle, so start at each middle and grow outwards: each time the two ends match you have found one more palindrome, and you stop the moment they differ.',
    insight: both(insight('count++, then l--, r++'), insight('count += 1, then l -= 1, r += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int countSubstrings(String s) {',
        '    int count = 0;',
        '    for (int i = 0; i < s.length(); i++) {',
        '        int l = i, r = i;                  // middle is the letter at i',
        '        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {',
        '            count++;',
        '            l--; r++;',
        '        }',
        '        l = i; r = i + 1;                  // middle is the gap after i',
        '        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {',
        '            count++;',
        '            l--; r++;',
        '        }',
        '    }',
        '    return count;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (up to 8)', type: 'text', max: 8, min: 1, value: 'aaa' },
    ],
    presets: [
      { label: 'all the same', values: { s: 'aaa' } },
      { label: 'all different', values: { s: 'abc' } },
      { label: 'nested', values: { s: 'racecar' } },
      { label: 'one letter', values: { s: 'a' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the tally cell that just went up' },
      { tone: 'match', label: 'accepted: a palindrome, just counted or confirmed around the current middle' },
      { tone: 'bad', label: 'rejected: the two end letters that differ and stop the widening' },
      { tone: 'done', label: 'finished: tally of a middle that is fully explored' },
      { label: 'shaded band = the piece being tested · l, r = its two ends' },
    ],
    answerHint: 'Count so far: 0',
    openAt: 7,
    build,
  });
})();
