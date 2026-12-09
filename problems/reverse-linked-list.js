/* Reverse Linked List: iterative, with prev / curr / next. Nodes stay in place; only the arrows flip. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values }, L) {
    const NUL = L('null', 'None'), NX = L('next', 'nxt');
    const a = values.slice(), n = a.length;
    const r = recorder(['Reverse']);
    let prev = -1, curr = 0, next = null;          /* indexes: -1 = leading null, n = trailing null */
    const arrows = a.map(() => 'right');           /* arrows[i] = the gap between node i and node i + 1 */
    let leadArrow = 'none';                        /* node 0 points back at null only after its flip */
    const name = i => (i < 0 || i >= n ? NUL : String(a[i]));
    const reversed = () => { const s = a.map(() => null); for (let i = prev, k = 0; i >= 0; i--, k++) s[k] = a[i]; return s; };

    const views = (extra, hot) => {
      const marks = {};
      for (let i = 0; i <= prev; i++) marks[i] = 'done';
      if (curr < n) marks[curr] = 'cur';
      return [
        { type: 'array', kind: 'linked', label: 'list (nodes stay put, arrows show each .next)', items: a,
          arrows, leadNull: true, leadArrow, marks: { ...marks, ...extra }, pointers: { prev, curr, [NX]: next } },
        { type: 'vars', items: { prev: name(prev), curr: name(curr), [NX]: next == null ? '–' : name(next) }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'Reversed so far', slots: reversed() });

    r.step({
      lines: [2, 3], views: views(), answer: ans(),
      html: `<p>Goal: reverse the list ${a.join(' → ')} so that it reads ${a.slice().reverse().join(' → ')}. A linked list is a chain of nodes, each holding a value and a link called <code>.next</code> to the node after it.</p><p>Plan: visit each node once and turn its arrow around so it points back at the node before it.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(), answer: ans(),
      html: `<p>Reading the picture: each box is a node and each arrow is that node's <code>.next</code>. The boxes never move, only the arrows change. Three pointers (names that refer to one node) sit under the list and repeat in the chips: <b>curr</b> is the node being worked on and starts at the first node, <b>${a[0]}</b>, which the code calls <code>head</code>, and <b>prev</b> is the node before it and starts at <b>${NUL}</b>, which means "no node". <b>${NX}</b> will remember the node after <code>curr</code> and is not set yet.</p>`,
    });

    while (curr < n) {
      /* The first two nodes and the tail are shown in full. For the nodes between, only the flip itself is shown. */
      const routine = curr >= 2 && curr < n - 1;
      next = curr + 1;
      r.step({
        routine, recap: `${NX} saved ${name(curr + 1)}, the node after ${a[curr]}`, lines: [4, 5], views: views({}, [NX]), answer: ans(),
        html: next < n
          ? `<p><code>curr</code> is <b>${a[curr]}</b>, not ${NUL}, so there is work to do. First save its next node, <b>${name(next)}</b>, in <code>${NX}</code>.</p><p>The following line overwrites <code>curr.next</code>. Without this copy the rest of the list would be lost.</p>`
          : `<p><code>curr</code> is <b>${a[curr]}</b>, not ${NUL}, so there is work to do. ${a[curr]} is the last node, so there is nothing after it: <code>${NX}</code> is <b>${NUL}</b>.</p><p>The code still makes this copy, because it treats every node the same way.</p>`,
      });

      arrows[curr] = 'none';
      if (curr === 0) leadArrow = 'left'; else arrows[curr - 1] = 'left';
      r.step({
        lines: [6], views: views({}, []), answer: ans(),
        html: `<p>Flip the pointer of node ${a[curr]}: <code>curr.next = prev</code>.</p><div class="calc">${a[curr]}.next = <b>${name(prev)}</b></div>` + (next < n
          ? `<p>Node ${a[curr]} now points backward. Its old link to ${name(next)} is cut, which is why the gap on its right is empty. We can still reach ${name(next)} through <code>${NX}</code>.</p>`
          : `<p>Node ${a[curr]} now points backward. It was the last node, so its old link led to no node, and the gap on its right is empty. There is no rest of the list to hold on to, which is why <code>${NX}</code> is ${NUL}.</p>`),
      });

      prev = curr;
      r.step({
        routine, recap: `prev moved onto ${a[prev]}`, lines: [7], views: views({}, ['prev']), answer: ans(),
        html: `<p>Move <code>prev</code> onto <b>${a[prev]}</b>. Node ${a[prev]} is now the head of the reversed part: ${reversed().filter(x => x != null).join(' → ')} → ${NUL}.</p>`,
      });

      curr = next; next = null;
      r.step({
        routine, recap: `curr moved onto ${name(curr)}`, lines: [8], views: views({}, ['curr']), answer: ans(),
        html: curr < n
          ? `<p>Move <code>curr</code> to the saved node, <b>${a[curr]}</b>. Everything left of it is reversed. Everything from ${a[curr]} onward still points right.</p>`
          : `<p>Move <code>curr</code> to the saved node, which is <b>${NUL}</b>. There are no nodes left to flip.</p>`,
      });
    }

    r.step({
      lines: [4, 10], views: views({ [prev]: 'match' }, ['prev']), done: true,
      answer: { label: 'Reversed list', slots: reversed() },
      html: `<p><span class="eq">curr is ${NUL}, so the loop ends.</span> Every arrow points left now. <code>prev</code> sits on the old tail, <b>${a[prev]}</b>, which is the new head. Return it.</p><div class="calc">${reversed().join(' → ')} → ${NUL}</div>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'reverse-linked-list',
    category: 'Linked List',
    title: 'Reverse Linked List',
    subtitle: both('Flip one pointer at a time with prev, curr, next', 'Flip one pointer at a time with prev, curr, nxt'),
    goal: 'Reverse a linked list so the last node becomes the first.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Reverse a singly linked list in place. Copying the values into an array and rebuilding costs extra memory. Instead, walk the list once and make each node point at the node before it. Three pointers are enough: where we came from, where we are, and where to go after the link is overwritten.',
    insight: both(`<span class="k">invariant: left of curr is reversed, prev is its head</span>
next = curr.next   <span class="k">→ save the way forward</span>
curr.next = prev   <span class="k">→ flip one arrow</span>
prev = curr; curr = next   <span class="k">→ slide both one node right</span>`, `<span class="k">invariant: left of curr is reversed, prev is its head</span>
nxt = curr.next    <span class="k">→ save the way forward</span>
curr.next = prev   <span class="k">→ flip one arrow</span>
prev = curr, then curr = nxt   <span class="k">→ slide both one node right</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode reverseList(ListNode head) {',
        '    ListNode prev = null;',
        '    ListNode curr = head;',
        '    while (curr != null) {',
        '        ListNode next = curr.next;',
        '        curr.next = prev;',
        '        prev = curr;',
        '        curr = next;',
        '    }',
        '    return prev;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 7)', type: 'ints', max: 7, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
    ],
    presets: [
      { label: '5 nodes', values: { values: [1, 2, 3, 4, 5] } },
      { label: '2 nodes', values: { values: [7, 9] } },
      { label: '1 node', values: { values: [42] } },
      { label: '7 nodes', values: { values: [3, 8, 1, 6, 4, 9, 2] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: curr, the node being flipped' },
      { tone: 'match', label: 'accepted: the new head, which is returned' },
      { tone: 'done', label: 'finished: already reversed' },
      { label: '→ original link · ← reversed link · empty gap = link just cut' },
    ],
    answerHint: 'The reversed order fills in as each link flips',
    openAt: 8,
    build,
  });
})();
