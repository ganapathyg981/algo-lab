/* Serialize and deserialize a binary tree: write pre-order with N for null, then read the tokens back in the same order. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static String serialize(TreeNode root) {',
    '    List<String> out = new ArrayList<>();',
    '    write(root, out);',
    '    return String.join(",", out);',
    '}',
    '',
    'static void write(TreeNode node, List<String> out) {',
    '    if (node == null) { out.add("N"); return; }',
    '    out.add(String.valueOf(node.val));',
    '    write(node.left, out);',
    '    write(node.right, out);',
    '}',
    '',
    'static int i;   // position of the next token to read',
    '',
    'static TreeNode deserialize(String data) {',
    '    String[] tokens = data.split(",");',
    '    i = 0;',
    '    return read(tokens);',
    '}',
    '',
    'static TreeNode read(String[] tokens) {',
    '    if (tokens[i].equals("N")) { i++; return null; }',
    '    int val = Integer.parseInt(tokens[i++]);',
    '    TreeNode node = new TreeNode(val);',
    '    node.left = read(tokens);',
    '    node.right = read(tokens);',
    '    return node;',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. An empty array is an empty tree. */
  function toNodes(arr) {
    if (!Array.isArray(arr)) throw new Error('The tree must be a list.');
    if (!arr.length || arr[0] == null) return [];
    const nodes = [{ id: 0, label: String(arr[0]), val: arr[0] }];
    const q = [nodes[0]];
    let i = 1;
    while (q.length && i < arr.length) {
      const p = q.shift();
      for (const side of ['left', 'right']) {
        if (i >= arr.length) break;
        const v = arr[i++];
        if (v == null) continue;
        const n = { id: nodes.length, label: String(v), val: v, parent: p.id, side };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  function build({ tree }, L) {
    const NIL = L('null', 'None');
    const src = toNodes(tree);
    const r = recorder(['Serialize', 'Deserialize']);
    const tokens = [];            /* strings */
    const owner = [];             /* token index -> node id in the tree on screen, or null for N */
    let nodes = src, marks = {}, edgeMarks = {};
    let treeLabel = 'tree (the input)', arrLabel = 'out: the tokens written so far';
    let cur = '–', ptr = null, curTok = null, readUpTo = 0, phase2 = false;

    const views = () => {
      const tm = {};
      tokens.forEach((_, k) => {
        if (k === curTok) tm[k] = 'cur';
        else if (owner[k] != null && marks[owner[k]]) tm[k] = marks[owner[k]];
        else if (phase2 && k < readUpTo) tm[k] = 'done';
      });
      return [
        { type: 'tree', label: treeLabel, root: nodes.length ? 0 : null, nodes, marks, edgeMarks, emptyText: phase2 ? '(no nodes yet)' : `(empty tree: root is ${NIL})` },
        { type: 'array', label: arrLabel, items: tokens, marks: tm, pointers: phase2 ? { i: ptr } : undefined, emptyText: '(nothing written yet)' },
        { type: 'vars', items: phase2 ? { node: cur, i: ptr ?? '–' } : { node: cur }, hot: cur === '–' ? [] : ['node'] },
      ];
    };

    const count = src.length;
    r.step({
      phase: 0, lines: [LN('static String serialize')], views: views(),
      html: `<p>Goal: turn this tree${count ? ` of ${count} node${count > 1 ? 's' : ''}` : ' (here an empty one)'} into one line of text (serialize), then rebuild exactly the same tree from that text alone (deserialize).</p><p>Plan: write each node's value, then everything on its left, then everything on its right. This order is called pre-order. Values alone would not say where a branch stops, so every missing child is written as the letter <b>N</b>. Reading the text back in the same order then rebuilds the tree.</p>`,
    });
    r.step({
      lines: [LN('static String serialize'), LN('new ArrayList')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input${count ? `, with the top node <b>${src[0].val}</b> called the root` : ''}. The row <code>out</code> collects the pieces of text, called tokens, in the order they are written; ${L('at the end they are joined with commas into one string', '<code>out</code> is a list, and at the end its items are joined with commas into one string')}. The chip <code>node</code> is the node the code is at. In the second half the same row is read back, and a pointer <code>i</code> (a marker on a position, counted from 0) shows the next token to read.</p>`,
    });

    /* ---------- phase 1: write ---------- */
    let saidRecursion = false, nullsShown = 0;
    function writeNull(parent, side) {
      tokens.push('N'); owner.push(null);
      curTok = tokens.length - 1;
      const quiet = nullsShown >= 3;
      nullsShown++;
      const whose = parent == null ? `The tree is empty: <code>root</code> is ${NIL}.` : `Node ${src[parent].val} has no ${side} child.`;
      const closes = parent != null && side === 'right' ? ` Both sides of ${src[parent].val} are now written, so its call returns.` : '';
      if (parent != null && side === 'right') finishNode(parent);
      r.step({
        lines: [LN('out.add("N")')], views: views(), routine: quiet,
        recap: parent == null ? 'the empty tree was written as N' : `${src[parent].val} has no ${side} child: wrote N`,
        html: `<p>${whose} Write <b>N</b> to mark the empty spot.${closes}</p>${nullsShown === 1 ? `<p>This is the base case, the smallest input, answered at once without another call. Without the N, the reader could not tell where this branch ends.</p>` : ''}`,
      });
      curTok = null;
    }
    function finishNode(id) {
      /* a node is done once its right side is written; then so is any parent it was the right child of */
      marks[id] = 'done';
      const n = src[id];
      if (n.parent != null) edgeMarks[n.parent + '>' + id] = 'done';
    }
    function write(id) {
      const n = src[id];
      tokens.push(String(n.val)); owner.push(id);
      marks[id] = 'cur'; cur = n.val;
      if (n.parent != null) { marks[n.parent] = 'path'; edgeMarks[n.parent + '>' + id] = 'cur'; }
      const came = n.parent == null ? 'Start at the root. ' : `Go to the ${n.side} child of ${src[n.parent].val}. `;
      let rec = '';
      if (!saidRecursion) {
        saidRecursion = true;
        rec = `<p>Next, <code>write</code> calls itself on the left child and then on the right child. This is recursion: the ${L('method', 'function')} calls itself and, when that call is finished, comes back to the same line. A node whose call is waiting like this turns purple.</p>`;
      }
      r.step({
        lines: [LN('out.add(String.valueOf')], views: views(),
        html: `<p>${came}Write the value of node <b>${n.val}</b> before anything below it.</p><div class="calc">out = ${tokens.join(',')}</div>${rec}`,
      });
      marks[id] = 'path';
      if (n.left != null) write(n.left); else { cur = n.val; writeNull(id, 'left'); }
      if (n.right != null) { write(n.right); finishNode(id); } else { cur = n.val; writeNull(id, 'right'); }
    }
    if (src.length) write(0); else writeNull(null, null);

    const data = tokens.join(',');
    cur = '–';
    r.step({
      lines: [LN('String.join')], views: views(), answer: { label: 'Serialized', text: '"' + data + '"' },
      html: `<p><span class="eq">Every node and every empty spot has been written.</span> Join the ${tokens.length} token${tokens.length > 1 ? 's' : ''} with commas (<code>${L('String.join', '",".join(out)')}</code>) to get the text.</p><div class="calc">"${data}"</div><p>${count} node${count === 1 ? '' : 's'} always give${count === 1 ? 's' : ''} ${count + 1} N${count ? 's' : ''}: one for each empty spot.</p>`,
    });

    /* ---------- phase 2: read ---------- */
    phase2 = true;
    nodes = []; marks = {}; edgeMarks = {};
    owner.fill(null);
    treeLabel = 'tree being rebuilt from the tokens';
    arrLabel = 'tokens: the string split at the commas';
    ptr = 0; readUpTo = 0;
    r.step({
      phase: 1, lines: [LN('static TreeNode deserialize'), LN('data.split'), LN('i = 0;')], views: views(),
      html: `<p>Now the other direction. The original tree is gone from the picture, because <code>deserialize</code> receives only the string. <code>${L('split(",")', 'data.split(",")')}</code> cuts it at the commas back into the ${tokens.length} token${tokens.length > 1 ? 's' : ''}, and <code>i = 0</code> points at the first one.</p><p><code>read</code> mirrors <code>write</code>: take one token; if it is a number, make a node, then read its left side, then its right side.</p>`,
    });

    let nullsRead = 0, saidAttach = false;
    function read(parent, side) {
      const k = ptr, t = tokens[k];
      curTok = k;
      if (t === 'N') {
        const quiet = nullsRead >= 3;
        nullsRead++;
        ptr = k + 1; readUpTo = k + 1;
        const closes = parent != null && side === 'right';
        if (closes) { marks[parent] = 'match'; const pp = nodes[parent].parent; if (pp != null) edgeMarks[pp + '>' + parent] = 'match'; }
        if (parent != null) cur = nodes[parent].val;
        const view = views();
        view[1].pointers = { i: k }; view[2].items.i = k;      /* drawn at the moment the token is read */
        r.step({
          lines: [LN('tokens[i].equals("N")')], views: view, routine: quiet,
          recap: parent == null ? 'read N: the tree is empty' : `read N at index ${k}: ${nodes[parent].val} has no ${side} child`,
          html: `<p><code>tokens[${k}]</code> is <b>N</b>${parent == null ? `, so the tree is empty: return ${NIL}` : `, so node ${nodes[parent].val} gets no ${side} child: return ${NIL}`}. <code>i</code> moves on to ${k + 1}.${closes ? ` <span class="eq">Both sides of ${nodes[parent].val} are read, so it is finished.</span>` : ''}</p>${nullsRead === 1 && parent != null ? `<p>The N is what stops the reader from going deeper here. It consumes exactly one token and comes back.</p>` : ''}`,
        });
        curTok = null;
        return null;
      }
      const id = nodes.length;
      const nd = { id, label: t, val: Number(t), parent: parent ?? undefined, side: side ?? undefined };
      nodes.push(nd); owner[k] = id;
      if (parent != null) { nodes[parent][side] = id; marks[parent] = 'path'; edgeMarks[parent + '>' + id] = 'cur'; }
      marks[id] = 'cur'; cur = nd.val;
      ptr = k + 1; readUpTo = k + 1;
      const view = views();
      view[1].pointers = { i: k }; view[2].items.i = k;
      let extra = '';
      if (parent != null && !saidAttach) {
        saidAttach = true;
        extra = `<p>There is no doubt about where it goes: node ${nodes[parent].val} was just made and is waiting for its ${side} side, exactly as <code>write</code> wrote the ${side} side right after ${nodes[parent].val}.</p>`;
      }
      r.step({
        lines: [LN('Integer.parseInt(tokens[i++])'), LN('new TreeNode(val)')], views: view,
        html: `<p><code>tokens[${k}]</code> is the number <b>${t}</b>, so make a node with that value${parent == null ? ': it is the root' : ` as the ${side} child of ${nodes[parent].val}`}. <code>i</code> moves on to ${k + 1}.${k === 0 ? ` <code>${L('Integer.parseInt', 'int')}</code> turns the text "${t}" into the number.` : ''}</p>${extra}`,
      });
      curTok = null;
      marks[id] = 'path';
      read(id, 'left');
      const rightId = read(id, 'right');
      if (rightId != null) { marks[id] = 'match'; if (parent != null) edgeMarks[parent + '>' + id] = 'match'; }
      return id;
    }
    read(null, null);

    /* everything is rebuilt */
    nodes.forEach(n => { marks[n.id] = 'match'; if (n.parent != null) edgeMarks[n.parent + '>' + n.id] = 'match'; });
    cur = '–'; ptr = tokens.length; readUpTo = tokens.length;
    const same = JSON.stringify(nodes.map(n => [n.val, n.left ?? null, n.right ?? null])) === JSON.stringify(src.map(n => [n.val, n.left ?? null, n.right ?? null]))
      || (function eq(a, b) {
        if (a == null || b == null) return a == null && b == null;
        return nodes[a].val === src[b].val && eq(nodes[a].left, src[b].left) && eq(nodes[a].right, src[b].right);
      })(nodes.length ? 0 : null, src.length ? 0 : null);
    if (!same) throw new Error('Internal error: the rebuilt tree differs from the input.');
    treeLabel = 'tree rebuilt from the tokens';
    r.step({
      lines: [LN('return read(tokens)')], views: views(), done: true, answer: { label: 'String, then the same tree back', text: '"' + data + '"' },
      html: `<p><span class="eq">${tokens.length > 1 ? `All ${tokens.length} tokens are` : 'The one token is'} used and the rebuilt tree ${count ? 'has the same shape and values as the original' : 'is empty, like the original'}.</span> It is correct because <code>read</code> takes tokens in exactly the order <code>write</code> produced them, and each N tells it where a branch ends, so every node lands in the spot it came from.</p>`,
    });
    return r.finish();
  }

  const insight = nil => `write(node):  ${nil} <span class="k">→ "N"</span>     else <span class="k">→ value, write(left), write(right)</span>
read():       "N"  <span class="k">→ ${nil}</span>    else <span class="k">→ node, read() left, read() right</span>
<span class="k">both walk the tokens in the same order, so they stay in step</span>`;

  AlgoLab.register({
    id: 'serialize-and-deserialize-binary-tree',
    category: 'Trees',
    title: 'Serialize And Deserialize Binary Tree',
    subtitle: both('Pre-order with N for null, then read it back', 'Pre-order with N for None, then read it back'),
    goal: 'Write a tree as a line of text, then rebuild the very same tree from that text.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Design a way to turn a binary tree into a string and back. Writing only the values loses the shape: many different trees hold the same values. Writing the tree in pre-order (node, left, right) with a marker <code>N</code> for every missing child records the shape too, and reading the tokens back in the same order rebuilds each node in place.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic', values: { tree: [1, 2, 3, null, null, 4, 5] } },
      { label: 'leans left', values: { tree: [1, 2, null, 3] } },
      { label: 'negative and two-digit', values: { tree: [10, -5, 20, null, 7] } },
      { label: 'empty tree', values: { tree: [] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the node or token being written or read' },
      { tone: 'match', label: 'accepted: node rebuilt with both sides read' },
      { tone: 'path', label: 'kept aside: a node whose call is waiting for a side' },
      { tone: 'done', label: 'finished: node fully written, or token already read' },
    ],
    answerHint: 'The string appears when writing ends',
    openAt: 4,
    build,
  });
})();
