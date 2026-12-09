/* Linked List Cycle: Floyd's slow and fast pointers. The back link is drawn as a "↩ value" cell after the last node. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values, pos }, L) {
    const NUL = L('null', 'None');
    const a = values.slice(), n = a.length;
    if (pos >= n) throw new Error(`pos must be -1 (no cycle) or a position from 0 to ${n - 1}.`);
    const cyc = pos >= 0;
    const r = recorder(['Chase']);
    const nx = i => (i >= n ? n : i + 1 < n ? i + 1 : (cyc ? pos : n));   /* index n stands for null */
    const name = i => (i >= n ? NUL : String(a[i]));
    let slow = 0, fast = 0, round = 0;

    const views = (extra, hot) => [
      { type: 'array', kind: 'linked',
        label: cyc ? `list (the last cell "↩ ${a[pos]}" is not a node: it says the last node's .next goes back to the purple node ${a[pos]})` : 'list (each arrow is a .next link)',
        items: cyc ? [...a, `↩ ${a[pos]}`] : a, noTailNull: cyc,
        marks: { ...(cyc ? { [pos]: 'path', [n]: 'path' } : {}), ...(extra || {}) }, pointers: { slow, fast } },
      { type: 'vars', items: { slow: name(slow), fast: name(fast), round }, hot: hot || [] },
    ];
    const ans = () => ({ label: 'Rounds so far', text: round });

    r.step({
      lines: [2, 3], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> decide whether this linked list has a cycle, meaning that following <code>.next</code> from node to node never reaches the end because some node links back to an earlier one. A linked list is a chain of nodes, each holding a value and a link <code>.next</code> to the node after it.</p>`
        + `<p><b>The plan:</b> writing down every node already visited would work but needs extra memory for all ${n} nodes. Instead send two walkers down the list, a slow one moving 1 node per round and a fast one moving 2. With no cycle the fast one falls off the end. With a cycle the fast one comes around and lands on the slow one.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> each box is a node and each arrow is its <code>.next</code>. `
        + (cyc ? `The page cannot draw an arrow that bends back, so the cycle is shown another way: the last cell <b>↩ ${a[pos]}</b> is not a node, it means "the last node, ${a[n - 1]}, links back to the purple node ${a[pos]}". Walking past ${a[n - 1]} lands on the purple node again.` : `The dashed <b>${NUL}</b> at the end means "no node": this list simply ends.`)
        + `</p><p><code>slow</code> and <code>fast</code> are pointers (names that refer to one node). Both start on the first node, <b>${a[0]}</b>, which the code calls <code>head</code>. The chips repeat them and count the rounds. The code cannot see the whole picture as we can: it only ever knows the two nodes under its pointers.</p>`,
    });

    let result = null, misses = 0;
    for (;;) {
      if (fast >= n || nx(fast) >= n) {
        r.step({
          lines: [4, 9], views: views({}, ['fast']), done: true, answer: { label: 'Has a cycle', text: L('false', 'False') },
          html: `<p>Check the loop condition before moving. `
            + (fast >= n ? `<code>fast</code> is <b>${NUL}</b>: it ran off the end of the list.` : `<code>fast</code> is on ${a[fast]}, but <code>fast.next</code> is <b>${NUL}</b>, so a jump of two nodes is not possible.`)
            + `</p><p><span class="no">The fast pointer reached the end, so the answer is ${L('false', 'False')}.</span> A list with a cycle has no end to reach, so finding one proves there is no cycle.</p>`,
        });
        result = false; break;
      }
      round++;
      const s0 = slow, f0 = fast, wrapped = cyc && (nx(f0) <= f0 || nx(nx(f0)) <= nx(f0));
      slow = nx(slow); fast = nx(nx(fast));
      r.step({
        lines: [4, 5, 6], views: views({ [slow]: 'cur', [fast]: 'cur' }, ['slow', 'fast', 'round']), answer: ans(),
        html: `<p>Round ${round}. <code>fast</code> (${a[f0]}) and <code>fast.next</code> (${name(nx(f0))}) are both not ${NUL}, so there is room to move.</p>`
          + `<div class="calc">slow: ${a[s0]} → <b>${name(slow)}</b> (1 node) &nbsp; fast: ${a[f0]} → ${name(nx(f0))} → <b>${name(fast)}</b> (2 nodes)</div>`
          + (round === 1 ? `<p><code>fast.next.next</code> reads "the node after the node after fast". The check on <code>fast.next</code> is what makes that safe: asking ${NUL} for its <code>.next</code> would crash the program.</p>` : '')
          + (wrapped && fast < n ? `<p><code>fast</code> went past the last node, ${a[n - 1]}, and followed the back link to ${a[pos]}. It is now going around the cycle.</p>` : ''),
      });
      if (slow === fast) {
        const len = n - pos;
        r.step({
          lines: [7], views: views({ [slow]: 'match' }, ['slow', 'fast']), done: true, answer: { label: 'Has a cycle', text: L('true', 'True') },
          html: `<p><span class="eq">slow and fast are on the same node, ${a[slow]}, so the answer is ${L('true', 'True')}.</span> <code>${L('==', 'is')}</code> on two nodes asks "is this the very same node?", not "do they hold equal values?".</p>`
            + `<p>Why this proves a cycle: <code>fast</code> started with <code>slow</code> and has moved further every round. The only way to meet again is to come around from behind, and that needs a cycle. Here the cycle is ${len} node${len > 1 ? 's' : ''} long, and inside it the gap between the two shrinks by 1 each round, so they cannot miss each other.</p>`,
        });
        result = true; break;
      }
      misses++;
      r.step({
        routine: misses > 2, recap: `round ${round}: slow on ${a[slow]}, fast on ${name(fast)}, not the same node`,
        lines: [7], views: views({ [slow]: 'read', [fast]: 'read' }), answer: ans(),
        html: fast >= n
          ? `<p>Is <code>${L('slow == fast', 'slow is fast')}</code>? <code>slow</code> is on ${a[slow]} and <code>fast</code> is ${NUL}. Not the same, so go around the loop again.</p>`
          : `<p>Is <code>${L('slow == fast', 'slow is fast')}</code>? <code>slow</code> is on ${a[slow]} and <code>fast</code> is on ${a[fast]}. They are different nodes, so nothing is proved yet. Go around the loop again.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'linked-list-cycle',
    category: 'Linked List',
    title: 'Linked List Cycle',
    subtitle: 'A slow and a fast pointer: they meet only inside a cycle',
    goal: 'Decide whether following the links of a list ever comes back to a node already visited.',
    complexity: 'O(n) time · O(1) space',
    idea: 'A linked list has a cycle when its last node links back to an earlier node instead of ending. Remembering every visited node in a set finds this, but uses memory for every node. The trick, called Floyd\'s cycle detection, uses two pointers. One moves 1 node per round and the other 2. If the list ends, the fast one reaches the end. If it loops, the fast one catches the slow one from behind.',
    insight: both(`<span class="k">slow moves 1 node per round, fast moves 2</span>
fast or fast.next is null  <span class="k">→ the list ends: no cycle</span>
slow == fast               <span class="k">→ fast came around: cycle</span>
<span class="k">inside a cycle the gap shrinks by 1 per round</span>`, `<span class="k">slow moves 1 node per round, fast moves 2</span>
fast or fast.next is None  <span class="k">→ the list ends: no cycle</span>
slow is fast               <span class="k">→ fast came around: cycle</span>
<span class="k">inside a cycle the gap shrinks by 1 per round</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static boolean hasCycle(ListNode head) {',
        '    ListNode slow = head;',
        '    ListNode fast = head;',
        '    while (fast != null && fast.next != null) {',
        '        slow = slow.next;',
        '        fast = fast.next.next;',
        '        if (slow == fast) return true;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 8)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [3, 2, 0, -4] },
      { id: 'pos', label: 'pos: position the last node links back to, counted from 0 (-1 = no cycle)', type: 'int', lo: -1, hi: 7, value: 1 },
    ],
    presets: [
      { label: 'cycle of 3', values: { values: [3, 2, 0, -4], pos: 1 } },
      { label: 'no cycle', values: { values: [1, 2, 3, 4, 5], pos: -1 } },
      { label: 'long tail, cycle of 4', values: { values: [1, 2, 3, 4, 5, 6, 7, 8], pos: 4 } },
      { label: 'one node, no cycle', values: { values: [1], pos: -1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the nodes slow and fast just moved onto' },
      { tone: 'read', label: 'comparing: is slow the same node as fast?' },
      { tone: 'match', label: 'accepted: the node where slow and fast meet' },
      { tone: 'path', label: 'remembered: the node the last node links back to, and the "↩" cell that says so' },
    ],
    answerHint: 'Rounds are counted until the pointers meet or fast runs out',
    openAt: 4,
    build,
  });
})();
