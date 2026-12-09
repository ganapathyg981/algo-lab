/* Minimum Limit of Balls in a Bag: binary search on the answer. Limits 1..max(bag) form a no…no yes…yes line for "reachable within maxOperations splits". */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, maxOperations }, L) {
    const MO = L('maxOperations', 'max_operations'), DIV = L('/', '//');
    const n = nums.length, allowed = maxOperations;
    const max = Math.max(...nums);
    const limits = Array.from({ length: max }, (_, i) => i + 1);
    const known = limits.map(() => '');          /* 'yes' / 'no' once the search knows whether that limit is reachable */
    const r = recorder(['Set the range', 'Search']);
    let lo = null, hi = null, ans = null;
    let cuts = nums.map(() => '');
    let saidRounding = false, saidCuts = false, saidYes = false, saidNo = false;
    const marks = {};                            /* index into limits -> tone */
    const need = (x, m) => Math.floor((x - 1) / m);
    const pl = (v, word) => `${v} ${word}${v === 1 ? '' : 's'}`;

    const views = (m, ops, extra, hot, cutsTone) => [
      { type: 'array', label: 'nums (balls in each bag)', items: nums },
      { type: 'array', label: 'splits each bag needs to get down to the limit being tried', items: cuts, showIndex: false,
        marks: cutsTone ? Object.fromEntries(cuts.map((_, i) => [i, cutsTone])) : {} },
      { type: 'array', label: `limits m that could be the answer: 1 to ${max} balls in the fullest bag`, items: limits, marks: { ...marks, ...extra }, showIndex: false,
        pointers: lo == null ? {} : { lo: lo - 1, hi: hi >= 1 ? hi - 1 : null, m: m == null ? null : m - 1 },
        window: lo != null && lo <= hi ? [lo - 1, hi - 1] : undefined },
      { type: 'array', label: `can every bag get down to this limit with at most ${pl(allowed, 'split')}? (filled in as the search learns it)`, items: known, marks: { ...marks, ...extra }, showIndex: false },
      { type: 'vars', items: { [MO]: allowed, lo: lo ?? '–', hi: hi ?? '–', m: m ?? '–', ops: ops ?? '–', ans: ans ?? '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> there ${n > 1 ? `are ${n} bags` : 'is 1 bag'} of balls: [${nums.join(', ')}]. One operation takes a bag and splits it into two smaller bags, any way you like. You may do at most <b>${pl(allowed, 'operation')}</b>. Make the fullest bag at the end hold as few balls as possible, and report that number.</p>`
        + `<p><b>The plan:</b> trying every way of splitting is hopeless, there are far too many. The trick is to turn the question round: pick a limit <code>m</code> and ask "can every bag be brought down to at most <code>m</code> balls with the splits we have?" That is easy to count. Tiny limits say no, generous limits say yes, and binary search finds the place where no turns into yes by testing only the middle limit each round.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the input <code>nums</code>. The second row will show how many splits each bag needs for the limit being tested. The third row is not an input: it is every limit the answer could be, 1 to ${max}, in order, and <code>lo</code>, <code>hi</code> and <code>m</code> will be pointers (markers) under it. The fourth row records under each limit whether it can be reached (yes) or not (no), as the search finds out. The chips show <code>${MO}</code>, the loop variables, the <code>ops</code> counted for the current limit, and <code>ans</code>, the best limit found so far.</p>`,
    });

    lo = 1; hi = max; ans = max;
    known[max - 1] = 'yes';
    marks[max - 1] = 'path';
    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null, null, {}, ['lo', 'hi', 'ans']),
      html: `<p>First decide which limits are worth looking at. A bag cannot hold fewer than 1 ball, so the smallest limit is <code>lo = 1</code>.</p>`
        + `<p>The loop <code>${L('for (int x : nums)', 'for x in nums')}</code> means "take each bag in turn and call its size <code>x</code>"; <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers, so the loop leaves the fullest bag in <code>hi</code>: <b>${max}</b>. A limit of ${max} needs no splitting at all, so it is a sure yes.</p>`
        + `<p>Remember it as the answer so far: <code>ans = ${max}</code> (purple).</p>`,
    });

    while (lo <= hi) {
      const m = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      cuts = nums.map(() => '');
      r.step({
        phase: 1, lines: [5, 6], views: views(m, null, { [m - 1]: 'read' }, ['m']),
        html: `<p>${lo === hi ? `Only limit ${lo} is still in play. Test it.` : `Limits ${lo} to ${hi} are still in play. Test the middle one.`}</p><div class="calc">${L(`m = ${lo} + (${hi} - ${lo}) / 2`, `m = (${lo} + ${hi}) // 2`)} = <b>${m}</b>${rounds ? ' (integer division rounds down)' : ''}</div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`,
            `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${m}.</p>`) : ''),
      });

      cuts = nums.map(x => need(x, m));
      const ops = cuts.reduce((s, v) => s + v, 0);
      const firstCuts = !saidCuts;
      saidCuts = true;
      const big = nums.reduce((a, b) => Math.max(a, b)), pieces = Math.ceil(big / m);
      r.step({
        phase: 1, lines: [7, 8], views: views(m, ops, { [m - 1]: 'read' }, ['ops'], 'cur'),
        html: `<p>How many splits bring every bag down to at most ${pl(m, 'ball')}? Work it out bag by bag and add up.</p>`
          + nums.map(x => `<div class="calc">bag of ${x}: (${x} - 1) ${DIV} ${m} = ${x - 1} ${DIV} ${m} = <b>${need(x, m)}</b> ${need(x, m) === 1 ? 'split' : 'splits'}</div>`).join('')
          + `<div class="calc">ops = ${cuts.join(' + ')}${n > 1 ? ` = <b>${ops}</b>` : ''}</div>`
          + (firstCuts ? `<p>Why <code>(x - 1) ${DIV} m</code>? The bag of ${big} has to end up as ${pl(pieces, 'bag')} of at most ${m} (${big} / ${m}, rounded up). Every split turns one bag into two, so it adds exactly one bag: going from 1 bag to ${pieces} takes ${pieces - 1} ${pieces - 1 === 1 ? 'split' : 'splits'}, one fewer than the number of bags. ${L('Java\'s integer division drops the fraction, and <code>(x - 1) / m</code> lands exactly on that "rounded up, minus one". <code>long</code> is a whole-number type with a bigger range than <code>int</code>, used because with huge bags the total could outgrow an <code>int</code>.',
            '<code>//</code> is Python\'s integer division: it drops the fraction, and <code>(x - 1) // m</code> lands exactly on that "rounded up, minus one".')}</p>` : ''),
      });

      if (ops <= allowed) {
        const prev = ans;
        marks[prev - 1] = 'dim';
        for (let s = m; s <= hi; s++) { known[s - 1] = 'yes'; if (s > m) marks[s - 1] = 'dim'; }
        marks[m - 1] = 'path';
        ans = m; hi = m - 1;
        const first = !saidYes;
        saidYes = true;
        r.step({
          phase: 1, lines: [9, 10, 11], views: views(m, ops, {}, ['ans', 'hi']),
          html: (first
            ? `<p><span class="eq">${pl(ops, 'split')} is within the ${allowed} allowed, so limit ${m} can be reached.</span> ${prev === m ? `That is the limit already remembered, so <code>ans</code> stays ${m}.` : `It is smaller than the ${prev} remembered before, so it is the better answer: <code>ans = ${m}</code>.`}</p>`
              + `<p>Here is why half the line can go. A looser limit never needs more splits, so every limit above ${m} can be reached too: they all say yes, and none of them can win because we want the <b>smallest</b> yes. That makes the row of answers sorted: all the no cells come first, then all the yes cells. Only limits below ${m} could still be better: <code>hi = ${m} - 1 = ${hi}</code>.</p>`
            : `<p><span class="eq">${pl(ops, 'split')} is within the ${allowed} allowed, so limit ${m} can be reached</span>, and it is smaller than the ${prev} remembered before: <code>ans = ${m}</code>. Every limit above ${m} says yes too but is larger, so only limits below ${m} could still be better: <code>hi = ${m} - 1 = ${hi}</code>.</p>`),
        });
      } else {
        for (let s = lo; s <= m; s++) { known[s - 1] = 'no'; marks[s - 1] = 'dim'; }
        const drop = m > lo ? `Drop ${m} and everything to its left` : `Drop ${m}`;
        lo = m + 1;
        const first = !saidNo;
        saidNo = true;
        r.step({
          phase: 1, lines: [9, 12, 13], views: views(m, ops, { [m - 1]: 'read' }, ['lo']),
          html: (first
            ? `<p><span class="no">${pl(ops, 'split')} is more than the ${allowed} allowed, so limit ${m} cannot be reached.</span></p>`
              + `<p>Here is why half the line can go. A tighter limit never needs fewer splits, so any limit below ${m} is out of reach as well: a no at one limit means no for everything smaller. That makes the row of answers sorted: all the no cells come first, then all the yes cells. ${drop}: <code>lo = ${m} + 1 = ${lo}</code>.</p>`
            : `<p><span class="no">${pl(ops, 'split')} is more than the ${allowed} allowed, so limit ${m} cannot be reached</span>, and neither can any limit below it. ${drop}: <code>lo = ${m} + 1 = ${lo}</code>.</p>`),
        });
      }
    }

    marks[ans - 1] = 'match';
    cuts = nums.map(x => need(x, ans));
    const total = cuts.reduce((s, v) => s + v, 0);
    const tighter = ans > 1 ? nums.reduce((s, x) => s + need(x, ans - 1), 0) : null;
    r.step({
      phase: 1, lines: [16], views: views(null, total, {}, [], 'match'), done: true, answer: { label: 'Smallest possible fullest bag', text: ans },
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so every limit has its yes or no. <span class="eq">The answer is ${ans}, the first yes in the row.</span> Getting every bag down to at most ${ans} takes ${cuts.join(' + ')}${n > 1 ? ` = ${total}` : ''} ${total === 1 ? 'split' : 'splits'}, within the ${allowed} allowed.</p>`
        + `<p>This is correct because ${tighter == null ? 'no bag can hold fewer than 1 ball' : `the next tighter limit, ${ans - 1}, needs ${pl(tighter, 'split')}, which is too many, and anything tighter than that needs at least as many`}.</p>`,
    });
    return r.finish();
  }

  const insight = test => `<span class="k">question asked of each limit m:</span>  sum of ${test} ?
limits:    1   2  …  ans-1  ans  …  max
answers:   no  no …  no     yes  …  yes     <span class="k">← sorted</span>
yes <span class="k">→ remember m, look left</span>      no <span class="k">→ look right</span>`;

  AlgoLab.register({
    id: 'minimum-limit-of-balls-in-a-bag',
    category: 'Binary Search',
    title: 'Minimum Limit of Balls in a Bag',
    subtitle: 'Binary search over the size of the fullest bag',
    goal: 'Split bags of balls at most a given number of times so that the fullest bag ends up as small as possible.',
    complexity: 'O(n × log(max bag)) time · O(1) space',
    idea: 'Each operation splits one bag into two, and only a limited number of operations is allowed; make the fullest bag as small as possible. Trying every way to split is hopeless. Instead guess the limit: "can every bag get down to m balls?" is easy to count, it says no for small m and yes for large m, so binary search finds the first yes.',
    insight: both(insight('(bag - 1) / m  &lt;= maxOperations'), insight('(bag - 1) // m  &lt;= max_operations')),
    code: {
      lang: 'Java',
      lines: [
        'static int minimumSize(int[] nums, int maxOperations) {',
        '    int lo = 1, hi = 0;',
        '    for (int x : nums) hi = Math.max(hi, x);',
        '    int ans = hi;',
        '    while (lo <= hi) {',
        '        int m = lo + (hi - lo) / 2;',
        '        long ops = 0;',
        '        for (int x : nums) ops += (x - 1) / m;',
        '        if (ops <= maxOperations) {',
        '            ans = m;',
        '            hi = m - 1;',
        '        } else {',
        '            lo = m + 1;',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 6 bags, each 1 to 14)', type: 'ints', max: 6, min: 1, lo: 1, hi: 14, value: [9] },
      { id: 'maxOperations', label: both('maxOperations (1 to 20)', 'max_operations (1 to 20)'), type: 'int', lo: 1, hi: 20, value: 2 },
    ],
    presets: [
      { label: 'one bag of 9', values: { nums: [9], maxOperations: 2 } },
      { label: 'four bags', values: { nums: [2, 4, 8, 2], maxOperations: 4 } },
      { label: 'two big bags', values: { nums: [7, 14], maxOperations: 2 } },
      { label: 'too few splits to help', values: { nums: [5, 5, 5], maxOperations: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the splits just counted for the limit being tested' },
      { tone: 'read', label: 'comparing: the limit being tested' },
      { tone: 'match', label: 'accepted: the final answer and its splits' },
      { tone: 'path', label: 'remembered: the best limit so far (ans)' },
      { tone: 'dim', label: 'ruled out: out of reach, or larger than a limit that already works' },
      { label: 'shaded band = limits still in play' },
    ],
    openAt: 4,
    build,
  });
})();
