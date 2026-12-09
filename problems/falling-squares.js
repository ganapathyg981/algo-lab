/* Falling Squares: coordinate compression + a segment tree with lazy propagation (range assign, range max).
   The line is cut at every square edge into slots; the tree stores the tallest height per range of slots.
   Each square: query the max under its span, land on it, assign the new top over the span. */
(function () {
  const { recorder, both } = AlgoLab;
  const NAMES = 'ABCDE';

  const CODE = [
    "class Solution {",
    "    int[] max;    // tallest height in the node's slots",
    "    int[] lazy;   // note: \"all my slots are this height\"",
    "",
    "    public List<Integer> fallingSquares(int[][] positions) {",
    "        TreeSet<Integer> edges = new TreeSet<>();   // sorted set",
    "        for (int[] p : positions) {",
    "            edges.add(p[0]);                 // left edge",
    "            edges.add(p[0] + p[1]);          // right edge",
    "        }",
    "        Map<Integer, Integer> index = new HashMap<>();",
    "        for (int x : edges) index.put(x, index.size());",
    "        int m = index.size() - 1;            // number of slots",
    "        max = new int[4 * m];",
    "        lazy = new int[4 * m];               // 0 = no note",
    "        List<Integer> res = new ArrayList<>();",
    "        int tallest = 0;",
    "        for (int[] p : positions) {",
    "            int l = index.get(p[0]);             // first slot",
    "            int r = index.get(p[0] + p[1]) - 1;  // last slot",
    "            int base = query(1, 0, m - 1, l, r);",
    "            int top = base + p[1];",
    "            assign(1, 0, m - 1, l, r, top);",
    "            tallest = Math.max(tallest, top);",
    "            res.add(tallest);",
    "        }",
    "        return res;",
    "    }",
    "",
    "    void pushDown(int node) {",
    "        if (lazy[node] == 0) return;",
    "        for (int c = 2 * node; c <= 2 * node + 1; c++) {",
    "            max[c] = lazy[node];",
    "            lazy[c] = lazy[node];",
    "        }",
    "        lazy[node] = 0;",
    "    }",
    "",
    "    int query(int node, int lo, int hi, int l, int r) {",
    "        if (r < lo || hi < l) return 0;",
    "        if (l <= lo && hi <= r) return max[node];",
    "        pushDown(node);",
    "        int mid = (lo + hi) / 2;",
    "        return Math.max(query(2 * node, lo, mid, l, r),",
    "                        query(2 * node + 1, mid + 1, hi, l, r));",
    "    }",
    "",
    "    void assign(int node, int lo, int hi, int l, int r, int h) {",
    "        if (r < lo || hi < l) return;",
    "        if (l <= lo && hi <= r) {",
    "            max[node] = h;",
    "            lazy[node] = h;      // leave a note, stop here",
    "            return;",
    "        }",
    "        pushDown(node);",
    "        int mid = (lo + hi) / 2;",
    "        assign(2 * node, lo, mid, l, r, h);",
    "        assign(2 * node + 1, mid + 1, hi, l, r, h);",
    "        max[node] = Math.max(max[2 * node], max[2 * node + 1]);",
    "    }",
    "}",
  ];
  const PUSH = [32, 33, 34, 36];

  function build({ lefts, sides }, L) {
    const PD = L('pushDown', 'push_down');
    const ix = x => L(`index(${x})`, `index[${x}]`);   /* how the text writes "look this edge up in index" */
    if (!Array.isArray(lefts) || !Array.isArray(sides)) throw new Error('Give the left edges and the side lengths as two lists.');
    if (lefts.length !== sides.length) throw new Error(`Every square needs a left edge and a side: ${lefts.length} left edge${lefts.length === 1 ? '' : 's'} but ${sides.length} side${sides.length === 1 ? '' : 's'} given.`);
    if (!lefts.length || lefts.length > 5) throw new Error('Give 1 to 5 squares.');
    lefts.forEach((l, i) => {
      if (!Number.isInteger(l) || l < 0) throw new Error(`Square ${NAMES[i]}: the left edge must be a whole number, 0 or more.`);
      if (!Number.isInteger(sides[i]) || sides[i] < 1) throw new Error(`Square ${NAMES[i]}: the side must be a whole number, 1 or more.`);
    });
    const n = lefts.length;
    const sq = lefts.map((left, i) => ({ name: NAMES[i], left, side: sides[i], right: left + sides[i], top: null }));

    /* ---------- coordinate compression ---------- */
    const xs = [...new Set(sq.flatMap(s => [s.left, s.right]))].sort((a, b) => a - b);
    const index = new Map(xs.map((x, k) => [x, k]));
    const m = xs.length - 1;
    const slot = k => `[${xs[k]},${xs[k + 1]})`;
    sq.forEach(s => { s.l = index.get(s.left); s.r = index.get(s.right) - 1; });
    const span = (l, r) => (l === r ? `slot ${l}` : `slots ${l} to ${r}`);

    /* static shape of the tree: id = position in the code's arrays */
    const T = {};
    (function shape(id, lo, hi) {
      T[id] = { id, lo, hi };
      if (lo === hi) return;
      const mid = Math.floor((lo + hi) / 2);
      T[id].left = 2 * id; T[id].right = 2 * id + 1;
      shape(2 * id, lo, mid); shape(2 * id + 1, mid + 1, hi);
    })(1, 0, m - 1);
    const ids = Object.keys(T).map(Number);
    const leaf = id => T[id].lo === T[id].hi;
    const nm = id => (leaf(id) ? `[${T[id].lo}]` : `[${T[id].lo}..${T[id].hi}]`);
    const mx = {}, lz = {};
    ids.forEach(id => { mx[id] = 0; lz[id] = 0; });
    const prof = Array(m).fill(0);                 /* true height of every slot, for the bars */

    const r = recorder(['Cut the line into slots', 'Drop the squares']);
    const res = sq.map(() => null);
    let tallest = 0, opMarks = {};
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const answer = () => (res.some(v => v != null) ? { label: 'Tallest after each drop', slots: res.map(v => (v == null ? null : String(v))) } : undefined);

    /* o.cur = index of the square being dropped; o.sqTone = { squareIndex: tone }; o.marks = extra tree marks */
    const views = (o = {}) => {
      const cells = [Array.from({ length: m }, (_, k) => k)], gm = {};
      sq.forEach((s, i) => {
        const row = Array(m).fill('');
        const tone = (o.sqTone || {})[i] || (i === o.cur ? 'cur' : s.top != null ? 'done' : null);
        if (s.top != null || i === o.cur) for (let k = s.l; k <= s.r; k++) { row[k] = s.top != null ? s.top : '↓'; gm[(i + 1) + ',' + k] = tone; }
        cells.push(row);
      });
      const tm = {}, notes = {};
      ids.forEach(id => {
        notes[id] = nm(id) + (lz[id] ? ` ↓${lz[id]}` : '');
        if (lz[id]) tm[id] = 'path';
      });
      const cs = o.cur != null ? sq[o.cur] : null;
      const bm = {};
      if (o.barTone && cs) for (let k = cs.l; k <= cs.r; k++) bm[k] = o.barTone;
      return [
        { type: 'grid', label: 'the line, cut into slots: one column per slot, one row per square with the stretch it covers (the number is the height of its top)',
          cells, marks: gm, colLabels: Array.from({ length: m }, (_, k) => slot(k)),
          rowLabels: ['slot', ...sq.map(s => `${s.name}\u00a0[${s.left},${s.right})`)] },
        { type: 'array', kind: 'bars', label: 'height now in each slot (the number under a bar is the slot number)', items: prof, marks: bm,
          window: cs ? [cs.l, cs.r] : undefined },
        { type: 'tree', wide: true, root: 1,
          label: 'segment tree over the slots: number in a node = tallest height in its slots, text under it = the slots it covers, ↓h = a lazy note',
          nodes: ids.map(id => ({ id, label: String(mx[id]), left: T[id].left, right: T[id].right })),
          marks: { ...tm, ...opMarks, ...(o.marks || {}) }, notes },
        { type: 'vars', items: { square: cs ? cs.name : '–', op: o.op || '–', node: o.node != null ? nm(o.node) : '–', base: o.base ?? '–', top: o.top ?? '–', tallest }, hot: o.hot || [] },
      ];
    };

    /* ---------- orientation ---------- */
    r.step({
      phase: 0, lines: [5], views: views(),
      html: `<p><b>Goal:</b> ${n} square${n > 1 ? 's are' : ' is'} dropped one at a time onto a flat line: ${sq.map(s => `${s.name} (left edge ${s.left}, side ${s.side})`).join(', ')}. Each falls straight down until it lands on the ground or on a square already there, and sticks. After every drop, report the height of the tallest stack.</p>`
        + `<p><b>The plan:</b> a square lands on the tallest thing under it, so every drop asks "what is the tallest height between my left and right edge?" and then says "this whole stretch is now at my top". A <b>segment tree</b> does both in a few steps, once the line is cut into a small number of numbered pieces.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the table is the line seen from above, cut into <b>slots</b> (pieces between square edges). Each square gets a row, and the number written in it is the height of that square's top. The bars show the height in every slot right now. The tree is the segment tree: the top node (the root) stands for all slots, each node below for half of its parent's slots, down to single slots (the leaves).</p>`
        + `<p>The number inside a node is the tallest height among its slots. A purple node with <code>↓h</code> under it holds a <b>lazy note</b>, explained when the first one appears. The chips show the square being dropped, the tree operation running, the <code>node</code> being visited, and <code>base</code>, <code>top</code> and <code>tallest</code>.</p>`,
    });

    /* ---------- compression ---------- */
    r.step({
      phase: 0, lines: [6, 7, 8, 9, 11, 12], views: views(),
      html: `<p><b>Coordinate compression.</b> Positions can be huge (up to 100,000,000 in the real problem), far too many to give each one its own tree leaf. But heights can only change at a square's left or right edge. So collect every edge, sort them and drop repeats:</p>`
        + `<div class="calc">${sq.map(s => `${s.name}: ${s.left} and ${s.left} + ${s.side} = ${s.right}`).join('   ')}</div>`
        + `<div class="calc">sorted edges: ${xs.join(', ')}   →   numbered ${xs.map((x, k) => `${x}→${k}`).join(', ')}</div>`
        + `<p>${L('A <code>TreeSet</code> is a set that keeps its numbers sorted and stores each one once. The map <code>index</code> then gives every edge its place in that order.', 'A <code>set</code> stores each number once, and <code>sorted(edges)</code> lists them from smallest to largest. The dictionary <code>index</code> (a <code>dict</code>, Python\'s hash map) then gives every edge its place in that order.')} From here on the code works with these small numbers instead of the real positions.</p>`,
    });
    r.step({
      lines: [13, 14, 15], views: views(),
      html: `<p>${xs.length} edges leave <b>${m} slot${m > 1 ? 's' : ''}</b> between neighbours: ${Array.from({ length: m }, (_, k) => `slot ${k} = ${slot(k)}`).join(', ')}. No square edge lies inside a slot, so the height is the same all the way across one slot. One number per slot is enough.</p>`
        + `<p>A slot written <code>[a,b)</code> starts at a and stops just before b. A square from <code>left</code> to <code>right</code> covers the slots from <code>${ix('left')}</code> to <code>${ix('right')} − 1</code>: the slot that <i>starts</i> at its right edge is not part of it. That is why squares whose edges only touch never stack.</p>`
        + `<p>The tree over the ${m} slot${m > 1 ? 's' : ''} starts with every height 0 (flat ground) and no notes.</p>`,
    });

    /* ---------- drops ---------- */
    let saidLazy = false, saidPush = false, saidTouch = false;
    sq.forEach((s, i) => {
      const { name, left, side, right, l, r: rr } = s;
      const where = span(l, rr);
      opMarks = {};
      const touching = sq.slice(0, i).filter(q => q.right === left || q.left === right);
      const sayTouch = touching.length && !saidTouch;
      if (sayTouch) saidTouch = true;
      r.step({
        phase: 1, lines: [18, 19, 20], answer: answer(), views: views({ cur: i, hot: ['square'] }),
        html: `<p><b>Square ${name}:</b> left edge ${left}, side ${side}, so it reaches from ${left} to ${left} + ${side} = ${right}.</p>`
          + `<div class="calc">l = ${ix(left)} = <b>${l}</b>,   r = ${ix(right)} − 1 = ${index.get(right)} − 1 = <b>${rr}</b></div>`
          + `<p>It covers ${where} (blue arrows in its row, shaded band on the bars).</p>`
          + (sayTouch ? `<p>Square ${touching[0].name} ${touching[0].right === left ? `ends at ${left}, exactly where ${name} starts` : `starts at ${right}, exactly where ${name} ends`}. They share that edge but no slot, so ${name} will slide down beside ${touching[0].name}, not land on it.</p>` : ''),
      });

      /* query: outside children are folded into their parent's step */
      const qop = `query(${l}, ${rr})`;
      const pieces = [];
      const outside = id => rr < T[id].lo || T[id].hi < l;
      const inside = id => l <= T[id].lo && T[id].hi <= rr;
      const pushText = (id, old) => `<p>${!saidPush
        ? `<b>Pushing a note down.</b> This node holds the lazy note <code>↓${old}</code>, and the code is about to look below it, so the numbers down there must be made true first.`
        : `Node ${nm(id)} holds the note <code>↓${old}</code>, and the code is about to look below it.`} <code>${PD}</code> hands the note to both children: ${nm(T[id].left)} and ${nm(T[id].right)} each get height ${old} and the note <code>↓${old}</code>, and the note here is erased.</p>`;
      const outText = (id, kids) => kids.filter(outside).map(k => `<p>${nm(k)} lies entirely outside ${where}, so it ${qopRunning ? 'answers 0' : 'is left alone'} and is not opened (faded).</p>`).join('');
      let qopRunning = true;
      const base = (function q(id) {
        if (outside(id)) { opMarks[id] = 'dim'; return 0; }
        if (inside(id)) {
          opMarks[id] = 'match';
          pieces.push(id);
          r.step({
            phase: 1, lines: [41], routine: repeat('q-in', 3), recap: `query took ${nm(id)} whole: height ${mx[id]}`, answer: answer(),
            views: views({ cur: i, op: qop, node: id, hot: ['op', 'node'] }),
            html: `<p><b>What is under ${name}?</b> <code>${qop}</code> asks for the tallest height in ${where}.</p>`
              + `<p>Node ${nm(id)} lies <b>entirely inside</b> ${where}. <span class="eq">Its stored height, ${mx[id]}, is taken whole</span>${leaf(id) ? '.' : ', and nothing below it is opened.'}</p>`,
          });
          return mx[id];
        }
        const old = lz[id], kids = [T[id].left, T[id].right];
        if (old) { kids.forEach(k => { mx[k] = old; lz[k] = old; }); lz[id] = 0; }
        kids.filter(outside).forEach(k => { opMarks[k] = 'dim'; });
        const routine = old ? repeat('push') : (id !== 1 || i > 1) && repeat('q-part');
        r.step({
          phase: 1, lines: old ? [42, ...PUSH, 43] : [42, 43],
          routine, recap: `query split ${nm(id)}${old ? ` after pushing its note ↓${old} down to ${nm(kids[0])} and ${nm(kids[1])}` : ''}`, answer: answer(),
          views: views({ cur: i, op: qop, node: id, marks: { [id]: 'cur' }, hot: ['op', 'node'] }),
          html: `<p><b>What is under ${name}?</b> <code>${qop}</code> asks for the tallest height in ${where}.</p>`
            + `<p>Node ${nm(id)} is only <b>partly inside</b> ${where}, so its number ${mx[id]} cannot be used: it might come from a slot outside the square.</p>`
            + (old ? pushText(id, old) : '')
            + `<p>Split in the middle and ask both children, ${nm(kids[0])} and ${nm(kids[1])}.</p>`
            + outText(id, kids),
        });
        if (old) saidPush = true;
        opMarks[id] = 'done';
        return Math.max(q(kids[0]), q(kids[1]));
      })(1);
      qopRunning = false;

      const top = base + side;
      const under = sq.slice(0, i).filter(q => q.l <= rr && l <= q.r && q.top === base);
      r.step({
        phase: 1, lines: [21, 22], answer: answer(), views: views({ cur: i, op: qop, base, top, hot: ['base', 'top'] }),
        html: `<p>The query is back. ${pieces.length > 1 ? `The green nodes ${pieces.map(nm).join(', ')} together cover exactly ${where}, and the tallest of them wins.` : `One green node, ${nm(pieces[0])}, covers exactly ${where}.`}</p>`
          + `<div class="calc">base = ${pieces.length > 1 ? `max(${pieces.map(id => mx[id]).join(', ')}) = ` : ''}<b>${base}</b>,   top = base + side = ${base} + ${side} = <b>${top}</b></div>`
          + `<p>${base === 0 ? `Nothing is under ${name}, so it lands on the ground.` : `${name} lands on ${under.length ? `square ${under.map(q => q.name).join(' and ')}` : 'the stack'} at height ${base}.`} Its top will be at ${top}. Next, the tree must learn that ${where} ${l === rr ? 'is' : 'are'} now at height ${top}.</p>`,
      });

      /* assign */
      opMarks = {};
      const aop = `assign(${l}, ${rr}, ${top})`;
      let firstIn = true;
      (function a(id) {
        if (outside(id)) { opMarks[id] = 'dim'; return; }
        if (inside(id)) {
          const oldNote = lz[id], oldMax = mx[id];
          mx[id] = top; lz[id] = top;
          const lesson = !leaf(id) && !saidLazy;
          const routine = !firstIn && !lesson && repeat('a-in', 1);
          firstIn = false;
          r.step({
            phase: 1, lines: [50, 51, 52], routine, recap: `assign set ${nm(id)} to ${top} with note ↓${top}`, answer: answer(),
            views: views({ cur: i, op: aop, node: id, base, top, marks: { [id]: 'cur' }, hot: ['op', 'node'] }),
            html: `<p><b>Raise the span.</b> <code>${aop}</code> sets ${where} to height ${top}.</p>`
              + `<p>Node ${nm(id)} lies <b>entirely inside</b> ${where}, so every slot it covers becomes ${top}. Its number changes from ${oldMax} to <b>${top}</b>${oldNote ? `, and its old note <code>↓${oldNote}</code> is replaced by <code>↓${top}</code>` : `, and it gets the note <code>↓${top}</code>`}.</p>`
              + (lesson ? `<p><b>This is the lazy part.</b> The note <code>↓${top}</code> means "every slot below me is at height ${top}". The update stops here and does not walk down to the ${T[id].hi - T[id].lo + 1} leaves below. Their numbers stay out of date for now, which is safe: nobody can reach them without passing this node, and whoever needs to look below must push the note down first.</p>`
                : leaf(id) && !shown.leafNote ? `<p>A leaf has nothing below it, so its note will never be pushed anywhere. The code writes it anyway, to keep one rule for every node.</p>` : ''),
          });
          if (lesson) saidLazy = true;
          if (leaf(id)) shown.leafNote = true;
          return;
        }
        const old = lz[id], kids = [T[id].left, T[id].right];
        if (old) { kids.forEach(k => { mx[k] = old; lz[k] = old; }); lz[id] = 0; }
        kids.filter(outside).forEach(k => { opMarks[k] = 'dim'; });
        r.step({
          phase: 1, lines: old ? [55, ...PUSH, 56] : [55, 56],
          routine: old ? repeat('push') : repeat('a-part', 1), recap: `assign split ${nm(id)}${old ? ` after pushing its note ↓${old} down to ${nm(kids[0])} and ${nm(kids[1])}` : ''}`, answer: answer(),
          views: views({ cur: i, op: aop, node: id, base, top, marks: { [id]: 'cur' }, hot: ['op', 'node'] }),
          html: `<p><b>Raise the span.</b> <code>${aop}</code> sets ${where} to height ${top}.</p>`
            + `<p>Node ${nm(id)} is only <b>partly inside</b> ${where}: some of its slots change and some do not, so it cannot be set as a whole.</p>`
            + (old ? pushText(id, old) : '')
            + `<p>Split and send the update to both children, ${nm(kids[0])} and ${nm(kids[1])}.</p>`
            + outText(id, kids),
        });
        if (old) saidPush = true;
        a(kids[0]); a(kids[1]);
        const was = mx[id], x = mx[kids[0]], y = mx[kids[1]];
        mx[id] = Math.max(x, y);
        opMarks[id] = 'done';
        r.step({
          phase: 1, lines: [59], routine: repeat('a-pull'), recap: `${nm(id)} recomputed: max(${x}, ${y}) = ${mx[id]}`, answer: answer(),
          views: views({ cur: i, op: aop, node: id, base, top, marks: { [id]: 'cur', [kids[0]]: 'read', [kids[1]]: 'read' }, hot: ['node'] }),
          html: `<p>Back at node ${nm(id)}, on the way up from <code>${aop}</code>. Something below it changed, so its number is recomputed from its two children (amber).</p>`
            + `<div class="calc">max${nm(id)} = max(${x}, ${y}) = <b>${mx[id]}</b>${was === mx[id] ? '  (unchanged)' : `  (was ${was})`}</div>`,
        });
      })(1);

      /* landed */
      opMarks = {};
      s.top = top;
      for (let k = l; k <= rr; k++) prof[k] = top;
      const oldTall = tallest;
      tallest = Math.max(tallest, top);
      res[i] = tallest;
      r.step({
        phase: 1, lines: [24, 25], answer: answer(), views: views({ cur: i, barTone: 'cur', base, top, hot: ['tallest'] }),
        html: `<p><span class="eq">Square ${name} has landed</span> with its top at ${top}. The bars over ${where} now stand at ${top}, and the root of the tree shows the tallest height anywhere: ${mx[1]}.</p>`
          + `<div class="calc">tallest = max(${oldTall}, ${top}) = <b>${tallest}</b>   →   res gets ${tallest}</div>`
          + (top < tallest ? `<p>${name} is lower than the tallest stack, so the answer does not change.</p>` : '')
          + (i === 0 ? `<p>Setting the whole span to one number is correct because the top of a square is flat, and <code>top = base + side</code> is higher than anything that was under it.</p>` : ''),
      });
    });

    const win = {};
    sq.forEach((s, i) => { if (s.top === tallest) win[i] = 'match'; });
    const nWin = Object.keys(win).length;
    r.step({
      phase: 1, lines: [27], done: true, views: views({ sqTone: win }),
      answer: { label: 'Tallest after each drop', text: `[${res.join(', ')}]` },
      html: `<p><span class="eq">All ${n} square${n > 1 ? 's have' : ' has'} landed. Tallest stack after each drop: [${res.join(', ')}].</span> The green square${nWin > 1 ? 's reach' : ' reaches'} the final height ${tallest}.</p>`
        + `<p>This is correct because a square stops on the tallest height under its span, which is exactly what the range-max query returns, and afterwards its whole span sits at its top, which is exactly what the range assign stores. Each drop visits only a few nodes per level of the tree, so n squares cost about n log n steps, no matter how large the positions are.</p>`,
    });
    return r.finish();
  }

  const insight = (slots, pd) => `<span class="k">slot k = [edge k, edge k+1)   square covers slots ${slots} − 1</span>
base = max height over the square's slots        <span class="k">range max</span>
top  = base + side, set every one of its slots to top   <span class="k">range assign</span>
lazy[node] = h: every slot below node is h; ${pd} before going below
<span class="k">edges that only touch share no slot, so they never stack</span>`;

  AlgoLab.register({
    id: 'falling-squares',
    category: 'Segment Trees',
    title: 'Falling Squares',
    subtitle: 'Compress the edges, then range-max and range-assign with lazy notes',
    goal: 'Drop squares one by one onto a line and report the height of the tallest stack after each drop.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Squares fall onto a line and stick where they land. Comparing each square with every earlier one is O(n²), and positions are far too large to simulate unit by unit. First <b>compress the coordinates</b>: cut the line at every square edge, so n squares leave at most 2n − 1 numbered slots, each with one height. Then a <b>segment tree</b> over the slots answers "tallest height in this span" and performs "set this whole span to one height". The second one is fast because of <b>lazy notes</b>: a node fully inside the span is updated alone and remembers "everything below me is this height", and that note is pushed down only when someone later needs to look below.',
    insight: both(insight('index(left) .. index(right)', 'pushDown'), insight('index[left] .. index[right]', 'push_down')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'lefts', label: 'Left edges (up to 5 squares)', type: 'ints', max: 5, min: 1, lo: 0, hi: 999, value: [1, 2, 6] },
      { id: 'sides', label: 'Side lengths (one per square)', type: 'ints', max: 5, min: 1, lo: 1, hi: 200, value: [2, 3, 1] },
    ],
    presets: [
      { label: 'classic → [2, 5, 5]', values: { lefts: [1, 2, 6], sides: [2, 3, 1] } },
      { label: 'touching edges → [100, 100]', values: { lefts: [100, 200], sides: [100, 100] } },
      { label: 'a stack of three', values: { lefts: [2, 1, 3, 6], sides: [3, 2, 4, 1] } },
      { label: 'a bridge across two towers', values: { lefts: [1, 5, 2, 0], sides: [2, 2, 4, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the falling square, its slots, the node being visited' },
      { tone: 'read', label: 'looked at: the two children a node recomputes its height from' },
      { tone: 'match', label: 'accepted: a node fully inside the span, its height is taken whole; at the end, the tallest square' },
      { tone: 'path', label: 'kept aside: a node holding a lazy note ↓h for the slots below it' },
      { tone: 'done', label: 'finished: a landed square, a node that has been split or recomputed' },
      { tone: 'dim', label: 'ruled out: a node entirely outside the span, never opened' },
      { label: 'text under a node = the slots it covers; ↓h = lazy note "everything below is h"' },
    ],
    answerHint: 'One height per dropped square',
    openAt: 18,
    build,
  });
})();
