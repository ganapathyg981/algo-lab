/* Reverse Nodes in k-Group: count k nodes, reverse that group in place, join it back, repeat. Row one keeps nodes in place; row two follows .next from the dummy. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values, k }, L) {
    const GP = L('groupPrev', 'group_prev'), GN = L('groupNext', 'group_next'), NX = L('next', 'nxt'), NULL = L('null', 'None');
    const n = values.length;
    if (k > n) throw new Error(`k must be at most ${n}, the number of nodes.`);
    const r = recorder(['Reverse group by group']);
    /* Node 0 is the dummy, nodes 1..n hold the values. NIL (n + 1) stands for null. */
    const NIL = n + 1, items = ['D', ...values];
    const nxt = items.map((_, i) => i + 1);
    let groupPrev = null, kth = null, groupNext = null, prev = null, curr = null, next = null;
    let win = null, finalTone = false;
    const flipped = new Set(), finished = new Set();
    const name = x => (x == null ? '–' : x === NIL ? NULL : x === 0 ? 'dummy' : String(items[x]));
    const chain = () => { const c = []; for (let x = 0, g = 0; x !== NIL && g <= n; x = nxt[x], g++) c.push(x); return c; };
    const listText = () => chain().slice(1).map(x => items[x]).join(' → ') + ' → ' + NULL;

    const views = (hot, extra) => {
      const m = {};
      finished.forEach(x => { m[x] = finalTone ? 'match' : 'done'; });
      flipped.forEach(x => { m[x] = 'done'; });
      if (groupPrev != null && !finalTone) m[groupPrev] = 'path';
      if (curr != null && curr !== NIL && curr !== groupNext) m[curr] = 'cur';
      Object.assign(m, extra || {});
      /* An arrow is drawn only for a link between two neighbours. A link to a far node leaves the gap empty. */
      const arrows = items.map((_, x) => (nxt[x] === x + 1 ? 'right' : x + 1 <= n && nxt[x + 1] === x ? 'left' : 'none'));
      const c = chain(), cm = {};
      c.forEach((x, j) => { if (m[x]) cm[j] = m[x]; });
      return [
        { type: 'array', kind: 'linked', label: 'nodes in their original places (an arrow is a .next link between neighbours)', items, arrows,
          marks: m, window: win || undefined, pointers: { [GP]: groupPrev, kth, [GN]: groupNext, prev, curr, [NX]: next } },
        { type: 'array', kind: 'linked', label: 'the list as the code would read it: follow .next from the dummy', items: c.map(x => items[x]), marks: cm },
        { type: 'vars', items: { k, [GP]: name(groupPrev), kth: name(kth), [GN]: name(groupNext), prev: name(prev), curr: name(curr), [NX]: name(next) }, hot: hot || [] },
      ];
    };

    const groups = Math.floor(n / k), rest = n % k;
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> cut the list ${values.join(' → ')} into groups of k = ${k} node${k > 1 ? 's' : ''} from the front and reverse each group. ${rest ? `The last ${rest} node${rest > 1 ? 's do' : ' does'} not fill a group and must stay as ${rest > 1 ? 'they are' : 'it is'}.` : `Here the ${n} nodes split into exactly ${groups} group${groups > 1 ? 's' : ''}.`}</p>`
        + `<p><b>The plan:</b> for each group, first count ahead to check that ${k} node${k > 1 ? 's are' : ' is'} really there, then turn the arrows inside the group around one at a time and connect the group back to the list. Copying values into ${L('an array', 'a Python list')} would be simpler but needs extra memory; this way only arrows change.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> a linked list is a chain of nodes, each holding a value and a link called <code>.next</code> to the node after it. Row one keeps every node where it started and shows the <code>.next</code> links between neighbours as arrows. The box <b>D</b> is an extra "dummy" node the code adds in front on the next step. Row two is the list as the code reads it, following <code>.next</code> from the dummy. Pointers (names that refer to one node) appear under row one and again in the chips; the shaded band will mark the group being worked on.</p>`,
    });

    groupPrev = 0;
    r.step({
      lines: [2, 3], views: views([GP]),
      html: `<p>Create a <b>dummy</b> node in front of the head, ${values[0]}. It holds no real value. Thanks to it every group, even the first, has a node before it.</p><p><code>${GP}</code> always means "the node just before the group about to be reversed". It starts on the dummy.</p>`,
    });

    let g = 0, saves = 0, slides = 0, saidPrev = false, saidChain = false;
    for (;;) {
      g++;
      /* Count k nodes ahead of groupPrev. */
      const walk = [groupPrev];
      let x = groupPrev;
      for (let i = 0; i < k && x !== NIL; i++) { x = nxt[x]; walk.push(x); }
      if (x === NIL) {
        const have = walk.length - 2;
        kth = null;
        r.step({
          lines: [5, 6, 7], views: views(['kth']),
          html: `<p>Count ${k} node${k > 1 ? 's' : ''} ahead from <code>${GP}</code> (${name(groupPrev)}) to find the last node of the next group.</p><div class="calc">${walk.map(name).join(' → ')}</div>`
            + `<p><span class="no">The count ran into ${NULL}</span>: ${have ? `only ${have} node${have > 1 ? 's are' : ' is'} left, fewer than ${k}` : 'no nodes are left'}. <code>kth</code> is ${NULL}, so <code>break</code> leaves the loop${have ? ` and ${have > 1 ? 'these nodes keep their order' : 'this node stays where it is'}` : ''}.</p>`,
        });
        break;
      }
      kth = x;
      const start = groupPrev === 0 ? 1 : (g - 1) * k + 1;      /* the group's nodes sit at places start..start+k-1 in row one */
      win = [start, start + k - 1];
      r.step({
        lines: [4, 5, 6, 7], views: views(['kth'], { [kth]: 'read' }),
        html: `<p>Group ${g}. Count ${k} node${k > 1 ? 's' : ''} ahead from <code>${GP}</code> (${name(groupPrev)}) to find the group's last node, <code>kth</code>.</p><div class="calc">${walk.map(name).join(' → ')}, so kth = <b>${name(kth)}</b></div>`
          + `<p><code>kth</code> is not ${NULL}, so a full group of ${k} exists: ${walk.slice(1).map(name).join(', ')}.${g === 1 ? ' Counting first matters, because a group that is too short must not be touched at all.' : ''}</p>`,
      });

      groupNext = nxt[kth]; prev = groupNext; curr = nxt[groupPrev];
      const first = curr;
      let prevNote = '';
      if (!saidPrev) { saidPrev = true; prevNote = `<p><code>prev</code> means "the node the next flipped arrow should point at". Starting it on <code>${GN}</code> instead of ${NULL} is the trick: the first node flipped will point straight at the rest of the list, so that end of the group is joined without extra work.</p>`; }
      r.step({
        routine: g > 2, recap: `group ${g} set up: ${GN} = ${name(groupNext)}, prev = ${name(prev)}, curr = ${name(curr)}`,
        lines: [8, 9], views: views([GN, 'prev', 'curr']),
        html: `<p>Set up the reversal of group ${g}. <code>${GN}</code> is the node after the group, <b>${name(groupNext)}</b>. <code>curr</code> starts on the group's first node, <b>${name(curr)}</b>, and <code>prev</code> starts on <code>${GN}</code>.</p>${prevNote}`,
      });

      let i = 0;
      while (curr !== groupNext) {
        i++;
        next = nxt[curr];
        saves++;
        r.step({
          routine: saves > 2, recap: `${NX} saved ${name(next)}, the node after ${name(curr)}`, lines: [10, 11], views: views([NX]),
          html: `<p><code>curr</code> (${name(curr)}) is not <code>${GN}</code> (${name(groupNext)}), so it is still inside the group. Save the node after it, <b>${name(next)}</b>, in <code>${NX}</code>.</p>`
            + (saves === 1 ? `<p>The following line overwrites <code>curr.next</code>. Without this copy there would be no way to move on.</p>` : ''),
        });

        const was = nxt[curr];
        nxt[curr] = prev;
        flipped.add(curr);
        let note;
        if (was === prev) note = `<p>With k = 1 the node already pointed there, so nothing changes: a group of one node is its own reverse.</p>`;
        else if (i === 1) {
          note = `<p>Node ${name(curr)} will be the last node of this group once it is reversed, and it now points past the group at ${name(prev)}.</p>`;
          if (!saidChain) { saidChain = true; note += `<p>Row two shows what that did: read from the dummy, the list now jumps from ${name(curr)} straight to ${name(prev)}. The node${k > 2 ? 's' : ''} in between ${k > 2 ? 'are' : 'is'} not lost, because <code>${NX}</code> holds ${k > 2 ? 'the first of them' : 'it'}.</p>`; }
        } else note = `<p>Node ${name(curr)} now points back at ${name(prev)}, the node that used to be before it.</p>`;
        r.step({
          lines: [12], views: views([], { [curr]: 'cur' }),
          html: `<p>Group ${g}, flip ${i} of ${k}: <code>curr.next = prev</code>.</p><div class="calc">${name(curr)}.next = <b>${name(prev)}</b></div>${note}`,
        });

        prev = curr; curr = next; next = null;
        slides++;
        r.step({
          routine: slides > 2, recap: `prev moved onto ${name(prev)}, curr onto ${name(curr)}`, lines: [13, 14], views: views(['prev', 'curr']),
          html: `<p>Slide both pointers one node on: <code>prev</code> onto <b>${name(prev)}</b>, the node just flipped, and <code>curr</code> onto <b>${name(curr)}</b>.</p>`,
        });
      }

      nxt[groupPrev] = kth;
      const before = groupPrev;
      r.step({
        lines: [10, 16, 17], views: views([], { [kth]: 'cur' }),
        html: `<p><code>curr</code> has reached <code>${GN}</code> (${name(groupNext)}), so ${k > 1 ? `all ${k} arrows` : 'the one arrow'} of group ${g} ${k > 1 ? 'are' : 'is'} flipped. One link is still old: ${name(before)} points at ${name(first)}, the group's old first node. Remember that node in <code>first</code>, then point ${name(before)} at <code>kth</code>, the group's new first node.</p><div class="calc">first = <b>${name(first)}</b>, ${name(before)}.next = <b>${name(kth)}</b></div><p>Row two is whole again: ${listText()}.</p>`,
      });

      for (let y = win[0]; y <= win[1]; y++) { finished.add(y); flipped.delete(y); }
      groupPrev = first; kth = null; groupNext = null; prev = null; curr = null; win = null;
      r.step({
        routine: g > 2, recap: `${GP} moved onto ${name(groupPrev)}, the last node of group ${g}`, lines: [18], views: views([GP]),
        html: `<p>Group ${g} is finished. Move <code>${GP}</code> onto <b>${name(first)}</b>: it was the group's first node and is now its last, so it is the node just before whatever comes next.</p>`,
      });
    }

    finalTone = true; kth = null;
    const out = chain().slice(1).map(x => items[x]);
    const done = g - 1;
    r.step({
      lines: [20], views: views(), done: true, answer: { label: `Reversed in groups of ${k}`, slots: out },
      html: `<p><span class="eq">Return <code>dummy.next</code>, the node after the dummy: ${out[0]}.</span></p><div class="calc">${listText()}</div>`
        + `<p>This is correct because each of the ${done} full group${done === 1 ? '' : 's'} had every arrow inside it turned around once and was joined to its neighbours at both ends${rest ? `, and the ${rest} leftover node${rest > 1 ? 's were' : ' was'} never touched` : ''}.</p>`,
    });
    return r.finish();
  }

  const idea = nx => `Reverse every full group of k nodes in a linked list and leave a shorter last group alone. Copying values out and back needs extra memory. Instead handle one group at a time: count k nodes ahead to be sure the group is complete, flip its arrows with the usual prev / curr / ${nx} moves, and reconnect it. Starting prev on the node after the group joins the far end for free.`;
  const insight = (gp, nul, pad) => `<span class="k">invariant: ${gp} = node just before the next group</span>
kth = k nodes after ${gp}  <span class="k">→ ${nul}: fewer than k left, stop</span>
prev = kth.next      ${pad}<span class="k">→ first flipped node points past the group</span>
${gp}.next = kth ${pad}<span class="k">→ old last node is the group's new first</span>
${gp} = first    ${pad}<span class="k">→ old first node, now the group's last</span>`;

  AlgoLab.register({
    id: 'reverse-nodes-in-k-group',
    category: 'Linked List',
    title: 'Reverse Nodes In K Group',
    subtitle: 'Count k ahead, reverse that group, join it back, repeat',
    goal: 'Reverse the list k nodes at a time, leaving a short group at the end untouched.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('next'), idea('nxt')),
    insight: both(insight('groupPrev', 'null', ' '), insight('group_prev', 'None', '')),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode reverseKGroup(ListNode head, int k) {',
        '    ListNode dummy = new ListNode(0, head);',
        '    ListNode groupPrev = dummy;',
        '    while (true) {',
        '        ListNode kth = groupPrev;',
        '        for (int i = 0; i < k && kth != null; i++) kth = kth.next;',
        '        if (kth == null) break;',
        '        ListNode groupNext = kth.next;',
        '        ListNode prev = groupNext, curr = groupPrev.next;',
        '        while (curr != groupNext) {',
        '            ListNode next = curr.next;',
        '            curr.next = prev;',
        '            prev = curr;',
        '            curr = next;',
        '        }',
        '        ListNode first = groupPrev.next;',
        '        groupPrev.next = kth;',
        '        groupPrev = first;',
        '    }',
        '    return dummy.next;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 8)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
      { id: 'k', label: 'k (group size)', type: 'int', lo: 1, hi: 8, value: 2 },
    ],
    presets: [
      { label: 'k = 2, one left over', values: { values: [1, 2, 3, 4, 5], k: 2 } },
      { label: 'k = 3, two left over', values: { values: [1, 2, 3, 4, 5], k: 3 } },
      { label: 'k = 3 fits exactly', values: { values: [4, 8, 1, 9, 6, 2], k: 3 } },
      { label: 'k = 1, nothing moves', values: { values: [7, 3, 5], k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: curr, or the node whose link was just written' },
      { tone: 'read', label: 'looked at: kth, the node the count landed on' },
      { tone: 'match', label: 'accepted: the reversed groups in the returned list' },
      { tone: 'path', label: both('remembered: groupPrev, the node just before the group', 'remembered: group_prev, the node just before the group') },
      { tone: 'done', label: 'finished: arrow already flipped' },
      { label: 'shaded band = the group being reversed · → link to the right neighbour · ← flipped link · empty gap = link goes to a far node' },
    ],
    answerHint: 'The new order appears as each group is joined back',
    openAt: 6,
    build,
  });
})();
