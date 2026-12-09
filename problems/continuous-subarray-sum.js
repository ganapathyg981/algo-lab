/* Continuous Subarray Sum: running sum mod k, plus a hash map from each remainder to the first index where it appeared. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const S = L('sum', 'total');                         /* the running-sum variable's name in the code shown */
    const MAP = L('map', 'dictionary');
    const n = nums.length;
    const r = recorder(['Walk and remember remainders']);
    const pre = [0];
    nums.forEach(x => pre.push(pre[pre.length - 1] + x));
    const keys = [...new Set(pre.map(s => s % k))];      /* fixed column order for the map: first-seen order */
    const first = {};
    const sums = pre.map(() => '·'), rems = pre.map(() => '·');
    const cols = ['start (-1)', ...nums.map((_, i) => String(i))];
    let sum = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const neededLater = i => { for (let t = i + 1; t < n; t++) if (pre[t + 1] % k === pre[i + 1] % k) return true; return false; };

    const views = (o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
      { type: 'grid', label: `running sum after each index, and its remainder when divided by k = ${k}. Drawn to help you: the code keeps only the ${MAP} below`,
        colLabels: cols, rowLabels: [S, S + ' % k'], cells: [sums, rems], marks: o.gMarks || {} },
      { type: 'grid', label: 'first: remainder → the first index where the running sum had that remainder', colLabels: keys.map(String), rowLabels: ['first index'],
        cells: [keys.map(x => (first[x] == null ? '–' : first[x]))], marks: o.mapMarks || {} },
      { type: 'vars', items: { k, i: o.i ?? '–', [S]: sum, rem: o.rem ?? '–' }, hot: o.hot || [] },
    ];
    const mapCell = (rem, tone) => ({ ['0,' + keys.indexOf(rem)]: tone });
    const col = (c, tone) => ({ ['0,' + c]: tone, ['1,' + c]: tone });

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> decide whether this list has a stretch of <b>at least two</b> neighbouring numbers (a subarray) whose total is a multiple of <b>k = ${k}</b>, meaning ${k} divides it with nothing left over (0 counts as a multiple).</p>`
        + `<p><b>The plan:</b> adding up every possible stretch takes about n² sums. The trick: keep one running sum and look only at its remainder after dividing by ${k}. If the remainder is the same at two points, the numbers between those points add up to a multiple of ${k}. So we only need to remember where each remainder was first seen.</p>`,
    });
    r.step({
      lines: [2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list and the pointer <code>i</code> will mark the number being added. The table below it shows, for each index, the running sum (the total from the start up to that index) and its remainder. The table <code>first</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}, a lookup table from a key to a value: here from a remainder to the first index where it appeared. The chips show <code>k</code>, <code>i</code>, the current <code>${S}</code> and its remainder <code>rem</code>.</p>`,
    });
    first[0] = -1; sums[0] = 0; rems[0] = 0;
    r.step({
      lines: [3, 4], views: views({ gMarks: col(0, 'cur'), mapMarks: mapCell(0, 'cur') }),
      html: `<p>Before reading anything, the running sum is 0 and its remainder is 0. Record that: <code>${L('first.put(0, -1)', 'first[0] = -1')}</code> stores "remainder 0 was first seen at index -1", one step before the list begins.</p><p>This entry stands for "nothing taken yet". It is what lets a stretch that begins at the very first number be found.</p>`,
    });

    let saidMod = false, found = null;
    for (let i = 0; i < n; i++) {
      const before = sum;
      sum += nums[i];
      const rem = sum % k;
      sums[i + 1] = sum; rems[i + 1] = rem;
      const calc = `<div class="calc">${S} = ${before} + ${nums[i]} = <b>${sum}</b>,  rem = ${sum} % ${k} = <b>${rem}</b></div>`
        + (!saidMod ? `<p><code>%</code> gives the remainder of a division: ${sum} = ${Math.floor(sum / k)} × ${k} + ${rem}, so <code>${sum} % ${k}</code> is ${rem}.</p>` : '');
      saidMod = true;
      const intro = `<p>Add <code>nums[${i}] = ${nums[i]}</code> and take the remainder.</p>${calc}`;
      if (first[rem] == null) {
        first[rem] = i;
        const routine = repeat('new') && !neededLater(i);
        r.step({
          lines: [6, 7, 8, 9], routine, recap: `added ${nums[i]}: sum ${sum}, new remainder ${rem} stored with index ${i}`,
          views: views({ i, rem, numMarks: { [i]: 'cur' }, gMarks: col(i + 1, 'cur'), mapMarks: mapCell(rem, 'cur'), hot: [S, 'rem'] }),
          html: intro + `<p><span class="rd">Remainder ${rem} is not in the ${MAP}</span>: no earlier point had it, so no stretch ending here works. Remember it: <code>${L(`first.put(${rem}, ${i})`, `first[${rem}] = ${i}`)}</code>.</p>`,
        });
        continue;
      }
      const j = first[rem], len = i - j;
      const gm = { ...col(j + 1, 'read'), ...col(i + 1, 'cur') };
      if (len >= 2) {
        found = [j + 1, i];
        const nm = {};
        for (let t = j + 1; t <= i; t++) nm[t] = 'match';
        const diff = sum - pre[j + 1];
        r.step({
          lines: [6, 7, 8, 10, 11], views: views({ i, rem, numMarks: nm, window: [j + 1, i], gMarks: gm, mapMarks: mapCell(rem, 'read'), hot: [S, 'rem'] }),
          done: true, answer: { label: 'Has a good subarray', text: `${L('true', 'True')} ([${nums.slice(j + 1, i + 1).join(', ')}] adds up to ${diff})` },
          html: intro + `<p><span class="eq">Remainder ${rem} was seen before, at index ${j}${j === -1 ? ' (the "nothing taken yet" entry)' : ''}.</span> The running sum was ${pre[j + 1]} there and is ${sum} now. Both leave ${rem}, so their difference leaves 0:</p>`
            + `<div class="calc">${sum} - ${pre[j + 1]} = <b>${diff}</b> = ${diff / k} × ${k},  ${L('length = ', '')}i - first[${rem}] = ${i} - ${j < 0 ? `(${j})` : j} = <b>${len}</b> ≥ 2</div>`
            + `<p>That difference is exactly the green stretch, index ${j + 1} to ${i}. Return <b>${L('true', 'True')}</b>. This is correct because (sum now) minus (sum at an earlier point) is the total of the numbers in between, and two sums with the same remainder differ by a multiple of ${k}.</p>`,
        });
        break;
      }
      r.step({
        lines: [6, 7, 8, 10], views: views({ i, rem, numMarks: { [i]: 'bad' }, gMarks: gm, mapMarks: mapCell(rem, 'read'), hot: [S, 'rem'] }),
        html: intro + `<p>Remainder ${rem} was seen before, at index ${j}. The stretch between is a multiple of ${k}, but it is too short:</p>`
          + `<div class="calc">${L('length = ', '')}i - first[${rem}] = ${i} - ${j < 0 ? `(${j})` : j} = <b>${len}</b>  <span class="no">not ≥ 2</span></div>`
          + `<p>It is only <code>nums[${i}] = ${nums[i]}</code> by itself, and the task wants at least two numbers. ${L('The map', 'The dictionary')} is <b>not</b> updated: keeping the earliest index ${j} gives later numbers the longest possible stretch.</p>`,
      });
    }

    if (!found) {
      r.step({
        lines: [14], views: views(), done: true, answer: { label: 'Has a good subarray', text: L('false', 'False') },
        html: `<p><span class="no">The list is finished and no remainder came back at least two positions after it was first seen.</span> Return <b>${L('false', 'False')}</b>.</p>`
          + `<p>This is correct because a stretch is a multiple of ${k} exactly when the running sums at its two ends have the same remainder, and the ${MAP} held the earliest position of every remainder, so the longest candidate was checked each time.</p>`,
      });
    }
    return r.finish();
  }

  const idea = map => `Is there a subarray of length 2 or more whose sum is a multiple of k? Checking every start and end takes n² sums. Keep a running sum instead and store only its remainder mod k. Two points with the same remainder have running sums that differ by a multiple of k, and that difference is the stretch between them. ${map} remembers the first index of each remainder.`;

  AlgoLab.register({
    id: 'continuous-subarray-sum',
    category: 'Arrays & Hashing',
    title: 'Continuous Subarray Sum',
    subtitle: 'Same remainder twice means a multiple of k in between',
    goal: 'Decide whether at least two neighbouring numbers add up to a multiple of k.',
    complexity: 'O(n) time · O(min(n, k)) space',
    idea: both(idea('A hash map'), idea('A dictionary (Python\'s hash map)')),
    insight: `sum(j+1..i) = running[i] - running[j]
<span class="k">multiple of k  exactly when  running[i] % k == running[j] % k</span>
first[rem] = earliest index with that remainder   <span class="k">→ longest stretch</span>
first[0] = -1                                      <span class="k">→ "nothing taken yet"</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean checkSubarraySum(int[] nums, int k) {',
        '    Map<Integer, Integer> first = new HashMap<>();',
        '    first.put(0, -1);',
        '    int sum = 0;',
        '    for (int i = 0; i < nums.length; i++) {',
        '        sum += nums[i];',
        '        int rem = sum % k;',
        '        if (!first.containsKey(rem)) {',
        '            first.put(rem, i);',
        '        } else if (i - first.get(rem) >= 2) {',
        '            return true;',
        '        }',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 8, each 0 to 30)', type: 'ints', max: 8, min: 1, lo: 0, hi: 30, value: [23, 2, 6, 4, 7] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 20, value: 6 },
    ],
    presets: [
      { label: 'a lone multiple, then a real one', values: { nums: [23, 2, 6, 4, 7], k: 6 } },
      { label: 'starts at index 0', values: { nums: [2, 4, 3], k: 6 } },
      { label: 'too short, then none', values: { nums: [1, 4, 2, 3], k: 4 } },
      { label: 'two zeros', values: { nums: [5, 0, 0], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being added, its running sum, the entry of first being written' },
      { tone: 'read', label: 'looked up: the earlier point with the same remainder, and its entry in first' },
      { tone: 'match', label: 'accepted: a stretch of 2 or more that adds up to a multiple of k' },
      { tone: 'bad', label: 'rejected: a multiple of k, but only one number long' },
    ],
    answerHint: both('true or false appears when the walk ends', 'True or False appears when the walk ends'),
    openAt: 5,
    build,
  });
})();
