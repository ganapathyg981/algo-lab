/* XOR Queries of a Subarray: prefix[i] = XOR of the first i numbers; a range is prefix[right + 1] ^ prefix[left]. */
(function () {
  const { recorder } = AlgoLab;
  const W = 4, COLS = ['3', '2', '1', '0'], WORTH = [8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');

  function build({ arr, queries: flat }, L) {
    const AR = L('array', 'list');
    const n = arr.length;
    if (flat.length % 2 !== 0) throw new Error('Queries are pairs "left right", so give an even count of numbers.');
    const queries = [];
    for (let k = 0; k < flat.length; k += 2) queries.push([flat[k], flat[k + 1]]);
    queries.forEach(([l, rt]) => {
      if (l > rt) throw new Error(`Query ${l} ${rt}: left must not be larger than right.`);
      if (rt >= n) throw new Error(`Query ${l} ${rt}: positions go from 0 to ${n - 1} for this ${AR}.`);
    });

    const r = recorder(['Build prefix', 'Answer queries']);
    const prefix = Array(n + 1).fill(''), res = Array(queries.length).fill('');
    const pDone = {}, rDone = {};
    /* g = { labels: [a, b, out], vals: [a, b, out] } for the three bit rows, or null */
    const views = (o) => [
      { type: 'array', label: 'arr', items: arr, showIndex: true, marks: o.arrMarks || {}, pointers: o.arrPtr || {}, window: o.window },
      { type: 'array', label: 'prefix: prefix[k] = XOR of the first k numbers of arr', items: prefix, showIndex: true, marks: { ...pDone, ...(o.pMarks || {}) } },
      { type: 'grid', label: 'this step\'s XOR, in bits (columns 3..0)', colLabels: COLS,
        rowLabels: ['worth', ...(o.g ? o.g.labels : ['first', 'second', 'first ^ second'])],
        cells: [WORTH.map(String), ...(o.g ? o.g.vals.map(v => (v == null ? BLANK : bits(v))) : [BLANK, BLANK, BLANK])],
        marks: o.gMarks || {} },
      { type: 'array', label: 'res: one answer per query', items: res, showIndex: true, marks: { ...rDone, ...(o.rMarks || {}) }, emptyText: '(no queries)' },
      { type: 'vars', items: { i: '–', q: '–', left: '–', right: '–', ...(o.vars || {}) }, hot: o.hot || [] },
    ];
    const rows = (tones) => { const m = {}; tones.forEach((t, k) => { if (t) for (let c = 0; c < W; c++) m[(k + 1) + ',' + c] = t; }); return m; };
    const qText = queries.map(([l, rt]) => `[${l}, ${rt}]`).join(', ');

    r.step({
      phase: 0, lines: [1, 2], views: views({}),
      html: `<p><b>Goal:</b> the ${AR} is ${arr.join(', ')}. Each query [left, right] asks for all the numbers from position left to position right combined with XOR, a bit operation explained in a moment. The queries are ${qText || '(none)'}.</p>`
        + `<p><b>The plan:</b> answering each query by walking through its range repeats the same work again and again. Instead, go through the ${AR} once and store the running XOR after every number. Then any range is just two stored values XOR-ed together.</p>`,
    });
    const big = arr.reduce((best, v) => (bs(v).split('1').length > bs(best).split('1').length ? v : best), arr[0]);
    const ex = big === 0 ? 5 : big;
    r.step({
      lines: [1, 2], views: views({ g: { labels: [String(ex), 'second', 'first ^ second'], vals: [ex, null, null] }, gMarks: (() => { const m = {}; bits(ex).forEach((b, c) => { if (b === '1') m['1,' + c] = 'read'; }); return m; })(), arrMarks: big === 0 ? {} : { [arr.indexOf(big)]: 'read' } }),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 is worth 1, column 1 is worth 2, column 2 is worth 4, column 3 is worth 8. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p><code>arr</code> is the input and <code>prefix</code> is the list of running results being built ("prefix" means the first few items of a list). The small bit table shows the two numbers being combined in the current step and their result. <code>res</code> collects the answers. A shaded band on <code>arr</code> will show the range a query asks about.</p>`,
    });

    prefix[0] = 0; pDone[0] = 'done';
    r.step({
      lines: [2, 3], views: views({ pMarks: { 0: 'match' } }),
      html: `<p>${L(`<code>new int[n + 1]</code> makes ${n + 1} boxes, one more than the array has numbers.`, `<code>[0] * (n + 1)</code> makes a list of ${n + 1} boxes that all hold 0, one more than <code>arr</code> has numbers.`)} Box 0 stands for "the first 0 numbers": nothing has been combined yet, so <code>prefix[0] = 0</code>. Zero is the right starting value because XOR with 0 changes nothing.</p>`,
    });

    for (let i = 0; i < n; i++) {
      const a = prefix[i], out = a ^ arr[i];
      prefix[i + 1] = out;
      const calc = `<div class="calc">prefix[${i + 1}] = prefix[${i}] ^ arr[${i}] = ${bs(a)} ^ ${bs(arr[i])} = <b>${bs(out)}</b> (${out})</div>`;
      const html = i === 0
        ? `<p>i = 0. The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
          + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>` + calc
          + `<p>The running result so far (amber, 0) is combined with <code>arr[0]</code> = ${arr[0]} (blue) and stored in the next box (green). XOR with 0 changes nothing, so <code>prefix[1]</code> is ${arr[0]} itself.</p>`
        : i === 1
          ? `<p>i = 1. Take the running result <code>prefix[1]</code> = ${a} (amber), mix in <code>arr[1]</code> = ${arr[1]} (blue), and store it in <code>prefix[2]</code>. Go down each column of the bit table: 1 where the two bits differ, 0 where they match.</p>` + calc
            + `<p>So <code>prefix[2]</code> is ${arr[0]} ^ ${arr[1]}, the first 2 numbers combined.</p>`
          : `<p>i = ${i}. Mix <code>arr[${i}]</code> = ${arr[i]} into the running result ${a}.</p>` + calc
            + `<p><code>prefix[${i + 1}]</code> now stands for the first ${i + 1} numbers combined: ${arr.slice(0, i + 1).join(' ^ ')}.</p>`;
      r.step({
        lines: [4, 5], html,
        views: views({
          arrMarks: { [i]: 'cur' }, arrPtr: { i }, pMarks: { [i]: 'read', [i + 1]: 'match' },
          g: { labels: [`prefix[${i}]`, `arr[${i}]`, `prefix[${i + 1}]`], vals: [a, arr[i], out] }, gMarks: rows(['read', 'cur', 'match']),
          vars: { i }, hot: ['i'],
        }),
      });
      pDone[i + 1] = 'done';
    }

    queries.forEach(([left, right], q) => {
      const hi = prefix[right + 1], lo = prefix[left], out = hi ^ lo;
      res[q] = out;
      const range = arr.slice(left, right + 1), head = arr.slice(0, left);
      const calc = `<div class="calc">res[${q}] = prefix[${right + 1}] ^ prefix[${left}] = ${bs(hi)} ^ ${bs(lo)} = <b>${bs(out)}</b> (${out})</div>`;
      const check = `<div class="calc">check: ${range.length > 1 ? range.join(' ^ ') + ' = ' : 'the range is the single number '}${out}</div>`;
      let html;
      if (q === 0) {
        html = `<p>Query 0 asks for positions ${left} to ${right} (the shaded band). <code>prefix[${right + 1}]</code> holds the first ${right + 1} number${right ? 's' : ''} combined, which reaches the end of the band. ${left === 0
          ? `<code>prefix[0]</code> is 0, because nothing comes before the band, and XOR with 0 changes nothing.`
          : `That is too much: it also contains the ${left} number${left === 1 ? '' : 's'} before the band (${head.join(', ')}), which <code>prefix[${left}]</code> holds on their own.`}</p>`
          + `<p>The key fact about XOR: a number XOR-ed with itself gives 0 (every bit matches), so mixing the same number in a second time <b>removes</b> it. XOR-ing the two prefix values makes the shared front part cancel${left === 0 ? ' (this first query has none)' : ''}, and only the band is left.</p>` + calc + check;
      } else {
        html = `<p>Query ${q}: positions ${left} to ${right}. <code>prefix[${right + 1}]</code> = ${hi} covers everything up to position ${right}; <code>prefix[${left}]</code> = ${lo} covers ${left === 0 ? 'nothing (it is the starting 0)' : `the ${left} number${left === 1 ? '' : 's'} before the band (${head.join(', ')})`}. XOR them and ${left === 0 ? 'the band is all that is there' : 'the front part cancels'}.</p>` + calc + check;
      }
      r.step({
        phase: 1, lines: q === 0 ? [7, 8, 9, 10] : [8, 9, 10], html,
        views: views({
          window: [left, right], arrPtr: left === right ? { 'left, right': left } : { left, right },
          pMarks: left === right + 1 ? {} : { [right + 1]: 'read', [left]: 'read' }, rMarks: { [q]: 'match' },
          g: { labels: [`prefix[${right + 1}]`, `prefix[${left}]`, `res[${q}]`], vals: [hi, lo, out] }, gMarks: rows(['read', 'read', 'match']),
          vars: { q, left, right }, hot: ['q', 'left', 'right'],
        }),
        answer: { label: 'res so far', text: '[' + res.filter(v => v !== '').join(', ') + ']' },
      });
      rDone[q] = 'done';
    });

    const all = {};
    res.forEach((v, k) => { all[k] = 'match'; });
    r.step({
      phase: queries.length ? 1 : 0, lines: [12], views: views({ rMarks: all }), done: true, answer: { label: 'Query answers', text: '[' + res.join(', ') + ']' },
      html: `<p><span class="eq">${queries.length ? `${queries.length === 1 ? 'The one query is' : 'All ' + queries.length + ' queries are'} answered: [${res.join(', ')}].` : 'There are no queries, so the answer list is empty.'}</span></p>`
        + `<p>Why it is correct: <code>prefix[right + 1]</code> is the range with everything before it mixed in, and <code>prefix[left]</code> is exactly that "everything before". XOR-ing a value in twice cancels it, so what remains is the range alone, found with one operation per query.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'xor-queries-of-a-subarray',
    category: 'Bit Manipulation',
    title: 'XOR Queries of a Subarray',
    subtitle: 'Prefix XOR: a range is two stored values',
    goal: 'For each range of positions, combine all the numbers in it with XOR.',
    complexity: 'O(n + q) time · O(n) space',
    idea: 'Each query asks for the XOR of all numbers between two positions. Walking through the range for every query costs up to n steps each time. Storing the running XOR after every number (a prefix list) lets any range be answered with one XOR, because the part before the range cancels itself.',
    insight: `prefix[k]  = arr[0] ^ arr[1] ^ ... ^ arr[k-1]
x ^ x = 0  <span class="k">mixing a number in twice removes it</span>
XOR of arr[left..right] = prefix[right + 1] ^ prefix[left]`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] xorQueries(int[] arr, int[][] queries) {',
        '    int n = arr.length;',
        '    int[] prefix = new int[n + 1];',
        '    for (int i = 0; i < n; i++) {',
        '        prefix[i + 1] = prefix[i] ^ arr[i];',
        '    }',
        '    int[] res = new int[queries.length];',
        '    for (int q = 0; q < queries.length; q++) {',
        '        int left = queries[q][0], right = queries[q][1];',
        '        res[q] = prefix[right + 1] ^ prefix[left];',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (0 to 15, up to 6)', type: 'ints', max: 6, min: 1, lo: 0, hi: 15, value: [1, 3, 4, 8] },
      { id: 'queries', label: 'queries as pairs: left right left right ... (up to 5 pairs)', type: 'ints', max: 10, min: 2, lo: 0, hi: 5, value: [0, 1, 1, 2, 0, 3, 3, 3] },
    ],
    presets: [
      { label: 'four queries', values: { arr: [1, 3, 4, 8], queries: [0, 1, 1, 2, 0, 3, 3, 3] } },
      { label: 'a range that gives 0', values: { arr: [4, 8, 2, 10], queries: [2, 3, 1, 3, 0, 0, 0, 3] } },
      { label: 'equal numbers cancel', values: { arr: [6, 6, 6, 6, 6], queries: [0, 4, 1, 2, 2, 4] } },
      { label: 'one number, one query', values: { arr: [5], queries: [0, 0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number of arr being mixed in' },
      { tone: 'read', label: 'reading: the stored prefix values being combined (in step 2: the 1 bits of an example)' },
      { tone: 'match', label: 'result: the value just computed, and at the end all answers' },
      { tone: 'done', label: 'finished: boxes already filled' },
      { label: 'shaded band: the range the current query asks about' },
      { label: 'columns 3..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 8,
    build,
  });
})();
