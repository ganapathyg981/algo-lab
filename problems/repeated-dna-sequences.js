/* Repeated DNA Sequences: slide a window of 10 letters over the string; a set remembers every window seen. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const LEN = 10;

  function build({ s: raw }, L) {
    const s = String(raw).toUpperCase();
    if (!/^[ACGT]+$/.test(s)) throw new Error('Use only the letters A, C, G and T.');
    const n = s.length, m = Math.max(0, n - LEN + 1);   /* m = number of windows */
    const r = recorder(['Slide the window']);
    const seen = [], res = [], seenAt = {};
    const rows = Math.max(1, m);
    let cur = null;
    const views = (o = {}) => {
      const cells = [];
      for (let k = 0; k < rows; k++) cells.push([seen[k] || '', res[k] || '']);
      return [
        { type: 'array', label: 's', items: [...s], marks: o.sMarks || {}, pointers: { l: o.l ?? null }, window: o.window },
        { type: 'vars', items: { l: o.l ?? '–', 'l + 10': o.l == null ? '–' : o.l + LEN, cur: cur || '–' }, hot: o.hot || [] },
        { type: 'grid', label: 'the two sets: seen (windows met so far) and res (windows met more than once)', colLabels: ['seen', 'res'],
          rowLabels: cells.map((c, k) => String(k + 1)), cells, marks: o.gridMarks || {} },
      ];
    };
    const soFar = () => ({ label: 'Repeated so far', text: res.length ? res.join(', ') : 'none' });

    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> the string <code>${esc(s)}</code> is a piece of DNA, written with the letters A, C, G and T. Find every run of <b>10 letters in a row</b> that appears in it more than once.</p>`
        + `<p><b>The plan:</b> comparing every 10-letter run with every other one takes about n × n comparisons. The trick: slide a 10-letter window along the string one step at a time and keep a <b>set</b> of the windows already met. A window that is already in the set is a repeat.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> <code>s</code> is the string, ${n} letter${n === 1 ? '' : 's'} with indexes 0 to ${n - 1}. The shaded band will be the current window, starting at the pointer <code>l</code>; the chip <code>cur</code> shows its 10 letters.</p>`
        + `<p>A set (${L('HashSet', 'a Python <code>set</code>')}) is a collection that holds each value only once and can answer "is this in here?" at once, without searching. <code>seen</code> collects every window met so far, and <code>res</code> collects the answers.</p>`,
    });

    let shownA = 0, saidDup = false, saidHit = false, saidMiss = false;
    for (let l = 0; l + LEN <= n; l++) {
      cur = s.substring(l, l + LEN);
      shownA++;
      r.step({
        routine: shownA > 2, recap: `window moved to l = ${l}: ${cur}`, answer: soFar(),
        lines: [4, 5], views: views({ l, window: [l, l + LEN - 1], hot: ['cur'] }),
        html: (l === 0
          ? `<p>${L(`l = 0, and l + 10 = 10 is not more than the length ${n}, so a full window fits.`, `l = 0. <code>range(len(s) - 10 + 1)</code> lets l run from 0 to ${m - 1}: the starts where a full window of 10 letters fits.`)} <code>${L('s.substring(l, l + 10)', 's[l:l + 10]')}</code> cuts out the letters from index l up to, but not including, index l + 10: here indexes 0 to 9.</p>`
          : `<p>Slide the window one letter to the right: l = ${l}. Since l + 10 = ${l + LEN} is not more than ${n}, a full window still fits. It drops the letter '${s[l - 1]}' on the left and takes in '${s[l + LEN - 1]}' on the right.</p>`)
          + `<div class="calc">cur = ${L(`s.substring(${l}, ${l + LEN})`, `s[${l}:${l + LEN}]`)} = <b>${cur}</b></div>`,
      });

      const at = seen.indexOf(cur);
      if (at >= 0) {
        const had = res.indexOf(cur);
        if (had < 0) res.push(cur);
        const rAt = res.indexOf(cur), f = seenAt[cur];
        const sMarks = {};
        for (let t = l; t < l + LEN; t++) sMarks[t] = 'match';
        r.step({
          answer: soFar(), lines: [6, 7], views: views({ l, window: [l, l + LEN - 1], sMarks, gridMarks: { [at + ',0']: 'read', [rAt + ',1']: 'match' } }),
          html: `<p>Window at l = ${l}: <code>${cur}</code>. Is it in <code>seen</code>? <span class="eq">Yes</span> (amber): the same 10 letters were stored when the window started at index ${f}. So this sequence appears at least twice.</p>`
            + (had < 0 ? `<p><code>res.add(cur)</code> puts it into the answer set.${saidHit ? '' : ' The two copies may overlap; that is allowed.'}</p>`
              : `<p><code>res.add(cur)</code> is called, but <code>res</code> already holds it${saidDup ? '.' : ', and a set keeps each value only once. That is why <code>res</code> is a set and not a list: the answer must not name a sequence twice.'}</p>`),
        });
        saidHit = true;
        if (had >= 0) saidDup = true;
      } else {
        seen.push(cur);
        seenAt[cur] = l;
        r.step({
          answer: soFar(), lines: [6, 8, 9], views: views({ l, window: [l, l + LEN - 1], gridMarks: { [(seen.length - 1) + ',0']: 'cur' } }),
          html: `<p>Window at l = ${l}: <code>${cur}</code>. Is it in <code>seen</code>? <span class="rd">No</span>, this is the first time these 10 letters show up${saidMiss ? '' : ' (the set was empty)'}. <code>seen.add(cur)</code> stores it, so that a later window with the same letters will be recognised.</p>`,
        });
        saidMiss = true;
      }
    }

    cur = null;
    const gm = {};
    res.forEach((v, k) => { gm[k + ',1'] = 'match'; });
    r.step({
      lines: [3, 11], views: views({ gridMarks: gm }), done: true, answer: { label: 'Repeated sequences', text: res.length ? res.join(', ') : 'none' },
      html: (m === 0
        ? `<p>The string has only ${n} letter${n === 1 ? '' : 's'}, so not even one window of 10 fits: ${L(`l + 10 = 10 is more than ${n}`, `<code>range(len(s) - 10 + 1)</code> is empty`)} and the loop never runs. <span class="no">Nothing can repeat.</span></p>`
        : L(`<p>l = ${m}: l + 10 = ${m + LEN} is more than the length ${n}, so no full window is left and the loop stops.</p>`, `<p>l has been every start from 0 to ${m - 1}. A window starting at ${m} would end past the length ${n}, so the <code>range</code> is used up and the loop stops.</p>`)
          + (res.length ? `<p><span class="eq">Repeated: ${res.join(', ')}.</span></p>` : `<p><span class="no">All ${m} window${m === 1 ? ' was' : 's were'} different, so nothing repeats.</span></p>`))
        + `<p>Why it is correct: every run of 10 letters is the window for exactly one value of l, and a run goes into <code>res</code> exactly when the same letters were already stored by an earlier window.</p>`,
    });
    return r.finish();
  }

  const insight = cut => `cur = ${cut}   <span class="k">the window that starts at l</span>
