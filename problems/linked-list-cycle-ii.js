/* Linked List Cycle II: Floyd phase 1 (slow and fast meet inside the cycle), phase 2 (a walker from head and slow meet at the cycle start).
   The back link is drawn as a "↩ value" cell after the last node, as in linked-list-cycle.js. */
(function () {
  const { recorder } = AlgoLab;

  function build({ values, pos }, L) {
    const NUL = L('null', 'None');
    const a = values.slice(), n = a.length;
    if (pos >= n) throw new Error(`pos must be -1 (no cycle) or a position from 0 to ${n - 1}.`);
    if (new Set(a).size !== n) throw new Error('Use different values for the nodes, so each node can be told apart.');
    const cyc = pos >= 0;
    const r = recorder(['Phase 1: do the pointers meet?', 'Phase 2: find where the cycle starts']);
    const nx = i => (i >= n ? n : i + 1 < n ? i + 1 : (cyc ? pos : n));   /* index n stands for null */
    const name = i => (i == null ? '–' : i >= n ? NUL : String(a[i]));
    let slow = 0, fast = 0, p = null, round = 0, showFast = true;

    const views = (extra, hot) => [
      { type: 'array', kind: 'linked',
        label: cyc ? `list (the last cell "↩ ${a[pos]}" is not a node: it says the last node's .next goes back to the purple node ${a[pos]})` : 'list (each arrow is a .next link)',
        items: cyc ? [...a, `↩ ${a[pos]}`] : a, noTailNull: cyc,
        marks: { ...(cyc ? { [pos]: 'path', [n]: 'path' } : {}), ...(extra || {}) }, pointers: { slow, fast: showFast ? fast : null, p } },
      { type: 'vars', items: { slow: name(slow), fast: showFast ? name(fast) : '–', p: name(p), 'rounds in phase 1': round }, hot: hot || [] },
    ];

    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> find the node where the cycle of this linked list begins, or report <code>${NUL}</code> if the list simply ends. A linked list is a chain of nodes, each holding a value and a link <code>.next</code> to the node after it. It has a cycle when the last node links back to an earlier node.</p>`
        + `<p><b>The plan:</b> remembering every visited node in a set would work, but needs extra memory for all ${n} nodes. Instead use two walkers. Phase 1: a slow one (1 node per round) and a fast one (2 nodes per round) meet somewhere inside the cycle, if there is one. Phase 2: a new walker from the first node and the slow one, both moving 1 node at a time, meet exactly where the cycle starts.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> each box is a node and each arrow is its <code>.next</code>. `
        + (cyc ? `The page cannot draw an arrow that bends back, so the last cell <b>↩ ${a[pos]}</b> is not a node: it means "the last node, ${a[n - 1]}, links back to the purple node ${a[pos]}". The purple node is the answer we are looking for, but the code cannot see colours: it only knows the nodes under its pointers.` : `The dashed <b>${NUL}</b> at the end means "no node": this list simply ends.`)
        + `</p><p><code>slow</code> and <code>fast</code> are pointers (names that refer to one node). Both start on the first node, <b>${a[0]}</b>, which the code calls <code>head</code>. A third pointer <code>p</code> appears in phase 2. The chips repeat the pointers and count the rounds of phase 1.</p>`,
    });

    /* ---- phase 1 ---- */
    let met = false, misses = 0;
    for (;;) {
      if (fast >= n || nx(fast) >= n) {
        r.step({
          phase: 0, lines: [4, 16], views: views({}, ['fast']), done: true, answer: { label: 'Cycle starts at node', text: `${NUL} (no cycle)` },
          html: `<p>Check the loop condition before moving. `
            + (fast >= n ? `<code>fast</code> is <b>${NUL}</b>: it ran off the end of the list.` : `<code>fast</code> is on ${a[fast]}, but <code>fast.next</code> is <b>${NUL}</b>, so a jump of two nodes is not possible.`)
            + `</p><p><span class="no">The fast pointer reached the end, so there is no cycle and the ${L('method', 'function')} returns ${NUL}.</span> It is correct because a list with a cycle has no end to reach. Phase 2 is never needed.</p>`,
        });
        break;
      }
      round++;
      const s0 = slow, f0 = fast, wrapped = cyc && (nx(f0) <= f0 || nx(nx(f0)) <= nx(f0));
      slow = nx(slow); fast = nx(nx(fast));
      const meet = slow === fast;
      if (!meet) misses++;
      r.step({
        phase: 0, routine: !meet && misses > 2, recap: `round ${round}: slow moved to ${name(slow)}, fast to ${name(fast)}, not the same node`,
        lines: [4, 5, 6, 7], views: views({ [slow]: 'cur', [fast]: 'cur' }, ['slow', 'fast', 'rounds in phase 1']),
        html: `<p>Round ${round}. <code>fast</code> (${a[f0]}) and <code>fast.next</code> (${name(nx(f0))}) are both not ${NUL}, so there is room to move.</p>`
          + `<div class="calc">slow: ${a[s0]} → <b>${name(slow)}</b> (1 node) &nbsp; fast: ${a[f0]} → ${name(nx(f0))} → <b>${name(fast)}</b> (2 nodes)</div>`
          + (round === 1 ? `<p><code>fast.next.next</code> reads "the node after the node after fast". The check on <code>fast.next</code> makes that safe: asking ${NUL} for its <code>.next</code> would crash the program. ${L('<code>&amp;&amp;</code> means "and": both checks must pass.', '<code>and</code> needs both checks to pass.')}</p>` : '')
          + (wrapped && fast < n ? `<p><code>fast</code> went past the last node, ${a[n - 1]}, and followed the back link to ${a[pos]}.</p>` : '')
          + (meet ? '' : `<p>They are on different nodes${fast >= n ? ` (<code>fast</code> is ${NUL})` : ''}, so nothing is known yet. Go around the loop again.</p>`),
      });
      if (meet) { met = true; break; }
    }

    if (met) {
      const c = n - pos, laps = round / c;
      r.step({
        phase: 0, lines: [7], views: views({ [slow]: 'read' }, ['slow', 'fast']),
        html: `<p><span class="eq">slow and fast are on the same node, ${a[slow]}, after ${round} round${round === 1 ? '' : 's'}.</span> <code>${L('==', 'is')}</code> on two nodes asks "is this the very same node?", not "are the values equal?".</p>`
          + `<p>This proves there is a cycle: <code>fast</code> moved ahead every round, so the only way to land on <code>slow</code> again is to come around from behind. ${slow === pos ? `Here the meeting node happens to be the cycle start, but the code cannot know that yet.` : `But the meeting node ${a[slow]} is not the answer: the cycle starts at ${a[pos]}.`} Phase 2 finds the start.</p>`,
      });

      /* ---- phase 2 ---- */
      p = 0; showFast = false;
      r.step({
        phase: 1, lines: [8], views: views({ 0: 'cur' }, ['p']),
        html: `<p>Put a new pointer <code>p</code> on <code>head</code> (${a[0]}). <code>fast</code> is no longer needed. Why this works, counted in steps:</p>`
          + `<div class="calc">slow walked ${round} step${round === 1 ? '' : 's'}, fast walked 2 × ${round} = ${2 * round}: fast walked ${round} more</div>`
          + `<p>Both stand on the same node, so those ${round} extra steps only carried <code>fast</code> around the cycle and back to the same spot. So <b>${round} steps is a whole number of laps</b> (here the cycle has ${c} node${c === 1 ? '' : 's'}, so ${laps} lap${laps === 1 ? '' : 's'}).</p>`
          + `<p>Call the unknown distance from <code>head</code> to the cycle start <b>a</b>. If <code>slow</code> walks a more steps, it has walked a + ${round} in total: a steps reach the cycle start, and the other ${round} are whole laps that end where they began. So after a more steps <code>slow</code> stands on the cycle start. And <code>p</code>, starting at <code>head</code>, also stands there after a steps. Move both 1 node at a time: the first node they share is the cycle start.</p>`,
      });
      let moves = 0;
      while (p !== slow) {
        const p0 = p, s0 = slow;
        p = nx(p); slow = nx(slow); moves++;
        const wrap = slow <= s0;
        r.step({
          phase: 1, routine: moves > 2 && p !== slow, recap: `p moved to ${name(p)}, slow to ${name(slow)}`,
          lines: [9, 10, 11], views: views({ [p]: 'cur', [slow]: 'cur' }, ['p', 'slow']),
          html: `<p><code>p</code> (${a[p0]}) and <code>slow</code> (${a[s0]}) are different nodes, so move each one node forward.</p>`
            + `<div class="calc">p: ${a[p0]} → <b>${name(p)}</b> &nbsp; slow: ${a[s0]} → <b>${name(slow)}</b></div>`
            + (wrap ? `<p><code>slow</code> went past the last node, ${a[n - 1]}, and followed the back link to ${a[pos]}.</p>` : ''),
        });
      }
      r.step({
        phase: 1, lines: [9, 13], views: views({ [p]: 'match' }, ['p', 'slow']), done: true,
        answer: { label: 'Cycle starts at node', text: `${a[p]} (position ${p})` },
        html: `<p><span class="eq">p and slow are on the same node, ${a[p]}, so the loop stops and the ${L('method', 'function')} returns it: the cycle starts at ${a[p]}.</span></p>`
          + (moves === 0
            ? `<p>They were together before any move: the distance a from <code>head</code> to the cycle start is 0, because the last node links straight back to <code>head</code>. `
            : `<p><code>p</code> walked a = ${moves} step${moves === 1 ? '' : 's'} from <code>head</code>. <code>slow</code> has now walked ${round} + ${moves} = ${round + moves} steps: ${moves} to reach the cycle start plus ${round}, a whole number of laps. `)
          + `It is correct because <code>p</code> is outside the cycle until it has walked a steps, so the two cannot share a node any earlier. No extra memory was used, only three pointers.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'linked-list-cycle-ii',
    category: 'Linked List',
    title: 'Linked List Cycle II',
    subtitle: 'Slow and fast meet, then a walk from head finds the cycle start',
    goal: 'Find the node where a list starts going around in a circle, or learn that it has no circle.',
    complexity: 'O(n) time · O(1) space',
    idea: 'A linked list has a cycle when its last node links back to an earlier node. Storing every visited node in a set finds the first repeated node, but uses memory for every node. Floyd\'s method needs none. First a slow pointer (1 node per round) and a fast pointer (2 per round) meet inside the cycle. Then a pointer from the head and the slow pointer, both moving 1 node at a time, meet exactly at the cycle start.',
    insight: `<span class="k">at the meeting: slow walked k steps, fast 2k, same node</span>
<span class="k">→ k steps = whole laps of the cycle</span>
a = steps from head to the cycle start
slow after a more steps: a + k  <span class="k">→ cycle start, plus whole laps</span>
p from head after a steps       <span class="k">→ cycle start: they meet there</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static ListNode detectCycle(ListNode head) {',
        '    ListNode slow = head;',
        '    ListNode fast = head;',
        '    while (fast != null && fast.next != null) {',
        '        slow = slow.next;',
        '        fast = fast.next.next;',
        '        if (slow == fast) {',
        '            ListNode p = head;',
        '            while (p != slow) {',
        '                p = p.next;',
        '                slow = slow.next;',
        '            }',
        '            return p;',
        '        }',
        '    }',
        '    return null;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 8, all different)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [3, 2, 0, -4] },
      { id: 'pos', label: 'pos: position the last node links back to, counted from 0 (-1 = no cycle)', type: 'int', lo: -1, hi: 7, value: 1 },
    ],
    presets: [
      { label: 'cycle starts at 2', values: { values: [3, 2, 0, -4], pos: 1 } },
      { label: 'long tail, cycle of 3', values: { values: [1, 2, 3, 4, 5, 6, 7, 8], pos: 5 } },
      { label: 'cycle starts at head', values: { values: [1, 2, 3], pos: 0 } },
      { label: 'no cycle', values: { values: [1, 2, 3, 4, 5], pos: -1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the nodes the pointers just moved onto' },
      { tone: 'read', label: 'comparing: slow and fast found on the same node' },
      { tone: 'match', label: 'answer: the node where the cycle starts' },
      { tone: 'path', label: 'remembered: the node the last node links back to, and the "↩" cell that says so' },
    ],
    answerHint: 'The cycle start appears when p and slow meet in phase 2',
    openAt: 6,
    build,
  });
})();
