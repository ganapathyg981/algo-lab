/* Reorder List: find the middle, reverse the second half, weave the two halves together. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values }, L) {
    const NUL = L('null', 'None'), NX = L('next', 'nxt');
    const a = values.slice(), n = a.length;
    const r = recorder(['Find the middle', 'Reverse the second half', 'Weave the halves']);
    let stage = 0, slow = 0, fast = n > 1 ? 1 : n;       /* indexes into a; n stands for null */
    let A = a, S = [], B = [];                           /* first half, second half, second half reversed */
    let prev = -1, sec = 0, nxt = null, lead = 'none';   /* reversal state, indexes into S */
    let sArrows = [], aArrows = [], bArrows = [];
    let fi = 0, si = 0, n1 = null, n2 = null;            /* weave state: indexes into A and B */
    let res = [], complete = false, final = false;       /* res: [{ v, half: 'a' | 'b', k }] */
    const nm = (arr, i) => (i == null ? '–' : i < 0 || i >= arr.length ? NUL : String(arr[i]));
    const wTone = (k, at) => (final ? 'match' : k < at ? 'done' : k === at ? 'cur' : undefined);
    const clean = m => { Object.keys(m).forEach(k => { if (!m[k]) delete m[k]; }); return m; };

    const views = (o = {}) => {
      let row1, row2, row3, chips;
      if (stage === 0) {
        row1 = { type: 'array', kind: 'linked', label: 'list from head', items: a, marks: o.m1 || {}, pointers: { slow, fast, ...(o.p1 || {}) } };
        row2 = { type: 'array', label: 'second half', items: [], emptyText: '(nothing yet: the list is still in one piece)' };
        chips = { slow: nm(a, slow), fast: nm(a, fast), second: o.second || '–', prev: '–', first: '–' };
      } else if (stage === 1) {
        const m = {};
        for (let k = 0; k <= prev; k++) m[k] = 'done';
        if (sec < S.length) m[sec] = 'cur';
        row1 = { type: 'array', kind: 'linked', label: 'first half (cut off from the rest)', items: A, marks: {}, pointers: { slow: A.length - 1 } };
        row2 = S.length
          ? { type: 'array', kind: 'linked', label: 'second half, being reversed (← = link already turned around)', items: S, arrows: sArrows, leadNull: true, leadArrow: lead, marks: m, pointers: { prev, second: sec, [NX]: nxt } }
          : { type: 'array', label: 'second half', items: [], emptyText: '(empty: there is no second half)' };
        chips = { slow: nm(A, A.length - 1), fast: nm(a, fast), second: nm(S, sec), prev: nm(S, prev), first: '–' };
      } else {
        const m1 = {}, m2 = {};
        A.forEach((_, k) => { m1[k] = wTone(k, fi); });
        B.forEach((_, k) => { m2[k] = wTone(k, si); });
        row1 = { type: 'array', kind: 'linked', label: 'first half (empty gap = that link now leads into the other row)', items: A, arrows: aArrows, marks: clean(m1), pointers: final ? {} : { first: fi, next1: n1 } };
        row2 = B.length
          ? { type: 'array', kind: 'linked', label: 'second half, reversed and redrawn left to right', items: B, arrows: bArrows, marks: clean(m2), pointers: final ? {} : { second: si, next2: n2 } }
          : { type: 'array', label: 'second half', items: [], emptyText: '(empty: there is no second half)' };
        chips = { slow: nm(A, A.length - 1), fast: nm(a, fast), second: nm(B, si), prev: nm(B, 0), first: nm(A, fi) };
      }
      if (stage < 2) row3 = { type: 'array', label: 'reordered list, following .next from head', items: [], emptyText: '(filled in during the weave)' };
      else {
        const m3 = {};
        res.forEach((x, k) => { m3[k] = final ? 'match' : wTone(x.k, x.half === 'a' ? fi : si); });
        row3 = { type: 'array', kind: 'linked', label: 'reordered list, following .next from head', items: res.map(x => x.v), noTailNull: !complete, marks: clean(m3) };
      }
      return [row1, row2, row3, { type: 'vars', items: chips, hot: o.hot || [] }];
    };

    /* the expected order, for the opening sentence */
    const want = []; for (let l = 0, h = n - 1; l <= h; l++, h--) { want.push(a[l]); if (l < h) want.push(a[h]); }

    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p><b>Goal:</b> rearrange the list ${a.join(' → ')} into first, last, second, second-last, and so on: ${want.join(' → ')}. No new nodes may be made, only the <code>.next</code> links may change. A linked list is a chain of nodes, each with a value and a link <code>.next</code> to the node after it.</p>`
        + `<p><b>The plan:</b> a list can only be walked forward, so reaching "the last node" again and again would cost a full walk each time. Instead do three passes: find the middle, reverse the second half so the last node comes first there, then take nodes from the two halves in turn.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> each box is a node, each arrow its <code>.next</code>, and <b>${NUL}</b> means "no node". The top row is the list. The second row will hold the second half once it is cut off, and the third row will show the finished order as it forms.</p>`
        + `<p>Pointers are names that refer to one node. <code>slow</code> starts on the first node, <b>${a[0]}</b> (the <code>head</code>), and <code>fast</code> starts one node ahead, on <b>${nm(a, fast)}</b>. The chips repeat every pointer; "–" means not used yet.</p>`,
    });

    let moves = 0;
    while (fast < n && fast + 1 < n) {
      const s0 = slow, f0 = fast;
      slow++; fast += 2; moves++;
      r.step({
        routine: moves > 2, recap: `slow moved onto ${a[slow]}, fast onto ${nm(a, fast)}`,
        lines: [3, 4, 5], views: views({ m1: { [slow]: 'cur', [fast]: 'cur' }, hot: ['slow', 'fast'] }),
        html: `<p><code>fast</code> (${a[f0]}) and the node after it (${a[f0 + 1]}) both exist, so move: <code>slow</code> 1 node, <code>fast</code> 2 nodes.</p>`
          + `<div class="calc">slow: ${a[s0]} → <b>${a[slow]}</b> &nbsp; fast: ${a[f0]} → ${a[f0 + 1]} → <b>${nm(a, fast)}</b></div>`
          + (moves === 1 ? `<p><code>fast</code> covers twice the distance of <code>slow</code>. When <code>fast</code> reaches the end, <code>slow</code> has covered half of the list.</p>` : ''),
      });
    }
    const m = slow, p = m + 1, q = n - p;
    const half = {}; for (let k = p; k < n; k++) half[k] = 'path';
    r.step({
      lines: [3, 7], views: views({ m1: { [m]: 'cur', ...half }, p1: { second: p }, second: nm(a, p), hot: ['second'] }),
      html: `<p>${fast >= n ? `<code>fast</code> is <b>${NUL}</b>` : `<code>fast</code> is on the last node, ${a[fast]}, so <code>fast.next</code> is <b>${NUL}</b>`}: the walk stops. <code>slow</code> is on <b>${a[m]}</b>, the last node of the first half.</p>`
        + `<div class="calc">second = slow.next = <b>${nm(a, p)}</b></div>`
        + (q ? `<p>The second half is ${a.slice(p).join(' → ')}, shown in purple.</p>` : `<p>There is no node after ${a[m]}, so the second half is empty.</p>`),
    });

    stage = 1; A = a.slice(0, p); S = a.slice(p); sArrows = S.map(() => 'right');
    r.step({
      phase: 1, lines: [8, 9], views: views({ hot: ['prev'] }),
      html: q
        ? `<p><code>slow.next = ${NUL}</code> cuts the list after ${a[m]}. There are now two separate lists: ${A.join(' → ')} → ${NUL}, and ${S.join(' → ')} → ${NUL} in the second row.</p><p><code>prev = ${NUL}</code> prepares the reversal: <code>prev</code> will always be the node the next flipped link should point back to. It sits on the ${NUL} drawn left of the second half.</p>`
        : `<p><code>slow.next = ${NUL}</code> changes nothing here, ${a[m]} already pointed at ${NUL}. With an empty second half there is nothing to reverse.</p>`,
    });

    while (sec < q) {
      const first = sec === 0;
      nxt = sec + 1;
      sArrows[sec] = 'none';
      if (sec === 0) lead = 'left'; else sArrows[sec - 1] = 'left';
      r.step({
        lines: [10, 11, 12], views: views({ hot: [] }),
        html: `<p><code>second</code> is on <b>${S[sec]}</b>. Save the node after it in <code>${NX}</code>, then turn its link around to point at <code>prev</code>.</p>`
          + `<div class="calc">${NX} = <b>${nm(S, nxt)}</b> &nbsp; ${S[sec]}.next = <b>${nm(S, prev)}</b></div>`
          + (first ? `<p>The save comes first because the flip overwrites <code>${S[sec]}.next</code>. Without the copy in <code>${NX}</code> the rest of this half could not be reached any more. The empty gap to the right of ${S[sec]} is the link that was just removed.</p>` : ''),
      });
      prev = sec; sec = nxt; nxt = null;
      r.step({
        routine: prev >= 2, recap: `prev moved onto ${S[prev]}, second onto ${nm(S, sec)}`,
        lines: [13, 14], views: views({ hot: ['prev', 'second'] }),
        html: `<p>Slide both pointers one node to the right: <code>prev</code> onto <b>${S[prev]}</b>, <code>second</code> onto <b>${nm(S, sec)}</b>.</p>`
          + `<p>Everything left of <code>second</code> is reversed: ${S.slice(0, prev + 1).reverse().join(' → ')} → ${NUL}.</p>`,
      });
    }

    stage = 2; B = S.slice().reverse(); aArrows = A.map(() => 'right'); bArrows = B.map(() => 'right');
    fi = 0; si = 0; res = [{ v: A[0], half: 'a', k: 0 }]; complete = q === 0;
    r.step({
      phase: 2, lines: [10, 16, 17], views: views({ hot: ['first', 'second'] }),
      html: q
        ? `<p><code>second</code> reached ${NUL}, so the reversal is finished and <code>prev</code> is on <b>${B[0]}</b>, the old last node. The second row is redrawn left to right following its arrows: the same nodes and links, ${B.join(' → ')} → ${NUL}.</p>`
          + `<p>Now weave. <code>first</code> starts on the head, <b>${A[0]}</b>, and <code>second</code> on <b>${B[0]}</b>. The third row shows the finished chain from the head, which so far is only ${A[0]}.</p>`
        : `<p><code>second</code> is ${NUL} straight away, so the reversal loop does nothing. ${L('<code>first = head</code> and <code>second = prev = null</code>', '<code>first = head</code>, and <code>second = prev</code>, which is None')}: there is nothing to weave in.</p>`,
    });

    for (let k = 0; k < q; k++) {
      n1 = fi + 1; n2 = si + 1;
      r.step({
        routine: k >= 2, recap: `saved next1 = ${nm(A, n1)} and next2 = ${nm(B, n2)}`,
        lines: [18, 19], views: views({}),
        html: `<p><code>second</code> is on ${B[si]}, not ${NUL}, so there is a node to weave in. First remember where each half continues, because the next two lines overwrite both links.</p>`
          + `<div class="calc">next1 = ${A[fi]}.next = <b>${nm(A, n1)}</b> &nbsp; next2 = ${B[si]}.next = <b>${nm(B, n2)}</b></div>`,
      });
      aArrows[fi] = 'none';
      if (n1 < p) bArrows[si] = 'none';
      res.push({ v: B[si], half: 'b', k: si });
      if (n1 < p) res.push({ v: A[n1], half: 'a', k: n1 });
      complete = k === q - 1;
      r.step({
        lines: [20, 21], views: views({}),
        html: `<p>Put ${B[si]} between ${A[fi]} and the node that used to follow ${A[fi]}.</p>`
          + `<div class="calc">${A[fi]}.next = <b>${B[si]}</b> &nbsp; ${B[si]}.next = next1 = <b>${nm(A, n1)}</b></div>`
          + `<p>The third row now reads ${res.map(x => x.v).join(' → ')}${complete ? ` → ${NUL}` : ''}.`
          + (k === 0 ? ` In the two rows above, the gap after a node is empty when its link no longer leads to its old neighbour.` : '') + `</p>`,
      });
      fi = n1; si = n2; n1 = n2 = null;
      r.step({
        routine: k >= 2, recap: `first moved onto ${nm(A, fi)}, second onto ${nm(B, si)}`,
        lines: [22, 23], views: views({ hot: ['first', 'second'] }),
        html: `<p>Move on using the saved nodes: <code>first = next1 = </code><b>${nm(A, fi)}</b> and <code>second = next2 = </code><b>${nm(B, si)}</b>.</p>`,
      });
    }

    final = true; complete = true;
    const out = res.map(x => x.v);
    r.step({
      lines: [18], views: views({}), done: true, answer: { label: 'Reordered list', text: out.join(' → ') },
      html: (q ? `<p><span class="eq"><code>second</code> is ${NUL}, so every node of the second half has been woven in. The list now reads ${out.join(' → ')} → ${NUL}.</span></p>`
        : `<p><span class="eq"><code>second</code> is ${NUL}, so the weave loop does nothing. A list of one node is already in the right order: ${out.join(' → ')} → ${NUL}.</span></p>`)
        + `<p>It is correct because the first half supplies first, second, third… in order, and the reversed second half supplies last, second-last… in order, and the weave alternates between them. The ${L('method', 'function')} returns nothing: the caller's <code>head</code> still points at ${a[0]}, and the links behind it were changed in place.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'reorder-list',
    category: 'Linked List',
    title: 'Reorder List',
    subtitle: 'Find the middle, reverse the second half, weave',
    goal: 'Rearrange a linked list to first, last, second, second-last, and so on, by changing links only.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Reorder L0 → L1 → … → Ln into L0 → Ln → L1 → Ln-1 → … without creating nodes. A singly linked list cannot be walked backward, so fetching the last node over and over costs a full walk each time. Three simple passes avoid that: a slow and a fast pointer find the middle, the second half is reversed so its nodes come out last-first, and the two halves are then joined one node from each in turn.',
    insight: both(`<span class="k">1. middle: </span> slow moves 1, fast moves 2
<span class="k">2. reverse:</span> next = second.next; second.next = prev
<span class="k">3. weave:  </span> first.next = second; second.next = next1
<span class="k">reversing puts the last node at the front of its half</span>`, `<span class="k">1. middle: </span> slow moves 1, fast moves 2
<span class="k">2. reverse:</span> nxt = second.next, then second.next = prev
<span class="k">3. weave:  </span> first.next = second, then second.next = next1
<span class="k">reversing puts the last node at the front of its half</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static void reorderList(ListNode head) {',
        '    ListNode slow = head, fast = head.next;',
        '    while (fast != null && fast.next != null) {',
        '        slow = slow.next;',
        '        fast = fast.next.next;',
        '    }',
        '    ListNode second = slow.next;',
        '    slow.next = null;',
        '    ListNode prev = null;',
        '    while (second != null) {',
        '        ListNode next = second.next;',
        '        second.next = prev;',
        '        prev = second;',
        '        second = next;',
        '    }',
        '    ListNode first = head;',
        '    second = prev;',
        '    while (second != null) {',
        '        ListNode next1 = first.next, next2 = second.next;',
        '        first.next = second;',
        '        second.next = next1;',
        '        first = next1;',
        '        second = next2;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 8)', type: 'ints', max: 8, min: 1, lo: -99, hi: 99, value: [1, 2, 3, 4, 5] },
    ],
    presets: [
      { label: '5 nodes (odd)', values: { values: [1, 2, 3, 4, 5] } },
      { label: '4 nodes (even)', values: { values: [1, 2, 3, 4] } },
      { label: '8 nodes', values: { values: [10, 20, 30, 40, 50, 60, 70, 80] } },
      { label: '1 node', values: { values: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the nodes under the moving pointers' },
      { tone: 'match', label: 'accepted: every node, once the order is finished' },
      { tone: 'path', label: 'kept aside: the second half, about to be cut off' },
      { tone: 'done', label: 'finished: already reversed, or already woven in' },
      { label: '→ link · ← link turned around · empty gap = link removed or leading into another row' },
    ],
    openAt: 12,
    build,
  });
})();
