/* Jump Game II: fewest jumps, found level by level (indices reachable with 0 jumps, 1 jump, 2 jumps, ...). */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice();
    const n = a.length, lastIdx = n - 1;
    /* the problem promises the end is reachable; refuse inputs where it is not (the loop would never end) */
    let reach = 0;
    for (let i = 0; i < n && i <= reach; i++) reach = Math.max(reach, i + a[i]);
    if (reach < lastIdx) throw new Error('The last index cannot be reached with these numbers. This problem promises that it can: remove the blocking zero.');

    const r = recorder(['Levels']);
    let jumps = 0, l = 0, rr = 0, farthest = null;
    let levelsShown = 0, scans = 0;
    const span = (x, y) => (x === y ? `index ${x}` : `indices ${x} to ${y}`);

    const views = (i, o = {}) => {
      const marks = {};
      const rc = Math.min(rr, lastIdx);
      for (let k = 0; k < n; k++) {
        if (k < l) marks[k] = 'done';
        else if (k > rc) marks[k] = 'dim';
      }
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'nums (value = longest jump from that index)', items: a, marks,
          pointers: { l, r: rc, i: i != null ? i : null, far: farthest == null || farthest === 0 ? null : Math.min(farthest, n) },
          window: [l, rc] },
        { type: 'vars', items: { jumps, l, r: rr > lastIdx ? `${rr} (past the end)` : rr, farthest: farthest == null ? '–' : farthest, 'last index': lastIdx }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> you stand on index 0 of [${a.join(', ')}]. Each number is the longest jump allowed from its position (shorter jumps are fine). What is the smallest number of jumps that gets you to the last index, ${lastIdx}?</p>`
        + `<p><b>The plan:</b> trying every sequence of jumps grows explosively. Instead group the indices into <b>levels</b>: level 0 is the start, level 1 is every index one jump can reach, level 2 is everything one more jump reaches, and so on. The first level that contains the last index tells the answer. Each level is one unbroken stretch of the list, so two markers are enough to describe it.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> shows the numbers, with positions (indices) counted from 0. Pointers <code>l</code> and <code>r</code> mark the left and right end of the current level, and the shaded band between them is that level. Right now it is just index 0, reached with 0 jumps. Pointer <code>i</code> will walk through the level, and <code>far</code> will mark the farthest index a jump from this level can reach. The chips show <code>jumps</code>, <code>l</code>, <code>r</code>, <code>farthest</code> and the <code>last index</code>.</p>`,
    });

    while (rr < lastIdx) {
      farthest = 0;
      levelsShown++;
      r.step({
        lines: [3, 4], views: views(null, { hot: ['farthest'] }),
        html: levelsShown === 1
          ? `<p>The level's right end, <code>r</code> = ${rr}, is before the last index ${lastIdx}, so the end is not reached yet with ${jumps} jumps. Scan every index of this level (${span(l, rr)}) and note the farthest index any of them can jump to. <code>farthest</code> starts at 0.</p>`
          : `<p><code>r</code> = ${rr} is still before the last index ${lastIdx}, so ${jumps} jump${jumps === 1 ? ' is' : 's are'} not enough. Scan this level, ${span(l, rr)}, with <code>farthest</code> reset to 0.</p>`,
      });
      for (let i = l; i <= rr; i++) {
        const old = farthest, cand = i + a[i];
        farthest = Math.max(farthest, cand);
        const grew = farthest > old;
        scans++;
        r.step({
          lines: [5, 6], views: views(i, { marks: { [i]: 'cur' }, hot: grew ? ['farthest'] : [] }),
          html: `<p>From index ${i} the longest jump is ${a[i]}, landing on index ${cand}${cand > lastIdx ? ', past the end' : ''}.${a[i] === 0 ? ' A 0 means no jump is possible from here.' : ''}</p>`
            + `<div class="calc">farthest = max(${old}, ${i} + ${a[i]}) = <b>${farthest}</b>  ${grew ? '<span class="eq">reach grows</span>' : '<span class="rd">no gain</span>'}</div>`
            + (scans === 1 ? `<p><code>${L('Math.max', 'max')}</code> gives the larger of two numbers, so <code>farthest</code> only ever moves forward.</p>` : ''),
        });
      }
      const oldL = l, oldR = rr;
      l = rr + 1; rr = farthest; jumps++;
      const far = farthest;
      farthest = null;
      r.step({
        lines: [8, 9, 10], views: views(null, { hot: ['jumps', 'l', 'r'] }),
        html: `<p>This level (${span(oldL, oldR)}) is fully scanned, and the best any of its indices can do is reach index ${far}. Shorter jumps are allowed, so one more jump reaches every index from ${oldR + 1} to ${Math.min(far, lastIdx)}. That stretch is the next level.</p>`
          + `<div class="calc">l = ${oldR} + 1 = <b>${l}</b>,  r = farthest = <b>${far}</b>,  jumps = ${jumps - 1} + 1 = <b>${jumps}</b></div>`
          + (levelsShown === 1 ? `<p>Every index in the band now needs exactly ${jumps} jump${jumps === 1 ? '' : 's'}: it could not be reached with fewer, or it would have been in an earlier level. <code>${L('jumps++', 'jumps += 1')}</code> is shorthand for "add 1 to jumps".</p>` : '')
          + (rr > lastIdx ? `<p>${rr} is past the last index, so the band stops at index ${lastIdx}.</p>` : ''),
      });
    }

    r.step({
      lines: [3, 12], views: views(null, { marks: { [lastIdx]: 'match' }, hot: ['jumps'] }), done: true,
      answer: { label: 'Fewest jumps', text: jumps },
      html: (n === 1
        ? `<p>The list has one position, so the start is already the last index: <code>r</code> = 0 is not less than ${lastIdx} and the loop never runs. <span class="eq">Return jumps = 0.</span></p>`
        : `<p><code>r</code> = ${rr} is no longer before the last index ${lastIdx}: the current level contains it. <span class="eq">Return jumps = ${jumps}.</span></p>`)
        + `<p>This is a greedy method: at each level it takes the choice that looks best right now, the farthest reach of the whole level, and never goes back. That is safe because shorter jumps are always allowed, so pushing the level's right end as far as possible never skips an index in between. Level k is therefore exactly the set of indices that need k jumps, and the first level holding the last index gives the smallest count.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'jump-game-ii',
    category: 'Greedy',
    title: 'Jump Game II',
    subtitle: 'Count levels of reach: one level per jump',
    goal: 'Find the smallest number of hops that takes you from the first position of a list to the last, when each number is the longest hop allowed from its position.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Each number is the longest jump allowed from that index, and the last index is promised to be reachable. Trying every jump sequence is exponential. Instead treat the list like floors of a building: the indices reachable with k jumps form one unbroken stretch [l, r]. Scanning that stretch for its farthest reach gives the stretch for k + 1 jumps.',
    insight: `<span class="k">invariant: indices l..r need exactly "jumps" jumps</span>
farthest = max of i + nums[i] for i in l..r
next level: l = r + 1, r = farthest, jumps + 1
<span class="k">stop when r reaches the last index</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int jump(int[] nums) {',
        '    int jumps = 0, l = 0, r = 0;',
        '    while (r < nums.length - 1) {',
        '        int farthest = 0;',
        '        for (int i = l; i <= r; i++) {',
        '            farthest = Math.max(farthest, i + nums[i]);',
        '        }',
        '        l = r + 1;',
        '        r = farthest;',
        '        jumps++;',
        '    }',
        '    return jumps;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 9, up to 10; the end must be reachable)', type: 'ints', max: 10, min: 1, lo: 0, hi: 9, value: [2, 3, 1, 1, 4] },
    ],
    presets: [
      { label: 'two jumps', values: { nums: [2, 3, 1, 1, 4] } },
      { label: 'wide levels', values: { nums: [4, 1, 1, 3, 1, 1, 1] } },
      { label: 'one step at a time', values: { nums: [1, 1, 1, 1] } },
      { label: 'already there', values: { nums: [0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: index i being scanned' },
      { tone: 'match', label: 'accepted: the last index, reached' },
      { tone: 'done', label: 'finished: earlier levels' },
      { tone: 'dim', label: 'not in play yet: beyond the current level' },
      { label: 'shaded band = the current level (l to r) · far = farthest reach found in this level' },
    ],
    answerHint: 'Not decided yet',
    openAt: 6,
    build,
  });
})();
