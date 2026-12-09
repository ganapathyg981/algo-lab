/* 3Sum: sort, fix the first number, then squeeze two pointers over the rest. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    if (nums.length < 3) throw new Error('Give at least three numbers.');
    const a = nums.slice().sort((x, y) => x - y), n = a.length;
    const r = recorder(['Sort', 'Search']);
    const res = [];
    /* Pacing: a "too small" / "too big" move is routine once that kind has been shown in full twice. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const fmt = t => `[${t.join(', ')}]`;
    const resText = () => (res.length ? res.map(fmt).join('  ') : 'none yet');
    const SUM = L('sum', 'total');   /* the variable holding the sum: sum in Java, total in Python */

    /* c = { i, l, r, sum, hot, raw }; any field may be missing. Cells left of i are finished first numbers. */
    const views = (c, extra) => {
      c = c || {};
      const marks = {};
      if (c.i != null) { for (let k = 0; k < c.i && k < n; k++) marks[k] = 'done'; if (c.i < n) marks[c.i] = 'cur'; }
      return [
        { type: 'array', label: c.raw ? 'nums (as given)' : 'nums (sorted)', items: c.raw ? nums : a, marks: { ...marks, ...extra },
          pointers: { i: c.i != null && c.i < n ? c.i : null, l: c.l, r: c.r },
          window: c.l != null && c.l <= c.r ? [c.l, c.r] : undefined },
        { type: 'vars', items: [[SUM, c.sum ?? '–'], ['triplets found', resText()]], hot: c.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Goal:</b> find every group of three numbers in this list that adds up to <b>0</b>, without listing the same three values twice.</p>`
        + `<p><b>The plan:</b> trying every group of three takes about n³ checks. Instead, sort the list, fix one number, and let two pointers squeeze inward over the rest to find the two partners that cancel it.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. <code>i</code>, <code>l</code> and <code>r</code> are pointers, markers that each remember one position: <code>i</code> is the fixed first number, <code>l</code> and <code>r</code> are the two partners being tried. The shaded band covers the numbers still in play as partners, and grey cells are first numbers that are finished. The chips show <code>${SUM}</code> of the three marked numbers and the triplets (groups of three) found so far.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views({}),
      html: `<p>Sort the numbers from smallest to largest: ${a.join(', ')}.</p><p>Sorted order is what makes the pointers work: moving right always gives a number that is at least as big, moving left one that is at least as small. It also puts equal numbers side by side, so repeats are easy to skip. <code>res</code> is the empty list that will collect the answers.</p>`,
    });

    let saidFix = false, stopped = false;
    for (let i = 0; i < n - 2; i++) {
      if (a[i] > 0) {
        stopped = true;
        r.step({
          phase: 1, lines: [4, 5], views: views({ i }),
          html: `<p>The next first number is <code>nums[${i}]</code> = <b>${a[i]}</b>, which is positive. The list is sorted, so everything to its right is positive too, and three positive numbers can never add up to 0. <code>break</code> leaves the loop.</p>`,
        });
        break;
      }
      if (i > 0 && a[i] === a[i - 1]) {
        r.step({
          phase: 1, lines: [4, 6], views: views({ i }, { [i - 1]: 'read' }),
          html: `<p><code>nums[${i}]</code> = <b>${a[i]}</b> is the same value as the first number just finished, <code>nums[${i - 1}]</code>. It would find the same triplets again, so <code>continue</code> skips it and moves on to the next <code>i</code>.</p>`,
        });
        continue;
      }
      let l = i + 1, hi = n - 1;
      r.step({
        phase: 1, lines: [4, 7], views: views({ i, l, r: hi }),
        html: `<p>Fix the first number: <code>nums[${i}]</code> = <b>${a[i]}</b>. The other two must add up to <b>${-a[i]}</b> to cancel it.</p>`
          + (saidFix ? `<p><code>l = ${l}</code> and <code>r = ${hi}</code> start at the two ends of what is right of <code>i</code>.</p>`
            : `<p>Partners are only looked for to the right of <code>i</code>, because any triplet using a number further left was already found when that number was the first one. <code>l</code> starts just right of <code>i</code> on the smallest candidate, <code>r</code> at the end on the largest.</p>`),
      });
      saidFix = true;
      while (l < hi) {
        const sum = a[i] + a[l] + a[hi];
        const calc = `${a[i]} + ${a[l]} + ${a[hi]} = ${sum}`;
        const line = `<div class="calc">${SUM} = nums[${i}] + nums[${l}] + nums[${hi}] = ${a[i]} + ${a[l]} + ${a[hi]} = <b>${sum}</b></div>`;
        if (sum < 0) {
          const over = l + 1 >= hi;
          r.step({
            phase: 1, routine: repeat('small'), recap: `${calc} was too small, l moved right to index ${l + 1}`,
            lines: [8, 9, 10], views: views({ i, l, r: hi, sum: calc, hot: [SUM] }, { [l]: 'read', [hi]: 'read' }),
            html: `<p>Add the three marked numbers.</p>${line}<p><span class="rd">${sum} is below 0, too small.</span> ${a[l]} was tried with ${a[hi]}, the largest partner still in play, and that was not enough, so ${a[l]} cannot work with ${a[i]}. Next, <code>l</code> moves right to index ${l + 1}.${over ? ` That puts <code>l</code> on <code>r</code>, so no pair is left and this round for ${a[i]} is over.` : ''}</p>`,
          });
          l++;
        } else if (sum > 0) {
          const over = l >= hi - 1;
          r.step({
            phase: 1, routine: repeat('big'), recap: `${calc} was too big, r moved left to index ${hi - 1}`,
            lines: [8, 9, 11], views: views({ i, l, r: hi, sum: calc, hot: [SUM] }, { [l]: 'read', [hi]: 'read' }),
            html: `<p>Add the three marked numbers.</p>${line}<p><span class="rd">${sum} is above 0, too big.</span> ${a[hi]} was tried with ${a[l]}, the smallest partner still in play, and that was already too much, so ${a[hi]} cannot work with ${a[i]}. Next, <code>r</code> moves left to index ${hi - 1}.${over ? ` That puts <code>r</code> on <code>l</code>, so no pair is left and this round for ${a[i]} is over.` : ''}</p>`,
          });
          hi--;
        } else {
          res.push([a[i], a[l], a[hi]]);
          r.step({
            phase: 1, lines: [8, 9, 12, 13], views: views({ i, l, r: hi, sum: calc, hot: [SUM, 'triplets found'] }, { [i]: 'match', [l]: 'match', [hi]: 'match' }),
            answer: { label: 'Triplets', text: res.map(fmt).join(' ') },
            html: `<p>Add the three marked numbers.</p>${line}<p><span class="eq">Exactly 0.</span> Add the triplet ${fmt([a[i], a[l], a[hi]])} to <code>res</code>.</p>`,
          });
          const fl = l, fr = hi;
          l++; hi--;
          let skipped = 0;
          while (l < hi && a[l] === a[l - 1]) { l++; skipped++; }
          const over = l >= hi;
          r.step({
            phase: 1, routine: skipped === 0 && repeat('after'), recap: `after the triplet, l moved to index ${l} and r to index ${hi}`,
            lines: skipped ? [14, 15] : [14], views: views({ i, l: l <= hi ? l : null, r: l <= hi ? hi : null }, { [fl]: 'match', [fr]: 'match' }),
            html: `<p>Both partners are used up: ${a[fl]} can only pair with ${a[fr]} here, so both pointers move inward, <code>l</code> to index ${fl + 1} and <code>r</code> to index ${hi}.</p>`
              + (skipped ? `<p>The value under <code>l</code> was ${a[fl]} again, the same as the partner just used. It would only repeat a triplet, so ${L('line 15 keeps', 'the inner <code>while</code> loop keeps')} moving <code>l</code> right past ${skipped === 1 ? 'that copy' : `those ${skipped} copies`}, to index ${l}.</p>` : '')
              + (over ? `<p>${l > hi ? 'The pointers have crossed' : 'The pointers have met'}, so no pair is left and this round for ${a[i]} is over.</p>` : ''),
          });
        }
      }
    }
    r.step({
      phase: 1, lines: [19], views: views({ i: n }), done: true,
      answer: { label: 'Triplets', text: res.length ? res.map(fmt).join(' ') : 'none' },
      html: (res.length
        ? `<p><span class="eq">Done: ${res.length} triplet${res.length === 1 ? '' : 's'} add${res.length === 1 ? 's' : ''} up to 0:</span> ${res.map(fmt).join(', ')}.</p>`
        : `<p><span class="no">Done: no three numbers here add up to 0.</span></p>`)
        + `<p>This is complete because every ${stopped ? 'first number that could work' : 'possible first number'} was tried, and for each one a pointer only moved past a partner after showing it could not work.</p>`,
    });
    return r.finish();
  }

  const insight = (inc, dec, sum) => `<span class="k">for each first number nums[i], partners live in [l, r] to its right</span>
${sum} &lt; 0   <span class="k">→ nums[l] is too small even with the largest: ${inc}</span>
${sum} &gt; 0   <span class="k">→ nums[r] is too big even with the smallest: ${dec}</span>
${sum} == 0  <span class="k">→ record it, move both, skip equal values</span>`;

  AlgoLab.register({
    id: '3sum',
    category: 'Two Pointers',
    title: '3Sum',
    subtitle: 'Sort, fix one number, squeeze two pointers',
    goal: 'Find every group of three numbers in a list that adds up to zero, with no group listed twice.',
    complexity: 'O(n²) time · O(1) extra space besides the sort',
    idea: 'Find all unique triplets that sum to 0. Checking every group of three takes n³ steps. After sorting, fix the first number and the other two become a Two Sum on a sorted list, which two pointers solve in one pass. Equal neighbours are skipped so no triplet repeats.',
    insight: both(insight('l++', 'r--', 'sum'), insight('l += 1', 'r -= 1', 'total')),
    code: {
      lang: 'Java',
      lines: [
        'static List<List<Integer>> threeSum(int[] nums) {',
        '    Arrays.sort(nums);',
        '    List<List<Integer>> res = new ArrayList<>();',
        '    for (int i = 0; i < nums.length - 2; i++) {',
        '        if (nums[i] > 0) break;',
        '        if (i > 0 && nums[i] == nums[i - 1]) continue;',
        '        int l = i + 1, r = nums.length - 1;',
        '        while (l < r) {',
        '            int sum = nums[i] + nums[l] + nums[r];',
        '            if (sum < 0) l++;',
        '            else if (sum > 0) r--;',
        '            else {',
        '                res.add(Arrays.asList(nums[i], nums[l], nums[r]));',
        '                l++; r--;',
        '                while (l < r && nums[l] == nums[l - 1]) l++;',
        '            }',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (3 to 8, sorted for you)', type: 'ints', max: 8, min: 3, lo: -9, hi: 9, value: [-1, 0, 1, 2, -1, -4] },
    ],
    presets: [
      { label: 'classic', values: { nums: [-1, 0, 1, 2, -1, -4] } },
      { label: 'many repeats', values: { nums: [-2, 0, 0, 2, 2, -2, 1, -1] } },
      { label: 'all zeros', values: { nums: [0, 0, 0, 0] } },
      { label: 'no triplet', values: { nums: [1, 2, -2, -1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the fixed first number, nums[i]' },
      { tone: 'read', label: 'comparing: the two partners being added to it (or the equal neighbour that causes a skip)' },
      { tone: 'match', label: 'accepted: a triplet that adds up to 0' },
      { tone: 'done', label: 'finished: first numbers already tried' },
      { label: 'shaded band = partners still in play for this first number' },
    ],
    answerHint: 'No triplet found yet',
    openAt: 4,
    build,
  });
})();
