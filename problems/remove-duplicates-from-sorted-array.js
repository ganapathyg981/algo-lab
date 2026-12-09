/* Remove Duplicates from Sorted Array: a reader pointer i and a writer pointer k. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice().sort((x, y) => x - y);   /* the algorithm needs sorted input */
    const n = a.length;
    const r = recorder(['Scan and pack']);
    let k = 1, i = null;

    const views = (extra, hot, fin) => {
      const marks = {};
      for (let x = 0; x < k; x++) marks[x] = 'match';            /* the unique numbers kept so far */
      if (fin) for (let x = k; x < n; x++) marks[x] = 'dim';
      return [
        { type: 'array', label: 'nums (sorted, indices from 0)', items: a, marks: { ...marks, ...extra }, pointers: { k, i } },
        { type: 'vars', items: { k, i: i == null ? '–' : i }, hot: hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> keep one copy of each different number, packed at the front of this same ${L('array', 'list')}, and return <code>k</code>, how many there are. The list is sorted, so equal numbers always sit next to each other.</p>`
        + `<p><b>The plan:</b> deleting each duplicate by sliding everything after it one place left is slow (a whole slide per duplicate). The trick: read every number once, and whenever it differs from the number just before it, it is new, so copy it to the next free place at the front.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. Green cells are the unique numbers kept so far; the first number, ${a[0]}, is always kept. <code>k</code> is a pointer, a marker that remembers one position: the slot where the next new number will be written, which is also the count of numbers kept (${k} so far). A second pointer <code>i</code>, the reader, will appear at index 1 and visit every number. The chips show <code>k</code> and <code>i</code> as numbers.</p>`,
    });

    const seen = { dup: 0, self: 0, move: 0 };
    for (i = 1; i < n; i++) {
      const isNew = a[i] !== a[i - 1];
      const kind = !isNew ? 'dup' : k === i ? 'self' : 'move';
      seen[kind]++;
      const routine = seen[kind] > 2;
      const v = a[i], prev = a[i - 1];
      r.step({
        lines: [3, 4], views: views({ [i]: 'cur', [i - 1]: 'read' }, ['i']), routine,
        recap: routine ? (isNew ? `${v} at index ${i} differs from ${prev}: new` : `${v} at index ${i} is a duplicate: skipped`) : undefined,
        html: `<p>The reader is at <code>i = ${i}</code>. Compare this number with the one just before it${i === 1 ? ' (<code>!=</code> means "is not equal to")' : ''}.</p>`
          + `<div class="calc">nums[${i}] = <b>${v}</b>, nums[${i - 1}] = <b>${prev}</b></div>`
          + (isNew
            ? `<p><span class="eq">${v} differs from ${prev}.</span> In a sorted list that means ${v} has not appeared before: it is a new number.</p>`
            : `<p><span class="rd">They are equal.</span> ${v} was already kept when it first appeared, so this copy is a duplicate. Nothing is written and <code>k</code> stays ${k}.</p>`),
      });
      if (!isNew) continue;
      const K = k, old = a[k];
      a[k] = v; k++;
      const how = K === i
        ? `<code>k</code> and <code>i</code> are on the same cell, so ${v} is copied onto itself and the row looks unchanged.`
        : `Slot ${K} held ${old}, a value that is no longer needed (a duplicate, or a number already copied forward), so overwriting it loses nothing.`;
      r.step({
        lines: [5, 6], views: views(K === i ? null : { [i]: 'cur' }, ['k']), routine,
        recap: routine ? `kept ${v}: written to index ${K}, k = ${k}` : undefined,
        html: `<p>Write the new number into the next free front slot, then move <code>k</code> one step right.</p>`
          + `<div class="calc">nums[${K}] = nums[${i}] = <b>${v}</b>, k = ${K} + 1 = <b>${k}</b></div><p>${how}</p>`,
      });
    }
    i = null;
    const kept = a.slice(0, k);
    r.step({
      lines: [3, 9], views: views(null, ['k'], true), done: true,
      answer: { label: 'k', text: `${k} (nums starts with [${kept.join(', ')}])` },
      html: `<p>${n === 1 ? 'There is only one number, so the loop never runs.' : 'The reader has passed the last number, so the loop ends.'} Return <code>k = ${k}</code>.</p>`
        + `<p><span class="eq">The first ${k} cell${k === 1 ? '' : 's'} hold${k === 1 ? 's' : ''} [${kept.join(', ')}].</span> It is correct because a number was copied forward exactly when it differed from its left neighbour, which in a sorted list happens once per distinct value. ${k < n ? 'The faded cells after them are leftovers that the caller ignores.' : ''}</p>`,
    });
    return r.finish();
  }

  const insight = inc => `<span class="k">invariant: nums[0 .. k-1] holds each distinct number seen so far, once</span>
nums[i] != nums[i-1]   <span class="k">→ new: nums[k] = nums[i], ${inc}</span>
nums[i] == nums[i-1]   <span class="k">→ duplicate: skip</span>`;

  AlgoLab.register({
    id: 'remove-duplicates-from-sorted-array',
    category: 'Two Pointers',
    title: 'Remove Duplicates From Sorted Array',
    subtitle: 'A reader pointer and a writer pointer',
    goal: 'Keep one copy of each number at the front of a sorted list and count how many different numbers there are.',
    complexity: 'O(n) time · O(1) space',
    idea: 'In a sorted array, equal numbers are neighbours. Deleting duplicates one by one means shifting the rest of the array each time. Instead a reader pointer i visits every number, and a writer pointer k marks where the next new number goes: a number is new exactly when it differs from the one before it.',
    insight: both(insight('k++'), insight('k += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int removeDuplicates(int[] nums) {',
        '    int k = 1;',
        '    for (int i = 1; i < nums.length; i++) {',
        '        if (nums[i] != nums[i - 1]) {',
        '            nums[k] = nums[i];',
        '            k++;',
        '        }',
        '    }',
        '    return k;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (sorted for you, 1 to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] },
    ],
    presets: [
      { label: 'classic', values: { nums: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] } },
      { label: 'no duplicates', values: { nums: [1, 2, 3, 4] } },
      { label: 'all the same', values: { nums: [7, 7, 7, 7] } },
      { label: 'one number', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number under the reader i' },
      { tone: 'read', label: 'comparing: the number just before it' },
      { tone: 'match', label: 'accepted: unique numbers kept at the front' },
      { tone: 'dim', label: 'ruled out: leftovers after the first k cells' },
    ],
    answerHint: 'k not known yet',
    openAt: 4,
    build,
  });
})();
