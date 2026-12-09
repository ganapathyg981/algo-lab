/* Greatest Common Divisor Traversal: union-find that joins each number to its prime factors, then checks for one group. */
(function () {
  const { recorder, both } = AlgoLab;

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  function primesOf(x) {
    const out = [];
    for (let p = 2; p * p <= x; p++) if (x % p === 0) { out.push(p); while (x % p === 0) x /= p; }
    if (x > 1) out.push(x);
    return out;
  }

  function build({ nums }, L) {
    const n = nums.length;
    if (!n) throw new Error('Give at least one number.');
    if (nums.some(v => v < 1)) throw new Error('Every number must be 1 or more.');
    const primes = [...new Set(nums.flatMap(primesOf))].sort((a, b) => a - b);
    if (primes.length > 7) throw new Error('These numbers have more than 7 different prime factors between them. Use smaller or more related numbers.');
    const max = Math.max(...nums);

    const r = recorder(['Link numbers to primes', 'One group?']);
    const slots = [...nums.map((_, i) => i), ...primes.map(p => n + p)];
    const parent = {};
    slots.forEach(s => { parent[s] = s; });
    const nid = s => (s < n ? 'i' + s : 'p' + (s - n));           /* graph node id of a slot */
        const links = [];
    const spread = (k, count) => (count === 1 ? 50 : Math.round((100 * k) / (count - 1)));
    const nodes = [
      ...nums.map((v, i) => ({ id: 'i' + i, label: String(v), x: 12, y: spread(i, n) })),
      ...primes.map((p, k) => ({ id: 'p' + p, label: 'p' + p, x: 88, y: spread(k, primes.length) })),
    ];
    const notes = Object.fromEntries(slots.map(s => [nid(s), 'slot ' + s]));
    const find = s => { while (parent[s] !== s) s = parent[s]; return s; };
    const walk = s => { const p = [s]; while (parent[s] !== s) { s = parent[s]; p.push(s); } return p.join(' → '); };
    let x = null, p = null, root = null;
    const lasting = {};                                /* slot -> tone that stays (checked numbers in phase 2) */

    /* One helper draws every step. o: { i, slotMarks: {slot: tone}, edge: [slotA, slotB], write: slot, hot } */
    const views = (o = {}) => {
      const sm = { ...lasting, ...(o.slotMarks || {}) };
      const nm = {}, tm = {};
      slots.forEach((s, c) => { if (sm[s]) { nm[nid(s)] = sm[s]; tm['0,' + c] = sm[s]; } });
      if (o.write != null) tm['1,' + slots.indexOf(o.write)] = 'cur';
      const em = o.edge ? { [nid(o.edge[0]) + '-' + nid(o.edge[1])]: 'cur' } : {};
      const am = {};
      nums.forEach((_, i) => { if (sm[i]) am[i] = sm[i]; });
      return [
        { type: 'array', label: 'nums', items: nums, marks: am, pointers: { i: o.i ?? null }, showIndex: true },
        { type: 'graph', label: 'left: the numbers · right: their prime factors (p3 = the prime 3) · a line = "linked by union" · above each node: its slot in parent',
          height: 72 + 58 * (Math.max(n, primes.length, 2) - 1), nodes, edges: links, marks: nm, edgeMarks: em, notes },
        { type: 'grid', label: 'parent (union-find), only the slots that are used', colLabels: slots.map(s => 'slot ' + s), rowLabels: ['stands for', 'parent'],
          cells: [slots.map(s => (s < n ? nums[s] : 'p' + (s - n))), slots.map(s => parent[s])], marks: tm },
        { type: 'vars', items: { x: x ?? '–', p: p ?? '–', root: root ?? '–' }, hot: o.hot || [] },
      ];
    };

    const pairs = (n * (n - 1)) / 2;
    const example = n >= 2 ? (() => {
      const g = gcd(nums[0], nums[1]);
      return `For example gcd(${nums[0]}, ${nums[1]}) = ${g}${g > 1 ? ', so those two are connected directly' : ', so there is no direct jump between those two'}.`;
    })() : '';
    r.step({
      phase: 0, lines: [3, 4], views: views(),
      html: `<p><b>Goal:</b> you may jump between two positions of this list when the numbers there have a <b>gcd</b> above 1. The gcd (greatest common divisor) of two numbers is the largest whole number that divides both. ${example} Decide whether every position can reach every other one, in one jump or several.</p>`
        + `<p><b>The plan:</b> testing every pair is slow: ${n} numbers have ${pairs} pair${pairs === 1 ? '' : 's'}, but 100,000 numbers have about 5 billion. The trick: two numbers have a gcd above 1 exactly when they share a <b>prime factor</b>. A prime is a number above 1 that only 1 and itself divide; a prime factor of x is a prime that divides x (12 = 2 × 2 × 3 has the prime factors 2 and 3). So link every number to its prime factors. Numbers that share a prime become linked through it, and at the end we only ask whether everything is one group.</p>`,
    });
    r.step({
      lines: [3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the input and <code>i</code> will mark the number being split into primes. In the drawing, the circles on the left are the numbers and the circles on the right are every prime that divides at least one of them (<code>p3</code> means the prime 3). A line will appear whenever a number is linked to one of its primes.</p>`
        + `<p>The table <code>parent</code> is the memory of a <b>union-find</b>, a structure that tracks which things are in the same group; it is explained on the next step. The chips show <code>x</code> (what is left of the current number), <code>p</code> (the divisor being tried) and <code>root</code>.</p>`,
    });

    if (n === 1) {
      lasting[0] = 'match';
      r.step({
        lines: [5], views: views(), done: true, answer: { label: 'Can traverse all pairs', text: L('true', 'True') },
        html: `<p>There is only one position, so there is no pair of positions to connect.</p><p><span class="eq">The answer is ${L('true', 'True')}</span>: "every pair is connected" cannot fail when there are no pairs.</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [6, 7, 8, 9], views: views(),
      html: `<p>In a union-find every item has a slot in the ${L('array', 'list')} <code>parent</code> that points to another item of its group. Follow the pointers until an item that points to itself: that is the <b>root</b>, the name tag of the group. Two items are in the same group exactly when they lead to the same root.</p>`
        + `<p>Here the items are the ${n} positions (slots 0 to ${n - 1}) and the primes: prime p lives in slot <code>n + p</code>, so prime ${primes[0] ?? 2} is slot ${n} + ${primes[0] ?? 2} = ${n + (primes[0] ?? 2)}. The real ${L('array has n + max + 1', 'list has n + max_val + 1')} = ${n} + ${max} + 1 = ${n + max + 1} slots; only the used ones are drawn. At the start every slot points to itself: everything is alone.</p>`,
    });

    let saidMod = false, saidUnion = false, saidLeft = false, saidSame = false, saidStrip = false;

    /* Link position i to prime q and describe it. Returns html for the union part. */
    function link(i, q) {
      const a = i, b = n + q, wa = walk(a), wb = walk(b), ra = find(a), rb = find(b);
      const calc = `<div class="calc">union(${i}, n + ${q}) = union(${a}, ${b}) &nbsp;·&nbsp; find(${a}): ${wa} &nbsp;·&nbsp; find(${b}): ${wb}</div>`;
      links.push({ a: nid(a), b: nid(b) });
      let html;
      if (ra === rb) {
        html = calc + `<p><span class="rd">Both already lead to root ${ra}</span>, so ${nums[i]} and prime ${q} were in one group before this link. <code>parent[${ra}] = ${rb}</code> changes nothing.${saidSame ? '' : ' The line is still drawn, because the prime does divide the number.'}</p>`;
        saidSame = true;
      } else {
        parent[ra] = rb;
        html = calc + (saidUnion
          ? `<p>The roots ${ra} and ${rb} differ, so merge the two groups: <code>parent[${ra}] = ${rb}</code>.</p>`
          : `<p><code>find</code> walks up to the root of each side. The roots ${ra} and ${rb} differ, so the number and the prime are in different groups. <code>union</code> merges them by making one root point to the other: <code>parent[${ra}] = ${rb}</code>.</p>`);
        saidUnion = true;
      }
      return { html, write: ra, ra, rb };
    }

    for (let i = 0; i < n; i++) {
      const v = nums[i];
      x = v; p = null;
      if (v === 1) {
        r.step({
          lines: [10, 11, 12], views: views({ i, slotMarks: { [i]: 'bad' }, hot: ['x'] }), done: true,
          answer: { label: 'Can traverse all pairs', text: L('false', 'False') },
          html: `<p>Next number: <code>nums[${i}]</code> = <b>1</b>. <span class="no">1 has no prime factor.</span> The gcd of 1 and any number is 1, so no jump can ever start or end at position ${i}.</p>`
            + `<p>There are ${n} positions, so position ${i} is cut off from the others and the answer is <b>${L('false', 'False')}</b>. That is correct because a jump needs a gcd above 1 and 1 can never give one.</p>`,
        });
        return r.finish();
      }
      let firstOfNumber = true, tried = [];
      const intro = () => {
        const s = firstOfNumber ? `<p>${i === 0 ? 'First' : 'Next'} number: <code>nums[${i}]</code> = <b>${v}</b>, copied into <code>x</code>. ${i === 0 ? 'Split it into prime factors by trying the divisors p = 2, 3, 4, … one after another.' : 'Try the divisors p = 2, 3, 4, … again.'}</p>` : '';
        firstOfNumber = false;
        return s;
      };
      const triedText = () => {
        if (!tried.length) return '';
        const s = `<p>p = ${tried.join(', ')} ${tried.length === 1 ? 'leaves' : 'each leave'} a remainder when dividing ${x}, so ${tried.length === 1 ? 'it does' : 'they do'} not divide it.</p>`;
        tried = [];
        return s;
      };
      for (p = 2; p * p <= x; p++) {
        if (x % p !== 0) { tried.push(p); continue; }
        const before = x, q = p, wasFirst = firstOfNumber;
        const head = intro() + triedText()
          + `<p>p = ${q}: <code>${before} % ${q} = 0</code>, so ${q} divides ${before}${saidMod ? ` and is a prime factor of ${v}.` : `. <code>%</code> gives the remainder of a division, and remainder 0 means "divides exactly". ${q} must be a prime: any smaller factor it could be built from has already been divided out of <code>x</code>. So ${q} is a prime factor of ${v}.`}</p>`;
        saidMod = true;
        const u = link(i, q);
        const chain = [x];
        while (x % q === 0) { x /= q; chain.push(x); }
        const done1 = x === 1;
        r.step({
          lines: [...(wasFirst ? [10, 11] : []), 13, 14, 15, 16], views: views({ i, slotMarks: { [i]: 'cur', [n + q]: 'read' }, edge: [i, n + q], write: u.ra === u.rb ? null : u.write, hot: ['x', 'p'] }),
          html: head + u.html
            + `<p>${saidStrip ? `Divide ${q} out of <code>x</code>:` : `Then divide ${q} out of <code>x</code> as often as it goes, so the same prime is not found again:`}</p><div class="calc">x: ${chain.join(' → ')}</div>`
            + (done1 ? `<p>Nothing is left (<code>x = 1</code>), so ${v} is fully split.</p>` : ''),
        });
        saidStrip = true;
      }
      if (x > 1) {
        const q = x, stopAt = p, wasFirst = firstOfNumber;
        const head = intro() + triedText()
          + `<p>The loop stops at p = ${stopAt}, because ${stopAt} × ${stopAt} = ${stopAt * stopAt} is more than x = ${q}. ${saidLeft
            ? `So the leftover <b>${q}</b> is a prime factor of ${v}.`
            : `A number that is not prime can be written as a × b with both above 1, and the smaller of the two is at most its square root. No p up to that point divides ${q}, so the leftover <b>${q}</b> is itself a prime, and a prime factor of ${v}.`}</p>`;
        saidLeft = true;
        const u = link(i, q);
        p = null;
        r.step({
          lines: [...(wasFirst ? [10, 11] : []), 13, 19], views: views({ i, slotMarks: { [i]: 'cur', [n + q]: 'read' }, edge: [i, n + q], write: u.ra === u.rb ? null : u.write, hot: ['x'] }),
          html: head + u.html,
        });
      }
    }

    /* ---- phase 2: does every position lead to the root of position 0? ---- */
    x = null; p = null;
    root = find(0);
    r.step({
      phase: 1, lines: [21], views: views({ slotMarks: { 0: 'cur', [root]: 'path' }, hot: ['root'] }),
      html: `<p>Every number is linked to its primes. Two positions can reach each other exactly when a chain of lines joins them in the picture, which means they are in the same group. So check that all positions share one root. Take the root of position 0 as the reference (purple):</p>`
        + `<div class="calc">find(0): ${walk(0)}, so root = <b>${root}</b> (${root < n ? `position ${root}` : `the slot of prime ${root - n}`})</div>`,
    });
    lasting[0] = 'match';
    for (let i = 1; i < n; i++) {
      const w = walk(i), ri = find(i);
      if (ri !== root) {
        r.step({
          lines: [22, 23], views: views({ i, slotMarks: { [i]: 'bad', [root]: 'path', [ri]: ri === i ? 'bad' : 'read' }, hot: ['root'] }), done: true,
          answer: { label: 'Can traverse all pairs', text: L('false', 'False') },
          html: `<p>Position ${i} (the number ${nums[i]}):</p><div class="calc">find(${i}): ${w}, which ends at <b>${ri}</b>, but root = ${root}</div>`
            + `<p><span class="no">A different root.</span> ${nums[i]} shares no prime, directly or through other numbers, with ${nums[0]}, so no chain of jumps joins positions 0 and ${i}. The answer is <b>${L('false', 'False')}</b>.</p>`
            + `<p>That is correct because every jump needs a shared prime, and all numbers sharing primes were merged into one group.</p>`,
        });
        return r.finish();
      }
      lasting[i] = 'match';
      r.step({
        lines: [22, 23], views: views({ i, slotMarks: { [root]: root < n ? 'match' : 'path' }, hot: ['root'] }),
        html: `<p>Position ${i} (the number ${nums[i]}):</p><div class="calc">find(${i}): ${w}, which ends at <b>${ri}</b>, the same as root</div><p><span class="eq">Same root</span>, so position ${i} is in the same group as position 0 (green).</p>`,
      });
    }
    let far = null;
    for (let a = 0; a < n && !far; a++) for (let b = a + 1; b < n && !far; b++) if (gcd(nums[a], nums[b]) === 1) far = [a, b];
    r.step({
      lines: [24], views: views({ slotMarks: { [root]: root < n ? 'match' : 'path' } }), done: true,
      answer: { label: 'Can traverse all pairs', text: L('true', 'True') },
      html: `<p><span class="eq">All ${n} positions lead to root ${root}: one group.</span> The answer is <b>${L('true', 'True')}</b>.${far ? ` Even ${nums[far[0]]} and ${nums[far[1]]}, whose gcd is 1, are connected: not by one jump, but through the other numbers.` : ''}</p>`
        + `<p>That is correct because two numbers linked to the same prime have a gcd above 1 and can jump directly, so any chain of lines in the picture is a chain of allowed jumps.</p>`,
    });
    return r.finish();
  }

  const idea = t => `You may jump between positions i and j when gcd(nums[i], nums[j]) &gt; 1, where the <b>gcd</b> is the largest number dividing both. Checking all pairs is n² gcd computations, far too many for 100,000 numbers. Two numbers have a gcd above 1 exactly when they share a <b>prime factor</b>, so use a <b>union-find</b> to join each number to its prime factors: numbers that share a prime fall into one group through it. The answer is ${t} when all positions end up in a single group.`;
  const insight = f => `gcd(a, b) &gt; 1   <span class="k">⇔ a and b share a prime factor</span>
for each prime p dividing nums[i]:  union(i, n + p)
<span class="k">slot n + p of parent stands for the prime p</span>
answer = every position has the same root
<span class="k">a 1 among two or more numbers → ${f}: 1 has no prime factor</span>`;

  AlgoLab.register({
    id: 'greatest-common-divisor-traversal',
    category: 'Advanced Graphs',
    title: 'Greatest Common Divisor Traversal',
    subtitle: 'Join every number to its prime factors with union-find',
    goal: 'Decide whether every position of a list can reach every other by jumps between numbers that share a divisor above 1.',
    complexity: 'O(n · √max) time · O(n + max) space',
    idea: both(idea('true'), idea('True')),
    insight: both(insight('false'), insight('False')),
    code: {
      lang: 'Java',
      lines: [
        'int[] parent;',
        '',
        'boolean canTraverseAllPairs(int[] nums) {',
        '    int n = nums.length;',
        '    if (n == 1) return true;',
        '    int max = 0;',
        '    for (int x : nums) max = Math.max(max, x);',
        '    parent = new int[n + max + 1];  // slot n + p stands for prime p',
        '    for (int i = 0; i < parent.length; i++) parent[i] = i;',
        '    for (int i = 0; i < n; i++) {',
        '        int x = nums[i];',
        '        if (x == 1) return false;  // 1 shares no prime with anything',
        '        for (int p = 2; p * p <= x; p++) {',
        '            if (x % p == 0) {  // p is a prime factor',
        '                union(i, n + p);',
        '                while (x % p == 0) x /= p;',
        '            }',
        '        }',
        '        if (x > 1) union(i, n + x);  // what is left is a prime',
        '    }',
        '    int root = find(0);',
        '    for (int i = 1; i < n; i++)',
        '        if (find(i) != root) return false;',
        '    return true;',
        '}',
        '',
        'int find(int x) {',
        '    while (parent[x] != x) x = parent[x];',
        '    return x;',
        '}',
        '',
        'void union(int a, int b) {',
        '    parent[find(a)] = find(b);',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 5 numbers, 1 to 99)', type: 'ints', max: 5, min: 1, lo: 1, hi: 99, value: [6, 15, 35] },
    ],
    presets: [
      { label: 'a chain: 6 – 15 – 35', values: { nums: [6, 15, 35] } },
      { label: 'repeated factors', values: { nums: [4, 3, 12, 8] } },
      { label: 'one number cut off', values: { nums: [3, 9, 5] } },
      { label: 'contains a 1', values: { nums: [6, 1, 3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number being split, the new line, the parent cell being written' },
      { tone: 'read', label: 'looked at: the prime found, or the root a rejected number leads to' },
      { tone: 'match', label: 'accepted: positions in the same group as position 0' },
      { tone: 'bad', label: 'rejected: a position that cannot be reached' },
      { tone: 'path', label: 'remembered: the root that every position must lead to' },
    ],
    answerHint: 'Known once every position has been compared with the root of position 0.',
    openAt: 3,
    build,
  });
})();
