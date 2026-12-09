/* Remove Nth Node From End of List: two pointers kept n nodes apart, with a dummy node in front of the head. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values, n }, L) {
    const NUL = L('null', 'None');
    const a = values.slice(), len = a.length;
    if (n > len) throw new Error(`n must be at most the number of nodes (${len}).`);
    const r = recorder(['Open the gap', 'Slide to the end', 'Unlink']);
    let items = ['dummy', ...a];             /* index 0 is the dummy node; index items.length is null */
    let LF = 0, R = 1, i = 0;
    const nm = k => (k >= items.length ? NUL : String(items[k]));
    const target = len - n + 1;              /* index (in items) of the node to remove */
    const ord = n === 1 ? 'last' : n === 2 ? '2nd from the end' : n === 3 ? '3rd from the end' : `${n}th from the end`;

    const views = (marks, hot, iShown) => [
      { type: 'array', kind: 'linked', label: 'list, with a dummy node placed before the head', items, marks: marks || {}, pointers: { left: LF, right: R } },
      { type: 'vars', items: { n, i: iShown == null ? '–' : iShown, left: nm(LF), right: nm(R) }, hot: hot || [] },
    ];
    const ans = () => ({ label: 'List so far', text: items.length > 1 ? items.slice(1).join(' → ') : '(empty)' });

    r.step({
      phase: 0, lines: [2, 3, 4, 5], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> remove the node that is ${ord} in the list ${a.join(' → ')} (n = ${n}), and return the list that remains. A linked list is a chain of nodes, each with a value and a link <code>.next</code> to the node after it.</p>`
        + `<p><b>The plan:</b> a list does not know its own length, so the obvious way walks it once to count and a second time to reach the node. One walk is enough with two pointers kept exactly ${n} node${n > 1 ? 's' : ''} apart: when the front one runs off the end, the back one is standing right before the node to remove.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> each box is a node, each arrow its <code>.next</code>, and <b>${NUL}</b> means "no node". The first box is a <b>dummy node</b>: an extra node with no real value, put in front of the head so that every real node, even the head, has a node before it.</p>`
        + `<p><code>left</code> and <code>right</code> are pointers (names that refer to one node). <code>left</code> starts on the dummy and <code>right</code> on the head, <b>${a[0]}</b>. The chips repeat them, with <code>n</code> and the loop counter <code>i</code>.</p>`,
    });

    for (i = 0; i < n; i++) {
      const from = R;
      R++;
      r.step({
        routine: i >= 2, recap: `right moved onto ${nm(R)} (${i + 1} of ${n} moves)`,
        lines: [6, 7], views: views({ [R]: 'cur' }, ['right', 'i'], i), answer: ans(),
        html: `<p>Give <code>right</code> a head start. ${L(`<code>i = ${i}</code> is less than ${n}, so move it one node:`, `<code>i = ${i}</code> is one of the ${n} value${n > 1 ? 's' : ''} that <code>range(${n})</code> hands out, so move it one node:`)} ${nm(from)} → <b>${nm(R)}</b>.</p>`
          + (i === 0 ? `<p>This loop runs ${n} time${n > 1 ? 's' : ''} in total and moves only <code>right</code>. <code>left</code> stays on the dummy.</p>` : ''),
      });
    }

    let slides = 0;
    const gapNote = `<p>The head start is complete (${L(`<code>i</code> reached ${n}`, `<code>range(${n})</code> has run out`)}). From here both pointers move together, so <code>right</code> always stays ${n + 1} link${n ? 's' : ''} ahead of <code>left</code>.</p>`;
    while (R < items.length) {
      const l0 = LF, r0 = R;
      LF++; R++; slides++;
      r.step({
        phase: 1, routine: slides > 2, recap: `left moved onto ${nm(LF)}, right onto ${nm(R)}`,
        lines: [9, 10, 11], views: views({ [LF]: 'cur', [R]: 'cur' }, ['left', 'right']), answer: ans(),
        html: (slides === 1 ? gapNote : '')
          + `<p><code>right</code> is on ${nm(r0)}, not ${NUL}, so move both pointers one node.</p><div class="calc">left: ${nm(l0)} → <b>${nm(LF)}</b> &nbsp; right: ${nm(r0)} → <b>${nm(R)}</b></div>`,
      });
    }

    r.step({
      phase: 2, lines: [9], views: views({ [LF]: 'cur', [target]: 'bad' }, ['left']), answer: ans(),
      html: (slides === 0 ? `<p>The head start used up the whole list: after ${n} move${n > 1 ? 's' : ''} <code>right</code> is already <b>${NUL}</b>, so the second loop does not run at all.</p>` : `<p><code>right</code> is <b>${NUL}</b>: it has run off the end, so the loop stops.</p>`)
        + `<p><code>right</code> is ${n + 1} links ahead of <code>left</code>, so <code>left</code> is on <b>${nm(LF)}</b>, the node just before the one that is ${ord}. The node to remove is <b>${nm(target)}</b>, shown in red.</p>`
        + (LF === 0 ? `<p>The node to remove is the head itself. Without the dummy there would be no node before it for <code>left</code> to stand on.</p>` : ''),
    });

    const gone = items[target], after = nm(target + 1), before = nm(LF);
    items = items.filter((_, k) => k !== target);
    R = items.length;
    r.step({
      lines: [13], views: views({ [LF]: 'cur' }, []), answer: ans(),
      html: `<p>Skip over it: <code>left.next = left.next.next</code> makes ${before} point at the node after ${gone}.</p>`
        + `<div class="calc">${before}.next = ${gone}.next = <b>${after}</b></div>`
        + `<p>No link leads to ${gone} any more, so it is out of the list and is no longer drawn.</p>`,
    });

    const rest = items.slice(1), m = { 0: 'dim' };
    rest.forEach((_, k) => { m[k + 1] = 'match'; });
    r.step({
      lines: [14], views: views(m, []), done: true,
      answer: { label: 'List after removal', text: rest.length ? rest.join(' → ') : `${NUL} (empty list)` },
      html: (rest.length
        ? `<p><span class="eq">Return <code>dummy.next</code>, the node ${rest[0]}: the list is ${rest.join(' → ')} → ${NUL}.</span></p>`
        : `<p><span class="eq">Return <code>dummy.next</code>, which is ${NUL}: the only node was removed, so the list is empty.</span></p>`)
        + `<p>It is correct because <code>right</code> stayed ${n + 1} links ahead of <code>left</code> the whole way. When <code>right</code> was one step past the last node, <code>left</code> was one step before the node that is ${ord}. Returning <code>dummy.next</code> and not <code>head</code> matters when the head is the node removed.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'remove-nth-node-from-end-of-list',
    category: 'Linked List',
    title: 'Remove Nth Node From End of List',
    subtitle: 'Two pointers n apart find the node in one pass',
    goal: 'Remove the node that is n-th counting from the end of a linked list.',
    complexity: 'O(length) time · O(1) space',
    idea: 'Remove the n-th node counted from the end. A linked list does not store its length, so the plain way walks it twice: once to count, once to reach the node. Instead move one pointer n nodes ahead, then move both together. When the front pointer falls off the end, the back pointer is just before the node to remove. A dummy node in front of the head makes "remove the head" work like every other case.',
    insight: (f => both(f('null'), f('None')))(nul => `<span class="k">left starts on a dummy before head, right on head</span>
move right n times   <span class="k">→ right is n + 1 links ahead</span>
move both until right is ${nul}
                     <span class="k">→ left is just before the target</span>
left.next = left.next.next   <span class="k">→ skip over it</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode removeNthFromEnd(ListNode head, int n) {',
        '    ListNode dummy = new ListNode(0);',
        '    dummy.next = head;',
        '    ListNode left = dummy;',
        '    ListNode right = head;',
        '    for (int i = 0; i < n; i++) {',
        '        right = right.next;',
        '    }',
        '    while (right != null) {',
        '        left = left.next;',
        '        right = right.next;',
        '    }',
        '    left.next = left.next.next;',
        '    return dummy.next;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 8)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
      { id: 'n', label: 'n (counted from the end, 1 = last node)', type: 'int', lo: 1, hi: 8, value: 2 },
    ],
    presets: [
      { label: '2nd from the end', values: { values: [1, 2, 3, 4, 5], n: 2 } },
      { label: 'remove the head', values: { values: [4, 8, 15, 16], n: 4 } },
      { label: 'remove the last', values: { values: [7, 3, 9, 2, 6, 1, 8], n: 1 } },
      { label: 'only one node', values: { values: [1], n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the nodes the pointers just moved onto' },
      { tone: 'match', label: 'accepted: the list that is returned' },
      { tone: 'bad', label: 'rejected: the node to remove' },
      { tone: 'dim', label: 'ruled out: the dummy node, not part of the answer' },
    ],
    openAt: 4,
    build,
  });
})();
