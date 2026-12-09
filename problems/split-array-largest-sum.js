/* Split Array Largest Sum: binary search on the answer; each guess is checked with one greedy pass. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const S = L('sum', 'total'), CS = L('canSplit', 'can_split');   /* the names each language's code uses */
    const a = nums.slice(), n = a.length;
    if (k > n) throw new Error('k must be at most the number of values in nums.');

    const r = recorder(['Find the range', 'Guess and check']);
    let lo = null, hi = null;
    const tried = [];                              /* { limit, ok } */
    /* g: the guess in progress { limit, pieces: [[...]], i, verdict } */
    const views = (g, final) => {
      const marks = {};
      let win;
      const pieceItems = [], pieceMarks = {};
      if (g) {
        let pos = 0;
        g.pieces.forEach((p, pi) => {
          const last = pi === g.pieces.length - 1;
          if (!last || g.verdict != null) p.forEach((_, j) => { marks[pos + j] = 'done'; });
          else if (p.length) win = [pos, pos + p.length - 1];
          pos += p.length;
          if (p.length) pieceItems.push(`${p.join('+')} = ${p.reduce((s, x) => s + x, 0)}`);
          else pieceItems.push('(empty)');
          if (final) pieceMarks[pi] = 'match';
          else if (g.verdict === true) pieceMarks[pi] = 'match';
          else if (g.verdict === false && pi >= k) pieceMarks[pi] = 'bad';
          else if (g.verdict == null && last) pieceMarks[pi] = 'cur';
        });
        if (g.i != null) marks[g.i] = 'cur';
        if (final) for (let j = 0; j < n; j++) delete marks[j];
      }
      const tm = {};
      tried.forEach((t, j) => { tm[j] = t.ok ? 'match' : 'bad'; });
      const cur = g ? g.pieces[g.pieces.length - 1] : null;
      return [
        { type: 'array', label: 'nums', items: a, marks, pointers: { x: g && g.i != null ? g.i : null }, window: win },
        { type: 'array', label: g ? `pieces cut so far with limit ${g.limit} (numbers in the piece = their sum)` : 'pieces cut so far with the current limit', items: pieceItems, marks: pieceMarks, showIndex: false, emptyText: '(no guess yet)' },
        { type: 'array', label: 'limits tried so far', items: tried.map(t => `${t.limit} ${t.ok ? 'works' : 'fails'}`), marks: tm, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { k, lo: lo ?? '–', hi: hi ?? '–', 'mid (limit)': g && !final ? g.limit : '–', pieces: g ? g.pieces.length : '–', [S]: cur ? cur.reduce((s, x) => s + x, 0) : '–' }, hot: g && g.hot ? g.hot : [] },
      ];
    };

    const mx = Math.max(...a), total = a.reduce((s, x) => s + x, 0);
    r.step({
      phase: 0, lines: [2], views: views(null),
      html: `<p><b>Goal:</b> cut <code>[${a.join(', ')}]</code> into <b>${k}</b> piece${k > 1 ? 's' : ''} without reordering it (each piece is a run of neighbours, none empty) so that the largest piece sum is as small as possible. Report that sum.</p>`
        + `<p><b>The plan:</b> trying every way to place the cuts is far too many combinations for a long list. The trick is to turn the question around: pick a <b>limit</b> and ask "can the list be cut into at most ${k} piece${k > 1 ? 's' : ''} whose sums all stay at or under this limit?" One pass over the list answers that. If a limit works, every larger limit works too, so binary search finds the smallest limit that works.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list; during a check, <code>x</code> points at the number being placed and the shaded band is the piece being filled. The second row shows the pieces cut under the current limit, each written as its numbers and their sum. The third row remembers every limit tried and whether it worked. The chips show <code>k</code>, the answer range <code>lo</code> to <code>hi</code>, the limit being tried, and the piece count and running <code>${S}</code> of the check.</p>`,
    });

    lo = mx; hi = total;
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p>First, between which two values must the answer lie? This loop reads each number <code>x</code> once and keeps the largest one in <code>lo</code> and the total in <code>hi</code>.</p>`
        + `<div class="calc">lo = largest number = <b>${lo}</b>, hi = ${a.join(' + ')} = <b>${hi}</b></div>`
        + `<p>The answer cannot be below ${lo}, because the piece that contains ${lo} has at least that sum. It cannot be above ${hi}, because a single piece holding everything sums to ${hi}.</p>`,
    });

    let addSeen = 0, cutSeen = 0, okSeen = 0, failSeen = 0, guessNo = 0;
    while (lo < hi) {
      guessNo++;
      const mid = lo + Math.floor((hi - lo) / 2);
      const g = { limit: mid, pieces: [[]], i: null, verdict: null, hot: ['mid (limit)'] };
      r.step({
        phase: 1, lines: [4, 5, 6, 13], views: views(g),
        html: `<p>The answer is somewhere from ${lo} to ${hi}. Try the middle value as the limit.</p>`
          + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${(hi - lo) % 2 ? L(' (integer division drops the fraction)', ' (// drops the fraction)') : ''}</div>`
          + (guessNo === 1
            ? `<p><code>${CS}</code> now checks limit ${mid} with a <b>greedy</b> pass, which means it makes the simple best choice at every number and never goes back: keep adding numbers to the current piece while its sum stays at or under ${mid}, and start a new piece only when the next number would not fit. It starts with <code>pieces = 1</code> and <code>${S} = 0</code>.</p>`
            : `<p><code>${CS}</code> starts again from the first number with <code>pieces = 1</code>, <code>${S} = 0</code> and limit ${mid}.</p>`),
      });
      let sum = 0, firstCut = true;
      for (let i = 0; i < n; i++) {
        const x = a[i];
        g.i = i;
        if (sum + x > mid) {
          cutSeen++;
          const before = sum;
          g.pieces.push([x]);
          sum = x;
          g.hot = ['pieces', S];
          const routine = cutSeen > 2 && !firstCut;
          firstCut = false;
          r.step({
            lines: [14, 15, 16], views: views(g),
            routine, recap: routine ? `limit ${mid}: ${before} + ${x} would pass ${mid}, so ${x} started piece ${g.pieces.length}` : '',
            html: `<p>Next number: ${x}. Adding it to the current piece would break the limit.</p>`
              + `<div class="calc">${S} + x = ${before} + ${x} = ${before + x} &gt; ${mid} → close the piece, pieces = <b>${g.pieces.length}</b>, ${S} = <b>${x}</b></div>`
              + (cutSeen === 1 ? `<p>So the piece ends before ${x} (its cells turn grey: finished), and ${x} becomes the first number of a new piece. Waiting until a number does not fit makes every piece as full as possible, which gives the fewest pieces this limit allows.</p>` : `<p>${x} starts piece ${g.pieces.length}.</p>`),
          });
        } else {
          addSeen++;
          const before = sum;
          g.pieces[g.pieces.length - 1].push(x);
          sum += x;
          g.hot = [S];
          const routine = addSeen > 2;
          r.step({
            lines: [14, 15, 16], views: views(g),
            routine, recap: routine ? `limit ${mid}: added ${x} to piece ${g.pieces.length}, sum ${sum}` : '',
            html: `<p>Next number: ${x}. It fits in the current piece.</p>`
              + `<div class="calc">${S} + x = ${before} + ${x} = ${before + x} ≤ ${mid} → ${S} = <b>${sum}</b></div>`
              + (addSeen === 1 ? `<p><code>${L('for (int x : nums)', 'for x in nums')}</code> walks through the list from left to right, with <code>x</code> holding one number at a time.</p>` : ''),
          });
        }
      }
      g.i = null;
      const cnt = g.pieces.length, ok = cnt <= k;
      g.verdict = ok;
      tried.push({ limit: mid, ok });
      const shown = g.pieces.map(p => `[${p.join(', ')}]`).join(' ');
      if (ok) {
        okSeen++;
        hi = mid;
        g.hot = ['hi'];
        r.step({
          lines: [18, 6], views: views(g),
          html: `<p>With limit ${mid} the list was cut into ${cnt} piece${cnt > 1 ? 's' : ''}: ${shown}.</p>`
            + `<div class="calc">pieces &lt;= k → ${cnt} ≤ ${k} → <b>${L('true', 'True')}</b>, so hi = mid = <b>${hi}</b></div>`
            + `<p><span class="eq">Limit ${mid} works.</span> `
            + (cnt < k ? `Fewer than ${k} pieces is fine: any piece can be cut again to reach ${k}, and cutting never makes a sum larger. ` : '')
            + (okSeen === 1 ? `Every larger limit would work as well, so the answer is ${mid} or smaller. Keep ${mid} as a candidate and drop everything above it.</p>` : `The answer is ${mid} or smaller.</p>`),
        });
      } else {
        failSeen++;
        lo = mid + 1;
        g.hot = ['lo'];
        r.step({
          lines: [18, 6, 7], views: views(g),
          html: `<p>With limit ${mid} the list needed ${cnt} pieces: ${shown}.</p>`
            + `<div class="calc">pieces &lt;= k → ${cnt} ≤ ${k} → <b>${L('false', 'False')}</b>, so lo = mid + 1 = <b>${lo}</b></div>`
            + `<p><span class="no">Limit ${mid} fails</span>: even with every piece filled as full as possible, ${k} piece${k > 1 ? 's are' : ' is'} not enough. `
            + (failSeen === 1 ? `Any smaller limit would need at least as many pieces, so it fails too. The answer must be larger than ${mid}.</p>` : `The answer must be larger than ${mid}.</p>`),
        });
      }
    }

    /* the split that reaches the answer, for the last picture */
    const fin = { limit: lo, pieces: [[]], i: null, verdict: true, hot: ['lo', 'hi'] };
    let s = 0;
    a.forEach(x => { if (s + x > lo) { fin.pieces.push([x]); s = x; } else { fin.pieces[fin.pieces.length - 1].push(x); s += x; } });
    const sums = fin.pieces.map(p => p.reduce((t, x) => t + x, 0));
    const worked = tried.some(t => t.limit === lo && t.ok), failedBelow = tried.some(t => t.limit === lo - 1 && !t.ok);
    r.step({
      phase: 1, lines: [9], views: views(fin, true), done: true, answer: { label: 'Smallest largest sum', text: lo },
      html: `<p><span class="eq">The answer is ${lo}.</span> <code>lo</code> and <code>hi</code> have met, so only one value is left. The row of pieces shows a split that reaches it: ${fin.pieces.map(p => `[${p.join(', ')}]`).join(' ')}, with sums ${sums.join(', ')} and largest sum ${Math.max(...sums)}.`
        + (fin.pieces.length < k ? ` It has ${fin.pieces.length} piece${fin.pieces.length > 1 ? 's' : ''}; cutting ${fin.pieces.length > 1 ? 'pieces' : 'it'} further gives ${k} without raising the largest sum.` : '') + `</p>`
        + `<p>It is correct because `
        + (lo === mx && !failedBelow ? `no limit below ${lo} can work (the number ${mx} alone needs it)` : failedBelow ? `limit ${lo - 1} was tried and failed, so nothing smaller works` : `every limit below ${lo} was ruled out`)
        + (worked ? `, and limit ${lo} was tried and worked.` : (lo === total ? `, and limit ${lo} always works: it is the sum of the whole list.` : `, and ${lo} is the only value left in a range that always contains a working limit.`)) + `</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'split-array-largest-sum',
    category: 'Binary Search',
    title: 'Split Array Largest Sum',
    subtitle: 'Guess the answer, check it greedily, halve the range',
    goal: 'Cut a list into k pieces of neighbours so that the heaviest piece is as light as possible.',
    complexity: 'O(n · log(sum)) time · O(1) space',
    idea: 'Cut a list into k runs of neighbours so that the largest run sum is as small as possible. Trying every placement of the cuts explodes. Instead guess a limit for the largest sum: one greedy pass tells whether k pieces are enough under that limit, and because a larger limit never needs more pieces, the smallest working limit can be found by binary search over the possible answers.',
    insight: (fn => both(fn('canSplit'), fn('can_split')))(check => `<span class="k">search the answer:</span> lo = max(nums), hi = sum(nums)
${check}(limit): <span class="k">fill a piece until the next number will not fit</span>
pieces &lt;= k  <span class="k">→ limit works: hi = mid</span>
pieces &gt;  k  <span class="k">→ limit too small: lo = mid + 1</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int splitArray(int[] nums, int k) {',
        '    int lo = 0, hi = 0;',
        '    for (int x : nums) { lo = Math.max(lo, x); hi += x; }',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (canSplit(nums, k, mid)) hi = mid;',
        '        else lo = mid + 1;',
        '    }',
        '    return lo;',
        '}',
        '',
        'static boolean canSplit(int[] nums, int k, int limit) {',
        '    int pieces = 1, sum = 0;',
        '    for (int x : nums) {',
        '        if (sum + x > limit) { pieces++; sum = 0; }',
        '        sum += x;',
        '    }',
        '    return pieces <= k;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 7, each 0 to 30)', type: 'ints', max: 7, lo: 0, hi: 30, value: [7, 2, 5, 10, 8] },
      { id: 'k', label: 'k (pieces)', type: 'int', lo: 1, hi: 7, value: 2 },
    ],
    presets: [
      { label: 'two pieces', values: { nums: [7, 2, 5, 10, 8], k: 2 } },
      { label: 'three pieces', values: { nums: [1, 2, 3, 4, 5, 6], k: 3 } },
      { label: 'k = 1 (no cut)', values: { nums: [2, 3, 1, 2], k: 1 } },
      { label: 'every number alone', values: { nums: [1, 4, 4], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being placed and the piece being filled' },
      { tone: 'match', label: 'accepted: a limit that works, and the pieces it gives' },
      { tone: 'bad', label: 'rejected: a limit that fails, and the pieces beyond k' },
      { tone: 'done', label: 'finished: numbers in pieces that are already closed' },
      { label: 'shaded band = the piece being filled' },
    ],
    openAt: 4,
    build,
  });
})();
