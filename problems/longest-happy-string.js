/* Longest Happy String: a max-heap of the three letter counts; skip to the second largest when the
   largest would make three in a row. The heap is drawn as a sorted row (largest first). */
(function () {
  const { recorder, esc } = AlgoLab;

  const CODE = [
    'static String longestDiverseString(int a, int b, int c) {',
    '    PriorityQueue<int[]> heap =',
    '        new PriorityQueue<>((x, y) -> y[0] - x[0]);',
    '    if (a > 0) heap.offer(new int[]{a, \'a\'});',
    '    if (b > 0) heap.offer(new int[]{b, \'b\'});',
    '    if (c > 0) heap.offer(new int[]{c, \'c\'});',
    '    StringBuilder res = new StringBuilder();',
    '    while (!heap.isEmpty()) {',
    '        int[] top = heap.poll();',
    '        int n = res.length();',
    '        if (n >= 2 && res.charAt(n - 1) == top[1]',
    '                   && res.charAt(n - 2) == top[1]) {',
    '            if (heap.isEmpty()) break;',
    '            int[] second = heap.poll();',
    '            res.append((char) second[1]);',
    '            second[0]--;',
    '            if (second[0] > 0) heap.offer(second);',
    '            heap.offer(top);',
    '        } else {',
    '            res.append((char) top[1]);',
    '            top[0]--;',
    '            if (top[0] > 0) heap.offer(top);',
    '        }',
    '    }',
    '    return res.toString();',
    '}',
  ];
  const L = t => CODE.findIndex(l => l.includes(t)) + 1;
  const LN = {
    heap: L('PriorityQueue'), oa: L('if (a > 0)'), ob: L('if (b > 0)'), oc: L('if (c > 0)'), res: L('StringBuilder res'),
    loop: L('while ('), poll: L('int[] top'), n: L('int n ='), if1: L('if (n >= 2'), if2: L('&& res.charAt(n - 2)'),
    brk: L('break;'), sec: L('int[] second'), sApp: L('second[1]'), sDec: L('second[0]--'), sOff: L('heap.offer(second)'), tOff: L('heap.offer(top);'),
    els: L('} else {'), app: L('(char) top[1]'), dec: L('top[0]--'), off: L('if (top[0] > 0)'), ret: L('return res.toString'),
  };

  function build({ a, b, c }, L) {
    const r = recorder(['Build the string']);
    let heap = [];
    const res = [];
    /* Java holds {count, letter} pairs in a max-heap. Python holds (-count, letter) tuples in a heapq min-heap:
       sorted smallest first that is the same row, and the tie rule (earlier letter first) is what tuples do. */
    const show = e => L(`${e.c}×${e.n}`, `(${-e.n}, "${e.c}")`);
    const RES = () => L(`res = ${str()}`, `res spells ${str()}`);
    const left = (e, was) => L(`${e.c}: ${was} - 1 = <b>${e.n}</b> left`, `${e.c}: ${-was} + 1 = <b>${-e.n}</b>, so ${e.n} left`);
    const POP = L('heap.poll()', 'heapq.heappop(heap)');
    const LARGEST = L('its largest entry', 'its smallest tuple');
    const order = () => heap.sort((x, y) => y.n - x.n || (x.c < y.c ? -1 : 1));
    const str = () => `"${res.join('')}"`;
    const views = (o = {}) => [
      { type: 'vars', items: { a, b, c, top: o.top || '–', second: o.second || '–' }, hot: o.hot || [] },
      { type: 'array', label: L('heap (largest first): letters still available, and how many of each are left', 'heap (smallest tuple first): one (-count, letter) tuple per letter still available'), items: heap.map(show),
        marks: o.heap || {}, showIndex: false, emptyText: '(empty)' },
      { type: 'array', label: L('res: the string being built', 'res: the list of letters written so far'), items: res, marks: o.res || {}, emptyText: '(empty)' },
    ];
    const total = a + b + c;

    r.step({
      lines: [LN.heap, LN.heap + 1], views: views(),
      html: `<p><b>Goal:</b> build the longest possible string from at most ${a} 'a', ${b} 'b' and ${c} 'c' in which the same letter never appears three times in a row (no "aaa", "bbb" or "ccc"). Such a string is called happy.</p>`
        + `<p><b>The plan:</b> trying every string is far too slow. Instead keep adding the letter that has the most copies left, because the biggest pile is the hardest to use up. Only when that letter would make three in a row, add one copy of the second biggest letter instead.</p>`,
    });
    r.step({
      lines: [LN.heap, LN.heap + 1], views: views(),
      html: `<p><b>Reading the picture:</b> the chips show the three limits <code>a</code>, <code>b</code>, <code>c</code>, plus <code>top</code> and <code>second</code>, the entries taken from the heap this turn. ${L('The <code>heap</code> row will hold one entry per letter, written like <b>c×7</b> (letter c, 7 copies left). A heap, also called a priority queue, is a collection that always hands back its largest item first. Its inner layout is not the point here, so it is drawn as a plain row sorted <b>largest first</b> (on a tie, the earlier letter first). <code>res</code> is the string so far.',
   'The <code>heap</code> row will hold one entry per letter: a tuple (a fixed pair of values) like <b>(-7, "c")</b>, which means letter c with 7 copies left. A heap, also called a priority queue, is a collection that always hands back its most urgent item first. Python\'s <code>heapq</code> module keeps a heap inside a plain list and hands back the <b>smallest</b> item first, so the count is stored negated: the letter with the most copies has the smallest tuple. Its inner layout is not the point here, so it is drawn as a plain row sorted <b>smallest first</b> (on a tie in the count, the earlier letter first, which is how Python compares tuples). <code>res</code> is the list of letters written so far. The code joins it into one string at the end.')}</p>`,
    });

    heap = [['a', a], ['b', b], ['c', c]].filter(e => e[1] > 0).map(([ch, n]) => ({ c: ch, n })); order();
    r.step({
      lines: [LN.heap, LN.heap + 1, LN.oa, LN.ob, LN.oc, LN.res], views: views(),
      html: `<p>${L('Put each letter that has at least one copy into the heap as a pair <code>{count, letter}</code>. The part <code>(x, y) -&gt; y[0] - x[0]</code> tells the heap how to rank two pairs: by count, larger count first.',
        'Put each letter that has at least one copy into the heap with <code>heapq.heappush</code>, as a tuple <code>(-count, letter)</code>. Python compares two tuples by their first values, so the most negative count, which is the biggest pile, comes out first.')}</p>`
        + (heap.length ? `<p>The heap holds ${heap.map(show).join(', ')}: ${total} letter${total === 1 ? '' : 's'} in all.</p>` : `<p>All three counts are 0, so the heap stays empty.</p>`),
    });

    const seen = {};
    const repeat = k => (seen[k] = (seen[k] || 0) + 1) > 2;
    let stuck = null, saidOut = false, saidWhy = false;
    while (heap.length) {
      const top = heap.shift(), n = res.length;
      const tail = n >= 2 && res[n - 1] === top.c && res[n - 2] === top.c;
      if (tail) {
        const quiet = repeat('blocked') && heap.length > 0;
        r.step({
          routine: quiet, recap: `'${top.c}' would have made "${top.c.repeat(3)}", so it waits this turn`,
          lines: [LN.loop, LN.poll, LN.n, LN.if1, LN.if2], views: views({ top: show(top), hot: ['top'], res: { [n - 1]: 'read', [n - 2]: 'read' } }),
          html: `<p>The heap hands over ${LARGEST}, <b>${show(top)}</b>. But <code>res</code> already ends in "${top.c}${top.c}" (the two cells being compared), so one more '${top.c}' would make <span class="no">"${top.c.repeat(3)}"</span>. '${top.c}' has to wait this turn.</p>`
            + (heap.length ? `<p>Next: use one copy of the second largest letter to break the run.</p>` : ''),
        });
        if (!heap.length) { stuck = top; break; }
        const sec = heap.shift(), sb = show(sec);
        res.push(sec.c); sec.n--;
        if (sec.n > 0) heap.push(sec);
        heap.push(top); order();
        const out = sec.n === 0, showOut = out && !saidOut;
        if (out) saidOut = true;
        r.step({
          routine: quiet && !showOut, recap: `wrote '${sec.c}' instead (${sec.n} left) and put ${show(top)} back, so ${RES()}`,
          lines: [LN.sec, LN.sApp, LN.sDec, LN.sOff, LN.tOff],
          views: views({ top: show(top), second: show(sec), hot: ['second'], res: { [res.length - 1]: 'cur' }, heap: { [heap.indexOf(top)]: 'cur', ...(out ? {} : { [heap.indexOf(sec)]: 'cur' }) } }),
          html: `<p><code>${POP}</code> a second time gives the next ${L('largest entry', 'smallest tuple')}, <b>${sb}</b>. Write '${sec.c}' and lower its count${L('', ': the count is stored negated, so adding 1 means one copy fewer')}.</p>`
            + `<div class="calc">${RES()} &nbsp; ${left(sec, sec.n + 1)}</div>`
            + `<p>${out ? `That was the last '${sec.c}', so it does not go back into the heap. ` : `${show(sec)} goes back into the heap. `}${show(top)} goes back untouched: now that the string ends in '${sec.c}', '${top.c}' is allowed again.</p>`,
        });
      } else {
        const before = show(top);
        res.push(top.c); top.n--;
        const out = top.n === 0, showOut = out && !saidOut;
        if (out) saidOut = true;
        if (!out) { heap.push(top); order(); }
        const why = n < 2 ? `<code>res</code> has ${n === 0 ? 'no letters' : 'only 1 letter'} so far, so three in a row is not possible yet.`
          : `<code>res</code> ends in "${res[n - 2]}${res[n - 1]}", which is not "${top.c}${top.c}", so another '${top.c}' cannot make three in a row.`;
        const extra = !saidWhy && n >= 2;
        if (extra) saidWhy = true;
        r.step({
          routine: repeat('plain') && !showOut && !extra, recap: `wrote '${top.c}' (${top.n} left), so ${RES()}`,
          lines: [LN.loop, LN.poll, LN.n, LN.if1, LN.if2, LN.els, LN.app, LN.dec, LN.off],
          views: views({ top: show(top), hot: ['top'], res: { [res.length - 1]: 'cur' }, heap: out ? {} : { [heap.indexOf(top)]: 'cur' } }),
          html: `<p>The heap hands over ${LARGEST}, <b>${before}</b>. ${why} Write '${top.c}' and lower its count${L('', ': the count is stored negated, so adding 1 means one copy fewer')}.</p>`
            + `<div class="calc">${RES()} &nbsp; ${left(top, top.n + 1)}</div>`
            + `<p>${out ? `That was the last '${top.c}', so it does not go back into the heap.` : `${show(top)} goes back into the heap, which puts it in its sorted place again.`}</p>`
            + (extra ? `<p>In the code, ${L('<code>res.charAt(n - 1)</code> and <code>res.charAt(n - 2)</code>', '<code>res[n - 1]</code> and <code>res[n - 2]</code>')} are the last two letters of <code>res</code>; the test is true only when both equal ${L('the letter in <code>top</code>', '<code>top[1]</code>, the letter in <code>top</code>')}.</p>` : ''),
        });
      }
    }
    const m = {};
    res.forEach((_, i) => { m[i] = 'match'; });
    const ans = { label: 'Longest happy string', text: `${str()} (length ${res.length})` };
    r.step({
      lines: stuck ? [LN.brk, LN.ret] : [LN.loop, LN.ret], views: views({ res: m, top: stuck ? show(stuck) : undefined }), done: true, answer: ans,
      html: (stuck
        ? `<p>${show(stuck)} is still unused, but the heap is empty: there is no other letter left to break the run, so the loop stops (<code>break</code>). The remaining ${stuck.n} '${stuck.c}' ${stuck.n === 1 ? 'has' : 'have'} to be left out.</p>`
        : total === 0 ? `<p>The heap is empty from the start, so the loop never runs.</p>`
          : `<p>The heap is empty: all ${total} letters were used.</p>`)
        + `<p><span class="eq">Return ${str()}, length ${res.length}.</span> ${L('', '<code>"".join(res)</code> glues the letters of the list into one string. ')}It is the longest possible because the letter with the most copies was written at every chance, and the other letters were spent one at a time, only when a run had to be broken.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-happy-string',
    category: 'Heap / Priority Queue',
    title: 'Longest Happy String',
    subtitle: 'Biggest pile first, never three in a row',
    goal: 'Build the longest string from limited numbers of a, b and c in which no letter appears three times in a row.',
    complexity: 'O(a + b + c) time · O(1) space (the heap holds at most 3 letters)',
    idea: 'Given how many a, b and c may be used, build the longest string with no "aaa", "bbb" or "ccc". Trying every string is hopeless. Greedy works: a max-heap (a collection that hands back its largest item first) gives the letter with the most copies left; write it, unless the string already ends in two of it, in which case write one copy of the second largest instead.',
    insight: `res ends in "xx" and top is x  <span class="k">→ write the second largest once, put x back</span>
otherwise                      <span class="k">→ write top, put it back if any are left</span>
top is blocked, heap empty     <span class="k">→ stop: the rest cannot be placed</span>`,
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'a', label: 'a', type: 'int', lo: 0, hi: 7, value: 1 },
      { id: 'b', label: 'b', type: 'int', lo: 0, hi: 7, value: 1 },
      { id: 'c', label: 'c', type: 'int', lo: 0, hi: 7, value: 7 },
    ],
    presets: [
      { label: 'a=1 b=1 c=7', values: { a: 1, b: 1, c: 7 } },
      { label: 'a=2 b=2 c=1', values: { a: 2, b: 2, c: 1 } },
      { label: 'leftovers: a=7 b=1', values: { a: 7, b: 1, c: 0 } },
      { label: 'only c', values: { a: 0, b: 0, c: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter just written, and the entries just put back' },
      { tone: 'read', label: 'comparing: the last two letters of res, checked against top' },
      { tone: 'match', label: 'accepted: the finished answer' },
      { label: 'heap row = sorted view, front cell comes out next' },
    ],
    openAt: 5,
    build,
  });
})();
