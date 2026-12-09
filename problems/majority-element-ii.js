/* Majority Element II: Boyer-Moore voting with two candidates, then a recount to verify. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const CA = L('countA', 'count_a'), CB = L('countB', 'count_b'), DIV = L('/', '//');
    const n = nums.length, need = Math.floor(n / 3);
    const r = recorder(['Vote: keep two candidates', 'Verify: recount both']);
    let a = 0, b = 0, countA = 0, countB = 0;
    let setA = false, setB = false;                 /* has the slot ever been filled? (Java starts both at 0) */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const verdict = {};                             /* 'a' / 'b' -> 'match' | 'bad' in the verify phase */

    /* o.i: index being read; o.slot: 'a'|'b'|'both' changed this step; o.numMarks: extra marks on nums */
    const views = (o = {}) => {
      const nm = {};
      if (o.i != null) { for (let k = 0; k < o.i; k++) nm[k] = 'done'; nm[o.i] = 'cur'; }
      if (o.allDone) for (let k = 0; k < n; k++) nm[k] = 'done';
      Object.assign(nm, o.numMarks);
      const slotTone = (name, count, everSet) => verdict[name]
        || (o.slot === name || o.slot === 'both' ? 'cur' : o.verify ? null : !everSet ? null : count > 0 ? 'path' : 'dim');
      const cm = {}, ta = slotTone('a', countA, setA), tb = slotTone('b', countB, setB);
      if (ta) { cm['0,0'] = ta; cm['1,0'] = ta; }
      if (tb) { cm['0,1'] = tb; cm['1,1'] = tb; }
      return [
        { type: 'array', label: 'nums', items: nums, marks: nm, pointers: { i: o.i ?? null } },
        { type: 'grid', label: o.verify ? 'candidates (count = real number of copies in nums)' : 'candidates (count = votes left, not the real number of copies)',
          colLabels: ['a', 'b'], rowLabels: ['value', 'count'],
          cells: [[setA ? a : '–', setB ? b : '–'], [countA, countB]], marks: cm },
        { type: 'vars', items: { [L('n (list length)', 'len(nums)')]: n, [L('needs more than n / 3', 'needs more than len(nums) // 3')]: need }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find every value that fills more than a third of this list of ${n}, which means it appears more than ${n} ${DIV} 3 = ${need} time${need === 1 ? '' : 's'}${L('', ' (<code>//</code> divides and drops the fraction)')}. At most two values can do that, because three values each taking more than a third would not fit.</p>`
        + `<p><b>The plan:</b> counting every value in a hash map works but needs extra memory. The trick uses only two slots: keep two candidates with a vote count each, let different values cancel each other out, then recount the two survivors to check them.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, and the pointer <code>i</code> will mark the number being read. The table <code>candidates</code> has two slots, <code>a</code> and <code>b</code>: each holds a value and a count of votes. A count of 0 means the slot is free. The chips show the list length and the number of copies a value must beat.</p>`,
    });

    let firstCancel = true, firstTake = true, firstVote = true;
    nums.forEach((x, i) => {
      if (countA > 0 && x === a) {
        countA++;
        r.step({
          routine: repeat('voteA'), recap: `${x} matched candidate a, its count rose to ${countA}`,
          lines: [3, 4], views: views({ i, slot: 'a' }),
          html: `<p>Read <code>nums[${i}] = ${x}</code>. It is the value in slot <code>a</code>, so it votes for it.</p><div class="calc">${CA} = ${countA - 1} + 1 = <b>${countA}</b></div>`
            + (firstVote ? `<p>A vote count says how many copies of the candidate have not been cancelled yet.</p>` : ''),
        });
        firstVote = false;
      } else if (countB > 0 && x === b) {
        countB++;
        r.step({
          routine: repeat('voteB'), recap: `${x} matched candidate b, its count rose to ${countB}`,
          lines: [3, 5], views: views({ i, slot: 'b' }),
          html: `<p>Read <code>nums[${i}] = ${x}</code>. It is the value in slot <code>b</code>, so it votes for it.</p><div class="calc">${CB} = ${countB - 1} + 1 = <b>${countB}</b></div>`
            + (firstVote ? `<p>A vote count says how many copies of the candidate have not been cancelled yet.</p>` : ''),
        });
        firstVote = false;
      } else if (countA === 0) {
        const old = setA ? a : null;
        a = x; countA = 1; setA = true;
        r.step({
          routine: repeat('takeA'), recap: `${x} took the free slot a with 1 vote`,
          lines: [3, 6], views: views({ i, slot: 'a' }),
          html: `<p>Read <code>nums[${i}] = ${x}</code>. It matches no candidate that still has votes, and slot <code>a</code> is free${old != null ? ` (its old value ${old} ran out of votes)` : ''}. So ${x} becomes candidate <code>a</code> with 1 vote.</p>`
            + (firstTake ? `<p>A candidate is only a guess: "this value might fill more than a third". The recount at the end decides.</p>` : ''),
        });
        firstTake = false;
      } else if (countB === 0) {
        const old = setB ? b : null;
        b = x; countB = 1; setB = true;
        r.step({
          routine: repeat('takeB'), recap: `${x} took the free slot b with 1 vote`,
          lines: [3, 7], views: views({ i, slot: 'b' }),
          html: `<p>Read <code>nums[${i}] = ${x}</code>. It is not ${a}, the value in slot <code>a</code>, and slot <code>b</code> is free${old != null ? ` (its old value ${old} ran out of votes)` : ''}. So ${x} becomes candidate <code>b</code> with 1 vote.</p>`
            + (firstTake ? `<p>A candidate is only a guess: "this value might fill more than a third". The recount at the end decides.</p>` : ''),
        });
        firstTake = false;
      } else {
        countA--; countB--;
        r.step({
          routine: repeat('cancel'), recap: `${x} matched neither candidate: one vote taken from ${a} and from ${b}`,
          lines: [3, 8], views: views({ i, slot: 'both' }),
          html: `<p>Read <code>nums[${i}] = ${x}</code>. It is neither ${a} nor ${b}, and both slots are taken. So ${x} is thrown away together with one vote of each candidate.</p><div class="calc">${CA} = ${countA + 1} - 1 = <b>${countA}</b>,  ${CB} = ${countB + 1} - 1 = <b>${countB}</b></div>`
            + (firstCancel ? `<p>Why this is safe: one cancel removes <b>three different values</b> at once (${x}, one ${a}, one ${b}). A list of ${n} has room for at most ${n} ${DIV} 3 = ${need} such cancel${need === 1 ? '' : 's'}, and a value with more than ${need} copies loses at most one copy per cancel. So it cannot be wiped out completely.</p>` : '')
            + (countA === 0 || countB === 0 ? `<p>${countA === 0 && countB === 0 ? 'Both slots are' : `Slot <code>${countA === 0 ? 'a' : 'b'}</code> is`} down to 0 votes, so ${countA === 0 && countB === 0 ? 'they are' : 'it is'} free for a new value.</p>` : ''),
        });
        firstCancel = false;
      }
    });

    /* Verify: the Java loop counts both in one pass; the picture takes one candidate at a time. */
    const realA = nums.filter(x => x === a).length;
    const realB = b === a ? 0 : nums.filter(x => x === b).length;   /* else-if: a value equal to a is counted for a only */
    const res = [];
    const voteA = countA, voteB = countB;
    countA = realA; countB = 0;
    const idxOf = v => { const m = {}; nums.forEach((x, k) => { if (x === v) m[k] = 'read'; }); return m; };
    const okA = realA > need;
    r.step({
      phase: 1, lines: [10, 11, 12, 13], views: views({ allDone: true, verify: true, slot: 'a', numMarks: idxOf(a) }),
      html: `<p>The voting is over. Slot <code>a</code> ended with ${a} (${voteA} vote${voteA === 1 ? '' : 's'} left)${setB ? ` and slot <code>b</code> with ${b} (${voteB} left)` : ', and slot <code>b</code> was never filled'}. Votes left are not real counts, and a survivor is not always a winner, so count again from scratch.</p>`
        + `<p>Set both counts to 0 and walk the list once more. Copies of <b>${a}</b>:</p><div class="calc">${CA} = <b>${realA}</b></div>`,
    });
    verdict.a = okA ? 'match' : 'bad';
    if (okA) res.push(a);
    r.step({
      lines: [16], views: views({ allDone: true, verify: true, numMarks: okA ? Object.fromEntries(Object.keys(idxOf(a)).map(k => [k, 'match'])) : {} }),
      answer: { label: 'Accepted so far', text: `[${res.join(', ')}]` },
      html: `<p>Does ${a} fill more than a third?</p><div class="calc">${realA} &gt; ${n} ${DIV} 3 = ${need} ?  ${okA ? '<b>yes</b>' : '<b>no</b>'}</div>`
        + (okA ? `<p><span class="eq">${a} is accepted</span> and joins the result.</p>` : `<p><span class="no">${a} is rejected.</span> It was still in a slot when the voting ended, but it does not have enough copies.</p>`)
        + (n % 3 ? `<p>${n} / 3 is ${(n / 3).toFixed(2)}, but ${L('dividing two <code>int</code> values in Java drops the fraction', '<code>//</code> is Python\'s whole-number division: it drops the fraction')}, giving ${need}. "More than ${need}" is still the right test for whole-number counts.</p>` : ''),
    });
    countB = realB;
    const okB = realB > need;
    const bNote = !setB ? `Slot <code>b</code> was never filled. In the code <code>b</code> still holds its starting value 0, so the recount looks for 0${a === 0 ? ', and every 0 was already counted for <code>a</code>' : ''}.`
      : b === a ? `Slot <code>b</code> holds ${b}, the same value as slot <code>a</code>. ${L('The <code>else if</code> on line 14', 'The <code>elif n == b</code> branch')} only runs for numbers that are not <code>a</code>, so nothing is counted twice.`
      : `Now the copies of <b>${b}</b>, the value in slot <code>b</code>.`;
    const bMarks = b === a ? {} : idxOf(b);
    if (okB) verdict.b = 'match'; else if (setB && b !== a) verdict.b = 'bad';   /* an empty or duplicate slot is not a rejected candidate */
    if (okB) res.push(b);
    const keepA = okA ? Object.fromEntries(Object.keys(idxOf(a)).map(k => [k, 'match'])) : {};
    r.step({
      lines: [14, 17], views: views({ allDone: true, verify: true, numMarks: { ...keepA, ...(okB ? Object.fromEntries(Object.keys(bMarks).map(k => [k, 'match'])) : bMarks) } }),
      answer: { label: 'Accepted so far', text: `[${res.join(', ')}]` },
      html: `<p>${bNote}</p><div class="calc">${CB} = <b>${realB}</b>.  ${realB} &gt; ${need} ?  ${okB ? '<b>yes</b>' : '<b>no</b>'}</div>`
        + (okB ? `<p><span class="eq">${b} is accepted</span> and joins the result.</p>` : `<p><span class="no">${setB && b !== a ? `${b} is rejected.` : 'Nothing is added.'}</span></p>`),
    });
    const finalMarks = { ...keepA, ...(okB ? Object.fromEntries(Object.keys(bMarks).map(k => [k, 'match'])) : {}) };
    r.step({
      lines: [18], views: views({ allDone: true, verify: true, numMarks: finalMarks }), done: true,
      answer: { label: 'Values in more than a third', text: `[${res.join(', ')}]` },
      html: `<p>${res.length ? `<span class="eq">Result: [${res.join(', ')}].</span> ${res.length === 2 ? 'Both values appear' : 'This value appears'} more than ${need} time${need === 1 ? '' : 's'} in the list of ${n}.` : `<span class="no">Result: [] (empty).</span> No value appears more than ${need} time${need === 1 ? '' : 's'} in the list of ${n}.`}</p>`
        + `<p>This is correct because the voting can never wipe out a value that fills more than a third, so any such value must be one of the two survivors, and the recount removes survivors that only looked promising.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'majority-element-ii',
    category: 'Arrays & Hashing',
    title: 'Majority Element II',
    subtitle: 'Two candidates vote, then a recount verifies',
    goal: 'Find every value that appears in more than a third of the list.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Find all values that appear more than n / 3 times. Counting every value in a hash map is easy but uses extra memory. At most two values can pass the bar, so two candidate slots are enough: a number votes for its own candidate, and a number matching neither cancels one vote from both. A second pass recounts the two survivors.',
    insight: `<span class="k">at most 2 values can each fill more than a third of the list</span>
matches a or b      <span class="k">→ that count + 1</span>
a free slot         <span class="k">→ becomes that candidate, count 1</span>
matches neither     <span class="k">→ both counts - 1 (three different values cancel)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> majorityElement(int[] nums) {',
        '    int a = 0, b = 0, countA = 0, countB = 0;',
        '    for (int n : nums) {',
        '        if (countA > 0 && n == a) countA++;',
        '        else if (countB > 0 && n == b) countB++;',
        '        else if (countA == 0) { a = n; countA = 1; }',
        '        else if (countB == 0) { b = n; countB = 1; }',
        '        else { countA--; countB--; }',
        '    }',
        '    List<Integer> res = new ArrayList<>();',
        '    countA = 0; countB = 0;',
        '    for (int n : nums) {',
        '        if (n == a) countA++;',
        '        else if (n == b) countB++;',
        '    }',
        '    if (countA > nums.length / 3) res.add(a);',
        '    if (countB > nums.length / 3) res.add(b);',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 12)', type: 'ints', max: 12, min: 1, lo: -99, hi: 99, value: [2, 5, 2, 7, 5, 2, 5, 9, 2, 5] },
    ],
    presets: [
      { label: 'two winners', values: { nums: [2, 5, 2, 7, 5, 2, 5, 9, 2, 5] } },
      { label: 'one winner, one false survivor', values: { nums: [3, 1, 3, 4, 3, 2, 3] } },
      { label: 'no winner', values: { nums: [1, 2, 3, 4, 5, 6] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read, and the slot it changes' },
      { tone: 'read', label: 'being counted: copies of a candidate during the recount' },
      { tone: 'match', label: 'accepted: appears in more than a third' },
      { tone: 'bad', label: 'rejected: a survivor without enough copies' },
      { tone: 'path', label: 'remembered: a candidate that still has votes' },
      { tone: 'done', label: 'finished: numbers already read' },
      { tone: 'dim', label: 'ruled out: a slot whose votes ran out, free to be taken' },
    ],
    answerHint: 'Nothing verified yet',
    openAt: 5,
    build,
  });
})();
