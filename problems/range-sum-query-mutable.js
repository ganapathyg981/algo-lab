/* Range Sum Query - Mutable: a segment tree. Every node stores the sum of one range of the list;
   an update repairs one root-to-leaf path, a query collects a few whole nodes. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'class NumArray {',
    '    int n;',
    '    int[] tree;   // tree[node] = sum of that node\'s range',
    '    NumArray(int[] nums) {',
    '        n = nums.length;',
    '        tree = new int[4 * n];',
    '        build(nums, 1, 0, n - 1);',
    '    }',
    '    void build(int[] nums, int node, int lo, int hi) {',
    '        if (lo == hi) { tree[node] = nums[lo]; return; }',
    '        int mid = (lo + hi) / 2;',
    '        build(nums, 2 * node, lo, mid);',
    '        build(nums, 2 * node + 1, mid + 1, hi);',
    '        tree[node] = tree[2 * node] + tree[2 * node + 1];',
    '    }',
    '    void update(int index, int val) {',
    '        update(1, 0, n - 1, index, val);',
    '    }',
    '    void update(int node, int lo, int hi, int index, int val) {',
    '        if (lo == hi) { tree[node] = val; return; }',
    '        int mid = (lo + hi) / 2;',
    '        if (index <= mid) update(2 * node, lo, mid, index, val);',
    '        else update(2 * node + 1, mid + 1, hi, index, val);',
    '        tree[node] = tree[2 * node] + tree[2 * node + 1];',
    '    }',
    '    int sumRange(int left, int right) {',
    '        return query(1, 0, n - 1, left, right);',
    '    }',
    '    int query(int node, int lo, int hi, int left, int right) {',
    '        if (right < lo || hi < left) return 0;',
    '        if (left <= lo && hi <= right) return tree[node];',
    '        int mid = (lo + hi) / 2;',
    '        return query(2 * node, lo, mid, left, right)',
    '            + query(2 * node + 1, mid + 1, hi, left, right);',
    '    }',
    '}',
  ];

  function build({ nums, ops }, L) {
    const SR = L('sumRange', 'sum_range'), DIV = L('/', '//');
    if (!Array.isArray(nums) || !nums.length || nums.length > 8) throw new Error('nums needs 1 to 8 numbers.');
    if (!Array.isArray(ops) || !ops.length || ops.length > 6) throw new Error('Give 1 to 6 operations.');
    const a = nums.slice(), n = a.length;
    ops.forEach(([kind, x, y]) => {
      if (kind === 'update') { if (!(x >= 0 && x < n)) throw new Error('update: index is outside the list.'); }
      else if (!(x >= 0 && x <= y && y < n)) throw new Error(L('sumRange: needs 0 <= left <= right < nums.length.', 'sum_range: needs 0 <= left <= right < len(nums).'));
    });

    /* static shape of the tree: id = position in the code's tree[] array */
    const T = {};
    (function shape(id, lo, hi) {
      T[id] = { id, lo, hi };
      if (lo === hi) return;
      const mid = Math.floor((lo + hi) / 2);
      T[id].left = 2 * id; T[id].right = 2 * id + 1;
      shape(2 * id, lo, mid); shape(2 * id + 1, mid + 1, hi);
    })(1, 0, n - 1);
    const ids = Object.keys(T).map(Number);
    const nm = id => (T[id].lo === T[id].hi ? `[${T[id].lo}]` : `[${T[id].lo}..${T[id].hi}]`);
    const notes = {};
    ids.forEach(id => { notes[id] = nm(id); });
    const sums = {};
    const p = v => (v < 0 ? `(${v})` : String(v));

    const r = recorder(['Build the tree', 'Updates and queries']);
    let marks = {}, edgeMarks = {};
    const results = ops.filter(o => o[0] !== 'update').map(() => null);
    const answer = () => (results.some(v => v != null) ? { label: `${SR} results`, slots: results.map(v => (v == null ? null : String(v))) } : undefined);
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;

    const views = (o = {}) => [
      { type: 'array', label: 'nums: the list', items: a, marks: o.nMarks || {}, window: o.window, pointers: { index: o.index ?? null } },
      { type: 'tree', wide: true, label: 'segment tree: number in a node = sum of its range, text under it = the range of indices it covers', root: 1,
        nodes: ids.map(id => ({ id, label: sums[id] == null ? '·' : String(sums[id]), left: T[id].left, right: T[id].right })),
        marks: { ...marks, ...(o.marks || {}) }, edgeMarks, notes },
      { type: 'vars', items: { op: o.op || 'build', node: o.node != null ? nm(o.node) : '–', mid: o.mid ?? '–' }, hot: o.hot || [] },
    ];

    const nQ = results.length, nU = ops.length - nQ;
    r.step({
      phase: 0, lines: [1, 4], views: views(),
      html: `<p><b>Goal:</b> answer "what do the numbers from index <code>left</code> to <code>right</code> add up to?" for this list of ${n} number${n > 1 ? 's' : ''}, while the list also <b>changes</b> between questions (${nU} update${nU === 1 ? '' : 's'}, ${nQ} quer${nQ === 1 ? 'y' : 'ies'} here).</p>`
        + `<p><b>The plan:</b> adding the range number by number is slow for long ranges. Stored running totals answer fast, but one changed number would force rewriting every total after it. A <b>segment tree</b> is the middle way: it stores the sums of a few well-chosen ranges, so that a change touches only a handful of them and any range can be glued together from a handful of them.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list, with indices counted from 0. Below it is the segment tree. The top node (the root) stands for the whole list, index 0 to ${n - 1}; each node below stands for half of its parent's range, down to single numbers at the bottom (the leaves). The text under a node is its range; the number inside will be the sum of that range (<code>·</code> = not computed yet). The chips show the operation running, the <code>node</code> being visited and its split point <code>mid</code>.</p>`
        + `<p>The code keeps the tree in ${L('a plain array', 'a plain list, <code>self.tree</code>')}: the root is <code>tree[1]</code>, and the children of <code>tree[x]</code> are <code>tree[2x]</code> and <code>tree[2x + 1]</code>.</p>`,
    });

    /* ---------- build ---------- */
    if (n > 1) {
      const mid = Math.floor((n - 1) / 2);
      r.step({
        phase: 0, lines: [7, 9, 11, 12, 13], views: views({ marks: { 1: 'cur', 2: 'read', 3: 'read' }, node: 1, mid, hot: ['node', 'mid'] }),
        html: `<p><code>build</code> starts at the root, range ${nm(1)}. It cannot know the sum yet, so it splits the range in the middle and asks its two children first.</p>`
          + `<div class="calc">mid = (0 + ${n - 1}) ${DIV} 2 = <b>${mid}</b>  →  left child ${nm(2)}, right child ${nm(3)}</div>`
          + `<p><code>build</code> calls itself for each half (this is recursion: the method calls itself and comes back here when the call is finished). Each half splits again, until a range holds a single number.</p>`,
      });
    }
    (function bld(id) {
      const { lo, hi } = T[id];
      if (lo === hi) {
        sums[id] = a[lo];
        r.step({
          phase: 0, lines: [10], routine: repeat('b-leaf') && n > 1, recap: `leaf ${nm(id)} = ${a[lo]}`,
          views: views({ marks: { [id]: 'cur' }, nMarks: { [lo]: 'read' }, node: id, hot: ['node'] }),
          html: `<p>Range ${nm(id)} holds one number (<code>lo == hi</code>), so there is nothing to split. This is the base case, the point where the recursion stops: the leaf simply copies <code>nums[${lo}] = ${a[lo]}</code>.</p>`,
        });
        return;
      }
      bld(T[id].left); bld(T[id].right);
      const x = sums[T[id].left], y = sums[T[id].right];
      sums[id] = x + y;
      r.step({
        phase: 0, lines: [14], routine: repeat('b-join') && id !== 1, recap: `node ${nm(id)} = ${p(x)} + ${p(y)} = ${sums[id]}`,
        views: views({ marks: { [id]: 'cur', [T[id].left]: 'read', [T[id].right]: 'read' }, node: id, mid: Math.floor((lo + hi) / 2), hot: ['node'] }),
        html: `<p>Both halves of ${nm(id)} are finished (amber), so its own sum is one addition.</p>`
          + `<div class="calc">tree${nm(id)} = tree${nm(T[id].left)} + tree${nm(T[id].right)} = ${p(x)} + ${p(y)} = <b>${sums[id]}</b></div>`
          + (id === 1 ? `<p>The root now holds the total of the whole list, and the tree is complete: ${ids.length} nodes for ${n} numbers.</p>` : ''),
      });
    })(1);

    /* ---------- operations ---------- */
    let qi = 0, updates = 0, queries = 0;
    ops.forEach(([kind, x, y]) => {
      marks = {}; edgeMarks = {};
      if (kind === 'update') {
        const index = x, val = y, old = a[index], op = `update(${index}, ${val})`;
        const later = updates > 0;
        updates++;
        a[index] = val;
        const path = [];
        for (let id = 1; ;) { path.push(id); if (T[id].lo === T[id].hi) break; id = index <= Math.floor((T[id].lo + T[id].hi) / 2) ? T[id].left : T[id].right; }
        r.step({
          phase: 1, lines: [16, 17], answer: answer(), views: views({ op, index, nMarks: { [index]: 'cur' }, hot: ['op'] }),
          html: `<p><b><code>${op}</code>:</b> <code>nums[${index}]</code> changes from ${old} to <b>${val}</b>. Every node whose range contains index ${index} now holds a wrong sum.</p>`
            + `<p>${later ? `Again that is one node per level: ${path.map(nm).join(' → ')}.` : `But the ranges on one level do not overlap, so only <b>one node per level</b> contains index ${index}: ${path.map(nm).join(' → ')}. That is one path from the root to a leaf, ${path.length} node${path.length > 1 ? 's' : ''} out of ${ids.length}.`}</p>`,
        });
        (function upd(id) {
          const { lo, hi } = T[id];
          if (lo === hi) {
            const was = sums[id];
            sums[id] = val;
            marks[id] = 'done';
            r.step({
              phase: 1, lines: [20], answer: answer(), views: views({ op, index, node: id, marks: { [id]: 'cur' }, nMarks: { [index]: 'cur' }, hot: ['node'] }),
              html: `<p>${n > 1 ? `The path ends at leaf ${nm(id)}, the node for index ${index} alone.` : `The tree is a single leaf.`} Overwrite its value: ${was} becomes <b>${val}</b>.</p>`
                + (n > 1 ? `<p>Now the calls return one by one, and each waiting (purple) node repairs its sum on the way back up.</p>` : ''),
            });
            return;
          }
          const mid = Math.floor((lo + hi) / 2), goLeft = index <= mid, child = goLeft ? T[id].left : T[id].right;
          marks[id] = 'path';
          edgeMarks[id + '>' + child] = 'path';
          r.step({
            phase: 1, lines: goLeft ? [21, 22] : [21, 23], routine: later, recap: `at ${nm(id)}: index ${index} is ${goLeft ? 'left of or at' : 'right of'} mid ${mid}, went ${goLeft ? 'left' : 'right'} to ${nm(child)}`, answer: answer(),
            views: views({ op, index, node: id, mid, marks: { [id]: 'cur' }, nMarks: { [index]: 'cur' }, hot: ['node', 'mid'] }),
            html: `<p>Node ${nm(id)} contains index ${index}. Which half is it in?</p>`
              + `<div class="calc">mid = (${lo} + ${hi}) ${DIV} 2 = ${mid},  index ${index} ${goLeft ? '≤' : '&gt;'} ${mid}  →  go <b>${goLeft ? 'left' : 'right'}</b> to ${nm(child)}</div>`
              + `<p>The other half, ${nm(goLeft ? T[id].right : T[id].left)}, does not contain index ${index}, so nothing below it changes and it is not visited.</p>`,
          });
          upd(child);
          const lx = sums[T[id].left], ry = sums[T[id].right], was = sums[id];
          sums[id] = lx + ry;
          marks[id] = 'done';
          r.step({
            phase: 1, lines: [24], routine: later && id !== 1, recap: `repaired ${nm(id)}: ${p(lx)} + ${p(ry)} = ${sums[id]}`, answer: answer(),
            views: views({ op, index, node: id, marks: { [id]: 'cur', [T[id].left]: 'read', [T[id].right]: 'read' }, nMarks: { [index]: 'cur' }, hot: ['node'] }),
            html: `<p>Back at node ${nm(id)}. One of its children changed, so add the two children again.</p>`
              + `<div class="calc">tree${nm(id)} = ${p(lx)} + ${p(ry)} = <b>${sums[id]}</b>  (was ${was})</div>`
              + (id === 1 ? `<p><span class="eq">The update is finished.</span> ${path.length} node${path.length > 1 ? 's were' : ' was'} rewritten; the other ${ids.length - path.length} were never touched.</p>` : ''),
          });
        })(1);
        return;
      }

      /* sumRange */
      const left = x, right = y, op = `${SR}(${left}, ${right})`, me = qi++;
      const firstQ = queries === 0;
      queries++;
      const win = { window: [left, right] };
      const region = tone => { const m = {}; for (let t = left; t <= right; t++) m[t] = tone; return m; };
      const pieces = [];
      let visited = 0;
      r.step({
        phase: 1, lines: [26, 27], answer: answer(), views: views({ op, ...win, nMarks: region('cur'), hot: ['op'] }),
        html: `<p><b><code>${op}</code>:</b> the total of index ${left === right ? left : `${left} to ${right}`} (blue). ${firstQ
          ? `The search starts at the root and asks one question at every node: how does this node's range lie compared with [${left}..${right}]? Entirely outside: it adds 0. Entirely inside: take its stored sum whole and do not look below it. Partly inside: split and ask both children.`
          : `Same three cases at every node: outside adds 0, inside is taken whole, partly inside asks both children.`}</p>`,
      });
      const total = (function q(id) {
        const { lo, hi } = T[id];
        visited++;
        if (right < lo || hi < left) {
          marks[id] = 'dim';
          r.step({
            phase: 1, lines: [30], routine: repeat('q-out'), recap: `${nm(id)} is outside [${left}..${right}]: adds 0`, answer: answer(),
            views: views({ op, ...win, nMarks: region('cur'), node: id, hot: ['node'] }),
            html: `<p>Node ${nm(id)} lies <b>entirely outside</b> the asked range [${left}..${right}]: ${hi < left ? `it ends at ${hi}, before ${left}` : `it starts at ${lo}, after ${right}`}. It adds <b>0</b>, and nothing below it is visited.</p>`,
          });
          return 0;
        }
        if (left <= lo && hi <= right) {
          marks[id] = 'match';
          pieces.push(id);
          r.step({
            phase: 1, lines: [31], answer: answer(), views: views({ op, ...win, nMarks: region('cur'), node: id, hot: ['node'] }),
            html: `<p>Node ${nm(id)} lies <b>entirely inside</b> [${left}..${right}]. <span class="eq">Its stored sum, ${sums[id]}, is taken whole.</span> ${lo === hi ? 'It is a leaf, a single number.' : `The ${hi - lo + 1} numbers below it are never looked at: this is where the time is saved.`}</p>`,
          });
          return sums[id];
        }
        const mid = Math.floor((lo + hi) / 2);
        marks[id] = 'path';
        r.step({
          phase: 1, lines: [32, 33, 34], routine: id !== 1 && repeat('q-part'), recap: `${nm(id)} is partly inside [${left}..${right}]: asked ${nm(T[id].left)} and ${nm(T[id].right)}`, answer: answer(),
          views: views({ op, ...win, nMarks: region('cur'), node: id, mid, marks: { [id]: 'cur' }, hot: ['node', 'mid'] }),
          html: `<p>Node ${nm(id)} is only <b>partly inside</b> [${left}..${right}]: it also covers ${[lo < left ? `index ${lo === left - 1 ? lo : `${lo} to ${left - 1}`}` : '', hi > right ? `index ${hi === right + 1 ? hi : `${right + 1} to ${hi}`}` : ''].filter(Boolean).join(' and ')}, outside what was asked. Its sum ${sums[id]} cannot be used. Split at mid = ${mid} and ask both children, ${nm(T[id].left)} and ${nm(T[id].right)}. This node waits (purple) for their two answers.</p>`,
        });
        const lx = q(T[id].left), ry = q(T[id].right);
        marks[id] = 'done';
        r.step({
          phase: 1, lines: [33, 34], routine: id === 1 || repeat('q-join'), recap: `${nm(id)} passed up ${p(lx)} + ${p(ry)} = ${lx + ry}`, answer: answer(),
          views: views({ op, ...win, nMarks: region('cur'), node: id, marks: { [id]: 'cur' }, hot: ['node'] }),
          html: `<p>Node ${nm(id)} has both answers back: ${lx} from ${nm(T[id].left)} and ${ry} from ${nm(T[id].right)}. It passes their total up to its caller.</p>`
            + `<div class="calc">${p(lx)} + ${p(ry)} = <b>${lx + ry}</b></div>`,
        });
        return lx + ry;
      })(1);
      results[me] = total;
      const direct = a.slice(left, right + 1).map(p);
      r.step({
        phase: 1, lines: [27], answer: answer(), views: views({ op, ...win, nMarks: region('match'), hot: ['op'] }),
        html: `<p><span class="eq"><code>${op}</code> = ${total}.</span> ${pieces.length > 1 ? `It was glued together from ${pieces.length} green nodes: ${pieces.map(id => `${nm(id)} = ${sums[id]}`).join(', ')}. Their ranges do not overlap and together cover exactly index ${left} to ${right}.` : `One green node, ${nm(pieces[0])} = ${sums[pieces[0]]}, covers exactly index ${left === right ? left : `${left} to ${right}`}, so its stored sum is the whole answer.`}</p>`
          + `<div class="calc">${pieces.map(id => p(sums[id])).join(' + ')} = <b>${total}</b>   check by hand: ${direct.join(' + ')} = ${total}</div>`
          + (firstQ && ids.length > 1 ? `<p>Only ${visited} of the ${ids.length} nodes ${visited === 1 ? 'was' : 'were'} visited. At most two nodes per level are ever split, so the work grows with the height of the tree (about log n), not with the length of the range.</p>` : ''),
      });
    });

    marks = {}; edgeMarks = {};
    r.step({
      phase: 1, lines: [27], done: true, views: views({ op: 'done' }),
      answer: { label: `${SR} results`, text: results.length ? results.join(', ') : '(no queries)' },
      html: `<p><span class="eq">All ${ops.length} operation${ops.length > 1 ? 's are' : ' is'} finished${results.length ? `; the queries returned ${results.join(', ')}` : ''}.</span></p>`
        + `<p>This is correct because every node always equals the sum of its two children (an update repairs exactly the nodes above the changed number), and a query adds nodes that lie fully inside the asked range, never overlap, and leave no gap.</p>`,
    });
    return r.finish();
  }

  const insight = div => `<span class="k">node covers [lo..hi], mid = (lo + hi) ${div} 2</span>
tree[node] = tree[left child] + tree[right child]
update: follow the half that contains index, repair sums on the way back
query:  outside → 0 · inside → tree[node] · partly → ask both children
<span class="k">children of tree[x] live at tree[2x] and tree[2x + 1]</span>`;

  AlgoLab.register({
    id: 'range-sum-query-mutable',
    category: 'Segment Trees',
    title: 'Range Sum Query - Mutable',
    subtitle: 'Segment tree: update one path, query a few whole nodes',
    goal: 'Keep answering "what do the numbers from here to there add up to?" while single numbers keep changing.',
    complexity: 'O(n) to build · O(log n) per update and per query',
    idea: 'A list gets range-sum questions mixed with single-number updates. Adding each range by hand is O(n) per question; prefix sums answer in O(1) but one update forces O(n) rewrites. A <b>segment tree</b> balances both: a binary tree where the root stores the sum of the whole list and every node below stores the sum of half of its parent\'s range. An update rewrites one node per level; a query adds up a few nodes that lie fully inside the range.',
    insight: both(insight('/'), insight('//')),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'query, update, query', values: { nums: [2, 1, 5, 3, 4, 6], ops: [['sum', 1, 4], ['update', 2, 9], ['sum', 1, 4]] } },
      { label: 'classic three numbers', values: { nums: [1, 3, 5], ops: [['sum', 0, 2], ['update', 1, 2], ['sum', 0, 2]] } },
      { label: 'seven numbers, two updates', values: { nums: [4, -1, 3, 7, 2, 5, 1], ops: [['sum', 2, 5], ['update', 3, -4], ['sum', 2, 5], ['update', 6, 8], ['sum', 3, 3]] } },
      { label: 'single element', values: { nums: [5], ops: [['sum', 0, 0], ['update', 0, -3], ['sum', 0, 0]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the node being visited, the range asked about, the number being changed' },
      { tone: 'read', label: 'looked at: the two children being added' },
      { tone: 'match', label: 'accepted: a node fully inside the asked range, its sum is taken whole' },
      { tone: 'path', label: 'kept aside: a node waiting for its children (the path of an update)' },
      { tone: 'done', label: 'finished: a node that has repaired its sum or passed its answer up' },
      { tone: 'dim', label: 'ruled out: a node entirely outside the asked range' },
      { label: 'text under a node = the indices it covers' },
    ],
    answerHint: both('One total per sumRange call', 'One total per sum_range call'),
    openAt: 24,
    build,
  });
})();
