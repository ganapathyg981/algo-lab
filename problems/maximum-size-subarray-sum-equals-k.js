/* Maximum Size Subarray Sum Equals k: running sum plus a hash map from each running sum to the EARLIEST index where it occurred. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const SUM = L('sum', 'total'), WANT = `${SUM} - k`, MAP = L('map', 'dictionary');
    const n = nums.length;
    const r = recorder(['Walk and remember']);
    const pre = [0];
    nums.forEach(x => pre.push(pre[pre.length - 1] + x));
    const keys = [...new Set(pre)];                    /* fixed column order for the map: first-seen order */
    const first = {};
    const sums = pre.map(() => '·');
    const cols = ['start (-1)', ...nums.map((_, i) => String(i))];
    let sum = 0, best = 0, bestAt = null;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const neededLater = i => { for (let t = i + 1; t < n; t++) if (pre[t + 1] - k === pre[i + 1]) return true; return false; };
    const p = v => (v < 0 ? `(${v})` : String(v));

    const views = (o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
      { type: 'grid', label: `running sum after each index. Drawn to help you: the code keeps only the ${MAP} below`,
        colLabels: cols, rowLabels: [SUM], cells: [sums], marks: o.gMarks || {} },
      { type: 'grid', label: 'first: running sum → the earliest index where it occurred', colLabels: keys.map(String), rowLabels: ['first index'],
        cells: [keys.map(s => (first[s] == null ? '–' : first[s]))], marks: o.mapMarks || {} },
      { type: 'vars', items: { k, i: o.i ?? '–', [SUM]: sum, [WANT]: o.want ?? '–', best }, hot: o.hot || [] },
    ];
    const mapCell = (s, tone) => (keys.includes(s) ? { ['0,' + keys.indexOf(s)]: tone } : {});
    const soFar = () => ({ label: 'Longest so far', text: best });
    const range = (a, b) => { const m = {}; for (let t = a; t <= b; t++) m[t] = 'match'; return m; };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> find the length of the <b>longest</b> subarray (stretch of neighbouring numbers) of this list that adds up to exactly <b>k = ${k}</b>. If there is none, the answer is 0.</p>`
        + `<p><b>The plan:</b> adding up every possible stretch takes about n² sums. The trick: keep one running sum while walking left to right. A stretch ending here adds up to ${k} exactly when the running sum was <code>${SUM} - ${p(k)}</code> at some earlier point. To make the stretch as long as possible we want the <b>earliest</b> such point, so we remember only the first index of each running sum.</p>`,
    });
    r.step({
      lines: [2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list and the pointer <code>i</code> will mark the number being added. The second table shows the running sum (the total from the start up to each index). The table <code>first</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}, a lookup table from a key to a value: here from a running sum to the earliest index where it occurred. The chips show <code>k</code>, <code>i</code>, the current <code>${SUM}</code>${L('', ' (the running sum)')}, the value <code>${WANT}</code> we look up, and <code>best</code>, the longest length found so far.</p>`,
    });
    first[0] = -1; sums[0] = 0;
    r.step({
      lines: [3, 4], views: views({ gMarks: { '0,0': 'cur' }, mapMarks: mapCell(0, 'cur') }),
      html: `<p>Before reading anything, the running sum is 0. Record that: <code>${L('first.put(0, -1)', 'first[0] = -1')}</code> stores "sum 0 first occurred at index -1", one step before the list begins.</p><p>This entry stands for "nothing taken yet". It is what lets a stretch that begins at the very first number be found, and the -1 makes its length come out right.</p>`,
    });

    let saidWhy = false, saidKeep = false, saidNoGain = false;
    nums.forEach((x, i) => {
      const before = sum;
      sum += x;
      sums[i + 1] = sum;
      const want = sum - k;
      const calc = `<div class="calc">${SUM} = ${before} + ${p(x)} = <b>${sum}</b>,  ${WANT} = ${sum} - ${p(k)} = <b>${want}</b></div>`;
      if (first[want] != null) {
        const j = first[want], len = i - j, old = best, better = len > best;
        if (better) { best = len; bestAt = [j + 1, i]; }
        r.step({
          answer: soFar(), lines: [6, 7, 8],
          views: views({ i, want, numMarks: range(j + 1, i), window: [j + 1, i], gMarks: { ['0,' + (j + 1)]: 'read', ['0,' + (i + 1)]: 'cur' }, mapMarks: mapCell(want, 'read'), hot: [SUM, WANT, 'best'] }),
          html: `<p>Add <code>nums[${i}] = ${x}</code> and look up <code>${WANT}</code> in the ${MAP}.</p>${calc}`
            + `<p><span class="eq">Running sum ${want} first occurred at index ${j}${j === -1 ? ' (the "nothing taken yet" entry)' : ''}.</span> Cutting off everything up to there leaves the green stretch, index ${j + 1 === i ? i : `${j + 1} to ${i}`}, which adds up to ${sum} - ${p(want)} = ${k}.</p>`
            + `<div class="calc">${L('length = ', '')}i - first[${want}] = ${i} - ${p(j)} = <b>${len}</b>,  best = max(${old}, ${len}) = <b>${best}</b></div>`
            + (!saidWhy ? `<p>That is the whole idea: (sum now) minus (sum at an earlier point) = the numbers in between. The earlier the point, the longer the stretch.</p>` : '')
            + (!better && !saidNoGain ? `<p>This stretch is not longer than the best one so far, so <code>best</code> stays ${best}.</p>` : ''),
        });
        saidWhy = true;
        if (!better) saidNoGain = true;
      } else {
        r.step({
          routine: repeat('miss'), recap: `added ${x}: sum ${sum}, no earlier running sum of ${want}`, answer: soFar(),
          lines: [6, 7], views: views({ i, want, numMarks: { [i]: 'cur' }, gMarks: { ['0,' + (i + 1)]: 'cur' }, hot: [SUM, WANT] }),
          html: `<p>Add <code>nums[${i}] = ${x}</code> and look up <code>${WANT}</code> in the ${MAP}.</p>${calc}`
            + `<p><span class="rd">${want} is not in the ${MAP}</span>: no earlier point had a running sum of ${want}. So no stretch ending at index ${i} adds up to ${k}, and <code>best</code> stays ${best}.</p>`,
        });
      }
      if (first[sum] == null) {
        first[sum] = i;
        r.step({
          routine: repeat('put') && !neededLater(i), recap: `stored running sum ${sum} with index ${i}`, answer: soFar(),
          lines: [10], views: views({ i, want, numMarks: { [i]: 'cur' }, gMarks: { ['0,' + (i + 1)]: 'cur' }, mapMarks: mapCell(sum, 'cur') }),
          html: `<p>Running sum ${sum} has not occurred before. Remember where it first did, so later numbers can find it: <code>first[${sum}] = ${i}</code>.</p>`
            + (i === 0 ? `<p>${L('<code>putIfAbsent(key, value)</code> means: store the pair only if the key is not in the map yet.', 'The test <code>total not in first</code> means: store the pair only if the key is not in the dictionary yet.')} The lookup came first and the storing second on purpose: a stretch must contain at least one number, so the current sum must not match itself.</p>` : ''),
        });
      } else {
        const keep = first[sum];
        r.step({
          routine: saidKeep, recap: `running sum ${sum} is already stored with index ${keep}: left alone`, answer: soFar(),
          lines: [10], views: views({ i, want, numMarks: { [i]: 'cur' }, gMarks: { ['0,' + (i + 1)]: 'cur', ['0,' + (keep + 1)]: 'path' }, mapMarks: mapCell(sum, 'path') }),
          html: `<p>Running sum ${sum} is <b>already in the ${MAP}</b>, first seen at index ${keep} (purple). ${L('<code>putIfAbsent</code> leaves that entry alone and does not write', 'The test <code>total not in first</code> fails, so the code leaves that entry alone and does not write')} ${i} over it.</p>`
            + `<p>Why keep the old one? A later stretch that is cut at index ${keep} is ${i - keep} number${i - keep === 1 ? '' : 's'} longer than the same stretch cut at index ${i}, and both have the same total. We want the longest, so the earliest index always wins.</p>`,
        });
        saidKeep = true;
      }
    });

    r.step({
      lines: [12], views: views(bestAt ? { numMarks: range(bestAt[0], bestAt[1]), window: bestAt, hot: ['best'] } : { hot: ['best'] }), done: true,
      answer: { label: `Longest subarray that sums to ${k}`, text: bestAt ? `${best} ([${nums.slice(bestAt[0], bestAt[1] + 1).join(', ')}])` : '0 (none)' },
      html: `<p>${bestAt ? `<span class="eq">The longest stretch that adds up to ${k} has ${best} number${best === 1 ? '' : 's'}: index ${bestAt[0] === bestAt[1] ? bestAt[0] : `${bestAt[0]} to ${bestAt[1]}`}.</span>` : `<span class="no">No stretch adds up to ${k}, so the answer is 0.</span>`}</p>`
        + `<p>This is correct because every stretch is "running sum at its end minus running sum just before its start", and for each end the ${MAP} gave the earliest start that makes the difference ${k}, which is the longest stretch ending there.</p>`,
    });
    return r.finish();
  }

  const idea = (table, sum) => `Find the longest subarray whose sum is k. Checking every start and end takes n² sums, and a sliding window fails because numbers may be negative. Keep a running sum instead: the stretch between two points is the difference of their running sums. At each position ask ${table} where the running sum <code>${sum} - k</code> first occurred; the earliest occurrence gives the longest stretch, so an entry is never overwritten.`;
  const insight = (sum, store, zero) => `sum(j+1..i) = running[i] - running[j]
<span class="k">so sum(j+1..i) = k  exactly when  running[j] = ${sum} - k</span>
best = max(best, i - first[${sum} - k])
${store}<span class="k">→ keep the earliest index: longest stretch</span>
${zero}<span class="k">→ "nothing taken yet"</span>`;

  AlgoLab.register({
    id: 'maximum-size-subarray-sum-equals-k',
    category: 'Arrays & Hashing',
    title: 'Maximum Size Subarray Sum Equals k',
    subtitle: both('Running sums and a hash map of where each first occurred', 'Running sums and a dictionary of where each first occurred'),
    goal: 'Find the length of the longest stretch of neighbouring numbers that adds up to exactly k.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('a hash map', 'sum'), idea('a dictionary (Python\'s hash map)', 'total')),
    insight: both(insight('sum', 'first.putIfAbsent(sum, i)   ', 'first[0] = -1               '), insight('total', 'total not in first: first[total] = i   ', 'first[0] = -1                          ')),
    code: {
      lang: 'Java',
      lines: [
        'static int maxSubArrayLen(int[] nums, int k) {',
        '    Map<Integer, Integer> first = new HashMap<>();',
        '    first.put(0, -1);',
        '    int sum = 0, best = 0;',
        '    for (int i = 0; i < nums.length; i++) {',
        '        sum += nums[i];',
        '        if (first.containsKey(sum - k)) {',
        '            best = Math.max(best, i - first.get(sum - k));',
        '        }',
        '        first.putIfAbsent(sum, i);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 8, each -20 to 20)', type: 'ints', max: 8, min: 1, lo: -20, hi: 20, value: [1, -1, 5, -2, 3] },
      { id: 'k', label: 'k', type: 'int', lo: -99, hi: 99, value: 3 },
    ],
    presets: [
      { label: 'classic', values: { nums: [1, -1, 5, -2, 3], k: 3 } },
      { label: 'short one in the middle', values: { nums: [-2, -1, 2, 1], k: 1 } },
      { label: 'a longer one comes later', values: { nums: [3, 1, 2, -3, 3, 0], k: 3 } },
      { label: 'none', values: { nums: [2, 4, 6], k: 5 } },
    ],
    legend: [
      { tone: 'cur', label: both('working on now: the number being added, its running sum, the map entry being written', 'working on now: the number being added, its running sum, the dictionary entry being written') },
      { tone: 'read', label: both('looked up: the earliest point whose running sum is sum - k, and its map entry', 'looked up: the earliest point whose running sum is total - k, and its dictionary entry') },
      { tone: 'match', label: 'accepted: a stretch that adds up to k' },
      { tone: 'path', label: 'kept: an earlier entry that is not overwritten' },
      { label: 'shaded band = the stretch just found' },
    ],
    answerHint: 'Longest so far: 0',
    openAt: 9,
    build,
  });
})();
