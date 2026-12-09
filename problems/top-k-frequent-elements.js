/* Top K Frequent Elements: count with a hash map, then bucket sort by frequency (index = how many times). */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const MAP = L('map', 'dictionary');
    const n = nums.length;
    const keys = [...new Set(nums)];                 /* distinct numbers in first-seen order: fixed columns */
    if (k < 1 || k > keys.length) throw new Error(`k must be between 1 and the number of different values (${keys.length}).`);

    const r = recorder(['Count each number', 'Drop numbers into buckets', 'Collect from the highest bucket']);
    const count = {};                                /* number -> times seen */
    const bucket = Array.from({ length: n + 1 }, () => []);
    let bucketsMade = false, res = null, filled = 0;
    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const list = a => '[' + a.join(', ') + ']';
    const times = c => (c === 1 ? 'once' : c === 2 ? 'twice' : c + ' times');

    /* o: i (pointer on nums), numMarks, countMarks, bucketMarks, resMarks, vars, hot */
    const views = (o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { x: o.i ?? null } },
      { type: 'grid', label: L('count: hash map from a number to how many times it was seen', 'count: dictionary from a number to how many times it was seen'), rowLabels: ['times seen'],
        colLabels: keys.map(String), cells: [keys.map(x => (count[x] == null ? '–' : count[x]))], marks: o.countMarks || {} },
      { type: 'grid', label: 'bucket: position f holds the numbers that were seen exactly f times', rowLabels: ['numbers'],
        colLabels: Array.from({ length: n + 1 }, (_, f) => 'f=' + f),
        cells: [bucket.map(b => (bucketsMade ? (b.length ? b.join(', ') : '') : '–'))], marks: o.bucketMarks || {} },
      { type: 'array', label: `res: the ${k} most frequent`, items: res ? res.map(v => (v == null ? '' : v)) : [], marks: o.resMarks || {},
        pointers: res ? { filled: filled } : {}, emptyText: '(not created yet)' },
      { type: 'vars', items: { k, x: o.x ?? '–', f: o.f ?? '–', filled: res ? filled : '–' }, hot: o.hot || [] },
    ];
    const doneMarks = upto => Object.fromEntries(Array.from({ length: upto }, (_, j) => [j, 'done']));
    const resMarks = () => Object.fromEntries(Array.from({ length: filled }, (_, j) => [j, 'match']));

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the <b>${k}</b> number${k > 1 ? 's' : ''} that appear${k > 1 ? '' : 's'} most often in ${list(nums)}.</p>`
        + `<p><b>The plan:</b> count how often each number appears. The obvious next move, sorting the numbers by their count, costs extra work (n log n). The trick: a count can never be larger than the length of the list, ${n}, so use the count itself as a position. Drop each number into the bucket (a list) numbered with its count, then read the buckets from the highest number down.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input, and <code>x</code> will mark the number being read. <code>count</code> is a ${L('<b>hash map</b>', '<b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}: a lookup table that finds the value stored for a key in one step; here the key is a number and the value is how many times it was seen. <code>bucket</code> is ${L('an array of lists', 'a list of lists')}: the list at position <code>f</code> will hold every number seen exactly <code>f</code> times (f for frequency, "how often"). <code>res</code> is the answer being filled, and <code>filled</code> counts how many answers are in it.</p>`,
    });

    /* Phase 0: count */
    nums.forEach((x, i) => {
      const col = keys.indexOf(x), old = count[x] || 0, isNew = old === 0;
      count[x] = old + 1;
      const first = i === 0, firstAgain = !isNew && !shown.sawAgain;
      if (!isNew) shown.sawAgain = true;
      r.step({
        phase: 0, lines: [3, 4],
        routine: repeat(isNew ? 'new' : 'again', 2), recap: `count[${x}] went from ${old} to ${old + 1}`,
        views: views({ i, x, numMarks: { ...doneMarks(i), [i]: 'cur' }, countMarks: { ['0,' + col]: 'cur' }, hot: ['x'] }),
        html: (first
          ? `<p><code>${L('for (int x : nums)', 'for x in nums')}</code> means "do this once for every number <code>x</code> in <code>nums</code>, left to right". The first is <b>${x}</b>. The ${MAP} has no entry for ${x} yet, and <code>${L('getOrDefault(x, 0)', 'count.get(x, 0)')}</code> answers "the stored value, or 0 if there is none". So the old count is 0, and one more makes 1.</p>`
          : isNew
            ? `<p>Read <b>${x}</b>. It is not in the ${MAP} yet, so its old count is taken as 0 and it gets its first tick.</p>`
            : `<p>Read <b>${x}</b>. The ${MAP} already says ${x} was seen ${times(old)}, so add one more.</p>`)
          + `<div class="calc">count[${x}] = ${old} + 1 = <b>${old + 1}</b></div>`
          + (firstAgain ? `<p>This is what the ${MAP} is for: finding the old count of ${x} takes one step, no matter how many different numbers it holds.</p>` : ''),
      });
    });

    /* Phase 1: buckets */
    bucketsMade = true;
    r.step({
      phase: 1, lines: [6, 7, 8], views: views({ numMarks: doneMarks(n) }),
      html: `<p>Counting is done: ${keys.map(x => `${x} was seen ${times(count[x])}`).join(', ')}.</p>`
        + `<p>Now make <code>bucket</code>: ${n + 1} empty lists, at positions 0 to ${n}. ${L('<code>List&lt;Integer&gt;[]</code> is an array in which every slot is itself a list of numbers.', '<code>[[] for _ in range(len(nums) + 1)]</code> builds a list in which every slot is its own empty list of numbers.')} Position ${n} is the largest that could ever be needed, because no number can appear more than ${n} times in a list of ${n}.</p>`,
    });
    let saidShare = false;
    keys.forEach((x, col) => {
      const f = count[x];
      bucket[f].push(x);
      const share = bucket[f].length > 1 && !saidShare;
      if (share) saidShare = true;
      r.step({
        phase: 1, lines: [10, 11],
        views: views({ x, f, numMarks: doneMarks(n), countMarks: { ['0,' + col]: 'read' }, bucketMarks: { ['0,' + f]: 'cur' }, hot: ['x', 'f'] }),
        html: `<p>${col === 0 ? L(`<code>count.keySet()</code> is the set of keys of the map: every different number, each one once. Take <b>${x}</b>. `, `<code>for x in count</code> walks over the keys of the dictionary: every different number, each one once. Take <b>${x}</b>. `) : `Take <b>${x}</b>. `}It was seen ${times(f)}, so it goes into the list at position ${f}.</p>`
          + `<div class="calc">bucket[count[${x}]] = bucket[${f}]  ← ${L('add', 'append')} ${x}   now [${bucket[f].join(', ')}]</div>`
          + (share ? `<p>Position ${f} now holds more than one number. That is why each position is a list: several numbers can have the same count.</p>` : ''),
      });
    });

    /* Phase 2: collect */
    res = Array(k).fill(null);
    r.step({
      phase: 2, lines: [13, 14], views: views({ numMarks: doneMarks(n), hot: ['filled'] }),
      html: `<p>Every number now sits at the position equal to its count, so the positions are already in order of "how often" without any sorting. Create <code>res</code> with room for ${k} number${k > 1 ? 's' : ''}${L('', ` (<code>[0] * k</code>: each slot holds 0 until it is filled, and the picture draws those slots empty)`)}, and <code>filled = 0</code> to count how many are in.</p>`
        + `<p>Next: walk <code>f</code> from the highest position, ${n}, down to 1, and take whatever is found, until <code>res</code> is full.</p>`,
    });
    const dimB = {};
    let f = n, emptyRuns = 0;
    while (f >= 1 && filled < k) {
      if (!bucket[f].length) {
        const from = f;
        while (f >= 1 && !bucket[f].length) { dimB['0,' + f] = 'dim'; f--; }
        const range = from === f + 1 ? `Position ${from} is` : `Positions ${from} down to ${f + 1} are`;
        emptyRuns++;
        r.step({
          phase: 2, lines: [15, 16], routine: emptyRuns > 2, recap: `${from === f + 1 ? `bucket ${from} was` : `buckets ${from} down to ${f + 1} were`} empty`,
          views: views({ f: from === f + 1 ? from : `${from}…${f + 1}`, numMarks: doneMarks(n), bucketMarks: { ...dimB }, resMarks: resMarks(), hot: ['f'] }),
          html: `<p>${range} empty: no number was seen that many times. The inner loop has nothing to go through, so <code>f</code> moves down to ${f}.</p>`,
        });
        continue;
      }
      for (let j = 0; j < bucket[f].length && filled < k; j++) {
        const x = bucket[f][j];
        res[filled] = x;
        filled++;
        const full = filled === k;
        r.step({
          phase: 2, lines: [16, 17, 18, 19],
          views: views({ x, f, numMarks: doneMarks(n), bucketMarks: { ...dimB, ['0,' + f]: 'cur' }, resMarks: resMarks(), hot: ['x', 'filled'] }),
          html: `<p>Position ${f} holds [${bucket[f].join(', ')}]. Take <b>${x}</b>: it was seen ${times(f)}, and every number seen more often than that has already been taken.</p>`
            + `<div class="calc">res[${filled - 1}] = <b>${x}</b>, filled = ${filled - 1} + 1 = <b>${filled}</b></div>`
            + (full ? `<p><code>filled</code> has reached k = ${k}, so <code>res</code> is full and both loops stop${j < bucket[f].length - 1 ? `. ${bucket[f].slice(j + 1).join(', ')} in the same list ${bucket[f].length - j - 1 > 1 ? 'were' : 'was'} seen equally often; the problem promises the answer is unique, and with a tie like this any of them would be a correct pick` : ''}.</p>` : ''),
        });
      }
      dimB['0,' + f] = 'done';
      f--;
    }

    const bm = {};
    res.forEach(x => { bm['0,' + count[x]] = 'match'; });
    r.step({
      phase: 2, lines: [22], done: true, answer: { label: `Top ${k} frequent`, text: list(res) },
      views: views({ numMarks: Object.fromEntries(nums.map((x, i) => [i, res.includes(x) ? 'match' : 'dim'])), bucketMarks: bm, resMarks: resMarks(),
        countMarks: Object.fromEntries(keys.map((x, c) => ['0,' + c, res.includes(x) ? 'match' : 'dim'])) }),
      html: `<p><span class="eq">The ${k} most frequent number${k > 1 ? 's are' : ' is'} ${list(res)}.</span> ${res.map(x => `${x} appears ${times(count[x])}`).join(', ')}.</p>`
        + `<p>This is correct because the positions were read from the highest count downwards, so no number left behind was seen more often than one that was taken. Each number was touched a fixed number of times, so the work grows in step with the length of the list.</p>`,
    });
    return r.finish();
  }

  const idea = map => `Find the k numbers that appear most often. Counting is easy with ${map}, but then sorting the numbers by count costs n log n. A count can never exceed the length of the list, so make one bucket per possible count, drop every number into the bucket of its count, and read the buckets from the highest down until k numbers are collected.`;
  const insight = len => `count[x]  = how many times x appears
bucket[f] = every x with count[x] == f      <span class="k">f is at most ${len}</span>
<span class="k">read f = n, n-1, ... 1 and stop after k numbers: no sorting needed</span>`;

  AlgoLab.register({
    id: 'top-k-frequent-elements',
    category: 'Arrays & Hashing',
    title: 'Top K Frequent Elements',
    subtitle: 'Count, then use each count as a position (bucket sort)',
    goal: 'Find the k numbers that appear most often in a list.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('a hash map'), idea('a dictionary')),
    insight: both(insight('nums.length'), insight('len(nums)')),
    code: {
      lang: 'Java',
      lines: [
        'static int[] topKFrequent(int[] nums, int k) {',
        '    Map<Integer, Integer> count = new HashMap<>();',
        '    for (int x : nums) {',
        '        count.put(x, count.getOrDefault(x, 0) + 1);',
        '    }',
        '    List<Integer>[] bucket = new List[nums.length + 1];',
        '    for (int f = 0; f <= nums.length; f++) {',
        '        bucket[f] = new ArrayList<>();',
        '    }',
        '    for (int x : count.keySet()) {',
        '        bucket[count.get(x)].add(x);',
        '    }',
        '    int[] res = new int[k];',
        '    int filled = 0;',
        '    for (int f = nums.length; f >= 1 && filled < k; f--) {',
        '        for (int x : bucket[f]) {',
        '            if (filled == k) break;',
        '            res[filled] = x;',
        '            filled++;',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 1, 1, 2, 2, 3] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 10, value: 2 },
    ],
    presets: [
      { label: 'classic, k = 2', values: { nums: [1, 1, 1, 2, 2, 3], k: 2 } },
      { label: 'mixed order, k = 3', values: { nums: [4, 7, 4, 9, 7, 4, 5, 7, 4, 9], k: 3 } },
      { label: 'single number', values: { nums: [5], k: 1 } },
      { label: 'two numbers share a bucket', values: { nums: [3, 8, 3, 8, 6, 6, 6, 2], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read, and the cell being written or emptied' },
      { tone: 'read', label: 'looked at to decide: the count that picks the bucket' },
      { tone: 'match', label: 'accepted: part of the answer' },
      { tone: 'done', label: 'finished: already counted, or a bucket already collected' },
      { tone: 'dim', label: 'ruled out: an empty bucket, or a number that did not make the top k' },
    ],
    answerHint: 'Filled once the buckets are read from the top',
    openAt: 10,
    build,
  });
})();
