/* First Missing Positive: cyclic placement. Value v belongs at index v - 1; swap until every value that has a home is home. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Send each value home', 'Find the first wrong slot']);
    const want = a.map((_, j) => j + 1);
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let swaps = 0;

    const views = (o = {}) => {
      const m = {};
      a.forEach((v, j) => { if (v === j + 1) m[j] = 'match'; });
      Object.assign(m, o.marks);
      const wm = {};
      if (o.wantMarks) Object.assign(wm, o.wantMarks);
      return [
        { type: 'array', label: 'nums (rearranged in place)', items: a, marks: m, pointers: { i: o.i ?? null, home: o.home ?? null } },
        { type: 'array', label: 'the value each slot should hold: index + 1', items: want, marks: wm, showIndex: false },
        { type: 'vars', items: { n, i: o.i ?? '–', 'nums[i]': o.i == null ? '–' : a[o.i], home: o.homeChip ?? '–', swaps }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the smallest positive whole number (1, 2, 3, ...) that is <b>not</b> in this list of ${n}, using no extra memory.</p>`
        + `<p><b>The plan:</b> sorting is too slow and a hash set needs extra memory. The trick: the answer must be between 1 and ${n + 1}, so use the list itself as the storage. Move each value v to slot v - 1 (1 to slot 0, 2 to slot 1, ...). Then the first slot holding the wrong value names the missing number.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list, with positions (indices) counted from 0. The row under it shows what each slot should hold when everything is in place: slot 0 wants 1, slot 1 wants 2, and so on. A green cell is already "home". The pointer <code>i</code> marks the slot being worked on, and <code>home</code> marks the slot where the value under <code>i</code> belongs. The chips show <code>n</code> (the length), <code>i</code>, the value there, <code>home</code>, and the number of <code>swaps</code> made.</p>`,
    });

    let firstSwap = true, firstJunk = true, firstDup = true, firstHome = true, secondSwapAtSameI = false;
    for (let i = 0; i < n; i++) {
      let swapsHere = 0;
      for (;;) {
        const v = a[i];
        if (v < 1 || v > n) {
          r.step({
            routine: repeat('junk') && swapsHere === 0, recap: `${v} at index ${i} has no home slot (not in 1..${n}), left in place`,
            lines: [3, 4], views: views({ i, marks: { [i]: 'dim' }, hot: ['nums[i]'] }),
            html: `<p>Slot ${i} holds <b>${v}</b>. Only the values 1 to ${n} have a home slot, and ${v} is ${v < 1 ? 'smaller than 1' : `larger than ${n}`}. It has nowhere to go, so leave it and move on.</p>`
              + (firstJunk ? `<p>Why ignoring it is safe: a list of ${n} numbers can hold 1 to ${n} at best. If any slot is wasted on a value like ${v}, some number from 1 to ${n} must be missing, and that is the answer.</p>` : ''),
          });
          firstJunk = false;
          break;
        }
        const home = v - 1;
        if (home === i) {
          r.step({
            routine: repeat('home') && swapsHere === 0, recap: `${v} at index ${i} was already home`,
            lines: [3, 4, 5], views: views({ i, home, homeChip: home, wantMarks: { [i]: 'read' }, hot: ['nums[i]'] }),
            html: `<p>Slot ${i} holds <b>${v}</b>, and ${v} belongs at index ${v} - 1 = ${home}. ${swapsHere ? `The value that just arrived is home too` : `It is already home`}, so there is nothing to do. Move on.</p>`
              + (firstHome ? `<p>In the code this is the test <code>nums[nums[i] - 1] != nums[i]</code> failing: the home slot already holds this very value.</p>` : ''),
          });
          firstHome = false;
          break;
        }
        if (a[home] === v) {
          r.step({
            routine: repeat('dup') && swapsHere === 0, recap: `${v} at index ${i} is a repeat: its home slot ${home} already holds ${v}`,
            lines: [3, 4, 5], views: views({ i, home, homeChip: home, marks: { [i]: 'dim', [home]: 'read' }, hot: ['nums[i]'] }),
            html: `<p>Slot ${i} holds <b>${v}</b>, which belongs at index ${home}. But slot ${home} already holds a ${v}. This one is a repeat, so leave it and move on.</p>`
              + (firstDup ? `<p>Swapping two equal values would change nothing and the loop would never end. The test <code>nums[nums[i] - 1] != nums[i]</code> stops that.</p>` : ''),
          });
          firstDup = false;
          break;
        }
        const other = a[home];
        a[home] = v; a[i] = other;
        swaps++; swapsHere++;
        const again = swapsHere > 1 && !secondSwapAtSameI;
        if (again) secondSwapAtSameI = true;
        r.step({
                    lines: [4, 5, 6, 7, 8, 9], views: views({ i, home, homeChip: home, marks: { [i]: 'cur' }, hot: ['swaps', 'nums[i]'] }),
          html: `<p>Slot ${i} held <b>${v}</b>, which belongs at index ${v} - 1 = <b>${home}</b>. Slot ${home} held ${other}, so swap the two.</p><div class="calc">nums[${home}] = ${v}  (home),   nums[${i}] = ${other}</div>`
            + (firstSwap ? `<p>${L('The swap uses a spare variable <code>tmp</code> to hold one value while the other is copied over it.', 'Python swaps the two in one line: <code>nums[home], nums[i] = nums[i], nums[home]</code>. It reads both values on the right first and then writes both slots, so no spare variable is needed.')} ${v} is now home and will never move again.</p>` : '')
            + `<p>${other === i + 1 ? `${other} landed in slot ${i}, which is its own home.` : `${other} has landed under <code>i</code> and has not been looked at yet.`}`
            + (again ? ` That is why the code says <code>while</code> and not <code>if</code>: it keeps working on slot ${i} until the value there is home or has no home.` : firstSwap ? ` So <code>i</code> stays where it is and the same slot is checked again.` : '') + `</p>`,
        });
        firstSwap = false;
      }
    }

    let answer = n + 1, firstOk = true;
    for (let i = 0; i < n; i++) {
      if (a[i] !== i + 1) {
        answer = i + 1;
        r.step({
          phase: 1, lines: [12, 13], views: views({ i, marks: { [i]: 'bad' }, wantMarks: { [i]: 'match' }, hot: ['i'] }), done: true,
          answer: { label: 'First missing positive', text: answer },
          html: `<p>${i === 0 ? `Placement is finished after ${swaps} swap${swaps === 1 ? '' : 's'}. Now scan from the left. ` : ''}Slot ${i} should hold ${i + 1} but holds <span class="no">${a[i]}</span>. <span class="eq">The first missing positive is ${answer}.</span></p>`
            + `<p>This is correct because every value from 1 to ${n} that exists in the list was moved to its own slot, so ${i === 0 ? `a wrong value in slot 0 means 1 is not in the list` : `1 to ${i} are present (slots 0 to ${i - 1} are green) and ${answer} is not`}.</p>`,
        });
        return r.finish();
      }
      r.step({
        phase: 1, routine: repeat('ok'), recap: `slot ${i} holds ${i + 1} as it should`,
        lines: [12, 13], views: views({ i, wantMarks: { [i]: 'read' }, hot: ['i'] }),
        html: `<p>${firstOk ? `Placement is finished after ${swaps} swap${swaps === 1 ? '' : 's'}. Now scan from the left for the first slot that holds the wrong value. ` : ''}Slot ${i} should hold ${i + 1} and it does, so ${i + 1} is present. Keep going.</p>`,
      });
      firstOk = false;
    }
    r.step({
      phase: 1, lines: [15], views: views(), done: true, answer: { label: 'First missing positive', text: answer },
      html: `<p>Every slot holds the right value, so 1 to ${n} are all present. <span class="eq">The first missing positive is n + 1 = ${answer}.</span></p>`
        + `<p>This is correct because a list of ${n} numbers that contains all of 1 to ${n} has no room for anything else, so the next number, ${answer}, is the smallest one missing.</p>`,
    });
    return r.finish();
  }

  const idea = array => `Find the smallest missing positive number in linear time without extra memory. Sorting is n log n and a hash set costs extra space. With n numbers the answer is always between 1 and n + 1, so the ${array} itself can act as the lookup table: put value v at index v - 1 by swapping, then the first index i that does not hold i + 1 gives the answer.`;

  AlgoLab.register({
    id: 'first-missing-positive',
    category: 'Arrays & Hashing',
    title: 'First Missing Positive',
    subtitle: 'Swap each value into its own slot, then find the first wrong slot',
    goal: 'Find the smallest positive whole number that does not appear in the list.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('array'), idea('list')),
    insight: `value v belongs at index v - 1   <span class="k">(only for 1 ≤ v ≤ n)</span>
<span class="k">swap while the value under i has a home that does not hold it yet</span>
<span class="k">every swap puts one value home for good, so at most n swaps in total</span>
first i with nums[i] != i + 1    <span class="k">→ answer i + 1, else n + 1</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int firstMissingPositive(int[] nums) {',
        '    int n = nums.length;',
        '    for (int i = 0; i < n; i++) {',
        '        while (nums[i] >= 1 && nums[i] <= n',
        '                && nums[nums[i] - 1] != nums[i]) {',
        '            int home = nums[i] - 1;',
        '            int tmp = nums[home];',
        '            nums[home] = nums[i];',
        '            nums[i] = tmp;',
        '        }',
        '    }',
        '    for (int i = 0; i < n; i++) {',
        '        if (nums[i] != i + 1) return i + 1;',
        '    }',
        '    return n + 1;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 9)', type: 'ints', max: 9, min: 1, lo: -99, hi: 99, value: [3, 4, -1, 1, 7, 2, 2] },
    ],
    presets: [
      { label: 'gap in the middle', values: { nums: [3, 4, -1, 1, 7, 2, 2] } },
      { label: 'zero in the list', values: { nums: [1, 2, 0] } },
      { label: 'all too large', values: { nums: [7, 8, 9, 11, 12] } },
      { label: 'nothing missing', values: { nums: [2, 3, 4, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the value that just landed under i' },
      { tone: 'read', label: 'comparing: the slot (or wanted value) being checked' },
      { tone: 'match', label: 'accepted: a value sitting in its home slot, or the missing number' },
      { tone: 'bad', label: 'rejected: the first slot holding the wrong value' },
      { tone: 'dim', label: 'ruled out: a value with no home (not in 1..n) or a repeat' },
    ],
    answerHint: 'Not known until the scan',
    openAt: 2,
    build,
  });
})();
