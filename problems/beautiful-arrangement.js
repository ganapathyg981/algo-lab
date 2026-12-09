/* Beautiful Arrangement: fill positions 1..n one at a time; a number may sit at a position only if one divides the other. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int count = 0;',
    'static boolean[] used;',
    '',
    'static int countArrangement(int n) {',
    '    used = new boolean[n + 1];',
    '    place(1, n);',
    '    return count;',
    '}',
    '',
    'static void place(int pos, int n) {',
    '    if (pos > n) {  // every position filled',
    '        count++;',
    '        return;',
    '    }',
    '    for (int num = 1; num <= n; num++) {',
    '        if (used[num]) continue;  // already placed',
    '        if (num % pos != 0 && pos % num != 0)',
    '            continue;  // neither divides the other',
    '        used[num] = true;  // choose',
    '        place(pos + 1, n);  // explore',
    '        used[num] = false;  // undo',
    '    }',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

  function build({ n }, L) {
    if (n < 1 || n > 5) throw new Error('n must be between 1 and 5.');
    const r = recorder(['Backtrack']);
    const perm = Array(n).fill(null);                 /* perm[pos - 1] = number placed there */
    const used = Array(n + 1).fill(false);
    const found = [];
    let count = 0;
    const numbers = Array.from({ length: n }, (_, i) => i + 1);
    const show = () => '[' + perm.map(x => (x == null ? '_' : x)).join(', ') + ']';

    /* pos, num: where the code is (null hides); cellTone: tone of the cell at pos; numTone: tone of num in the numbers row */
    const views = (pos, num, cellTone, numTone, hot, cellText) => {
      const pm = {}, nm = {};
      perm.forEach((x, i) => { if (x != null) pm['0,' + i] = 'path'; });
      if (pos != null && pos <= n && cellTone) pm['0,' + (pos - 1)] = cellTone;
      if (pos != null && pos > n) perm.forEach((_, i) => { pm['0,' + i] = 'match'; });
      numbers.forEach(x => { if (used[x]) nm[x - 1] = 'path'; });
      if (num != null && numTone) nm[num - 1] = numTone;
      const cells = perm.map(x => (x == null ? '' : x));
      if (cellText != null && pos != null) cells[pos - 1] = cellText;
      return [
        { type: 'grid', label: 'the arrangement being built: position on top, the number placed there below', cells: [cells], colLabels: numbers.map(String), rowLabels: ['number'], marks: pm },
        { type: 'array', label: `the numbers 1 to ${n} (purple = already used)`, items: numbers, marks: nm, pointers: { num: num == null ? null : num - 1 }, showIndex: false },
        { type: 'array', label: 'beautiful arrangements found so far', items: found, marks: Object.fromEntries(found.map((_, i) => [i, 'match'])), showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { n, pos: pos ?? '–', num: num ?? '–', count }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Arrangements counted', text: count });
    const setup = [LN('countArrangement('), LN('used = new'), LN('place(1, n)')];
    const FACT = [1, 1, 2, 6, 24, 120];

    r.step({
      lines: setup, views: views(null, null), answer: ans(),
      html: `<p><b>Goal:</b> count the ways to put the numbers 1 to ${n} into positions 1 to ${n}, one number per position, so that at <b>every</b> position either the number divides evenly by the position, or the position divides evenly by the number. Such an order is called a beautiful arrangement.</p>`
        + `<p><b>The plan:</b> the slow way writes out all ${FACT[n]} orderings and checks each one completely. Instead, fill the positions one at a time and test the rule the moment a number is put down. A number that breaks the rule is dropped at once, together with every ordering that would have started that way. Place, explore, then take it back and try the next number: this is called backtracking.</p>`,
    });
    r.step({
      lines: setup, views: views(null, null), answer: ans(),
      html: `<p><b>Reading the picture:</b> the top row is the arrangement being built, one box per position. The row <b>1 to ${n}</b> shows the numbers; the pointer <code>num</code> marks the one the loop is trying, and purple marks the ones already placed (the code keeps this in the ${L('true/false array', 'list of <code>True</code> / <code>False</code> values')} <code>used</code>). Below it is the list of complete arrangements found. The chips show <code>pos</code>, the position being filled, <code>num</code>, and <code>count</code>, the answer so far.</p>`,
    });

    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    let firstPlace = true, firstReject = true, firstUsed = true, firstUndo = true, firstFound = true, firstDead = true;

    /* returns how many numbers this call managed to place at pos (0 = dead end) */
    function place(pos) {
      if (pos > n) {
        count++;
        found.push(perm.join(''));
        r.step({
          lines: [LN('pos > n'), LN('count++'), LN('        return;')], views: views(pos, null, null, null, ['pos', 'count']), answer: ans(),
          html: (firstFound
            ? `<p><code>pos = ${pos}</code> is past the last position, so every position holds a number. This stopping point of a recursion is called a <b>base case</b>. Each number passed the divisibility test when it was placed, so nothing needs to be re-checked.</p>`
            : `<p><code>pos = ${pos}</code> is past the last position: every position is filled and every number passed its test.</p>`)
            + `<p><span class="eq">${show()} is a beautiful arrangement.</span></p><div class="calc">count = ${count - 1} + 1 = <b>${count}</b></div>${firstFound && L.py ? '<p><code>count</code> lives in the outer function, so <code>nonlocal count</code> is what lets <code>place</code> change it.</p>' : ''}<p>Return to the caller to look for more.</p>`,
        });
        firstFound = false;
        return 1;
      }
      let placed = 0, shownInVisit = false, lastShown = 0;
      for (let num = 1; num <= n; num++) {
        if (used[num]) continue;
        const skipped = numbers.filter(x => x > lastShown && x < num && used[x]);
        lastShown = num;
        let skipText = '';
        if (skipped.length) {
          skipText = firstUsed
            ? `${list(skipped)} ${skipped.length > 1 ? 'are' : 'is'} already used, so <code>continue</code> skips ${skipped.length > 1 ? 'them' : 'it'} (<code>continue</code> jumps to the next round of the loop). `
            : `${list(skipped)} ${skipped.length > 1 ? 'are' : 'is'} already used. `;
          firstUsed = false;
        }
        const a = num % pos, b = pos % num;
        const calc = `${num} % ${pos} = ${a} &nbsp; ${pos} % ${num} = ${b}`;
        const sofar = show();
        if (a !== 0 && b !== 0) {
          /* routine once shown three times, except the first rejection of each visit to position 1 or 2 */
          const routine = rep('reject', 3) && (shownInVisit || pos > 2);
          shownInVisit = true;
          r.step({
            routine, recap: `${num} does not fit position ${pos}`,
            lines: [LN('for (int num = 1'), LN('num % pos != 0'), LN('neither divides the other')], views: views(pos, num, 'bad', 'bad', ['num'], num), answer: ans(),
            html: `<p>Arrangement so far: ${sofar}. Position ${pos}: ${skipText}${skipText ? 'Try' : 'try'} <b>${num}</b>.</p><div class="calc">${calc} <span class="no">→ neither is 0</span></div>`
              + (firstReject
                ? `<p><span class="no">Rejected.</span> <code>%</code> gives the remainder of a division, and a remainder of 0 means "divides evenly". ${num} does not divide evenly by ${pos}, and ${pos} does not divide evenly by ${num}, so ${num} may not sit at position ${pos}. No ordering with ${num} here is ever built.</p>`
                : `<p><span class="no">Rejected:</span> ${num} and ${pos} do not divide each other, so ${num} may not sit at position ${pos}.</p>`),
          });
          firstReject = false;
          continue;
        }
        placed++;
        used[num] = true; perm[pos - 1] = num;
        const how = a === 0 ? `${num} divides evenly by ${pos}` : `${pos} divides evenly by ${num}`;
        const routineP = rep('place', 4) && pos > 1;
        r.step({
          routine: routineP, recap: `placed ${num} at position ${pos}: ${show()}`,
          lines: [LN('for (int num = 1'), LN('num % pos != 0'), LN('// choose'), LN('// explore')], views: views(pos, num, 'cur', 'cur', ['num'], num), answer: ans(),
          html: `<p>Arrangement so far: ${sofar}. Position ${pos}: ${skipText}${skipText ? 'Try' : 'try'} <b>${num}</b>.</p><div class="calc">${calc} <span class="eq">→ ${a === 0 ? 'the first' : 'the second'} is 0</span></div>`
            + (firstPlace
              ? `<p><span class="eq">It fits.</span> <code>%</code> gives the remainder of a division, and a remainder of 0 means "divides evenly": ${how}. Put ${num} at position ${pos} and mark it used.</p><p><code>${L(`place(${pos + 1}, n)`, `place(${pos + 1})`)}</code>: the ${L('method', 'function')} calls itself to fill the next position. That is recursion: a ${L('method', 'function')} calling itself, and when the inner call finishes, the code comes back to this exact line and carries on.</p>`
              : `<p><span class="eq">It fits:</span> ${how}. Put ${num} at position ${pos}, mark it used, and ${pos < n ? `go on to position ${pos + 1}` : 'make one more call to confirm that nothing is left to fill'}.</p>`),
        });
        firstPlace = false;
        shownInVisit = false;
        const got = place(pos + 1);
        const full = show();
        used[num] = false; perm[pos - 1] = null;
        const dead = got === 0 && pos < n;
        const newDead = dead && firstDead;
        if (dead) firstDead = false;
        const routineU = rep('undo', 3) && pos > 1 && !newDead;
        const reason = pos === n ? `${full} was counted.`
          : dead ? `<span class="no">Dead end:</span> with ${full}, no unused number fits position ${pos + 1}.`
            : `Every number has been tried at position ${pos + 1} after ${full}.`;
        const nextNum = numbers.find(x => x > num && !used[x]);
        r.step({
          routine: routineU, recap: `took ${num} back out of position ${pos}: ${show()}`,
          lines: [LN('// undo')], views: views(pos, num, 'bad', null, ['num'], ''), answer: ans(),
          html: firstUndo
            ? `<p>${reason} The inner call has returned, and the code is back in the call that is filling position ${pos}.</p><p><b>Undo.</b> <code>used[${num}] = ${L('false', 'False')}</code> takes ${num} back out of position ${pos}, so the arrangement is ${show()} again, exactly as it was before the choice. Without this line, ${num} would stay marked as used and could never be tried anywhere else.</p>`
            : `<p>${reason} <b>Undo</b>: take ${num} out of position ${pos} and mark it unused, back to ${show()}. ${nextNum ? `The loop moves on to ${nextNum}.` : `No number is left to try at position ${pos}, so this call is finished too.`}</p>`
            + (newDead ? `<p>This is the first dead end: the call for position ${pos + 1} could place nothing, so it returned at once and nothing was counted.</p>` : ''),
        });
        firstUndo = false;
      }
      return placed;
    }
    place(1);

    r.step({
      lines: [LN('return count')], views: views(null, null), done: true, answer: { label: 'Beautiful arrangements', text: count },
      html: `<p>The loop for position 1 has finished, so every number has been tried at every position it could reach.</p><p><span class="eq">There ${count === 1 ? 'is 1 beautiful arrangement' : `are ${count} beautiful arrangements`} of 1 to ${n}.</span> The count is right because every ordering is either rejected at the first position where it breaks the rule, or reaches the end and is counted exactly once.</p>`,
    });
    return r.finish();
  }

  const insight = inc => `num fits position pos when
  num % pos == 0  <span class="k">or</span>  pos % num == 0
used[num]         <span class="k">→ each number at most once</span>
pos &gt; n           <span class="k">→ all positions filled: ${inc}</span>
<span class="k">place → recurse → un-place and try the next number</span>`;

  AlgoLab.register({
    id: 'beautiful-arrangement',
    category: 'Backtracking',
    title: 'Beautiful Arrangement',
    subtitle: 'Fill positions one by one, test divisibility as each number is placed',
    goal: 'Count the orderings of 1 to n in which, at every position, the number and the position divide one another.',
    complexity: 'O(k) time, k = valid partial fills (at most n!) · O(n) space',
    idea: 'Count the permutations of 1..n where, at each position i (counted from 1), perm[i] is divisible by i or i is divisible by perm[i]. Checking all n! permutations in full is wasteful. Fill position after position and test each number as it is placed, so a bad choice kills its whole family of orderings at once.',
    insight: both(insight('count++'), insight('count += 1')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n (1 to 5)', type: 'int', lo: 1, hi: 5, value: 4 },
    ],
    presets: [
      { label: 'n = 4', values: { n: 4 } },
      { label: 'n = 5', values: { n: 5 } },
      { label: 'n = 3', values: { n: 3 } },
      { label: 'smallest: n = 1', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number just placed, and its position' },
      { tone: 'match', label: 'accepted: a complete beautiful arrangement' },
      { tone: 'bad', label: 'rejected: a number that does not fit the position, or a position emptied on undo' },
      { tone: 'path', label: 'kept aside: numbers placed earlier, waiting for the calls below them' },
    ],
    answerHint: 'The count grows each time every position is filled',
    openAt: 4,
    build,
  });
})();
