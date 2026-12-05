/* Maximum XOR of two numbers: a trie of bits (4 bits here), and for each number a greedy walk that takes the opposite bit when it can. */
(function () {
  const { recorder } = AlgoLab;

  const BITS = 4;
  const CODE = [
    'static int findMaximumXOR(int[] nums) {',
    '    int BITS = 4;   // enough for 0..15; real code uses 31',
    '    TrieNode root = new TrieNode();   // has next[0], next[1]',
    '    for (int x : nums) {',
    '        TrieNode node = root;',
    '        for (int b = BITS - 1; b >= 0; b--) {',
    '            int bit = (x >> b) & 1;',
    '            if (node.next[bit] == null)',
    '                node.next[bit] = new TrieNode();',
    '            node = node.next[bit];',
    '        }',
    '    }',
    '    int best = 0;',
    '    for (int x : nums) {',
    '        TrieNode node = root;',
    '        int cur = 0;',
    '        for (int b = BITS - 1; b >= 0; b--) {',
    '            int bit = (x >> b) & 1;',
    '            int want = 1 - bit;',
    '            if (node.next[want] != null) {',
    '                cur = cur | (1 << b);',
    '                node = node.next[want];',
    '            } else {',
    '                node = node.next[bit];',
    '            }',
    '        }',
    '        best = Math.max(best, cur);',
    '    }',
    '    return best;',
    '}',
  ];
  const bin = x => x.toString(2).padStart(BITS, '0');
  const sum = x => bin(x).split('').map((d, k) => (d === '1' ? 1 << (BITS - 1 - k) : 0)).filter(Boolean).join(' + ') || '0';

  function build({ nums }) {
    const a = nums.slice();
    const r = recorder(['Build the trie of bits', 'Best partner for each number']);
    const nodes = [{ id: 0, label: '•', children: [], kids: {} }];
    const leaf = {};                    /* node id -> the number that ends there */
    let xi = null, b = null, cur = null, curStr = '–', best = null, hot = [];
    let edges = {}, partner = null, bestPair = null;

    const views = (extra, numMarks) => {
      const notes = {};
      Object.keys(leaf).forEach(id => { notes[id] = '= ' + leaf[id]; });
      const x = xi == null ? null : a[xi];
      return [
        { type: 'tree', label: 'trie of bits: top level is the 8s bit, then the 4s, the 2s, and the 1s bit at the bottom', root: 0,
          nodes: nodes.map(n => ({ id: n.id, label: n.label, children: n.children })),
          marks: extra || {}, notes, edgeMarks: edges },
        { type: 'array', label: 'nums', items: a, pointers: { x: xi },
          marks: numMarks || { ...(xi != null ? { [xi]: 'cur' } : {}), ...(partner != null ? { [partner]: 'read' } : {}) } },
        { type: 'array', label: 'x in binary (the bits are worth 8, 4, 2, 1)', items: x == null ? ['–', '–', '–', '–'] : bin(x).split(''), showIndex: false,
          pointers: { b: b == null ? null : BITS - 1 - b }, marks: b == null ? {} : { [BITS - 1 - b]: 'cur' } },
        { type: 'vars', items: { x: x == null ? '–' : x, b: b == null ? '–' : b, cur: cur == null ? '–' : `${cur} (${curStr})`, best: best == null ? '–' : `${best} (${bin(best)})` }, hot },
      ];
    };
    const ansNow = () => ({ label: 'Best XOR so far', text: best == null ? 0 : best });

    const eg = a.reduce((m, v) => Math.max(m, v), 0);
    r.step({
      phase: 0, lines: [1, 2, 3], views: views({ 0: 'cur' }),
      html: `<p><b>Goal:</b> pick two numbers from [${a.join(', ')}] whose XOR is as large as possible. XOR (written <code>^</code>) compares two numbers bit by bit: the result has a 1 wherever the two bits differ and a 0 wherever they are the same.</p>`
        + `<p><b>The plan:</b> trying every pair works but needs n × n XORs. Instead store every number's bits in a small tree. Then, for each number, walk down the tree choosing the <b>opposite</b> bit whenever the tree has it, starting with the most valuable bit. That walk finds the number's best partner in ${BITS} moves.</p>`,
    });
    r.step({
      phase: 0, lines: [1, 2, 3], views: views({ 0: 'cur' }),
      html: `<p><b>Reading the picture:</b> every number is written in binary with ${BITS} bits worth 8, 4, 2 and 1. For example ${eg} is ${bin(eg)}, which is ${sum(eg)}. The <b>trie</b> is a tree that has only its empty top node • so far. Each node below it will be one bit, 0 or 1, and a path from the top to the bottom spells one number, biggest bit first. The row <code>nums</code> shows the input with <code>x</code> on the number being handled. The row below shows the bits of <code>x</code>, with <code>b</code> on the bit in use. The chips show <code>cur</code>, the XOR being built for this <code>x</code>, and <code>best</code>.</p>`,
    });

    const seen = {};
    const repeat = kind => (seen[kind] = (seen[kind] || 0) + 1) > 2;
    const worth = k => 1 << k;
    let shiftSaid = false;
    const shiftNote = x => { if (shiftSaid) return ''; shiftSaid = true; return ` In the code, <code>(x &gt;&gt; b) &amp; 1</code> slides the bits of x right by b places and keeps only the last one, which is exactly bit b of x. Counting starts at the right: bit 0 is the 1s bit, bit ${BITS - 1} is the 8s bit.`; };

    /* ---- phase 0: insert every number ---- */
    a.forEach((x, k) => {
      xi = k; b = null; edges = {};
      let node = 0, shared = 0, made = 0;
      hot = ['x'];
      r.step({
        phase: 0, lines: [4, 5], views: views({ 0: 'cur' }),
        html: `<p>Insert <b>${x}</b>, which is <b>${bin(x)}</b> in binary (${sum(x)}). Start at the top node and walk down one bit at a time, biggest bit first.</p>`,
      });
      for (b = BITS - 1; b >= 0; b--) {
        const bit = (x >> b) & 1, from = node, prefix = bin(x).slice(0, BITS - 1 - b);
        const under = prefix ? `under ${prefix}` : 'under the top node';
        const last = b === 0 ? ` This bottom node stands for the whole number ${x}, so it gets the note "= ${x}".` : '';
        hot = ['b'];
        if (nodes[node].kids[bit] == null) {
          const n = { id: nodes.length, label: String(bit), children: [], kids: {} };
          nodes.push(n);
          nodes[node].kids[bit] = n.id;
          nodes[node].children = [0, 1].filter(v => nodes[node].kids[v] != null).map(v => nodes[node].kids[v]);
          const quiet = repeat('create') && made > 0;
          made++;
          node = n.id; edges[from + '>' + node] = 'cur';
          if (b === 0) leaf[node] = x;
          r.step({
            routine: quiet, recap: `${x}: created bit ${bit} ${under}${b === 0 ? `, the bottom node for ${x}` : ''}`,
            lines: [6, 7, 8, 9, 10], views: views({ [node]: 'cur' }),
            html: `<p>Bit ${b} of ${x} (worth ${worth(b)}) is <b>${bit}</b>. ${from === 0 ? 'The top node' : `The node for ${prefix}`} has no child ${bit} yet, so create it and step down.${last}${shiftNote(x)}</p>`,
          });
        } else {
          node = nodes[node].kids[bit]; edges[from + '>' + node] = 'cur';
          shared++;
          r.step({
            routine: repeat('reuse') && shared > 1, recap: `${x}: reused bit ${bit} ${under}`,
            lines: [6, 7, 8, 10], views: views({ [node]: 'cur' }),
            html: `<p>Bit ${b} of ${x} (worth ${worth(b)}) is <b>${bit}</b>. A child ${bit} already exists, because an earlier number also starts with ${prefix}${bit}. Reuse it and step down.${b === 0 ? ` ${x} is already in the trie, so nothing new is added.` : ''}${shiftNote(x)}</p>`,
          });
        }
      }
    });

    /* ---- phase 1: best partner for every number ---- */
    best = 0;
    let orSaid = false, wantSaid = false, forcedSaid = false;
    a.forEach((x, k) => {
      xi = k; edges = {}; partner = null; cur = 0; curStr = '????';
      let node = 0;
      for (b = BITS - 1; b >= 0; b--) {
        const bit = (x >> b) & 1, want = 1 - bit, from = node;
        const intro = b === BITS - 1
          ? `<p>${k === 0 ? `The trie now holds every number. ` : ''}Find the best partner for <b>x = ${x}</b> (${bin(x)}). Start at the top node with <code>cur = 0</code>.</p>` : '';
        const can = nodes[node].kids[want] != null;
        const kind = can ? 'opp' : 'same';
        const quiet = repeat(kind) && b !== BITS - 1;
        const done = BITS - b;
        let html;
        if (can) {
          const before = cur;
          cur |= 1 << b;
          node = nodes[node].kids[want];
          curStr = bin(cur).slice(0, done) + '?'.repeat(BITS - done);
          html = intro + `<p>Bit ${b} of ${x} (worth ${worth(b)}) is <b>${bit}</b>. XOR gives a 1 only where the bits differ, so the wanted partner bit is the opposite: <code>want = 1 - ${bit} = ${want}</code>. The node has a child ${want}, so take it.</p>`
            + `<div class="calc">cur = ${before} | (1 &lt;&lt; ${b}) = ${before} + ${worth(b)} = <b>${cur}</b></div>`
            + (orSaid ? '' : `<p><code>1 &lt;&lt; ${b}</code> is the number with a single 1 in bit ${b}, which is ${worth(b)}. <code>|</code> switches that bit on in <code>cur</code>: some number down this branch differs from ${x} in this bit, so the XOR will have a 1 here.</p>`)
            + (wantSaid || b === 0 ? '' : `<p>Why grab it at once: a 1 in this bit is worth ${worth(b)}, more than all the lower bits together (${worth(b) - 1} at most). So winning a higher bit always beats anything the lower bits could add.</p>`);
          orSaid = true; if (b > 0) wantSaid = true;
        } else {
          node = nodes[node].kids[bit];
          curStr = bin(cur).slice(0, done) + '?'.repeat(BITS - done);
          html = intro + `<p>Bit ${b} of ${x} (worth ${worth(b)}) is <b>${bit}</b>, so the wanted partner bit is <code>want = 1 - ${bit} = ${want}</code>. <span class="no">The node has no child ${want}</span>${forcedSaid ? '.' : `: no number that fits the choices made so far has a ${want} in this bit.`} The walk must follow child ${bit}, the same bit as x, and this bit of the XOR stays 0. <code>cur</code> stays ${cur}.</p>`;
          forcedSaid = true;
        }
        edges[from + '>' + node] = 'cur';
        hot = ['b', 'cur'];
        r.step({
          phase: 1, routine: quiet, recap: can ? `x = ${x}: bit ${b} is ${bit}, took the opposite child ${want}, cur = ${cur}` : `x = ${x}: bit ${b} is ${bit}, only child ${bit} exists, cur stays ${cur}`,
          lines: [...(b === BITS - 1 ? [14, 15, 16] : []), 17, 18, 19, 20, ...(can ? [21, 22] : [23, 24])], views: views({ [node]: 'cur' }), answer: ansNow(),
          html,
        });
      }
      b = null;
      const y = leaf[node];
      partner = a.indexOf(y);
      const improved = cur > best, old = best;
      if (improved || bestPair == null) bestPair = [k, partner];
      best = Math.max(best, cur);
      curStr = bin(cur);
      hot = ['cur', 'best'];
      r.step({
        phase: 1, lines: [27], views: views({ [node]: 'read' }), answer: ansNow(),
        html: `<p>The walk for x = ${x} ended on the bottom node for <b>${y}</b>, so ${y} is the best partner for ${x}${y === x ? ' (a number may be paired with itself, which gives 0)' : ''}.</p>`
          + `<div class="calc">${x} ^ ${y} = ${bin(x)} ^ ${bin(y)} = ${bin(cur)} = <b>${cur}</b></div>`
          + `<div class="calc">best = max(${old}, ${cur}) = <b>${best}</b></div>`
          + (improved ? `<p><span class="eq">A new best: ${best}.</span></p>` : `<p>${cur === old ? `That equals the best so far, so <code>best</code> stays ${best}.` : `That does not beat ${old}, so <code>best</code> stays ${best}.`}</p>`),
      });
    });

    xi = null; cur = null; edges = {}; hot = ['best'];
    const [bi, bj] = bestPair, bx = a[bi], by = a[bj];
    partner = null;
    r.step({
      phase: 1, lines: [29], views: views({}, { [bi]: 'match', [bj]: 'match' }), done: true,
      answer: { label: 'Maximum XOR', text: `${best} (${bx} ^ ${by})` },
      html: `<p><span class="eq">The maximum XOR is ${best}</span>, from ${bx} ^ ${by} = ${bin(bx)} ^ ${bin(by)} = ${bin(best)}.</p><p>It is correct because each walk decides the bits from the most valuable down, and a 1 in a higher bit is worth more than all lower bits together, so taking the opposite bit whenever the trie offers it gives each number its best possible partner. The largest of those results is the answer. Each number needed only ${BITS} moves instead of a comparison with every other number.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'maximum-xor-of-two-numbers-in-an-array',
    category: 'Tries',
    title: 'Maximum XOR of Two Numbers in an Array',
    subtitle: 'A trie of bits: walk the opposite bit whenever it exists',
    goal: 'Find the largest value you can get by XOR-ing two numbers from a list.',
    complexity: 'O(n · bits) time and space',
    idea: 'XOR puts a 1 in every bit where two numbers differ. Trying all pairs takes n × n XORs. Instead store each number bit by bit in a trie, biggest bit first. For each number walk down the trie and take the opposite bit whenever that child exists: differing in a higher bit is worth more than all lower bits together, so this greedy walk reaches the number\'s best partner.',
    insight: `<span class="k">for each x, from the highest bit down:</span>
want = 1 - bit of x        <span class="k">the opposite bit</span>
child want exists   <span class="k">→ go there, this XOR bit is 1</span>
otherwise           <span class="k">→ follow the same bit, this XOR bit is 0</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (up to 5 numbers, each 0 to 15)', type: 'ints', max: 5, min: 1, lo: 0, hi: 15, value: [3, 10, 5, 2, 8] },
    ],
    presets: [
      { label: 'typical', values: { nums: [3, 10, 5, 2, 8] } },
      { label: 'all share the top bit', values: { nums: [8, 10, 12, 14] } },
      { label: 'equal numbers', values: { nums: [5, 5] } },
      { label: 'one number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number x, its current bit, and the trie node and path of this walk' },
      { tone: 'read', label: 'comparing: the partner the walk ended on' },
      { tone: 'match', label: 'answer: the two numbers with the maximum XOR' },
      { label: 'note "= 10" under a bottom node = the number that path spells' },
    ],
    answerHint: 'The best XOR appears once the trie is built and the walks begin',
    openAt: 27,
    build,
  });
})();
