/* Smallest String With Swaps: union-find groups the indices that can trade letters; each group's letters are handed back smallest first. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ s, pairs }, L) {
    const n = s.length;
    if (n < 1 || n > 7) throw new Error('The string needs 1 to 7 letters.');
    if (pairs.length > 5) throw new Error('At most 5 pairs.');
    if (pairs.some(([a, b]) => a < 0 || b < 0 || a >= n || b >= n)) throw new Error('Every pair must use indices inside the string.');
    const r = recorder(['Group the indices', 'Collect letters per group', 'Write the answer']);
    const chars = s.split('');
    const parent = Array.from({ length: n }, (_, i) => i);
    const groups = {};                                  /* root -> letters, kept sorted (what a PriorityQueue hands out) */
    const heaps = {};                                   /* root -> the same letters in the order Python's heapq list holds them */
    const heapPush = (h, x) => { h.push(x); let k = h.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (h[p] <= h[k]) break; [h[p], h[k]] = [h[k], h[p]]; k = p; } };
    const heapPop = h => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1] < h[c]) c++; if (h[k] <= h[c]) break; [h[k], h[c]] = [h[c], h[k]]; k = c; } } return top; };
    const held = rt => (L.py ? heaps[rt] : groups[rt]);  /* what the code in use holds for this root */
    const out = new Array(n).fill('·');
    let built = 0;
    const walk = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p; };
    const root = x => walk(x).pop();
    const q = c => `'${esc(c)}'`;

    /* One helper draws every step. o: { sMarks, pMarks, gMarks, oMarks, i, rootA, rootB, root, hot } */
    const views = (o = {}) => [
      { type: 'array', label: 's (the letters, index under each)', items: chars, marks: o.sMarks || {}, pointers: { i: o.i ?? null }, showIndex: true },
      { type: 'array', label: 'parent (index = string index, value = its parent; a root is its own parent)', items: parent, marks: o.pMarks || {}, showIndex: true },
      { type: 'array', label: L('groups (index = root; the letters of that root\'s group, smallest first)', 'groups (index = root; that root\'s heap list of letters, the smallest letter always first)'), items: parent.map((_, i) => (groups[i] ? (groups[i].length ? held(i).join(' ') : '–') : '')), marks: o.gMarks || {}, showIndex: true },
      { type: 'array', label: 'sb (the answer being written)', items: out, marks: { ...Object.fromEntries(out.map((_, k) => [k, k < built ? 'done' : null]).filter(x => x[1])), ...(o.oMarks || {}) }, showIndex: true },
      { type: 'vars', items: { [L('rootA', 'root_a')]: o.rootA ?? '–', [L('rootB', 'root_b')]: o.rootB ?? '–', i: o.i ?? '–', 'find(i)': o.root ?? '–' }, hot: (o.hot || []).map(h => (h === 'rootA' ? L('rootA', 'root_a') : h === 'rootB' ? L('rootB', 'root_b') : h)) },
    ];
    const pairText = pairs.map(([a, b]) => `[${a}, ${b}]`).join(', ');

    r.step({
      phase: 0, lines: [3, 4, 5, 6], views: views(),
      html: `<p><b>Goal:</b> the string is <b>"${esc(s)}"</b>. Each pair ${pairText ? `(${pairText})` : '(none here)'} names two indices whose letters may be swapped, as many times as we like. Find the smallest string that can be reached, where "smallest" means first in dictionary order: an earlier letter as far left as possible.</p>`
        + `<p>Trying sequences of swaps one after another never clearly ends, because swaps can be repeated and undone. <b>The plan:</b> indices that are linked by pairs, directly or through a chain of pairs, form a group, and inside a group the letters can be rearranged in any order at all. So find the groups, then give each group's letters back in sorted order, smallest letter to the leftmost index.</p>`,
    });
    r.step({
      lines: [3, 4, 5, 6], views: views(),
      html: `<p><b>Reading the picture:</b> <code>s</code> is the input with its indices. The groups are tracked with <b>union-find</b>: every group has one leader index, its <b>root</b>. <code>parent[x]</code> names the next index on the way from x to its root, and a root is its own parent, which is how every index starts. <b>find(x)</b> follows parent links up to the root; <b>union</b> merges two groups by hanging one root under the other.</p>`
        + `<p><code>groups</code> will hold each root's letters, and <code>sb</code> is the answer, filled left to right. The chips show the two roots of the current pair, and later the index <code>i</code> and its root.</p>`,
    });

    /* ---- union every pair ---- */
    let saidUnion = false, saidSame = false, saidWalk = false;
    if (!pairs.length) {
      r.step({
        phase: 0, lines: [7], views: views(),
        html: `<p>There are no pairs, so the loop over pairs does nothing. Every index stays alone in its own group: no letter can move anywhere.</p>`,
      });
    }
    pairs.forEach(([a, b], idx) => {
      const wa = walk(a), wb = walk(b), ra = wa[wa.length - 1], rb = wb[wb.length - 1];
      const pm = {};
      wa.concat(wb).forEach(x => { pm[x] = 'read'; });
      const say = (x, w) => w.length === 1
        ? `find(${x}): parent[${x}] = ${x}, so ${x} is a root`
        : `find(${x}): ${w.join(' → ')}, and parent[${w[w.length - 1]}] = ${w[w.length - 1]}, so the root is ${w[w.length - 1]}`;
      const explain = (wa.length > 1 || wb.length > 1) && !saidWalk;
      if (explain) saidWalk = true;
      r.step({
        phase: 0, lines: [7, 8, 23, 24, 25], views: views({ sMarks: { [a]: 'cur', [b]: 'cur' }, pMarks: pm, rootA: ra, rootB: rb, hot: ['rootA', 'rootB'] }),
        html: `<p>Pair <b>[${a}, ${b}]</b>${idx === 0 ? ', the first pair' : ''}: the letters at indices ${a} and ${b} (${q(chars[a])} and ${q(chars[b])}) may trade places. Find the root of each index.</p>`
          + `<div class="calc">${say(a, wa)}<br>${say(b, wb)}</div>`
          + (explain ? `<p><code>find</code> keeps stepping to the parent while <code>parent[x]</code> is not x itself. The amber cells are the ones it read.</p>` : ''),
      });
      if (ra !== rb) {
        parent[ra] = rb;
        r.step({
          lines: [9], views: views({ sMarks: { [a]: 'cur', [b]: 'cur' }, pMarks: { [ra]: 'cur', [rb]: 'read' }, rootA: ra, rootB: rb }),
          html: `<p>Pair [${a}, ${b}]: the roots <b>${ra}</b> and <b>${rb}</b> differ, so the two indices were in separate groups. Merge them.</p>`
            + `<div class="calc">parent[${ra}] = <b>${rb}</b></div>`
            + `<p><span class="eq">${saidUnion ? 'Union.' : 'This is the union.'}</span> ${saidUnion ? `Root ${ra} now hangs under root ${rb}.` : `Only one cell changes: root ${ra} now hangs under root ${rb}, so everything that used to end at ${ra} now ends at ${rb}. All indices of the merged group can pass letters to each other.`}</p>`,
        });
        saidUnion = true;
      } else {
        r.step({
          lines: [9], views: views({ sMarks: { [a]: 'read', [b]: 'read' }, pMarks: { [ra]: 'read' }, rootA: ra, rootB: rb }),
          html: `<p>Pair [${a}, ${b}]: both indices have the same root, <b>${ra}</b>.</p>`
            + `<p><span class="rd">Nothing to merge.</span> ${saidSame ? 'They were already in one group.' : `Indices ${a} and ${b} were already linked through earlier pairs, so this pair adds no new freedom.`}</p>`,
        });
        saidSame = true;
      }
    });

    /* ---- collect letters per root ---- */
    const seen = {};
    const rep = (kind, keep) => (seen[kind] = (seen[kind] || 0) + 1) > keep;
    for (let i = 0; i < n; i++) {
      const w = walk(i), rt = w[w.length - 1];
      const isNew = !groups[rt];
      if (isNew) { groups[rt] = []; heaps[rt] = []; }
      groups[rt].push(chars[i]); groups[rt].sort();
      heapPush(heaps[rt], chars[i]);
      const quiet = rep(isNew ? 'new' : 'add', 2);
      const pm = {};
      w.forEach(x => { pm[x] = 'read'; });
      r.step({
        phase: 1, lines: i === 0 ? [11, 12, 13, 14] : [12, 13, 14], routine: quiet || undefined,
        recap: quiet ? `index ${i}: letter ${q(chars[i])} added to group ${rt}, now ${held(rt).join(' ')}` : undefined,
        views: views({ sMarks: { [i]: 'cur' }, pMarks: pm, gMarks: { [rt]: 'cur' }, i, root: rt, hot: ['i', 'find(i)'] }),
        html: (i === 0
          ? L(`<p>The groups are final. Now sort every letter into its group. <code>groups</code> is a <b>hash map</b>: a lookup table from a key (here a root) to a value. Each value is a <b>PriorityQueue</b>, a container that always hands out its smallest item first, so the letters come back in alphabetical order. <code>computeIfAbsent</code> means "get this root's container, and create an empty one first if the root has none yet".</p>`,
            `<p>The groups are final. Now sort every letter into its group. <code>groups</code> is a <b>dictionary</b> (a <code>dict</code>, Python's hash map): a lookup table from a key (here a root) to a value. Each value is a plain list that the <code>heapq</code> module keeps as a <b>min-heap</b>: an arrangement where the smallest item is always at the front, while the rest is only partly in order. <code>heapq.heappush</code> adds a letter and keeps that true, so the letters can later be taken out in alphabetical order. <code>groups.setdefault(find(i), [])</code> means "get this root's list, and store an empty one first if the root has none yet".</p>`)
          : '')
          + `<div class="calc">i = ${i}: find(${i}) = ${w.length === 1 ? i : w.join(' → ')} → root <b>${rt}</b>, letter ${q(chars[i])}</div>`
          + `<p>${isNew ? `Root ${rt} has no ${L('container', 'list')} yet, so one is created, and ${q(chars[i])} goes in.` : `${q(chars[i])} joins the letters already under root ${rt}.`} Group ${rt} now holds: <b>${held(rt).join(' ')}</b>.</p>`,
      });
    }

    /* ---- write the answer ---- */
    for (let i = 0; i < n; i++) {
      const w = walk(i), rt = w[w.length - 1];
      const before = held(rt).slice();
      const c = groups[rt].shift();
      heapPop(heaps[rt]);
      out[i] = c; built = i + 1;
      const pm = {};
      w.forEach(x => { pm[x] = 'read'; });
      r.step({
        phase: 2, lines: i === 0 ? [16, 17, 18] : [17, 18],
        views: views({ sMarks: { [i]: 'cur' }, pMarks: pm, gMarks: { [rt]: 'read' }, oMarks: { [i]: 'cur' }, i, root: rt, hot: ['i', 'find(i)'] }),
        answer: { label: 'Built so far', text: `"${esc(out.slice(0, built).join(''))}"` },
        html: (i === 0
          ? L(`<p>Build the answer from left to right in a <code>StringBuilder</code>, a string that can grow one letter at a time. Each index takes the smallest letter still left in its own group (<code>poll</code> removes and returns it).</p>`,
            `<p>Build the answer from left to right in <code>sb</code>, a list of letters that <code>"".join(sb)</code> glues into one string at the end. Each index takes the smallest letter still left in its own group (<code>heapq.heappop</code> removes and returns it, then moves the next smallest to the front).</p>`)
          : '')
          + `<div class="calc">i = ${i}: find(${i}) = <b>${rt}</b>, group ${rt} holds ${before.join(' ')} → ${L('poll', 'heappop')} gives <b>${q(c)}</b></div>`
          + `<p>Index ${i} gets ${q(c)}${chars[i] === c ? ', the letter it already had' : ` instead of ${q(chars[i])}`}. ${i === 0 ? `Going left to right means the leftmost index of every group is served first and gets the group's smallest letter, which is exactly what dictionary order wants.` : (groups[rt].length ? `Group ${rt} still has: ${held(rt).join(' ')}.` : `Group ${rt} is now used up.`)}</p>`,
      });
    }

    const res = out.join('');
    const byRoot = {};
    for (let i = 0; i < n; i++) (byRoot[root(i)] = byRoot[root(i)] || []).push(i);
    r.step({
      phase: 2, lines: [20], done: true, answer: { label: 'Smallest string', text: `"${esc(res)}"` },
      views: views({ oMarks: Object.fromEntries(out.map((_, k) => [k, 'match'])) }),
      html: `<p>Every index has its letter. <span class="eq">Return "${esc(res)}".</span></p>`
        + `<div class="calc">"${esc(s)}" → "${esc(res)}" &nbsp; groups of indices: ${Object.values(byRoot).map(g => `{${g.join(', ')}}`).join(' ')}</div>`
        + `<p>This is correct because a letter can never leave its group, and inside a group repeated swaps can produce any arrangement. So the best possible is each group's letters in sorted order on that group's indices, which is what was written.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'smallest-string-with-swaps',
    category: 'Graphs',
    title: 'Smallest String With Swaps',
    subtitle: 'Linked indices form a group; sort the letters inside each group',
    goal: 'Find the alphabetically smallest string that can be made when only certain pairs of positions may swap letters.',
    complexity: 'O(n log n + pairs · n) time as shown · O(n) space',
    idea: 'Each pair names two indices whose letters may be swapped any number of times. Simulating swaps is endless, since swaps can be repeated and undone. The key fact: indices connected through a chain of pairs can rearrange their letters into <b>any</b> order. So use union-find to find the groups of connected indices, then hand each group\'s letters back in sorted order, the smallest to the leftmost index.',
    insight: `find(a) != find(b)   <span class="k">→ union: the pair links two groups</span>
groups[find(i)]      <span class="k">→ all letters that index i may end up with</span>
answer[i]            <span class="k">= smallest letter left in i's group</span>
<span class="k">left to right, so earlier indices get smaller letters</span>`,
    code: { lang: 'Java', lines: [
      'int[] parent;',
      '',
      'String smallestStringWithSwaps(String s, List<List<Integer>> pairs) {',
      '    int n = s.length();',
      '    parent = new int[n];',
      '    for (int i = 0; i < n; i++) parent[i] = i;',
      '    for (List<Integer> p : pairs) {',
      '        int rootA = find(p.get(0)), rootB = find(p.get(1));',
      '        if (rootA != rootB) parent[rootA] = rootB;  // union',
      '    }',
      '    Map<Integer, PriorityQueue<Character>> groups = new HashMap<>();',
      '    for (int i = 0; i < n; i++) {',
      '        groups.computeIfAbsent(find(i), k -> new PriorityQueue<>())',
      '              .add(s.charAt(i));',
      '    }',
      '    StringBuilder sb = new StringBuilder();',
      '    for (int i = 0; i < n; i++) {',
      '        sb.append(groups.get(find(i)).poll());  // smallest left',
      '    }',
      '    return sb.toString();',
      '}',
      '',
      'int find(int x) {',
      '    while (parent[x] != x) x = parent[x];',
      '    return x;',
      '}',
    ] },
    inputs: [],
    presets: [
      { label: 'two separate pairs', values: { s: 'dcab', pairs: [[0, 3], [1, 2]] } },
      { label: 'pairs chain into one group', values: { s: 'dcab', pairs: [[0, 3], [1, 2], [0, 2], [3, 1]] } },
      { label: 'a chain and a loner', values: { s: 'cbafd', pairs: [[0, 1], [1, 2]] } },
      { label: 'no pairs', values: { s: 'cba', pairs: [] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the indices of the current pair, the cell being written' },
      { tone: 'read', label: 'comparing: parent cells that find reads, the group a letter is taken from' },
      { tone: 'match', label: 'accepted: the finished answer' },
      { tone: 'done', label: 'finished: answer letters already written' },
    ],
    answerHint: 'Built left to right once the groups are known.',
    openAt: 3,
    build,
  });
})();
