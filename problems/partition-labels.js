/* Partition Labels: record the last index of every letter, then grow a window until i reaches its end. */
(function () {
  const { recorder } = AlgoLab;

  function build({ s }, L) {
    const str = String(s).toLowerCase();
    if (!/^[a-z]+$/.test(str)) throw new Error('String: use letters a to z only.');
    const n = str.length;
    const r = recorder(['Record last positions', 'Cut the parts']);
    const letters = [...new Set(str)];                 /* in order of first appearance: the columns of the table */
    const col = {}; letters.forEach((c, k) => { col[c] = k; });
    const last = {};
    const sizes = [];
    const partOf = new Array(n).fill(null);            /* index -> finished part number */
    let start = 0, end = 0;

    const views = (o = {}) => {
      const sm = {};
      for (let k = 0; k < n; k++) if (partOf[k] != null) sm[k] = 'match';
      Object.assign(sm, o.cells);
      const gm = {};
      Object.entries(o.cols || {}).forEach(([c, tone]) => { gm['0,' + col[c]] = tone; gm['1,' + col[c]] = tone; });
      const zm = {}; sizes.forEach((_, k) => { zm[k] = 'match'; });
      return [
        { type: 'array', label: 's', items: str.split(''), marks: sm,
          pointers: { i: o.i ?? null, start: o.cut && start < n ? start : null, end: o.cut && !o.noBand ? end : null },
          window: o.cut && !o.noBand && start < n ? [start, Math.max(start, end)] : undefined },
        { type: 'grid', label: 'last (the last index where each letter appears)', rowLabels: ['letter', 'last'],
          cells: [letters, letters.map(c => (c in last ? last[c] : ''))], marks: gm },
        { type: 'array', label: 'sizes (the answer: length of each part)', items: sizes, marks: zm, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { i: o.i ?? '–', start: o.cut ? start : '–', end: o.cut ? end : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> cut the string "${str}" into as many parts as possible so that every letter appears in only one part. Report the length of each part.</p>`
        + `<p><b>The plan:</b> trying every set of cut points is far too slow. The trick: a part that contains a letter must stretch at least to that letter's <i>last</i> appearance. So first note the last position of every letter, then walk along the string stretching the current part, and cut as soon as nothing forces it to go further.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, with positions (indices) counted from 0, and the pointer <code>i</code> marks the letter being read. The table <code>last</code> will hold, for each letter, the last index where it appears (the code stores this in ${L('an array', 'a list')} of 26 numbers, one per letter of the alphabet; only the letters of this string are drawn). Later a shaded band from <code>start</code> to <code>end</code> will show the part being built, and <code>sizes</code> collects the lengths of the finished parts.</p>`,
    });

    /* ---- phase 1 ---- */
    const seen = { fresh: 0, again: 0 };
    for (let i = 0; i < n; i++) {
      const c = str[i], kind = c in last ? 'again' : 'fresh', before = last[c];
      last[c] = i;
      const routine = seen[kind] >= 2;
      seen[kind]++;
      r.step({
        phase: 0, routine, recap: `last['${c}'] set to ${i}`,
        lines: [3, 4], views: views({ i, cells: { [i]: 'cur' }, cols: { [c]: 'cur' } }),
        html: (i === 0 ? L(`<p><code>s.charAt(i) - 'a'</code> turns a letter into a number: 'a' gives 0, 'b' gives 1, up to 'z' = 25. That number picks the letter's slot in <code>last</code>.</p>`,
          `<p><code>ord</code> gives the code number of a character. So <code>ord(s[i]) - ord("a")</code> turns a letter into a number: "a" gives 0, "b" gives 1, up to "z" = 25. That number picks the letter's slot in <code>last</code>.</p>`) : '')
          + (kind === 'fresh'
            ? `<p>Index ${i} holds '${c}', seen for the first time. Write ${i} as its last index so far.</p>`
            : `<p>Index ${i} holds '${c}' again. Overwrite its entry: ${before} becomes ${i}. Because the walk goes left to right, the final value left in each slot is the letter's true last index.</p>`)
          + `<div class="calc">last['${c}'] = <b>${i}</b></div>`,
      });
    }

    /* ---- phase 2 ---- */
    const seen2 = { first: 0, grow: 0, stay: 0 };
    let saidCut = false;
    for (let i = 0; i < n; i++) {
      const c = str[i], old = end;
      end = Math.max(end, last[c]);
      const grew = end > old;
      const first = i === start;
      const kind = first ? 'first' : grew ? 'grow' : 'stay';   /* a stretch in the middle of a part is its own kind of move */
      const willCut = i === end;
      const routine = !first && !willCut && seen2[kind] >= 2;
      seen2[kind]++;
      r.step({
        phase: 1, routine, recap: grew ? `'${c}' at index ${i} pushed end from ${old} to ${end}` : `'${c}' at index ${i} ends by ${last[c]}, end stays ${end}`,
        lines: [8, 9], views: views({ i, cut: true, cells: { [i]: 'cur' }, cols: { [c]: 'read' }, hot: grew ? ['end'] : [] }),
        html: (i === 0 ? `<p>The table is complete. Now walk the string again. <code>start</code> is where the current part begins and <code>end</code> is the furthest index it is forced to reach.</p>` : '')
          + (first && i > 0 ? `<p>A new part starts at index ${i}.</p>` : '')
          + `<p>Index ${i} holds '${c}', whose last appearance is at index ${last[c]}. `
          + (grew
            ? `That is beyond <code>end</code> = ${old}, so the part must stretch to ${end} to keep every '${c}' together.</p>`
            : (last[c] === old && first && i > 0 ? `That is exactly where <code>end</code> already points, so the part is not stretched.</p>`
              : `The part already reaches index ${old}, so nothing changes.</p>`))
          + `<div class="calc">end = max(${old}, ${last[c]}) = <b>${end}</b>  ${grew ? '<span class="rd">part grows</span>' : '<span class="eq">no change</span>'}</div>`,
      });
      if (willCut) {
        const size = end - start + 1, from = start;
        sizes.push(size);
        for (let k = start; k <= end; k++) partOf[k] = sizes.length - 1;
        start = i + 1;
        r.step({
          lines: [10, 11, 12], views: views({ i, cut: true, noBand: true, hot: ['start'] }),
          answer: { label: 'Part sizes so far', text: `[${sizes.join(', ')}]` },
          html: `<p><span class="eq"><code>i</code> = ${i} has reached <code>end</code> = ${end}: cut here.</span> Every letter from index ${from} to ${i} has its last appearance inside this stretch, so none of them shows up later.</p>`
            + `<div class="calc">size = ${end} - ${from} + 1 = <b>${size}</b></div>`
            + `<p>${start < n ? `The next part starts at <code>start</code> = ${i} + 1 = ${start}.` : `That was the last letter of the string.`}${saidCut ? '' : ` Cutting at the first possible moment keeps this part as short as it can be, which leaves the most room for further parts.`}</p>`,
        });
        saidCut = true;
      }
    }

    r.step({
      lines: [15], views: views({}), done: true, answer: { label: 'Part sizes', text: `[${sizes.join(', ')}]` },
      html: `<p><span class="eq">The string splits into ${sizes.length} part${sizes.length > 1 ? 's' : ''} of size${sizes.length > 1 ? 's' : ''} [${sizes.join(', ')}].</span> Return <code>sizes</code>.</p>`
        + `<p>This is a <b>greedy</b> method: it takes the choice that looks best right now (cut the moment <code>i</code> meets <code>end</code>) and never goes back. That is safe because a part cannot end before <code>end</code> without splitting a letter, and cutting exactly there makes each part as short as the rules allow, so no other way of cutting can produce more parts.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'partition-labels',
    category: 'Greedy',
    title: 'Partition Labels',
    subtitle: 'Stretch each part to the last index of its letters',
    goal: 'Cut a string into as many parts as possible so that no letter appears in two different parts.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Cut the string into the most parts such that each letter lives in exactly one part. Trying every set of cut points is exponential. A part holding a letter must reach that letter\'s last appearance, so record the last index of every letter, then sweep once: stretch <code>end</code> to the furthest last index seen, and cut when <code>i</code> catches up with it.',
    insight: `<span class="k">last[c] = last index where letter c appears</span>
end = max(end, last[s[i]])  <span class="k">→ the part must reach this far</span>
i == end  <span class="k">→ cut here, size = end - start + 1</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> partitionLabels(String s) {',
        '    int[] last = new int[26];',
        '    for (int i = 0; i < s.length(); i++) {',
        "        last[s.charAt(i) - 'a'] = i;",
        '    }',
        '    List<Integer> sizes = new ArrayList<>();',
        '    int start = 0, end = 0;',
        '    for (int i = 0; i < s.length(); i++) {',
        "        end = Math.max(end, last[s.charAt(i) - 'a']);",
        '        if (i == end) {',
        '            sizes.add(end - start + 1);',
        '            start = i + 1;',
        '        }',
        '    }',
        '    return sizes;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'String (letters a to z, up to 14)', type: 'text', max: 14, min: 1, value: 'ababcbacadefde' },
    ],
    presets: [
      { label: 'two parts', values: { s: 'ababcbacadefde' } },
      { label: 'one big part', values: { s: 'eccbbbbdec' } },
      { label: 'every letter alone', values: { s: 'abc' } },
      { label: 'three parts', values: { s: 'aabbcdc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter at index i' },
      { tone: 'read', label: 'looked at: that letter\'s entry in the last table' },
      { tone: 'match', label: 'accepted: letters of a finished part, and its size' },
      { label: 'shaded band = the part being built, from start to end' },
    ],
    answerHint: 'No part cut yet',
    openAt: 16,
    build,
  });
})();
