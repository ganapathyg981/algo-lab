/* Integer Break: best product from splitting every number 2..n into at least two parts. */
(function () {
  const { recorder } = AlgoLab;

  function build({ n }, L) {
    const dp = Array(n + 1).fill(0);
    const parts = Array.from({ length: n + 1 }, () => []);   /* the split behind each dp value, to spell it out */
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const seen = {};
    let created = false, saidRule = false, saidTie = false, saidOne = false;

    const views = (o = {}) => {
      const marks = {};
      if (o.i != null) for (let k = 0; k < o.i; k++) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'dp (index = a number, value = best product from breaking it into at least two parts)',
          items: created ? dp : [], emptyText: '(not created yet)', marks,
          pointers: { i: o.i ?? null, 'i - j': o.from ?? null } },
        { type: 'vars', items: { n, i: o.i ?? '–', j: o.j ?? '–', 'i - j': o.from ?? '–', rest: o.rest ?? '–', 'dp[i]': o.i != null ? dp[o.i] : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> break <b>${n}</b> into two or more positive whole numbers that add up to ${n}, so that multiplying them together gives the largest possible product. ${n >= 4 ? `For example ${n} = 1 + ${n - 1} gives only 1 × ${n - 1} = ${n - 1}.` : ''}</p>`
        + `<p><b>The plan:</b> find the best product for the small numbers 2, 3, 4, ... first and store them in a table, then build each bigger number from the smaller ones already solved.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>dp</code> will have one cell per number from 0 to ${n}, where cell <code>i</code> holds the best product that breaking <code>i</code> can give. Pointer <code>i</code> marks the cell being filled and <code>i - j</code> the earlier cell it reads. The chips show <code>n</code>, the number <code>i</code> being broken, its first part <code>j</code>, what remains <code>i - j</code>, the value <code>rest</code> chosen for that remainder, and the current <code>dp[i]</code>.</p>`,
    });
    created = true;
    r.step({
      lines: [2], views: views(),
      html: `<p>Create the table <code>dp</code> with ${n + 1} cells. <b><code>dp[i]</code> means: the largest product you can get by breaking <code>i</code> into at least two parts.</b> Solving a problem by storing answers to smaller versions of it in a table is called dynamic programming (DP). ${L('A new <code>int</code> array in Java starts full of zeros.', '<code>[0] * (n + 1)</code> makes a list full of zeros.')}</p>`
        + `<p>Many tables need a <b>base case</b>, a starting cell filled in by hand. This one does not: 0 and 1 cannot be broken into two positive parts, so their cells stay 0, and the smallest real case, 2 = 1 + 1, will come out of the rule itself.</p>`
        + `<div class="calc">dp[0] = dp[1] = <b>0</b>  (cannot be broken)</div>`,
    });

    for (let i = 2; i <= n; i++) {
      for (let j = 1; j < i; j++) {
        const from = i - j, old = dp[i], broken = dp[from];
        const rest = Math.max(from, broken), cand = j * rest;
        const head = j === 1 ? `<p><b>Number ${i}.</b> Fill <code>dp[${i}]</code> by trying ${i === 2 ? 'its only possible first part, <code>j</code> = 1' : `every first part <code>j</code> from 1 to ${i - 1}`}. It starts at 0.</p>` : '';
        const rule = saidRule ? '' : `<p>Why this works: any break of ${i} has a first part <code>j</code>, and ${i} - j remains. The remainder can be kept as one piece, worth <code>i - j</code>, or be broken further, where the best it can give is <code>dp[i - j]</code>, already in the table. Take the bigger of the two as <code>rest</code>, multiply by <code>j</code>, and keep the best product over all <code>j</code>. A rule like this, which fills a cell from cells filled earlier, is called a <b>recurrence</b>.</p>`;
        saidRule = true;
        let restSay, rk;
        if (from > broken) {
          rk = 'whole';
          restSay = from === 1 && !saidOne
            ? `Keeping 1 whole is worth 1, and <code>dp[1]</code> is 0 because 1 cannot be broken, so <code>rest</code> = 1.`
            : `Keeping ${from} whole is worth ${from}, and breaking it further gives at most <code>dp[${from}]</code> = ${broken}. Whole is better, so <code>rest</code> = ${from}.`;
          if (from === 1) saidOne = true;
        } else if (from < broken) {
          rk = 'broken';
          restSay = `Keeping ${from} whole is worth ${from}, but breaking it further gives <code>dp[${from}]</code> = ${broken} (${from} = ${parts[from].join(' + ')}). Broken is better, so <code>rest</code> = ${broken}.`;
        } else {
          rk = 'tie';
          restSay = `Keeping ${from} whole is worth ${from}, and breaking it further gives <code>dp[${from}]</code> = ${broken} as well${saidTie ? '' : ` (${from} = ${parts[from].join(' + ')})`}. Either way <code>rest</code> = ${rest}.`;
          saidTie = true;
        }
        const changed = cand > old;
        const calc = `<div class="calc">rest = max(i - j, dp[i - j]) = max(${from}, dp[${from}]) = max(${from}, ${broken}) = <b>${rest}</b>\ndp[${i}] = max(dp[${i}], j × rest) = max(${old}, ${j} × ${rest}) = max(${old}, ${cand}) = <b>${Math.max(old, cand)}</b></div>`;
        let verdict, recap;
        if (changed) {
          dp[i] = cand;
          parts[i] = [j, ...(from >= broken ? [from] : parts[from])];
          verdict = old === 0
            ? `The product ${j} × ${rest} = ${cand} is the first one found for ${i}, so write ${cand}.`
            : `The product ${j} × ${rest} = ${cand} <span class="eq">beats the ${old} found so far</span>, so write ${cand}.`;
          recap = `dp[${i}] = ${cand} with first part ${j} (${j} × ${rest})`;
        } else {
          verdict = `The product ${j} × ${rest} = ${cand} is ${cand === old ? `the same as the ${old} already found` : `less than the ${old} already found`}, so <code>dp[${i}]</code> stays ${old}.`;
          recap = 'a first part that gave no better product was tried';
        }
        let html = `${head}<p>Number ${i}, first part ${j}: ${i} - ${j} = ${from} remains. ${restSay}</p><p>${verdict}</p>${rule}${calc}`;
        if (j === i - 1) html += `<p>All first parts tried: <code>dp[${i}]</code> = ${dp[i]} is final (${i} = ${parts[i].join(' + ')}).</p>`;
        const kind = old === 0 ? 'first' : rk + (changed ? '+' : '-');
        seen[kind] = (seen[kind] || 0) + 1;
        const routine = !(seen[kind] <= 2 || j === 1 || (i === n && (changed || j === i - 1)));
        r.step({
          phase: 1, lines: [4, 5, 6], routine, recap, html,
          views: views({ i, j, from, rest, marks: { [i]: 'cur', [from]: 'read' }, hot: changed ? ['rest', 'dp[i]'] : ['rest'] }),
        });
      }
    }

    const allDone = {};
    for (let k = 0; k <= n; k++) allDone[k] = 'done';
    r.step({
      phase: 2, lines: [9], done: true,
      views: views({ marks: { ...allDone, [n]: 'match' } }),
      answer: { label: 'Largest product', text: dp[n] },
      html: `<p><span class="eq">dp[${n}] = ${dp[n]}</span>: the best break is ${n} = ${parts[n].join(' + ')}, with product ${parts[n].join(' × ')} = ${dp[n]}. Return ${dp[n]}.</p>`
        + `<div class="calc">return dp[n] = dp[${n}] = <b>${dp[n]}</b></div>`
        + `<p>This is correct because every break of ${n} starts with some first part, and the table tried each one together with the best that can be made of the remainder.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'integer-break',
    category: '1-D DP',
    title: 'Integer Break',
    subtitle: 'Split a number so the parts multiply to the most',
    goal: 'Break a whole number into two or more smaller whole numbers so that their product is as large as possible.',
    complexity: 'O(n²) time · O(n) space',
    idea: 'Break n into at least two positive whole numbers that add up to n, and make their product as large as possible. Listing every way to break a number takes far too long as n grows. The trick: choose only the first part, and for whatever remains look up the best product already stored for it, or keep it whole if that is worth more.',
    insight: `<span class="k">dp[i] = largest product from breaking i into at least two parts</span>
rest  = max(i - j, dp[i - j])     <span class="k">remainder kept whole, or broken further</span>
dp[i] = max over j of j × rest    <span class="k">j = the first part, 1 .. i - 1</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int integerBreak(int n) {',
        '    int[] dp = new int[n + 1];',
        '    for (int i = 2; i <= n; i++) {',
        '        for (int j = 1; j < i; j++) {',
        '            int rest = Math.max(i - j, dp[i - j]);',
        '            dp[i] = Math.max(dp[i], j * rest);',
        '        }',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (2 to 12)', type: 'int', lo: 2, hi: 12, value: 10 },
    ],
    presets: [
      { label: 'n = 10', values: { n: 10 } },
      { label: 'n = 7', values: { n: 7 } },
      { label: 'n = 4', values: { n: 4 } },
      { label: 'n = 2 (smallest)', values: { n: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[i] being filled' },
      { tone: 'read', label: 'looked at: dp[i - j], the best product for the remainder' },
      { tone: 'match', label: 'accepted: the answer cell' },
      { tone: 'done', label: 'finished: numbers already solved' },
    ],
    answerHint: 'Not known until dp[n] is filled',
    openAt: 3,
    build,
  });
})();
