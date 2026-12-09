/* Last Stone Weight II: split the stones into two piles as equal as possible. Subset-sum table up to total / 2. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ stones }, L) {
    const n = stones.length;
    const total = stones.reduce((a, b) => a + b, 0);
    if (total > 30) throw new Error('Keep the stones adding up to 30 or less, so the table fits on the page.');
    const half = Math.floor(total / 2);
    const r = recorder(['Total and half', 'Fill the table', 'Read the answer']);
    const dp = Array.from({ length: n + 1 }, () => Array(half + 1).fill(null));
    const rowLabels = ['0'].concat(stones.map((w, i) => `${i + 1}\u00a0(+${w})`));
    const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
    const colLabels = Array.from({ length: half + 1 }, (_, s) => String(s));
    const tf = v => (v ? 'T' : 'F');

    const views = (i, s, marks, hot, best) => [
      { type: 'array', label: 'stones', items: stones, marks: i >= 1 && i <= n && !best ? { [i - 1]: 'cur' } : {}, showIndex: true },
      { type: 'grid', label: `dp: row = how many stones may be used, column = pile weight s. T = that weight can be built, F = it cannot`,
        cells: dp.map(line => line.map(v => (v == null ? '' : tf(v)))), marks: marks || {}, rowLabels, colLabels },
      { type: 'vars', items: { total, half, i: i ?? '–', w: i >= 1 && i <= n ? stones[i - 1] : '–', s: s ?? '–', best: best ? best.value : '–' }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [1, 2], views: views(null, null),
      html: `<p><b>Goal:</b> the stones [${stones.join(', ')}] are smashed together two at a time. Two equal stones both vanish; otherwise the lighter one vanishes and the heavier one loses that much weight. Find the smallest weight that can be left at the end.</p>`
        + `<p><b>The plan:</b> this is the same as splitting the stones into two piles whose weights are as close as possible, so find out which pile weights can be built, up to half of the total.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row <code>stones</code> is the input, and the stone being added is blue. In the table <code>dp</code>, each row allows one more stone than the row above (the label <b>1 (+${stones[0]})</b> means row 1 adds the stone of weight ${stones[0]}), and each column is a pile weight <code>s</code>: <code>dp[i][s]</code> will be T (${L('true', '<code>True</code>')}) if some of the first i stones weigh exactly s together, and F (${L('false', '<code>False</code>')}) if no choice of them does. The chips show <code>total</code> and <code>half</code>, the loop variables <code>i</code> (the row), <code>w</code> (the weight of stone i) and <code>s</code> (the column), and <code>best</code>, the heaviest pile found that is not over half.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3, 4], views: views(null, null, {}, ['total', 'half']),
      html: `<p><b>Why two piles?</b> Each smash replaces two stones by their difference. Follow the smashes to the end and every stone's weight has been either added or subtracted, so the last stone weighs (one pile) minus (the other pile).</p>`
        + `<div class="calc">total = ${stones.join(' + ')} = <b>${total}</b></div>`
        + `<p>If one pile weighs A, the other weighs ${total} - A, and the stone left weighs ${total} - 2 × A. That is smallest when A is as large as possible without passing half:</p>`
        + `<div class="calc">half = ${total} ${L('/', '//')} 2 = <b>${half}</b>${total % 2 ? L(' (dividing two int values drops the fraction)', ' (// divides and drops the fraction)') : ''}</div>`
        + `<p><code>${L('for (int w : stones)', 'for w in stones')}</code> means "do this once for each stone, calling its weight w".</p>`,
    });

    dp[0] = dp[0].map((_, s) => s === 0);
    r.step({
      phase: 1, lines: [5, 6], views: views(0, 0, { '0,0': 'cur' }, ['i', 's']),
      html: `<p>Row 0 allows no stones at all. The only pile you can build from nothing is the empty pile, which weighs 0, so <code>dp[0][0]</code> is T. Every other weight in row 0 is F${L(', which is what Java puts in a new <code>boolean</code> table anyway.', ': the code created the table full of <code>False</code>.')}</p><div class="calc">dp[0][0] = <b>T</b></div>`
        + `<p>A value known without any calculation is called a <b>base case</b>.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidRule = false, saidSmall = false, saidIndex = false;

    for (let i = 1; i <= n; i++) {
      const w = stones[i - 1];
      let rowNew = false;                            /* this row's first new T is always shown */
      for (let s = 0; s <= half; s++) {
        const key = i + ',' + s, upKey = (i - 1) + ',' + s;
        const without = dp[i - 1][s];
        if (s === 0) {
          dp[i][0] = true;
          const idx = saidIndex ? '' : `<p><code>stones[i - 1]</code> is the ${ORD[i - 1]} stone, because ${L('Java', 'Python')} counts positions from 0.</p>`;
          saidIndex = true;
          r.step({
            phase: 1, lines: [7, 8, 9, 10, 11], views: views(i, 0, { [upKey]: 'read', [key]: 'cur' }, ['i', 'w', 's']),
            html: `<p>Row ${i} begins: the ${ORD[i - 1]} stone, which weighs <b>${w}</b>, may now be used as well. Start with pile weight 0. The empty pile always works, so the T above is copied down. A stone of weight ${w} cannot be in a pile of weight 0.</p><div class="calc">dp[${i}][0] = dp[${i - 1}][0] = <b>T</b></div>${idx}`,
          });
          continue;
        }
        if (s < w) {
          dp[i][s] = without;
          const note = saidSmall ? '' : L(`<p>The test <code>s &gt;= w</code> on line 11 is false, so line 12 is skipped. <code>&amp;&amp;</code> means "and": both parts must be true.</p>`, `<p>The test <code>s &gt;= w</code> is not true, so the line <code>dp[i][s] = True</code> is skipped. <code>and</code> needs both of its parts to be true.</p>`);
          saidSmall = true;
          r.step({
            routine: repeat('small', 2), recap: 'a weight smaller than the stone: copied the cell above',
            phase: 1, lines: [9, 10, 11], views: views(i, s, { [upKey]: 'read', [key]: 'cur' }, ['s']),
            html: `<p>Row ${i}, weight ${s}: this row's stone weighs ${w}, which is more than ${s}, so it cannot be in a pile of weight ${s}. The answer is the same as without this stone: copy the cell above.</p><div class="calc">dp[${i}][${s}] = dp[${i - 1}][${s}] = <b>${tf(without)}</b></div>${note}`,
          });
          continue;
        }
        const rest = s - w, restKey = (i - 1) + ',' + rest;
        const withIt = dp[i - 1][rest];
        const val = without || withIt;
        dp[i][s] = val;
        const firstRule = !saidRule;
        saidRule = true;
        const kind = without ? 'keep' : withIt ? 'new' : 'none';
        const rule = firstRule
          ? `<p>This is the <b>recurrence</b>, the rule that works out one cell from cells already filled. For this row's stone there are only two choices. <b>Leave it out:</b> then the earlier stones must make ${s} on their own, which is the cell above. <b>Put it in:</b> then the earlier stones must make the remaining ${s} - ${w} = ${rest}, which is the cell in the row above, ${w} column${w > 1 ? 's' : ''} to the left. If either is T, weight ${s} can be built.</p>`
          : '';
        const calc = `<div class="calc">dp[${i}][${s}] = dp[${i - 1}][${s}] or dp[${i - 1}][${s} - ${w}] = dp[${i - 1}][${s}] or dp[${i - 1}][${rest}] = ${tf(without)} or ${tf(withIt)} = <b>${tf(val)}</b></div>`;
        let say, recap;
        if (kind === 'new') {
          say = `Row ${i}, weight ${s}; this row's stone weighs ${w}. Without the stone, ${s} cannot be built (F above). With it, the earlier stones must make ${s} - ${w} = ${rest}, and <code>dp[${i - 1}][${rest}]</code> is T. <span class="eq">So ${s} can be built: ${rest === 0 ? `the stone alone weighs ${w}` : `a pile of ${rest} plus this stone of ${w}`}.</span>`;
          recap = `dp[${i}][${s}] = T (${rest === 0 ? `this row's stone of ${w} alone` : `a pile of ${rest} plus this row's stone of ${w}`})`;
        } else if (kind === 'keep') {
          say = `Row ${i}, weight ${s}; this row's stone weighs ${w}. The cell above is already T: ${s} can be built without this stone, so it stays T. (With the stone, the rest would be ${s} - ${w} = ${rest}, and <code>dp[${i - 1}][${rest}]</code> is ${tf(withIt)}.)`;
          recap = 'a weight already T in the row above: stayed T';
        } else {
          say = `Row ${i}, weight ${s}; this row's stone weighs ${w}. Without the stone, ${s} cannot be built (F above). With it, the earlier stones would have to make ${s} - ${w} = ${rest}, and <code>dp[${i - 1}][${rest}]</code> is F as well. Neither choice works.`;
          recap = 'a weight neither choice can build: F';
        }
        const firstNew = kind === 'new' && !rowNew;
        if (kind === 'new') rowNew = true;
        r.step({
          routine: repeat(kind, kind === 'new' ? 3 : 2) && !firstRule && !firstNew, recap,
          phase: 1, lines: kind === 'new' ? [9, 10, 11, 12] : [9, 10, 11],
          views: views(i, s, { [upKey]: 'read', [restKey]: 'read', [key]: 'cur' }, ['s']),
          html: `<p>${say}</p>${calc}${rule}`,
        });
      }
    }

    /* Scan the last row from half downwards for the heaviest pile that can be built. */
    let best = 0;
    const scan = {};
    for (let s = half; s >= 0; s--) {
      const key = n + ',' + s;
      if (dp[n][s]) {
        best = s;
        scan[key] = 'match';
        r.step({
          phase: 2, lines: [16, 17, 18, 19, 20], views: views(n, s, scan, ['s', 'best'], { value: best }),
          html: `<p>The last row uses ${n > 1 ? `all ${n} stones` : 'the only stone'}, so it lists every pile weight that can be built. ${s === half ? `Start at <code>half</code> = ${half}` : `Going down from <code>half</code> = ${half}, the scan reaches ${s}`}: <code>dp[${n}][${s}]</code> is T. <span class="eq">${s} is the heaviest pile that is not over half.</span></p><div class="calc">best = <b>${best}</b></div><p><code>break</code> stops the loop at once, so smaller weights are not looked at.</p>`,
        });
        break;
      }
      scan[key] = 'bad';
      r.step({
        routine: repeat('scan', 2), recap: `no pile weighs ${s}`,
        phase: 2, lines: [16, 17, 18], views: views(n, s, scan, ['s']),
        html: `<p>${s === half ? `The last row uses ${n > 1 ? `all ${n} stones` : 'the only stone'}, so it lists every pile weight that can be built. Start at <code>half</code> = ${half} and go down` : `Still scanning the last row downwards. Next weight, ${s}`}: <code>dp[${n}][${s}]</code> is F. <span class="no">No pile weighs exactly ${s}.</span> Try the next smaller weight.</p>`,
      });
    }

    /* Which stones make the pile: walk up the table from dp[n][best]. */
    const pile = [], other = [];
    for (let i = n, s = best; i >= 1; i--) {
      if (dp[i - 1][s]) other.push(stones[i - 1]);
      else { pile.push(stones[i - 1]); s -= stones[i - 1]; }
    }
    pile.reverse(); other.reverse();
    const ans = total - 2 * best;
    const show = xs => (xs.length ? xs.join(' + ') : 'nothing');
    r.step({
      phase: 2, lines: [23], views: views(n, best, { [n + ',' + best]: 'match' }, ['best'], { value: best }), done: true,
      answer: { label: 'Smallest last stone', text: ans },
      html: `<p><span class="eq">The smallest possible last stone weighs ${ans}.</span> One pile weighs ${best} (${show(pile)}) and the other weighs ${total - best} (${show(other)}).</p><div class="calc">total - 2 × best = ${total} - 2 × ${best} = <b>${ans}</b></div>`
        + `<p>This is correct because the last stone is always the difference of two piles, and the table shows that no pile gets closer to half of ${total} than ${best}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'last-stone-weight-ii',
    category: '2-D DP',
    title: 'Last Stone Weight II',
    subtitle: 'Split the stones into two piles as equal as possible',
    goal: 'Smash stones together two at a time and find the smallest weight that can be left at the end.',
    complexity: 'O(n × total) time · O(n × total) space',
    idea: 'Smashing two stones leaves their difference. However the smashes are ordered, every stone ends up added or subtracted, so the last stone is the difference between two piles. Trying every way to split n stones takes 2ⁿ tries. Instead, build a table of which pile weights are possible, one stone at a time, and pick the possible weight closest to half of the total.',
    insight: both(...[['true', '/'], ['True', '//']].map(([yes, div]) => `<span class="k">dp[i][s] = ${yes} if some of the first i stones weigh exactly s</span>
dp[0][0] = ${yes}                         <span class="k">← base case: the empty pile</span>
dp[i][s] = dp[i-1][s]                   <span class="k">← leave stone i out</span>
        or dp[i-1][s - w]               <span class="k">← put stone i (weight w) in</span>
answer = total - 2 × (largest s ≤ total ${div} 2 with dp[n][s] ${yes})`)),
    code: {
      lang: 'Java',
      lines: [
        'static int lastStoneWeightII(int[] stones) {',
        '    int n = stones.length, total = 0;',
        '    for (int w : stones) total += w;',
        '    int half = total / 2;',
        '    boolean[][] dp = new boolean[n + 1][half + 1];',
        '    dp[0][0] = true;',
        '    for (int i = 1; i <= n; i++) {',
        '        int w = stones[i - 1];',
        '        for (int s = 0; s <= half; s++) {',
        '            dp[i][s] = dp[i - 1][s];',
        '            if (s >= w && dp[i - 1][s - w]) {',
        '                dp[i][s] = true;',
        '            }',
        '        }',
        '    }',
        '    int best = 0;',
        '    for (int s = half; s >= 0; s--) {',
        '        if (dp[n][s]) {',
        '            best = s;',
        '            break;',
        '        }',
        '    }',
        '    return total - 2 * best;',
        '}',
      ],
    },
    inputs: [
      { id: 'stones', label: 'stones (up to 6, sum up to 30)', type: 'ints', max: 6, min: 1, lo: 1, hi: 30, value: [2, 7, 4, 1, 8, 1] },
    ],
    presets: [
      { label: 'classic', values: { stones: [2, 7, 4, 1, 8, 1] } },
      { label: 'perfect split', values: { stones: [3, 4, 5, 2] } },
      { label: 'one giant stone', values: { stones: [2, 3, 9] } },
      { label: 'single stone', values: { stones: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the stone being added and the cell being written' },
      { tone: 'read', label: 'looked at: the cell above (stone left out) and the cell w columns left of it (stone put in)' },
      { tone: 'match', label: 'accepted: the heaviest pile that is not over half' },
      { tone: 'bad', label: 'rejected: a pile weight that cannot be built' },
      { label: 'T = can be built, F = cannot, empty = not worked out yet' },
    ],
    answerHint: 'total minus twice the best pile, once the table is full',
    openAt: 6,
    build,
  });
})();
