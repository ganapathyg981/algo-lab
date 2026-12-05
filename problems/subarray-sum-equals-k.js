/* Subarray Sum Equals K: running (prefix) sum plus a hash map counting how often each running sum has occurred. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, k }) {
    const n = nums.length;
    const r = recorder(['Walk and count']);
    /* fixed column order for the map: every running sum this input produces, in first-seen order */
    const pre = [0];
    nums.forEach(x => pre.push(pre[pre.length - 1] + x));
    const keys = [...new Set(pre)];
    const count = {};
    const prefix = pre.map(() => '·');              /* prefix[j] = sum of the first j numbers, revealed as the walk goes */
    let sum = 0, res = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    /* a put may be hidden only if no later lookup finds that sum */
    const neededLater = i => { for (let t = i + 1; t < n; t++) if (pre[t + 1] - k === pre[i + 1]) return true; return false; };

    const views = (o = {}) => {
      const cm = {};
      if (o.mapRead != null && keys.includes(o.mapRead)) { cm['0,' + keys.indexOf(o.mapRead)] = o.mapTone || 'read'; }
      if (o.mapCur != null) cm['0,' + keys.indexOf(o.mapCur)] = 'cur';
      return [
        { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
        { type: 'array', label: 'running sum after the first j numbers (cell j). Drawn to help you: the code keeps only the map below', items: prefix, marks: o.preMarks || {} },
        { type: 'grid', label: 'count: how many times each running sum has occurred so far', colLabels: keys.map(String), rowLabels: ['times'],
          cells: [keys.map(s => (count[s] == null ? '–' : count[s]))], marks: cm },
        { type: 'vars', items: { k, sum, 'sum - k': o.want ?? '–', res }, hot: o.hot || [] },
      ];
    };
    const soFar = () => ({ label: 'Subarrays found so far', text: res });
    const seg = (j, i) => `[${nums.slice(j, i + 1).join(', ')}]`;

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> count the subarrays (stretches of neighbouring numbers) of this list whose numbers add up to exactly <b>k = ${k}</b>.</p>`
        + `<p><b>The plan:</b> adding up every possible stretch takes about n² sums. The trick: keep one running sum while walking left to right. A stretch ending here adds up to ${k} exactly when the running sum was <code>sum - ${k}</code> at some earlier point, so we only need to remember how often each running sum has occurred.</p>`,
    });
    r.step({
      lines: [2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list and the pointer <code>i</code> will mark the number being added. The second row shows the running sum (also called a prefix sum: the total of everything from the start up to a point). The table <code>count</code> is a hash map, a lookup table from a key to a value: here from a running sum to how many times it has occurred. The chips show <code>k</code>, the current <code>sum</code>, the value <code>sum - k</code> we look up, and <code>res</code>, the answer so far.</p>`,
    });
    count[0] = 1;
    prefix[0] = 0;
    r.step({
      lines: [3, 4], views: views({ mapCur: 0, preMarks: { 0: 'cur' } }),
      html: `<p>Before reading anything, the running sum is 0. Record that: <code>count.put(0, 1)</code> stores "sum 0 has occurred 1 time".</p><p>This entry stands for "nothing taken yet". It is what lets a stretch that begins at the very first number be counted.</p>`,
    });

    let saidWhy = false, saidDefault = false, saidMulti = false, saidSame = false;
    nums.forEach((x, i) => {
      const before = sum;
      sum += x;
      prefix[i + 1] = sum;
      const want = sum - k;
      const c = count[want] || 0;
      const js = [];                                 /* prefix positions j (0..i) with pre[j] == want: stretch nums[j..i] sums to k */
      for (let j = 0; j <= i; j++) if (pre[j] === want) js.push(j);
      const calc = `<div class="calc">sum = ${before} + ${x < 0 ? `(${x})` : x} = <b>${sum}</b>,  sum - k = ${sum} - ${k < 0 ? `(${k})` : k} = <b>${want}</b></div>`;
      if (c > 0) {
        res += c;
        const preMarks = { [i + 1]: 'cur' };
        js.forEach(j => { preMarks[j] = 'read'; });
        const numMarks = {};
        for (let t = js[js.length - 1]; t <= i; t++) numMarks[t] = 'match';
        const listing = js.map(j => `${seg(j, i)} (index ${j === i ? i : `${j} to ${i}`})`).join(', ');
        r.step({
          answer: soFar(), lines: [5, 6, 7], views: views({ i, want, mapRead: want, preMarks, numMarks, hot: ['sum', 'sum - k', 'res'] }),
          html: `<p>Add <code>nums[${i}] = ${x}</code> and look up <code>sum - k</code> in the map.</p>${calc}`
            + `<p><span class="eq">Running sum ${want} has occurred ${c} time${c === 1 ? '' : 's'}.</span> ${c === 1 ? 'Cutting off that earlier part' : 'Cutting off each of those earlier parts'} leaves a stretch that adds up to ${sum} - ${want < 0 ? `(${want})` : want} = ${k}: ${listing}.</p>`
            + `<div class="calc">res = ${res - c} + ${c} = <b>${res}</b></div>`
            + (!saidWhy ? `<p>That is the whole idea: (sum now) minus (sum at an earlier point) = the numbers in between.</p>` : '')
            + (c > 1 && !saidMulti ? `<p>${c} earlier points had the same running sum, so ${c} different stretches end here. The picture colours the shortest one green.</p>` : ''),
        });
        saidWhy = true;
        if (c > 1) saidMulti = true;
      } else {
        const routine = repeat('miss');
        r.step({
          routine, recap: `added ${x}: sum ${sum}, no earlier running sum of ${want}`, answer: soFar(),
          lines: [5, 6, 7], views: views({ i, want, numMarks: { [i]: 'cur' }, preMarks: { [i + 1]: 'cur' }, hot: ['sum', 'sum - k'] }),
          html: `<p>Add <code>nums[${i}] = ${x}</code> and look up <code>sum - k</code> in the map.</p>${calc}`
            + `<p><span class="rd">${want} is not in the map</span>: no earlier point had a running sum of ${want}. So no stretch ending at index ${i} adds up to ${k}, and <code>res</code> stays ${res}.</p>`
            + (!saidDefault ? `<p><code>getOrDefault(${want}, 0)</code> means: look ${want} up, and if it is not there, use 0.</p>` : ''),
        });
        saidDefault = true;
      }
      const old = count[sum] || 0;
      count[sum] = old + 1;
      const routine = repeat(old ? 'put-again' : 'put-new') && !neededLater(i);
      r.step({
        routine, recap: `recorded running sum ${sum} (now seen ${count[sum]} time${count[sum] === 1 ? '' : 's'})`, answer: soFar(),
        lines: [8], views: views({ i, want, mapCur: sum, numMarks: { [i]: 'cur' }, preMarks: { [i + 1]: 'cur' } }),
        html: `<p>Now record the current running sum, so later numbers can find it.</p><div class="calc">count[${sum}] = ${old} + 1 = <b>${count[sum]}</b></div>`
          + (old && !saidSame ? `<p>The running sum has been ${sum} before. Two points with the same running sum mean the numbers between them add up to 0.</p>` : '')
          + (i === 0 ? `<p>The lookup came first and the recording second on purpose: a stretch must contain at least one number, so the current sum must not match itself.</p>` : ''),
      });
      if (old) saidSame = true;
    });

    r.step({
      lines: [10], views: views({ hot: ['res'] }), done: true, answer: { label: `Subarrays that sum to ${k}`, text: res },
      html: `<p>${res ? `<span class="eq">${res} subarray${res === 1 ? '' : 's'} add${res === 1 ? 's' : ''} up to ${k}.</span>` : `<span class="no">No subarray adds up to ${k}.</span>`}</p>`
        + `<p>This is correct because every stretch is "running sum at its end minus running sum just before its start", and at each end point the map told us exactly how many earlier starts make that difference equal ${k}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'subarray-sum-equals-k',
    category: 'Arrays & Hashing',
    title: 'Subarray Sum Equals K',
    subtitle: 'Running sums and a hash map of how often each occurred',
    goal: 'Count the stretches of neighbouring numbers that add up to exactly k.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Count the subarrays whose sum is k. Checking every start and end takes n² sums, and a sliding window fails because numbers may be negative. Keep a running sum instead: the stretch between two points is the difference of their running sums, so at each position we ask a hash map how many earlier points had running sum <code>sum - k</code>.',
    insight: `sum(j..i) = running[i+1] - running[j]
<span class="k">so sum(j..i) = k  exactly when  running[j] = sum - k</span>
res += count[sum - k]   <span class="k">→ one stretch per earlier match</span>
count[0] = 1            <span class="k">→ "nothing taken yet"</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int subarraySum(int[] nums, int k) {',
        '    Map<Integer, Integer> count = new HashMap<>();',
        '    count.put(0, 1);',
        '    int sum = 0, res = 0;',
        '    for (int n : nums) {',
        '        sum += n;',
        '        res += count.getOrDefault(sum - k, 0);',
        '        count.put(sum, count.getOrDefault(sum, 0) + 1);',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 9, each -20 to 20)', type: 'ints', max: 9, min: 1, lo: -20, hi: 20, value: [3, 4, 7, 2, -3, 1, 4, 2] },
      { id: 'k', label: 'k', type: 'int', lo: -99, hi: 99, value: 7 },
    ],
    presets: [
      { label: 'with a negative', values: { nums: [3, 4, 7, 2, -3, 1, 4, 2], k: 7 } },
      { label: 'overlapping', values: { nums: [1, 1, 1], k: 2 } },
      { label: 'k = 0 with zeros', values: { nums: [1, -1, 0], k: 0 } },
      { label: 'none', values: { nums: [2, 4, 6], k: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being added, its running sum, the map entry being written' },
      { tone: 'read', label: 'looked up: the earlier running sum equal to sum - k, and its map entry' },
      { tone: 'match', label: 'accepted: a stretch that adds up to k (the shortest one ending here)' },
    ],
    answerHint: 'Subarrays found so far: 0',
    openAt: 7,
    build,
  });
})();
