/* Contains Duplicate: remember every number seen so far in a hash set. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const n = nums.length;
    const distinct = [...new Set(nums)];            /* fixed number of slots, so the table never jumps */
    const r = recorder(['Scan']);
    const seen = [];                                /* values in the order they were added */
    const firstAt = {};                             /* value -> index where it was first met */
    const numsMarks = {};
    const shown = { miss: 0 };

    const views = (i, o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: { ...numsMarks, ...o.numsMarks }, pointers: { num: i } },
      { type: 'grid', label: `seen: the ${L('hash set', 'set')} (${seen.length} number${seen.length === 1 ? '' : 's'} inside)`, rowLabels: ['seen'],
        cells: [distinct.map((_, k) => (k < seen.length ? seen[k] : ''))], marks: o.seenMarks || {} },
      { type: 'vars', items: { num: i == null ? '–' : nums[i], 'in seen?': o.inSeen ?? '–', 'size of seen': seen.length }, hot: o.hot || [] },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> decide whether any number appears more than once in <b>[${nums.join(', ')}]</b>.</p>`
        + `<p><b>The plan:</b> comparing every number with every other number takes about n × n checks. Instead, walk the list once and keep a note of every number met so far. If the next number is already in the notes, it is a duplicate.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0, and <code>num</code> marks the number being looked at. The table <code>seen</code> is ${L('a hash set', 'a <code>set</code> (Python\'s hash set)')}: a collection that holds each value at most once and can answer "is this value inside?" in one quick step, however many values it holds. It starts empty and fills as the scan goes. The chips show <code>num</code>, whether it is already in <code>seen</code>, and how many numbers <code>seen</code> holds.</p>`,
    });

    let dupAt = -1;
    for (let i = 0; i < n; i++) {
      const x = nums[i];
      const k = seen.indexOf(x);
      if (k >= 0) {
        r.step({
          lines: [3, 4], views: views(i, { numsMarks: { [i]: 'cur', [firstAt[x]]: 'read' }, seenMarks: { ['0,' + k]: 'read' }, inSeen: 'yes', hot: ['in seen?'] }),
          html: `<p>The next number is <code>nums[${i}] = ${x}</code>. Ask the set: is ${x} already inside? <span class="rd">Yes.</span> It was put there when the scan passed index ${firstAt[x]}.</p><div class="calc">${L(`seen.contains(${x}) = <b>true</b>`, `${x} in seen = <b>True</b>`)}</div>`,
        });
        dupAt = i;
        break;
      }
      const routine = shown.miss >= 2;
      if (!routine) shown.miss++;
      r.step({
        routine, recap: `${x} at index ${i} was not in seen`,
        lines: [3, 4], views: views(i, { numsMarks: { [i]: 'cur' }, inSeen: 'no', hot: ['in seen?'] }),
        html: `<p>${i === 0 ? `The loop <code>${L('for (int num : nums)', 'for num in nums')}</code> hands over the numbers one at a time, left to right. ` : ''}The next number is <code>nums[${i}] = ${x}</code>. Ask the set: is ${x} already inside? No${seen.length ? `: it holds ${seen.join(', ')}` : ': the set is still empty'}. So ${x} has not appeared before.</p><div class="calc">${L(`seen.contains(${x}) = <b>false</b>`, `${x} in seen = <b>False</b>`)}</div>`,
      });
      seen.push(x); firstAt[x] = i;
      r.step({
        routine, recap: `added ${x} to seen`,
        lines: [7], views: views(i, { numsMarks: { [i]: 'cur' }, seenMarks: { ['0,' + (seen.length - 1)]: 'cur' }, hot: ['size of seen'] }),
        html: `<p>Remember ${x}: add it to the set, so that a later ${x} will be caught. The set now holds ${seen.length} number${seen.length === 1 ? '' : 's'}.</p><div class="calc">seen.add(${x})</div>`,
      });
      numsMarks[i] = 'done';
    }

    if (dupAt >= 0) {
      const x = nums[dupAt], k = seen.indexOf(x);
      r.step({
        lines: [5], views: views(dupAt, { numsMarks: { [dupAt]: 'match', [firstAt[x]]: 'match' }, seenMarks: { ['0,' + k]: 'match' }, inSeen: 'yes' }), done: true,
        answer: { label: 'Contains duplicate', text: `${L('true', 'True')} (${x} is at indices ${firstAt[x]} and ${dupAt})` },
        html: `<p><span class="eq">Return ${L('true', 'True')}: ${x} appears twice,</span> at index ${firstAt[x]} and at index ${dupAt}. This is correct because the set holds exactly the numbers to the left of <code>num</code>, so finding ${x} in it means an earlier copy exists. ${dupAt < n - 1 ? 'The rest of the list does not need to be read.' : ''}</p>`,
      });
    } else {
      const all = {};
      seen.forEach((_, k) => { all['0,' + k] = 'done'; });
      r.step({
        lines: [9], views: views(null, { seenMarks: all }), done: true,
        answer: { label: 'Contains duplicate', text: `${L('false', 'False')} (every number is different)` },
        html: `<p><b>Return ${L('false', 'False')}.</b> The scan reached the end and no number was ever found in the set. Every number was checked against all the numbers before it, so ${n === 1 ? 'a single number has nothing to repeat' : `all ${n} numbers are different`}.</p>`,
      });
    }
    return r.finish();
  }

  const idea = (t, set) => `Return ${t} if some value appears at least twice. Comparing every pair of numbers takes about n² checks. ${set} that answers "have I stored this value?" in one step, lets you walk the list once: check the set, then add the number.`;
  const insight = t => `<span class="k">invariant: seen holds exactly the numbers left of num</span>
num is in seen       <span class="k">→ an earlier copy exists: return ${t}</span>
num is not in seen   <span class="k">→ add it and move on</span>`;

  AlgoLab.register({
    id: 'contains-duplicate',
    category: 'Arrays & Hashing',
    title: 'Contains Duplicate',
    subtitle: both('Remember what you have seen in a hash set', 'Remember what you have seen in a set'),
    goal: 'Decide whether any number appears more than once in a list.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('true', 'A hash set, a collection'), idea('True', 'A set (Python\'s hash set), a collection')),
    insight: both(insight('true'), insight('True')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean containsDuplicate(int[] nums) {',
        '    Set<Integer> seen = new HashSet<>();',
        '    for (int num : nums) {',
        '        if (seen.contains(num)) {',
        '            return true;',
        '        }',
        '        seen.add(num);',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [4, 9, 1, 7, 9, 3] },
    ],
    presets: [
      { label: 'duplicate found', values: { nums: [4, 9, 1, 7, 9, 3] } },
      { label: 'all different', values: { nums: [1, 2, 3, 4] } },
      { label: 'duplicate at the very end', values: { nums: [5, -3, 8, 0, 12, 6, 5] } },
      { label: 'one number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under num, and the cell of seen being written' },
      { tone: 'read', label: 'looked at to decide: the earlier copy, found in seen' },
      { tone: 'match', label: 'accepted: the two copies that prove a duplicate' },
      { tone: 'done', label: 'finished: checked and stored in seen' },
    ],
    answerHint: 'No duplicate found yet',
    openAt: 4,
    build,
  });
})();
