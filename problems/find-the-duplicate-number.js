/* Find The Duplicate Number: Floyd's cycle detection on the chain "index i → index nums[i]". */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), len = a.length, n = len - 1;
    const arr = L('array', 'list');
    if (a.some(x => x < 1 || x > n)) throw new Error(`With ${len} numbers, every value must be between 1 and ${n}, so that each value is also a valid position.`);
    const r = recorder(['Meet inside the loop', 'Find the loop entrance']);

    /* the chain of indexes from 0, up to the first index seen twice */
    const chain = [0];
    while (!chain.includes(a[chain[chain.length - 1]])) chain.push(a[chain[chain.length - 1]]);
    const d = a[chain[chain.length - 1]], p = chain.indexOf(d), c = chain.length - p;
    const pos = idx => chain.indexOf(idx);

    let slow = 0, fast = 0, slow2 = null;
    const views = (marks, hot) => {
      const cm = { [chain.length]: 'path' };
      Object.keys(marks || {}).forEach(idx => { if (pos(+idx) >= 0) cm[pos(+idx)] = marks[idx]; });
      return [
        { type: 'array', label: 'nums (the small number under each cell is its index; a cell holding 4 means "go to index 4 next")', items: a, showIndex: true,
          marks: marks || {}, pointers: { slow, fast, slow2 } },
        { type: 'array', kind: 'linked', label: `the chain of indexes this makes from index 0 (the last cell "↩ ${d}" is not an index: it says the walk goes back to index ${d})`,
          items: [...chain, `↩ ${d}`], noTailNull: true, marks: cm,
          pointers: { slow: pos(slow), fast: pos(fast), slow2: slow2 == null ? null : pos(slow2) } },
        { type: 'vars', items: { slow, fast, slow2: slow2 == null ? '–' : slow2 }, hot: hot || [] },
      ];
    };
    const arrowChain = chain.join(' → ') + ` → ${d} again`;

    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p><b>Goal:</b> this ${arr} has ${len} numbers and each is between 1 and ${n}. There are only ${n} different values for ${len} cells, so some value must appear more than once. Find it, without changing the ${arr} and without extra memory that grows with it.</p>`
        + `<p><b>The plan:</b> comparing every pair of cells is slow, and sorting or keeping a set of seen values breaks the two rules. The trick: read each value as "go to that index next". Starting at index 0 this gives a walk, ${arrowChain}. Two cells holding the same value send the walk to the same index, so the walk runs into a loop, and the index where it enters the loop is the repeated value.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is <code>nums</code> with each cell's index (its position, counted from 0) underneath. The second row is the same information drawn as a chain: start at index 0 and keep going to the index that the current cell holds. The page cannot draw an arrow that bends back, so its last cell, <b>↩ ${d}</b>, stands for "from index ${chain[chain.length - 1]} the walk returns to index ${d}".</p>`
        + `<p><code>slow</code> and <code>fast</code> are two walkers, both starting at index 0. They are plain numbers here, positions in the ${arr}, and are drawn under both rows. The code never builds the second row. It is there for us to see the loop.</p>`,
    });

    let round = 0, misses = 0;
    for (;;) {
      round++;
      const s0 = slow, f0 = fast, mid = a[f0];
      slow = a[slow]; fast = a[a[fast]];
      r.step({
        lines: [3, 4, 5], views: views({ [slow]: 'cur', [fast]: 'cur' }, ['slow', 'fast']),
        html: `<p>Round ${round}: <code>slow</code> takes one step along the chain, <code>fast</code> takes two.</p>`
          + `<div class="calc">slow = nums[${s0}] = <b>${slow}</b> &nbsp; fast = nums[nums[${f0}]] = nums[${mid}] = <b>${fast}</b></div>`
          + (round === 1 ? `<p>One step means "read the cell I am on and go to that index". <code>nums[nums[fast]]</code> does it twice. ${L('<code>while (true)</code> repeats with no end condition of its own. Only the <code>break</code> on line 6 leaves it.', '<code>while True:</code> repeats with no end condition of its own. Only the <code>break</code> under the <code>if</code> leaves it.')}</p>` : ''),
      });
      if (slow === fast) {
        r.step({
          lines: [6], views: views({ [slow]: 'match' }, ['slow', 'fast']),
          html: `<p><span class="eq"><code>slow == fast</code>: both walkers are on index ${slow}.</span> <code>break</code> leaves the loop.</p>`
            + `<p>They had to meet: the walk never ends, so both walkers end up circling the loop, and there the faster one closes the gap by 1 each round. But the meeting place is just somewhere inside the loop. It is not yet the answer${slow === d ? ', even though here it happens to be the entrance' : ''}.</p>`,
        });
        break;
      }
      misses++;
      r.step({
        routine: misses > 2, recap: `round ${round}: slow at index ${slow}, fast at index ${fast}, not equal`,
        lines: [6], views: views({ [slow]: 'read', [fast]: 'read' }, []),
        html: `<p>Is <code>slow == fast</code>? ${slow} and ${fast} are different, so keep walking.</p>`,
      });
    }

    const k = round;
    slow2 = 0;
    r.step({
      phase: 1, lines: [8], views: views({ [slow]: 'cur', 0: 'cur' }, ['slow2']),
      html: `<p>Start a third walker, <code>slow2</code>, at index 0. From now on <code>slow</code> and <code>slow2</code> both take one step at a time, and they will meet exactly at the loop entrance.</p>`
        + `<p>Why: <code>slow</code> has taken ${k} step${k > 1 ? 's' : ''} and <code>fast</code> ${2 * k}, yet they stand on the same index. So the extra ${k} step${k > 1 ? 's were' : ' was'} whole laps of the loop, which is ${c} long. The entrance is ${p} step${p > 1 ? 's' : ''} from index 0. After ${p} more step${p > 1 ? 's' : ''} <code>slow</code> has taken ${p} + ${k}: ${p} to reach the entrance and ${k} of whole laps, which bring it back to the entrance. <code>slow2</code> gets there in the same ${p} step${p > 1 ? 's' : ''}.</p>`,
    });

    let walks = 0;
    while (slow !== slow2) {
      const s0 = slow, t0 = slow2;
      slow = a[slow]; slow2 = a[slow2]; walks++;
      r.step({
        routine: walks > 2 && slow !== slow2, recap: `slow moved to index ${slow}, slow2 to index ${slow2}`,
        lines: [9, 10, 11], views: views({ [slow]: 'cur', [slow2]: 'cur' }, ['slow', 'slow2']),
        html: `<p><code>slow</code> (${s0}) and <code>slow2</code> (${t0}) are different, so each takes one step.</p>`
          + `<div class="calc">slow = nums[${s0}] = <b>${slow}</b> &nbsp; slow2 = nums[${t0}] = <b>${slow2}</b></div>`,
      });
    }

    const holders = a.map((x, i) => (x === d ? i : -1)).filter(i => i >= 0);
    const fm = {}; holders.forEach(i => { fm[i] = 'match'; });
    r.step({
      lines: [9, 13], views: views(fm, ['slow', 'slow2']), done: true, answer: { label: 'Duplicate', text: d },
      html: `<p><span class="eq"><code>slow == slow2</code>: both are on index ${d}, the loop entrance. Return ${d}.</span></p>`
        + `<p>It is the duplicate because the walk arrives at index ${d} from two different places, once coming in from index ${chain[p - 1]} and once coming around the loop from index ${chain[chain.length - 1]}. Arriving at ${d} means the cell just left holds ${d}, so two different cells hold ${d}. The cells holding ${d} are at indexes ${holders.slice(0, -1).join(', ')} and ${holders[holders.length - 1]}, shown in green.</p>`,
    });
    return r.finish();
  }

  const idea = (An, the, sets) => `${An} of n + 1 numbers, each from 1 to n, must repeat some value. Find it without modifying ${the} and with constant extra memory, which rules out sorting and ${sets}; comparing all pairs is too slow. The trick is to treat each cell as a link: from index i go to index nums[i]. Two cells with the same value point at the same index, so the walk from index 0 enters a loop exactly at the repeated value. Floyd's slow and fast walkers find that entrance.`;

  AlgoLab.register({
    id: 'find-the-duplicate-number',
    category: 'Linked List',
    title: 'Find The Duplicate Number',
    subtitle: both('Read the array as a chain of indexes and find where the loop starts', 'Read the list as a chain of indexes and find where the loop starts'),
    goal: both('Find the one value that appears more than once, without changing the array or using extra memory.', 'Find the one value that appears more than once, without changing the list or using extra memory.'),
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('An array', 'the array', 'hash sets'), idea('A list', 'the list', 'sets')),
    insight: `<span class="k">one step: from index i go to index nums[i]</span>
<span class="k">phase 1:</span> slow 1 step, fast 2 steps, until they meet
<span class="k">phase 2:</span> slow2 from index 0, slow from the meeting
         place, 1 step each, until they meet
<span class="k">that meeting index is the loop entrance = the duplicate</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int findDuplicate(int[] nums) {',
        '    int slow = 0, fast = 0;',
        '    while (true) {',
        '        slow = nums[slow];',
        '        fast = nums[nums[fast]];',
        '        if (slow == fast) break;',
        '    }',
        '    int slow2 = 0;',
        '    while (slow != slow2) {',
        '        slow = nums[slow];',
        '        slow2 = nums[slow2];',
        '    }',
        '    return slow;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums: 2 to 10 numbers, each between 1 and (count - 1)', type: 'ints', max: 10, min: 2, lo: 1, hi: 9, value: [1, 3, 4, 2, 2] },
    ],
    presets: [
      { label: 'duplicate is 2', values: { nums: [1, 3, 4, 2, 2] } },
      { label: 'duplicate is 3', values: { nums: [3, 1, 3, 4, 2] } },
      { label: 'long loop', values: { nums: [2, 5, 9, 6, 9, 3, 8, 9, 7, 1] } },
      { label: 'all the same', values: { nums: [2, 2, 2, 2, 2] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the indexes the walkers just moved to' },
      { tone: 'read', label: 'comparing: is slow equal to fast?' },
      { tone: 'match', label: 'accepted: the meeting index, and at the end the cells that hold the duplicate' },
      { tone: 'path', label: 'remembered: the "↩" cell, the link back to the loop entrance' },
    ],
    openAt: 2,
    build,
  });
})();
