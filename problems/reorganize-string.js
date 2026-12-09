/* Reorganize String: a max-heap of letter counts; the letter just used is held back for one turn.
   The heap is drawn as a sorted row (largest first), not as its internal tree. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'static String reorganizeString(String s) {',
    '    int[] count = new int[26];',
    '    for (char c : s.toCharArray()) count[c - \'a\']++;',
    '    PriorityQueue<int[]> heap =',
    '        new PriorityQueue<>((x, y) -> y[0] - x[0]);',
    '    for (int i = 0; i < 26; i++)',
    '        if (count[i] > 0)',
    '            heap.offer(new int[]{count[i], i});',
    '    StringBuilder res = new StringBuilder();',
    '    int[] prev = null;',
    '    while (!heap.isEmpty() || prev != null) {',
    '        if (heap.isEmpty()) return "";',
    '        int[] top = heap.poll();',
    '        res.append((char) (\'a\' + top[1]));',
    '        top[0]--;',
    '        if (prev != null) heap.offer(prev);',
    '        prev = top[0] > 0 ? top : null;',
    '    }',
    '    return res.toString();',
    '}',
  ];
  const L = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = {
    count: L('int[] count'), tally: L('count[c - '), heap: L('PriorityQueue'), fill: L('i < 26'), offer: L('heap.offer(new'),
    res: L('StringBuilder res'), prev0: L('int[] prev'), loop: L('while ('), fail: L('return "";'), poll: L('heap.poll()'),
    append: L('res.append'), dec: L('top[0]--'), back: L('heap.offer(prev)'), hold: L('prev = top[0]'), ret: L('return res.toString'),
  };

  function build({ s }, L) {
    s = String(s).toLowerCase();
    if (!/^[a-z]+$/.test(s)) throw new Error('String: use letters a to z only.');
    const a = [...s];
    const r = recorder(['Count the letters', 'Build the string']);
    let heap = [], prev = null;
    const res = [];
    /* Java holds {count, letter index} pairs in a max-heap. Python holds (-count, letter index) tuples in a heapq
       min-heap: sorted smallest first that is the same row, and the tie rule (earlier letter first) is what tuples do. */
    const idx = e => e.c.charCodeAt(0) - 97;
    const show = e => L(`${e.c}×${e.n}`, `(${-e.n}, ${idx(e)})`);
    const RES = () => L(`res = ${str()}`, `res spells ${str()}`);
    const NONE = L('null', 'None');
    const order = () => heap.sort((x, y) => y.n - x.n || (x.c < y.c ? -1 : 1));
    const str = () => `"${res.join('')}"`;

    const views = (o = {}) => [
      { type: 'array', label: 's', items: a, marks: o.s || {} },
      { type: 'array', label: L('heap (largest first): letters still to place, and how many of each are left', 'heap (smallest tuple first): one (-count, letter index) tuple per letter still to place'), items: heap.map(show),
        marks: o.heap || {}, showIndex: false, emptyText: '(empty)' },
      { type: 'array', label: 'prev: the letter used last turn, held back for one turn', items: prev ? [show(prev)] : [],
        marks: prev ? { 0: o.prevTone || 'path' } : {}, showIndex: false, emptyText: '(nothing held back)' },
      { type: 'array', label: 'res: the answer being built', items: res, marks: o.res || {}, emptyText: '(empty)' },
      { type: 'vars', items: { top: o.top || '–' }, hot: o.top ? ['top'] : [] },
    ];

    r.step({
      phase: 0, lines: [LN.count], views: views(),
      html: `<p><b>Goal:</b> rearrange the letters of "${esc(s)}" so that no two letters next to each other are the same, or report that it cannot be done.</p>`
        + `<p><b>The plan:</b> trying every ordering of the letters is far too slow. Instead, at every position write the letter that has the most copies left, but never the letter written just before. Using up the biggest pile first is what stops it from being stranded at the end.</p>`,
    });
    r.step({
      phase: 0, lines: [LN.count], views: views(),
      html: `<p><b>Reading the picture:</b> <code>s</code> is the input. ${L('The <code>heap</code> row will hold one entry per letter, written like <b>a×3</b> (letter a, 3 copies left). A heap, also called a priority queue, is a collection that always hands back its largest item first. Its inner layout is not the point here, so it is drawn as a plain row sorted <b>largest first</b>: the front cell is what the heap hands back next (on a tie the picture puts the earlier letter first).',
          'The <code>heap</code> row will hold one entry per letter: a tuple (a fixed pair of values) like <b>(-3, 0)</b>, which means 3 copies left of letter number 0, the letter a (b is 1, c is 2, and so on). A heap, also called a priority queue, is a collection that always hands back its most urgent item first. Python\'s <code>heapq</code> module keeps a heap inside a plain list and hands back the <b>smallest</b> item first, so the count is stored negated: the letter with the most copies has the smallest tuple. Its inner layout is not the point here, so it is drawn as a plain row sorted <b>smallest first</b>: the front cell is what the heap hands back next (on a tie in the count, the earlier letter first, which is how Python compares tuples).')}</p>`
        + `<p><code>prev</code> is the one entry kept out of the heap for a turn, <code>res</code> is the answer so far${L('', ' (a list of letters, joined into one string at the end)')}, and the chip <code>top</code> is the entry just taken from the heap.</p>`,
    });

    /* ---- count ---- */
    const cnt = {};
    a.forEach(c => { cnt[c] = (cnt[c] || 0) + 1; });
    const letters = Object.keys(cnt).sort();
    r.step({
      phase: 0, lines: [LN.count, LN.tally], views: views(),
      html: `<p>First count how often each letter appears. ${L('<code>count</code> is an array of 26 numbers, one per letter of the alphabet, and <code>c - \'a\'</code> turns a letter into its slot: \'a\' is 0, \'b\' is 1, and so on.',
        '<code>count</code> is a list of 26 numbers, one per letter of the alphabet. <code>ord(c)</code> gives the code number of a letter, so <code>ord(c) - ord("a")</code> turns a letter into its slot: \'a\' is 0, \'b\' is 1, and so on.')}</p>`
        + `<div class="calc">${letters.map(c => `${c}: <b>${cnt[c]}</b>`).join(' &nbsp; ')}</div>`,
    });
    heap = letters.map(c => ({ c, n: cnt[c] })); order();
    const big = heap[0], limit = Math.ceil(a.length / 2);
    r.step({
      phase: 0, lines: [LN.heap, LN.heap + 1, LN.fill, LN.fill + 1, LN.offer], views: views(),
      html: `<p>${L('Put every letter that appears into the heap as a pair <code>{count, letter}</code>. The part <code>(x, y) -&gt; y[0] - x[0]</code> tells the heap how to rank two pairs: by count, larger count first.',
        'Put every letter that appears into the heap with <code>heapq.heappush</code>, as a tuple <code>(-count[i], i)</code>: the negated count, then the letter\'s slot number. Python compares two tuples by their first values, so the most negative count, which is the biggest pile, comes out first.')}</p>`
        + `<p>The largest pile is ${L(`<b>${show(big)}</b>`, `<b>${show(big)}</b>: ${big.n} ${big.n === 1 ? 'copy' : 'copies'} of '${big.c}'`)}. ${big.n > limit
          ? `That is more than half of the ${a.length} positions (rounded up: ${limit}), so watch what happens when the other letters run out.`
          : `There are ${a.length} positions, so every copy of '${big.c}' can still get a different letter beside it.`}</p>`,
    });

    /* ---- build ---- */
    let turn = 0, shownOut = false, failed = false, first = true;
    for (;;) {
      if (!heap.length && !prev) break;
      if (!heap.length) {
        failed = true;
        r.step({
          phase: 1, lines: [LN.loop, LN.fail], views: views({ prevTone: 'bad' }), done: true, answer: { label: 'Result', text: '"" (impossible)' },
          html: `<p><span class="no">The heap is empty, but ${show(prev)} is still held back.</span> The only letter left is '${prev.c}', the same letter that ends ${str()}, so writing it would put two '${prev.c}' side by side. Return the empty string <code>""</code>.</p>`
            + `<p>This is correct because '${prev.c}' appears ${cnt[prev.c]} times in ${a.length} letters: more than half (rounded up: ${limit}), so there are not enough other letters to separate its copies in any order.</p>`,
        });
        break;
      }
      const quiet = turn >= 2;
      const top = heap.shift(), before = show(top);
      res.push(top.c); top.n--;
      r.step({
        phase: 1, routine: quiet, recap: `took ${before} from the heap and wrote '${top.c}', so ${RES()}`,
        lines: first ? [LN.res, LN.prev0, LN.loop, LN.poll, LN.append, LN.dec] : [LN.loop, LN.poll, LN.append, LN.dec],
        views: views({ top: show(top), res: { [res.length - 1]: 'cur' } }),
        html: `<p>${L(`<code>heap.poll()</code> removes the largest entry from the heap and hands it over: <b>${before}</b>.`, `<code>heapq.heappop(heap)</code> removes the smallest tuple from the heap and hands it over: <b>${before}</b>, the letter '${top.c}'.`)} ${prev ? `It cannot be '${prev.c}', the letter written last turn, because ${show(prev)} is sitting in <code>prev</code>, outside the heap.` : res.length === 1 ? 'Nothing has been written yet, so any letter is allowed.' : `It cannot be '${res[res.length - 2]}', the letter written last turn, either: that letter is used up, so it is no longer in the heap.`}</p>`
          + `<p>${L(`Write '${top.c}' at the end of <code>res</code> and lower its count.`, `${first ? `<code>chr(ord("a") + top[1])</code> turns the slot number ${idx(top)} back into the letter '${top.c}'. ` : ''}Write '${top.c}' at the end of <code>res</code> and lower its count${first ? ': the count is stored negated, so adding 1 means one copy fewer' : ''}.`)}</p><div class="calc">${RES()} &nbsp; ${L(`${top.c}: ${top.n + 1} - 1 = <b>${top.n}</b> left`, `${top.c}: ${-(top.n + 1)} + 1 = <b>${-top.n}</b>, so ${top.n} left`)}</div>`,
      });
      first = false;
      const back = prev, out = top.n === 0;
      let hm = {};
      if (back) { heap.push(back); order(); hm = { [heap.indexOf(back)]: 'cur' }; }
      prev = out ? null : top;
      const showOut = out && !shownOut;
      if (out) shownOut = true;
      r.step({
        phase: 1, routine: quiet && !showOut && !(prev && !heap.length),
        recap: `${back ? `${show(back)} went back into the heap` : 'nothing to put back'}; ${out ? `'${top.c}' is used up` : `${show(top)} is held back`}`,
        lines: [LN.back, LN.hold], views: views({ heap: hm }),
        html: `<p>${back
          ? `'${back.c}' was held back for one turn, and a different letter has now been written after it, so ${show(back)} may go back into the heap.`
          : `<code>prev</code> is <code>${NONE}</code> (${L('Java', 'Python')}'s word for "nothing"), so there is nothing to put back.`} `
          + (out
            ? `'${top.c}' has 0 copies left, so it is finished: <code>prev</code> becomes <code>${NONE}</code>.</p>`
            : `'${top.c}' still has ${top.n} left, but it was just written, so it becomes <code>prev</code> instead of returning to the heap.</p>`)
          + (turn === 0 ? `<p>This is the whole trick: a letter that is not in the heap cannot be picked, so the next letter is sure to differ from '${top.c}'.</p>` : '')
          + (turn > 0 && !out && !quiet ? L(`<p>The line <code>prev = top[0] &gt; 0 ? top : null</code> reads "if the count is above 0 then <code>top</code>, otherwise <code>null</code>".</p>`,
            `<p>The line <code>prev = top if top[0] &lt; 0 else None</code> reads "<code>top</code> if its negated count is still below 0 (copies are left), otherwise <code>None</code>".</p>`) : ''),
      });
      turn++;
    }
    if (!failed) {
      const m = {};
      res.forEach((_, i) => { m[i] = 'match'; });
      r.step({
        phase: 1, lines: [LN.loop, LN.ret], views: views({ res: m }), done: true, answer: { label: 'Result', text: str() },
        html: `<p>The heap is empty and nothing is held back, so every letter has been placed. <span class="eq">Return ${str()}.</span>${L('', ' <code>"".join(res)</code> glues the letters of the list into one string.')}</p>`
          + `<p>It is correct because each letter came out of the heap while the letter written just before it was held outside the heap, so no two neighbours can be equal.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'reorganize-string',
    category: 'Heap / Priority Queue',
    title: 'Reorganize String',
    subtitle: 'Most frequent letter first, never twice in a row',
    goal: 'Rearrange the letters of a string so that no two neighbours are the same letter, or say it is impossible.',
    complexity: 'O(n) time · O(1) space (the heap holds at most 26 letters)',
    idea: 'Rearrange a string so equal letters never touch. Trying every ordering is hopeless. Greedy works: always write the letter with the most copies left, taken from a max-heap (a collection that hands back its largest item first), and keep the letter just written out of the heap for one turn so it cannot be picked twice in a row.',
    insight: both(`top  = heap.poll()        <span class="k">→ most copies left, never the previous letter</span>
heap.offer(prev)         <span class="k">→ last turn's letter is allowed again</span>
prev = top               <span class="k">→ this turn's letter sits out one turn</span>
heap empty, prev left    <span class="k">→ impossible, return ""</span>`, `top  = heapq.heappop(heap)    <span class="k">→ most copies left, never the previous letter</span>
heapq.heappush(heap, prev)   <span class="k">→ last turn's letter is allowed again</span>
prev = top                   <span class="k">→ this turn's letter sits out one turn</span>
heap empty, prev left        <span class="k">→ impossible, return ""</span>`),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 's', label: 'String (letters, up to 10)', type: 'text', max: 10, min: 1, value: 'aaabbc' },
    ],
    presets: [
      { label: 'aaabbc', values: { s: 'aaabbc' } },
      { label: 'aab', values: { s: 'aab' } },
      { label: 'impossible: aaab', values: { s: 'aaab' } },
      { label: 'one letter', values: { s: 'z' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter just written, or the entry just put back into the heap' },
      { tone: 'match', label: 'accepted: the finished answer' },
      { tone: 'bad', label: 'rejected: a held-back letter with no other letter left to separate it' },
      { tone: 'path', label: 'kept aside: the letter held back for one turn' },
      { label: 'heap row = sorted view, front cell comes out next' },
    ],
    openAt: 5,
    build,
  });
})();
