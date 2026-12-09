/* Contains Duplicate II: a set that only remembers the last k numbers. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, k }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const a = nums.slice(), n = a.length;
    const r = recorder(['Slide the window']);
    let left = 0;
    let inSet = [];                                 /* the set's contents, oldest first: always a[left..right-1] */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const setText = () => (inSet.length ? `{${inSet.join(', ')}}` : 'nothing');

    const views = (right, o = {}) => {
      const m = {};
      if (!o.final) for (let i = 0; i < left && i < n; i++) m[i] = 'dim';
      Object.assign(m, o.marks);
      const end = o.added ? right : right == null ? -1 : right - 1;
      return [
        { type: 'array', label: 'nums', items: a, marks: m, pointers: { left: o.final ? null : left, right },
          window: !o.final && end >= left ? [left, end] : undefined },
        { type: 'array', label: 'window: a set holding the numbers inside the band', items: inSet.slice(), showIndex: false,
          marks: o.setMarks || {}, emptyText: '(empty)' },
        { type: 'vars', items: { k, left: o.final ? '–' : left, right: right ?? '–', 'right - left': right == null ? '–' : right - left }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> decide whether some number appears twice in this list at positions that are at most <b>k = ${k}</b> apart.</p>`
        + `<p><b>The plan:</b> comparing every pair of positions takes about n² checks. Instead walk through the list once and remember only the last ${k} number${k === 1 ? '' : 's'} seen. If the next number is already among them, the two copies are close enough.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>right</code> is a pointer, a marker on the number being checked now, and <code>left</code> marks the oldest number still remembered. The shaded band covers the remembered numbers, and the row <code>window</code> shows the same numbers as a set: a collection that holds each value at most once and can answer "is this value in here?" in one step. The chips show <code>k</code>, the two pointers, and <code>right - left</code>, how far apart they are.</p>`,
    });

    let found = null;
    for (let right = 0; right < n && !found; right++) {
      const v = a[right];
      if (right - left > k) {
        const gone = a[left], old = left;
        inSet.shift();
        left++;
        r.step({
          routine: repeat('remove'), recap: `${gone} at index ${old} fell more than ${k} behind index ${right} and left the set`,
          lines: [4, 5, 6, 7], views: views(right, { marks: { [right]: 'cur' }, hot: ['left', 'right - left'] }),
          html: `<p><code>right</code> moved to index ${right}, so the oldest remembered number, <b>${gone}</b> at index ${old}, is now too far behind.</p><div class="calc">right - left = ${right} - ${old} = <b>${right - old}</b> &gt; k = ${k}</div><p>It can no longer pair with index ${right} or anything after it. Remove ${gone} from the set and move <code>left</code> to ${left}. The set now holds ${setText()}.</p>`,
        });
      }
      const j = a.indexOf(v, left);
      if (j < right) {
        found = [j, right];
        r.step({
          lines: [9], views: views(right, { added: true, marks: { [j]: 'match', [right]: 'match' }, setMarks: { [inSet.indexOf(v)]: 'match' } }),
          done: true, answer: { label: 'Nearby duplicate', text: `${T} (indices ${j} and ${right})` },
          html: `<p><code>nums[${right}] = ${v}</code>, and the set already holds <b>${v}</b>. <span class="eq">Found a nearby duplicate.</span> Return <code>${T}</code>.</p><div class="calc">${right} - ${j} = <b>${right - j}</b> ≤ k = ${k}</div><p>This is correct because the set only ever holds numbers from the last ${k} position${k === 1 ? '' : 's'}, so the earlier ${v}, at index ${j}, must be that close.</p>`,
        });
        break;
      }
      const before = setText();
      inSet.push(v);
      r.step({
        routine: repeat('add'), recap: `${v} at index ${right} was not in the set and joined it`,
        lines: [9, 10], views: views(right, { added: true, marks: { [right]: 'cur' }, setMarks: { [inSet.length - 1]: 'cur' } }),
        html: `<p>Check <code>nums[${right}] = ${v}</code>. The set holds ${before}, so ${v} ${before === 'nothing' ? 'cannot be in it' : 'is not in it'}: no copy of ${v} sits within ${k} position${k === 1 ? '' : 's'} before index ${right}. Add ${v} to the set so later numbers can be checked against it.</p>`,
      });
    }

    if (!found) {
      r.step({
        lines: [12], views: views(null, { final: true }), done: true, answer: { label: 'Nearby duplicate', text: F },
        html: k === 0
          ? `<p><span class="no">No nearby duplicate.</span> With k = 0 two equal numbers would have to sit at the same position, which is impossible. That is why the set was emptied before every check and nothing ever matched. The answer is <code>${F}</code>.</p>`
          : `<p><span class="no">No nearby duplicate.</span> Every number was checked against the up to ${k} number${k === 1 ? '' : 's'} just before it, and none matched. Any equal numbers in the list are more than ${k} apart, so the answer is <code>${F}</code>.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'contains-duplicate-ii',
    category: 'Sliding Window',
    title: 'Contains Duplicate II',
    subtitle: 'Remember only the last k numbers',
    goal: 'Decide whether the same number appears twice within k positions of each other.',
    complexity: 'O(n) time · O(k) space',
    idea: 'Is there a number that appears twice, at most k positions apart? Comparing every pair takes about n² checks. Instead keep a set of just the last k numbers: if the next number is already in the set, its twin is close enough.',
    insight: `<span class="k">the set holds nums[left .. right-1], at most k numbers</span>
right - left &gt; k        <span class="k">→ nums[left] is too far back: remove it</span>
set has nums[right]     <span class="k">→ two equal numbers at most k apart</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean containsNearbyDuplicate(int[] nums, int k) {',
        '    Set<Integer> window = new HashSet<>();',
        '    int left = 0;',
        '    for (int right = 0; right < nums.length; right++) {',
        '        if (right - left > k) {',
        '            window.remove(nums[left]);',
        '            left++;',
        '        }',
        '        if (window.contains(nums[right])) return true;',
        '        window.add(nums[right]);',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 2, 5, 3] },
      { id: 'k', label: 'k', type: 'int', lo: 0, hi: 9, value: 3 },
    ],
    presets: [
      { label: 'found, 3 apart', values: { nums: [1, 2, 3, 4, 2, 5, 3], k: 3 } },
      { label: 'copies too far apart', values: { nums: [1, 2, 3, 1, 2, 3], k: 2 } },
      { label: 'neighbours', values: { nums: [1, 0, 1, 1], k: 1 } },
      { label: 'k = 0 (edge)', values: { nums: [4, 4, 4], k: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under right, and its new place in the set' },
      { tone: 'match', label: 'accepted: the two equal numbers at most k apart' },
      { tone: 'dim', label: 'ruled out: too far behind, removed from the set' },
      { label: 'shaded band = the numbers the set remembers' },
    ],
    answerHint: 'No duplicate found yet',
    openAt: 6,
    build,
  });
})();
