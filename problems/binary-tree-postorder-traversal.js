/* Binary Tree Postorder Traversal, recursive: left subtree, right subtree, the node itself last. */
(function () {
  const { recorder, both } = AlgoLab;

  /* ---- what makes this file postorder: names, the order of the three lines, and the wording ---- */
  const FN = 'postorder', METHOD = 'postorderTraversal', PY_METHOD = 'postorder_traversal', NAME = 'postorder';
  const ORDER = ['left', 'right', 'add'];
  const RULE = 'left, right, node';
  const DESCR = 'for every node, first everything in its left subtree, then everything in its right subtree, and the node itself last';
  const whyFirst = (v, hasLeft) => `Both of ${v}'s subtrees are already finished${hasLeft ? '' : ' (here there was nothing in them)'}, so ${v} is listed after everything below it: ${RULE}.`;
  const whyLater = v => `Both of its calls have come back, so everything below ${v} is already in the list and ${v} goes in now: ${RULE}.`;
  const FINAL_WHY = 'Every call added its own value only after both of its subtrees were completely listed, and every node got exactly one call.';
  /* ---- end of the postorder-specific part ---- */

  const BODY = { left: `    ${FN}(node.left, res);`, right: `    ${FN}(node.right, res);`, add: '    res.add(node.val);' };
  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    `static List<Integer> ${METHOD}(TreeNode root) {`,
    '    List<Integer> res = new ArrayList<>();',
    `    ${FN}(root, res);`,
    '    return res;',
    '}',
    '',
    `static void ${FN}(TreeNode node, List<Integer> res) {`,
    '    if (node == null) return;',
    ...ORDER.map(k => BODY[k]),
    '}',
  ];
  const LN = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LINE = { left: LN('node.left'), right: LN('node.right'), add: LN('res.add'), head: LN('static void'), base: LN('node == null') };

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

  const fmt = a => '[' + a.join(', ') + ']';
  const F = v => `<code>${FN}(${v})</code>`;

  function build({ tree }, L) {
    const nodes = toNodes(tree);
    const M = L(METHOD, PY_METHOD), NIL = L('null', 'None'), MW = L('method', 'function');
    const r = recorder(['Traverse']);
    const marks = {}, notes = {};
    const stack = [];            /* values of the nodes whose calls are open; 'null' for a call on a missing child */
    const res = [];
    let newest = null;           /* index in res written on this step */

    const views = () => [
      { type: 'tree', label: 'tree (#k under a node = it is the k-th value in the output)', root: 0, nodes, marks, notes },
      { type: 'array', kind: 'stack', label: 'call stack: calls that have started and not finished yet', items: stack.map(v => `${FN}(${v})`),
        marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), emptyText: '(empty)' },
      { type: 'array', label: 'res: the output list', items: res, marks: newest == null ? {} : { [newest]: 'cur' }, showIndex: false, emptyText: '(empty)' },
    ];
    const answer = () => ({ label: 'Postorder', text: fmt(res) });

    r.step({
      lines: [LN(METHOD), LN('new ArrayList')], views: views(),
      html: `<p>Goal: list the values of this ${nodes.length}-node tree in <b>${NAME}</b>: ${DESCR}. A subtree is a node together with everything below it; the top node <b>${nodes[0].val}</b> is called the root.</p><p>Plan: "list the left subtree" is the same job on a smaller tree, so the ${MW} does one node's own small part and <b>calls itself</b> for each child. A ${MW} that calls itself is called <b>recursion</b>. There is no slower way to beat here: every node is visited once.</p>`,
    });
    r.step({
      lines: [LN(METHOD), LN('new ArrayList')], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input. The <b>call stack</b> is the pile of calls to <code>${FN}</code> that have started and not finished: the newest call sits on top and is the one running (blue), and each call under it is waiting (purple) for the call above it to come back. <code>res</code> is the output list, which grows by one value at a time. A node turns grey when its call has finished.</p>`,
    });

    /* Pacing state */
    let enters = 0, adds = 0, nullsSeen = 0;
    const returnsSeen = { left: 0, right: 0 };
    let pend = [];               /* sides of the current node whose null call was folded into the next step's text */
    let popped = false;          /* the second null call was shown on the stack; the next step says it has returned */
    let back = '';               /* said by the next step when the return that led to it was a routine (hidden) step */

    const lead = v => {
      let t = back; back = '';
      if (popped) { t += `${F(NIL)} has returned. `; popped = false; }
      if (pend.length === 2) t += `${v} has no children, so both of its calls meet <code>${NIL}</code> and return at once. `;
      else if (pend.length === 1) t += `${v} has no ${pend[0]} child, so its ${pend[0]} call meets <code>${NIL}</code> and returns at once. `;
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
          html: `<p>${t}${F(v)} calls itself for ${v}'s ${side} child. But ${v} has no ${side} child: <code>node.${side}</code> is <code>${NIL}</code>, ${L('Java', 'Python')}'s word for "nothing here". The call ${F(NIL)} starts all the same, and ${F(v)} waits for it.</p>`,
        });
        stack.pop(); marks[id] = 'cur';
        r.step({
          lines: [LINE.base], views: views(),
          html: `<p>Inside ${F(NIL)}, ${L('the first line <code>if (node == null) return;</code> is true', 'the first check <code>if node is None:</code> is true')}, so the call returns at once and adds nothing. This is the <b>base case</b>: the situation in which the ${MW} does not call itself. Without it the calls would never stop.</p><p>${F(NIL)} has left the call stack and ${F(v)} is running again, on the line after the one where it waited.</p>`,
        });
      } else {
        r.step({
          lines: [LINE[side], LINE.base], views: views(),
          html: `<p>${t}${F(v)} calls itself for its ${side} child, but ${v} has no ${side} child, so <code>node</code> is <code>${NIL}</code> again. The base case: ${F(NIL)} returns at once and adds nothing.</p>`,
        });
        stack.pop(); marks[id] = 'cur'; popped = true;
      }
    }

    function visit(id, parent, side) {
      const n = nodes[id], v = n.val;
      const pv = parent == null ? null : nodes[parent].val;
      const t0 = parent == null ? '' : lead(pv);
      stack.push(v); marks[id] = 'cur';
      if (parent == null) {
        r.step({
          lines: [LN(`${FN}(root, res)`), LINE.head, LINE.base], views: views(),
          html: `<p><code>${M}</code> makes the empty list <code>res</code> and makes the first call, with <code>node</code> = the root ${v}. The picture writes that call as ${F(v)}, and it goes on the call stack.</p><p>Node ${v} is not <code>${NIL}</code> (it exists), so the call carries on to the next line.</p>`,
        });
      } else {
        marks[parent] = 'path';
        enters++;
        r.step({
          lines: [LINE[side], LINE.head, LINE.base], views: views(),
          html: enters === 1
            ? `<p>${t0}${F(pv)} reaches the line <code>${L(BODY[side].trim(), `${FN}(node.${side}, res)`)}</code>. Here the ${MW} calls itself, this time for ${pv}'s ${side} child, <b>${v}</b>.</p><p>A new call ${F(v)} starts at the top of the ${MW} with its own <code>node</code> = ${v}, and goes on top of the call stack. ${F(pv)} is not finished: it <b>waits</b> on that line (purple) until ${F(v)} has completely finished, and then carries on from there.</p>`
            : `<p>${t0}${F(pv)} calls itself for its ${side} child <b>${v}</b>. ${F(v)} starts on top of the call stack with <code>node</code> = ${v}, which is not <code>${NIL}</code>, and ${F(pv)} waits (purple) until it comes back.</p>`,
        });
      }

      for (const what of ORDER) {
        if (what !== 'add') {
          if (n[what] != null) visit(n[what], id, what); else nullCall(id, what);
          continue;
        }
        const t = lead(v);
        res.push(v); newest = res.length - 1; notes[id] = '#' + res.length;
        adds++;
        r.step({
          lines: [LINE.add], views: views(), answer: answer(),
          html: adds === 1
            ? `<p>${t}${F(v)} runs <code>${L('res.add(node.val)', 'res.append(node.val)')}</code>: it writes its own value at the end of the output list.</p><div class="calc">res = <b>${fmt(res)}</b></div><p>${whyFirst(v, n.left != null)}</p>`
            : `<p>${t}${F(v)} adds its own value to the list. ${whyLater(v)}</p><div class="calc">res = <b>${fmt(res)}</b></div>`,
        });
        newest = null;
      }

      if (parent == null) return;
      const t = lead(v);
      stack.pop(); marks[id] = 'done'; marks[parent] = 'cur';
      const k = ++returnsSeen[side], quiet = k > 2;
      r.step({
        lines: [LINE[side]], views: views(), routine: quiet,
        recap: `${FN}(${v}) finished and left the call stack; ${FN}(${pv}) carries on after its ${side} call`,
        html: returnsSeen.left + returnsSeen.right === 1
          ? `<p>${t}${F(v)} has no lines left, so it is finished. It returns: it leaves the call stack and hands control back to the call under it. It hands back no value (${L('<code>void</code> means "returns nothing"', 'the <code>-&gt; None</code> at the end of its first line means "returns nothing"')}); its work was what it added to <code>res</code>.</p><p>${F(pv)} wakes up (blue again) exactly where it waited, just after its ${side} call. Call, wait, come back: that is all recursion is.</p>`
          : `<p>${t}${F(v)} has no lines left, so it returns and leaves the call stack. ${F(pv)} wakes up (blue again) exactly where it waited, just after its ${side} call.</p>`,
      });
      if (quiet) back = `${F(pv)} is running again: its ${side} call, ${F(v)}, has finished. `;
    }

    visit(0, null, null);
    const rootVal = nodes[0].val;
    const t = lead(rootVal);
    stack.pop(); marks[0] = 'done';
    r.step({
      lines: [LN('return res')], views: views(), done: true, answer: answer(),
      html: `<p>${t}${F(rootVal)}, the first call, has no lines left either, so the call stack is empty. Back in <code>${M}</code>: return <code>res</code>.</p><div class="calc">${fmt(res)}</div><p><span class="eq">This is the tree listed in ${NAME}.</span> ${FINAL_WHY}</p>`,
    });
    return r.finish();
  }

  const idea = fn => `Return the values of a binary tree in postorder: for every node, its left subtree first, then its right subtree, and the node itself last. There is nothing to speed up, because every node must be listed once. The point is how short the code gets when the ${fn} calls itself for each child (recursion), and how the call stack remembers where each waiting call has to carry on.`;
  const insight = (nil, add) => `${FN}(node):  <span class="k">${nil} → return (base case)</span>
  ${FN}(node.left)    <span class="k">wait until the whole left subtree is listed</span>
  ${FN}(node.right)   <span class="k">wait until the whole right subtree is listed</span>
  ${add}     <span class="k">the node itself last</span>`;

  AlgoLab.register({
    id: 'binary-tree-postorder-traversal',
    category: 'Trees',
    title: 'Binary Tree Postorder Traversal',
    subtitle: 'Recursion: left subtree, right subtree, the node last',
    goal: 'List every value of a tree so that each node comes after everything below it, with its left side before its right side.',
    complexity: 'O(n) time · O(h) space, h = height of the tree',
    idea: both(idea('method'), idea('function')),
    insight: both(insight('null', 'res.add(node.val)   '), insight('None', 'res.append(node.val)')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'balanced', values: { tree: [4, 2, 6, 1, 3, 5, 7] } },
      { label: 'LeetCode example', values: { tree: [1, null, 2, 3] } },
      { label: 'uneven, 9 nodes', values: { tree: [1, 2, 3, 4, 5, null, 8, null, null, 6, 7, 9] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call that is running now (top of the call stack)' },
      { tone: 'path', label: 'kept aside: a call waiting for a child\'s call to come back' },
      { tone: 'done', label: 'finished: this node\'s call has returned' },
      { label: '#k under a node = k-th value in the output' },
    ],
    answerHint: 'The list grows here as each call adds its value',
    openAt: 3,
    build,
  });
})();
