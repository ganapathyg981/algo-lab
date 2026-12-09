/* Add Binary: add two bit strings column by column from the right, carrying into the next column. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ a, b }, L) {
    const S = L('sum', 'total');                    /* the running column sum: the name each language's code uses */
    if (!/^[01]+$/.test(a) || !/^[01]+$/.test(b)) throw new Error('Both strings may contain only the digits 0 and 1.');
    const la = a.length, lb = b.length, Wd = Math.max(la, lb) + 1;
    const r = recorder(['Add column by column', 'Reverse']);
    const cols = Array.from({ length: Wd }, (_, c) => String(Wd - 1 - c));
    const worth = cols.map(p => String(2 ** Number(p)));
    const place = (s) => Array.from({ length: Wd }, (_, c) => (c - (Wd - s.length) >= 0 ? s[c - (Wd - s.length)] : ''));
    const carryRow = Array(Wd).fill(''), ansRow = Array(Wd).fill('');
    const appended = [];
    let i = la - 1, j = lb - 1, carry = 0, sum = null;
    const ansMarks = {};
    const views = (marks, hot, resItems, resMarks) => [
      { type: 'grid', label: 'the sum, written like school addition (column 0 on the right)', colLabels: cols,
        rowLabels: ['worth', 'carry', 'a', 'b', 'answer'],
        cells: [worth, carryRow, place(a), place(b), ansRow], marks: { ...ansMarks, ...marks } },
      { type: 'array', label: L('res (digits in the order they were appended)', resItems ? 'reversed(res), joined into one string (reading order)' : 'res (a list of digit strings, in the order they were appended)'), items: resItems || appended, marks: resMarks || {}, emptyText: '(empty)' },
      { type: 'vars', items: { i, j, carry, [S]: sum == null ? '–' : sum }, hot: hot || [] },
    ];
    const dec = s => parseInt(s, 2);
    const sumOf = s => s.split('').map((ch, k) => (ch === '1' ? 2 ** (s.length - 1 - k) : null)).filter(v => v != null).join(' + ') || '0';

    r.step({
      lines: [1], views: views({}),
      html: `<p><b>Goal:</b> add the two binary numbers <b>${esc(a)}</b> and <b>${esc(b)}</b> and give the result as a binary string.</p>`
        + `<p><b>The plan:</b> ${L('turning the strings into ordinary numbers fails when they are longer than a number can hold. So', 'Python could turn the strings into numbers, add them and turn the sum back, but the point here is to do the addition by hand. So')} add them the way sums are done on paper: start at the rightmost column, add the two digits, write one digit down and carry the rest into the next column.</p>`,
    });
    const m1 = {};
    place(a).forEach((ch, c) => { if (ch === '1') m1['2,' + c] = 'read'; });
    carryRow[Wd - 1] = '0';
    r.step({
      lines: [2, 3], views: views(m1),
      html: `<p><b>Reading the picture:</b> a binary number is a row of <b>bits</b>, digits that are each 0 or 1. Every column has a place value, shown in the <code>worth</code> row: column 0 on the right is worth 1, the next 2, then 4, doubling each time. A number is the sum of the columns that hold a 1.</p>`
        + `<div class="calc">a = ${esc(a)} = ${sumOf(a)} = ${dec(a)}</div>`
        + `<p>Rows <code>a</code> and <code>b</code> are lined up on the right. <code>carry</code> shows what was carried into each column and <code>answer</code> is the sum being written. <code>i</code> and <code>j</code> are the positions (counted from 0 at the left end of each string) of the next digit to read: they start at the last character, i = ${i} and j = ${j}. ${L('<code>res</code> is a <code>StringBuilder</code>, a string that can grow by appending characters at its end.', '<code>res</code> is a list that collects the answer digits as one-character strings, appended one at a time. They are joined into one string at the end.')}</p>`,
    });

    let saidChar = false, saidOut = false, saidSplit = false, saidThree = false, p = 0;
    while (i >= 0 || j >= 0 || carry > 0) {
      const c = Wd - 1 - p;                          /* grid column */
      const da = i >= 0 ? Number(a[i]) : null, db = j >= 0 ? Number(b[j]) : null;
      const cIn = carry;
      sum = cIn + (da || 0) + (db || 0);
      const mA = { ['1,' + c]: 'read', ['4,' + c]: 'cur' };
      if (da != null) mA['2,' + c] = 'read';
      if (db != null) mA['3,' + c] = 'read';
      const parts = [`carry ${cIn}`];
      if (da != null) parts.push(`a ${da}`);
      if (db != null) parts.push(`b ${db}`);
      const oi = i, oj = j;
      if (da != null) i--;
      if (db != null) j--;
      let html = `<p>Column ${p} (worth ${2 ** p}). Add up everything in this column: the carry coming in`
        + (da != null && db != null ? `, the digit of <code>a</code> and the digit of <code>b</code>.` : da != null ? ` and the digit of <code>a</code>.` : db != null ? ` and the digit of <code>b</code>.` : ` is all that is left.`) + `</p>`
        + `<div class="calc">${S} = ${parts.join(' + ')} = <b>${sum}</b></div>`;
      if (!saidChar && (da != null || db != null)) {
        saidChar = true;
        const nm = da != null ? 'a' : 'b', ix = da != null ? oi : oj, ch = da != null ? da : db;
        html += L(`<p><code>${nm}.charAt(${ix})</code> is the character at position ${ix}, here '${ch}'. Characters are stored as codes, and subtracting the code of '0' turns the character '${ch}' into the number ${ch}. The <code>--</code> then moves the position one step left, ready for the next column.</p>`,
          `<p><code>${nm}[${ix}]</code> is the character at position ${ix}, here "${ch}". <code>int(...)</code> turns the character "${ch}" into the number ${ch}. Then <code>${da != null ? 'i' : 'j'} -= 1</code> moves the position one step left, ready for the next column.</p>`);
      }
      if (!saidOut && (da == null || db == null) && (da != null || db != null)) {
        saidOut = true;
        const nm = da == null ? 'a' : 'b', v = da == null ? 'i' : 'j';
        html += `<p><code>${nm}</code> has no digit in this column (<code>${v}</code> is -1), so its <code>if</code> is skipped and it adds nothing.</p>`;
      } else if (da == null && db == null) {
        html += `<p>Both strings are used up, but the loop keeps going because <code>carry > 0</code>: the carry still needs a column of its own.</p>`;
      }
      r.step({ phase: 0, lines: [4, 5, 6, 7], views: views(mA, [S]), html });

      const digit = sum % 2;
      carry = Math.floor(sum / 2);
      ansRow[c] = String(digit);
      appended.push(digit);
      const mB = { ['4,' + c]: 'cur' };
      if (c - 1 >= 0) { carryRow[c - 1] = String(carry); mB['1,' + (c - 1)] = 'path'; }
      let hb;
      if (!saidSplit) {
        saidSplit = true;
        hb = `<p>A column can hold only 0 or 1, so the sum ${sum} is split in two. <code>${S} % 2</code> is the remainder after dividing by 2: the digit that stays in this column. <code>${L('sum / 2', 'total // 2')}</code> (division that drops the fraction) is the carry: how many 2s there are, and each is worth one unit of the next column. It is like 7 + 5 = 12 on paper: write 2, carry 1.</p>`;
      } else if (sum === 3 && !saidThree) {
        saidThree = true;
        hb = `<p>Three 1s met in this column. 3 is one 2 and one left over: the 1 stays here and the 2 is carried.</p>`;
      } else {
        hb = `<p>Split the sum ${sum}: one digit stays, the rest is carried.</p>`;
      }
      hb += `<div class="calc">${sum} % 2 = <b>${digit}</b> → write ${digit}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;${sum} ${L('/', '//')} 2 = <b>${carry}</b> → carry ${carry}</div>`
        + `<p>The digit ${digit} is appended to <code>res</code>${L('', ` (as the string "${digit}")`)}${c - 1 >= 0 ? `, and the carry ${carry} waits above column ${p + 1} (purple)` : ''}.</p>`;
      r.step({ lines: [8, 9], views: views(mB, ['carry'], null, { [appended.length - 1]: 'cur' }), html: hb,
        answer: { label: 'Digits so far (right to left)', text: appended.join(' ') } });
      ansMarks['4,' + c] = 'match';
      p++;
    }

    sum = null;
    const out = appended.slice().reverse().join('');
    const rm = {};
    out.split('').forEach((_, k) => { rm[k] = 'match'; });
    r.step({
      phase: 1, lines: [4, 11], views: views({}, [], out.split(''), rm), done: true, answer: { label: 'Sum', text: out },
      html: `<p>No digits are left and the carry is 0, so the loop stops. The digits were appended lowest column first (${appended.join(', ')}), so ${L('<code>reverse()</code> flips them into reading order.', '<code>reversed(res)</code> walks them from last to first, and <code>"".join(...)</code> glues them into one string in reading order.')} <span class="eq">Result: "${out}".</span></p>`
        + `<p>Why it is correct: every column was added exactly as on paper, with nothing lost because the overflow was always carried on. Check in everyday numbers: ${dec(a)} + ${dec(b)} = ${dec(a) + dec(b)}, and ${out} = ${sumOf(out)} = ${dec(out)}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'add-binary',
    category: 'Bit Manipulation',
    title: 'Add Binary',
    subtitle: 'School addition with a carry, right to left',
    goal: 'Add two numbers that are given as strings of 0s and 1s, and return the sum as such a string.',
    complexity: 'O(max(m, n)) time · O(max(m, n)) space',
    idea: both('Add two binary strings. Converting them to numbers first breaks for long strings, because an <code>int</code> has only 32 bits. Instead add digit by digit from the right, exactly like addition on paper: write <code>sum % 2</code>, carry <code>sum / 2</code>.',
      'Add two binary strings. Python could convert them to numbers and back, but the exercise is to do the addition by hand. So add digit by digit from the right, exactly like addition on paper: write <code>total % 2</code>, carry <code>total // 2</code>.'),
    insight: both(`sum = carry + digit of a + digit of b   <span class="k">0, 1, 2 or 3</span>
write sum % 2     <span class="k">the digit that stays</span>
carry sum / 2     <span class="k">goes to the next column</span>`,
    `total = carry + digit of a + digit of b   <span class="k">0, 1, 2 or 3</span>
write total % 2     <span class="k">the digit that stays</span>
carry total // 2    <span class="k">goes to the next column</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static String addBinary(String a, String b) {',
        '    StringBuilder res = new StringBuilder();',
        '    int i = a.length() - 1, j = b.length() - 1, carry = 0;',
        '    while (i >= 0 || j >= 0 || carry > 0) {',
        '        int sum = carry;',
        "        if (i >= 0) sum += a.charAt(i--) - '0';",
        "        if (j >= 0) sum += b.charAt(j--) - '0';",
        '        res.append(sum % 2);',
        '        carry = sum / 2;',
        '    }',
        '    return res.reverse().toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'a', label: 'a (0s and 1s, up to 8)', type: 'text', max: 8, min: 1, value: '1011' },
      { id: 'b', label: 'b (0s and 1s, up to 8)', type: 'text', max: 8, min: 1, value: '111' },
    ],
    presets: [
      { label: '1011 + 111', values: { a: '1011', b: '111' } },
      { label: 'no carries', values: { a: '1010', b: '101' } },
      { label: 'carry ripples', values: { a: '1111111', b: '1' } },
      { label: '0 + 0', values: { a: '0', b: '0' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the answer digit of the current column' },
      { tone: 'read', label: 'reading: the digits and carry being added (in step 2: the 1 bits of a)' },
      { tone: 'match', label: 'result: answer digits already written' },
      { tone: 'path', label: 'remembered: the carry waiting for the next column' },
      { label: 'column labels count from 0 on the right; the worth row is each column\'s place value' },
    ],
    openAt: 3,
    build,
  });
})();
