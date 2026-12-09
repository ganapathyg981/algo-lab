/* Merge Triplets to Form Target Triplet: skip any triplet with a value above the target, use all the others. */
(function () {
  const { recorder, both } = AlgoLab;
  const MAX = 6, HI = 20;

  function parse(text) {
    const rows = String(text).replace(/[\[\]()]/g, '').split(/[;|]/).filter(x => x !== '');
    if (!rows.length || rows.length > MAX) throw new Error(`Triplets: enter 1 to ${MAX} triplets, separated by semicolons.`);
    return rows.map(row => {
      const xs = row.split(',').filter(x => x !== '').map(Number);
      if (xs.length !== 3 || xs.some(x => !Number.isInteger(x) || x < 1 || x > HI)) throw new Error(`Triplets: write each as three whole numbers from 1 to ${HI}, like 2,5,3; 1,8,4`);
      return xs;
    });
  }

  function build({ triplets, target }, L) {
    const T = L('true', 'True'), F = L('false', 'False'), B = v => (v ? T : F);
    const ts = typeof triplets === 'string' ? parse(triplets) : triplets.map(t => t.slice());
    const tg = target.slice();
    if (tg.length !== 3) throw new Error('Target: enter exactly 3 numbers.');
    const r = recorder(['Scan the triplets']);
    const found = [false, false, false];
    const merged = [null, null, null];              /* what merging every kept triplet gives so far */
    const rowTone = {};                             /* row -> 'dim' (skipped) | 'done' (kept, processed) */
    const kept = {};                                /* "row,col" -> true where a kept triplet supplied a target value */

    const views = (o = {}) => {
      const gm = {};
      ts.forEach((_, row) => { if (rowTone[row]) for (let k = 0; k < 3; k++) gm[row + ',' + k] = rowTone[row]; });
      Object.keys(kept).forEach(key => { gm[key] = 'match'; });
      Object.assign(gm, o.cells);
      const fm = {}; found.forEach((f, k) => { if (f) fm[k] = 'match'; });
      const mm = {}; merged.forEach((v, k) => { if (v === tg[k]) mm[k] = 'match'; });
      return [
        { type: 'grid', label: 'triplets (one per row)', cells: ts, marks: gm, rowLabels: ts.map((_, k) => 't' + k), colLabels: ['[0]', '[1]', '[2]'] },
        { type: 'array', label: 'target', items: tg, marks: o.target || {} },
        { type: 'array', label: 'found (is each target value supplied yet?)', items: found.map(B), marks: { ...fm, ...o.found } },
        { type: 'array', label: 'merge of all triplets kept so far', items: merged.map(v => (v == null ? '–' : v)), marks: mm },
        { type: 'vars', items: { t: o.t != null ? `t${o.t} = [${ts[o.t].join(', ')}]` : '–' }, hot: o.t != null ? ['t'] : [] },
      ];
    };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> you may <b>merge</b> two triplets (groups of three numbers): the result keeps the larger number at each position, so [2, 5, 3] merged with [1, 8, 4] is [2, 8, 4]. Can some merges of these ${ts.length} triplet${ts.length > 1 ? 's' : ''} produce exactly the target [${tg.join(', ')}]?</p>`
        + `<p><b>The plan:</b> trying every subset of triplets doubles the work with each triplet. The trick: merging can only raise a number, never lower it. So throw out every triplet that has a number above the target, merge <i>all</i> the rest, and check that each target number turned up.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the table shows the triplets, one per row, with positions [0], [1], [2] across the top. Below it is the <code>target</code>. <code>found</code> has one ${T}/${F} flag per position: it turns ${T} once a usable triplet has exactly the target number there. The last row is not in the code: it shows what merging all kept triplets gives so far, so you can watch it grow toward the target. The chip <code>t</code> is the triplet being examined.</p>`,
    });

    let skips = 0;
    ts.forEach((t, row) => {
      const over = [0, 1, 2].filter(k => t[k] > tg[k]);
      const cells = {}, tm = {};
      for (let k = 0; k < 3; k++) { cells[row + ',' + k] = over.includes(k) ? 'bad' : 'read'; tm[k] = 'read'; }
      if (over.length) {
        const k = over[0];
        rowTone[row] = 'dim';
        r.step({
          routine: skips >= 2, recap: `t${row} = [${t.join(', ')}] skipped: ${t[k]} is above target ${tg[k]}`,
          lines: [3, 4, 5], views: views({ t: row, cells, target: tm }),
          html: `<p>Compare t${row} = [${t.join(', ')}] with the target, position by position.</p><div class="calc">t[${k}] = ${t[k]} &gt; target[${k}] = ${tg[k]}  <span class="no">too big: skip</span></div>`
            + `<p>If this triplet were ever merged in, position [${k}] would become at least ${t[k]} and could never come back down to ${tg[k]}. So it must never be used.${skips === 0 ? ` <code>${L('||', 'or')}</code> ${L('means "or"', 'joins the three tests')}: one position too big is enough.` + ' <code>continue</code> jumps straight to the next triplet.' : ''}</p>`,
        });
        skips++;
        return;
      }
      r.step({
        lines: [3, 4, 5], views: views({ t: row, cells, target: tm }),
        html: `<p>Compare t${row} = [${t.join(', ')}] with the target, position by position.</p><div class="calc">${[0, 1, 2].map(k => `${t[k]} ≤ ${tg[k]}`).join(',  ')}  <span class="eq">nothing too big</span></div>`
          + `<p>No number is above its target, so merging this triplet in can do no harm: it can never push a position past the target. Keep it.</p>`,
      });
      const hits = [0, 1, 2].filter(k => t[k] === tg[k]);
      const fresh = hits.filter(k => !found[k]);
      hits.forEach(k => { found[k] = true; kept[row + ',' + k] = true; });
      for (let k = 0; k < 3; k++) merged[k] = merged[k] == null ? t[k] : Math.max(merged[k], t[k]);
      rowTone[row] = 'done';
      const c2 = {}, f2 = {}, t2 = {};
      for (let k = 0; k < 3; k++) c2[row + ',' + k] = 'cur';
      hits.forEach(k => { c2[row + ',' + k] = 'match'; t2[k] = 'match'; f2[k] = 'match'; });
      r.step({
        lines: [6, 7], views: views({ t: row, cells: c2, target: t2, found: f2 }),
        html: `<p>Now see where t${row} gives <i>exactly</i> the target number.</p><div class="calc">${[0, 1, 2].map(k => `${t[k]} ${t[k] === tg[k] ? '=' : '≠'} ${tg[k]}`).join(',  ')}</div>`
          + (hits.length
            ? `<p>${hits.map(k => `Position [${k}] matches (${t[k]})`).join('. ')}${fresh.length ? `, so <code>found[${fresh.join('], found[')}]</code> ${fresh.length > 1 ? 'are' : 'is'} now ${T}` : `, but ${hits.length > 1 ? 'those flags were' : 'that flag was'} already ${T}`}.</p>`
            : `<p>No position matches, so no flag changes. The triplet is harmless but adds nothing we need.</p>`)
          + `<p>Merging all kept triplets so far gives [${merged.join(', ')}].</p>`,
      });
    });

    const ok = found.every(Boolean);
    const missing = [0, 1, 2].filter(k => !found[k]);
    const tm = {}, fm = {};
    [0, 1, 2].forEach(k => { tm[k] = found[k] ? 'match' : 'bad'; fm[k] = found[k] ? 'match' : 'bad'; });
    r.step({
      lines: [10], views: views({ target: tm, found: fm }), done: true,
      answer: { label: 'Target can be formed', text: B(ok) },
      html: `<p>All triplets are scanned. ${L('<code>&amp;&amp;</code> means "and": the answer is true only if all three flags are true.', '<code>and</code> joins the three flags: the answer is True only if all three flags are True.')}</p><div class="calc">found = [${found.map(B).join(', ')}]  ${ok ? `<span class="eq">all ${T}</span>` : `<span class="no">not all ${T}</span>`}</div>`
        + (ok
          ? `<p><span class="eq">Merging the kept triplets gives exactly [${merged.join(', ')}], the target.</span> Return <code>${T}</code>.</p>`
          : `<p><span class="no">No usable triplet has ${missing.map(k => `${tg[k]} at position [${k}]`).join(', and none has ')}.</span> Merging can only copy numbers that already exist, so the target cannot be built. Return <code>${F}</code>.</p>`)
        + `<p>This is a <b>greedy</b> method: for each triplet it takes the choice that looks best right now (use it unless it is too big) and never goes back. That is safe because a merge only ever raises numbers: a too-big triplet ruins the result for good, and every other triplet can only help, so there is never a reason to leave one out.</p>`,
    });
    return r.finish();
  }

  const insight = yes => `<span class="k">merge = larger number at each position; numbers only go up</span>
any t[k] &gt; target[k]  <span class="k">→ skip the triplet, it can never be used</span>
t[k] == target[k]     <span class="k">→ found[k] = ${yes}</span>
<span class="k">answer: found[0] and found[1] and found[2]</span>`;

  AlgoLab.register({
    id: 'merge-triplets-to-form-target-triplet',
    category: 'Greedy',
    title: 'Merge Triplets to Form Target Triplet',
    subtitle: 'Drop every triplet that overshoots, use all the rest',
    goal: 'Decide whether some of the given triplets can be merged, taking the larger number at each position, to give exactly the target triplet.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Merging two triplets keeps the larger number at each position. Trying every subset of triplets takes 2ⁿ attempts. Merging never lowers a number, so a triplet with any number above the target is poison and every other triplet is harmless. Skip the poison ones, and check that each target number appears in its position among the rest.',
    insight: both(insight('true'), insight('True')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean mergeTriplets(int[][] triplets, int[] target) {',
        '    boolean[] found = new boolean[3];',
        '    for (int[] t : triplets) {',
        '        if (t[0] > target[0] || t[1] > target[1]',
        '                || t[2] > target[2]) continue;',
        '        for (int k = 0; k < 3; k++) {',
        '            if (t[k] == target[k]) found[k] = true;',
        '        }',
        '    }',
        '    return found[0] && found[1] && found[2];',
        '}',
      ],
    },
    inputs: [
      { id: 'triplets', label: `Triplets as a,b,c; a,b,c (up to ${MAX}, numbers 1 to ${HI})`, type: 'text', max: 80, min: 5, value: '2,5,3; 1,8,4; 1,7,5' },
      { id: 'target', label: 'target (3 numbers)', type: 'ints', max: 3, min: 3, lo: 1, hi: HI, value: [2, 7, 5] },
    ],
    presets: [
      { label: 'one triplet is poison', values: { triplets: '2,5,3; 1,8,4; 1,7,5', target: [2, 7, 5] } },
      { label: 'a value never appears', values: { triplets: '3,4,5; 4,5,6; 1,2,2', target: [3, 2, 5] } },
      { label: 'three pieces', values: { triplets: '2,5,3; 2,3,4; 1,2,5; 5,2,3', target: [5, 5, 5] } },
      { label: 'already the target', values: { triplets: '4,4,4', target: [4, 4, 4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the kept triplet being checked for matches' },
      { tone: 'read', label: 'comparing: triplet numbers against the target numbers' },
      { tone: 'match', label: 'accepted: a number equal to its target, and its flag' },
      { tone: 'bad', label: 'rejected: a number above its target, or a target number never supplied' },
      { tone: 'done', label: 'finished: a kept triplet, already merged in' },
      { tone: 'dim', label: 'ruled out: a skipped triplet' },
    ],
    answerHint: 'Not decided yet',
    openAt: 4,
    build,
  });
})();
