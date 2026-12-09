/* Remove Element: a read pointer scans, a write pointer packs the keepers at the front. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, val }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Scan']);
    let k = 0, i = null;
    const seen = { skip: 0, same: 0, copy: 0 };     /* how often each kind of move has been shown */

    /* Kept cells 0..k-1 are green. Cells already read but not in the kept block are leftovers: dimmed. */
    const views = (extra) => {
      const marks = {};
      const upto = i == null ? 0 : i;
      for (let j = 0; j < upto; j++) marks[j] = j < k ? 'match' : 'dim';
      for (let j = 0; j < k; j++) marks[j] = 'match';
      return [
        { type: 'array', label: 'nums', items: a, marks: { ...marks, ...extra }, pointers: { i, k } },
        { type: 'vars', items: { val, i: i == null ? '–' : i, k }, hot: i == null ? [] : ['k'] },
      ];
    };
    const ans = () => ({ label: 'Kept so far (k)', text: `${k}${k ? ' → [' + a.slice(0, k).join(', ') + ']' : ''}` });

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> remove every <b>${val}</b> from this list without making a new list, and report how many numbers are left. The numbers that stay must end up at the front.</p>`
        + `<p><b>The plan:</b> deleting from the middle of ${L('an array', 'a list')} is slow, because everything after the gap must slide left each time. Instead, read the list once and copy each number that is not ${val} to the next free place at the front.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. Two pointers, markers that each remember one position, will sit under it: <code>i</code> is the cell being read, and <code>k</code> is the next free place at the front, where the next kept number is written. <code>k</code> is also the count of numbers kept so far, and it starts at 0. The chips show <code>val</code>, the value to remove, with <code>i</code> and <code>k</code> as numbers.</p>`,
    });

    for (i = 0; i < n; i++) {
      const v = a[i];
      if (v === val) {
        const routine = seen.skip >= 2; seen.skip++;
        r.step({
          routine, recap: `skipped the ${v} at index ${i}`, lines: [3, 4], views: views({ [i]: 'bad' }), answer: ans(),
          html: `<p><span class="no">nums[${i}] = ${v} is equal to val.</span> It must go, so do nothing with it: it is not copied, and <code>k</code> stays at ${k}.`
            + (seen.skip === 1 ? ` Nothing is erased. The ${v} simply gets no place in the kept block, and a later keeper may be written over it.` : '') + `</p>`
            + `<div class="calc">nums[${i}] != val ? ${v} != ${val} is <b>${L('false', 'False')}</b></div>`,
        });
        continue;
      }
      const kind = k === i ? 'same' : 'copy';
      const routine = seen[kind] >= 2; seen[kind]++;
      const over = a[k];
      a[k] = v; k++;
      if (kind === 'same') {
        r.step({
          routine, recap: `kept ${v} where it was, k = ${k}`, lines: [3, 4, 5, 6], views: views(), answer: ans(),
          html: `<p><span class="eq">nums[${i}] = ${v} is not ${val}, so it stays.</span> Write it at position <code>k</code>, then move <code>k</code> one step right.`
            + (seen.same === 1 ? ` Here <code>k</code> and <code>i</code> are the same position, so the number is written onto itself and nothing moves. That happens as long as nothing has been skipped yet.` : ` <code>k</code> and <code>i</code> were still the same position, so nothing moved.`) + `</p>`
            + `<div class="calc">nums[${k - 1}] = nums[${i}] = <b>${v}</b>, k = ${k - 1} + 1 = <b>${k}</b></div>`,
        });
      } else {
        r.step({
          routine, recap: `copied ${v} from index ${i} to index ${k - 1}, k = ${k}`, lines: [3, 4, 5, 6], views: views({ [i]: 'read' }), answer: ans(),
          html: `<p><span class="eq">nums[${i}] = ${v} is not ${val}, so it stays.</span> Copy it to position <code>k = ${k - 1}</code>, over the ${over} that was there, then move <code>k</code> one step right.`
            + (seen.copy === 1 ? ` The ${over} is safe to overwrite: it was already read, and it was either a ${val} or a keeper that has already been copied further left. The amber cell is where the copy came from. Its old value is left behind and no longer matters.` : '') + `</p>`
            + `<div class="calc">nums[${k - 1}] = nums[${i}] = <b>${v}</b>, k = ${k - 1} + 1 = <b>${k}</b></div>`,
        });
      }
    }

    i = n;
    r.step({
      lines: [9], views: views(), done: true,
      answer: { label: 'k', text: `${k}${k ? ', front of nums = [' + a.slice(0, k).join(', ') + ']' : ' (nothing is left)'}` },
      html: `<p><code>i</code> has passed the last cell, so every number was read once. <span class="eq">Return k = ${k}.</span> `
        + (k ? `The first ${k} cell${k === 1 ? '' : 's'} hold${k === 1 ? 's' : ''} the kept numbers in their original order.` : `Every number was ${val}, so nothing was kept.`)
        + ` This is correct because every number that is not ${val} was copied into the green block exactly once, and no ${val} ever was. Whatever sits after the first ${k} cell${k === 1 ? '' : 's'} is leftover and is ignored.</p>`,
    });
    return r.finish();
  }

  const idea = (a, second) => `Remove every copy of <code>val</code> from ${a} without using a second ${second}, and return how many numbers remain. Deleting each copy by sliding the rest left costs up to n moves per deletion. Instead keep two positions: <code>i</code> reads every number once, and <code>k</code> marks where the next kept number is written.`;
  const insight = inc => `<span class="k">invariant: nums[0 .. k-1] holds every keeper read so far, in order</span>
nums[i] != val   <span class="k">→ nums[k] = nums[i], ${inc}</span>
nums[i] == val   <span class="k">→ skip it, k stays</span>
<span class="k">k never passes i, so a write never destroys an unread number</span>`;

  AlgoLab.register({
    id: 'remove-element',
    category: 'Arrays & Hashing',
    title: 'Remove Element',
    subtitle: 'Read with one pointer, write with another',
    goal: 'Take every copy of one value out of a list, in place, and count what is left.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('an array', 'array'), idea('a list', 'list')),
    insight: both(insight('k++'), insight('k += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int removeElement(int[] nums, int val) {',
        '    int k = 0;',
        '    for (int i = 0; i < nums.length; i++) {',
        '        if (nums[i] != val) {',
        '            nums[k] = nums[i];',
        '            k++;',
        '        }',
        '    }',
        '    return k;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 99, value: [0, 1, 2, 2, 3, 0, 4, 2] },
      { id: 'val', label: 'val (value to remove)', type: 'int', lo: 0, hi: 99, value: 2 },
    ],
    presets: [
      { label: 'typical', values: { nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 } },
      { label: 'val at both ends', values: { nums: [3, 2, 2, 3], val: 3 } },
      { label: 'nothing to remove', values: { nums: [4, 1, 5, 9], val: 7 } },
      { label: 'everything removed', values: { nums: [6, 6, 6], val: 6 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the cell a kept number was just copied from' },
      { tone: 'match', label: 'accepted: the kept block, nums[0 .. k-1]' },
      { tone: 'bad', label: 'rejected: equal to val, not copied' },
      { tone: 'dim', label: 'ruled out: leftover cells, already read and not part of the answer' },
    ],
    answerHint: 'Nothing kept yet',
    openAt: 4,
    build,
  });
})();
