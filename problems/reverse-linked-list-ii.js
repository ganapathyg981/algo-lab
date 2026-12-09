/* Reverse Linked List II: reverse only positions left..right. Nodes stay in place in row one; row two follows .next from the dummy. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values, left, right }, L) {
    const LP = L('leftPrev', 'left_prev'), NX = L('next', 'nxt'), NULL = L('null', 'None');
    const n = values.length;
    if (left < 1 || left > n) throw new Error(`left must be between 1 and ${n}, the number of nodes.`);
    if (right < left || right > n) throw new Error(`right must be between left (${left}) and ${n}, the number of nodes.`);
    const r = recorder(['Walk to the part', 'Reverse it', 'Join it back']);
    /* Node 0 is the dummy, nodes 1..n hold the values. NIL (n + 1) stands for null. */
    const NIL = n + 1, items = ['D', ...values];
    const nxt = items.map((_, i) => i + 1);
    let leftPrev = null, curr = null, prev = null, next = null, i = null;
    let prevSet = false, doneFrom = 0, doneTo = -1, finalTone = false;
    const name = x => (x == null ? '–' : x === NIL ? NULL : x === 0 ? 'dummy' : String(items[x]));
    const chain = () => { const c = []; for (let x = 0, g = 0; x !== NIL && g <= n; x = nxt[x], g++) c.push(x); return c; };
    const listText = () => chain().slice(1).map(x => items[x]).join(' → ') + ' → ' + NULL;
    const marksOf = extra => {
      const m = {};
      for (let x = doneFrom; x <= doneTo; x++) m[x] = finalTone ? 'match' : 'done';
      if (leftPrev != null) m[leftPrev] = 'path';
      if (curr != null && curr !== NIL && !finalTone) m[curr] = 'cur';
      return { ...m, ...extra };
    };

    const views = (hot, extra) => {
      const m = marksOf(extra);
      /* An arrow is drawn only for a link between two neighbours. A link to a far node or to null leaves the gap empty. */
      const arrows = items.map((_, x) => (nxt[x] === x + 1 ? 'right' : x + 1 <= n && nxt[x + 1] === x ? 'left' : 'none'));
      const c = chain(), cm = {};
      c.forEach((x, k) => { if (m[x]) cm[k] = m[x]; });
      return [
        { type: 'array', kind: 'linked', label: 'nodes in their original places (an arrow is a .next link between neighbours)', items, arrows,
          marks: m, window: [left, right], pointers: { [LP]: leftPrev, curr, prev: prev === NIL ? null : prev, [NX]: next } },
        { type: 'array', kind: 'linked', label: 'the list as the code would read it: follow .next from the dummy', items: c.map(x => items[x]), marks: cm },
        { type: 'vars', items: { left, right, i: i ?? '–', [LP]: name(leftPrev), curr: name(curr), prev: prevSet ? name(prev) : '–', [NX]: name(next) }, hot: hot || [] },
      ];
    };

    const count = right - left + 1;
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> in the list ${values.join(' → ')}, reverse only the nodes from position ${left} to position ${right} (positions count from 1)${count === 1 ? ', which is the single node ' + values[left - 1] : `, the nodes ${values.slice(left - 1, right).join(', ')}`}. Everything else keeps its place.</p>`
        + `<p><b>The plan:</b> walk to the node just before position ${left}, turn the ${count} arrow${count > 1 ? 's' : ''} of the shaded part around one at a time, then join the two ends of the turned part back to the rest. Copying the values out and writing them back would work too, but it needs extra memory and a second pass.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> a linked list is a chain of nodes, each holding a value and a link called <code>.next</code> to the node after it. Row one keeps every node where it started, with an arrow for each <code>.next</code> link between neighbours, and the shaded band is the part to reverse. The box <b>D</b> is an extra "dummy" node the code adds in front on the next step. Row two is the list as the code reads it, following <code>.next</code> from the dummy. Pointers (names that refer to one node) appear under row one and again in the chips.</p>`,
    });

    leftPrev = 0; curr = 1;
    r.step({
      lines: [2, 3], views: views([LP, 'curr']),
      html: `<p>Create a <b>dummy</b> node in front of the head, ${values[0]}. It holds no real value. Its job is to make sure the part to reverse always has a node before it, even when that part starts at the head.</p>`
        + `<p><code>${LP}</code> will stop on the node just before the part and starts on the dummy. <code>curr</code> starts on the head, <b>${values[0]}</b>.</p>`,
    });

    if (left === 1) {
      r.step({
        lines: [4], views: views([LP]),
        html: `<p>The first loop moves both pointers <code>left - 1</code> times.</p><div class="calc">left - 1 = 1 - 1 = <b>0</b> moves</div><p>The part starts at the head, so nothing moves. <code>${LP}</code> stays on the dummy, which is exactly why the dummy was added.</p>`,
      });
    }
    for (let k = 0; k < left - 1; k++) {
      i = k; leftPrev = curr; curr = nxt[curr];
      r.step({
        routine: k >= 2, recap: `${LP} moved onto ${name(leftPrev)}, curr onto ${name(curr)}`,
        lines: [4, 5, 6], views: views(['i', LP, 'curr']),
        html: (k === 0 ? `<p>The first loop moves both pointers one node right, <code>left - 1</code> = ${left - 1} time${left - 1 > 1 ? 's' : ''}. ` : '<p>')
          + `Move ${k + 1} of ${left - 1}: <code>${LP}</code> steps onto <b>${name(leftPrev)}</b> and <code>curr</code> onto <b>${name(curr)}</b>.`
          + (k === left - 2 ? ` The walk is over: <code>curr</code> is on position ${left}, the first node of the part, and <code>${LP}</code> is on the node just before it.</p>` : '</p>'),
      });
    }

    const first = curr;
    i = null; prev = NIL; prevSet = true;
    r.step({
      phase: 1, lines: [8], views: views(['prev']),
      html: `<p>Now reverse ${count} node${count > 1 ? 's' : ''}, starting at <b>${name(curr)}</b>. <code>prev</code> means "the node the next flipped arrow should point at". Nothing has been flipped yet, so it starts as <b>${NULL}</b>, which means "no node".</p>`,
    });

    for (let k = 0; k < count; k++) {
      const routine = k >= 2;
      i = k; next = nxt[curr];
      r.step({
        routine, recap: `${NX} saved ${name(next)}, the node after ${name(curr)}`, lines: [9, 10], views: views(['i', NX]),
        html: `<p>Flip ${k + 1} of ${count}. First save the node after <b>${name(curr)}</b>, which is <b>${name(next)}</b>, in <code>${NX}</code>.</p>`
          + (k === 0 ? `<p>The following line overwrites <code>curr.next</code>. Without this copy there would be no way to reach the rest of the list.</p>` : ''),
      });

      nxt[curr] = prev;
      doneFrom = first; doneTo = curr;
      r.step({
        lines: [11], views: views([], { [curr]: 'cur' }),
        html: `<p>Flip the arrow of node ${name(curr)}: <code>curr.next = prev</code>.</p><div class="calc">${name(curr)}.next = <b>${name(prev)}</b></div>`
          + (k === 0
            ? `<p>Node ${name(curr)} points at nothing for now, and it will be the last node of the reversed part. The arrow from ${name(leftPrev)} into ${name(curr)} is still there, because <code>${name(leftPrev)}.next</code> was not touched. Row two shows the result: read from the dummy, the list now stops after ${name(curr)}.${next !== NIL ? ` The nodes from ${name(next)} on are not lost, because <code>${NX}</code> holds them.` : ''}</p>`
            : `<p>Node ${name(curr)} now points back at ${name(prev)}. The reversed part reads ${revText(curr)}.</p>`),
      });

      prev = curr; curr = next; next = null;
      r.step({
        routine, recap: `prev moved onto ${name(prev)}, curr onto ${name(curr)}`, lines: [12, 13], views: views(['prev', 'curr']),
        html: `<p>Slide both pointers one node right: <code>prev</code> onto <b>${name(prev)}</b>, the node just flipped, and <code>curr</code> onto <b>${name(curr)}</b>.`
          + (k === count - 1 ? ` That was flip ${count} of ${count}, so the loop ends. <code>prev</code> is on the last node of the part and <code>curr</code> is on the first node after it.</p>` : '</p>'),
      });
    }
    function revText(from) { const c = []; for (let x = from; x !== NIL && c.length <= n; x = nxt[x]) c.push(items[x]); return c.join(' → ') + ' → ' + NULL; }

    i = null;
    nxt[first] = curr;
    r.step({
      phase: 2, lines: [15], views: views([], { [first]: 'cur' }),
      html: `<p>Join the far end. <code>${LP}.next</code> is still <b>${name(first)}</b>, the old first node of the part and now its last. Make it point at <code>curr</code>, the first node after the part.</p><div class="calc">${name(leftPrev)}.next.next → ${name(first)}.next = <b>${name(curr)}</b></div>`
        + `<p>Row two shows the effect: after ${name(first)} the list ${curr === NIL ? 'ends properly at ' + NULL : `continues with ${name(curr)}`}.${count > 1 ? ` The other reversed node${count > 2 ? 's are' : ' is'} still missing from it.` : ''}</p>`,
    });

    nxt[leftPrev] = prev;
    r.step({
      lines: [16], views: views([], { [prev]: 'cur' }),
      html: `<p>Join the near end: make <code>${LP}</code> point at <code>prev</code>, the old last node of the part and now its first.</p><div class="calc">${name(leftPrev)}.next = <b>${name(prev)}</b></div>`
        + `<p>Row two is whole again: ${listText()}.${count > 1 ? ' In row one the two new links jump over other nodes, so they have no arrow there.' : ' With a single node in the part, both joins put back the links that were already there.'}</p>`,
    });

    finalTone = true;
    const out = chain().slice(1).map(x => items[x]);
    r.step({
      lines: [17], views: views(), done: true, answer: { label: 'List after reversing', slots: out },
      html: `<p><span class="eq">Return <code>dummy.next</code>, the node after the dummy: ${out[0]}.</span></p><div class="calc">${listText()}</div>`
        + `<p>This is correct because every arrow inside positions ${left} to ${right} was turned around exactly once, and the two joins connected the turned part to the untouched nodes on both sides.</p>`,
    });
    return r.finish();
  }

  const insight = (lp, pad) => `<span class="k">a dummy in front: "the node before the stretch" always exists</span>
