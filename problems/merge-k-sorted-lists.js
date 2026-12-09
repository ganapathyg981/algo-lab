/* Merge K Sorted Lists with a min-heap that holds the front node of every list. Lists come from the preset. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ lists }, L) {
    const NUL = L('null', 'None');
    const k = lists.length, total = lists.reduce((s, l) => s + l.length, 0);
    const r = recorder(['Fill the heap', 'Merge']);
    const LN = i => String.fromCharCode(65 + i);              /* list names A, B, C, D */
    const state = lists.map(l => l.map(() => ''));           /* '' untouched | 'heap' | 'node' (just polled) | 'out' (merged) */
    let heap = [];                                           /* { i, j, v, seq }: kept sorted here; a real heap only promises the smallest is first */
    let seq = 0;
    const merged = [];                                       /* { i, j, v } in output order */
    let node = null, dummyMade = false, finalTone = false;
    const sortHeap = () => heap.sort((a, b) => a.v - b.v || a.seq - b.seq);
    const push = (i, j) => { heap.push({ i, j, v: lists[i][j], seq: seq++ }); sortHeap(); state[i][j] = 'heap'; };
    const hName = h => `${LN(h.i)}:${h.v}`;
    const hItem = h => L(hName(h), `(${h.v}, ${h.seq}, ${hName(h)})`);   /* Python keeps (val, order, node) tuples */
    const heapText = () => (heap.length ? heap.map(hName).join(', ') : 'nothing');
    const TONE = { heap: 'path', node: 'cur', out: 'done' };

    const views = (o = {}) => {
      const rows = lists.map((l, i) => {
        const marks = {};
        l.forEach((_, j) => { if (state[i][j]) marks[j] = finalTone ? 'match' : TONE[state[i][j]]; });
        return { type: 'array', kind: 'linked', label: `list ${LN(i)}`, items: l, marks, pointers: { node: node && node.i === i ? node.j : null } };
      });
      const mm = {};
      merged.forEach((m, x) => { mm[x + 1] = finalTone ? 'match' : state[m.i][m.j] === 'node' ? 'cur' : 'done'; });
      return [
        ...rows,
        { type: 'array', label: L('heap: the waiting front node of each list, as list:value (drawn smallest first)', 'heap: one (val, order, node) tuple per waiting front node, the node written as list:value (drawn smallest first)'), items: heap.map(hItem), marks: Object.fromEntries(heap.map((_, x) => [x, 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'array', kind: 'linked', label: 'merged list, starting at the dummy node', items: dummyMade ? ['dummy', ...merged.map(m => m.v)] : [], marks: mm,
          pointers: { tail: dummyMade ? merged.length : null } },
        { type: 'vars', items: { node: node ? `${node.v} (list ${LN(node.i)})` : '–', tail: !dummyMade ? '–' : merged.length ? merged[merged.length - 1].v : 'dummy', 'heap size': heap.length }, hot: o.hot || [] },
      ];
    };

    const sorted = lists.flat().sort((a, b) => a - b);
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> ${k} linked list${k > 1 ? 's are' : ' is'} given, each already sorted from small to large. ${total ? `Join all ${total} node${total === 1 ? '' : 's'} into one sorted list: ${sorted.join(' → ')}.` : 'Join their nodes into one sorted list. Here every list is empty, so the result must be the empty list too.'}</p>`
        + `<p><b>The plan:</b> the next node of the result is always the smallest front node among the lists. Comparing all ${k} fronts by hand for every node is slow when there are many lists. A min-heap keeps the fronts ready so the smallest one can be taken out quickly, and the list it came from then offers its next node.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> each row "list ${LN(0)}"${k > 1 ? `, "list ${LN(1)}"${k > 2 ? ' …' : ''}` : ''} is one input list: boxes are nodes, arrows are the <code>.next</code> links, and <b>${NUL}</b> marks the end${lists.some(l => !l.length) ? ` (a row that is only ${NUL} is an empty list)` : ''}. The <b>heap</b> row shows which nodes are waiting to be picked, written as list:value${L('', ' inside a tuple, explained next')}. The last row is the result being built, and <code>tail</code> will mark its last node. The chip <code>node</code> is the node just taken from the heap.</p>`,
    });

    r.step({
      lines: [2], views: views({ hot: ['heap size'] }),
      html: L(`<p>Create the heap. A <b>min-heap</b> (Java's <code>PriorityQueue</code>) is a store with one promise: <code>poll()</code> always removes and returns its smallest item. Adding or removing costs only a few steps, even when it holds many items.</p>`
        + `<p>The part <code>(a, b) -&gt; a.val - b.val</code> tells it how to compare two nodes: by their values, smaller first.</p>`,
      `<p>Create the heap. A <b>min-heap</b> is a store with one promise: taking an item out always gives its smallest one. In Python it is a plain list that the <code>heapq</code> module keeps in heap order: <code>heapq.heappop(heap)</code> removes and returns the smallest item. Adding or removing costs only a few steps, even when it holds many items.</p>`
        + `<p>Each item will be a tuple <code>(val, order, node)</code>. Tuples compare by their first part, so the smallest value comes out first. <code>order</code> is a counter that is different for every item. It settles ties, so two nodes themselves are never compared.</p>`),
    });

    let emptySeen = 0;
    lists.forEach((l, i) => {
      if (!l.length) {
        emptySeen++;
        r.step({
          routine: emptySeen > 1, recap: `list ${LN(i)} is empty: nothing added`, lines: [3, 4], views: views(),
          html: `<p>List ${LN(i)} is empty: its head is <b>${NUL}</b>, "no node". The check <code>${L('head != null', 'head is not None')}</code> fails, so nothing goes into the heap for it.</p>`,
        });
        return;
      }
      push(i, 0);
      r.step({
        routine: i - emptySeen >= 2, recap: `head of list ${LN(i)}, ${l[0]}, added to the heap`, lines: [3, 4], views: views({ hot: ['heap size'] }),
        html: `<p>Add the head (first node) of list ${LN(i)}, <b>${l[0]}</b>, to the heap. ${L('', `It goes in as the tuple <code>(${l[0]}, ${seq - 1}, head)</code>. `)}Only the first node goes in: the rest of the list hangs behind it and waits.</p><p>The heap now holds ${heapText()}.</p>`,
      });
    });

    dummyMade = true;
    r.step({
      phase: 1, lines: [5], views: views({ hot: ['tail'] }),
      html: `<p>Start the result with a <b>dummy</b> node. It holds no real value. It is there so the result always has a last node to attach to, even before the first real node arrives. <code>tail</code> points at the last node of the result, which is the dummy for now.</p>`
        + (heap.length ? '' : `<p>The heap is empty, because every list was empty.</p>`),
    });

    let polls = 0, attaches = 0, pushes = 0, ends = 0, saidWhy = false, saidTie = false;
    while (heap.length) {
      const before = heapText(), tie = heap.length > 1 && heap[0].v === heap[1].v;
      const top = heap.shift();
      node = top; state[top.i][top.j] = 'node';
      polls++;
      let why = '';
      if (!saidWhy) { saidWhy = true; why = `<p>This is safe because every list is sorted: the smallest node not yet in the result has to be at the front of some list, and the heap holds exactly those fronts.</p>`; }
      let tieNote = '';
      if (tie && !saidTie) { saidTie = true; tieNote = L(` Two waiting nodes are both ${top.v}. Either may come out first and the result is sorted either way.`, ` Two waiting nodes are both ${top.v}. The one with the smaller <code>order</code> comes out first, and the result is sorted either way.`); }
      r.step({
        lines: [6, 7], views: views({ hot: ['node', 'heap size'] }),
        html: `<p>The heap is not empty: it holds ${before}. ${L('<code>poll()</code> removes and returns the smallest,', '<code>heapq.heappop(heap)</code> removes and returns the smallest tuple, and <code>[2]</code> takes the node out of it:')} <b>${top.v}</b> from list ${LN(top.i)}.${tieNote}</p>${why}`,
      });

      const prevTail = merged.length ? merged[merged.length - 1].v : 'dummy';
      merged.push(top);
      attaches++;
      r.step({
        routine: attaches > 2, recap: `${top.v} linked after ${prevTail}, tail moved onto ${top.v}`, lines: [8, 9], views: views({ hot: ['tail'] }),
        html: `<p>Attach it to the end of the result and move <code>tail</code> onto it.</p><div class="calc">${prevTail}.next = <b>${top.v}</b>, tail = <b>${top.v}</b></div><p>The result so far: ${merged.map(m => m.v).join(' → ')}.</p>`,
      });

      const l = lists[top.i], nj = top.j + 1;
      if (nj < l.length) {
        push(top.i, nj);
        pushes++;
        r.step({
          routine: pushes > 2, recap: `${l[nj]}, the next node of list ${LN(top.i)}, added to the heap`, lines: [10], views: views({ hot: ['heap size'] }),
          html: `<p>Node ${top.v} came from list ${LN(top.i)}, and the node after it there is <b>${l[nj]}</b>. That is list ${LN(top.i)}'s new front, so add it to the heap${L('', `, as the tuple <code>(${l[nj]}, ${seq - 1}, node.next)</code>`)}.</p><p>The heap now holds ${heapText()}: again one front node per list that still has nodes.</p>`,
        });
      } else {
        ends++;
        r.step({
          routine: ends > 1, recap: `${top.v} was the last node of list ${LN(top.i)}: nothing added`, lines: [10], views: views({ hot: ['heap size'] }),
          html: `<p>Node ${top.v} was the last node of list ${LN(top.i)}: its <code>.next</code> is ${NUL}. That list is used up, so nothing is added and the heap shrinks to ${heap.length} item${heap.length === 1 ? '' : 's'}${heap.length ? ` (${heapText()})` : ''}.</p>`,
        });
      }
      state[top.i][top.j] = 'out';
      node = null;
    }

    finalTone = true;
    const out = merged.map(m => m.v);
    r.step({
      lines: [6, 12], views: views(), done: true,
      answer: out.length ? { label: 'Merged list', slots: out } : { label: 'Merged list', text: `empty (${NUL})` },
      html: out.length
        ? `<p><span class="eq">The heap is empty, so every node has been attached.</span> Return <code>dummy.next</code>, the node after the dummy: ${out[0]}.</p><div class="calc">${out.join(' → ')} → ${NUL}</div><p>The result is sorted because each step attached the smallest node that was still unused, so no later node can be smaller than an earlier one.</p>`
        : `<p><span class="eq">The heap is empty from the start, so the loop never runs.</span> Return <code>dummy.next</code>, which is <b>${NUL}</b>: the empty list. That is correct, because there were no nodes to merge.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'merge-k-sorted-lists',
    category: 'Linked List',
    title: 'Merge K Sorted Lists',
    subtitle: 'A min-heap always knows the smallest front node',
    goal: 'Join several sorted lists into one sorted list.',
    complexity: 'O(N log k) time · O(k) space, for N nodes in k lists',
    idea: 'Merge k sorted linked lists into one. The next node of the answer is always the smallest of the k front nodes. Scanning all k fronts for every node costs N × k comparisons. A min-heap of the k fronts hands over the smallest in about log k steps. Whenever a node leaves the heap, the node behind it in its own list takes its place.',
    insight: both(`<span class="k">invariant: heap = the front node of every unfinished list</span>
node = heap.poll()        <span class="k">→ smallest unused node overall</span>
tail.next = node; tail = node   <span class="k">→ attach it to the result</span>
heap.add(node.next)       <span class="k">→ its list offers the next node (if any)</span>`, `<span class="k">invariant: heap = one (val, order, node) tuple for the front node of every unfinished list</span>
node = heapq.heappop(heap)[2]   <span class="k">→ smallest unused node overall</span>
tail.next = node, then tail = node   <span class="k">→ attach it to the result</span>
heapq.heappush(heap, (node.next.val, order, node.next))   <span class="k">→ its list offers the next node (if any)</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode mergeKLists(ListNode[] lists) {',
        '    PriorityQueue<ListNode> heap = new PriorityQueue<>((a, b) -> a.val - b.val);',
        '    for (ListNode head : lists)',
        '        if (head != null) heap.add(head);',
        '    ListNode dummy = new ListNode(0), tail = dummy;',
        '    while (!heap.isEmpty()) {',
        '        ListNode node = heap.poll();',
        '        tail.next = node;',
        '        tail = node;',
        '        if (node.next != null) heap.add(node.next);',
        '    }',
        '    return dummy.next;',
        '}',
      ],
    },
    presets: [
      { label: 'three lists', values: { lists: [[1, 4, 5], [1, 3, 4], [2, 6]] } },
      { label: 'one list is empty', values: { lists: [[2, 7], [], [1, 3, 9]] } },
      { label: 'four lists', values: { lists: [[3, 8], [1, 6], [5], [0, 9, 9]] } },
      { label: 'all empty', values: { lists: [[], []] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: node, just taken from the heap' },
      { tone: 'match', label: 'accepted: the finished merged list' },
      { tone: 'path', label: 'kept aside: front nodes waiting in the heap' },
      { tone: 'done', label: 'finished: already attached to the result' },
    ],
    answerHint: 'The merged list grows one node at a time',
    openAt: 7,
    build,
  });
})();
