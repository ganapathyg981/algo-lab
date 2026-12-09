/* 4Sum: sort, fix two numbers with two loops, then squeeze two pointers over the rest. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, target }, L) {
    if (nums.length < 4) throw new Error('Give at least four numbers.');
    const s = nums.slice().sort((x, y) => x - y), n = s.length;
    const r = recorder(['Sort', 'Search']);
    const res = [];
    /* Pacing: each kind of pointer move is routine once it has been shown in full twice. */
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const fmt = t => `[${t.join(', ')}]`;
    const resText = () => (res.length ? res.map(fmt).join('  ') : 'none yet');
    const SUM = L('sum', 'total');   /* the variable holding the sum: sum in Java, total in Python */

    /* c = { a, b, l, r, sum, hot, raw }. Cells left of a are finished first numbers. */
    const views = (c, extra) => {
      c = c || {};
      const marks = {};
      if (c.a != null) { for (let k = 0; k < c.a && k < n; k++) marks[k] = 'done'; if (c.a < n) marks[c.a] = 'cur'; }
      if (c.b != null) marks[c.b] = 'cur';
      return [
        { type: 'array', label: c.raw ? 'nums (as given)' : 'nums (sorted)', items: c.raw ? nums : s, marks: { ...marks, ...extra },
          pointers: { a: c.a != null && c.a < n ? c.a : null, b: c.b, l: c.l, r: c.r },
          window: c.l != null && c.l <= c.r ? [c.l, c.r] : undefined },
        { type: 'vars', items: [['target', target], [SUM, c.sum ?? '–'], ['quadruplets found', resText()]], hot: c.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Goal:</b> find every group of four numbers in this list that adds up to the target, <b>${target}</b>, without listing the same four values twice.</p>`
        + `<p><b>The plan:</b> trying every group of four takes about n⁴ checks. Instead, sort the list, fix the first two numbers with two loops, and let two pointers squeeze inward over the rest to find the last two.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, with positions (indices) counted from 0. Four pointers, markers that each remember one position, sit under it: <code>a</code> and <code>b</code> are the two fixed numbers, <code>l</code> and <code>r</code> are the last two being tried. The shaded band covers the numbers still in play for <code>l</code> and <code>r</code>, and grey cells are first numbers that are finished. The chips show <code>target</code>, the <code>${SUM}</code> of the four marked numbers, and the quadruplets (groups of four) found so far.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3, 4], views: views({}),
      html: `<p>Sort the numbers from smallest to largest: ${s.join(', ')}. <code>n = ${n}</code> is how many there are, and <code>res</code> is the empty list that will collect the answers.</p><p>Sorted order is what makes the pointers work: moving right always gives a number at least as big, moving left one at least as small. It also puts equal numbers side by side, so repeats are easy to skip.</p>`,
    });

    let saidB = false, saidLong = false;
    for (let a = 0; a < n - 3; a++) {
      if (a > 0 && s[a] === s[a - 1]) {
        r.step({
          phase: 1, lines: [5, 6], views: views({ a }, { [a - 1]: 'read' }),
          html: `<p><code>nums[${a}]</code> = <b>${s[a]}</b> is the same value as the first number just finished, <code>nums[${a - 1}]</code>. It would find the same quadruplets again, so <code>continue</code> skips it and moves on to the next <code>a</code>.</p>`,
        });
        continue;
      }
      r.step({
        phase: 1, lines: [5], views: views({ a }),
        html: `<p>Fix the first number: <code>nums[${a}]</code> = <b>${s[a]}</b>. The other three are looked for only to its right, because any quadruplet using a number further left was already found when that number was the first one.</p>`,
      });
      for (let b = a + 1; b < n - 2; b++) {
        if (b > a + 1 && s[b] === s[b - 1]) {
          r.step({
            phase: 1, lines: [7, 8], views: views({ a, b }, { [b - 1]: 'read' }),
            html: `<p><code>nums[${b}]</code> = <b>${s[b]}</b> is the same value as the second number just finished, <code>nums[${b - 1}]</code>. With first number ${s[a]} it would repeat the same quadruplets, so <code>continue</code> skips it.</p>`,
          });
          continue;
        }
        let l = b + 1, hi = n - 1;
        const need = target - s[a] - s[b];
        r.step({
          phase: 1, lines: [7, 9], views: views({ a, b, l, r: hi }),
          html: `<p>Fix the second number: <code>nums[${b}]</code> = <b>${s[b]}</b>. With first number ${s[a]}, the last two must add up to ${target} − ${s[a] < 0 ? `(${s[a]})` : s[a]} − ${s[b] < 0 ? `(${s[b]})` : s[b]} = <b>${need}</b>.</p>`
            + (saidB ? `<p><code>l = ${l}</code> and <code>r = ${hi}</code> start at the two ends of what is right of <code>b</code>.</p>`
              : `<p><code>l</code> starts just right of <code>b</code> on the smallest candidate, and <code>r</code> at the end on the largest. From here it is the Two Sum squeeze: one of the two pointers moves inward after every check.</p>`),
        });
        saidB = true;
        while (l < hi) {
          const sum = s[a] + s[b] + s[l] + s[hi];
          const calc = `${s[a]} + ${s[b]} + ${s[l]} + ${s[hi]} = ${sum}`;
          const longNote = saidLong ? '' : L(`<p><code>long</code> is a whole-number type with more room than <code>int</code>. Four large <code>int</code> values added together could overflow an <code>int</code>, so the sum is kept in a <code>long</code>.</p>`,
            `<p>A Python whole number (an <code>int</code>) has no size limit. Four large numbers can be added together and the sum never overflows, so it needs no special type.</p>`);
          saidLong = true;
          const line = `<div class="calc">${SUM} = ${s[a]} + ${s[b]} + ${s[l]} + ${s[hi]} = <b>${sum}</b>, target = ${target}</div>`;
          if (sum < target) {
            const over = l + 1 >= hi;
            r.step({
              phase: 1, routine: repeat('small') && !longNote, recap: `${calc} was below ${target}, l moved right to index ${l + 1}`,
              lines: [10, 11, 12], views: views({ a, b, l, r: hi, sum: calc, hot: [SUM] }, { [l]: 'read', [hi]: 'read' }),
              html: `<p>Add the four marked numbers.</p>${line}${longNote}<p><span class="rd">${sum} is below ${target}, too small.</span> ${s[l]} was tried with ${s[hi]}, the largest number still in play, and that was not enough, so ${s[l]} cannot work with ${s[a]} and ${s[b]}. Next, <code>l</code> moves right to index ${l + 1}.${over ? ` That puts <code>l</code> on <code>r</code>, so no pair is left and this round is over.` : ''}</p>`,
            });
            l++;
          } else if (sum > target) {
            const over = l >= hi - 1;
            r.step({
              phase: 1, routine: repeat('big') && !longNote, recap: `${calc} was above ${target}, r moved left to index ${hi - 1}`,
              lines: [10, 11, 13], views: views({ a, b, l, r: hi, sum: calc, hot: [SUM] }, { [l]: 'read', [hi]: 'read' }),
              html: `<p>Add the four marked numbers.</p>${line}${longNote}<p><span class="rd">${sum} is above ${target}, too big.</span> ${s[hi]} was tried with ${s[l]}, the smallest number still in play, and that was already too much, so ${s[hi]} cannot work with ${s[a]} and ${s[b]}. Next, <code>r</code> moves left to index ${hi - 1}.${over ? ` That puts <code>r</code> on <code>l</code>, so no pair is left and this round is over.` : ''}</p>`,
            });
            hi--;
          } else {
            res.push([s[a], s[b], s[l], s[hi]]);
            r.step({
              phase: 1, lines: [10, 11, 14, 15], views: views({ a, b, l, r: hi, sum: calc, hot: [SUM, 'quadruplets found'] }, { [a]: 'match', [b]: 'match', [l]: 'match', [hi]: 'match' }),
              answer: { label: 'Quadruplets', text: res.map(fmt).join(' ') },
              html: `<p>Add the four marked numbers.</p>${line}${longNote}<p><span class="eq">Exactly the target.</span> Add the quadruplet ${fmt([s[a], s[b], s[l], s[hi]])} to <code>res</code>.</p>`,
            });
            const fl = l, fr = hi;
            l++; hi--;
            let skipped = 0;
            while (l < hi && s[l] === s[l - 1]) { l++; skipped++; }
            const over = l >= hi;
            r.step({
              phase: 1, routine: skipped === 0 && repeat('after'), recap: `after the quadruplet, l moved to index ${l} and r to index ${hi}`,
              lines: skipped ? [16, 17] : [16], views: views({ a, b, l: l <= hi ? l : null, r: l <= hi ? hi : null }, { [fl]: 'match', [fr]: 'match' }),
              html: `<p>Both of the last two are used up: with ${s[a]} and ${s[b]} fixed, ${s[fl]} can only pair with ${s[fr]}. So both pointers move inward, <code>l</code> to index ${fl + 1} and <code>r</code> to index ${hi}.</p>`
                + (skipped ? `<p>The value under <code>l</code> was ${s[fl]} again, the same as the number just used. It would only repeat a quadruplet, so ${L('line 17 keeps', 'the inner <code>while</code> loop keeps')} moving <code>l</code> right past ${skipped === 1 ? 'that copy' : `those ${skipped} copies`}, to index ${l}.</p>` : '')
                + (over ? `<p>${l > hi ? 'The pointers have crossed' : 'The pointers have met'}, so no pair is left and this round is over.</p>` : ''),
            });
          }
        }
      }
    }
    r.step({
      phase: 1, lines: [22], views: views({ a: n }), done: true,
      answer: { label: 'Quadruplets', text: res.length ? res.map(fmt).join(' ') : 'none' },
      html: (res.length
        ? `<p><span class="eq">Done: ${res.length} quadruplet${res.length === 1 ? '' : 's'} add${res.length === 1 ? 's' : ''} up to ${target}:</span> ${res.map(fmt).join(', ')}.</p>`
        : `<p><span class="no">Done: no four numbers here add up to ${target}.</span></p>`)
        + `<p>This is complete because every different pair of first two numbers was tried, and for each pair a pointer only moved past a number after showing it could not work.</p>`,
    });
    return r.finish();
  }

  const insight = (inc, dec, sum) => `<span class="k">for each fixed pair nums[a], nums[b], the last two live in [l, r]</span>
${sum} &lt; target   <span class="k">→ nums[l] is too small even with the largest: ${inc}</span>
${sum} &gt; target   <span class="k">→ nums[r] is too big even with the smallest: ${dec}</span>
${sum} == target  <span class="k">→ record it, move both, skip equal values</span>`;

  AlgoLab.register({
    id: '4sum',
    category: 'Two Pointers',
    title: '4Sum',
    subtitle: 'Sort, fix two numbers, squeeze two pointers',
    goal: 'Find every group of four numbers in a list that adds up to a target, with no group listed twice.',
    complexity: 'O(n³) time · O(1) extra space besides the sort',
    idea: 'Find all unique quadruplets that sum to the target. Checking every group of four takes n⁴ steps. After sorting, two loops fix the first two numbers and the last two become a Two Sum on a sorted list, which two pointers solve in one pass. Equal neighbours are skipped so no quadruplet repeats.',
    insight: both(insight('l++', 'r--', 'sum'), insight('l += 1', 'r -= 1', 'total')),
    code: {
      lang: 'Java',
      lines: [
        'static List<List<Integer>> fourSum(int[] nums, int target) {',
        '    Arrays.sort(nums);',
        '    List<List<Integer>> res = new ArrayList<>();',
        '    int n = nums.length;',
        '    for (int a = 0; a < n - 3; a++) {',
        '        if (a > 0 && nums[a] == nums[a - 1]) continue;',
        '        for (int b = a + 1; b < n - 2; b++) {',
        '            if (b > a + 1 && nums[b] == nums[b - 1]) continue;',
        '            int l = b + 1, r = n - 1;',
        '            while (l < r) {',
        '                long sum = (long) nums[a] + nums[b] + nums[l] + nums[r];',
        '                if (sum < target) l++;',
        '                else if (sum > target) r--;',
        '                else {',
        '                    res.add(Arrays.asList(nums[a], nums[b], nums[l], nums[r]));',
        '                    l++; r--;',
        '                    while (l < r && nums[l] == nums[l - 1]) l++;',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (4 to 7, sorted for you)', type: 'ints', max: 7, min: 4, lo: -9, hi: 9, value: [1, 0, -1, 0, -2, 2] },
      { id: 'target', label: 'target', type: 'int', lo: -36, hi: 36, value: 0 },
    ],
    presets: [
      { label: 'classic', values: { nums: [1, 0, -1, 0, -2, 2], target: 0 } },
      { label: 'all equal', values: { nums: [2, 2, 2, 2, 2], target: 8 } },
      { label: 'seven numbers', values: { nums: [-3, -1, 0, 2, 4, 5, 1], target: 2 } },
      { label: 'no quadruplet', values: { nums: [1, 2, 3, 4, 5], target: 20 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the two fixed numbers, nums[a] and nums[b]' },
      { tone: 'read', label: 'comparing: the last two being added to them (or the equal neighbour that causes a skip)' },
      { tone: 'match', label: 'accepted: a quadruplet that adds up to the target' },
      { tone: 'done', label: 'finished: first numbers already tried' },
      { label: 'shaded band = numbers still in play for l and r' },
    ],
    answerHint: 'No quadruplet found yet',
    openAt: 5,
    build,
  });
})();