walk left - 1 steps        <span class="k">→ ${lp} is just before the stretch</span>
flip right - left + 1 arrows  <span class="k">→ as in reversing a whole list</span>
${lp}.next.next = curr ${pad}<span class="k">→ old first node points past the stretch</span>
${lp}.next = prev      ${pad}<span class="k">→ node before points at old last node</span>`;

  const idea = arr => `Reverse the nodes between two positions of a singly linked list. Copying values into ${arr} and writing them back needs extra memory. Instead, walk to the node before the stretch, flip the arrows inside it one by one, then fix two links: the node before the stretch must point at its new first node, and its new last node must point at whatever came after.`;

  AlgoLab.register({
    id: 'reverse-linked-list-ii',
    category: 'Linked List',
    title: 'Reverse Linked List II',
    subtitle: 'Reverse one stretch of the list and join it back',
    goal: 'Reverse only the nodes from position left to position right, and leave the rest of the list as it is.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('an array'), idea('a Python list')),
    insight: both(insight('leftPrev', ' '), insight('left_prev', '')),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode reverseBetween(ListNode head, int left, int right) {',
        '    ListNode dummy = new ListNode(0, head);',
        '    ListNode leftPrev = dummy, curr = head;',
        '    for (int i = 0; i < left - 1; i++) {',
        '        leftPrev = curr;',
        '        curr = curr.next;',
        '    }',
        '    ListNode prev = null;',
        '    for (int i = 0; i < right - left + 1; i++) {',
        '        ListNode next = curr.next;',
        '        curr.next = prev;',
        '        prev = curr;',
        '        curr = next;',
        '    }',
        '    leftPrev.next.next = curr;',
        '    leftPrev.next = prev;',
        '    return dummy.next;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 7)', type: 'ints', max: 7, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
      { id: 'left', label: 'left (position, from 1)', type: 'int', lo: 1, hi: 7, value: 2 },
      { id: 'right', label: 'right (position)', type: 'int', lo: 1, hi: 7, value: 4 },
    ],
    presets: [
      { label: 'middle stretch', values: { values: [1, 2, 3, 4, 5], left: 2, right: 4 } },
      { label: 'starts at the head', values: { values: [3, 8, 1, 6], left: 1, right: 3 } },
      { label: 'one node only', values: { values: [5, 7, 9], left: 2, right: 2 } },
      { label: 'whole list', values: { values: [4, 2, 9, 6, 1, 7], left: 1, right: 6 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: curr, or the node whose link was just written' },
      { tone: 'match', label: 'accepted: the reversed stretch in the returned list' },
      { tone: 'path', label: both('remembered: leftPrev, the node just before the stretch', 'remembered: left_prev, the node just before the stretch') },
      { tone: 'done', label: 'finished: arrow already flipped' },
      { label: both('shaded band = positions left to right · → link to the right neighbour · ← flipped link · empty gap = link goes to a far node or to null', 'shaded band = positions left to right · → link to the right neighbour · ← flipped link · empty gap = link goes to a far node or to None') },
    ],
    answerHint: 'The new order appears once both ends are joined',
    openAt: 6,
    build,
  });
})();
