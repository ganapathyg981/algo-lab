/* Accounts Merge: union-find over account numbers, joined whenever two accounts share an email. Accounts come from presets. */
(function () {
  const { recorder, esc } = AlgoLab;

  const RAW = [
    ['List<List<String>> accountsMerge(', '        List<List<String>> accounts) {'],
    '    int n = accounts.size();',
    '    int[] parent = new int[n];',
    '    for (int i = 0; i < n; i++) parent[i] = i;',
    '    Map<String, Integer> owner = new HashMap<>();',
    '    for (int i = 0; i < n; i++) {',
    '        for (int j = 1; j < accounts.get(i).size(); j++) {',
    '            String email = accounts.get(i).get(j);',
    '            if (owner.containsKey(email))',
    '                union(parent, i, owner.get(email));',
    '            else owner.put(email, i);',
    '        }',
    '    }',
    '    Map<Integer, List<String>> groups = new HashMap<>();',
    '    for (String email : owner.keySet()) {',
    '        int root = find(parent, owner.get(email));',
    ['        groups.computeIfAbsent(root, k -> new ArrayList<>())', '              .add(email);'],
    '    }',
    '    List<List<String>> res = new ArrayList<>();',
    '    for (int root : groups.keySet()) {',
    '        List<String> list = groups.get(root);',
    '        Collections.sort(list);',
    '        list.add(0, accounts.get(root).get(0));',
    '        res.add(list);',
    '    }',
    '    return res;',
    '}',
    'int find(int[] parent, int x) {',
    '    while (parent[x] != x) x = parent[x];',
    '    return x;',
    '}',
    'void union(int[] parent, int a, int b) {',
    '    parent[find(parent, a)] = find(parent, b);',
    '}',
  ];
  const CODE = RAW.flat();                 /* long lines are written as [first half, second half] */
  const LMAP = [];                         /* line number in RAW -> line numbers in CODE */
  RAW.reduce((at, x) => { const k = Array.isArray(x) ? x.length : 1; LMAP.push(Array.from({ length: k }, (_, j) => at + j)); return at + k; }, 1);
  const wrap = r0 => ({ step: o => r0.step({ ...o, lines: o.lines.flatMap(l => LMAP[l - 1]) }), finish: () => r0.finish() });

  function build({ accounts, pos }, L) {
    const MAP = L('map', 'dictionary');
    const n = accounts.length;
    const ids = accounts.map((_, i) => i);
    const nodes = ids.map(i => ({ id: i, x: pos[i][0], y: pos[i][1] }));
    const width = Math.max(...accounts.map(a => a.length));
    const parent = ids.slice();
    const owner = [];                        /* [email, account], in the order first seen */
    const groups = [];                       /* { root, list } */
    const res = [];
    let vi = '–', vemail = '–', vroot = '–';
    const r = wrap(recorder(['Join accounts', 'Collect emails', 'Sort and name']));
    const own = e => (owner.find(o => o[0] === e) || [])[1];
    const climb = x => { const p = [x]; while (parent[x] !== x) { x = parent[x]; p.push(x); } return p; };
    const chain = p => p.length === 1 ? `find(${p[0]}): parent[${p[0]}] = ${p[0]}, so ${p[0]} is its own root` : `find(${p[0]}): ${p.join(' → ')}, root ${p[p.length - 1]}`;

    /* o: { nodeMarks, edgeMarks, row: [i, j, tone], pm: {i: tone}, om: {k: tone}, gm: {k: tone}, hot } */
    const views = (o = {}) => {
      const edges = ids.filter(i => parent[i] !== i).map(i => ({ a: i, b: parent[i], directed: true }));
      const notes = {};
      ids.forEach(i => { notes[i] = accounts[i][0]; });
      const am = {};
      if (o.row) am[o.row[0] + ',' + o.row[1]] = o.row[2];
      const pm = {};
      Object.entries(o.pm || {}).forEach(([i, t]) => { pm['0,' + i] = t; });
      const shown = groups.map((g, k) => res[k] ? res[k].join(' ') : `${g.root}: ${g.list.join(' ')}`);
      return [
        { type: 'graph', label: 'accounts as nodes (arrow = "my parent is"; no arrow out = a root)', height: 170,
          nodes, edges, marks: o.nodeMarks || {}, edgeMarks: o.edgeMarks || {}, notes },
        { type: 'grid', label: 'accounts (row number = account number; name, then emails)', rowLabels: ids.map(String),
          cells: accounts.map(a => Array.from({ length: width }, (_, j) => a[j] ?? '')), marks: am },
        { type: 'grid', label: 'parent', colLabels: ids, rowLabels: ['parent'], cells: [parent.slice()], marks: pm },
        { type: 'array', label: 'owner (email : the first account that listed it)', items: owner.map(o2 => `${o2[0]} : ${o2[1]}`), marks: o.om || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'groups (root : its emails), rewritten at the end as name + sorted emails', items: shown, marks: o.gm || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { i: vi, email: vemail, root: vroot }, hot: o.hot || [] },
      ];
    };

    const total = accounts.reduce((s, a) => s + a.length - 1, 0);
    r.step({
      phase: 0, lines: [2, 3, 4, 5], views: views(),
      html: `<p><b>Goal:</b> these ${n} ${n === 1 ? 'account' : 'accounts'} each list a name and some emails. Two accounts belong to the same person if they share an email (the same name alone proves nothing). Merge the accounts of each person into one, with the emails sorted.</p>`
        + `<p><b>The plan:</b> comparing every account with every other one, again and again as groups grow, is slow. Instead read each email once, and when an email was already seen in another account, join the two accounts into one group.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(),
      html: `<p><b>Reading the picture:</b> each circle is one account, a <b>node</b>, with its number inside and the name above. Arrows, called <b>edges</b>, will appear when accounts are joined; nodes plus edges make a graph. The <code>accounts</code> table is the input. <code>parent</code> holds one number per account, and <code>owner</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')}, a lookup table from an email to the account that first listed it. <code>groups</code> fills in near the end, one entry per person. The chips show the account <code>i</code> and <code>email</code> being read.</p>`,
    });
    r.step({
      lines: [3, 4, 5], views: views({ pm: Object.fromEntries(ids.map(i => [i, 'cur'])) }),
      html: `<p>Set <code>parent[i] = i</code> for every account: each one starts alone, as the root of its own group.</p><p>This is <b>union-find</b>: a way to keep items in groups where every item points to a parent, and following the parents always ends at the group's <b>root</b>, the one item that points to itself. Two items are in the same group exactly when they reach the same root.</p>`,
    });

    const seen = {};
    const rep = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    let saidFind = false;

    for (let i = 0; i < n; i++) {
      vi = i;
      for (let j = 1; j < accounts[i].length; j++) {
        const email = accounts[i][j];
        vemail = email;
        const o = own(email);
        if (o == null) {
          owner.push([email, i]);
          r.step({
            routine: j > 1 && rep('new'), recap: `${email} first seen: owner[${email}] = ${i}`,
            lines: [8, 9, 11], views: views({ nodeMarks: { [i]: 'cur' }, row: [i, j, 'cur'], om: { [owner.length - 1]: 'cur' }, hot: ['i', 'email'] }),
            html: `<p>Account ${i} (${esc(accounts[i][0])}) lists <b>${esc(email)}</b>. The ${MAP} has no entry for it, so this is the first time the email appears. Record account ${i} as its owner.</p><div class="calc">owner[${esc(email)}] = <b>${i}</b></div>`,
          });
          continue;
        }
        const pa = climb(i), pb = climb(o), ra = pa[pa.length - 1], rb = pb[pb.length - 1];
        const k = owner.findIndex(x => x[0] === email);
        const findNote = saidFind ? '' : `<p><code>find</code> follows parent arrows until it reaches a node that is its own parent. <code>union</code> finds both roots and makes the first root point to the second, which glues two whole groups together with one write.</p>`;
        saidFind = true;
        if (ra === rb) {
          r.step({
            lines: [8, 9, 10, 33, 29], views: views({ nodeMarks: { [i]: 'cur', [o]: 'read' }, row: [i, j, 'cur'], om: { [k]: 'read' }, hot: ['i', 'email'] }),
            html: `<p>Account ${i} lists <b>${esc(email)}</b>, which account ${o} already owns${o === i ? ' (the same account lists it twice)' : ''}. Join ${i} and ${o}.</p><div class="calc">${chain(pa)}</div><div class="calc">${chain(pb)}</div><p><span class="rd">Both roots are ${ra}.</span> The two are already in one group, so the write <code>parent[${ra}] = ${rb}</code> changes nothing.</p>${findNote}`,
          });
          continue;
        }
        parent[ra] = rb;
        const em = { [ra + '-' + rb]: 'cur' };
        r.step({
          lines: [8, 9, 10, 33, 29], views: views({ nodeMarks: { [i]: 'cur', [o]: 'read' }, edgeMarks: em, row: [i, j, 'cur'], om: { [k]: 'read' }, pm: { [ra]: 'cur' }, hot: ['i', 'email'] }),
          html: `<p>Account ${i} (${esc(accounts[i][0])}) lists <b>${esc(email)}</b>, and <span class="eq">the ${MAP} says account ${o} already has it.</span> Same email, same person: join ${i} and ${o} with <code>union(${i}, ${o})</code>.</p><div class="calc">${chain(pa)}</div><div class="calc">${chain(pb)}</div><div class="calc">parent[${ra}] = <b>${rb}</b></div><p>Root ${ra} now points to root ${rb}, so everything that was under ${ra} belongs to ${rb}'s group.</p>${findNote}`,
        });
      }
    }

    /* ---- phase 2: group every email under the root of its owner ---- */
    vi = '–'; vemail = '–';
    let firstGroup = true, saidAbsent = false;
    owner.forEach(([email, o], k) => {
      const p = climb(o), root = p[p.length - 1];
      vemail = email; vroot = root;
      let g = groups.find(x => x.root === root);
      const fresh = !g;
      if (!g) { g = { root, list: [] }; groups.push(g); }
      g.list.push(email);
      const em = {};
      p.slice(1).forEach((x, t) => { em[p[t] + '-' + x] = 'cur'; });
      const nm = { [o]: 'cur' };
      if (root !== o) nm[root] = 'read';
      const kind = (fresh ? 'fresh' : 'add') + (p.length > 1 ? '-climb' : '');
      r.step({
        phase: 1, routine: !firstGroup && rep(kind), recap: `${email}: owner ${o}, root ${root}, added to group ${root}`,
        lines: [15, 16, 17], views: views({ nodeMarks: nm, edgeMarks: em, om: { [k]: 'cur' }, gm: { [groups.indexOf(g)]: 'cur' }, hot: ['email', 'root'] }),
        html: (firstGroup ? `<p>Every email has been read and every shared email has joined two accounts. Now sort the emails into groups: each email goes to the root of the account that owns it.</p>` : '')
          + `<p><b>${esc(email)}</b> is owned by account ${o}.${saidFind ? '' : ' <code>find</code> follows parent arrows from an account until it reaches one that is its own parent, the root.'}</p><div class="calc">${chain(p)}</div><p>${fresh ? `Group ${root} does not exist yet${saidAbsent ? '' : L('. <code>computeIfAbsent</code> creates an empty list for a key the first time it is asked for', '. <code>root not in groups</code> finds that, and <code>groups[root] = []</code> makes an empty list for that key')}, so start it with ${esc(email)}.` : `Add it to group ${root}, which now holds ${g.list.map(esc).join(', ')}.`}</p>`,
      });
      if (fresh) saidAbsent = true;
      saidFind = true;
      firstGroup = false;
    });

    /* ---- phase 3: sort each group and put the name in front ---- */
    vemail = '–'; vroot = '–';
    const sorted = groups.map(g => ({ root: g.root, before: g.list.slice(), list: g.list.slice().sort() }));
    if (!sorted.length) {
      r.step({ phase: 2, lines: [19, 26], done: true, views: views(), answer: { label: 'Merged accounts', text: '[]' }, html: `<p>There are no emails, so there is nothing to merge. Return an empty list.</p>` });
      return r.finish();
    }
    sorted.forEach((g, k) => {
      vroot = g.root;
      const name = accounts[g.root][0];
      res.push([name, ...g.list]);
      const gm = { [k]: 'cur' };
      r.step({
        phase: 2, routine: rep('name'), recap: `group ${g.root} sorted and named ${name}`,
        lines: [20, 21, 22, 23, 24], views: views({ nodeMarks: { [g.root]: 'cur' }, gm, hot: ['root'] }),
        html: `<p>Group ${g.root}: sort its emails in alphabetical order, then put the name of account ${g.root}, <b>${esc(name)}</b>, in front (<code>${L('list.add(0, …)', 'emails.insert(0, …)')}</code> inserts at position 0).</p><div class="calc">${g.before.map(esc).join(', ')}  →  ${[name, ...g.list].map(esc).join(', ')}</div>${k === 0 ? '<p>The finished list replaces the group in the bottom row and goes into <code>res</code>, the answer.</p>' : ''}`,
      });
    });
    vroot = '–';
    const nm = {}, gm = {};
    ids.forEach(i => { if (parent[i] === i) nm[i] = 'match'; });
    res.forEach((_, k) => { gm[k] = 'match'; });
    r.step({
      phase: 2, lines: [26], done: true, views: views({ nodeMarks: nm, gm }),
      answer: { label: 'Merged accounts', text: res.map(l => `[${l.join(', ')}]`).join('  ') },
      html: `<p><span class="eq">${res.length === n ? (n === 1 ? 'There is only one account, so nothing merges.' : `No two accounts share an email, so all ${n} stay separate.`) : `${n} accounts became ${res.length}.`}</span> The green nodes are the roots, one per person.</p><p>This is correct because two accounts end up under the same root exactly when a chain of shared emails links them, and each email was placed under the root of an account that lists it.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'accounts-merge',
    category: 'Graphs',
    title: 'Accounts Merge',
    subtitle: 'Join accounts that share an email with union-find',
    goal: 'Combine accounts that belong to the same person, knowing that two accounts are the same person when they share an email.',
    complexity: 'O(E log E) time · O(E) space  (E = total emails; sorting dominates)',
    idea: 'Each account is a name plus emails; accounts sharing any email belong to one person and must be merged. Comparing all pairs of accounts repeatedly is slow, and merges can chain (A shares with B, B with C). Remember the first account that listed each email, and when an email shows up again, union the two accounts. At the end every email goes under the root of its owner.',
    insight: `<span class="k">owner[email] = first account that listed it</span>
email seen before → union(this account, owner[email])
find(x): follow parent[x] until parent[x] == x  <span class="k">(the root)</span>
<span class="k">same root ⇔ same person. Any output order is accepted.</span>`,
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'three accounts, one person', values: {
        accounts: [['Al', 'a@x', 'b@x'], ['Bo', 'e@x'], ['Al', 'c@x', 'd@x'], ['Al', 'b@x', 'c@x']],
        pos: [[10, 60], [100, 60], [70, 60], [40, 60]] } },
      { label: 'find has to climb', values: {
        accounts: [['Cy', 'a@x'], ['Cy', 'b@x'], ['Cy', 'a@x', 'b@x'], ['Cy', 'b@x', 'c@x']],
        pos: [[35, 60], [70, 60], [0, 60], [100, 60]] } },
      { label: 'same name, different people', values: {
        accounts: [['Al', 'a@x'], ['Al', 'b@x'], ['Bo', 'c@x', 'd@x']],
        pos: [[15, 60], [50, 60], [85, 60]] } },
      { label: 'single account', values: {
        accounts: [['Di', 'z@x', 'a@x']],
        pos: [[50, 60]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the account and email being read, the arrow just written' },
      { tone: 'read', label: 'comparing: the account that already owns this email, or the root that find reached' },
      { tone: 'match', label: 'accepted: the roots and the finished merged accounts' },
      { label: 'arrow a → b means parent[a] = b' },
    ],
    answerHint: 'One list per person: the name, then the emails in order.',
    openAt: 8,
    build,
  });
})();
