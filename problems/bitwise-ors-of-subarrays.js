/* Bitwise ORs of Subarrays: keep the set of ORs of all subarrays ending at the current index; extend each by the next number. */
(function () {
  const { recorder, both } = AlgoLab;
  const W = 4, COLS = ['3', '2', '1', '0'], WORTH = [8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const BLANK = Array(W).fill('');
  const rowMarks = (row, tone) => { const m = {}; for (let c = 0; c < W; c++) m[row + ',' + c] = tone; return m; };

  function build({ arr }, L) {
    const N = L('next', 'nxt');                     /* the set being built: the name each language's code uses */
    const n = arr.length, r = recorder(['Stretch every subarray by one number']);
    /* each entry: v = an OR value, j = start index of one subarray that produces it */
    let cur = [], next = [], curEnd = null;
    const res = [];
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const sub = (j, i) => `[${arr.slice(j, i + 1).join(', ')}]`;

    const views = (o = {}) => [
      { type: 'array', label: 'arr', items: arr, marks: o.arrMarks || {}, pointers: { x: o.i ?? null }, window: o.window },
      { type: 'grid', label: 'y, x and y | x written in bits (columns 3..0)', colLabels: COLS,
        rowLabels: ['worth', 'y', 'x', 'y | x'],
        cells: [WORTH.map(String), o.y == null ? BLANK : bits(o.y), o.x == null ? BLANK : bits(o.x), o.out == null ? BLANK : bits(o.out)],
        marks: o.gridMarks || {} },
      { type: 'array', label: curEnd == null ? 'cur: ORs of the subarrays that end at the previous number (none yet)' : `cur: ORs of all subarrays that end at index ${curEnd}`,
        items: cur.map(e => e.v), marks: o.curMarks || {}, emptyText: '(empty)' },
      { type: 'array', label: `${N}: ORs of all subarrays that end at x (being built)`, items: next.map(e => e.v), marks: o.nextMarks || {}, emptyText: '(empty)' },
      { type: 'array', label: 'res: every different OR found so far', items: res, marks: o.resMarks || {}, emptyText: '(empty)' },
    ];
    const soFar = () => ({ label: 'Different ORs so far', text: res.length });

    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> a subarray is a stretch of neighbouring numbers of <code>arr</code> = [${arr.join(', ')}]. Combine the numbers of each subarray with the bit operation OR. How many <b>different</b> results come out?</p>`
        + `<p><b>The plan:</b> working out every subarray separately takes about n × n ORs. The trick: OR can only switch bits on, never off, so all the subarrays that end at one position give only a handful of different results. Keep that small set, and when the next number arrives, OR it into each of them.</p>`,
    });
    const big = arr.reduce((b, v) => (bs(v).split('1').length > bs(b).split('1').length ? v : b), arr[0]);
    const exMarks = {};
    bits(big).forEach((b, c) => { if (b === '1') exMarks['2,' + c] = 'read'; });
    r.step({
      lines: [1, 2, 3], views: views({ x: big, gridMarks: exMarks }),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Each column has a place value, shown in the <code>worth</code> row, and a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${big} = ${bs(big)} = ${sumOf(big)}</div>`
        + `<p>The grid will show one calculation at a time: <code>y</code>, <code>x</code> and <code>y | x</code>. Below it are three <b>sets</b> (${L('a HashSet', 'a Python <code>set</code>')} is a collection that keeps each value only once): <code>cur</code>, <code>${N}</code> and <code>res</code>, the answer set.</p>`,
    });

    let saidOr = false, saidDup = false, saidSmall = false;
    for (let i = 0; i < n; i++) {
      const x = arr[i];
      next = [{ v: x, j: i }];
      r.step({
        answer: soFar(), lines: [4, 5, 6],
        views: views({ i, x, arrMarks: { [i]: 'cur' }, window: [i, i], gridMarks: rowMarks(2, 'cur'), nextMarks: { 0: 'cur' } }),
        html: (i === 0
          ? `<p><code>${L('for (int x : arr)', 'for x in arr')}</code> hands us the numbers one at a time; first x = ${x}. Every subarray that ends at x is either <b>x alone</b>, or an earlier subarray stretched by one number to include x.</p><p>Start a fresh set <code>${N}</code> and put x itself in: the subarray [${x}], whose OR is just ${x}. <code>cur</code> is still empty, because nothing ends before the first number, so the inner loop has nothing to do.</p>`
          : `<p>Next number: x = ${x} (index ${i}). Start a fresh <code>${N}</code> and put in x alone, the subarray [${x}]. After this, each value of <code>cur</code> (${cur.map(e => e.v).join(', ')}) gets stretched by x.</p>`),
      });

      cur.forEach((e, ci) => {
        const out = e.v | x, at = next.findIndex(t => t.v === out), isNew = at < 0;
        if (isNew) next.push({ v: out, j: e.j });
        const pos = isNew ? next.length - 1 : at;
        const routine = repeat(isNew ? 'new' : 'dup');
        const calc = `<div class="calc">y | x = ${bs(e.v)} | ${bs(x)} = <b>${bs(out)}</b> (${out})</div>`;
        let html = `<p>y = ${e.v} is the OR of ${sub(e.j, i - 1)}, a subarray that ends just before x. Stretch it by x = ${x} to get ${sub(e.j, i)}: its OR is <code>y | x</code>.</p>`;
        if (!saidOr) {
          html += `<p>The operator <code>|</code> (OR) works on each column by itself: the result bit is 1 when <b>at least one</b> of the two bits is 1.</p>`
            + `<div class="calc">0 | 0 = 0&nbsp;&nbsp;&nbsp;0 | 1 = 1&nbsp;&nbsp;&nbsp;1 | 0 = 1&nbsp;&nbsp;&nbsp;1 | 1 = 1</div>`;
          saidOr = true;
        }
        html += calc;
        if (isNew) html += `<p><span class="eq">${out} goes into <code>${N}</code>.</span></p>`;
        else {
          html += `<p><span class="rd">${out} is already in <code>${N}</code></span> (amber), so the set does not change.${saidDup ? '' : ` Two different subarrays, ${sub(next[at].j, i)} and ${sub(e.j, i)}, have the same OR. This is why the sets stay small.`}</p>`;
          saidDup = true;
        }
        r.step({
          routine, recap: isNew ? `${sub(e.j, i)}: ${e.v} | ${x} = ${out}, added to ${N}` : `${sub(e.j, i)}: ${e.v} | ${x} = ${out}, already in ${N}`,
          answer: soFar(), lines: [7, 8],
          views: views({ i, y: e.v, x, out, arrMarks: { [i]: 'cur' }, window: [e.j, i],
            gridMarks: { ...rowMarks(1, 'read'), ...rowMarks(2, 'cur'), ...(isNew ? rowMarks(3, 'match') : {}) },
            curMarks: { [ci]: 'read' }, nextMarks: { [pos]: isNew ? 'match' : 'read' } }),
          html,
        });
      });

      const fresh = next.filter(e => !res.includes(e.v)).map(e => e.v);
      fresh.forEach(v => res.push(v));
      cur = next; curEnd = i;
      const resMarks = {};
      fresh.forEach(v => { resMarks[res.indexOf(v)] = 'match'; });
      const curMarks = {};
      cur.forEach((e, k) => { curMarks[k] = 'cur'; });
      let html = `<p>${i === 0 ? '' : 'Every value of the old <code>cur</code> has been stretched. '}<code>cur = ${N}</code>: the ${cur.length === 1 ? 'value' : `${cur.length} values`} ${cur.map(e => e.v).join(', ')} ${cur.length === 1 ? 'is the OR' : 'are the ORs'} of ${i ? `<b>all</b> ${i + 1} subarrays that end` : 'the only subarray that ends'} at index ${i}. <code>${L('res.addAll(cur)', 'res.update(cur)')}</code> pours ${cur.length === 1 ? 'it' : 'them'} into the answer set, which drops repeats.</p>`
        + (fresh.length ? `<p><span class="eq">New in res: ${fresh.join(', ')}.</span> It now holds ${res.length} value${res.length === 1 ? '' : 's'}.</p>` : `<p><span class="rd">Nothing new:</span> ${cur.length === 1 ? 'this value was' : 'these values were'} already in <code>res</code>, which still holds ${res.length}.</p>`);
      if (i >= 1 && !saidSmall) {
        html += `<p><code>cur</code> can never grow long: a longer stretch keeps every 1 it had and can only gain more, so with ${W} columns at most ${W + 1} different values fit in it.</p>`;
        saidSmall = true;
      }
      r.step({
        answer: soFar(), lines: [10, 11],
        views: views({ i, x, arrMarks: { [i]: 'cur' }, window: [0, i], gridMarks: rowMarks(2, 'cur'), curMarks, resMarks }),
        html,
      });
      next = [];
    }

    const all = {};
    res.forEach((v, k) => { all[k] = 'match'; });
    r.step({
      lines: [13], views: views({ resMarks: all }), done: true, answer: { label: 'Different ORs', text: res.length },
      html: `<p><span class="eq">res holds ${res.length} different value${res.length === 1 ? '' : 's'}: ${res.join(', ')}. The answer is ${res.length}.</span></p>`
        + `<p>Why it is correct: every subarray ends at some index, and at each index <code>cur</code> held the OR of every subarray ending there, so no result was missed and the set counted each one once.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'bitwise-ors-of-subarrays',
    category: 'Bit Manipulation',
    title: 'Bitwise ORs of Subarrays',
    subtitle: 'A small set of ORs ending at each index',
    goal: 'OR together the numbers of every stretch of neighbours. Count how many different results there are.',
    complexity: 'O(n · 32) time · O(n · 32) space',
    idea: 'Count the different values you can get by OR-ing a subarray. Computing every subarray on its own takes about n × n ORs. Because OR only switches bits on, the subarrays ending at one index give at most about 32 different values, so it is enough to keep that small set and stretch each of its values by the next number.',
    insight: (fn => both(fn('next'), fn('nxt')))(nx => `${nx} = { x } + { y | x  for every y in cur }
<span class="k">cur = ORs of all subarrays ending at the previous index</span>
<span class="k">a longer stretch only gains 1 bits, so cur holds at most ~32 values</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int subarrayBitwiseORs(int[] arr) {',
        '    Set<Integer> res = new HashSet<>();',
        '    Set<Integer> cur = new HashSet<>();',
        '    for (int x : arr) {',
        '        Set<Integer> next = new HashSet<>();',
        '        next.add(x);',
        '        for (int y : cur) {',
        '            next.add(y | x);',
        '        }',
        '        cur = next;',
        '        res.addAll(cur);',
        '    }',
        '    return res.size();',
        '}',
      ],
    },
    inputs: [
      { id: 'arr', label: 'arr (1 to 6 numbers, each 0 to 15)', type: 'ints', max: 6, min: 1, lo: 0, hi: 15, value: [1, 2, 4, 2] },
    ],
    presets: [
      { label: 'mixed', values: { arr: [1, 2, 4, 2] } },
      { label: 'with a repeat', values: { arr: [1, 1, 2] } },
      { label: 'bits pile up', values: { arr: [8, 4, 6, 1, 3] } },
      { label: 'one number', values: { arr: [0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number x, and the set that has just become cur' },
      { tone: 'read', label: both('being read: the value y taken from cur (in next: the value that was already there)', 'being read: the value y taken from cur (in nxt: the value that was already there)') },
      { tone: 'match', label: both('accepted: a new OR value added to next or to res', 'accepted: a new OR value added to nxt or to res') },
      { label: 'the shaded band on arr is the subarray whose OR is being worked out' },
      { label: 'columns 3..0 are bit positions; the worth row is each column\'s place value' },
    ],
    answerHint: 'Different ORs so far: 0',
    openAt: 5,
    build,
  });
})();
