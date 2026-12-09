/* Merge Two Sorted Lists: a dummy head, and a tail pointer that always takes the smaller front node. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ list1, list2 }, L) {
    const NUL = L('null', 'None');
    const A = list1.slice().sort((x, y) => x - y), B = list2.slice().sort((x, y) => x - y);
    const r = recorder(['Take the smaller front node', 'Attach the leftover']);
    let i = 0, j = 0;                      /* list1 / list2 as indexes into A / B; length = null */
    const merged = [];                     /* values hanging after the dummy node, in order */
    let finished = false;
    const nm = (arr, k) => (k < arr.length ? String(arr[k]) : NUL);
    const chain = arr => (arr.length ? arr.join(' → ') + ` → ${NUL}` : `${NUL} (an empty list)`);

    const views = (o = {}) => {
      const mA = {}, mB = {}, mM = {};
      for (let k = 0; k < (o.final ? A.length : i); k++) mA[k] = 'done';
      for (let k = 0; k < (o.final ? B.length : j); k++) mB[k] = 'done';
      merged.forEach((_, k) => { mM[k + 1] = o.final ? 'match' : 'done'; });
      if (o.final) mM[0] = 'dim';
      return [
        { type: 'array', kind: 'linked', label: 'list1 (grey = already moved into the merged list)', items: A,
          marks: { ...mA, ...(o.a || {}) }, pointers: { list1: i } },
        { type: 'array', kind: 'linked', label: 'list2', items: B, marks: { ...mB, ...(o.b || {}) }, pointers: { list2: j } },
        { type: 'array', kind: 'linked', label: 'merged list, built behind the dummy node', items: ['dummy', ...merged],
          noTailNull: !finished, marks: { ...mM, ...(o.m || {}) }, pointers: { tail: o.tail == null ? merged.length : o.tail } },
        { type: 'vars', items: { list1: nm(A, i), list2: nm(B, j), tail: o.tail === 0 || !merged.length ? 'dummy' : merged[(o.tail == null ? merged.length : o.tail) - 1] }, hot: o.hot || [] },
      ];
    };
    const ans = () => ({ label: 'Merged so far', text: merged.length ? merged.join(' → ') : '(nothing yet)' });

    r.step({
      phase: 0, lines: [2, 3], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> join two sorted lists, ${chain(A)} and ${chain(B)}, into one sorted list that reuses the same nodes. A linked list is a chain of nodes, each holding a value and a link called <code>.next</code> to the node after it.</p>`
        + `<p><b>The plan:</b> copying all values into an array and sorting again would ignore that both lists are already sorted. Instead, look only at the front node of each list, take the smaller one, and repeat. The smallest value not yet taken is always at one of the two fronts.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),  answer: ans(),
      html: `<p><b>Reading the picture:</b> each box is a node and each arrow is its <code>.next</code>; <b>${NUL}</b> means "no node". <code>list1</code> and <code>list2</code> are pointers (names that refer to one node) on the front node not yet taken from each list.</p>`
        + `<p>The third row is the result. It starts with a <b>dummy node</b>: an extra node with no real value, created only so that the result always has a node to attach to, even before the first real node is chosen. <code>tail</code> points at the last node of the result so far. The chips repeat the three pointers.</p>`,
    });

    const seen = { one: 0, two: 0 };
    let saidTie = false;
    while (i < A.length && j < B.length) {
      const takeA = A[i] <= B[j], tie = A[i] === B[j], kind = takeA ? 'one' : 'two';
      const firstTie = tie && !saidTie;
      if (firstTie) saidTie = true;
      seen[kind]++;
      const routine = seen[kind] > 2 && !firstTie;
      r.step({
        routine, recap: `compared ${A[i]} with ${B[j]}: ${takeA ? A[i] : B[j]} is taken next`,
        lines: [4, 5], views: views({ a: { [i]: 'read' }, b: { [j]: 'read' } }), answer: ans(),
        html: `<p>Both lists still have nodes, so compare the two fronts.</p><div class="calc">list1.val = ${A[i]}, list2.val = ${B[j]} → ${A[i]} &lt;= ${B[j]} is <b>${L(takeA, takeA ? 'True' : 'False')}</b></div>`
          + (firstTie ? `<p>The two values are equal. <code>&lt;=</code> means "smaller or equal", so a tie takes the node from <code>list1</code>. Either choice keeps the result sorted.</p>`
            : `<p>${takeA ? A[i] : B[j]} is the smaller front, and nothing left in either list is smaller than it, so it is the next node of the result.</p>`),
      });

      const v = takeA ? A[i] : B[j], before = merged.length;
      const srcIdx = takeA ? i : j;
      merged.push(v);
      if (takeA) i++; else j++;
      r.step({
        lines: takeA ? [6, 7] : [9, 10], answer: ans(),
        views: views({ tail: before, m: { [before + 1]: 'cur' }, [takeA ? 'a' : 'b']: { [srcIdx]: 'cur' }, hot: [takeA ? 'list1' : 'list2'] }),
        html: `<p>Hook node ${v} behind <code>tail</code>, then move <code>${takeA ? 'list1' : 'list2'}</code> one node forward.</p>`
          + `<div class="calc">${before ? merged[before - 1] : 'dummy'}.next = <b>${v}</b> &nbsp; ${takeA ? 'list1' : 'list2'} = <b>${takeA ? nm(A, i) : nm(B, j)}</b></div>`
          + `<p>Node ${v} is the same node as before, shown in blue in both rows. Only the link into it is new.</p>`,
      });
      r.step({
        routine: seen.one + seen.two > 2, recap: `tail moved onto ${v}`,
        lines: [12], views: views({ hot: ['tail'] }), answer: ans(),
        html: `<p><code>tail = tail.next</code>: move <code>tail</code> onto <b>${v}</b>, the new last node of the result, so the next node is attached after it.</p>`,
      });
    }

    const rest = i < A.length ? A.slice(i) : B.slice(j), fromA = i < A.length;
    const before = merged.length, tailName = before ? merged[before - 1] : 'dummy';
    const emptyBoth = !A.length && !B.length;
    const why = !A.length && !B.length ? 'Both lists are empty'
      : (i >= A.length ? (A.length ? `<code>list1</code> is ${NUL}: every node of list1 is used` : `<code>list1</code> is ${NUL} from the start, because list1 is empty`)
        : (B.length ? `<code>list2</code> is ${NUL}: every node of list2 is used` : `<code>list2</code> is ${NUL} from the start, because list2 is empty`));
    rest.forEach(x => merged.push(x));
    const si = i, sj = j;
    finished = true;
    const hl = {}; rest.forEach((_, k) => { hl[before + 1 + k] = 'cur'; });
    const src = {}; rest.forEach((_, k) => { src[(fromA ? si : sj) + k] = 'cur'; });
    /* list1 / list2 stay where the loop left them: the code never moves them again */
    const restViews = () => views({ tail: before, m: hl, [fromA ? 'a' : 'b']: src });
    r.step({
      phase: 1, lines: fromA ? [4, 14] : [4, 15], views: restViews(), answer: ans(),
      html: `<p>${why}, so the loop stops.</p>`
        + (rest.length
          ? `<p>The other list still holds ${rest.join(' → ')}. These nodes are already sorted and already linked to each other, and all of them are at least as large as ${tailName === 'dummy' ? 'anything taken so far' : tailName}. One link attaches the whole leftover at once.</p><div class="calc">${tailName}.next = <b>${rest[0]}</b></div>`
          : `<p>${emptyBoth ? 'There is nothing to attach' : 'The other list is empty too'}: <code>tail.next</code> is set to <b>${NUL}</b>, which ends the result.</p><div class="calc">${tailName}.next = <b>${NUL}</b></div>`),
    });
    r.step({
      lines: [16], views: views({ final: true, tail: before }), done: true,
      answer: { label: 'Merged list', text: merged.length ? merged.join(' → ') : `${NUL} (empty list)` },
      html: merged.length
        ? `<p><span class="eq">Return <code>dummy.next</code>, the node ${merged[0]}.</span> The dummy node itself is not part of the answer, it only gave the first real node something to hang on.</p><div class="calc">${merged.join(' → ')} → ${NUL}</div><p>This is sorted because every node was the smallest one not yet taken at the moment it was attached.</p>`
        : `<p><span class="eq">Return <code>dummy.next</code>, which is ${NUL}.</span> Two empty lists merge into an empty list. The dummy node made this case work with no extra code, because there was always a node to set <code>.next</code> on.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'merge-two-sorted-lists',
    category: 'Linked List',
    title: 'Merge Two Sorted Lists',
    subtitle: 'Dummy head, then always take the smaller front node',
    goal: 'Join two sorted linked lists into one sorted linked list.',
    complexity: 'O(n + m) time · O(1) space',
    idea: 'Two linked lists are each sorted from small to large. Build one sorted list out of their nodes. Collecting every value and sorting again wastes the order that is already there. The smallest remaining value is always at the front of one of the two lists, so compare the two fronts, take the smaller, and repeat. A dummy node at the start removes the special case of "the result is still empty".',
    insight: `<span class="k">invariant: the merged list is sorted</span>
smaller front node  <span class="k">→ tail.next = it, move that list on</span>
tail = tail.next    <span class="k">→ tail is the last merged node</span>
one list runs out   <span class="k">→ attach the rest of the other</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static ListNode mergeTwoLists(ListNode list1, ListNode list2) {',
        '    ListNode dummy = new ListNode(0);',
        '    ListNode tail = dummy;',
        '    while (list1 != null && list2 != null) {',
        '        if (list1.val <= list2.val) {',
        '            tail.next = list1;',
        '            list1 = list1.next;',
        '        } else {',
        '            tail.next = list2;',
        '            list2 = list2.next;',
        '        }',
        '        tail = tail.next;',
        '    }',
        '    if (list1 != null) tail.next = list1;',
        '    else tail.next = list2;',
        '    return dummy.next;',
        '}',
      ],
    },
    inputs: [
      { id: 'list1', label: 'list1 (sorted for you, up to 6, may be empty)', type: 'ints', max: 6, min: 0, lo: -99, hi: 99, value: [1, 2, 4] },
      { id: 'list2', label: 'list2 (sorted for you, up to 6, may be empty)', type: 'ints', max: 6, min: 0, lo: -99, hi: 99, value: [1, 3, 4] },
    ],
    presets: [
      { label: 'with ties', values: { list1: [1, 2, 4], list2: [1, 3, 4] } },
      { label: 'long leftover', values: { list1: [2, 5], list2: [1, 3, 6, 8, 9] } },
      { label: 'one list empty', values: { list1: [], list2: [0, 7] } },
      { label: 'interleaved', values: { list1: [1, 4, 6, 9, 12], list2: [2, 3, 7, 10, 11, 15] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the node being attached to the merged list' },
      { tone: 'read', label: 'comparing: the two front nodes' },
      { tone: 'match', label: 'accepted: the final merged list' },
      { tone: 'done', label: 'finished: a node already moved into the merged list' },
      { tone: 'dim', label: 'ruled out: the dummy node, not part of the answer' },
    ],
    answerHint: 'The merged list grows one node at a time',
    openAt: 3,
    build,
  });
})();
