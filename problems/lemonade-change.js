/* Lemonade Change: serve customers in order, always giving change with the largest bills first. */
(function () {
  const { recorder } = AlgoLab;

  function build({ bills }, L) {
    const a = bills.slice();
    if (a.some(b => b !== 5 && b !== 10 && b !== 20)) throw new Error('Every bill must be 5, 10 or 20.');
    const n = a.length;
    const r = recorder(['Serve']);
    let five = 0, ten = 0;
    let saidFive = false, saidTen = false, saidTwenty = false;

    const views = (i, o = {}) => {
      const marks = {};
      for (let k = 0; k < n; k++) if (i != null && k < i) marks[k] = 'done';
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'bills (one customer each, served left to right)', items: a.map(b => '$' + b), marks,
          pointers: { customer: i != null && i < n ? i : null } },
        { type: 'vars', items: { 'five ($5 bills held)': five, 'ten ($10 bills held)': ten }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> each lemonade costs $5. The customers in [${a.map(b => '$' + b).join(', ')}] pay one at a time with a $5, $10 or $20 bill, and you start with no money. Can you give every customer the correct change?</p>`
        + `<p><b>The plan:</b> serve them in order and keep count of the $5 and $10 bills in the till. Trying every way of giving change is slow and not needed: one simple rule decides each customer. When change is due, hand out a $10 bill first if you can.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>bills</code> shows what each customer pays with, in queue order. The pointer <code>customer</code> will mark the one being served. The chips <code>five</code> and <code>ten</code> count the $5 and $10 bills in the till, both 0 for now. A $20 bill is never given as change, so it is not counted.</p>`,
    });

    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const b = a[i];
      if (b === 5) {
        five++;
        r.step({
          lines: [3, 4, 5], views: views(i, { marks: { [i]: 'match' }, hot: ['five'] }),
          html: `<p>Customer ${i} pays with a $5 bill, the exact price. No change is due, so the bill goes into the till.</p><div class="calc">five = ${five - 1} + 1 = <b>${five}</b></div>`
            + (saidFive ? '' : `<p><code>${L('five++', 'five += 1')}</code> is ${L('Java', 'Python')} shorthand for "add 1 to five".</p>`),
        });
        saidFive = true;
      } else if (b === 10) {
        if (five === 0) {
          ok = false;
          r.step({
            lines: [6, 7], views: views(i, { marks: { [i]: 'bad' } }), done: true,
            answer: { label: 'Everyone gets change', text: L('false', 'False') },
            html: `<p>Customer ${i} pays with $10 and needs $10 − $5 = $5 back. <span class="no">The till holds no $5 bill</span>, so the change cannot be given. Return <code>${L('false', 'False')}</code>.</p>`
              + `<p>The greedy rule (always take the choice that looks best right now, and never go back) did not cause this. It only ever spends a $5 where nothing else works, so no other way of giving change earlier would have left more $5 bills.</p>`,
          });
        } else {
          five--; ten++;
          r.step({
            lines: [6, 7, 8], views: views(i, { marks: { [i]: 'match' }, hot: ['five', 'ten'] }),
            html: `<p>Customer ${i} pays with $10 and needs $10 − $5 = $5 back. The only way to make $5 is one $5 bill. We have one, so hand it over and keep the $10.</p><div class="calc">five = ${five + 1} − 1 = <b>${five}</b>,  ten = ${ten - 1} + 1 = <b>${ten}</b></div>`
              + (saidTen ? '' : `<p><code>${L('five--', 'five -= 1')}</code> means "take 1 away from five".</p>`),
          });
          saidTen = true;
        }
      } else {
        const why = saidTwenty ? '' : `<p>$15 can be made two ways: $10 + $5, or $5 + $5 + $5. We try $10 + $5 first. A $10 bill is only useful as change for a $20, while a $5 bill is needed for every kind of change, so $5 bills are worth saving.</p>`;
        if (ten > 0 && five > 0) {
          ten--; five--;
          r.step({
            lines: [9, 10], views: views(i, { marks: { [i]: 'match' }, hot: ['five', 'ten'] }),
            html: `<p>Customer ${i} pays with $20 and needs $20 − $5 = $15 back. The till has a $10 and a $5, so give those two bills.</p>${why}<div class="calc">ten = ${ten + 1} − 1 = <b>${ten}</b>,  five = ${five + 1} − 1 = <b>${five}</b></div>`,
          });
        } else if (five >= 3) {
          five -= 3;
          r.step({
            lines: [9, 10, 11], views: views(i, { marks: { [i]: 'match' }, hot: ['five'] }),
            html: `<p>Customer ${i} pays with $20 and needs $20 − $5 = $15 back.</p>${why}<p>There is no $10 bill in the till (ten = ${ten}), so $10 + $5 is not possible. Three $5 bills also make $15, and we have ${five + 3}, so give three.</p><div class="calc">five = ${five + 3} − 3 = <b>${five}</b></div>`,
          });
        } else {
          ok = false;
          r.step({
            lines: [9, 10, 11, 12], views: views(i, { marks: { [i]: 'bad' } }), done: true,
            answer: { label: 'Everyone gets change', text: L('false', 'False') },
            html: `<p>Customer ${i} pays with $20 and needs $15 back. That takes $10 + $5 or $5 + $5 + $5. The till holds ${ten} $10 and ${five} $5, so <span class="no">neither way is possible</span>. Return <code>${L('false', 'False')}</code>.</p>`
              + `<p>The greedy rule (always take the choice that looks best right now, and never go back) did not cause this. Giving a $10 first always leaves at least as many $5 bills as any other choice, and $5 bills are the only thing that can run short. So no other way of giving change would have worked either.</p>`,
          });
        }
        saidTwenty = true;
      }
    }

    if (ok) {
      r.step({
        lines: [15], views: views(n), done: true,
        answer: { label: 'Everyone gets change', text: L('true', 'True') },
        html: `<p><span class="eq">All ${n} customer${n === 1 ? ' was' : 's were'} served with correct change.</span> Return <code>${L('true', 'True')}</code>. The till ends with ${five} $5 and ${ten} $10.</p>`
          + `<p>This is a greedy method: at each customer it takes the choice that looks best right now and never goes back. That is safe here because a $5 bill can do everything a $10 bill can do and more, so spending the $10 first can never leave us worse off for any later customer.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'lemonade-change',
    category: 'Greedy',
    title: 'Lemonade Change',
    subtitle: 'Give change with the $10 bill first, save the $5 bills',
    goal: 'Decide whether a lemonade stand that starts with no money can give correct change to every customer in the queue.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Lemonade costs $5 and customers pay with $5, $10 or $20 in a fixed order. Trying every combination of change for every customer is slow. Only the $20 customer offers a real choice ($10 + $5 or three $5), and the $10 + $5 option is always at least as good because $5 bills are the more useful ones.',
    insight: `<span class="k">pay $5   → no change, five + 1</span>
<span class="k">pay $10  → give one $5 (the only way)</span>
<span class="k">pay $20  → give $10 + $5 if possible, else $5 + $5 + $5</span>
a $5 can replace a $10 in change, never the other way round`,
    code: {
      lang: 'Java',
      lines: [
        'static boolean lemonadeChange(int[] bills) {',
        '    int five = 0, ten = 0;',
        '    for (int bill : bills) {',
        '        if (bill == 5) {',
        '            five++;',
        '        } else if (bill == 10) {',
        '            if (five == 0) return false;',
        '            five--; ten++;',
        '        } else {',
        '            if (ten > 0 && five > 0) { ten--; five--; }',
        '            else if (five >= 3) five -= 3;',
        '            else return false;',
        '        }',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 'bills', label: 'bills (each 5, 10 or 20; up to 10)', type: 'ints', max: 10, min: 1, lo: 5, hi: 20, value: [5, 5, 5, 10, 20] },
    ],
    presets: [
      { label: 'all served', values: { bills: [5, 5, 5, 10, 20] } },
      { label: 'runs out of $5', values: { bills: [5, 5, 10, 10, 20] } },
      { label: 'three $5 as change', values: { bills: [5, 5, 5, 5, 20, 10] } },
      { label: 'first pays $10', values: { bills: [10, 5] } },
    ],
    legend: [
      { tone: 'match', label: 'accepted: the customer being served, change given' },
      { tone: 'bad', label: 'rejected: a customer whose change cannot be made' },
      { tone: 'done', label: 'finished: customers already served' },
    ],
    answerHint: 'Not decided yet',
    openAt: 5,
    build,
  });
})();
