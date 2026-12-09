/* Permutations II: backtracking with a used[] array; among equal numbers the left one must be used first. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    '',
    'static List<List<Integer>> permuteUnique(int[] nums) {',
    '    Arrays.sort(nums);',
    '    backtrack(nums, new boolean[nums.length], new ArrayList<>());',
    '    return res;',
    '}',
    '',
    'static void backtrack(int[] nums, boolean[] used, List<Integer> perm) {',
    '    if (perm.size() == nums.length) {',
    '        res.add(new ArrayList<>(perm));',
    '        return;',
    '    }',
    '    for (int i = 0; i < nums.length; i++) {',
    '        if (used[i]) continue;',
    '        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;',
    '        used[i] = true;',
    '        perm.add(nums[i]);',
    '        backtrack(nums, used, perm);',
    '        perm.remove(perm.size() - 1);',
    '        used[i] = false;',
    '    }',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    sort: ln('Arrays.sort'), first: ln('new boolean'), ret: ln('return res'), head: ln('static void backtrack'),
    full: ln('perm.size() == nums.length'), save: ln('res.add'), back: ln('        return;'), loop: ln('for (int i'),
    used: ln('if (used[i])'), twin: ln('!used[i - 1]'), mark: ln('used[i] = true'), add: ln('perm.add'),
    rec: ln('backtrack(nums, used, perm)'), undo: ln('perm.remove'), free: ln('used[i] = false'),
  };

  function build({ nums }, L) {
    const a = nums.slice().sort((x, y) => x - y), n = a.length;
    const r = recorder(['Backtrack']);
    const nodes = [{ id: 0, label: '•', children: [] }];
    const status = {}, edgeStatus = {}, notes = {}, stack = [0];
    const perm = [], used = Array(n).fill(false), res = [];
    const fmt = xs => (xs.length ? '[' + xs.join(', ') + ']' : '[ ]');
    const tight = xs => '[' + xs.join(',') + ']';
    let ptr = null, extra = {}, hot = [];

    const views = () => {
      const marks = { ...status }, edgeMarks = { ...edgeStatus }, am = {};
      stack.forEach((id, k) => {
        marks[id] = status[id] === 'match' ? 'match' : k === stack.length - 1 ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = 'path';
      });
      used.forEach((u, ix) => { if (u) am[ix] = 'path'; });
      return [
        { type: 'array', label: 'nums (sorted); purple = used, already in perm', items: a, marks: { ...am, ...extra }, pointers: { i: ptr } },
        { type: 'tree', wide: true, label: 'decision tree: one circle per call, one level per place in the permutation', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'vars', items: { perm: fmt(perm), 'places filled': `${perm.length} of ${n}`, i: ptr ?? '–' }, hot },
        { type: 'vars', items: { [`res (${res.length})`]: res.length ? res.map(tight).join('  ') : '(empty)' } },
      ];
    };
    const ans = () => ({ label: 'Permutations so far', text: res.length });
    const child = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    const resorted = nums.some((v, k) => v !== a[k]);
    const hasDup = a.some((v, k) => k > 0 && v === a[k - 1]);
    r.step({
      lines: [LN.sort, LN.first], views: views(), answer: ans(),
      html: `<p>Goal: list every different ordering (permutation) of ${fmt(nums)}. ${hasDup ? 'Some numbers are equal, and swapping two equal numbers gives the same ordering, which must be listed only once.' : 'If two numbers were equal, swapping them would give the same ordering, which must be listed only once.'}</p><p>The obvious way builds all n! orderings and then throws repeats away, which wastes most of the work when numbers repeat. Plan: use backtracking, which means <b>choose</b> a number for the next place, <b>explore</b> everything that can follow, then <b>undo</b> the choice and try another. Sorting first puts equal numbers side by side${resorted ? `, giving ${fmt(a)}` : ''}, and one rule then stops repeats: among equal numbers, the left one must be used first.</p>`,
    });
    r.step({
      lines: [LN.sort, LN.first], views: views(), answer: ans(),
      html: `<p>Reading the picture: the row <b>nums</b> is the sorted input, <code>i</code> is the position being tried, and purple cells are positions already placed in <code>perm</code>, the ordering being built. The code remembers them in <code>used</code>, ${L('an array of true/false values', 'a list of True/False values')}, one per position.</p><p>In the <b>tree</b>, each circle is one call of <code>backtrack</code> and the number inside is the number just chosen; reading down from the top spells <code>perm</code>. Blue is the call running now, purple circles are calls waiting for a call below them, grey ones are finished, green is a complete permutation and red is a choice that was skipped. <code>res</code> is the list of answers so far.</p>`,
    });

    r.step({
      lines: [LN.head, LN.full, LN.loop], views: views(), answer: ans(),
      html: `<p>The first call: <code>perm</code> is empty, so it is not full (0 of ${n} places). The loop tries every position <code>i</code> from 0 to ${n - 1} as the number for place 1.</p>`,
    });

    let chooseShown = 0, undoShown = 0, skipShown = 0, usedShown = false, leafShown = false, allowSaid = false;
    let pending = [];   /* used positions passed over since the last recorded step */
    const lead = () => {
      const ps = pending; pending = [];
      if (!ps.length) return '';
      return ps.length === 1 ? ` Position ${ps[0]} is already in perm, so it is passed over.` : ` Positions ${ps.slice(0, -1).join(', ')} and ${ps[ps.length - 1]} are already in perm, so they are passed over.`;
    };

    function explore(id) {
      const place = perm.length + 1;
      for (let i = 0; i < n; i++) {
        const v = a[i];
        const here = () => `In the call for ${fmt(perm)}, choosing place ${place} of ${n}.${lead()} Now i = ${i}.`;
        if (used[i]) {
          if (!usedShown) {
            usedShown = true;
            ptr = i; extra = { [i]: 'read' }; hot = ['i'];
            r.step({
              lines: [LN.loop, LN.used], views: views(), answer: ans(),
              html: `<p>${here()} <code>used[${i}]</code> is ${L('true', 'True')}: position ${i} (the ${v}) is already in <code>perm</code>. Each position may appear once in a permutation, so pass over it.</p><p>From now on this is mentioned in passing instead of being shown as a step of its own.</p>`,
            });
          } else pending.push(i);
          continue;
        }
        if (i > 0 && a[i] === a[i - 1] && !used[i - 1]) {
          const b = child(id, v);
          status[b] = 'bad'; edgeStatus[id + '>' + b] = 'bad'; notes[b] = 'skip';
          ptr = i; extra = { [i]: 'bad', [i - 1]: 'read' }; hot = ['i'];
          const first = skipShown === 0;
          const pre = here();
          r.step({
            routine: skipShown >= 2, recap: `skipped the twin ${v} at position ${i} in the call for ${fmt(perm)}`,
            lines: [LN.loop, LN.twin], views: views(), answer: ans(),
            html: `<p>${pre} nums[${i}] = ${v} equals its left neighbour nums[${i - 1}] = ${v}, and that neighbour is free (<code>used[${i - 1}]</code> is ${L('false', 'False')}). It is free because this call already tried it in place ${place} and undid it. Putting its twin in the same place would build the same permutations again. <span class="no">Skip it.</span></p><div class="calc">nums[${i}] == nums[${i - 1}]: ${v} == ${v} ✓   ${L('!', 'not ')}used[${i - 1}] ✓ → continue</div>${first ? `<p>This is the rule "left twin first": a number may only be chosen while the equal number on its left is already in <code>perm</code>.</p>` : ''}`,
          });
          skipShown++;
          continue;
        }
        const allowed = i > 0 && a[i] === a[i - 1];
        const here0 = here();
        used[i] = true; perm.push(v);
        const c = child(id, v);
        const leaf = perm.length === n;
        if (leaf) { status[c] = 'match'; edgeStatus[id + '>' + c] = 'match'; notes[c] = perm.join(','); res.push(perm.slice()); }
        stack.push(c);
        ptr = i; extra = { [i]: 'cur' }; hot = ['perm'];
        const pre = here0;
        let html;
        if (chooseShown === 0) {
          html = `<p>${pre} Position ${i} is free. <b>Choose</b> nums[${i}] = ${v}: mark the position used and add ${v} to <code>perm</code>, which becomes ${fmt(perm)}.</p>`;
          html += leaf ? '' : `<p><b>Explore</b>: call <code>backtrack</code> again to choose place ${place + 1}. This is recursion: the ${L('method', 'function')} calls itself and comes back to this line when that call has finished.</p>`;
        } else {
          html = `<p>${pre} Choose nums[${i}] = ${v}: <code>perm</code> = ${fmt(perm)}.${leaf ? '' : ` Explore: the new call chooses place ${place + 1}.`}</p>`;
        }
        if (allowed) {
          html += `<p>${allowSaid ? `nums[${i}] equals nums[${i - 1}], and the left twin is in <code>perm</code>, so it is allowed.` : `nums[${i}] equals nums[${i - 1}], but the left twin is already in <code>perm</code> (<code>used[${i - 1}]</code> is ${L('true', 'True')}), so the rule "left twin first" is kept and this choice is allowed.`}</p>`;
          allowSaid = true;
        }
        if (leaf) {
          html += leafShown
            ? `<p><span class="eq">All ${n} places are filled.</span> The next call saves ${fmt(perm)} in <code>res</code> and returns.</p>`
            : `<p><span class="eq">All ${n} places are filled.</span> The next call sees <code>${L('perm.size() == nums.length', 'len(perm) == len(nums)')}</code>, saves a copy of ${fmt(perm)} in <code>res</code> and returns at once. That stopping test is the base case. It must be a copy, because <code>perm</code> keeps changing afterwards.</p>`;
          leafShown = true;
        }
        r.step({
          lines: leaf ? [LN.mark, LN.add, LN.rec, LN.full, LN.save, LN.back] : [LN.loop, LN.mark, LN.add, LN.rec],
          views: views(), answer: ans(), html,
        });
        chooseShown++;

        const was = fmt(perm);
        if (!leaf) explore(c);
        pending = [];
        stack.pop(); if (!leaf) status[c] = 'done';
        perm.pop(); used[i] = false;
        ptr = i; extra = {}; hot = ['perm'];
        const rest = used.some((u, j) => j > i && !u);
        const next = rest ? `The loop moves on to i = ${i + 1}.`
          : i + 1 < n ? `Every later position is already in perm, so the call for ${fmt(perm)} is finished as well.`
          : `Position ${i} was the last one, so the call for ${fmt(perm)} is finished as well.`;
        r.step({
          routine: undoShown >= 2, recap: `removed ${v}: perm back to ${fmt(perm)}`,
          lines: [LN.undo, LN.free], views: views(), answer: ans(),
          html: undoShown === 0
            ? `<p>The call for ${was} has returned. <b>Undo</b>: take ${v} out of <code>perm</code> and mark position ${i} free again, so <code>perm</code> is ${fmt(perm)}, exactly as it was before the choice. That is what lets the loop try a different number in place ${place}.</p><p>${next}</p>`
            : `<p>The call for ${was} has returned. Undo: remove ${v} and free position ${i}, so <code>perm</code> = ${fmt(perm)} again. ${next}</p>`,
        });
        undoShown++;
      }
    }
    explore(0);

    stack.length = 0;
    status[0] = 'done';
    ptr = null; extra = {}; hot = [];
    const skipped = nodes.filter(nd => status[nd.id] === 'bad').length;
    r.step({
      lines: [LN.ret], views: views(), done: true,
      answer: { label: 'Permutations', text: `${res.length}: ${res.map(tight).join(' ')}` },
      html: `<p><span class="eq">Done: ${res.length} permutation${res.length === 1 ? '' : 's'}.</span> Each green circle at the bottom is one of them${skipped ? `, and the ${skipped} red ${skipped === 1 ? 'circle is a branch' : 'circles are branches'} that would have repeated one` : ''}.</p><p>Nothing is listed twice because equal numbers are always used from left to right, so two orderings that differ only by swapping twins are never both built.</p>`,
    });
    return r.finish();
  }

  const insight = not => `<span class="k">perm full → save a copy, return</span>
skip position i when used[i]
skip when nums[i] == nums[i - 1] and ${not}used[i - 1]
<span class="k">so equal numbers always enter perm left to right</span>`;

  AlgoLab.register({
    id: 'permutations-ii',
    category: 'Backtracking',
    title: 'Permutations II',
    subtitle: 'Among equal numbers, the left one goes first',
    goal: 'List every different ordering of the numbers, when some numbers appear more than once.',
    complexity: 'O(n · n!) time · O(n) extra space',
    idea: 'List all orderings of a list that may hold duplicates, each ordering once. Building all n! orderings and removing repeats afterwards wastes most of the work. Sort the numbers, fill one place at a time by choose, explore, undo, and never choose a number while the equal number on its left is still free.',
    insight: both(insight('!'), insight('not ')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (up to 3, sorted for you)', type: 'ints', max: 3, min: 1, lo: -9, hi: 9, value: [1, 1, 2] },
    ],
    presets: [
      { label: 'one pair of twins', values: { nums: [1, 1, 2] } },
      { label: 'no duplicates', values: { nums: [1, 2, 3] } },
      { label: 'all equal', values: { nums: [2, 2, 2] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call running now, and the number being chosen' },
      { tone: 'read', label: 'comparing: a used position, or the equal neighbour on the left' },
      { tone: 'match', label: 'accepted: a complete permutation' },
      { tone: 'bad', label: 'rejected: a twin whose left copy is free, skipped' },
      { tone: 'path', label: 'kept aside: calls waiting for a call below, and positions already in perm' },
      { tone: 'done', label: 'finished: a call that has returned' },
      { label: 'text under a green circle = the permutation it completes' },
    ],
    answerHint: 'The permutations appear as each one is completed',
    openAt: 14,
    build,
  });
})();
