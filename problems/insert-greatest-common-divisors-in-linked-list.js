/* Insert Greatest Common Divisors in Linked List: between every two neighbours, splice in a node holding their gcd. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ values }, L) {
    const NULL = L('null', 'None');
    const orig = values.slice(), n = orig.length;
    if (!n) throw new Error('The list needs at least one node.');
    if (orig.some(v => !Number.isInteger(v) || v < 1 || v > 999)) throw new Error('Node values must be whole numbers from 1 to 999.');
    const r = recorder(['Walk and insert']);
    const list = orig.slice();                      /* grows as nodes are spliced in */
    const inserted = new Set();                     /* indexes in `list` of the new gcd nodes */
    let cur = 0, nxt = null;
    let a = null, b = null, rem = null, g = null;

    const views = (extra, hot) => {
      const marks = {};
      for (let i = 0; i < cur; i++) marks[i] = 'done';
      inserted.forEach(i => { marks[i] = 'match'; });
      marks[cur] = 'cur';
      if (nxt != null) marks[nxt] = 'read';
      return [
        { type: 'array', kind: 'linked', label: 'list (each arrow is a node\'s .next)', items: list, marks: { ...marks, ...extra }, pointers: { cur, nxt } },
        { type: 'vars', items: { a: a ?? '–', b: b ?? '–', rem: rem ?? '–', g: g ?? '–' }, hot: hot || [] },
      ];
    };
    const ans = () => ({ label: 'List so far', text: list.join(' → ') });

    r.step({
      lines: [1, 2, 3], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> in the list ${orig.join(' → ')}, put a new node between every two neighbours. The new node holds the <b>greatest common divisor</b> (gcd) of the two: the largest whole number that divides both with nothing left over.</p>`
        + `<p><b>The plan:</b> walk the list once. At each node, work out the gcd of it and the node after it, hook a new node in between, then jump over the new node to the next original one.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> each box is a node of a linked list, a chain where every node holds a value and a link called <code>.next</code> (the arrow) to the node after it; the last arrow leads to <code>${NULL}</code>, meaning "no node". <code>cur</code> is a pointer, a name for the node being worked on, and starts on the first node, <b>${orig[0]}</b>. <code>nxt</code> will name the node after it. The chips <code>a</code>, <code>b</code>, <code>rem</code> are the numbers used while finding a gcd, and <code>g</code> is the gcd found.</p>`,
    });

    let pair = 0, euclid = 0, saidSwap = false;
    while (cur + 1 < list.length) {
      pair++;
      nxt = cur + 1;
      a = list[cur]; b = list[nxt]; rem = null; g = null;
      const x = a, y = b;
      r.step({
        lines: [4, 5, 6], views: views({}, ['a', 'b']), answer: ans(), routine: pair > 2, recap: `nxt named ${y}, the node after ${x}`,
        html: pair === 1
          ? `<p><code>cur</code> is <b>${x}</b> and it has a node after it, so there is a gap to fill. Name that node <code>nxt</code>: <b>${y}</b>. Now find the gcd of ${x} and ${y}. The helper ${L('method', 'function')} <code>gcd</code> receives them as <code>a = ${x}</code> and <code>b = ${y}</code>.</p>`
          : `<p><code>cur</code> is <b>${x}</b> and the node after it, <code>nxt</code>, is <b>${y}</b>. Find the gcd of ${x} and ${y}: <code>a = ${x}</code>, <code>b = ${y}</code>.</p>`,
      });

      while (b !== 0) {
        euclid++;
        const oa = a, ob = b;
        const firstOfPair = oa === x && ob === y;
        const swapOnly = oa < ob && !saidSwap;
        if (swapOnly) saidSwap = true;
        rem = a % b; a = b; b = rem;
        r.step({
          lines: [14, 15, 16, 17], views: views({}, ['a', 'b', 'rem']), answer: ans(), routine: euclid > 3 && !swapOnly, recap: `gcd(${x}, ${y}): ${oa} % ${ob} = ${rem}, so a = ${a}, b = ${b}`,
          html: (euclid === 1
            ? `<p>This loop is <b>Euclid's method</b>. Any number that divides both ${oa} and ${ob} also divides the remainder of ${oa} divided by ${ob}. So the pair (${oa}, ${ob}) can be replaced by the smaller pair (${ob}, remainder) without changing the gcd. <code>%</code> gives the remainder.</p>`
            : firstOfPair
              ? `<p>gcd of ${x} and ${y}: <code>b</code> is ${ob}, not 0, so replace the pair (${oa}, ${ob}) by (${ob}, remainder).</p>`
              : `<p>gcd of ${x} and ${y}: <code>b</code> is ${ob}, not 0, so shrink the pair (${oa}, ${ob}) once more.</p>`)
            + `<div class="calc">rem = ${oa} % ${ob} = <b>${rem}</b>${oa < ob ? ` (${ob} does not fit into ${oa}, so all of ${oa} is left over)` : ` (${oa} = ${Math.floor(oa / ob)} × ${ob} + ${rem})`}</div><div class="calc">a = ${a}, b = ${b}</div>`
            + (b === 0 ? `<p><code>b</code> reached 0, so the loop stops: ${a} divided ${oa} exactly, and the gcd is <code>a = ${a}</code>.</p>` : '')
            + (swapOnly ? `<p>The first number was the smaller one, so this round only swapped the two. Euclid's method needs no special case for that.</p>` : ''),
        });
      }

      g = a;
      list.splice(nxt, 0, g);
      const shifted = new Set();
      inserted.forEach(i => shifted.add(i >= nxt ? i + 1 : i));
      inserted.clear(); shifted.forEach(i => inserted.add(i));
      inserted.add(nxt);
      const newAt = nxt;
      nxt = nxt + 1;
      r.step({
        lines: [19, 6, 7], views: views({}, ['g']), answer: ans(),
        html: `<div class="calc">g = gcd(${x}, ${y}) = <b>${g}</b></div>`
          + (pair === 1
            ? `<p><code>${L('new ', '')}ListNode(${g}, nxt)</code> makes a fresh node with value ${g} whose <code>.next</code> already points at <code>nxt</code> (${y}). Storing it in <code>cur.next</code> hooks it in after ${x}. Two arrows changed and nothing else moved: ${x} → <b>${g}</b> → ${y}.</p>`
            : `<p>Make a new node <b>${g}</b> that points at ${y}, and hook it in after ${x}: ${x} → <b>${g}</b> → ${y}.</p>`)
          + (g === 1 ? `<p>${x} and ${y} share no divisor except 1, so the new node holds 1.</p>` : ''),
      });

      cur = nxt; nxt = null; a = b = rem = g = null;
      const more = cur + 1 < list.length;
      r.step({
        lines: [8], views: views({}, []), answer: ans(), routine: pair > 2 && more, recap: `cur jumped over the new node to ${list[cur]}`,
        html: `<p>Move <code>cur</code> to the saved <code>nxt</code>, <b>${list[cur]}</b>. It jumps over the new node ${list[newAt]}, so the new node is never treated as a neighbour itself.` + (more ? '' : ` ${list[cur]} is the last node.`) + `</p>`,
      });
    }

    r.step({
      lines: [4, 10], views: views({ [cur]: 'done' }, []), done: true, answer: { label: 'New list', text: list.join(' → ') },
      html: (n === 1
        ? `<p><code>cur.next</code> is ${NULL} straight away: the list has one node, so there are no neighbours and nothing to insert.</p>`
        : `<p><code>cur.next</code> is ${NULL}, so <b>${list[cur]}</b> has no neighbour after it and the loop ends.</p>`)
        + `<p><span class="eq">Return head: ${list.join(' → ')}.</span> ${n === 1 ? 'The list is returned unchanged.' : `Every one of the ${n - 1} gap${n === 2 ? '' : 's'} between original neighbours was visited exactly once and got the gcd of the two nodes beside it, shown in green.`}</p>`,
    });
    return r.finish();
  }

  const insight = nw => `gcd(a, b) = gcd(b, a % b)   <span class="k">→ until b is 0, then a is the gcd</span>
cur.next = ${nw}ListNode(g, nxt)   <span class="k">→ cur → g → nxt</span>
cur = nxt   <span class="k">→ skip the node just inserted</span>`;

  AlgoLab.register({
    id: 'insert-greatest-common-divisors-in-linked-list',
    category: 'Math & Geometry',
    title: 'Insert Greatest Common Divisors in Linked List',
    subtitle: 'Between each pair of neighbours, splice in a node with their gcd',
    goal: 'Between every two neighbouring nodes of a linked list, insert a new node holding the largest number that divides both.',
    complexity: 'O(n log M) time · O(1) extra space (M = largest value)',
    idea: 'For every pair of neighbouring nodes, insert a node with their greatest common divisor. Finding a gcd by trying every possible divisor is slow for large values; Euclid\'s method swaps the pair (a, b) for (b, a % b) until b is 0, which takes only a few rounds. Inserting into a linked list is cheap: only two links change.',
    insight: both(insight('new '), insight('')),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode insertGreatestCommonDivisors(',
        '        ListNode head) {',
        '    ListNode cur = head;',
        '    while (cur.next != null) {',
        '        ListNode nxt = cur.next;',
        '        int g = gcd(cur.val, nxt.val);',
        '        cur.next = new ListNode(g, nxt);',
        '        cur = nxt;',
        '    }',
        '    return head;',
        '}',
        '',
        'static int gcd(int a, int b) {',
        '    while (b != 0) {',
        '        int rem = a % b;',
        '        a = b;',
        '        b = rem;',
        '    }',
        '    return a;',
        '}',
      ],
    },
    inputs: [
      { id: 'values', label: 'Node values, head first (up to 5, each 1 to 999)', type: 'ints', max: 5, min: 1, lo: 1, hi: 999, value: [18, 6, 10, 3] },
    ],
    presets: [
      { label: '18 → 6 → 10 → 3', values: { values: [18, 6, 10, 3] } },
      { label: 'smaller first: 12 → 18 → 27', values: { values: [12, 18, 27] } },
      { label: 'one node', values: { values: [7] } },
      { label: 'long Euclid: 55 → 34 → 34 → 21', values: { values: [55, 34, 34, 21] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: cur, the left node of the pair' },
      { tone: 'read', label: 'looked at: nxt, the right node of the pair' },
      { tone: 'match', label: 'accepted: a new gcd node, part of the answer' },
      { tone: 'done', label: 'finished: nodes cur has passed' },
    ],
    answerHint: 'The list grows by one node per gap',
    openAt: 3,
    build,
  });
})();
