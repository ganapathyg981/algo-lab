/* Delete a node from a BST: find it, then handle no child / one child / two children (in-order successor). */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static TreeNode deleteNode(TreeNode root, int key) {',
    '    if (root == null) return null;',
    '    if (key < root.val) {',
    '        root.left = deleteNode(root.left, key);',
    '    } else if (key > root.val) {',
    '        root.right = deleteNode(root.right, key);',
    '    } else {',
    '        if (root.left == null) return root.right;',
    '        if (root.right == null) return root.left;',
    '        TreeNode succ = root.right;',
    '        while (succ.left != null) succ = succ.left;',
    '        root.val = succ.val;',
    '        root.right = deleteNode(root.right, succ.val);',
    '    }',
    '    return root;',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;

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

  function build({ tree, key }, L) {
    const NIL = L('null', 'None'), FN = L('deleteNode', 'delete_node'), METHOD = L('method', 'function');
    const nodes = toNodes(tree);
    const target = key;
    const r = recorder(['Find the node', 'Remove it']);
    let marks = {}, edgeMarks = {};
    let root = 0, vars = { key, root: '–', succ: '–' }, hot = [];
    let saidRec = false, compares = 0, sameLinks = 0;
    let outcome = null;   /* how the target left the tree, for the last step */

    const views = () => [
      { type: 'tree', label: 'tree', root, nodes: nodes.filter(n => !n.gone), marks, edgeMarks, emptyText: `(empty tree: root is ${NIL})` },
      { type: 'vars', items: vars, hot },
    ];

    /* The tree as LeetCode prints it: level by level, null (None in Python) for a missing child, trailing ones dropped. */
    function serial() {
      if (root == null) return '[]';
      const out = [], q = [root];
      while (q.length) {
        const id = q.shift();
        if (id == null) { out.push(NIL); continue; }
        out.push(nodes[id].val); q.push(nodes[id].left ?? null, nodes[id].right ?? null);
      }
      while (out[out.length - 1] === NIL) out.pop();
      return '[' + out.join(', ') + ']';
    }

    r.step({
      phase: 0, lines: [ln('static TreeNode')], views: views(),
      html: `<p>Goal: remove the value <b>${key}</b> from this binary search tree (BST) and keep it a BST. In a BST every node has only smaller values below it on the left and only larger values below it on the right.</p><p>Plan: find ${key} by comparing from the top node <b>${nodes[0].val}</b> (the root): smaller goes left, larger goes right. Then repair the hole. A node with no child simply disappears, a node with one child is replaced by that child, and a node with two children takes over the next larger value in the tree.</p>`,
    });
    r.step({
      lines: [ln('static TreeNode')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input, and it changes shape when the node is removed. The chips show <code>key</code> (the value this call is looking for), <code>root</code> (the node the code is standing on; in the code it means "the top of the part of the tree this call was given") and <code>succ</code>, used only in the two-children case. A blue node is the one being worked on, amber is a node being looked at, and a purple node is waiting for an answer from further down.</p>`,
    });

    /* Store what the call below returned; the picture changes here when the link changes. */
    function relink(id, side, child, res, k) {
      const n = nodes[id];
      n[side] = res ?? undefined;
      const changed = res !== child;
      if (changed && child != null) { nodes[child].gone = true; delete marks[child]; delete edgeMarks[id + '>' + child]; }
      if (res != null) { delete marks[res]; edgeMarks[id + '>' + res] = 'match'; }
      marks[id] = 'done';
      vars = { key: k, root: n.val, succ: '–' }; hot = ['root'];
      const gone = child != null ? nodes[child].val : null;
      const quiet = !changed && child != null && ++sameLinks > 2;
      let html;
      if (changed) {
        html = `<p>Back in the call at <b>${n.val}</b>, which was waiting. It stores what came back as its ${side} child: ${res == null ? `<code>${NIL}</code>, nothing` : `node ${nodes[res].val}`}.</p><p><span class="eq">Nothing in the tree points to the ${k !== target ? 'old copy of' : 'old node'} ${gone} any more, so it is deleted.</span> ${res == null ? '' : `${nodes[res].val} moved up one level and brought everything below it along. `}Then <code>return root</code> hands ${n.val} itself back to its caller.</p>`;
      } else if (child == null) {
        html = `<p>Back in the call at <b>${n.val}</b>. Its ${side} side was empty before and <code>${NIL}</code> came back, so nothing changes. ${n.val} returns itself.</p>`;
      } else {
        html = `<p>Back in the call at <b>${n.val}</b>, which was waiting. What came back is ${nodes[res].renamed ? `the same ${side} child as before, the node that now holds ${nodes[res].val}` : `node ${nodes[res].val}, the ${side} child it already had`}, so storing it changes nothing. ${n.val} returns itself in the same way.</p>`;
      }
      r.step({
        lines: [side === 'left' ? ln('root.left = deleteNode') : (n.val === k ? ln('root.right = deleteNode(root.right, succ.val)') : ln('root.right = deleteNode(root.right, key)')), ln('    return root;')],
        views: views(), routine: quiet, recap: quiet ? `${n.val} kept its ${side} child ${nodes[res].val} and returned itself` : undefined, html,
      });
    }

    function del(id, k, second) {
      if (id == null) {
        vars = { key: k, root: NIL, succ: '–' }; hot = ['root'];
        outcome = { kind: 'missing' };
        r.step({
          lines: [ln('root == null')], views: views(),
          html: `<p>There is no node here: this call was given <code>${NIL}</code>, which means "nothing". The walk followed the only route where ${k} could be and ran off the tree, so <span class="no">${k} is not in the tree</span>. This is the <b>base case</b>, the situation simple enough to answer without calling again: return <code>${NIL}</code>.</p>`,
        });
        return null;
      }
      const n = nodes[id];
      vars = { key: k, root: n.val, succ: '–' }; hot = ['root'];
      marks[id] = 'cur';
      if (k !== n.val) {
        const goLeft = k < n.val, side = goLeft ? 'left' : 'right', child = n[side];
        const rec = saidRec ? '' : `<p>The code now calls <code>${FN}</code> again on the ${side} child. That is <b>recursion</b>: the ${METHOD} calls itself on a smaller piece and comes back here when that call finishes. Until then this call waits, and its node turns purple.</p>`;
        saidRec = true;
        const quiet = ++compares > 4;
        r.step({
          lines: goLeft ? [ln('key < root.val'), ln('root.left = deleteNode')] : [ln('key > root.val'), ln('root.right = deleteNode(root.right, key)')], views: views(),
          routine: quiet, recap: `${k} ${goLeft ? '<' : '>'} ${n.val}: went ${side}`,
          html: `<p>${second ? `Looking for the old copy of ${k}. ` : ''}Compare ${k} with node <b>${n.val}</b>.</p><div class="calc">${k} ${goLeft ? '&lt;' : '&gt;'} ${n.val} → go ${side}</div><p>${goLeft ? `Smaller values live on the left of ${n.val}` : `Larger values live on the right of ${n.val}`}, so if ${k} is in the tree it is ${child != null ? `in the part that starts at ${nodes[child].val}` : `on the ${side}, where there is no node at all`}.</p>${rec}`,
        });
        marks[id] = 'path';
        if (child != null) edgeMarks[id + '>' + child] = 'cur';
        const res = del(child ?? null, k, second);
        relink(id, side, child ?? null, res, k);
        return id;
      }

      /* found */
      if (n.left == null || n.right == null) {
        const useRight = n.left == null;
        const up = (useRight ? n.right : n.left) ?? null;
        if (up != null) marks[up] = 'read';
        const leaf = n.left == null && n.right == null;
        if (!second) outcome = { kind: leaf ? 'leaf' : 'one', up };
        r.step({
          phase: 1, lines: useRight ? [ln('root.left == null')] : [ln('root.left == null'), ln('root.right == null')], views: views(),
          html: `<p>${second ? `Found the old copy of <b>${k}</b>. It has no left child, because the walk to it went left until there was none.` : `${k} equals ${n.val}: <b>this is the node to delete</b>.`} ${leaf
            ? `${second ? 'It has no right child either' : 'It has no children'}, so nothing needs saving. The first check, "no left child", is true, so the code returns the right child, and that is <code>${NIL}</code>: nothing.`
            : useRight
              ? `${second ? 'The' : 'It has no left child, so the'} code returns its right child, <b>${nodes[up].val}</b> (amber).`
              : `It has a left child but no right child, so the code returns its left child, <b>${nodes[up].val}</b> (amber).`}</p><p>${id === root && !second ? 'This is the top call, so what it returns becomes the new root.' : `The waiting caller will store ${up == null ? 'that nothing' : nodes[up].val} in place of ${n.val}${up == null ? '' : `. Everything below ${nodes[up].val} is on the correct side already, because it was on that side of ${n.val}`}.`}</p>`,
        });
        return up;
      }

      outcome = { kind: 'two', old: k };
      r.step({
        phase: 1, lines: [ln('root.left == null'), ln('root.right == null')], views: views(),
        html: `<p>${k} equals ${n.val}: <b>this is the node to delete</b>. It has two children, ${nodes[n.left].val} and ${nodes[n.right].val}. Handing one of them up to the caller would leave no place for the other, so neither shortcut applies.</p><p>Instead the node stays where it is and only its <i>value</i> is replaced. The replacement must be larger than everything on the left and smaller than everything else on the right. The value that comes right after ${k} in sorted order does exactly that. It is called the <b>in-order successor</b>.</p>`,
      });
      let s = n.right;
      marks[s] = 'read';
      vars = { key: k, root: n.val, succ: nodes[s].val }; hot = ['succ'];
      r.step({
        lines: [ln('succ = root.right')], views: views(),
        html: `<p>Where is the next larger value? Everything larger than ${k} that sits below it is in its right part, so step right once, to <b>${nodes[s].val}</b>. The smallest value in that part is the successor.</p>`,
      });
      let walked = 0;
      while (nodes[s].left != null) {
        delete marks[s];
        s = nodes[s].left; marks[s] = 'read'; walked++;
        vars = { key: k, root: n.val, succ: nodes[s].val }; hot = ['succ'];
        r.step({
          lines: [ln('while (succ.left')], views: views(), routine: walked > 2, recap: `succ moved left to ${nodes[s].val}`,
          html: `<p>Smaller values are always on the left, so keep going left: <code>succ</code> moves to <b>${nodes[s].val}</b>.</p>`,
        });
      }
      const sv = nodes[s].val, oldRight = n.right;
      n.val = sv; n.label = String(sv); n.renamed = true;
      outcome.succ = sv;
      vars = { key: k, root: sv, succ: sv }; hot = ['root'];
      r.step({
        lines: [ln('while (succ.left'), ln('root.val = succ.val')], views: views(),
        html: `<p>${sv} has no left child, so nothing in the right part is smaller: <b>${sv} is the in-order successor of ${k}</b>.</p><div class="calc">root.val = succ.val: ${k} → <b>${sv}</b></div><p>The blue node now holds ${sv}, and ${k} is gone from the tree. But ${sv} appears twice: here and in its old place (amber). The old copy must go.</p>`,
      });
      delete marks[s];
      marks[id] = 'path'; edgeMarks[id + '>' + oldRight] = 'cur';
      vars = { key: sv, root: nodes[oldRight].val, succ: '–' }; hot = ['key'];
      r.step({
        lines: [ln('root.right = deleteNode(root.right, succ.val)')], views: views(),
        html: `<p>To remove the old copy, the ${METHOD} calls itself once more: delete <b>${sv}</b> from the right part, which starts at ${nodes[oldRight].val}. The <code>key</code> chip is now ${sv}. The node that received the new value waits (purple).</p><p>This second delete is always an easy case: the successor has no left child, so it has at most one child.</p>`,
      });
      const res = del(oldRight, sv, true);
      relink(id, 'right', oldRight, res, sv);
      return id;
    }

    const oldRoot = root;
    const res = del(root, key, false);
    if (res !== oldRoot) { nodes[oldRoot].gone = true; root = res; }
    marks = {}; edgeMarks = {}; hot = [];
    vars = { key, root: root == null ? NIL : nodes[root].val, succ: '–' };
    const tail = `<div class="calc">${serial()}</div>`;
    let html;
    if (outcome.kind === 'missing') {
      html = `<p><span class="no">${key} was not in the tree, so nothing was removed.</span> The walk followed the one route where ${key} could be and found an empty spot, which proves it is nowhere else. The tree is returned unchanged.</p>${tail}`;
    } else {
      const why = outcome.kind === 'leaf' ? `${key} had no children, so removing it could not disturb any other node`
        : outcome.kind === 'one' ? `its only child ${nodes[outcome.up].val} took its place, and that child's whole part was already on the correct side of every node above`
        : `its place was taken by ${outcome.succ}, the next value in sorted order, which is larger than everything on its left and smaller than everything else on its right`;
      html = `<p><span class="eq">${key} is deleted${res !== oldRoot ? (root == null ? ' and the tree is now empty' : ` and ${nodes[root].val} is the new root`) : ''}.</span> The tree is still a BST because ${why}.</p>${tail}`;
    }
    r.step({
      lines: [ln('    return root;')], views: views(), done: true,
      answer: { label: outcome.kind === 'missing' ? 'Tree (unchanged)' : 'Tree after delete', text: serial() }, html,
    });
    return r.finish();
  }

  const insight = nil => `no left child    <span class="k">→ return root.right (may be ${nil})</span>
no right child   <span class="k">→ return root.left</span>
two children     <span class="k">→ copy the in-order successor's value here,</span>
                 <span class="k">  then delete that value from the right subtree</span>`;

  AlgoLab.register({
    id: 'delete-node-in-a-bst',
    category: 'Trees',
    title: 'Delete Node in a BST',
    subtitle: 'Find it, then no child, one child or two children',
    goal: 'Remove one number from a sorted tree so that smaller values stay on the left and larger values stay on the right.',
    complexity: 'O(h) time · O(h) space, h = height of the tree',
    idea: 'Remove a value from a binary search tree and keep it valid. Rebuilding the tree from the remaining values would touch every node. Instead, find the node by comparing, then repair only that spot: a node with at most one child is replaced by that child (or by nothing), and a node with two children takes the value of its in-order successor, the smallest value in its right subtree, whose old node is then removed.',
    insight: both(insight('null'), insight('None')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'key', label: 'key (value to delete)', type: 'int', lo: -99, hi: 99, value: 3 },
    ],
    presets: [
      { label: 'two children', values: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], key: 3 } },
      { label: 'one child', values: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], key: 10 } },
      { label: 'leaf', values: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], key: 4 } },
      { label: 'key not in tree', values: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], key: 5 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being compared, or the node to delete (a blue line leads to where the walk goes next)' },
      { tone: 'read', label: 'looking at: the child handed up, or the successor being searched for' },
      { tone: 'match', label: 'accepted: a link stored after the call below returned' },
      { tone: 'path', label: 'kept aside: a call waiting for the call below it' },
      { tone: 'done', label: 'finished: this call has returned' },
    ],
    answerHint: 'The tree, level by level, appears when the delete finishes',
    openAt: 4,
    build,
  });
})();