cur in seen?  yes → res.add(cur)
              no  → seen.add(cur)
<span class="k">res is a set, so a sequence met 3 times is still listed once</span>`;

  AlgoLab.register({
    id: 'repeated-dna-sequences',
    category: 'Sliding Window',
    title: 'Repeated DNA Sequences',
    subtitle: 'A window of 10 letters and a set of windows seen',
    goal: 'Find every run of 10 letters that appears more than once in the DNA string.',
    complexity: 'O(n) windows of 10 letters · O(n) space',
    idea: 'Report every 10-letter sequence that occurs more than once. Comparing every window with every other takes about n × n comparisons. Slide one window along the string and remember each window in a hash set: meeting a window that is already there means a repeat. (A faster variant packs each letter into 2 bits so a window becomes one number; the idea is the same.)',
    insight: both(insight('s.substring(l, l + 10)'), insight('s[l:l + 10]')),
    code: {
      lang: 'Java',
      lines: [
        'static List<String> findRepeatedDnaSequences(String s) {',
        '    Set<String> seen = new HashSet<>();',
        '    Set<String> res = new HashSet<>();',
        '    for (int l = 0; l + 10 <= s.length(); l++) {',
        '        String cur = s.substring(l, l + 10);',
        '        if (seen.contains(cur)) {',
        '            res.add(cur);',
        '        } else {',
        '            seen.add(cur);',
        '        }',
        '    }',
        '    return new ArrayList<>(res);',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'DNA string (A, C, G, T; up to 16 letters)', type: 'text', max: 16, min: 1, value: 'ACGACGACGACGAT' },
    ],
    presets: [
      { label: 'one repeat', values: { s: 'ACGACGACGACGAT' } },
      { label: '13 × A', values: { s: 'AAAAAAAAAAAAA' } },
      { label: 'two repeats', values: { s: 'ACGACGACGACGAC' } },
      { label: 'shorter than 10', values: { s: 'ACGTACGT' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the window just stored in seen' },
      { tone: 'read', label: 'looked up: the entry of seen that equals the current window' },
      { tone: 'match', label: 'accepted: a repeated sequence, in s and in res' },
      { label: 'the shaded band on s is the current window of 10 letters' },
    ],
    answerHint: 'Repeated so far: none',
    openAt: 3,
    build,
  });
})();
