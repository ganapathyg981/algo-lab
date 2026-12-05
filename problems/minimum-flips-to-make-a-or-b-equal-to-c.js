/* Minimum Flips to Make a OR b Equal to c: handle one bit column at a time; each column has its own cheapest fix. */
(function () {
  const { recorder } = AlgoLab;
  const W = 8, COLS = ['7', '6', '5', '4', '3', '2', '1', '0'], WORTH = [128, 64, 32, 16, 8, 4, 2, 1];
  const bs = n => n.toString(2).padStart(W, '0');
  const bits = n => bs(n).split('');
  const sumOf = n => WORTH.filter((w, c) => bits(n)[c] === '1').join(' + ') || '0';
  const show = n => `${n} (${n.toString(2)})`;

  function build({ a: A, b: B, c: C }) {
    const r = recorder(['Column by column']);
    let a = A, b = B, c = C, flips = 0, x = null, y = null, z = null;
    const need = Array(W).fill('');                   /* flips needed per grid column, filled as the run goes */
    const kept = {};                                   /* marks that stay: verdict of each finished column */
    const views = (marks, hot) => [
      { type: 'grid', label: 'a, b and c as they were at the start, in bits (columns 7..0)', colLabels: COLS,
        rowLabels: ['worth', 'a', 'b', 'a | b', 'c', 'flips here'],
        cells: [WORTH.map(String), bits(A), bits(B), bits(A | B), bits(C), need.slice()],
        marks: { ...kept, ...(marks || {}) } },
      { type: 'vars', items: { a: show(a), b: show(b), c: show(c), x: x == null ? '–' : x, y: y == null ? '–' : y, z: z == null ? '–' : z, flips }, hot: hot || [] },
    ];
    const soFar = () => ({ label: 'Flips so far', text: flips });

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> a = ${A}, b = ${B}, c = ${C}. One <b>flip</b> changes a single bit of <code>a</code> or of <code>b</code> from 0 to 1 or from 1 to 0. Use as few flips as possible so that <code>a | b</code> becomes equal to <code>c</code>.</p>`
        + `<p><b>The plan:</b> trying out combinations of flips would take forever. The trick: OR treats every bit column separately, so each column can be repaired on its own. Look at the three bits of one column, count the flips that column needs, and add the columns up.</p>`,
    });
    const ex = A || B || C || 5;
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> a computer stores a number as a row of <b>bits</b>, switches that are each 0 or 1. Each column has a place value (row <code>worth</code>), and a number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">${ex} = ${bs(ex)} = ${sumOf(ex)}</div>`
        + `<p>The operator <code>|</code> (OR) works on each column by itself: the result is 1 when <b>at least one</b> of the two bits is 1.</p>`
        + `<div class="calc">0 | 0 = 0&nbsp;&nbsp;&nbsp;0 | 1 = 1&nbsp;&nbsp;&nbsp;1 | 0 = 1&nbsp;&nbsp;&nbsp;1 | 1 = 1</div>`
        + `<p>Row <code>a | b</code> is what OR gives right now; it has to end up looking like row <code>c</code>. Row <code>flips here</code> will collect the cost of each column. The chips show the code's variables.</p>`,
    });

    let k = 0, shownA = 0, saidShift = false;
    while (a > 0 || b > 0 || c > 0) {
      const g = W - 1 - k;                             /* grid column for bit k */
      x = a & 1; y = b & 1; z = c & 1;
      const colMarks = { ['1,' + g]: 'cur', ['2,' + g]: 'cur', ['4,' + g]: 'read' };
      shownA++;
      r.step({
        routine: shownA > 2, recap: `column ${k}: x = ${x}, y = ${y}, z = ${z}`, answer: soFar(),
        lines: [3, 4], views: views(colMarks, ['x', 'y', 'z']),
        html: (k === 0
          ? `<p>At least one of a, b, c is above 0, so there is still a 1 somewhere and the loop runs. Start with column 0. <code>a &amp; 1</code> picks out the lowest bit of a: <code>&amp;</code> (AND) gives 1 only where <b>both</b> bits are 1, and the number 1 is 00000001, so every column except column 0 is wiped out.</p>`
            + `<div class="calc">x = a &amp; 1 = ${bs(a)} &amp; 00000001 = <b>${x}</b></div><div class="calc">y = b &amp; 1 = ${bs(b)} &amp; 00000001 = <b>${y}</b></div><div class="calc">z = c &amp; 1 = ${bs(c)} &amp; 00000001 = <b>${z}</b></div>`
          : `<p>Something is still above 0, so go on with column ${k}. After ${k} shift${k === 1 ? '' : 's'} the code's numbers are a = ${show(a)}, b = ${show(b)}, c = ${show(c)}, and their lowest bit is the grid's column ${k}.</p>`
            + `<div class="calc">x = a &amp; 1 = <b>${x}</b>,  y = b &amp; 1 = <b>${y}</b>,  z = c &amp; 1 = <b>${z}</b></div>`),
      });

      let add, lines, why;
      if (z === 1) {
        lines = [5, 6, 10];
        if (x === 0 && y === 0) { add = 1; why = `<p>Column ${k}: c wants a <b>1</b> here (z = 1), but x = 0 and y = 0 give 0 | 0 = 0. <span class="no">Wrong.</span> Switching on either one of the two bits is enough: <b>1 flip</b>.</p>`; }
        else { add = 0; why = `<p>Column ${k}: c wants a <b>1</b> here (z = 1), and x | y = ${x} | ${y} = 1 already. <span class="eq">Nothing to flip.</span></p>`; }
      } else {
        lines = [5, 7, 8, 10];
        add = x + y;
        why = `<p>Column ${k}: c wants a <b>0</b> here (z = 0). OR gives 0 only when <b>both</b> bits are 0, so every 1 in this column has to be switched off. That is exactly <code>x + y</code> flips.</p>`
          + (add === 0 ? `<p><span class="eq">Both are 0 already: nothing to flip.</span></p>` : add === 1 ? `<p><span class="no">One of them is 1: 1 flip.</span></p>` : `<p><span class="no">Both are 1: 2 flips.</span></p>`);
      }
      const old = flips;
      flips += add;
      need[g] = String(add);
      kept['3,' + g] = add ? 'bad' : 'match';
      const a0 = a, b0 = b, c0 = c;
      a >>= 1; b >>= 1; c >>= 1;
      const shift = saidShift
        ? `<div class="calc">shift: a ${a0} → ${a},  b ${b0} → ${b},  c ${c0} → ${c}</div>`
        : `<p><code>a &gt;&gt;= 1</code> (shift right) slides every bit of a one column to the right; the lowest bit, the one just handled, falls off the end. The same happens to b and c, so the next column now sits in the lowest place.</p>`
          + `<div class="calc">a: ${bs(a0)} → ${bs(a)}  (${a0} → ${a})</div><div class="calc">b: ${bs(b0)} → ${bs(b)}  (${b0} → ${b})</div><div class="calc">c: ${bs(c0)} → ${bs(c)}  (${c0} → ${c})</div>`;
      saidShift = true;
      r.step({
        answer: soFar(), lines, views: views({ ...colMarks, ['5,' + g]: 'cur' }, add ? ['flips'] : []),
        html: why + `<div class="calc">flips = ${old} + ${add} = <b>${flips}</b></div>` + shift,
      });
      k++;
    }

    x = y = z = null;
    r.step({
      lines: [3, 12], views: views({}, ['flips']), done: true, answer: { label: 'Minimum flips', text: flips },
      html: (k === 0
        ? `<p>a, b and c are all 0 from the start, so the loop never runs: 0 | 0 = 0 already equals c.</p>`
        : `<p>a, b and c have all been shifted down to 0, so the loop stops: in every column further left all three bits are 0, and 0 | 0 = 0 already agrees with c.</p>`)
        + `<p><span class="eq">${flips} flip${flips === 1 ? '' : 's'} make${flips === 1 ? 's' : ''} a | b equal to ${C}.</span> ${flips ? 'The red cells are the columns that were wrong.' : k ? 'Every column already agreed (green).' : ''}</p>`
        + `<p>Why it is correct: a flip changes one column and no other, so the columns are independent, and each column was given the smallest number of flips that can fix it.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-flips-to-make-a-or-b-equal-to-c',
    category: 'Bit Manipulation',
    title: 'Minimum Flips to Make a OR b Equal to c',
    subtitle: 'Repair one bit column at a time',
    goal: 'Change as few single bits of a and b as possible so that a OR b equals c.',
    complexity: 'O(number of bits) time · O(1) space',
    idea: 'Flip as few bits of <code>a</code> and <code>b</code> as possible so that <code>a | b == c</code>. Trying combinations of flips is hopeless. OR works column by column, so each column is a tiny separate puzzle: if c has a 1 there, at least one of the two bits must be 1; if c has a 0, both must be 0.',
    insight: `c bit = 1:  x | y must be 1   <span class="k">→ 1 flip only if both are 0</span>
c bit = 0:  x and y must be 0 <span class="k">→ x + y flips</span>
<span class="k">n &amp; 1 = lowest bit of n,  n &gt;&gt;= 1 drops it</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int minFlips(int a, int b, int c) {',
        '    int flips = 0;',
        '    while (a > 0 || b > 0 || c > 0) {',
        '        int x = a & 1, y = b & 1, z = c & 1;',
        '        if (z == 1) {',
        '            if (x == 0 && y == 0) flips += 1;',
        '        } else {',
        '            flips += x + y;',
        '        }',
        '        a >>= 1; b >>= 1; c >>= 1;',
        '    }',
        '    return flips;',
        '}',
      ],
    },
    inputs: [
      { id: 'a', label: 'a (0 to 255)', type: 'int', lo: 0, hi: 255, value: 22 },
      { id: 'b', label: 'b (0 to 255)', type: 'int', lo: 0, hi: 255, value: 26 },
      { id: 'c', label: 'c (0 to 255)', type: 'int', lo: 0, hi: 255, value: 21 },
    ],
    presets: [
      { label: 'every case', values: { a: 22, b: 26, c: 21 } },
      { label: 'a=2 b=6 c=5', values: { a: 2, b: 6, c: 5 } },
      { label: 'already equal', values: { a: 1, b: 2, c: 3 } },
      { label: 'all zero', values: { a: 0, b: 0, c: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the bits of a and b in the current column, and its cost' },
      { tone: 'read', label: 'being compared: the bit of c that this column must produce' },
      { tone: 'match', label: 'accepted: a | b already agrees with c in this column' },
      { tone: 'bad', label: 'rejected: a | b disagrees with c in this column, flips are needed' },
      { label: 'the grid keeps the starting numbers; the chips show the code\'s shifted a, b, c as number (bits)' },
    ],
    answerHint: 'Flips so far: 0',
    openAt: 3,
    build,
  });
})();
