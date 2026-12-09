/* Rotate Array: reverse everything, then reverse the first k and the rest. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k: k0 }, L) {
    const arr = L('array', 'list');
    const a = nums.slice(), n = a.length;
    const k = k0 % n;
    const r = recorder(['Reverse all', 'Reverse first k', 'Reverse the rest']);
    const fixed = {};                 /* index -> 'match' once the value is in its final position */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const want = nums.map((_, i) => nums[((i - k) % n + n) % n]);   /* where everything must end up */
    const rng = (lo, hi) => (lo > hi ? 'empty' : `[${lo}..${hi}]`);

    /* c = { lo, hi, l, r, kShown } */
    const views = (c, extra) => {
      c = c || {};
      return [
        { type: 'array', label: 'original', items: nums, marks: k > 0 ? Object.fromEntries(nums.map((_, i) => [i, i >= n - k ? 'path' : undefined]).filter(e => e[1])) : {} },
        { type: 'array', label: 'nums', items: a, marks: { ...fixed, ...extra }, pointers: { l: c.l, r: c.r },
          window: c.lo != null && c.lo <= c.hi ? [c.lo, c.hi] : undefined },
        { type: 'vars', items: [['n', n], ['k', c.kRaw ? k0 : k], ['reversing', c.lo == null ? '–' : rng(c.lo, c.hi)]], hot: c.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views({ kRaw: true }),
      html: `<p><b>Goal:</b> rotate this list to the right by <b>${k0}</b> step${k0 === 1 ? '' : 's'}. One step moves every number one place right, and the last number wraps around to the front.</p>`
        + `<p><b>The plan:</b> moving everything one place, ${k0} time${k0 === 1 ? '' : 's'} over, is slow, and copying into a second ${arr} costs extra memory. Instead, reverse the whole list, then reverse its first k numbers, then reverse the rest. Three reversals, no extra ${arr}.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views({ kRaw: true }),
      html: `<p><b>Reading the picture:</b> the row <code>original</code> is the list as given and never changes${k > 0 ? `; its last ${k} number${k === 1 ? '' : 's'}, shown in purple, ${k === 1 ? 'is the one' : 'are the ones'} that must wrap around to the front` : ''}. The row <code>nums</code> is the same ${arr} being changed in place. <code>l</code> and <code>r</code> are pointers, markers on the two positions being swapped, and the shaded band is the part being reversed right now. The chips show <code>n</code> (how many numbers), <code>k</code>, and the range being reversed.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views({ hot: ['k'] }),
      html: `<p>First, cut <code>k</code> down to size. Rotating by ${n} (the length) brings every number back to where it started, so only the remainder matters. <code>%</code> gives the remainder after dividing.</p><div class="calc">k = ${k0} % ${n} = <b>${k}</b></div>`
        + (k === 0 ? `<p>The remainder is 0, so the list should end up unchanged. The code still runs its three reversals; watch them cancel out.</p>`
          : `<p>So the last ${k} number${k === 1 ? '' : 's'} (${nums.slice(n - k).join(', ')}) must end up at the front, in the same order, and the other ${n - k} must follow.</p>`),
    });

    let saidT = false, saidHow = false;
    function reverse(lo, hi, phase, callLine, intro, outro) {
      let l = lo, h = hi;
      const empty = lo >= hi;
      r.step({
        phase, lines: [callLine, 9, 10], views: views({ lo, hi, l: lo <= hi ? l : null, r: lo <= hi ? h : null, hot: ['reversing'] }),
        html: `<p>${intro}</p>` + (empty
          ? `<p>${lo > hi ? 'That range is empty' : `That range holds one number, ${a[lo]}`}, so <code>l &lt; r</code> is false at once and nothing is swapped.</p>${outro()}`
          : saidHow ? `<p><code>l</code> starts on index ${lo} and <code>r</code> on index ${hi}.</p>`
            : `<p><code>reverse</code> puts <code>l</code> on the first position of the range (${lo}) and <code>r</code> on the last (${hi}). It swaps the two numbers under them, moves both pointers one step inward, and repeats until they meet.</p>`),
      });
      if (!empty) saidHow = true;
      let first = true;
      while (l < h) {
        const x = a[l], y = a[h];
        a[l] = y; a[h] = x;
        const last = l + 1 >= h - 1;
        if (last) outroMarks();
        r.step({
          phase, routine: repeat('swap') && !first && !last, recap: `swapped ${x} and ${y}`,
          lines: [11, 12, 13, 14], views: views({ lo, hi, l, r: h }, { [l]: 'cur', [h]: 'cur' }),
          html: `<p>Swap <code>nums[${l}]</code> and <code>nums[${h}]</code>: <b>${y}</b> goes to index ${l} and <b>${x}</b> to index ${h}.${saidT ? '' : L(` The variable <code>t</code> holds ${x} for a moment so it is not lost when ${y} is written over it.`, ` Python does it in one line: <code>nums[l], nums[r] = nums[r], nums[l]</code>. The right side is read first, so ${x} is not lost when ${y} is written over it.`)}</p>`
            + (last ? `<p>Then <code>l</code> moves to ${l + 1} and <code>r</code> to ${h - 1}. ${l + 1 === h - 1 ? `They meet on the middle number, ${a[l + 1]}, which stays where it is.` : 'They have crossed.'} The range <code>[${lo}..${hi}]</code> is reversed.</p>${outro()}`
              : `<p>Then both pointers step inward: <code>l</code> to ${l + 1}, <code>r</code> to ${h - 1}.</p>`),
        });
        first = false; saidT = true;
        l++; h--;
      }
      function outroMarks() { if (phase === 1) for (let i = lo; i <= hi; i++) fixed[i] = 'match'; }
      if (empty && phase === 1) outroMarks();
    }

    reverse(0, n - 1, 0, 4,
      `Reversal 1: reverse the whole list, <code>reverse(nums, 0, ${n - 1})</code>.`,
      () => (k === 0 ? `<p>The list is now back to front.</p>`
        : `<p>The ${k} number${k === 1 ? '' : 's'} that had to wrap around (${nums.slice(n - k).join(', ')}) ${k === 1 ? 'is' : 'are'} now at the front, and the other ${n - k} are behind ${k === 1 ? 'it' : 'them'}. Both groups are in the right place but each is back to front.</p>`));
    reverse(0, k - 1, 1, 5,
      `Reversal 2: reverse the first k = ${k} number${k === 1 ? '' : 's'}, <code>reverse(nums, 0, ${k - 1})</code>${k > 1 ? `, to put ${a.slice(0, k).join(', ')} back in their original order` : ''}.`,
      () => (k === 0 ? '' : `<p><span class="eq">The first ${k} position${k === 1 ? ' is' : 's are'} final:</span> ${want.slice(0, k).join(', ')}, the same order as at the end of <code>original</code>.</p>`));
    for (let i = 0; i < k; i++) fixed[i] = 'match';
    reverse(k, n - 1, 2, 6,
      `Reversal 3: reverse the rest, <code>reverse(nums, ${k}, ${n - 1})</code>${n - k > 1 ? `, to put ${a.slice(k).join(', ')} back in their original order` : ''}.`,
      () => '');

    for (let i = 0; i < n; i++) fixed[i] = 'match';
    r.step({
      phase: 2, lines: [7], views: views({}), done: true, answer: { label: 'Rotated', text: `[${a.join(', ')}]` },
      html: `<p><span class="eq">Rotated right by ${k0}: ${a.join(', ')}.</span></p>`
        + (k === 0 ? `<p>It is correct because ${k0} is a multiple of the length ${n}, so every number must land back where it started, and reversing the whole list twice does exactly that.</p>`
          : `<p>It is correct because the first reversal carried the last ${k} number${k === 1 ? '' : 's'} to the front and the rest to the back, and the two smaller reversals undid the back-to-front order inside each group. Nothing was copied to a second ${arr}.</p>`),
    });
    return r.finish();
  }

  const idea = (an, arr) => `Rotate ${an} to the right by k steps, in place. Shifting by one place k times costs n × k moves, and a second ${arr} costs extra memory. Reversing the whole ${arr} puts the last k numbers at the front (backwards); reversing the first k and then the rest puts each group back in order.`;

  AlgoLab.register({
    id: 'rotate-array',
    category: 'Two Pointers',
    title: 'Rotate Array',
    subtitle: both('Three reversals, no extra array', 'Three reversals, no extra list'),
    goal: 'Shift every number in a list k places to the right, with the ones that fall off the end wrapping around to the front.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('an array', 'array'), idea('a list', 'list')),
    insight: `<span class="k">k = k % n, then three in-place reversals</span>
reverse [0 .. n-1]   <span class="k">last k numbers come to the front, all backwards</span>
reverse [0 .. k-1]   <span class="k">front group back in order</span>
reverse [k .. n-1]   <span class="k">back group back in order</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static void rotate(int[] nums, int k) {',
        '    int n = nums.length;',
        '    k = k % n;',
        '    reverse(nums, 0, n - 1);',
        '    reverse(nums, 0, k - 1);',
        '    reverse(nums, k, n - 1);',
        '}',
        '',
        'static void reverse(int[] nums, int l, int r) {',
        '    while (l < r) {',
        '        int t = nums[l];',
        '        nums[l] = nums[r];',
        '        nums[r] = t;',
        '        l++; r--;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 9)', type: 'ints', max: 9, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5, 6, 7] },
      { id: 'k', label: 'k (steps to the right)', type: 'int', lo: 0, hi: 30, value: 3 },
    ],
    presets: [
      { label: 'classic', values: { nums: [1, 2, 3, 4, 5, 6, 7], k: 3 } },
      { label: 'k larger than n', values: { nums: [-1, -90, 3, 99], k: 6 } },
      { label: 'k = 1', values: { nums: [10, 20, 30, 40, 50, 60], k: 1 } },
      { label: 'k = n (no change)', values: { nums: [4, 8, 15, 16, 23], k: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the two numbers just swapped' },
      { tone: 'match', label: 'accepted: in its final position' },
      { tone: 'path', label: 'remembered: in the original row, the last k numbers that must wrap to the front' },
      { label: 'shaded band = the range being reversed' },
    ],
    answerHint: 'Green cells are in their final position.',
    openAt: 4,
    build,
  });
})();
