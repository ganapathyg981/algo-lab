/* Maximum Depth of Binary Tree, recursive: 1 + the deeper of the two subtrees. */
(function () {
  const { recorder, both } = AlgoLab;

  const FN = 'maxDepth';
  const CODE = [
    '// TreeNode has int val, TreeNode left, TreeNode right',
    'static int maxDepth(TreeNode root) {',
    '    if (root == null) return 0;',
    '    int left = maxDepth(root.left);',
    '    int right = maxDepth(root.right);',
    '    return 1 + Math.max(left, right);',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LINE = { left: ln('int left'), right: ln('int right'), head: ln('static int'), base: ln('root == null'), ret: ln('Math.max') };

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

  function build({ tree }, L) {
    const FN = L('maxDepth', 'max_depth'), NIL = L('null', 'None'), METHOD = L('method', 'function');
    const F = v => `<code>${FN}(${v})</code>`;
    const callLine = side => L(`int ${side} = maxDepth(root.${side});`, `${side} = max_depth(root.${side})`);
    const nodes = toNodes(tree);
    const r = recorder(['Measure']);
    const marks = {}, notes = {};
    const stack = [];            /* open calls: { v, left, right }; v is null (None in Python) for a call on a missing child */
    let hot = [];

    const views = () => {
      const top = stack[stack.length - 1];
      const show = x => x == null ? '–' : x;
      return [
        { type: 'tree', label: 'tree (number under a node = the depth its call returned)', root: 0, nodes, marks, notes },
        { type: 'array', kind: 'stack', label: 'call stack: calls that have started and not finished yet', items: stack.map(f => `${FN}(${f.v})`),
          marks: Object.fromEntries(stack.map((_, k) => [k, k === stack.length - 1 ? 'cur' : 'path'])), emptyText: '(empty)' },
        { type: 'vars', label: 'variables of the running call', items: { root: top ? top.v : '–', left: show(top && top.left), right: show(top && top.right) }, hot },
      ];
    };

    r.step({
      lines: [LINE.head], views: views(),
      html: `<p>Goal: find the maximum depth of this ${nodes.length}-node tree: the number of nodes on the longest way down from the top node <b>${nodes[0].val}</b> (the root) to a leaf, which is a node with no children.</p><p>Plan: the depth of a tree is 1 for its root plus the depth of its deeper side. "The depth of a side" is the same question about a smaller tree, so the ${METHOD} <b>calls itself</b> for each child, waits for the answer, and then adds 1. A ${METHOD} that calls itself is called <b>recursion</b>. Every node is looked at once, so there is no slower way to beat.</p>`,
    });
    r.step({
      lines: [LINE.head], views: views(),
      html: `<p>Reading the picture: the <b>tree</b> is the input, and the number that appears under a node is the depth its call handed back. The <b>call stack</b> is the pile of calls to <code>${FN}</code> that have started and not finished: the newest call is on top and running (blue), and each call under it is waiting (purple) for an answer from the call above it. The chips show the running call's own <code>root</code>, <code>left</code> and <code>right</code>; every call has its own set. A node turns grey when its call has finished.</p>`,
    });

    /* Pacing state */
    let enters = 0, computes = 0, nullsSeen = 0, returns = 0;
    const returnsSeen = { left: 0, right: 0 };
    let pend = [], popped = null, back = '';

    const lead = v => {
      let t = back; back = '';
      if (popped) { t += `${F(NIL)} has returned 0, so <code>${popped}</code> = 0. `; popped = null; }
      if (pend.length === 2) t += `${v} has no children, so both of its calls meet <code>${NIL}</code> and return 0 at once: <code>left</code> = 0 and <code>right</code> = 0. `;
      else if (pend.length === 1) t += `${v} has no ${pend[0]} child, so its ${pend[0]} call meets <code>${NIL}</code> and returns 0 at once: <code>${pend[0]}</code> = 0. `;
      pend = [];
      return t;
    };

    function nullCall(id, side, frame) {
      const v = nodes[id].val;
      nullsSeen++;
      if (nullsSeen > 2) { pend.push(side); frame[side] = 0; return; }
      const t = lead(v);
      marks[id] = 'path'; stack.push({ v: NIL }); hot = ['root'];
      if (nullsSeen === 1) {
        r.step({
          lines: [LINE[side]], views: views(),
          html: `<p>${t}${F(v)} calls itself for ${v}'s ${side} child. But ${v} has no ${side} child: <code>root.${side}</code> is <code>${NIL}</code>, ${L('Java', 'Python')}'s word for "nothing here". The call ${F(NIL)} starts all the same, and ${F(v)} waits for its answer.</p>`,
        });
        stack.pop(); marks[id] = 'cur'; frame[side] = 0; hot = [side];
        r.step({
          lines: [LINE.base, LINE[side]], views: views(),
          html: `<p>Inside ${F(NIL)}, the first line <code>${L('if (root == null) return 0;', 'if root is None:')}</code> is true: an empty tree has no nodes, so its depth is 0${L('', ' and the call returns 0')}. This is the <b>base case</b>: the situation in which the ${METHOD} answers directly and does not call itself. Without it the calls would never stop.</p><p>${F(NIL)} has left the call stack. ${F(v)} is running again and stores the answer.</p><div class="calc">${side} = <b>0</b></div>`,
        });
      } else {
        r.step({
          lines: [LINE[side], LINE.base], views: views(),
          html: `<p>${t}${F(v)} calls itself for its ${side} child, but ${v} has no ${side} child, so <code>root</code> is <code>${NIL}</code> again. The base case: ${F(NIL)} returns 0 at once.</p>`,
        });
        stack.pop(); marks[id] = 'cur'; frame[side] = 0; popped = side;
      }
      hot = [];
    }

    function depth(id, parent, side) {
      const n = nodes[id], v = n.val;
      const pv = parent == null ? null : nodes[parent].val;
      const t0 = parent == null ? '' : lead(pv);
      const frame = { v };
      stack.push(frame); marks[id] = 'cur'; hot = ['root'];
      if (parent == null) {
        r.step({
          lines: [LINE.head, LINE.base], views: views(),
          html: `<p>The first call gets <code>root</code> = ${v}. The picture writes that call as ${F(v)}, and it goes on the call stack.</p><p>Node ${v} is not <code>${NIL}</code> (it exists), so the call carries on to the next line.</p>`,
        });
      } else {
        marks[parent] = 'path';
        enters++;
        r.step({
          lines: [LINE[side], LINE.head, LINE.base], views: views(),
          html: enters === 1
            ? `<p>${t0}${F(pv)} reaches the line <code>${callLine(side)}</code>. Here the ${METHOD} calls itself, this time for ${pv}'s ${side} child, <b>${v}</b>.</p><p>A new call ${F(v)} starts at the top of the ${METHOD} with its own <code>root</code> = ${v}, and goes on top of the call stack. ${F(pv)} is not finished: it <b>waits</b> on that line (purple) for the answer, and will store it in <code>${side}</code> when it arrives.</p>`
            : `<p>${t0}${F(pv)} calls itself for its ${side} child <b>${v}</b> and waits (purple) for the answer, which will go into its <code>${side}</code>. ${F(v)} starts on top of the call stack.</p>`,
        });
      }
      hot = [];

      for (const s of ['left', 'right']) {
        if (n[s] != null) frame[s] = depth(n[s], id, s); else nullCall(id, s, frame);
      }

      const t = lead(v);
      const d = 1 + Math.max(frame.left, frame.right);
      notes[id] = String(d);
      computes++;
      hot = ['left', 'right'];
      const calc = `<div class="calc">1 + max(${frame.left}, ${frame.right}) = 1 + ${Math.max(frame.left, frame.right)} = <b>${d}</b></div>`;
      r.step({
        lines: [LINE.ret], views: views(), answer: parent == null ? { label: 'Maximum depth', text: d } : undefined,
        html: computes === 1
          ? `<p>${t}${F(v)} has both answers, so it can work out its own. The longest way down from ${v} is ${v} itself (that is the 1) plus the longer of its two sides. <code>${L('Math.max(a, b)', 'max(a, b)')}</code> gives the larger of two numbers.</p>${calc}<p>The depth of the subtree that starts at ${v} is ${d}.</p>`
          : `<p>${t}${F(v)} has both answers: ${frame.left} from the left and ${frame.right} from the right. Count ${v} itself and add the ${frame.left === frame.right ? 'larger side (they are equal)' : `deeper side, the ${frame.left > frame.right ? 'left' : 'right'}`}.</p>${calc}`,
      });
      hot = [];
      if (parent == null) return d;

      stack.pop(); marks[id] = 'done'; marks[parent] = 'cur';
      stack[stack.length - 1][side] = d; hot = [side];
      const quiet = ++returnsSeen[side] > 2;
      returns++;
      r.step({
        lines: [LINE[side]], views: views(), routine: quiet,
        recap: `${FN}(${v}) returned ${d} and left the call stack; ${FN}(${pv}) stored it: ${side} = ${d}`,
        html: returns === 1
          ? `<p>${F(v)} returns ${d}. It is finished: it leaves the call stack and hands the number ${d} back to the call under it.</p><p>${F(pv)} wakes up (blue again) exactly where it waited and stores the answer. The chips now show the variables of ${F(pv)}.</p><div class="calc">${side} = <b>${d}</b></div><p>Call, wait for the answer, carry on with it: that is all recursion is.</p>`
          : `<p>${F(v)} returns ${d} and leaves the call stack. ${F(pv)} wakes up (blue again) exactly where it waited and stores the answer.</p><div class="calc">${side} = <b>${d}</b></div>`,
      });
      hot = [];
      if (quiet) back = `${F(pv)} is running again: its ${side} call, ${F(v)}, returned ${d}, so <code>${side}</code> = ${d}. `;
      return d;
    }

    const ans = depth(0, null, null);
    stack.pop();
    /* one longest way down, picked the way max would see it (left on a tie) */
    const dep = id => id == null ? 0 : +notes[id];
    const way = [];
    for (let id = 0; id != null; id = dep(nodes[id].left) >= dep(nodes[id].right) ? nodes[id].left : nodes[id].right) way.push(id);
    nodes.forEach(n => { marks[n.id] = 'done'; });
    way.forEach(id => { marks[id] = 'match'; });
    r.step({
      lines: [LINE.ret], views: views(), done: true, answer: { label: 'Maximum depth', text: ans },
      html: `<p>${F(nodes[0].val)}, the first call, returns ${ans}, and the call stack is empty.</p><div class="calc">longest way down: ${way.map(id => nodes[id].val).join(' → ')} &nbsp; (${ans} node${ans === 1 ? '' : 's'})</div><p><span class="eq">The maximum depth is ${ans}.</span> Every call answered 1 plus its deeper side, so the root's answer counts exactly the nodes on a longest way down, shown in green.</p>`,
    });
    return r.finish();
  }

  const insight = (base, fn) => `${base}                    <span class="k">base case: an empty tree</span>
${fn}(root) = 1 + max(left, right)${fn === 'maxDepth' ? '  ' : ' '}<span class="k">the node itself + its deeper side</span>
<span class="k">left, right = the answers of the two calls it waited for</span>`;

  AlgoLab.register({
    id: 'maximum-depth-of-binary-tree',
    category: 'Trees',
    title: 'Maximum Depth of Binary Tree',
    subtitle: 'Recursion: 1 + the deeper of the two sides',
    goal: 'Count the nodes on the longest way down from the top of a tree to a node with no children.',
    complexity: 'O(n) time · O(h) space, h = height of the tree',
    idea: 'Find how many nodes lie on the longest path from the root down to a leaf. Following every path separately would walk the top of the tree again and again. Recursion asks each child one question, "how deep is your side?", waits for the two answers, and replies with 1 plus the larger one.',
    insight: both(insight('maxDepth(null) = 0 ', 'maxDepth'), insight('max_depth(None) = 0', 'max_depth')),
    code: { lang: 'Java', lines: CODE },
    inputs: [],
    presets: [
      { label: 'LeetCode example', values: { tree: [3, 9, 20, null, null, 15, 7] } },
      { label: 'lopsided', values: { tree: [1, 2, 3, 4, null, null, null, 5] } },
      { label: 'right chain', values: { tree: [1, null, 2, null, 3] } },
      { label: 'single node', values: { tree: [1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call that is running now (top of the call stack)' },
      { tone: 'match', label: 'answer: a longest way down, shown at the end' },
      { tone: 'path', label: 'kept aside: a call waiting for a child\'s answer' },
      { tone: 'done', label: 'finished: this node\'s call has returned its depth' },
      { label: 'number under a node = the depth its call returned' },
    ],
    answerHint: 'The depth appears when the first call has both of its answers',
    openAt: 3,
    build,
  });
})();
