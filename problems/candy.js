/* Candy: one pass left to right, one pass right to left, then add up. */
(function () {
  const { recorder } = AlgoLab;

  function build({ ratings }, L) {
    const a = ratings.slice(), n = a.length;
    const r = recorder(['Left to right', 'Right to left', 'Add up']);
    const candies = new Array(n).fill(1);
    let filled = false;

    const views = (o = {}) => [
      { type: 'array', kind: 'bars', label: 'ratings (one bar per child)', items: a, marks: o.bars || {}, pointers: { i: o.i ?? null } },
      { type: 'array', label: 'candies', items: filled ? candies : candies.map(() => ''), marks: o.cells || {}, pointers: { i: o.i ?? null } },
      { type: 'vars', items: { n, i: o.i ?? '–', total: o.total ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> ${n} child${n > 1 ? 'ren stand' : ' stands'} in a line with ratings [${a.join(', ')}]. Every child gets at least 1 candy, and a child rated higher than the child right next to them must get more candies than that neighbour. What is the smallest total number of candies?</p>`
        + `<p><b>The plan:</b> fixing one pair of neighbours can break another pair, so patching until nothing changes can take many rounds. The trick: handle the two neighbours separately. One walk left to right makes every child right with their <i>left</i> neighbour, then one walk right to left makes them right with their <i>right</i> neighbour.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> each bar is one child and its height is the child's rating, with positions (indices) counted from 0. The row <code>candies</code> below holds how many candies each child has, lined up under the bars. The pointer <code>i</code> marks the child being looked at, and the chips show <code>n</code> (the number of children), <code>i</code> and, at the end, the <code>total</code>.</p>`,
    });

    filled = true;
    r.step({
      lines: [4], views: views({ cells: Object.fromEntries(candies.map((_, k) => [k, 'cur'])) }),
      html: `<p>${L('<code>Arrays.fill(candies, 1)</code> writes 1 into every slot.', '<code>[1] * n</code> builds a list of n ones, one slot per child.')} Everyone must get at least one candy, so this is the cheapest possible start. From now on a number is raised only when a rule forces it.</p>`,
    });

    /* ---- pass 1 ---- */
    const seen1 = { up: 0, flat: 0 };
    for (let i = 1; i < n; i++) {
      const up = a[i] > a[i - 1], kind = up ? 'up' : 'flat';
      if (up) candies[i] = candies[i - 1] + 1;
      const routine = i > 1 && seen1[kind] >= 2;
      seen1[kind]++;
      r.step({
        phase: 0, routine,
        recap: up ? `child ${i} beats the left neighbour: candies[${i}] = ${candies[i]}` : `child ${i} does not beat the left neighbour: candies[${i}] stays ${candies[i]}`,
        lines: up ? [5, 6, 7] : [5, 6],
        views: views({ i, bars: { [i]: 'cur', [i - 1]: 'read' }, cells: { [i]: 'cur', [i - 1]: 'read' } }),
        html: (i === 1 ? `<p>First walk, left to right, starting at child 1 (child 0 has no left neighbour). Each child is compared with the child on their <b>left</b>.</p>` : '')
          + `<div class="calc">ratings[${i}] = ${a[i]} ${up ? '&gt;' : a[i] === a[i - 1] ? '=' : '&lt;'} ratings[${i - 1}] = ${a[i - 1]}</div>`
          + (up
            ? `<p>Child ${i} is rated higher than child ${i - 1}, so child ${i} needs more candies. One more is the cheapest way.</p><div class="calc">candies[${i}] = candies[${i - 1}] + 1 = ${candies[i - 1]} + 1 = <b>${candies[i]}</b></div>`
            : `<p>Child ${i} is not rated higher than child ${i - 1}, so this rule asks nothing. ${a[i] === a[i - 1] ? 'Equal ratings need no extra candy. ' : ''}<code>candies[${i}]</code> stays ${candies[i]}.</p>`),
      });
    }

    /* ---- pass 2 ---- */
    const seen2 = { raise: 0, enough: 0, flat: 0 };
    for (let i = n - 2; i >= 0; i--) {
      const down = a[i] > a[i + 1];
      const before = candies[i], need = candies[i + 1] + 1;
      if (down) candies[i] = Math.max(before, need);
      const kind = !down ? 'flat' : candies[i] > before ? 'raise' : 'enough';
      const routine = i < n - 2 && seen2[kind] >= 2;
      seen2[kind]++;
      r.step({
        phase: 1, routine,
        recap: kind === 'raise' ? `child ${i} beats the right neighbour: candies[${i}] raised from ${before} to ${candies[i]}`
          : kind === 'enough' ? `child ${i} beats the right neighbour and already has enough: candies[${i}] stays ${before}`
            : `child ${i} does not beat the right neighbour: candies[${i}] stays ${before}`,
        lines: down ? [10, 11, 12, 13] : [10, 11],
        views: views({ i, bars: { [i]: 'cur', [i + 1]: 'read' }, cells: { [i]: 'cur', [i + 1]: 'read' } }),
        html: (i === n - 2 ? `<p>Every child is now right with their left neighbour. Second walk, right to left, starting at child ${n - 2} (child ${n - 1} has no right neighbour). Each child is compared with the child on their <b>right</b>.</p>` : '')
          + `<div class="calc">ratings[${i}] = ${a[i]} ${down ? '&gt;' : a[i] === a[i + 1] ? '=' : '&lt;'} ratings[${i + 1}] = ${a[i + 1]}</div>`
          + (kind === 'flat'
            ? `<p>Child ${i} is not rated higher than child ${i + 1}, so this rule asks nothing. <code>candies[${i}]</code> stays ${before}.</p>`
            : `<p>Child ${i} is rated higher than child ${i + 1}, so child ${i} needs at least one more than child ${i + 1} has: <code>need</code> = ${candies[i + 1]} + 1 = ${need}. `
              + (kind === 'raise'
                ? `Child ${i} has only ${before}, so raise it.</p>`
                : before === need ? `Child ${i} already has exactly ${before} from the first walk, so nothing changes.</p>`
                  : `Child ${i} already has ${before} from the first walk, which is more than enough. Lowering it to ${need} would break the rule with the left neighbour, so keep the larger number.</p>`)
              + `<div class="calc">candies[${i}] = max(${before}, ${need}) = <b>${candies[i]}</b></div>`),
      });
    }

    const total = candies.reduce((x, y) => x + y, 0);
    r.step({
      phase: 2, lines: [16, 17, 18], views: views({ total, cells: Object.fromEntries(candies.map((_, k) => [k, 'match'])), bars: Object.fromEntries(candies.map((_, k) => [k, 'match'])), hot: ['total'] }),
      done: true, answer: { label: 'Fewest candies', text: total },
      html: `<p>${n > 1 ? 'Both walks are done.' : 'With one child there is no neighbour to compare, so both walks do nothing.'} Add up the row: <code>${L('for (int c : candies)', 'for c in candies')}</code> visits each number in turn.</p><div class="calc">total = ${n > 1 ? candies.join(' + ') + ' = ' : ''}<b>${total}</b></div>`
        + `<p><span class="eq">The fewest candies is ${total}.</span> This is a <b>greedy</b> method: at each child it takes the choice that looks best right now (the smallest number that satisfies the neighbour) and never goes back. That is safe because every raise was forced by a rule and was the smallest raise allowed, and a raise can never break a rule already satisfied for that child. So no child holds a candy they could give up.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'candy',
    category: 'Greedy',
    title: 'Candy',
    subtitle: 'Two passes: satisfy the left neighbour, then the right',
    goal: 'Hand out the fewest candies so that every child gets at least one and a child rated higher than a neighbour gets more than that neighbour.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Each child needs at least one candy, and more than any lower-rated neighbour. Fixing violations again and again until nothing changes can take n rounds. Split the rule in two: a left-to-right pass settles every child against the left neighbour, a right-to-left pass settles the right neighbour, and taking the larger of the two needs keeps both.',
    insight: `<span class="k">start: everyone has 1</span>
left to right:  beats left neighbour   <span class="k">→ left neighbour + 1</span>
right to left:  beats right neighbour  <span class="k">→ max(own, right neighbour + 1)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int candy(int[] ratings) {',
        '    int n = ratings.length;',
        '    int[] candies = new int[n];',
        '    Arrays.fill(candies, 1);',
        '    for (int i = 1; i < n; i++) {',
        '        if (ratings[i] > ratings[i - 1]) {',
        '            candies[i] = candies[i - 1] + 1;',
        '        }',
        '    }',
        '    for (int i = n - 2; i >= 0; i--) {',
        '        if (ratings[i] > ratings[i + 1]) {',
        '            int need = candies[i + 1] + 1;',
        '            candies[i] = Math.max(candies[i], need);',
        '        }',
        '    }',
        '    int total = 0;',
        '    for (int c : candies) total += c;',
        '    return total;',
        '}',
      ],
    },
    inputs: [
      { id: 'ratings', label: 'ratings (0 to 9, up to 10 children)', type: 'ints', max: 10, min: 1, lo: 0, hi: 9, value: [1, 3, 4, 5, 3, 2, 6] },
    ],
    presets: [
      { label: 'a peak in the middle', values: { ratings: [1, 3, 4, 5, 3, 2, 6] } },
      { label: 'equal neighbours', values: { ratings: [1, 2, 2] } },
      { label: 'all downhill', values: { ratings: [5, 4, 3, 2, 1] } },
      { label: 'one child', values: { ratings: [4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: child i, whose candies may be raised' },
      { tone: 'read', label: 'comparing: the neighbour child i is checked against' },
      { tone: 'match', label: 'accepted: the final number of candies for each child' },
    ],
    answerHint: 'Not counted yet',
    openAt: 4,
    build,
  });
})();
