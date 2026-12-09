/* Copy List With Random Pointer: two passes with a hash map from each original node to its copy. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values, random }, L) {
    const NULL = L('null', 'None'), mp = L('oldToNew', 'old_to_new'), MAP = L('map', 'dictionary');
    const a = values.slice(), n = a.length, rnd = random.slice();
    if (new Set(a).size !== n) throw new Error('Use a different value for every node, so each node can be told apart in the picture.');
    if (rnd.length !== n) throw new Error(`random needs one entry per node: ${n} entr${n > 1 ? 'ies' : 'y'}, each -1 (${NULL}) or a position from 0 to ${n - 1}.`);
    if (rnd.some(x => x >= n)) throw new Error(`random entries must be -1 (${NULL}) or a position from 0 to ${n - 1}.`);
    const r = recorder(['Pass 1: make the copies', 'Pass 2: wire the copies']);
    const c = i => `${a[i]}′`;                                   /* the copy of node i */
    const nm = i => (i < 0 || i >= n ? NULL : String(a[i]));
    const cn = i => (i < 0 || i >= n ? NULL : c(i));
    let cur = 0, made = 0, copyOf = null, wired = 0, final = false;
    const nextSet = a.map(() => false), randSet = a.map(() => false);

    const views = (o = {}) => {
      const m1 = {}, m3 = {};
      for (let k = 0; k < wired; k++) { m1[k] = 'done'; m3[k] = final ? 'match' : 'done'; }
      const copies = a.slice(0, made).map((_, k) => c(k));
      const mapItems = a.slice(0, made).map((x, k) => [String(x), c(k)]);
      return [
        { type: 'array', kind: 'linked', label: 'original list (arrows are .next)', items: a, marks: { ...m1, ...(o.m1 || {}) }, pointers: { cur } },
        { type: 'array', label: 'original .random links, one per node (node ⇢ where its random points)', showIndex: false,
          items: a.map((x, k) => `${x} ⇢ ${nm(rnd[k])}`), marks: o.m2 || {} },
        made
          ? { type: 'array', kind: 'linked', label: 'the copy: brand-new nodes, written with ′ (no arrow yet = .next not set yet)', items: copies,
            arrows: copies.map((_, k) => (nextSet[k] ? 'right' : 'none')), noTailNull: !nextSet[n - 1], marks: { ...m3, ...(o.m3 || {}) }, pointers: { copy: copyOf } }
          : { type: 'array', label: 'the copy: brand-new nodes, written with ′', items: [], emptyText: '(no copies yet)' },
        { type: 'array', label: 'copy .random links (? = not set yet)', showIndex: false, emptyText: '(no copies yet)',
          items: copies.map((x, k) => `${x} ⇢ ${randSet[k] ? cn(rnd[k]) : '?'}`), marks: { ...(final ? Object.fromEntries(copies.map((_, k) => [k, 'match'])) : {}), ...(o.m4 || {}) } },
        { type: 'vars', items: { cur: nm(cur), copy: copyOf == null ? '–' : c(copyOf) }, hot: o.hot || [] },
        { type: 'vars', label: L('oldToNew, the hash map (each chip: original node = its copy)', 'old_to_new, the dictionary (each chip: original node = its copy)'), items: mapItems.length ? mapItems : [['(empty)', '–']], hot: o.hotMap || [] },
      ];
    };
    const ans = () => ({ label: 'Copies made', text: `${made} of ${n}` });

    r.step({
      phase: 0, lines: [2, 3], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> make a deep copy of this list: ${n} brand-new node${n > 1 ? 's' : ''} with the same values, whose links lead only to other new nodes. Each node has two links: <code>.next</code> to the node after it, and <code>.random</code>, which may point at any node in the list or at ${NULL} ("no node").</p>`
        + `<p><b>The plan:</b> a <code>.random</code> link can point anywhere, even forward to a node whose copy does not exist yet, and finding "the copy of that node" by counting positions would cost a walk through the list every time. So first make every copy and note down which copy belongs to which original. Then set all the links by looking that note up.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> row 1 is the original list and row 2 lists each original node's <code>.random</code>, read as "node ⇢ target". Rows 3 and 4 will show the same two things for the copy. <code>cur</code> is a pointer, a name that refers to one node, and starts on the first node, <b>${a[0]}</b> (the <code>head</code>).</p>`
        + L(`<p><code>oldToNew</code> is a <b>hash map</b>: a lookup table that stores pairs of key and value, and when given a key hands back its value in about one step however many pairs it holds. Here the key is an original node and the value is its copy. <code>Map&lt;Node, Node&gt;</code> in the code says exactly that, from a node to a node, and <code>new HashMap&lt;&gt;()</code> creates it empty.</p>`,
          `<p><code>old_to_new</code> is a <b>dictionary</b> (a <code>dict</code>, Python's hash map): a lookup table that stores pairs of key and value, and when given a key hands back its value in about one step however many pairs it holds. Here the key is an original node and the value is its copy. <code>{}</code> in the code creates it empty.</p>`),
    });

    /* pass 1 */
    for (let i = 0; i < n; i++) {
      made = i + 1;
      r.step({
        lines: [4, 5], views: views({ m1: { [i]: 'cur' }, m3: { [i]: 'cur' }, hotMap: [String(a[i])] }), answer: ans(),
        html: `<p><code>cur</code> is on <b>${a[i]}</b>, not ${NULL}. Make a new node with the same value and store the pair in the ${MAP}.</p>`
          + `<div class="calc">${L(`oldToNew.put(${a[i]}, new Node(${a[i]}))`, `old_to_new[${a[i]}] = Node(${a[i]})`)} → ${a[i]} = <b>${c(i)}</b></div>`
          + (i === 0 ? `<p><code>${L('new Node(…)', 'Node(…)')}</code> creates a fresh node, written ${c(i)} here to tell it from the original. ${L('<code>put(key, value)</code> stores the pair.', 'Assigning to <code>old_to_new[key]</code> stores the pair.')} The copy has no links yet: this pass only creates nodes.</p>` : ''),
      });
      cur = i + 1;
      r.step({
        routine: i >= 2, recap: `cur moved onto ${nm(cur)}`,
        lines: [6], views: views({ hot: ['cur'] }), answer: ans(),
        html: `<p>Move on along the original list: <code>cur = cur.next</code>, which is <b>${nm(cur)}</b>.</p>`,
      });
    }

    cur = 0;
    r.step({
      phase: 1, lines: [4, 8], views: views({ hot: ['cur'] }), answer: ans(),
      html: `<p><code>cur</code> reached ${NULL}, so pass 1 is over: every original node has a copy, and the ${MAP} knows all ${n} pair${n > 1 ? 's' : ''}.</p>`
        + `<p>Pass 2 walks the original again from the head, <b>${a[0]}</b>, and this time sets the two links of each copy.</p>`,
    });

    let saidNullNext = false, saidNullRand = false, saidForward = false;
    for (let i = 0; i < n; i++) {
      copyOf = i;
      r.step({
        routine: i >= 2, recap: `looked up the copy of ${a[i]}: ${c(i)}`,
        lines: [9, 10], views: views({ m1: { [i]: 'cur' }, m3: { [i]: 'cur' }, hot: ['copy'], hotMap: [String(a[i])] }), answer: ans(),
        html: `<p><code>cur</code> is on <b>${a[i]}</b>. Ask the ${MAP} for its copy.</p><div class="calc">copy = ${L(`oldToNew.get(${a[i]})`, `old_to_new[${a[i]}]`)} = <b>${c(i)}</b></div>`
          + (i === 0 ? `<p><code>${L('get(key)', 'old_to_new[key]')}</code> hands back the value stored for that key.</p>` : ''),
      });

      const nx = i + 1 < n ? i + 1 : -1, firstNullNext = nx < 0 && !saidNullNext;
      if (firstNullNext) saidNullNext = true;
      nextSet[i] = true;
      r.step({
        routine: i >= 2 && !firstNullNext, recap: `set ${c(i)}.next = ${cn(nx)}`,
        lines: [11], answer: ans(),
        views: views({ m1: { ...(nx >= 0 ? { [nx]: 'read' } : {}), [i]: 'cur' }, m3: { ...(nx >= 0 ? { [nx]: 'read' } : {}), [i]: 'cur' }, hotMap: nx >= 0 ? [String(a[nx])] : [] }),
        html: `<p>Set the copy's <code>.next</code>. The original's next is <b>${nm(nx)}</b>, and the copy must point at the copy of that.</p>`
          + `<div class="calc">${c(i)}.next = ${mp}.get(${nm(nx)}) = <b>${cn(nx)}</b></div>`
          + (firstNullNext ? L(`<p>${a[i]} is the last node, so its next is null. null was never stored in the map, and <code>get</code> hands back null for a key it does not hold, which is exactly the link the last copy needs.</p>`, `<p>${a[i]} is the last node, so its next is None. None was never stored in the dictionary, and <code>.get</code> hands back None for a key it does not hold, which is exactly the link the last copy needs. (Square brackets, <code>old_to_new[None]</code>, would stop with an error instead. That is why this line uses <code>.get</code>.)</p>`) : ''),
      });

      const t = rnd[i], isNull = t < 0, firstNull = isNull && !saidNullRand, firstFwd = !isNull && t > i && !saidForward;
      if (firstNull) saidNullRand = true;
      if (firstFwd) saidForward = true;
      randSet[i] = true;
      r.step({
        lines: [12], answer: ans(),
        views: views({ m1: { ...(isNull ? {} : { [t]: 'read' }), [i]: 'cur' }, m2: { [i]: 'read' }, m3: { ...(isNull ? {} : { [t]: 'read' }), [i]: 'cur' }, m4: { [i]: 'cur' }, hotMap: isNull ? [] : [String(a[t])] }),
        html: `<p>Set the copy's <code>.random</code> the same way. Row 2 says ${a[i]} ⇢ <b>${nm(t)}</b>${t === i ? ' (itself)' : ''}.</p>`
          + `<div class="calc">${c(i)}.random = ${mp}.get(${nm(t)}) = <b>${cn(t)}</b></div>`
          + (firstNull ? `<p>The original's random is ${NULL}, so the lookup gives ${NULL} and the copy's random is ${NULL} too.</p>` : '')
          + (firstFwd ? `<p>${a[t]} comes later in the list than ${a[i]}. Its copy can still be found, because pass 1 made every copy before any link was set. That is why two passes are used.</p>` : ''),
      });

      wired = i + 1; cur = i + 1; copyOf = null;
      r.step({
        routine: i >= 2, recap: `cur moved onto ${nm(cur)}`,
        lines: [13], views: views({ hot: ['cur'] }), answer: ans(),
        html: `<p>${c(i)} has both links now, so it is finished and turns grey along with its original. <code>cur = cur.next</code> moves on to <b>${nm(cur)}</b>.</p>`,
      });
    }

    final = true;
    r.step({
      lines: [9, 15], views: views({}), done: true, answer: { label: 'Deep copy', text: a.map((_, k) => c(k)).join(' → ') },
      html: `<p><span class="eq"><code>cur</code> is ${NULL}, so every copy is wired. Return <code>${mp}.get(head)</code>, the copy of ${a[0]}: <b>${c(0)}</b>.</span></p>`
        + `<p>It is a correct deep copy because every link of every copy came out of the ${MAP}, and the ${MAP} only ever hands back copies (or ${NULL}). So no copy points into the original list, and each copy's links mirror its original's links exactly.</p>`,
    });
    return r.finish();
  }

  const idea = nul => `Each node has a next link and a random link that may point at any node or at ${nul}. Make a deep copy: new nodes only, with the same shape. The trouble is that a random link can point at a node whose copy has not been made yet, and finding the matching copy by counting positions costs a walk per node. Two passes and a hash map solve it: pass 1 creates every copy and records original → copy, pass 2 sets each copy's links by looking up the copies of the original's targets.`;

  AlgoLab.register({
    id: 'copy-list-with-random-pointer',
    category: 'Linked List',
    title: 'Copy List With Random Pointer',
    subtitle: both('Hash map from each original node to its copy', 'Dictionary from each original node to its copy'),
    goal: 'Build a completely separate copy of a list whose nodes also carry a "random" link to any node.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('null'), idea('None')),
    insight: both(`<span class="k">oldToNew: original node → its copy</span>
<span class="k">pass 1:</span> oldToNew.put(cur, new Node(cur.val))
<span class="k">pass 2:</span> copy.next   = oldToNew.get(cur.next)
        copy.random = oldToNew.get(cur.random)
<span class="k">get(null) gives null, so null links copy themselves</span>`, `<span class="k">old_to_new: original node → its copy</span>
<span class="k">pass 1:</span> old_to_new[cur] = Node(cur.val)
<span class="k">pass 2:</span> copy.next   = old_to_new.get(cur.next)
        copy.random = old_to_new.get(cur.random)
<span class="k">.get(None) gives None, so None links copy themselves</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static Node copyRandomList(Node head) {',
        '    Map<Node, Node> oldToNew = new HashMap<>();',
        '    Node cur = head;',
        '    while (cur != null) {',
        '        oldToNew.put(cur, new Node(cur.val));',
        '        cur = cur.next;',
        '    }',
        '    cur = head;',
        '    while (cur != null) {',
        '        Node copy = oldToNew.get(cur);',
        '        copy.next = oldToNew.get(cur.next);',
        '        copy.random = oldToNew.get(cur.random);',
        '        cur = cur.next;',
        '    }',
        '    return oldToNew.get(head);',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first, all different (up to 6)', type: 'ints', max: 6, min: 1, lo: -99, hi: 99, value: [7, 13, 11, 10, 1] },
      { id: 'random', label: both('random: for each node, the position (from 0) its random points at, -1 = null', 'random: for each node, the position (from 0) its random points at, -1 = None'), type: 'ints', max: 6, min: 1, lo: -1, hi: 5, value: [-1, 0, 4, 2, 0] },
    ],
    presets: [
      { label: '5 nodes', values: { values: [7, 13, 11, 10, 1], random: [-1, 0, 4, 2, 0] } },
      { label: 'points at itself', values: { values: [1, 2], random: [1, 1] } },
      { label: both('all random null', 'all random None'), values: { values: [3, 5, 8], random: [-1, -1, -1] } },
      { label: 'one node', values: { values: [9], random: [0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the original under cur, its copy, and the link being set' },
      { tone: 'read', label: 'looked at: the target of the original\'s link, and that target\'s copy' },
      { tone: 'match', label: 'accepted: the finished deep copy' },
      { tone: 'done', label: 'finished: a copy with both links set, and its original' },
    ],
    answerHint: 'Copies are made first, then wired',
    openAt: 14,
    build,
  });
})();
