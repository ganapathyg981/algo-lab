/* Middle of the Linked List: slow moves 1 node per round, fast moves 2; when fast runs out, slow is in the middle. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values }, L) {
    const NUL = L('null', 'None');
    const a = values.slice(), n = a.length;
    const r = recorder(['Walk']);
    const name = i => (i >= n ? NUL : String(a[i]));
    let slow = 0, fast = 0, round = 0;

    const views = (extra, hot) => [
      { type: 'array', kind: 'linked', label: 'list (each arrow is a .next link)', items: a,
        marks: extra || {}, pointers: { slow, fast } },
      { type: 'vars', items: { slow: name(slow), fast: name(fast), 'steps by slow': slow, 'steps by fast': fast }, hot: hot || [] },
    ];

    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Goal:</b> return the middle node of this linked list of ${n} node${n === 1 ? '' : 's'}. If the count is even there are two middle nodes, and the second one is wanted. A linked list is a chain of nodes, each holding a value and a link <code>.next</code> to the node after it.</p>`
        + `<p><b>The plan:</b> a list does not know its own length, so the obvious way walks it twice: once to count the nodes, then again to the halfway point. The trick does it in one walk with two pointers: one moves 1 node per round and the other 2. When the fast one reaches the end, the slow one has covered half the distance.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> each box is a node and each arrow is its <code>.next</code>. The dashed <b>${NUL}</b> at the end means "no node": the list ends there. <code>slow</code> and <code>fast</code> are pointers (names that refer to one node), and both start on the first node, <b>${a[0]}</b>, which the code calls <code>head</code>. The chips repeat the two nodes and count how many steps each pointer has taken.</p>`,
    });

    for (;;) {
      if (fast >= n || fast + 1 >= n) break;
      round++;
      const s0 = slow, f0 = fast;
      slow += 1; fast += 2;
      r.step({
        routine: round > 2 && fast < n, recap: `round ${round}: slow moved to ${name(slow)}, fast to ${name(fast)}`,
        lines: [4, 5, 6], views: views({ [slow]: 'cur', [fast]: 'cur' }, ['slow', 'fast', 'steps by slow', 'steps by fast']),
        html: `<p>Round ${round}. <code>fast</code> (${a[f0]}) and <code>fast.next</code> (${name(f0 + 1)}) are both not ${NUL}, so there is room for a jump of two.</p>`
          + `<div class="calc">slow: ${a[s0]} → <b>${name(slow)}</b> (1 node) &nbsp; fast: ${a[f0]} → ${name(f0 + 1)} → <b>${name(fast)}</b> (2 nodes)</div>`
          + (round === 1 ? `<p><code>fast.next.next</code> reads "the node after the node after fast". The loop checks <code>fast.next</code> first because asking ${NUL} for its <code>.next</code> would crash the program. ${L('<code>&amp;&amp;</code> means "and": both checks must pass.', '<code>and</code> needs both checks to pass.')}</p>` : '')
          + (fast >= n ? `<p><code>fast</code> jumped from ${a[f0]} over the last node, ${a[f0 + 1]}, and landed on <b>${NUL}</b>: it has stepped off the end of the list.</p>` : '')
          + (round === 2 ? `<p><code>fast</code> has always taken exactly twice as many steps as <code>slow</code>: ${fast} and ${slow}.</p>` : ''),
      });
    }
    const even = n % 2 === 0;
    r.step({
      lines: [4, 8], views: views({ [slow]: 'match', ...(fast < n ? { [fast]: 'read' } : {}) }, ['slow']), done: true,
      answer: { label: 'Middle node', text: `${a[slow]} (position ${slow})` },
      html: `<p>Check the loop condition again. `
        + (fast >= n ? `<code>fast</code> is <b>${NUL}</b>: it stepped past the last node.` : `<code>fast</code> is on the last node, ${a[fast]}, so <code>fast.next</code> is <b>${NUL}</b> and a jump of two is not possible.`)
        + ` The loop stops${round === 0 ? ' before any move' : ''}.</p>`
        + `<p><span class="eq">Return slow: the middle node is ${a[slow]}.</span> It is correct because <code>fast</code> took ${fast} step${fast === 1 ? '' : 's'} to reach the end and <code>slow</code> took half as many, ${slow}, so <code>slow</code> is halfway along. `
        + (n === 1 ? `With one node, that node is the middle.` : even ? `The list has ${n} nodes, an even count, so there are two middle nodes, ${a[slow - 1]} and ${a[slow]}. <code>fast</code> ran off the end, which puts <code>slow</code> on the second of them, as asked.` : `The list has ${n} nodes, an odd count: ${slow} node${slow === 1 ? '' : 's'} lie before ${a[slow]} and ${n - 1 - slow} after it.`)
        + `</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'middle-of-the-linked-list',
    category: 'Linked List',
    title: 'Middle of the Linked List',
    subtitle: 'Slow moves one node, fast moves two',
    goal: 'Find the node halfway along a chain of nodes, in a single walk.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Return the middle node of a linked list (the second middle one if the count is even). Counting the nodes first and then walking halfway needs two passes. With two pointers one pass is enough: slow moves 1 node per round and fast moves 2, so when fast reaches the end, slow has covered exactly half the distance.',
    insight: (f => both(f('null'), f('None')))(nul => `<span class="k">every round: slow moves 1 node, fast moves 2</span>
<span class="k">so fast has always walked twice as far as slow</span>
fast or fast.next is ${nul}  <span class="k">→ fast is at the end, slow is in the middle</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode middleNode(ListNode head) {',
        '    ListNode slow = head;',
        '    ListNode fast = head;',
        '    while (fast != null && fast.next != null) {',
        '        slow = slow.next;',
        '        fast = fast.next.next;',
        '    }',
        '    return slow;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
    ],
    presets: [
      { label: 'odd count', values: { values: [1, 2, 3, 4, 5] } },
      { label: 'even count: second middle', values: { values: [1, 2, 3, 4, 5, 6] } },
      { label: 'one node', values: { values: [7] } },
      { label: 'longer list', values: { values: [10, 20, 30, 40, 50, 60, 70, 80, 90] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the nodes slow and fast just moved onto' },
      { tone: 'read', label: 'looking at: fast on the last node, where the loop check fails' },
      { tone: 'match', label: 'answer: the middle node' },
    ],
    answerHint: 'The middle is known when fast reaches the end',
    openAt: 3,
    build,
  });
})();
