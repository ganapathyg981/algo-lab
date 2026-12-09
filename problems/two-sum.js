/* Two Sum: one pass, with a hash map from each earlier number to its index. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    const n = nums.length;
    if (n < 2) throw new Error('Give at least two numbers.');
    const slots = new Set(nums).size;               /* fixed number of columns, so the table never jumps */
    const r = recorder(['Scan']);
    const seen = [];                                /* [value, index] in the order the values were added */
    const numsMarks = {};
    const find = v => seen.findIndex(e => e[0] === v);

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: { ...numsMarks, ...o.numsMarks }, pointers: { i } },
      { type: 'grid', label: L('seen: the hash map (number → index where it sits)', 'seen: the dictionary (number → index where it sits)'), rowLabels: ['number (key)', 'index (value)'],
        cells: [Array.from({ length: slots }, (_, k) => (k < seen.length ? seen[k][0] : '')),
          Array.from({ length: slots }, (_, k) => (k < seen.length ? seen[k][1] : ''))], marks: o.seenMarks || {} },
      { type: 'vars', items: { target, i: i ?? '–', 'nums[i]': i == null ? '–' : nums[i], need: o.need ?? '–' }, hot: o.hot || [] },
    ];
    const colMarks = (k, tone) => ({ ['0,' + k]: tone, ['1,' + k]: tone });

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> find the two numbers in <b>[${nums.join(', ')}]</b> that add up to the target, <b>${target}</b>, and report their positions.</p>`
        + `<p><b>The plan:</b> trying every pair takes about n × n additions. Instead walk the list once. For each number, work out the partner it needs to reach ${target}, and look that partner up among the numbers already passed.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0, and <code>i</code> is a pointer, a marker on the number being looked at. The table <code>seen</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}: a lookup table that stores a value for each key and finds a key in one quick step. Here the key is a number already passed and the value is its index; it starts empty. The chips show <code>target</code>, <code>i</code>, <code>nums[i]</code> and <code>need</code>, the partner that would complete the sum.</p>`,
    });

    const shown = { miss: 0 };
    let found = null;
    for (let i = 0; i < n; i++) {
      const x = nums[i], need = target - x;
      const k = find(need);
      const calc = `<div class="calc">need = target - nums[${i}] = ${target} - ${x < 0 ? `(${x})` : x} = <b>${need}</b></div>`;
      if (k >= 0) {
        const j = seen[k][1];
        r.step({
          lines: [3, 4, 5], views: views(i, { numsMarks: { [i]: 'cur', [j]: 'read' }, seenMarks: colMarks(k, 'read'), need, hot: ['need'] }),
          html: `<p><code>nums[${i}] = ${x}</code>. To reach ${target} it needs a partner of ${need}.</p>${calc}<p>Look ${need} up in the ${L('map', 'dictionary')}. <span class="rd">It is there,</span> stored with index ${j}: the scan passed a ${need} earlier.</p>`,
        });
        found = [j, i];
        break;
      }
      const self = need === x;                      /* the number would need a second copy of itself */
      const dupKey = find(x);
      const routine = shown.miss >= 2 && !self && dupKey < 0;
      if (!routine) shown.miss++;
      r.step({
        routine, recap: `${x} at index ${i} needs ${need}, which is not in seen`,
        lines: [3, 4, 5], views: views(i, { numsMarks: { [i]: 'cur' }, need, hot: ['need'] }),
        html: `<p><code>nums[${i}] = ${x}</code>. To reach ${target} it needs a partner of ${need}.</p>${calc}<p>Look ${need} up in the ${L('map', 'dictionary')}: ${L('<code>containsKey</code>', '<code>in</code>')} asks "is this key stored?". ${seen.length ? `It is not: it holds ${seen.map(e => e[0]).join(', ')}.` : 'It is still empty, so no.'}${self ? ` Notice that ${need} is the number itself. ${L('The map', 'The dictionary')} only holds numbers from earlier positions, so ${x} can never be paired with itself by mistake.` : ''}</p>`,
      });
      if (dupKey >= 0) {
        const oldIdx = seen[dupKey][1];
        seen[dupKey][1] = i;
        r.step({
          lines: [8], views: views(i, { numsMarks: { [i]: 'cur' }, seenMarks: colMarks(dupKey, 'cur'), need }),
          html: `<p>No partner yet, so store ${x} with its index. ${L('The map', 'The dictionary')} already has a key ${x} (from index ${oldIdx}), and it keeps one value per key, so ${L('<code>put</code> replaces', 'assigning to that key replaces')} the old index with ${i}. Either copy would do as a partner later.</p><div class="calc">${L(`seen.put(${x}, ${i})`, `seen[${x}] = ${i}`)}</div>`,
        });
      } else {
        seen.push([x, i]);
        r.step({
          routine, recap: `stored ${x} → index ${i} in seen`,
          lines: [8], views: views(i, { numsMarks: { [i]: 'cur' }, seenMarks: colMarks(seen.length - 1, 'cur'), need }),
          html: `<p>No partner yet, so remember this number: store ${x} with its index ${i}. If a later number needs ${x}, ${L('the map', 'the dictionary')} will say where it is.</p><div class="calc">${L(`seen.put(${x}, ${i})`, `seen[${x}] = ${i}`)}</div>`,
        });
      }
      numsMarks[i] = 'done';
    }

    if (found) {
      const [j, i] = found, k = find(nums[j]);
      r.step({
        lines: [6], views: views(i, { numsMarks: { [i]: 'match', [j]: 'match' }, seenMarks: colMarks(k, 'match'), need: nums[j] }), done: true,
        answer: { label: 'Indices', text: `[${j}, ${i}] (${nums[j]} + ${nums[i]} = ${target})` },
        html: `<p><span class="eq">Return [${j}, ${i}].</span> <code>${L(`seen.get(${nums[j]})`, `seen[${nums[j]}]`)}</code> gives index ${j}, and the current index is ${i}.</p><div class="calc">nums[${j}] + nums[${i}] = ${nums[j]} + ${nums[i] < 0 ? `(${nums[i]})` : nums[i]} = <b>${target}</b></div><p>It is correct because the partner was computed as exactly ${target} minus the current number, and it sits at an earlier, different position.</p>`,
      });
    } else {
      r.step({
        lines: [10], views: views(null), done: true,
        answer: { label: 'Indices', text: '[] (no pair)' },
        html: `<p><span class="no">No pair adds up to ${target}.</span> Every number looked for its partner among all the numbers before it and none was found, so the code returns ${L('an empty array', 'an empty list')}. (The original problem promises that exactly one pair exists.)</p>`,
      });
    }
    return r.finish();
  }

  const insight = get => `<span class="k">invariant: seen holds every number left of i, with its index</span>
