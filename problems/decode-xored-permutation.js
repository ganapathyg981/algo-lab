/* Decode XORed Permutation: XOR of 1..n, XORed with every second encoded value, leaves perm[0]; then unroll. */
(function () {
  const { recorder } = AlgoLab;
  const W = 4, COLS = ['3', '2', '1', '0'], WORTH = [8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');
  const rowMarks = (row, tone) => { const m = {}; for (let c = 0; c < W; c++) m[row + ',' + c] = tone; return m; };
  const ALL = { ...rowMarks(1, 'read'), ...rowMarks(2, 'read'), ...rowMarks(3, 'cur') };

  function build({ encoded }, L) {
    const n = encoded.length + 1;
    if (n % 2 === 0) throw new Error('encoded needs an even number of values, because the hidden list has an odd length.');
    /* check that the input really comes from a permutation of 1..n */
    let t0 = 0, r0 = 0;
    for (let v = 1; v <= n; v++) t0 ^= v;
    for (let i = 1; i < n - 1; i += 2) r0 ^= encoded[i];
    const chk = [t0 ^ r0];
    encoded.forEach((e, i) => chk.push(chk[i] ^ e));
    if ([...chk].sort((p, q) => p - q).some((v, i) => v !== i + 1)) throw new Error(`These values do not come from an arrangement of the numbers 1 to ${n}. Try one of the presets.`);

    const r = recorder(['XOR of 1 to n', 'XOR of all but perm[0]', 'Unroll the list']);
    const perm = Array(n).fill('?');
    let total = 0, rest = '–';
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const views = (o = {}) => {
      const rows = o.rows || [['', null], ['', null], ['', null]];
      return [
        { type: 'array', label: 'encoded: cell i holds perm[i] ^ perm[i+1]', items: encoded, marks: o.encMarks || {}, pointers: { i: o.i ?? null } },
        { type: 'array', label: 'perm: the hidden list we are rebuilding', items: perm, marks: o.permMarks || {} },
        { type: 'grid', label: 'the two values being combined, in bits (columns 3..0)', colLabels: COLS,
          rowLabels: ['worth', ...rows.map(x => x[0] || ' ')],
          cells: [WORTH.map(String), ...rows.map(x => (x[1] == null ? BLANK : bits(x[1])))], marks: o.gridMarks || {} },
        { type: 'vars', items: { n, total, rest }, hot: o.hot || [] },
      ];
    };
    const slots = () => ({ label: 'perm', slots: perm.map(v => (v === '?' ? null : String(v))) });

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> someone took the numbers 1 to ${n}, put them in a secret order <code>perm</code>, and gave us only <code>encoded</code> = [${encoded.join(', ')}], where each cell is two neighbours combined: <code>encoded[i] = perm[i] ^ perm[i+1]</code>. Rebuild <code>perm</code>.</p>`
        + `<p><b>The plan:</b> guessing the first number and testing each guess works but is slow. The trick: XOR has the rule "a number combined with itself disappears". Combine all of 1..${n}, then combine every second encoded value, which covers everything except perm[0]. What is left over is perm[0], and from it the rest follows one by one.</p>`,
    });
    const ex = Math.max(...encoded);
    const exMarks = {};
    bits(ex).forEach((b, c) => { if (b === '1') exMarks['2,' + c] = 'read'; });
    r.step({
      phase: 0, lines: [2, 3], views: views({ rows: [['', null], [String(ex), ex], ['', null]], gridMarks: exMarks }),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Each column has a place value (row <code>worth</code>), and a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p><code>encoded</code> is the input and <code>perm</code>, one cell longer (n = ${n}), is still all question marks. The bit grid shows the calculation of the current step. <code>total</code> and <code>rest</code> are two running results.</p>`,
    });

    for (let v = 1; v <= n; v++) {
      const old = total;
      total ^= v;
      r.step({
        routine: repeat('total'), recap: `total = ${old} ^ ${v} = ${total}`, phase: 0, lines: [4, 5],
        views: views({ rows: [['total', old], ['v', v], ['total ^ v', total]], gridMarks: ALL, hot: ['total'] }),
        html: (v === 1
          ? `<p>First combine the numbers 1 to ${n} themselves. The operator <code>^</code> (XOR, "exclusive or") works on each column by itself: the result bit is 1 when the two bits <b>differ</b> and 0 when they are the <b>same</b>.</p>`
            + `<div class="calc">0 ^ 0 = 0&nbsp;&nbsp;&nbsp;0 ^ 1 = 1&nbsp;&nbsp;&nbsp;1 ^ 0 = 1&nbsp;&nbsp;&nbsp;1 ^ 1 = 0</div>`
          : v === 2
            ? `<p>v = 2. Three facts about XOR that the whole method rests on: a number XORed with itself is 0 (every column matches), XOR with 0 changes nothing, and the order of the numbers does not matter.</p>`
            : `<p>v = ${v}: XOR it into <code>total</code>.</p>`)
          + `<div class="calc">total = ${bs(old)} ^ ${bs(v)} = <b>${bs(total)}</b> (${total})</div>`
          + (v === n ? `<p><code>perm</code> holds exactly these numbers in some order, and order does not matter, so <b>total = ${total} is also the XOR of all of perm</b>.</p>` : ''),
      });
    }
    const totalNote = `total = ${total} is the XOR of 1 to ${n}, which is the XOR of everything in <code>perm</code>, whatever its order.`;

    rest = 0;
    const covered = {};
    let first = true;
    for (let i = 1; i < n - 1; i += 2) {
      const old = rest;
      rest ^= encoded[i];
      covered[i] = 'path'; covered[i + 1] = 'path';
      r.step({
        routine: repeat('rest'), recap: `rest = ${old} ^ encoded[${i}] = ${rest}, now covers perm[1..${i + 1}]`, phase: 1, lines: [7, 8, 9],
        views: views({ i, encMarks: { [i]: 'read' }, permMarks: { ...covered },
          rows: [['rest', old], [`encoded[${i}]`, encoded[i]], ['new rest', rest]], gridMarks: ALL, hot: ['rest'] }),
        html: (first
          ? `<p>${totalNote}</p><p>Now a second result, <code>rest</code>, starting at 0. The loop visits only the odd indexes 1, 3, 5... of <code>encoded</code> (${L('<code>i += 2</code> jumps', 'the last <code>2</code> in <code>range(1, n - 1, 2)</code> is the step: it jumps')} two cells). <code>encoded[1]</code> is perm[1] ^ perm[2], so XOR-ing it in puts those two hidden numbers (purple) into <code>rest</code>.</p>`
          : `<p><code>encoded[${i}]</code> is perm[${i}] ^ perm[${i + 1}]: two more hidden numbers go into <code>rest</code>, and none is used twice.</p>`)
          + `<div class="calc">rest = ${bs(old)} ^ ${bs(encoded[i])} = <b>${bs(rest)}</b> (${rest})</div>`
          + (i + 2 >= n - 1 ? `<p>Now <code>rest</code> is the XOR of perm[1] up to perm[${n - 1}]: every hidden number <b>except perm[0]</b>.</p>` : ''),
      });
      first = false;
    }

    perm[0] = total ^ rest;
    r.step({
      phase: 1, lines: [11, 12], answer: slots(),
      views: views({ permMarks: { ...covered, 0: 'match' }, rows: [['total', total], ['rest', rest], ['perm[0]', perm[0]]],
        gridMarks: { ...rowMarks(1, 'read'), ...rowMarks(2, 'read'), ...rowMarks(3, 'match') }, hot: ['total', 'rest'] }),
      html: `<p><code>total</code> is perm[0] ^ perm[1] ^ ... ^ perm[${n - 1}], and <code>rest</code> is the same without perm[0]. XOR the two: each of perm[1] to perm[${n - 1}] appears twice and cancels itself, so only perm[0] is left.</p>`
        + `<div class="calc">perm[0] = total ^ rest = ${bs(total)} ^ ${bs(rest)} = <b>${bs(perm[0])}</b> (${perm[0]})</div>`
        + `<p>This is why the length must be odd: only then do the pairs (1,2), (3,4), ... cover everything after perm[0] exactly.</p>`,
    });

    for (let i = 0; i < n - 1; i++) {
      perm[i + 1] = perm[i] ^ encoded[i];
      const pm = {};
      for (let t = 0; t < i; t++) pm[t] = 'done';
      pm[i] = 'read'; pm[i + 1] = 'cur';
      r.step({
        routine: repeat('unroll'), recap: `perm[${i + 1}] = ${perm[i]} ^ ${encoded[i]} = ${perm[i + 1]}`, phase: 2, lines: [13, 14], answer: slots(),
        views: views({ i, encMarks: { [i]: 'read' }, permMarks: pm,
          rows: [[`perm[${i}]`, perm[i]], [`encoded[${i}]`, encoded[i]], [`perm[${i + 1}]`, perm[i + 1]]], gridMarks: ALL }),
        html: (i === 0
          ? `<p>With perm[0] = ${perm[0]} known, each next number follows from the one before. We know encoded[0] = perm[0] ^ perm[1]. XOR both sides with perm[0]: on the right perm[0] meets itself and disappears, which leaves perm[1].</p>`
          : `<p>The same step again: perm[${i}] = ${perm[i]} is known, and encoded[${i}] = perm[${i}] ^ perm[${i + 1}], so XOR-ing the two cancels perm[${i}] and leaves perm[${i + 1}].</p>`)
          + `<div class="calc">perm[${i + 1}] = perm[${i}] ^ encoded[${i}] = ${bs(perm[i])} ^ ${bs(encoded[i])} = <b>${bs(perm[i + 1])}</b> (${perm[i + 1]})</div>`,
      });
    }

    const fm = {};
    perm.forEach((v, k) => { fm[k] = 'match'; });
    r.step({
      phase: 2, lines: [16], views: views({ permMarks: fm }), done: true, answer: { label: 'perm', text: `[${perm.join(', ')}]` },
      html: `<p><span class="eq">perm = [${perm.join(', ')}].</span> It uses each of the numbers 1 to ${n} exactly once.</p>`
        + `<p>Why it is correct: perm[0] is the only value that survives when everything else is cancelled in pairs, and each later number is forced by its neighbour and the encoded value between them. Check one: ${perm[0]} ^ ${perm[1]} = ${perm[0] ^ perm[1]}, which is encoded[0].</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'decode-xored-permutation',
    category: 'Bit Manipulation',
    title: 'Decode XORed Permutation',
    subtitle: 'Cancel everything except perm[0], then unroll',
    goal: 'Rebuild a hidden ordering of 1..n from the XOR of each pair of neighbours.',
    complexity: 'O(n) time · O(1) extra space',
    idea: '<code>perm</code> is a hidden ordering of 1..n (n is odd) and <code>encoded[i] = perm[i] ^ perm[i+1]</code>. Guessing perm[0] and testing every guess is slow. The XOR of all of perm is simply 1 ^ 2 ^ ... ^ n, and the encoded values at odd indexes combine to everything except perm[0]; XOR-ing the two leaves perm[0], and each next number is the previous one XOR the encoded value.',
    insight: `total = 1 ^ 2 ^ ... ^ n         <span class="k">= XOR of all of perm</span>
rest  = enc[1] ^ enc[3] ^ ...   <span class="k">= XOR of perm[1..n-1]</span>
perm[0]   = total ^ rest        <span class="k">the rest cancels in pairs</span>
perm[i+1] = perm[i] ^ enc[i]`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] decode(int[] encoded) {',
        '    int n = encoded.length + 1;',
        '    int total = 0;',
        '    for (int v = 1; v <= n; v++) {',
        '        total ^= v;',
        '    }',
        '    int rest = 0;',
        '    for (int i = 1; i < n - 1; i += 2) {',
        '        rest ^= encoded[i];',
        '    }',
        '    int[] perm = new int[n];',
        '    perm[0] = total ^ rest;',
        '    for (int i = 0; i < n - 1; i++) {',
        '        perm[i + 1] = perm[i] ^ encoded[i];',
        '    }',
        '    return perm;',
        '}',
      ],
    },
    inputs: [
      { id: 'encoded', label: 'encoded (2, 4, 6 or 8 values from a hidden ordering of 1..n)', type: 'ints', max: 8, min: 2, lo: 1, hi: 15, value: [6, 5, 4, 6] },
    ],
    presets: [
      { label: '6 5 4 6', values: { encoded: [6, 5, 4, 6] } },
      { label: 'smallest: 3 1', values: { encoded: [3, 1] } },
      { label: 'seven numbers', values: { encoded: [3, 5, 3, 7, 5, 6] } },
      { label: 'hidden list is sorted', values: { encoded: [3, 1, 7, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the value being written' },
      { tone: 'read', label: 'being read: the two values that are XORed' },
      { tone: 'match', label: 'accepted: a number of perm that is now certain' },
      { tone: 'path', label: 'remembered: hidden numbers already folded into rest' },
      { tone: 'done', label: 'finished: perm cells filled earlier' },
      { label: 'columns 3..0 are bit positions; the worth row is each column\'s place value' },
    ],
    openAt: 9,
    build,
  });
})();
