/* Count good nodes: DFS that carries the largest value seen on the way down from the root. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int goodNodes(TreeNode root) {',
    '    return dfs(root, root.val);',
    '}',
    '',
    'static int dfs(TreeNode node, int maxSoFar) {',
    '    if (node == null) return 0;',
    '    int good = 0;',
    '    if (node.val >= maxSoFar) good = 1;',
    '    maxSoFar = Math.max(maxSoFar, node.val);',
    '    good += dfs(node.left, maxSoFar);',
    '    good += dfs(node.right, maxSoFar);',
    '    return good;',
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;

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
        const n = { id: nodes.length, label: String(v), val: v, parent: p.id, side };
        nodes.push(n); p[side] = n.id; q.push(n);
      }
    }
    return nodes;
  }

  function build({ tree }, L) {
    const MSF = L('maxSoFar', 'max_so_far');
    const nodes = toNodes(tree);
    const r = recorder(['Walk the tree']);
    const marks = {}, notes = {}, edgeMarks = {};
    let vars = { node: '–', [MSF]: '–', good: '–' }, hot = [], total = 0;
    let saidRec = false, saidNull = false, leafReturns = 0, firstBad = true, firstGood = true;

    const views = () => [
      { type: 'tree', wide: true, label: 'tree, with the largest value above each visited node written under it', root: 0, nodes, marks, notes, edgeMarks },
      { type: 'vars', items: vars, hot },
    ];
    const running = () => ({ label: 'Good nodes so far', text: total });

    /* the values from the root down to (and including) node id */
    const route = id => { const out = []; for (let k = id; k != null; k = nodes[k].parent) out.unshift(nodes[k].val); return out; };

    r.step({
      lines: [LN('static int goodNodes'), LN('dfs(root, root.val)')], views: views(),
      html: `<p>Goal: count the <b>good</b> nodes of this ${nodes.length}-node tree. A node is good when no node on the way down to it from the top node <b>${nodes[0].val}</b> (the root) holds a larger value.</p><p>Plan: re-walking the way from the root for every node repeats the same work again and again. Instead, walk the tree once and carry one number down with you: the largest value met so far. A node is good exactly when its value is at least that number.</p>`,
    });
    r.step({
      lines: [LN('static int goodNodes'), LN('dfs(root, root.val)')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. The text that will appear under a node, such as <code>max 3</code>, is the largest value above it, the number carried down to it, followed by ✓ if the node is good and ✗ if it is not. The chips show <code>node</code> (the node being checked), <code>${MSF}</code> (the carried number) and <code>good</code> (the count this node will report back). Green nodes are good, red nodes are not, and a purple node is waiting for its children to report.</p>`,
    });

    function dfs(id, max) {
      const n = nodes[id], isGood = n.val >= max, newMax = Math.max(max, n.val);
      const leaf = n.left == null && n.right == null;
      const p = n.parent != null ? nodes[n.parent] : null;
      if (p) edgeMarks[p.id + '>' + id] = 'cur';
      marks[id] = 'cur';
      notes[id] = `max ${max} ${isGood ? '✓' : '✗'}`;
      if (isGood) total++;
      vars = { node: n.val, [MSF]: max, good: isGood ? 1 : 0 }; hot = ['node', 'good'];
      const way = route(id);
      let why;
      if (!p) why = `<p>The root has nothing above it, so it is always good. The code starts <code>${MSF}</code> at the root's own value to make this check pass.</p>`;
      else if (isGood && firstGood) { why = `<p>The way down to this node is ${way.join(' → ')}, and nothing on it is larger than ${n.val}${n.val === max ? ` (an equal value is allowed, which is why the check is <code>&gt;=</code>)` : ''}. The carried number said so without looking back up.</p>`; firstGood = false; }
      else if (!isGood && firstBad) { why = `<p>The way down to this node is ${way.join(' → ')}, and ${max} on it is larger than ${n.val}, so ${n.val} is not good. It still has to pass the number on: its own children are judged against ${max} too.</p>`; firstBad = false; }
      else why = '';
      r.step({
        lines: [LN('static int dfs'), LN('node.val >= maxSoFar'), LN('Math.max')], views: views(), answer: running(),
        html: `<p>${p ? `Go ${n.side} from ${p.val} to node <b>${n.val}</b>, carrying <code>${MSF}</code> = ${max}.` : `Start at the root, node <b>${n.val}</b>, with <code>${MSF}</code> = ${max}.`}</p><div class="calc">${n.val} &gt;= ${max} ? ${isGood ? '<span class="eq">yes → good = 1</span>' : '<span class="no">no → good stays 0</span>'}</div><div class="calc">${MSF} = max(${max}, ${n.val}) = <b>${newMax}</b>${leaf ? '' : ' ← carried to its children'}</div>${why}`,
      });

      let got = { left: 0, right: 0 };
      if (!leaf) {
        marks[id] = 'path';
        if (!saidRec) {
          saidRec = true;
          vars = { node: n.val, [MSF]: newMax, good: isGood ? 1 : 0 }; hot = [MSF];
          r.step({
            lines: [LN('good += dfs(node.left')], views: views(), answer: running(),
            html: `<p>Now <code>dfs</code> calls itself on each child of ${n.val}. That is <b>recursion</b>: the ${L('method', 'function')} calls itself on a smaller piece and comes back here when that call finishes. Each call returns how many good nodes it found in its part of the tree, and ${n.val} adds those to its own <code>good</code>.</p><p>While ${n.val} waits for its children it is purple. The ✓ or ✗ under it remembers whether it was good.</p>`,
          });
        }
        for (const side of ['left', 'right']) {
          if (n[side] == null) continue;
          got[side] = dfs(n[side], newMax);
          edgeMarks[id + '>' + n[side]] = undefined;
        }
      }
      const mine = isGood ? 1 : 0, sum = mine + got.left + got.right;
      marks[id] = isGood ? 'match' : 'bad';
      vars = { node: n.val, [MSF]: newMax, good: sum }; hot = ['good'];
      const nullNote = saidNull ? '' : ` A missing child is <code>${L('null', 'None')}</code>, "nothing here". That is the <b>base case</b>, the call simple enough to answer straight away: it returns 0.`;
      const hasNull = n.left == null || n.right == null;
      if (hasNull) saidNull = true;
      const quiet = leaf && ++leafReturns > 2;
      r.step({
        lines: leaf ? [LN('node == null'), LN('return good')] : [LN('good += dfs(node.left'), LN('good += dfs(node.right'), LN('return good')],
        views: views(), answer: running(), routine: quiet, recap: `leaf ${n.val} reported ${sum} to its parent`,
        html: leaf
          ? `<p>${n.val} has no children, so both calls below it return 0.${nullNote} Node ${n.val} reports <b>${sum}</b> ${p ? `to ${p.val}` : 'as the answer'}. ${isGood ? 'It is good, so it turns green' : 'It is not good, so it turns red'}.</p>`
          : `<p>Back at <b>${n.val}</b>: ${n.left != null && n.right != null ? 'both children have reported' : `its ${n.left != null ? 'left' : 'right'} child has reported and the missing ${n.left != null ? 'right' : 'left'} child counts 0`}.${hasNull ? nullNote : ''}</p><div class="calc">good = ${mine} (itself) + ${got.left} (left) + ${got.right} (right) = <b>${sum}</b></div><p>${p ? `${n.val} reports ${sum} to ${p.val}` : `${n.val} is the root, so ${sum} is the answer`}. ${isGood ? `${n.val} itself is good, so it turns green` : `${n.val} itself is not good, so it turns red`}.</p>`,
      });
      return sum;
    }

    const ans = dfs(0, nodes[0].val);
    hot = [];
    r.step({
      lines: [LN('dfs(root, root.val)')], views: views(), done: true, answer: { label: 'Good nodes', text: ans },
      html: `<p><span class="eq">${ans} of the ${nodes.length} node${nodes.length > 1 ? 's are' : ' is'} good</span> (the green one${ans > 1 ? 's' : ''}). The count is correct because the number carried down to a node is the largest value above it, so one comparison per node answers the question, and every node was visited exactly once.</p>`,
    });
    return r.finish();
  }

  const insight = m => `node.val &gt;= ${m}  <span class="k">→ good node, count 1</span>
${m} = max(${m}, node.val)  <span class="k">→ passed to both children</span>
good nodes here = itself + left subtree + right subtree`;

  AlgoLab.register({
    id: 'count-good-nodes-in-binary-tree',
    category: 'Trees',
    title: 'Count Good Nodes In Binary Tree',
    subtitle: 'Carry the largest value so far down the tree',
    goal: 'Count the nodes that are at least as large as every node above them on the way from the top.',
    complexity: 'O(n) time · O(h) space, h = height of the tree',
    idea: 'A node is good when no node on the path from the root down to it has a larger value. Checking that path again for every node repeats work. Walk the tree once and hand each child the largest value seen so far; one comparison then decides each node.',
    insight: both(insight('maxSoFar'), insight('max_so_far')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'classic', values: { tree: [3, 1, 4, 3, null, 1, 5] } },
      { label: 'equal value counts', values: { tree: [3, 3, null, 4, 2] } },
      { label: 'only the root is good', values: { tree: [9, 7, 8, 5, 6, null, 2] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: node being checked (the blue line is the way down to it)' },
      { tone: 'match', label: 'accepted: a good node' },
      { tone: 'bad', label: 'rejected: a larger value sits above it' },
      { tone: 'path', label: 'kept aside: a call waiting for its children' },
      { label: 'text under a node = the largest value above it, then ✓ good or ✗ not good' },
    ],
    answerHint: 'The count grows as good nodes are found',
    openAt: 4,
    build,
  });
})();
