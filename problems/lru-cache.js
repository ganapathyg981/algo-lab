/* LRU Cache: hash map (key -> node) plus a doubly linked list kept in order of use, most recent first. The run is a list of calls from the preset. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ capacity, ops }, L) {
    const cap = capacity;
    const NUL = L('null', 'None'), SZ = L('map.size()', 'len(map)'), AF = L('addFirst(n)', 'self.add_first(n)');
    const RM = x => L(`remove(${x})`, `self.remove(${x})`);
    const r = recorder(['Run the calls']);
    let order = [];                 /* entries { key, val }, most recently used first: the list between head and tail */
    let hand = null;                /* node n while it is unlinked from the list */
    let inMap = new Set();
    let at = -1, nChip = '–', oldChip = '–';
    const calls = ops.map(o => `${o[0]}(${o.slice(1).join(',')})`);
    const results = ops.map(() => '');
    const tag = e => `${e.key}=${e.val}`;
    const find = key => order.find(e => e.key === key);
    const orderText = () => (order.length ? order.map(tag).join(', ') : 'nothing');

    const views = (o = {}) => {
      const tones = o.tones || {};                    /* key -> tone, the same in the list and in the map */
      const cm = {};
      for (let j = 0; j < ops.length; j++) if (j < at) { cm['0,' + j] = 'done'; cm['1,' + j] = 'done'; }
      if (at >= 0 && at < ops.length) cm['0,' + at] = 'cur';
      if (o.resTone) cm['1,' + at] = o.resTone;
      const lm = {};
      order.forEach((e, j) => { if (tones[e.key]) lm[j + 1] = tones[e.key]; });
      const keys = [...inMap].sort((a, b) => a - b), all = [...order, ...(hand ? [hand] : [])];
      const row0 = [], row1 = [], mm = {};
      for (let j = 0; j < Math.max(cap, keys.length); j++) {
        const e = j < keys.length ? all.find(x => x.key === keys[j]) : null;
        row0.push(j < keys.length ? keys[j] : ''); row1.push(e ? tag(e) : '');
        if (j < keys.length && tones[keys[j]]) { mm['0,' + j] = tones[keys[j]]; mm['1,' + j] = tones[keys[j]]; }
      }
      return [
        { type: 'grid', label: 'the calls, in order, and what each get returned', cells: [calls, results], rowLabels: ['call', 'returns'], marks: cm },
        { type: 'array', kind: 'linked', noTailNull: true, label: 'list, shown as key=value: most recently used first, least recently used last (every link goes both ways)',
          items: ['head', ...order.map(tag), 'tail'], marks: lm },
        { type: 'grid', label: 'map: for each key, the list node that holds it', cells: [row0, row1], rowLabels: ['key', 'node'], marks: mm },
        { type: 'vars', items: { cap, [SZ]: inMap.size, n: nChip, old: oldChip }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 6, 7], views: views(),
      html: `<p><b>Goal:</b> build a cache, a small store of key and value pairs, that holds at most ${cap} pair${cap > 1 ? 's' : ''}. <code>get(key)</code> returns the value or -1 if the key is absent. <code>put(key, value)</code> stores a pair, and when the cache is full it first throws out the pair that was used longest ago (the "least recently used").</p>`
        + `<p><b>The plan:</b> keep the pairs in a line ordered by last use, newest first. Finding a pair by walking that line would be slow, so ${L('a hash map', 'a dictionary')} remembers where each key's pair sits, and both calls take the same short time however many pairs there are.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(),
      html: `<p><b>Reading the picture:</b> the table lists the calls and fills in what each <code>get</code> returns. The list is a <b>doubly linked list</b>: a chain of nodes where each node holds a pair and links to both of its neighbours, <code>prev</code> and <code>next</code>. <code>head</code> and <code>tail</code> are two empty marker nodes that never leave, so every real node always has a neighbour on each side. ${L('The <b>hash map</b> is', 'The <b>map</b> is a dictionary (a <code>dict</code>, Python\'s hash map):')} a lookup table that takes a key and gives back its node in one step. Chips show <code>cap</code>, the map's size, <code>n</code> (the node in hand) and <code>old</code> (a node being thrown out).</p>`,
    });

    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    let saidUnlink = false, saidAdd = false;

    /* remove(n): the two neighbours point at each other. */
    const unlink = e => {
      const j = order.indexOf(e), before = j === 0 ? 'head' : tag(order[j - 1]), after = j === order.length - 1 ? 'tail' : tag(order[j + 1]);
      order.splice(j, 1);
      let t = `<div class="calc">${before}.next = <b>${after}</b>, ${after}.prev = <b>${before}</b></div>`;
      if (!saidUnlink) { saidUnlink = true; t += `<p>That is all <code>remove</code> does: the node's two neighbours are made to point at each other, so the chain closes without it. The node knows both neighbours through <code>prev</code> and <code>next</code>, so no searching is needed.</p>`; }
      return t;
    };
    /* addFirst(n): link n between head and the old first node. */
    const addFirst = e => {
      const first = order.length ? tag(order[0]) : 'tail';
      order.unshift(e);
      let t = `<div class="calc">head → <b>${tag(e)}</b> → ${first}</div>`;
      if (!saidAdd) { saidAdd = true; t += `<p><code>${L('addFirst', 'add_first')}</code> sets four links: the new node's <code>next</code> and <code>prev</code>, then the <code>prev</code> of the old first node and the <code>next</code> of <code>head</code>. The spot right after <code>head</code> always means "used most recently".</p>`; }
      return t;
    };

    ops.forEach((op, j) => {
      at = j; nChip = '–'; oldChip = '–'; hand = null;
      const [fn, key, value] = op;
      const e = find(key);
      if (fn === 'get') {
        if (!e) {
          results[j] = '-1'; nChip = NUL;
          r.step({
            lines: [9, 10, 11], views: views({ resTone: 'bad', hot: ['n'] }),
            html: `<p><code>get(${key})</code> asks the map for the node of key ${key}. <span class="no">The map has no key ${key}</span>, so it answers <b>${NUL}</b>, "no node". Return <b>-1</b>. Nothing in the list moves.</p>`,
          });
          return;
        }
        nChip = tag(e);
        r.step({
          routine: again('get-find'), recap: `get(${key}): the map found node ${tag(e)}`, lines: [9, 10, 11], views: views({ tones: { [key]: 'read' }, hot: ['n'] }),
          html: `<p><code>get(${key})</code> asks the map for the node of key ${key} and gets <b>${tag(e)}</b> at once, without walking the list. It is not ${NUL}, so the key is in the cache.</p><p>Reading a pair counts as using it, so the node must move to the front of the list.</p>`,
        });
        hand = e; nChip = tag(e) + ' (unlinked)';
        const u = unlink(e);
        r.step({
          routine: again('get-unlink'), recap: `${tag(e)} unlinked from its place in the list`, lines: [12, 33, 34], views: views({ tones: { [key]: 'cur' }, hot: ['n'] }),
          html: `<p><code>${RM('n')}</code> takes node ${tag(e)} out of its place in the list.</p>${u}<p>The node still exists: <code>n</code> holds it and the map still points at it.</p>`,
        });
        hand = null; nChip = tag(e);
        const a = addFirst(e);
        results[j] = String(e.val);
        r.step({
          lines: [13, 14, 37, 38], views: views({ tones: { [key]: 'cur' }, resTone: 'match', hot: ['n'] }),
          html: `<p><code>get(${key})</code> found node ${tag(e)}, took it out of the list, and now <code>${AF}</code> links it back in right after <code>head</code>.</p>${a}<p><span class="eq">Return its value, <b>${e.val}</b>.</span> Order of use, newest first: ${orderText()}.</p>`,
        });
        return;
      }
      if (fn !== 'put') throw new Error(`Unknown call "${fn}".`);
      results[j] = '–';
      if (e) {
        nChip = tag(e);
        r.step({
          lines: [16, 17, 18], views: views({ tones: { [key]: 'read' }, hot: ['n'] }),
          html: `<p><code>put(${key}, ${value})</code> asks the map for key ${key} and gets node <b>${tag(e)}</b>. The key is already stored, so no new node is needed: its value changes and it moves to the front.</p>`,
        });
        const oldVal = e.val;
        e.val = value; hand = e; nChip = tag(e) + ' (unlinked)';
        const u = unlink(e);
        r.step({
          lines: [19, 20, 33, 34], views: views({ tones: { [key]: 'cur' }, hot: ['n'] }),
          html: `<p>Write the new value into the node, then <code>${RM('n')}</code> takes it out of its place in the list.</p><div class="calc">n.val: ${oldVal} → <b>${value}</b></div>${u}`,
        });
        hand = null; nChip = tag(e);
        const a = addFirst(e);
        r.step({
          lines: [30, 37, 38], views: views({ tones: { [key]: 'cur' }, hot: ['n'] }),
          html: `<p><code>${AF}</code> links node ${tag(e)} back in right after <code>head</code>: writing a pair counts as using it.</p>${a}<p>Order of use, newest first: ${orderText()}.</p>`,
        });
        return;
      }
      nChip = NUL;
      const full = inMap.size === cap;
      r.step({
        routine: !full && again('put-room'), recap: `put(${key}, ${value}): key ${key} is new and there is room (${inMap.size} of ${cap})`,
        lines: [16, 17, 18, 21, 22], views: views({ hot: ['n', SZ] }),
        html: `<p><code>put(${key}, ${value})</code> asks the map for key ${key} and gets <b>${NUL}</b>: the key is new. Before adding it, check whether the cache is full.</p><div class="calc">${L('map.size() == cap', 'len(self.map) == self.cap')} → ${inMap.size} == ${cap} → <b>${L(full, full ? 'True' : 'False')}</b></div>`
          + (full ? `<p>It is full, so one pair has to go first.</p>` : `<p>There is room, so nothing has to be thrown out.</p>`),
      });
      if (full) {
        const old = order[order.length - 1];
        oldChip = tag(old);
        r.step({
          lines: [23], views: views({ tones: { [old.key]: 'bad' }, hot: ['old'] }),
          html: `<p>Which pair goes? The list is kept in order of use, so the least recently used node is always the one just before <code>tail</code>.</p><div class="calc">old = ${L('tail.prev', 'self.tail.prev')} = <b>${tag(old)}</b></div><p><span class="no">${tag(old)} has gone unused the longest</span>${order.length > 1 ? `: every other pair (${order.slice(0, -1).map(tag).join(', ')}) was read or written after it` : ''}.</p>`,
        });
        const u = unlink(old);
        inMap.delete(old.key);
        r.step({
          lines: [24, 25, 33, 34], views: views({ hot: ['old', SZ] }),
          html: `<p>Throw it out of both structures. <code>${RM('old')}</code> closes the list around it:</p>${u}<p><code>${L(`map.remove(${old.key})`, `del self.map[${old.key}]`)}</code> deletes its map entry. The node stores its own key for exactly this line: it tells the map which entry to delete. Key ${old.key} is gone from the cache.</p>`,
        });
        oldChip = '–';
      }
      const fresh = { key, val: value };
      inMap.add(key); nChip = tag(fresh);
      const a = addFirst(fresh);
      r.step({
        lines: [27, 28, 30, 37, 38], views: views({ tones: { [key]: 'cur' }, hot: ['n', SZ] }),
        html: `<p><code>put(${key}, ${value})</code>: make a new node <b>${tag(fresh)}</b>, record it in the map under key ${key}, and <code>${AF}</code> links it in right after <code>head</code>.</p>${a}<p>Order of use, newest first: ${orderText()}.</p>`,
      });
    });

    at = ops.length; nChip = '–'; oldChip = '–';
    const gets = results.filter((x, j) => ops[j][0] === 'get');
    r.step({
      lines: [1], views: views(), done: true, answer: { label: 'get results', text: gets.length ? gets.join(', ') : '(no get calls)' },
      html: `<p><span class="eq">All ${ops.length} calls are done.</span> The cache ends holding ${orderText()}, newest first.</p>`
        + `<p>The results are correct because every read or write moved its node to the front, so the node before <code>tail</code> was always the true least recently used pair, and that is the only one ever thrown out. The map finds a node in one step and the two-way links move it in a fixed number of steps, so no call ever walks the list.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'lru-cache',
    category: 'Linked List',
    title: 'LRU Cache',
    subtitle: both('A hash map finds the node, a two-way list keeps the order of use', 'A dictionary finds the node, a two-way list keeps the order of use'),
    goal: 'Build a small store of key and value pairs that, when full, throws out the pair nobody has used for the longest time.',
    complexity: 'O(1) time per call · O(capacity) space',
    idea: (f => both(f('a hash map'), f('a dictionary (Python\'s hash map)')))(m => `A cache with a size limit must decide what to drop. The rule here: drop the least recently used pair. Keeping a "last used" time on every pair and scanning for the oldest costs a full pass per eviction. Instead keep the pairs in a doubly linked list ordered by use, and ${m} from key to list node. The map finds a node in one step. The two-way links let it be cut out and put at the front in a few steps.`),
    insight: (f => both(f('addFirst', 'null'), f('add_first', 'None')))((af, nul) => `<span class="k">invariant: next to head = used last, next to tail = used longest ago</span>
get or put on a stored key  <span class="k">→ remove(n), ${af}(n)</span>
new key and cache full      <span class="k">→ throw out tail.prev (list and map)</span>
<span class="k">head and tail are empty marker nodes, so no link is ever ${nul}</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class LRUCache {',
        '    class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }',
        '    Map<Integer, Node> map = new HashMap<>();',
        '    Node head = new Node(0, 0), tail = new Node(0, 0);',
        '    int cap;',
        '    LRUCache(int capacity) {',
        '        cap = capacity; head.next = tail; tail.prev = head;',
        '    }',
        '    int get(int key) {',
        '        Node n = map.get(key);',
        '        if (n == null) return -1;',
        '        remove(n);',
        '        addFirst(n);',
        '        return n.val;',
        '    }',
        '    void put(int key, int value) {',
        '        Node n = map.get(key);',
        '        if (n != null) {',
        '            n.val = value;',
        '            remove(n);',
        '        } else {',
        '            if (map.size() == cap) {',
        '                Node old = tail.prev;',
        '                remove(old);',
        '                map.remove(old.key);',
        '            }',
        '            n = new Node(key, value);',
        '            map.put(key, n);',
        '        }',
        '        addFirst(n);',
        '    }',
        '    void remove(Node n) {',
        '        n.prev.next = n.next;',
        '        n.next.prev = n.prev;',
        '    }',
        '    void addFirst(Node n) {',
        '        n.next = head.next; n.prev = head;',
        '        head.next.prev = n; head.next = n;',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'capacity 2, classic', values: { capacity: 2, ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]] } },
      { label: 'overwrite a key', values: { capacity: 2, ops: [['put', 1, 1], ['put', 2, 2], ['put', 1, 10], ['put', 3, 3], ['get', 1], ['get', 2]] } },
      { label: 'capacity 1', values: { capacity: 1, ops: [['put', 1, 1], ['get', 1], ['put', 2, 2], ['get', 1], ['get', 2]] } },
      { label: 'reads keep a key alive', values: { capacity: 3, ops: [['put', 1, 5], ['put', 2, 6], ['put', 3, 7], ['get', 1], ['get', 2], ['put', 4, 8], ['get', 3], ['get', 1], ['put', 5, 9], ['get', 2], ['get', 4]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call being run, the node being moved or added' },
      { tone: 'read', label: 'looked at: the node the map just found' },
      { tone: 'match', label: 'accepted: the value a get returned' },
      { tone: 'bad', label: 'rejected: the pair being thrown out, or a get that found nothing (-1)' },
      { tone: 'done', label: 'finished: calls already answered' },
      { label: 'put returns nothing, shown as –' },
    ],
    answerHint: 'Each get fills in its result',
    openAt: 6,
    build,
  });
})();
