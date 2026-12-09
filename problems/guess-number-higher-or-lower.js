/* Guess Number Higher or Lower: binary search where the "array" is the numbers 1..n and guess() does the comparing. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n, pick }, L) {
    if (pick > n) throw new Error('pick must be between 1 and n.');
    const nums = Array.from({ length: n }, (_, i) => i + 1);
    const r = recorder(['Guess']);
    let lo = 1, hi = n;
    let saidRounding = false, saidWhy = false;
    const marks = {};
    const say = { '0': 'my number is exactly that', '1': 'my number is higher', '-1': 'my number is lower' };

    const views = (mid, res, extra) => [
      { type: 'array', label: `the numbers 1 to ${n}`, items: nums, marks: { ...marks, ...extra }, showIndex: false,
        pointers: { lo: lo - 1, hi: hi - 1, mid: mid == null ? null : mid - 1 }, window: [lo - 1, hi - 1] },
      { type: 'vars', items: [['pick (hidden from the code)', pick], ['lo', lo], ['hi', hi], ['mid', mid ?? '–'], ['guess(mid)', res ?? '–']],
        hot: mid == null ? [] : res == null ? ['mid'] : ['mid', 'guess(mid)'] },
    ];

    r.step({
      lines: [2], views: views(null, null),
      html: `<p><b>Goal:</b> I picked a number from 1 to ${n}. Find it. The code cannot see my number. It may only call <code>guess(num)</code>, a ${L('method', 'function')} the game provides, which answers <b>0</b> if <code>num</code> is my number, <b>1</b> if my number is higher than <code>num</code>, and <b>-1</b> if my number is lower.</p>`
        + `<p><b>The plan:</b> guessing 1, 2, 3, … can take ${n} calls. Instead always guess the middle of the numbers still possible: "higher" or "lower" then removes half of them at once.</p>`,
    });
    r.step({
      lines: [2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row lists every number from 1 to ${n}. <code>lo</code> and <code>hi</code> are pointers: markers on the lowest and highest number that could still be mine, and the shaded band between them is everything still possible. <code>mid</code> will mark the number being guessed. The chips show <code>lo</code>, <code>hi</code>, <code>mid</code> and what <code>guess(mid)</code> answered. The chip <code>pick</code> is my secret number, ${pick}: you can see it, the code cannot.</p>`,
    });

    for (;;) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const res = pick === mid ? 0 : pick > mid ? 1 : -1;
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      const first = !saidWhy;
      saidWhy = true;
      r.step({
        lines: [3, 4, 5], views: views(mid, res, { [mid - 1]: 'read' }),
        html: `<p>${lo === hi ? `Only ${lo} is still possible. Guess it` : `The numbers still possible are ${lo} to ${hi}. Guess the middle one`} and ask the game.</p>`
          + `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}</div><div class="calc">guess(${mid}) = <b>${res}</b>, meaning: ${say[res]}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : '')
          + (first ? L(`<p>The middle is written <code>lo + (hi - lo) / 2</code> rather than <code>(lo + hi) / 2</code> because for a very large n the sum <code>lo + hi</code> could be too big for an <code>int</code> to hold.</p>`, `<p>Adding <code>lo + hi</code> is safe however large n is: Python's integers have no upper limit, so the sum can never overflow.</p>`) : ''),
      });
      if (res === 0) {
        r.step({
          lines: [6], views: views(mid, res, { [mid - 1]: 'match' }), done: true, answer: { label: 'The number is', text: mid },
          html: `<p><span class="eq">guess(${mid}) answered 0, so my number is ${mid}.</span> Return it.</p>`
            + `<p>This is correct because the game itself confirmed the guess, and the number was always inside the band: each answer only removed numbers the game said were too low or too high.</p>`,
        });
        break;
      }
      if (res === 1) {
        for (let k = lo; k <= mid; k++) marks[k - 1] = 'dim';
        lo = mid + 1;
        r.step({
          lines: [7], views: views(mid, res, { [mid - 1]: 'read' }),
          html: `<p>The answer was 1: my number is higher than ${mid}. So ${mid} and every number below it are out: <code>lo = ${mid} + 1 = ${lo}</code>. ${lo === hi ? `Only ${lo} is left.` : `${hi - lo + 1} numbers are left, ${lo} to ${hi}.`}</p>`,
        });
      } else {
        for (let k = mid; k <= hi; k++) marks[k - 1] = 'dim';
        hi = mid - 1;
        r.step({
          lines: [7, 8], views: views(mid, res, { [mid - 1]: 'read' }),
          html: `<p>The answer was -1: my number is lower than ${mid}. So ${mid} and every number above it are out: <code>hi = ${mid} - 1 = ${hi}</code>. ${lo === hi ? `Only ${lo} is left.` : `${hi - lo + 1} numbers are left, ${lo} to ${hi}.`}</p>`,
        });
      }
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'guess-number-higher-or-lower',
    category: 'Binary Search',
    title: 'Guess Number Higher Or Lower',
    subtitle: 'Guess the middle; "higher" or "lower" removes half',
    goal: 'Find a hidden number between 1 and n when each guess is only answered with "higher", "lower" or "correct".',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A number from 1 to n is hidden, and <code>guess(num)</code> says whether the hidden number is higher, lower or equal. Guessing 1, 2, 3, … can take n calls. The numbers 1 to n are already in order, so guessing the middle lets one answer rule out half of them: this is binary search with no array at all.',
    insight: `<span class="k">invariant: the hidden number is inside [lo, hi]</span>
guess(mid) ==  1   <span class="k">→ hidden number is above mid: lo = mid + 1</span>
guess(mid) == -1   <span class="k">→ hidden number is below mid: hi = mid - 1</span>
guess(mid) ==  0   <span class="k">→ found</span>`,
    code: {
      lang: 'Java',
      lines: [
        'public int guessNumber(int n) {',
        '    int lo = 1, hi = n;',
        '    while (true) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        int res = guess(mid);',
        '        if (res == 0) return mid;',
        '        if (res == 1) lo = mid + 1;',
        '        else hi = mid - 1;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (1 to 16)', type: 'int', lo: 1, hi: 16, value: 10 },
      { id: 'pick', label: 'pick (the hidden number, 1 to n)', type: 'int', lo: 1, hi: 16, value: 6 },
    ],
    presets: [
      { label: 'n = 10, pick 6', values: { n: 10, pick: 6 } },
      { label: 'pick is the largest', values: { n: 15, pick: 15 } },
      { label: 'pick is 1', values: { n: 16, pick: 1 } },
      { label: 'only one number', values: { n: 1, pick: 1 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the number being guessed (outside the band = just ruled out)' },
      { tone: 'match', label: 'accepted: the hidden number, confirmed by guess()' },
      { tone: 'dim', label: 'ruled out: numbers the answers have excluded' },
      { label: 'shaded band = numbers still possible' },
    ],
    openAt: 2,
    build,
  });
})();
