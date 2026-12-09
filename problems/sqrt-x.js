/* Sqrt(x): binary search on the answer. The candidates 0..x form a yes…yes no…no line for "k × k ≤ x". */
(function () {
  const { recorder } = AlgoLab;

  function build({ x }, L) {
    const cand = Array.from({ length: x + 1 }, (_, i) => i);
    const known = cand.map(() => '');           /* 'yes' / 'no' once the search knows whether k × k ≤ x */
    const r = recorder(['Search']);
    let lo = 0, hi = x, ans = 0, hasAns = false;
    let saidRounding = false, saidYes = false, saidNo = false, saidLong = false;
    const marks = {};

    const views = (mid, extra, hot) => [
      { type: 'array', label: `candidates k: every whole number from 0 to ${x}`, items: cand, marks: { ...marks, ...extra }, showIndex: false,
        pointers: { lo, hi: hi >= 0 ? hi : null, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'array', label: `is k × k ≤ ${x}? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
      { type: 'vars', items: { x, lo, hi, mid: mid ?? '–', ans }, hot: hot || [] },
    ];

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> find the square root of <b>${x}</b>, rounded down to a whole number: the largest whole number k with k × k ≤ ${x}. No built-in square root is allowed.</p>`
        + `<p><b>The plan:</b> trying k = 0, 1, 2, … one by one works but is slow when x is huge. The trick: line up every possible answer and ask of each one "is k × k ≤ ${x}?". Small k say yes, large k say no, and there is one place where yes turns into no. Binary search finds that place by testing only the middle candidate each round.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is not an input list. It is every number the answer could be, 0 to ${x}, in order. <code>lo</code> and <code>hi</code> are pointers (markers) on the smallest and largest candidate still in play, the shaded band is that window, and <code>mid</code> will mark the candidate being tested. The second row records, under each candidate, whether its square fits (yes) or is too big (no), as the search finds out. The chip <code>ans</code> is the best answer found so far.</p>`,
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      const sq = mid * mid, yes = sq <= x;
      const long = !saidLong;
      saidLong = true;
      r.step({
        lines: [3, 4, 5], views: views(mid, { [mid]: 'read' }, ['mid']),
        html: `<p>${lo === hi ? `Only candidate ${lo} is still in play. Test it` : `Candidates ${lo} to ${hi} are still in play. Test the middle one`}: does its square fit inside ${x}?</p>`
          + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? L(' (integer division rounds down)', ' (// rounds down)') : ''}</div><div class="calc">${mid} × ${mid} = <b>${sq}</b>, and ${sq} ≤ ${x} is <b>${yes ? L('true', 'True') : L('false', 'False')}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's floor division: it drops the fraction, so the result is ${mid}.</p>`) : '')
          + (long ? L(`<p>In the code, <code>(long)</code> turns <code>mid</code> into a <code>long</code>, a whole-number type with a much bigger range than <code>int</code>, before multiplying. For a huge x, <code>mid * mid</code> would not fit in an <code>int</code> and would give a wrong number.</p>`,
            `<p>In the code, <code>mid * mid</code> needs no special care. A Python whole number grows as large as it needs to, so the square is exact even for a huge x.</p>`) : ''),
      });
      if (yes) {
        const prev = hasAns ? ans : null;
        if (prev != null) marks[prev] = 'dim';
        for (let k = lo; k < mid; k++) marks[k] = 'dim';
        for (let k = lo; k <= mid; k++) known[k] = 'yes';
        marks[mid] = 'path';
        ans = mid; hasAns = true;
        lo = mid + 1;
        const first = !saidYes;
        saidYes = true;
        r.step({
          lines: [5, 6, 7], views: views(mid, {}, ['ans', 'lo']),
          html: (first
            ? `<p>${sq} ≤ ${x}, so ${mid} is a possible answer. Remember it: <code>ans = ${mid}</code> (purple).</p>`
              + `<p>Here is why half the line can go. A smaller number has a smaller square, so any candidate below ${mid} says yes as well, and none of those can beat ${mid} because we want the <b>largest</b> yes. That makes the row of answers sorted: all the yes cells come first, then all the no cells. Only candidates above ${mid} could be better: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
            : `<p>${sq} ≤ ${x}, so ${mid} works and it is larger than the answer remembered before${prev != null ? ` (${prev})` : ''}: <code>ans = ${mid}</code>. Everything below ${mid} says yes too but is smaller, so only candidates above ${mid} could still be better: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`),
        });
      } else {
        for (let k = mid; k <= hi; k++) { marks[k] = 'dim'; known[k] = 'no'; }
        hi = mid - 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          lines: [5, 8, 9], views: views(mid, { [mid]: 'read' }, ['hi']),
          html: (first
            ? `<p>${sq} is more than ${x}, so ${mid} is too big to be the answer.</p>`
              + `<p>Here is why half the line can go. A larger number has a larger square, so every candidate above ${mid} is too big as well: they all say no. That makes the row of answers sorted: all the yes cells come first, then all the no cells. Drop ${mid} and everything to its right: <code>hi = ${mid} - 1 = ${hi}</code>.</p>`
            : `<p>${sq} is more than ${x}, so ${mid} is too big, and so is every candidate above it. Drop ${mid} and everything to its right: <code>hi = ${mid} - 1 = ${hi}</code>.</p>`),
        });
      }
    }
    marks[ans] = 'match';
    const next = ans + 1;
    r.step({
      lines: [12], views: views(null), done: true, answer: { label: 'Square root, rounded down', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every candidate has its yes or no. <span class="eq">The answer is ${ans}, the last yes in the row.</span></p>`
        + `<div class="calc">${ans} × ${ans} = ${ans * ans} ≤ ${x} &lt; ${next * next} = ${next} × ${next}</div>`
        + `<p>This is correct because ${ans} fits and the very next number, ${next}, is already too big, so no larger whole number can fit either.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'sqrt-x',
    category: 'Binary Search',
    title: 'Sqrt(x)',
    subtitle: 'Binary search over the possible answers, not over an input list',
    goal: 'Find the largest whole number whose square is not bigger than x.',
    complexity: 'O(log x) time · O(1) space',
    idea: 'Return the square root of x rounded down, without a built-in root function. Trying 0, 1, 2, … takes about √x tries. Instead treat the numbers 0 to x as a sorted line of candidates: "k × k ≤ x" is true for small k and false for large k, so binary search can find the last true one.',
    insight: `<span class="k">question asked of each candidate k:</span>  k × k &lt;= x ?
candidates:  0   1   2  …  ans  ans+1  …  x
answers:    yes yes yes … yes   no    … no     <span class="k">← sorted</span>
yes <span class="k">→ remember k, look right</span>      no <span class="k">→ look left</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int mySqrt(int x) {',
        '    int lo = 0, hi = x, ans = 0;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if ((long) mid * mid <= x) {',
        '            ans = mid;',
        '            lo = mid + 1;',
        '        } else {',
        '            hi = mid - 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'x', label: 'x (0 to 20)', type: 'int', lo: 0, hi: 20, value: 8 },
    ],
    presets: [
      { label: 'x = 8', values: { x: 8 } },
      { label: 'perfect square (16)', values: { x: 16 } },
      { label: 'x = 20', values: { x: 20 } },
      { label: 'x = 0', values: { x: 0 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the candidate whose square is being tested' },
      { tone: 'match', label: 'accepted: the final answer' },
      { tone: 'path', label: 'remembered: the best answer so far (ans)' },
      { tone: 'dim', label: 'ruled out: too big, or smaller than a candidate that already works' },
      { label: 'shaded band = candidates still in play' },
    ],
    openAt: 3,
    build,
  });
})();
