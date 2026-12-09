/* Count of Smaller Numbers After Self: merge sort over indices. While merging, each left-half value learns how many right-half values were taken before it. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const n = nums.length;
    const order = nums.map((_, i) => i);         /* the Java idx array: indices of nums, being sorted by value */
    const count = nums.map(() => 0);
    let started = false;
    const r = recorder(['Set up', 'Merge sort', 'Read off the counts']);
    const cell = i => `[${i}] ${nums[i]}`;
    const list = ix => `[${ix.map(i => nums[i]).join(', ')}]`;
    const pos = (a, b) => (a === b ? `position ${a}` : `positions ${a} to ${b}`);

    const views = (o = {}) => [
      { type: 'array', label: 'nums (never changes)', items: nums, marks: o.nm || {} },
      { type: 'array', label: 'count: smaller numbers to the right, lined up with nums', items: started ? count : nums.map(() => ''), marks: o.cm || {} },
      { type: 'array', label: 'idx: the indices of nums, being sorted by value. Each cell is [index] value', items: started ? order.map(cell) : nums.map(() => ''),
        marks: o.om || {}, pointers: { i: o.i ?? null, j: o.j ?? null }, window: o.win },
      { type: 'array', label: 'tmp: the merged run being built', items: o.tmp || [], marks: o.tm || {}, showIndex: false, emptyText: '(not merging right now)' },
      { type: 'vars', items: { lo: o.lo ?? '–', mid: o.mid ?? '–', hi: o.hi ?? '–', 'j - (mid + 1)': o.passed ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> for every number in <code>nums</code> = [${nums.join(', ')}], count how many numbers <b>to its right</b> are <b>smaller</b> than it.</p>`
        + `<p><b>The plan:</b> checking every number against everything to its right is about n² comparisons. The trick is <b>merge sort</b>: sort the list by splitting it in half, sorting each half, and merging the two sorted halves. During a merge, every number of the right half that gets taken <b>before</b> a number of the left half is smaller than it, and it started out to its right. So the merge can count those pairs in bulk while it sorts.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the input and stays as it is. <code>count</code> has one cell per number of <code>nums</code> and is the answer being built. <code>idx</code> is the row that gets sorted: it holds positions of <code>nums</code>, drawn as <code>[index] value</code>; the shaded band is the stretch being worked on, and <code>i</code> and <code>j</code> are pointers (markers) into its left and right half. <code>tmp</code> is a scratch row for the merged result. The chips show the stretch <code>lo..hi</code>, its middle <code>mid</code>, and <code>j - (mid + 1)</code>: how many right-half values have been taken so far.</p>`,
    });
    started = true;
    r.step({
      phase: 0, lines: [2, 3, 4, 5, 6], views: views(),
      html: `<p>Every count starts at 0. <code>idx</code> starts as 0, 1, …, ${n - 1}: each number's own position.</p>`
        + `<p>Why sort positions and not the numbers themselves? Sorting moves things around, and a count belongs to a number's <b>original</b> place. A cell <code>[${n - 1}] ${nums[n - 1]}</code> can travel anywhere in <code>idx</code> and still says "I am the ${nums[n - 1]} from index ${n - 1}", so its count can always be written into <code>count[${n - 1}]</code>.</p>`
        + (n > 1 ? `<p>Now sort the whole row: <code>sort(…, 0, ${n - 1})</code>.</p>` : `<p><code>sort(…, 0, 0)</code> is asked to sort a single number. There is nothing to do.</p>`),
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidRec = false, saidTakeR = false, saidCount = false, saidTie = false, saidCopy = false, saidOut = false;

    const sort = (lo, hi) => {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      const base = { lo, mid, hi, win: [lo, hi] };
      const one = (a, b) => (a === b ? `the single value ${nums[order[a]]}` : `${pos(a, b)}`);
      const firstRec = !saidRec;
      saidRec = true;
      r.step({
        phase: 1, lines: [11, 13, 14, 15, 16], views: views({ ...base, hot: ['lo', 'mid', 'hi'] }),
        html: `<p>Sort ${pos(lo, hi)} of <code>idx</code>, the values ${list(order.slice(lo, hi + 1))}. Split in the middle:</p><div class="calc">mid = (${lo} + ${hi}) ${L('/', '//')} 2 = <b>${mid}</b>${(lo + hi) % 2 ? L(' (integer division rounds down)', ' (// divides and rounds down)') : ''}</div>`
          + `<p>Left half: ${one(lo, mid)}. Right half: ${one(mid + 1, hi)}. Each half is sorted first${lo === mid && mid + 1 === hi ? ', and a single value is already sorted' : ''}; then the two are merged.</p>`
          + (firstRec ? `<p><code>sort</code> sorts a half by calling <code>sort</code> again on that smaller stretch. A ${L('method', 'function')} that calls itself is called <b>recursion</b>: the inner call runs to its end and then the code comes back here and carries on. A stretch with one value has nothing to sort, so ${L('line 13 returns', 'the check <code>if lo &gt;= hi</code> returns')} at once. That is the <b>base case</b>, the place where the calls stop getting deeper.</p>` : ''),
      });
      sort(lo, mid);
      sort(mid + 1, hi);

      const tmp = [];
      const tmpItems = () => Array.from({ length: hi - lo + 1 }, (_, t) => (t < tmp.length ? cell(tmp[t]) : ''));
      let i = lo, j = mid + 1;
      const om = extra => {
        const m = {};
        for (let p = lo; p < i; p++) m[p] = 'done';
        for (let p = mid + 1; p < j; p++) m[p] = 'done';
        return { ...m, ...extra };
      };
      r.step({
        phase: 1, lines: [17, 18], views: views({ ...base, i, j, passed: 0, tmp: tmpItems(), om: { [i]: 'cur', [j]: 'read' }, nm: { [order[i]]: 'cur', [order[j]]: 'read' } }),
        html: `<p>Merge ${pos(lo, hi)}. Both halves are sorted by value: left ${list(order.slice(lo, mid + 1))}, right ${list(order.slice(mid + 1, hi + 1))}. Every right-half value sits to the right of every left-half value in <code>nums</code>.</p>`
          + `<p><code>i</code> points at the smallest unused left value, <code>j</code> at the smallest unused right value. Each round the smaller of the two goes into <code>tmp</code>.</p>`,
      });

      while (i <= mid) {
        const a = order[i], u = nums[a];
        while (j <= hi && nums[order[j]] < u) {
          const b = order[j], v = nums[b];
          tmp.push(b);
          const first = !saidTakeR;
          saidTakeR = true;
          const marks = om({ [i]: 'cur', [j]: 'read' });
          j++;
          r.step({
            routine: repeat('takeR'), recap: `${v} (right) < ${u} (left): ${v} went into tmp`,
            phase: 1, lines: [20, 21], views: views({ ...base, i, j, passed: j - (mid + 1), tmp: tmpItems(), om: marks, tm: { [tmp.length - 1]: 'read' }, nm: { [a]: 'cur', [b]: 'read' }, hot: ['j - (mid + 1)'] }),
            html: `<p>Left value <b>${u}</b> (index ${a}) against right value <b>${v}</b> (index ${b}).</p><div class="calc">nums[${b}] = ${v} &lt; ${u} = nums[${a}]</div><p>The right value is smaller, so it goes into <code>tmp</code> next and <code>j</code> moves on.</p>`
              + (first ? `<p>Look at what was just found: ${v} is smaller than ${u} <b>and</b> lies to its right in <code>nums</code>. That is exactly the kind of pair we are counting. Nothing is written down yet; how far <code>j</code> has moved remembers it.</p>` : ''),
          });
        }
        const passed = j - (mid + 1), before = count[a];
        const passedVals = order.slice(mid + 1, j).map(x => nums[x]);
        const tie = j <= hi && nums[order[j]] === u;
        const why = j > hi
          ? `The right half is used up, so left value <b>${u}</b> (index ${a}) is taken.`
          : `Left value <b>${u}</b> (index ${a}) against right value <b>${nums[order[j]]}</b> (index ${order[j]}): ${tie ? `they are equal, and equal is not smaller` : `${nums[order[j]]} is not smaller than ${u}`}, so the left value is taken.`;
        count[a] += passed;
        tmp.push(a);
        const firstCount = !saidCount && passed > 0;
        if (firstCount) saidCount = true;
        const firstTie = tie && !saidTie;
        if (firstTie) saidTie = true;
        const firstOut = j > hi && !saidOut;
        if (firstOut) saidOut = true;
        const marks = om({ [i]: 'cur', ...(j <= hi ? { [j]: 'read' } : {}) });
        const nm = { [a]: 'cur', ...(j <= hi ? { [order[j]]: 'read' } : {}) };
        i++;
        r.step({
          routine: passed === 0 && !firstTie && !firstOut && repeat('takeL0'), recap: `${u} (left) taken with no right value before it: count[${a}] stays ${count[a]}`,
          phase: 1, lines: [23, 24], views: views({ ...base, i: i - 1, j, passed, tmp: tmpItems(), om: marks, tm: { [tmp.length - 1]: 'cur' }, nm, cm: { [a]: 'cur' }, hot: ['j - (mid + 1)'] }),
          html: `<p>${why}</p>`
            + (passed
              ? `<p>Before it goes, count: <code>j</code> has moved past <b>${passed}</b> right-half value${passed > 1 ? 's' : ''}, ${passedVals.join(', ')}. ${passed > 1 ? 'Each one is' : 'It is'} smaller than ${u} and to its right in <code>nums</code>.</p>`
              : `<p><code>j</code> has not moved past any right-half value, so this merge found nothing smaller than ${u} to its right.</p>`)
            + `<div class="calc">count[${a}] = ${before} + (${j} - (${mid} + 1)) = ${before} + ${passed} = <b>${count[a]}</b></div>`
            + (firstCount ? `<p>Why is <code>j - (mid + 1)</code> the right amount? The right half starts at position ${mid + 1}, so that is how many of its values are already in <code>tmp</code>. They were all taken before ${u}, so they are smaller; the ones <code>j</code> has not reached are not smaller. Numbers from ${u}'s own half were handled by earlier, smaller merges, and numbers further right will be handled by later, bigger ones, which is why the code uses <code>+=</code>.</p>` : '')
            + (firstTie ? `<p>The test ${L('on line 20', 'of the inner <code>while</code>')} uses <code>&lt;</code>, not <code>&lt;=</code>, so an equal value on the right is never counted as smaller.</p>` : ''),
        });
      }

      const rest = order.slice(j, hi + 1);
      rest.forEach(x => tmp.push(x));
      for (let t = 0; t < tmp.length; t++) order[lo + t] = tmp[t];
      const firstCopy = !saidCopy;
      saidCopy = true;
      r.step({
        phase: 1, lines: [26, 27], views: views({ ...base, tmp: tmpItems() }),
        html: `<p>The left half is used up. ${rest.length ? `The right value${rest.length > 1 ? 's' : ''} still waiting, ${rest.map(x => nums[x]).join(', ')}, ${rest.length > 1 ? 'are' : 'is'} at least as large as everything taken, so ${rest.length > 1 ? 'they go' : 'it goes'} to the end of <code>tmp</code> and nothing more is counted.` : 'The right half is used up too.'}</p>`
          + `<p>${L('<code>System.arraycopy</code> copies', 'The slice assignment <code>idx[lo:hi + 1] = tmp</code> copies')} <code>tmp</code> back over ${pos(lo, hi)} of <code>idx</code>. That stretch is now sorted by value: ${list(order.slice(lo, hi + 1))}.</p>`
          + (firstCopy ? `<p>The next, bigger merge needs exactly this: a half whose values are in order, each still carrying its original index.</p>` : ''),
      });
    };
    sort(0, n - 1);

    let top = 0;
    count.forEach((c, i) => { if (c > count[top]) top = i; });
    const right = nums.slice(top + 1), smaller = right.filter(x => x < nums[top]);
    r.step({
      phase: 2, lines: [7, 8, 9], views: views({ cm: Object.fromEntries(count.map((_, i) => [i, 'match'])) }), done: true,
      answer: { label: 'Smaller numbers after each', text: `[${count.join(', ')}]` },
      html: `<p><span class="eq">The counts are [${count.join(', ')}]</span>, copied into the list <code>res</code> in the order of <code>nums</code>.</p>`
        + (n > 1
          ? `<p>Check one: to the right of <code>nums[${top}] = ${nums[top]}</code> are [${right.join(', ')}], and ${smaller.length ? `${smaller.join(', ')} ${smaller.length > 1 ? 'are' : 'is'} smaller` : 'none of them is smaller'}: ${count[top]}.</p>`
            + `<p>This is correct because any two numbers end up in opposite halves of exactly one merge, and that merge counts the pair once if the right one is smaller, and not at all otherwise.</p>`
          : `<p>This is correct because a single number has nothing to its right.</p>`),
    });
    return r.finish();
  }

  const insight = inc => `<span class="k">merging sorted left half (positions lo..mid) with sorted right half (mid+1..hi):</span>
right value &lt; left value  <span class="k">→ take the right one, ${inc}</span>
otherwise                 <span class="k">→ take the left one, and</span> count[its index] += j - (mid + 1)
<span class="k">j - (mid + 1) = right-half values already taken = smaller and to the right</span>`;

  AlgoLab.register({
    id: 'count-of-smaller-numbers-after-self',
    category: 'Arrays & Hashing',
    title: 'Count of Smaller Numbers After Self',
    subtitle: 'Merge sort that counts while it merges',
    goal: 'For every number in a list, count how many numbers to its right are smaller than it.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'For each number, count the smaller numbers to its right. Comparing every pair is O(n²). Merge sort the indices instead: when two sorted halves are merged, each left-half number is taken after exactly those right-half numbers that are smaller than it, so one subtraction counts them all.',
    insight: both(insight('j++'), insight('j += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> countSmaller(int[] nums) {',
        '    int n = nums.length;',
        '    int[] count = new int[n];',
        '    int[] idx = new int[n];',
        '    for (int i = 0; i < n; i++) idx[i] = i;',
        '    sort(nums, idx, count, 0, n - 1);',
        '    List<Integer> res = new ArrayList<>();',
        '    for (int c : count) res.add(c);',
        '    return res;',
        '}',
        'static void sort(int[] nums, int[] idx, int[] count,',
        '                 int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int mid = (lo + hi) / 2;',
        '    sort(nums, idx, count, lo, mid);',
        '    sort(nums, idx, count, mid + 1, hi);',
        '    int[] tmp = new int[hi - lo + 1];',
        '    int i = lo, j = mid + 1, t = 0;',
        '    while (i <= mid) {',
        '        while (j <= hi && nums[idx[j]] < nums[idx[i]]) {',
        '            tmp[t++] = idx[j++];',
        '        }',
        '        count[idx[i]] += j - (mid + 1);',
        '        tmp[t++] = idx[i++];',
        '    }',
        '    while (j <= hi) tmp[t++] = idx[j++];',
        '    System.arraycopy(tmp, 0, idx, lo, tmp.length);',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 6)', type: 'ints', max: 6, min: 1, lo: -99, hi: 99, value: [5, 2, 6, 1] },
    ],
    presets: [
      { label: 'classic', values: { nums: [5, 2, 6, 1] } },
      { label: 'repeats', values: { nums: [3, 1, 3, 1, 2] } },
      { label: 'descending (most pairs)', values: { nums: [6, 5, 4, 3, 2, 1] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the left-half value at i, and the count it writes' },
      { tone: 'read', label: 'comparing: the right-half value at j' },
      { tone: 'match', label: 'accepted: the final counts' },
      { tone: 'done', label: 'finished: already moved into tmp in this merge' },
      { label: 'shaded band = the stretch of idx being sorted' },
    ],
    answerHint: 'count fills in as the merges run.',
    openAt: 6,
    build,
  });
})();
