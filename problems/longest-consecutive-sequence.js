/* Longest Consecutive Sequence: put everything in a hash set, count a run only from its smallest number. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const LEN = L('len', 'length'), SET = L('set', 'num_set');
    const r = recorder(['Fill the set', 'Count each run from its start']);
    const set = [];                                  /* distinct values, in the order first seen */
    let best = 0, bestStart = null;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const has = v => set.includes(v);
    const run = (s, len) => Array.from({ length: len }, (_, k) => s + k);
    const list = (s, len) => run(s, len).join(', ');

    /* o.cur / o.read / o.match / o.done: lists of VALUES to colour, the same way in both rows */
    const views = (o = {}) => {
      const tone = v => (o.match && o.match.includes(v) ? 'match' : o.cur && o.cur.includes(v) ? 'cur'
        : o.read && o.read.includes(v) ? 'read' : o.dim && o.dim.includes(v) ? 'dim' : null);
      const mk = arr => { const m = {}; arr.forEach((v, i) => { const t = tone(v); if (t) m[i] = t; }); return m; };
      return [
        { type: 'array', label: 'nums (the input, in the order given)', items: nums, marks: mk(nums) },
        { type: 'array', label: `${SET} (each different number once)`, items: set, marks: mk(set), showIndex: false,
          pointers: { n: o.n == null ? null : set.indexOf(o.n) }, emptyText: '(empty)' },
        { type: 'vars', items: { n: o.n ?? '–', [LEN]: o.len ?? '–', best }, hot: o.hot || [] },
      ];
    };
    const soFar = () => (best ? { label: 'Longest run so far', text: `${best} (${list(bestStart, best)})` } : undefined);

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> find the longest run of consecutive numbers (numbers that go up by exactly 1, like 4, 5, 6) hidden in this list of ${nums.length}. The numbers may sit anywhere in the list.</p>`
        + `<p><b>The plan:</b> sorting would work but is slower than needed. Instead, put every number in a hash set, then count a run only when standing on its smallest number.</p>`,
    });
    r.step({
      lines: [2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input. The row <code>${SET}</code> is ${L('a hash set', 'a <code>set</code> (Python\'s hash set)')}: a bag that holds each different number once and can answer "is this number in here?" in one quick look, however big it is. The chips show <code>n</code>, the number the loop is standing on, <code>${LEN}</code>, the length of the run being counted, and <code>best</code>, the longest run found so far.</p>`,
    });

    nums.forEach(v => { if (!has(v)) set.push(v); });
    const dups = nums.length - set.length;
    r.step({
      lines: [2, 3], views: views(),
      html: `<p>Copy every number into the set. The set now holds <b>${set.length}</b> different number${set.length === 1 ? '' : 's'}.</p>`
        + (dups ? `<p>${dups} repeated cop${dups === 1 ? 'y was' : 'ies were'} dropped: a set never keeps the same number twice, and a repeat cannot make a run longer.</p>` : '')
        + `<p>A hash set gives its numbers back in no particular order. Here they are drawn in the order they first appeared.</p>`,
    });

    let firstStart = true, firstSkip = true;
    set.forEach(n => {
      if (has(n - 1)) {
        const routine = repeat('skip');
        r.step({
          phase: 1, routine, recap: `${n} is not a start (${n - 1} is in the set), skipped`, answer: soFar(),
          lines: [5, 6], views: views({ n, cur: [n], read: [n - 1], hot: ['n'] }),
          html: `<p>Stand on <code>n = ${n}</code> and ask the set: is ${n} - 1 = <b>${n - 1}</b> in there? <span class="rd">Yes.</span> So ${n} is in the middle of a run, not at its start. Skip it.</p>`
            + (firstSkip ? `<p>This is the trick. The run that contains ${n} gets counted once, from its smallest number. Counting it again from ${n} would only repeat work and give a shorter length.</p>` : ''),
        });
        firstSkip = false;
        return;
      }
      let len = 1;
      r.step({
        phase: 1, answer: soFar(), lines: [5, 6, 7], views: views({ n, len, cur: [n], hot: ['n', LEN] }),
        html: `<p>Stand on <code>n = ${n}</code> and ask the set: is ${n} - 1 = <b>${n - 1}</b> in there? No. Nothing sits just below ${n}, so ${n} is the <b>start</b> of a run. Begin counting: <code>${LEN} = 1</code>.</p>`
          + (firstStart ? `<p>Next the code keeps asking for the number one higher: ${n + 1}, then ${n + 2}, and so on, until one is missing.</p>` : ''),
      });
      firstStart = false;
      while (has(n + len)) {
        const next = n + len;
        len++;
        const routine = repeat('grow');
        r.step({
          routine, recap: `${next} is in the set, the run from ${n} grew to length ${len}`, answer: soFar(),
          lines: [8], views: views({ n, len, cur: run(n, len - 1), read: [next], hot: [LEN] }),
          html: `<p>Is ${n} + ${len - 1} = <b>${next}</b> in the set? <span class="eq">Yes.</span> The run grows: ${list(n, len)}.</p><div class="calc">${LEN} = ${len - 1} + 1 = <b>${len}</b></div>`,
        });
      }
      const better = len > best, old = best;
      if (better) { best = len; bestStart = n; }
      const routine = !better && repeat('end');
      r.step({
        routine, recap: `the run from ${n} ended at length ${len}, best stayed ${best}`, answer: soFar(),
        lines: [8, 9], views: views({ n, len, cur: run(n, len), hot: better ? ['best'] : [] }),
        html: `<p>Is ${n} + ${len} = <b>${n + len}</b> in the set? <span class="no">No.</span> The run stops: ${list(n, len)}, length ${len}.</p>`
          + `<div class="calc">best = max(${old}, ${len}) = <b>${best}</b></div>`
          + (better ? '' : `<p>${len} does not beat ${old}, so <code>best</code> stays.</p>`),
      });
    });

    r.step({
      lines: [11], views: views({ match: run(bestStart, best) }), done: true,
      answer: { label: 'Longest run', text: `${best} (${list(bestStart, best)})` },
      html: `<p><span class="eq">The longest run of consecutive numbers has length ${best}: ${list(bestStart, best)}.</span></p>`
        + `<p>This is correct because every run has exactly one smallest number, so every run was counted once and in full, and <code>best</code> kept the largest count.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-consecutive-sequence',
    category: 'Arrays & Hashing',
    title: 'Longest Consecutive Sequence',
    subtitle: 'Hash set: count a run only from its smallest number',
    goal: 'Find the length of the longest run of numbers that go up by exactly 1, when the numbers are given in any order.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Find the longest run of consecutive numbers (like 1, 2, 3, 4) in an unsorted list. Sorting first costs n log n. Trying to grow a run from every number repeats the same counting again and again. A hash set answers "is x here?" instantly, so a run can be counted by asking for the next number, and only numbers with nothing just below them start a count.',
    insight: `n - 1 in the set   <span class="k">→ n is inside a run: skip it</span>
n - 1 missing      <span class="k">→ n starts a run: count n+1, n+2, ... while they exist</span>
<span class="k">each number is counted in one run only, so the total work is about n</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int longestConsecutive(int[] nums) {',
        '    Set<Integer> set = new HashSet<>();',
        '    for (int n : nums) set.add(n);',
        '    int best = 0;',
        '    for (int n : set) {',
        '        if (set.contains(n - 1)) continue;   // not a start',
        '        int len = 1;',
        '        while (set.contains(n + len)) len++;',
        '        best = Math.max(best, len);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 11)', type: 'ints', max: 11, min: 1, lo: -999, hi: 999, value: [100, 4, 200, 1, 3, 2] },
    ],
    presets: [
      { label: 'classic', values: { nums: [100, 4, 200, 1, 3, 2] } },
      { label: 'two runs, with a repeat', values: { nums: [9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6] } },
      { label: 'one long run', values: { nums: [0, 3, 7, 2, 5, 8, 4, 6, 0, 1] } },
      { label: 'all the same', values: { nums: [7, 7, 7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: n and the run counted from it so far' },
      { tone: 'read', label: 'looked up: the number the set was just asked about, when it is there' },
      { tone: 'match', label: 'accepted: the longest run' },
      { label: 'a number the set does not hold has no cell to colour: the text says it is missing' },
    ],
    answerHint: 'No run counted yet',
    openAt: 5,
    build,
  });
})();
