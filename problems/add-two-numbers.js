/* Add Two Numbers: column addition on two digit lists (ones digit first), with a carry and a dummy head. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ l1, l2 }, L) {
    const sm = L('sum', 'total'), NULL = L('null', 'None');
    const A = l1.slice(), B = l2.slice();
    const r = recorder(['Add column by column']);
    const num = d => String(Number(d.slice().reverse().join('')));
    const n1 = num(A), n2 = num(B);
    let i = 0, j = 0, carry = 0, sum = null;
    const res = [];
    let final = false;
    const nm = (arr, k) => (k < arr.length ? String(arr[k]) : 'null');

    const views = (o = {}) => {
      const mA = {}, mB = {}, mR = {};
      for (let k = 0; k < i; k++) mA[k] = 'done';
      for (let k = 0; k < j; k++) mB[k] = 'done';
      if (final) { mR[0] = 'dim'; res.forEach((_, k) => { mR[k + 1] = 'match'; }); }
      return [
        { type: 'array', kind: 'linked', label: `l1: the number ${n1}, ones digit first`, items: A, marks: { ...mA, ...(o.a || {}) }, pointers: { l1: i } },
        { type: 'array', kind: 'linked', label: `l2: the number ${n2}, ones digit first`, items: B, marks: { ...mB, ...(o.b || {}) }, pointers: { l2: j } },
        { type: 'array', kind: 'linked', label: 'result, built behind the dummy node (ones digit first too)', items: ['dummy', ...res],
          marks: { ...mR, ...(o.r || {}) }, pointers: { tail: o.tail == null ? res.length : o.tail } },
        { type: 'vars', items: { carry, [sm]: sum == null ? '–' : sum }, hot: o.hot || [] },
      ];
    };
    const ans = () => ({ label: 'Digits so far', text: res.length ? res.join(' → ') : '(none yet)' });

    r.step({
      lines: [2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> add ${n1} and ${n2}. Each number is stored as a linked list, a chain of nodes joined by <code>.next</code> links, with one digit per node and the <b>ones digit first</b>: ${n1} is ${A.join(' → ')}. The answer must be a list in the same form.</p>`
        + `<p><b>The plan:</b> ${L('turning each list into an ordinary number and adding fails for long lists, because an <code>int</code> or <code>long</code> can hold only so many digits. Instead add', 'Python integers can grow as long as needed, so turning each list into an ordinary number and adding would work, but it builds huge numbers and skips the point of the exercise. Instead add')} the way it is done on paper: one column at a time starting from the ones, carrying 1 to the next column when a column reaches 10. The lists already start at the ones digit, so one walk is enough.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> each box is a node holding one digit, each arrow is its <code>.next</code>, and <b>null</b> means "no node"${L('', ' (Python writes it <code>None</code>)')}. <code>l1</code> and <code>l2</code> are pointers (names that refer to one node) on the digits of the current column.</p>`
        + `<p>The third row is the answer. It starts with a <b>dummy node</b>: an extra node with no real digit, created so there is always a node to attach the next digit to. <code>tail</code> points at the last node of the answer. The chips show <code>carry</code>, what is carried into the current column (0 at the start), and <code>${sm}</code>, the total of the current column.</p>`,
    });

    const seen = {};
    let col = 0, saidDiv = false, saidCarry = false;
    while (i < A.length || j < B.length || carry !== 0) {
      col++;
      const h1 = i < A.length, h2 = j < B.length, cin = carry;
      const d1 = h1 ? A[i] : 0, d2 = h2 ? B[j] : 0;
      const kind = `${h1}${h2}${cin}`;
      seen[kind] = (seen[kind] || 0) + 1;
      const i0 = i, j0 = j;
      sum = cin + d1 + d2;
      if (h1) i++;
      if (h2) j++;
      const parts = [`carry ${cin}`, h1 ? `${d1}` : null, h2 ? `${d2}` : null].filter(x => x != null);
      const why = h1 && h2 ? `<code>l1</code> is on ${d1} and <code>l2</code> is on ${d2}. Start from the carry, ${cin}, add both digits, and move both pointers to the next column.`
        : h1 ? `<code>l2</code> is <b>${NULL}</b>: that number has no more digits, so it adds nothing. Only ${d1} from <code>l1</code> joins the carry, ${cin}, and only <code>l1</code> moves on.`
        : h2 ? `<code>l1</code> is <b>${NULL}</b>: that number has no more digits, so it adds nothing. Only ${d2} from <code>l2</code> joins the carry, ${cin}, and only <code>l2</code> moves on.`
        : `Both lists are used up, but <code>carry</code> is still ${cin}. That is why the loop also checks <code>carry != 0</code>: the carried 1 needs a column of its own.`;
      r.step({
        routine: seen[kind] > 2, recap: `column ${col}: ${sm} = ${parts.join(' + ')} = ${sum}`,
        lines: [5, 6, 7, 8], answer: ans(),
        views: views({ a: h1 ? { [i0]: 'read' } : {}, b: h2 ? { [j0]: 'read' } : {}, hot: [sm] }),
        html: `<p>Column ${col}. ${why}</p><div class="calc">${sm} = ${parts.join(' + ')} = <b>${sum}</b></div>`
          + (col === 1 ? `<p>In the loop condition, ${L('<code>||</code> means "or"', '<code>or</code> joins the three tests')}: keep going while either list still has a digit, or a carry is waiting.</p>` : ''),
      });

      const digit = sum % 10, cout = Math.floor(sum / 10);
      const firstDiv = !saidDiv, firstCarry = cout > 0 && !saidCarry;
      saidDiv = true; if (firstCarry) saidCarry = true;
      carry = cout; res.push(digit);
      r.step({
        lines: [9, 10, 11], answer: ans(),
        views: views({ r: { [res.length]: 'cur' }, hot: ['carry'] }),
        html: `<p>Split ${sum} into the digit that stays in this column and the carry for the next one. A new node with the digit goes behind <code>tail</code>, and <code>tail</code> moves onto it.</p>`
          + `<div class="calc">carry = ${sum} ${L('/', '//')} 10 = <b>${cout}</b> &nbsp; digit = ${sum} % 10 = <b>${digit}</b></div>`
          + (firstDiv ? `<p>${L('<code>/</code> between two <code>int</code> values drops the fraction', '<code>//</code> divides and drops the fraction')}, so it counts how many whole tens are in ${sum}. <code>%</code> gives the remainder after dividing by 10, which is the last digit of ${sum}.</p>` : '')
          + (firstCarry ? `<p>${sum} does not fit in one digit. Just as on paper, write ${digit} and carry ${cout} into the next column.</p>` : ''),
      });
      sum = null;
    }

    final = true;
    const total = num(res);
    r.step({
      lines: [5, 13], views: views({}), done: true, answer: { label: 'Sum', text: `${res.join(' → ')} (the number ${total})` },
      html: `<p><code>l1</code> is ${NULL}, <code>l2</code> is ${NULL} and <code>carry</code> is 0, so the loop ends. <span class="eq">Return <code>dummy.next</code>: ${res.join(' → ')}, which read from the last node back to the first is ${total}.</span></p>`
        + `<div class="calc">${n1} + ${n2} = <b>${total}</b></div>`
        + `<p>It is correct because every column got the sum of its two digits plus the carry from the column before, which is exactly how addition on paper works.</p>`,
    });
    return r.finish();
  }

  const idea = why => `Two non-negative numbers are given as linked lists of digits with the ones digit at the head. Return their sum in the same form. ${why} Add as on paper instead: walk both lists together, add the two digits and the carry, keep the last digit of that sum as a new node and carry the rest. The loop runs while either list has digits or a carry is left.`;

  AlgoLab.register({
    id: 'add-two-numbers',
    category: 'Linked List',
    title: 'Add Two Numbers',
    subtitle: 'Column addition along two lists, with a carry',
    goal: 'Add two numbers whose digits are stored in linked lists, ones digit first.',
    complexity: 'O(max(n, m)) time · O(1) extra space',
    idea: both(idea('Converting to ordinary numbers breaks for long lists, since built-in number types overflow.'), idea('Python integers never overflow, so converting to ordinary numbers would work, but the task is to add on the lists directly.')),
    insight: both(`<span class="k">per column (a finished list adds 0):</span>
sum   = carry + digit of l1 + digit of l2
carry = sum / 10   <span class="k">→ 0 or 1, goes to the next column</span>
node  = sum % 10   <span class="k">→ the digit written in this column</span>`, `<span class="k">per column (a finished list adds 0):</span>
total = carry + digit of l1 + digit of l2
carry = total // 10   <span class="k">→ 0 or 1, goes to the next column</span>
node  = total % 10    <span class="k">→ the digit written in this column</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static ListNode addTwoNumbers(ListNode l1, ListNode l2) {',
        '    ListNode dummy = new ListNode(0);',
        '    ListNode tail = dummy;',
        '    int carry = 0;',
        '    while (l1 != null || l2 != null || carry != 0) {',
        '        int sum = carry;',
        '        if (l1 != null) { sum += l1.val; l1 = l1.next; }',
        '        if (l2 != null) { sum += l2.val; l2 = l2.next; }',
        '        carry = sum / 10;',
        '        tail.next = new ListNode(sum % 10);',
        '        tail = tail.next;',
        '    }',
        '    return dummy.next;',
        '}',
      ],
    },
    inputs: [
      { id: 'l1', label: 'l1 digits, ones digit first (up to 6)', type: 'ints', max: 6, min: 1, lo: 0, hi: 9, value: [2, 4, 3] },
      { id: 'l2', label: 'l2 digits, ones digit first (up to 6)', type: 'ints', max: 6, min: 1, lo: 0, hi: 9, value: [5, 6, 4] },
    ],
    presets: [
      { label: '342 + 465', values: { l1: [2, 4, 3], l2: [5, 6, 4] } },
      { label: '9999 + 99 (carry to the end)', values: { l1: [9, 9, 9, 9], l2: [9, 9] } },
      { label: '0 + 0', values: { l1: [0], l2: [0] } },
      { label: 'different lengths', values: { l1: [8, 1], l2: [5, 2, 7, 3, 1] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the digit node just added to the result' },
      { tone: 'read', label: 'reading: the two digits of the current column' },
      { tone: 'match', label: 'accepted: the digits of the answer' },
      { tone: 'done', label: 'finished: digits already added' },
      { tone: 'dim', label: 'ruled out: the dummy node, not part of the answer' },
    ],
    answerHint: 'One digit of the sum is produced per column',
    openAt: 3,
    build,
  });
})();
