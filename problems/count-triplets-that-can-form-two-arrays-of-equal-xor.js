/* Count Triplets That Can Form Two Arrays of Equal XOR: prefix XOR; equal prefix values mark a stretch whose XOR is 0. */
(function () {
  const { recorder } = AlgoLab;
  const W = 4, COLS = ['3', '2', '1', '0'], WORTH = [8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');
  const rowMarks = (row, tone) => { const m = {}; for (let c = 0; c < W; c++) m[row + ',' + c] = tone; return m; };
  const xorOf = list => list.reduce((s, v) => s ^ v, 0);

  function build({ arr }) {
    const n = arr.length, r = recorder(['Build prefix XORs', 'Compare prefix values']);
    const pre = [0];
    const preShown = [0, ...arr.map(() => '·')];
    let res = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const sub = (i, k) => `[${arr.slice(i, k + 1).join(', ')}]`;

    /* o.rows = [[label, value|null] x 3] for the bit grid */
    const views = (o = {}) => {
      const rows = o.rows || [['', null], ['', null], ['', null]];
      return [
        { type: 'array', label: 'arr', items: arr, marks: o.arrMarks || {}, pointers: { i: o.i ?? null, k: o.k ?? null }, window: o.window },
        { type: 'array', label: 'pre: cell j holds the XOR of the first j numbers of arr', items: preShown, marks: o.preMarks || {} },
        { type: 'grid', label: 'the two values being combined, in bits (columns 3..0)', colLabels: COLS,
          rowLabels: ['worth', ...rows.map(x => x[0] || ' ')],
          cells: [WORTH.map(String), ...rows.map(x => (x[1] == null ? BLANK : bits(x[1])))], marks: o.gridMarks || {} },
        { type: 'vars', items: { 'k - i': o.gap ?? '–', res }, hot: o.hot || [] },
      ];
    };
    const soFar = () => ({ label: 'Triplets so far', text: res });

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> in <code>arr</code> = [${arr.join(', ')}] pick three positions i &lt; j ≤ k. Let <b>a</b> = the XOR of arr[i] up to arr[j-1], and <b>b</b> = the XOR of arr[j] up to arr[k]. Count the triplets (i, j, k) where a equals b.</p>`
        + `<p><b>The plan:</b> trying every i, j, k and recomputing a and b is about n × n × n × n work. The trick: a equals b exactly when a ^ b is 0, and a ^ b is simply the XOR of the whole stretch arr[i..k]. So look for stretches whose XOR is 0; every place j where such a stretch can be cut gives one triplet. Stretch XORs come quickly from <b>prefix</b> XORs.</p>`,
    });
    const big = arr.reduce((b, v) => (bs(v).split('1').length > bs(b).split('1').length ? v : b), arr[0]);
    const exMarks = {};
    bits(big).forEach((b, c) => { if (b === '1') exMarks['2,' + c] = 'read'; });
    r.step({
      lines: [2, 3], views: views({ rows: [['', null], [String(big), big], ['', null]], gridMarks: exMarks }),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Each column has a place value (row <code>worth</code>), and a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${big} = ${bs(big)} = ${sumOf(big)}</div>`
        + `<p><code>arr</code> is the input, with pointers <code>i</code> and <code>k</code> for the two ends of a stretch. <code>pre</code> is one cell longer: cell j will hold the XOR of the first j numbers (a "prefix"), and cell 0 is 0 because nothing has been taken yet. The bit grid shows the calculation of the current step, and <code>res</code> counts triplets.</p>`,
    });

    for (let i = 0; i < n; i++) {
      const out = pre[i] ^ arr[i];
      pre.push(out);
      preShown[i + 1] = out;
      r.step({
        phase: 0, lines: [4, 5], answer: soFar(),
        views: views({ i, arrMarks: { [i]: 'read' }, preMarks: { [i]: 'read', [i + 1]: 'cur' },
          rows: [[`pre[${i}]`, pre[i]], [`arr[${i}]`, arr[i]], [`pre[${i + 1}]`, out]],
          gridMarks: { ...rowMarks(1, 'read'), ...rowMarks(2, 'read'), ...rowMarks(3, 'cur') } }),
        html: (i === 0
          ? `<p>Fill <code>pre</code> from left to right: each cell is the cell before it, combined with one more number of <code>arr</code>. The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
            + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>`
          : i === 1
            ? `<p>Next prefix: go down each column of the two amber rows and write 1 where the two bits differ. Two facts to remember: a number XORed with itself is 0 (every column matches), and XOR with 0 changes nothing.</p>`
            : `<p>Next prefix, the same way: the cell before, XORed with <code>arr[${i}]</code>.</p>`)
          + `<div class="calc">pre[${i + 1}] = pre[${i}] ^ arr[${i}] = ${bs(pre[i])} ^ ${bs(arr[i])} = <b>${bs(out)}</b> (${out})</div>`
          + `<p>So ${sub(0, i)} XORs to ${out}.</p>`,
      });
    }

    let saidWhy = false, saidCut = false;
    for (let i = 0; i < n; i++) {
      for (let k = i + 1; k < n; k++) {
        const s = pre[i] ^ pre[k + 1], hit = s === 0;
        const base = {
          i, k, window: [i, k], preMarks: { [i]: 'read', [k + 1]: 'read' },
          rows: [[`pre[${i}]`, pre[i]], [`pre[${k + 1}]`, pre[k + 1]], [`XOR of arr[${i}..${k}]`, s]],
        };
        const why = saidWhy ? '' : `<p>Now try every stretch arr[i..k] of two or more numbers. <code>pre[${k + 1}]</code> is ${sub(0, k)} XORed together and <code>pre[${i}]</code> is ${i === 0 ? 'nothing at all' : `${sub(0, i - 1)} XORed together`}. XOR the two and the shared front part cancels itself (x ^ x = 0), which leaves exactly the XOR of ${sub(i, k)}. So the stretch XORs to 0 exactly when the two prefix values are <b>equal</b>.</p>`;
        saidWhy = true;
        const calc = `<div class="calc">pre[${i}] ^ pre[${k + 1}] = ${bs(pre[i])} ^ ${bs(pre[k + 1])} = <b>${bs(s)}</b> (${s})</div>`;
        if (hit) {
          const gap = k - i, old = res;
          res += gap;
          const cuts = [];
          for (let j = i + 1; j <= k; j++) cuts.push(`<div class="calc">(${i}, ${j}, ${k}): a = ${sub(i, j - 1)} → ${xorOf(arr.slice(i, j))},  b = ${sub(j, k)} → ${xorOf(arr.slice(j, k + 1))}</div>`);
          const am = {};
          for (let t = i; t <= k; t++) am[t] = 'match';
          r.step({
            phase: 1, lines: [8, 9, 10], answer: soFar(),
            views: views({ ...base, arrMarks: am, gap, hot: ['k - i', 'res'], gridMarks: { ...rowMarks(1, 'read'), ...rowMarks(2, 'read'), ...rowMarks(3, 'match') } }),
            html: why + `<p>i = ${i}, k = ${k}: <span class="eq">pre[${i}] and pre[${k + 1}] are both ${pre[i]}</span>, so ${sub(i, k)} XORs to 0.</p>${calc}`
              + (saidCut
                ? `<p>The stretch can be cut at ${gap} place${gap === 1 ? '' : 's'} (j = ${gap === 1 ? k : `${i + 1} to ${k}`}), and each cut gives equal halves:</p>`
                : `<p>Cut this stretch anywhere into a left part a and a right part b. Their XOR is the XOR of the whole stretch, 0, and two numbers XOR to 0 only when they are equal. So <b>every</b> cut works. The cut j can be ${gap === 1 ? `only ${k}` : `any of ${i + 1} to ${k}`}: that is <code>k - i</code> = ${gap} triplet${gap === 1 ? '' : 's'}.</p>`)
              + cuts.join('')
              + `<div class="calc">res = ${old} + ${gap} = <b>${res}</b></div>`,
          });
          saidCut = true;
        } else {
          const routine = k !== i + 1 && repeat('miss');
          r.step({
            routine, recap: `${sub(i, k)} XORs to ${s}, not 0`, phase: 1, lines: [8, 9], answer: soFar(),
            views: views({ ...base, gridMarks: { ...rowMarks(1, 'read'), ...rowMarks(2, 'read'), ...rowMarks(3, 'bad') } }),
            html: why + `<p>i = ${i}, k = ${k}: <span class="no">pre[${i}] = ${pre[i]} and pre[${k + 1}] = ${pre[k + 1]} differ</span>, so ${sub(i, k)} XORs to ${s}, not 0.</p>${calc}`
              + `<p>No cut of this stretch can give equal halves, so <code>res</code> stays ${res}.</p>`,
          });
        }
      }
    }

    r.step({
      phase: 1, lines: [14], views: views({ hot: ['res'] }), done: true, answer: { label: 'Triplets with a = b', text: res },
      html: (n < 2
        ? `<p>With a single number there is no stretch of two numbers to cut, so the loops find nothing. <span class="no">0 triplets.</span></p>`
        : res ? `<p>Every stretch has been tried. <span class="eq">${res} triplet${res === 1 ? '' : 's'} (i, j, k) give${res === 1 ? 's' : ''} a = b.</span></p>`
          : `<p>Every stretch has been tried. <span class="no">No stretch XORs to 0, so there are 0 triplets.</span></p>`)
        + `<p>Why it is correct: a = b holds exactly when the whole stretch arr[i..k] XORs to 0, the prefix values tell us that for every stretch, and each such stretch was counted once for every cut j it allows.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'count-triplets-that-can-form-two-arrays-of-equal-xor',
    category: 'Bit Manipulation',
    title: 'Count Triplets That Can Form Two Arrays of Equal XOR',
    subtitle: 'Equal prefix XORs mean the stretch between them is 0',
    goal: 'Count the ways to pick a stretch and cut it in two so that both parts have the same XOR.',
    complexity: 'O(n²) time · O(n) space',
    idea: 'Count triplets i &lt; j ≤ k where the XOR of arr[i..j-1] equals the XOR of arr[j..k]. Trying every triplet and recomputing both parts is far too slow. The two parts are equal exactly when the whole stretch arr[i..k] XORs to 0, and then every cut j works. A prefix XOR array answers "does this stretch XOR to 0?" by comparing two cells.',
    insight: `a == b   exactly when   a ^ b == 0
a ^ b = XOR of arr[i..k] = pre[i] ^ pre[k+1]
<span class="k">so pre[i] == pre[k+1]  →  k - i triplets (one per cut j)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int countTriplets(int[] arr) {',
        '    int n = arr.length, res = 0;',
        '    int[] pre = new int[n + 1];',
        '    for (int i = 0; i < n; i++) {',
        '        pre[i + 1] = pre[i] ^ arr[i];',
        '    }',
        '    for (int i = 0; i < n; i++) {',
        '        for (int k = i + 1; k < n; k++) {',
        '            if (pre[i] == pre[k + 1]) {',
        '                res += k - i;',
        '            }',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (1 to 6 numbers, each 0 to 15)', type: 'ints', max: 6, min: 1, lo: 0, hi: 15, value: [2, 3, 1, 6, 7] },
    ],
    presets: [
      { label: '2 3 1 6 7', values: { arr: [2, 3, 1, 6, 7] } },
      { label: 'all ones', values: { arr: [1, 1, 1, 1, 1] } },
      { label: 'no triplet', values: { arr: [2, 3, 4] } },
      { label: 'one number', values: { arr: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the prefix cell being written' },
      { tone: 'read', label: 'being read: the two values that are XORed or compared' },
      { tone: 'match', label: 'accepted: a stretch that XORs to 0' },
      { tone: 'bad', label: 'rejected: the stretch does not XOR to 0' },
      { label: 'the shaded band on arr is the stretch arr[i..k] being tested' },
    ],
    answerHint: 'Triplets so far: 0',
    openAt: 8,
    build,
  });
})();