need = target - nums[i]
need is in seen       <span class="k">→ answer: [${get}, i]</span>
need is not in seen   <span class="k">→ store nums[i] → i and move on</span>`;
  const idea = table => `Find the indices of two numbers that add up to a target. Trying every pair takes n² additions. For each number the partner it needs is fixed: target minus the number. ${table} of the numbers already passed answers "have I seen that partner, and where?" in one step.`;

  AlgoLab.register({
    id: 'two-sum',
    category: 'Arrays & Hashing',
    title: 'Two Sum',
    subtitle: both('Look up the partner each number needs in a hash map', 'Look up the partner each number needs in a dictionary'),
    goal: 'Find the positions of the two numbers in a list that add up to a target.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('A hash map (a lookup table from a key to a value)'), idea('A dictionary (Python\'s hash map: a lookup table from a key to a value)')),
    insight: both(insight('seen.get(need)'), insight('seen[need]')),

    code: {
      lang: 'Java',
      lines: [
        'static int[] twoSum(int[] nums, int target) {',
        '    Map<Integer, Integer> seen = new HashMap<>();',
        '    for (int i = 0; i < nums.length; i++) {',
        '        int need = target - nums[i];',
        '        if (seen.containsKey(need)) {',
        '            return new int[] {seen.get(need), i};',
        '        }',
        '        seen.put(nums[i], i);',
        '    }',
        '    return new int[0];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (2 to 9)', type: 'ints', max: 9, min: 2, lo: -99, hi: 99, value: [2, 11, 7, 15] },
      { id: 'target', label: 'target', type: 'int', lo: -198, hi: 198, value: 9 },
    ],
    presets: [
      { label: 'target 9', values: { nums: [2, 11, 7, 15], target: 9 } },
      { label: 'a number cannot pair with itself', values: { nums: [3, 2, 4], target: 6 } },
      { label: 'longer scan', values: { nums: [4, 9, 1, 6, 12, 3, 8, 5], target: 17 } },
      { label: 'two equal numbers', values: { nums: [3, 3], target: 6 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under i, and the entry of seen being written' },
      { tone: 'read', label: 'looked at to decide: the partner, found in seen' },
      { tone: 'match', label: 'accepted: the answer pair' },
      { tone: 'done', label: 'finished: checked and stored in seen' },
    ],
    answerHint: 'No pair found yet',
    openAt: 4,
    build,
  });
})();
