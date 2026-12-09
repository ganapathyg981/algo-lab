/* Invert Binary Tree, recursive: swap a node's two children, then do the same inside each child's subtree. */
(function () {
  const { recorder, both } = AlgoLab;

  const FN = 'invertTree';
  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static TreeNode invertTree(TreeNode root) {',
    '    if (root == null) return null;',
    '    TreeNode tmp = root.left;',
    '    root.left = root.right;',
    '    root.right = tmp;',
    '    invertTree(root.left);',
    '    invertTree(root.right);',
    '    return root;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LINE = { left: ln('invertTree(root.left)'), right: ln('invertTree(root.right)'), head: ln('static TreeNode'), base: ln('root == null'), ret: ln('return root') };
  const SWAP = [ln('tmp = root.left'), ln('root.left = root.right'), ln('root.right = tmp')];

  /* Level-order array with nulls (children of a null are not listed) -> view nodes. */
  function toNodes(arr) {
    if (!Array.isArray(arr) || !arr.length || arr[0] == null) throw new Error('The tree needs a root.');
    const nodes = [{ id: 0, label: String(arr[0]), val: arr[0] }];
    const q = [nodes[0]];
    let i = 1;
    while (q.length && i < arr.length) {
      const p = q.shift();
      for (const side of ['left', 'right']) {
        if (i >= arr.length) break;
        const v = arr[i++];
        if (v == null) continue;
        const n = { id: nodes.length, label: String(v), val: v };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  /* Tree -> level-order list with nulls, trailing nulls dropped (the way LeetCode prints a tree). */
  function toList(nodes, NIL) {
    const out = [], q = [0];
    while (q.length) {
      const id = q.shift();
      if (id == null) { out.push(NIL); continue; }
      out.push(String(nodes[id].val));
      q.push(nodes[id].left ?? null, nodes[id].right ?? null);
    }
    while (out[out.length - 1] === NIL) out.pop();
    return '[' + out.join(', ') + ']';
  }

  function build({ tree }, L) {
    const FN = L('invertTree', 'invert_tree'), NIL = L('null', 'None'), METHOD = L('method', 'function'), RET = L('return root;', 'return root');
    const F = v => `<code>${FN}(${v})</code>`;
    const callLine = side => L(`invertTree(root.${side});`, `invert_tree(root.${side})`);
    const nodes = toNodes(tree);
    const before = toNodes(tree);     /* untouched copy, drawn for comparison */
    const r = recorder(['Invert']);
    const marks = {};
    let edgeMarks = {};
    const stack = [];                 /* values of the nodes whose calls are open; null (None in Python) for a call on a missing child */
    const val = id => id == null ? NIL : nodes[id].val;

    const views = () => [
      { type: 'tree', label: 'tree, as it is now', root: 0, nodes, marks, edgeMarks },
      { type: 'array', kind: 'stack', label: 'call stack: calls that have started and not finished yet', items: stack.map(v => `${FN}(${v})`),
        marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), emptyText: '(empty)' },
      { type: 'tree', label: 'the tree before any swap, for comparison', root: 0, nodes: before },
    ];

    r.step({
      lines: [LINE.head], views: views(),
      html: `<p>Goal: turn this ${nodes.length}-node tree into its mirror image: at every node, the left child and the right child change places. The top node <b>${nodes[0].val}</b> is called the root.</p><p>Plan: swap the two children of one node, then do the very same job inside each child's subtree (a child together with everything below it). The ${METHOD} does that by <b>calling itself</b> for each child, which is called <b>recursion</b>. A swap moves a whole subtree at once, so one swap per node is enough and no node is handled twice.</p>`,
    });
    r.step({
      lines: [LINE.head], views: views(),
      html: `<p>Reading the picture: the first <b>tree</b> is the one the code is changing, and the second tree is the untouched input, kept for comparison. The <b>call stack</b> is the pile of calls to <code>${FN}</code> that have started and not finished: the newest call sits on top and is the one running (blue), and each call under it is waiting (purple) for the call above it to come back. A node turns grey when its call has finished, which means everything below it is mirrored.</p>`,
    });

    /* Pacing state */
    let enters = 0, swaps = 0, nullsSeen = 0, returns = 0;
    const returnsSeen = { left: 0, right: 0 };
    let pend = [], popped = false, back = '';

    const lead = v => {
      let t = back; back = '';
      if (popped) { t += `${F(NIL)} has returned. `; popped = false; }
      if (pend.length === 2) t += `${v} has no children, so both of its calls meet <code>${NIL}</code> and return at once. `;
      else if (pend.length === 1) t += `${v} has no ${pend[0]} child now, so its ${pend[0]} call meets <code>${NIL}</code> and returns at once. `;
      pend = [];
      return t;
    };

    function nullCall(id, side) {
      const v = nodes[id].val;
      nullsSeen++;
      if (nullsSeen > 2) { pend.push(side); return; }
      const t = lead(v);
      marks[id] = 'path'; stack.push(NIL);
      if (nullsSeen === 1) {
        r.step({
          lines: [LINE[side]], views: views(),
          html: `<p>${t}${F(v)} calls itself for ${v}'s ${side} child. But ${v} has no ${side} child: <code>root.${side}</code> is <code>${NIL}</code>, ${L('Java', 'Python')}'s word for "nothing here". The call ${F(NIL)} starts all the same, and ${F(v)} waits for it.</p>`,
        });
        stack.pop(); marks[id] = 'cur';
        r.step({
          lines: [LINE.base], views: views(),
          html: `<p>Inside ${F(NIL)}, the first line <code>${L('if (root == null) return null;', 'if root is None:')}</code> is true, so the call returns at once: there is nothing to swap. This is the <b>base case</b>: the situation in which the ${METHOD} does not call itself. Without it the calls would never stop.</p><p>${F(NIL)} has left the call stack and ${F(v)} is running again, on the line after the one where it waited.</p>`,
        });
      } else {
        r.step({
          lines: [LINE[side], LINE.base], views: views(),
          html: `<p>${t}${F(v)} calls itself for its ${side} child, but ${v} has no ${side} child, so <code>root</code> is <code>${NIL}</code> again. The base case: ${F(NIL)} returns at once and changes nothing.</p>`,
        });
        stack.pop(); marks[id] = 'cur'; popped = true;
      }
    }

    function invert(id, parent, side) {
      const n = nodes[id], v = n.val;
      const pv = parent == null ? null : nodes[parent].val;
      const leaf = n.left == null && n.right == null;
      const t0 = parent == null ? '' : lead(pv);
      const leafNote = leaf ? ` ${v} has no children, so its three swap lines exchange <code>${NIL}</code> with <code>${NIL}</code> and change nothing.` : '';
      stack.push(v); marks[id] = 'cur';
      if (parent == null) {
        r.step({
          lines: leaf ? [LINE.head, LINE.base, ...SWAP] : [LINE.head, LINE.base], views: views(),
          html: `<p>The first call gets <code>root</code> = ${v}. The picture writes that call as ${F(v)}, and it goes on the call stack.</p><p>Node ${v} is not <code>${NIL}</code> (it exists), so the call carries on to the next line.${leafNote}</p>`,
        });
      } else {
        marks[parent] = 'path';
        enters++;
        r.step({
          lines: leaf ? [LINE[side], LINE.head, LINE.base, ...SWAP] : [LINE[side], LINE.head, LINE.base], views: views(),
          html: enters === 1
            ? `<p>${t0}${F(pv)} reaches the line <code>${callLine(side)}</code>. Here the ${METHOD} calls itself, this time for ${pv}'s ${side} child, which is now <b>${v}</b>.</p><p>A new call ${F(v)} starts at the top of the ${METHOD} with its own <code>root</code> = ${v}, and goes on top of the call stack. ${F(pv)} is not finished: it <b>waits</b> on that line (purple) until ${F(v)} has completely finished, and then carries on from there.${leafNote}</p>`
            : `<p>${t0}${F(pv)} calls itself for its ${side} child, which is now <b>${v}</b>. ${F(v)} starts on top of the call stack and ${F(pv)} waits (purple) until it comes back.${leafNote}</p>`,
        });
      }

      if (!leaf) {
        const a = n.left, b = n.right;
        n.left = b; n.right = a;
        if (n.left == null) delete n.left;
        if (n.right == null) delete n.right;
        edgeMarks = {};
        if (a != null) edgeMarks[id + '>' + a] = 'cur';
        if (b != null) edgeMarks[id + '>' + b] = 'cur';
        swaps++;
        const calc = `<div class="calc">${v}.left: ${val(a)} → <b>${val(b)}</b> &nbsp; ${v}.right: ${val(b)} → <b>${val(a)}</b></div>`;
        const one = a == null || b == null;
        r.step({
          lines: SWAP, views: views(),
          html: swaps === 1
            ? `<p>${F(v)} swaps its two children in three lines. <code>tmp</code> remembers the left child ${val(a)}, so it is not lost when <code>root.left</code> is overwritten with ${val(b)}. Then <code>root.right</code> gets what <code>tmp</code> kept.</p>${calc}<p>${one ? `${v}'s only child, with everything below it, has moved to the other side.` : `Each child takes everything below it along, so two whole subtrees have changed sides.`} Inside ${one ? 'that subtree' : 'those subtrees'} nothing is mirrored yet, which is the job of the two calls that come next.</p>`
            : `<p>${F(v)} swaps its two children${one ? `. It has only one, so child ${val(a ?? b)} and everything below it move to the ${a == null ? 'left' : 'right'}, and the ${a == null ? 'right' : 'left'} side becomes empty` : `: ${val(b)} and ${val(a)} change sides and take everything below them along`}.</p>${calc}`,
        });
        edgeMarks = {};
      }

      for (const s of ['left', 'right']) {
        if (n[s] != null) invert(n[s], id, s); else nullCall(id, s);
      }

      if (parent == null) return;
      const t = lead(v);
      stack.pop(); marks[id] = 'done'; marks[parent] = 'cur';
      const quiet = ++returnsSeen[side] > 2;
      returns++;
      r.step({
        lines: [LINE.ret, LINE[side]], views: views(), routine: quiet,
        recap: `${FN}(${v}) finished and left the call stack; ${FN}(${pv}) carries on after its ${side} call`,
        html: returns === 1
          ? `<p>${t}${F(v)} reaches its last line, <code>${RET}</code>. It is finished: it leaves the call stack and hands its node ${v} back to the call under it. That caller does not use the value (only whoever made the very first call does). What matters is that everything under ${v} is now mirrored.</p><p>${F(pv)} wakes up (blue again) exactly where it waited, just after its ${side} call. Call, wait, come back: that is all recursion is.</p>`
          : `<p>${t}${F(v)} reaches <code>${RET}</code>, so it returns and leaves the call stack: everything under ${v} is mirrored. ${F(pv)} wakes up (blue again) exactly where it waited, just after its ${side} call.</p>`,
      });
      if (quiet) back = `${F(pv)} is running again: its ${side} call, ${F(v)}, has finished. `;
    }

    invert(0, null, null);
    const rootVal = nodes[0].val;
    const t = lead(rootVal);
    stack.pop(); marks[0] = 'done';
    const out = toList(nodes, NIL);
    r.step({
      lines: [LINE.ret], views: views(), done: true, answer: { label: 'Inverted', text: out },
      html: `<p>${t}${F(rootVal)}, the first call, reaches <code>${RET}</code> too, so the call stack is empty and the root ${rootVal} is handed back.</p><div class="calc">${toList(before, NIL)} → <b>${out}</b></div><p><span class="eq">The tree is the mirror image of the input.</span> Every node got exactly one call, and that call swapped the node's two children, so left and right have changed places at every level.</p>`,
    });
    return r.finish();
  }

  const idea = method => `Mirror a binary tree: every node's left and right children change places. Trying to work out the final position of each node by hand gets confusing quickly. Recursion makes it small: swap the two children of one node, then let the ${method} call itself to do the same inside each child's subtree.`;
  const insight = (fn, nil) => `${fn}(root):  <span class="k">${nil} → return (base case)</span>
  swap root.left and root.right   <span class="k">two whole subtrees change sides</span>
  ${fn}(root.left)           <span class="k">mirror the inside of one</span>
  ${fn}(root.right)          <span class="k">mirror the inside of the other</span>`;

  AlgoLab.register({
    id: 'invert-binary-tree',
    category: 'Trees',
    title: 'Invert Binary Tree',
    subtitle: 'Recursion: swap the two children, then do the same below',
    goal: 'Turn a tree into its mirror image by exchanging left and right at every node.',
    complexity: 'O(n) time · O(h) space, h = height of the tree',
    idea: both(idea('method'), idea('function')),
    insight: both(insight('invertTree', 'null'), insight('invert_tree', 'None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'LeetCode example', values: { tree: [4, 2, 7, 1, 3, 6, 9] } },
      { label: 'uneven', values: { tree: [1, 2, 3, 4, null, null, 5, 6] } },
      { label: 'left chain', values: { tree: [1, 2, null, 3] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call that is running now, and the links it has just swapped' },
      { tone: 'path', label: 'kept aside: a call waiting for a child\'s call to come back' },
      { tone: 'done', label: 'finished: this node\'s call has returned, everything below it is mirrored' },
    ],
    answerHint: 'The mirrored tree, level by level, appears when the first call returns',
    openAt: 4,
    build,
  });
})();
