/* Subsets II: backtracking over the sorted numbers, skipping a number equal to the sibling just tried. */
(function () {
  const { recorder } = AlgoLab;

  const CODE = [
    'static List<List<Integer>> res = new ArrayList<>();',
    '',
    'static List<List<Integer>> subsetsWithDup(int[] nums) {',
    '    Arrays.sort(nums);',
    '    backtrack(nums, 0, new ArrayList<>());',
    '    return res;',
    '}',
    '',
    'static void backtrack(int[] nums, int start, List<Integer> cur) {',
    '    res.add(new ArrayList<>(cur));',
    '    for (int i = start; i < nums.length; i++) {',
    '        if (i > start && nums[i] == nums[i - 1]) continue;',
    '        cur.add(nums[i]);',
    '        backtrack(nums, i + 1, cur);',
    '        cur.remove(cur.size() - 1);',
    '    }',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    sort: ln('Arrays.sort'), first: ln('backtrack(nums, 0'), ret: ln('return res'), head: ln('static void backtrack'),
    save: ln('res.add'), loop: ln('for (int i'), skip: ln('continue'), add: ln('cur.add'), rec: ln('backtrack(nums, i + 1'), undo: ln('cur.remove'),
  };

  function build({ nums }, L) {
    const a = nums.slice().sort((x, y) => x - y), n = a.length;
    const r = recorder(['Backtrack']);
    const nodes = [{ id: 0, label: '•', children: [] }];
    const status = {}, edgeStatus = {}, notes = { 0: '[ ]' }, stack = [0];
    const cur = [], picked = [], res = [];
    const fmt = xs => (xs.length ? '[' + xs.join(', ') + ']' : '[ ]');
    const tight = xs => (xs.length ? '[' + xs.join(',') + ']' : '[ ]');
    let frame = { start: null, i: null }, extra = {}, hot = [];

    const views = () => {
      const marks = { ...status }, edgeMarks = { ...edgeStatus }, am = {};
      stack.forEach((id, k) => {
        marks[id] = k === stack.length - 1 ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = 'path';
      });
      picked.forEach(ix => { am[ix] = 'path'; });
      return [
        { type: 'array', label: 'nums (sorted)', items: a, marks: { ...am, ...extra }, pointers: { start: frame.start, i: frame.i } },
        { type: 'tree', wide: true, label: 'decision tree: one circle per call, with the subset it holds written under it', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'vars', items: { cur: fmt(cur), start: frame.start ?? '–', i: frame.i ?? '–' }, hot },
        { type: 'vars', items: { [`res (${res.length})`]: res.length ? res.map(tight).join('  ') : '(empty)' } },
      ];
    };
    const ans = () => ({ label: 'Subsets so far', text: res.length });
    const child = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label: String(label), children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    const resorted = nums.some((v, k) => v !== a[k]);
    r.step({
      lines: [LN.sort, LN.first], views: views(), answer: ans(),
      html: `<p>Goal: list every different subset of ${fmt(nums)}. A subset is any selection of the numbers, from none of them to all of them, and the order inside it does not matter. When a number appears twice, picking one copy or the other gives the same subset, and it must be listed only once.</p><p>The obvious way builds every selection and then searches the list for repeats, which is slow. Plan: use backtracking, which means <b>choose</b> a number, <b>explore</b> everything that can follow it, then <b>undo</b> the choice and try the next one. Sorting first puts equal numbers side by side${resorted ? `, giving ${fmt(a)}` : ''}, so a repeat is spotted by looking one cell to the left.</p>`,
    });
    r.step({
      lines: [LN.sort, LN.first], views: views(), answer: ans(),
      html: `<p>Reading the picture: the row <b>nums</b> is the sorted input; <code>start</code> marks the first position the current call may pick from, <code>i</code> the position it is trying, and purple cells are the numbers inside <code>cur</code>, the subset being built. In the <b>tree</b>, each circle is one call of <code>backtrack</code>, the number inside is the number just chosen and the text under it is the subset at that moment.</p><p>Blue is the call running now, purple circles are calls waiting for a call below them to come back, grey ones are finished, and a red circle is a choice that was skipped. The last chip, <code>res</code>, is the list of subsets saved so far.</p>`,
    });

    frame = { start: 0, i: null };
    res.push([]);
    r.step({
      lines: [LN.head, LN.save], views: views(), answer: ans(),
      html: `<p>The first call: <code>start = 0</code> and <code>cur</code> is empty. Every call begins by saving a copy of <code>cur</code> in <code>res</code>, because whatever has been selected so far is a subset in its own right. So the empty subset [ ] goes in first.</p><p>It has to be a copy (<code>${L('new ArrayList&lt;&gt;(cur)', 'cur[:]')}</code>), because <code>cur</code> itself keeps changing afterwards.</p>`,
    });

    let chooseShown = 0, undoShown = 0, skipShown = 0, twinSaid = false;

    function explore(id, start) {
      for (let i = start; i < n; i++) {
        const v = a[i];
        const here = `In the call for ${fmt(cur)} (start = ${start}), i = ${i}.`;
        if (i > start && a[i] === a[i - 1]) {
          const b = child(id, v);
          status[b] = 'bad'; edgeStatus[id + '>' + b] = 'bad'; notes[b] = 'skip';
          frame = { start, i }; extra = { [i]: 'bad', [i - 1]: 'read' }; hot = ['i'];
          const first = skipShown === 0;
          r.step({
            routine: skipShown >= 2, recap: `skipped the repeated ${v} at position ${i} in the call for ${fmt(cur)}`,
            lines: [LN.loop, LN.skip], views: views(), answer: ans(),
            html: `<p>${here} nums[${i}] = ${v} equals its left neighbour nums[${i - 1}] = ${v}, and i is past start. So this call has already tried a ${v} in this same slot and listed everything that follows it. Choosing the twin would build those same subsets a second time. <span class="no">Skip it.</span></p><div class="calc">i &gt; start: ${i} &gt; ${start} ✓   nums[${i}] == nums[${i - 1}]: ${v} == ${v} ✓ → continue</div>${first ? `<p>The red circle is the branch that was never explored. <code>continue</code> jumps straight to the next value of i.</p>` : ''}`,
          });
          skipShown++;
          continue;
        }
        const twin = i === start && i > 0 && a[i] === a[i - 1];
        cur.push(v); picked.push(i);
        const c = child(id, v);
        notes[c] = tight(cur); stack.push(c); res.push(cur.slice());
        frame = { start, i }; extra = { [i]: 'cur' }; hot = ['cur'];
        const leaf = i + 1 === n;
        let html;
        if (chooseShown === 0) {
          html = `<p>${here} <b>Choose</b> nums[${i}] = ${v}: <code>cur</code> becomes ${fmt(cur)}. <b>Explore</b>: call <code>backtrack</code> again with start = ${i + 1}, so only numbers to the right of position ${i} can still join. This is recursion: the ${L('method', 'function')} calls itself and comes back to this line when that call has finished.</p><p>The new call saves ${fmt(cur)} in <code>res</code> straight away.</p>`;
        } else {
          html = `<p>${here} Choose nums[${i}] = ${v}: <code>cur</code> = ${fmt(cur)}. The new call (start = ${i + 1}) saves ${fmt(cur)} in <code>res</code>.${leaf ? ` Its start is past the last position, so its loop has nothing to try and it returns at once.` : ''}</p>`;
        }
        if (twin) {
          html += `<p>${twinSaid ? `Again nums[${i}] equals nums[${i - 1}] with i = start, so it is allowed.` : `nums[${i}] equals nums[${i - 1}], but here i = start: this is the first choice of this call, not a repeat of one. Taking a second ${v} right after the first gives a subset that really is new.`}</p>`;
          twinSaid = true;
        }
        r.step({ lines: [LN.loop, LN.add, LN.rec, LN.save], views: views(), answer: ans(), html });
        chooseShown++;

        const was = fmt(cur);
        explore(c, i + 1);
        stack.pop(); status[c] = 'done'; cur.pop(); picked.pop();
        frame = { start, i }; extra = {}; hot = ['cur'];
        const next = i + 1 < n ? `The loop moves on to i = ${i + 1}.` : `Position ${i} was the last one, so the call for ${fmt(cur)} is finished as well.`;
        r.step({
          routine: undoShown >= 2, recap: `removed ${v}: cur back to ${fmt(cur)}`,
          lines: [LN.undo], views: views(), answer: ans(),
          html: undoShown === 0
            ? `<p>The call for ${was} has returned. <b>Undo</b>: remove the last number, ${v}, so <code>cur</code> is ${fmt(cur)} again, exactly as it was before the choice. The circle for ${was} turns grey: every subset that starts that way has been listed.</p><p>${next}</p>`
            : `<p>The call for ${was} has returned. Undo: remove ${v}, so <code>cur</code> = ${fmt(cur)} again. ${next}</p>`,
        });
        undoShown++;
      }
    }
    explore(0, 0);

    stack.length = 0;
    nodes.forEach(nd => { if (status[nd.id] !== 'bad') status[nd.id] = 'match'; });
    status[0] = 'match';
    frame = { start: null, i: null }; extra = {}; hot = [];
    const skipped = nodes.filter(nd => status[nd.id] === 'bad').length;
    r.step({
      lines: [LN.ret], views: views(), done: true,
      answer: { label: 'Subsets', text: `${res.length}: ${res.map(tight).join(' ')}` },
      html: `<p><span class="eq">Done: ${res.length} subsets.</span> Every green circle saved one subset when its call began${skipped ? `, and the ${skipped} red ${skipped === 1 ? 'circle is a branch' : 'circles are branches'} that would have repeated one` : ''}.</p><p>No subset appears twice because, inside one call, the same value is never chosen twice for the same slot, so two different paths down the tree always spell different subsets.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'subsets-ii',
    category: 'Backtracking',
    title: 'Subsets II',
    subtitle: 'Sort, then skip a number equal to the one just tried',
    goal: 'List every different selection of the numbers, when some numbers appear more than once.',
    complexity: 'O(n · 2ⁿ) time · O(n) extra space',
    idea: 'List all subsets of a list that may hold duplicates, each subset once. Building every selection and removing repeats afterwards wastes time comparing lists. Sort the numbers, build subsets by choose, explore, undo, and inside one call never start a branch with a value equal to the one just tried.',
    insight: `<span class="k">every call saves cur: each partial selection is a subset</span>
choose nums[i] → explore from i + 1 → undo
skip when i &gt; start and nums[i] == nums[i - 1]
<span class="k">i == start is the first choice of the call, so it is never skipped</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (up to 4, sorted for you)', type: 'ints', max: 4, min: 1, lo: -9, hi: 9, value: [1, 2, 2] },
    ],
    presets: [
      { label: 'one duplicate', values: { nums: [1, 2, 2] } },
      { label: 'three equal, unsorted', values: { nums: [2, 1, 2, 2] } },
      { label: 'no duplicates', values: { nums: [1, 2, 3] } },
      { label: 'single number', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call running now, and the number being chosen' },
      { tone: 'read', label: 'comparing: the equal neighbour on the left' },
      { tone: 'match', label: 'accepted: (at the end) a call that saved a subset' },
      { tone: 'bad', label: 'rejected: a duplicate choice, skipped' },
      { tone: 'path', label: 'kept aside: calls waiting for a call below, and the numbers in cur' },
      { tone: 'done', label: 'finished: a call that has returned' },
      { label: 'text under a circle = the subset held by that call' },
    ],
    answerHint: 'The subsets appear as each call saves one',
    openAt: 8,
    build,
  });
})();
