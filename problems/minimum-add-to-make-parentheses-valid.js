/* Minimum Add to Make Parentheses Valid: count '(' still waiting, and count every ')' that has nothing to pair with. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s }, L) {
    const OPEN = L('open', 'open_count');
    const a = [...s];
    a.forEach((c, k) => { if (c !== '(' && c !== ')') throw new Error(`Use only ( and ). Character ${k + 1} is "${c}".`); });
    const n = a.length;
    const r = recorder(['Scan']);
    /* the answer strip shows only what a step carries, so every step carries the running answer */
    const step = o => r.step(o.answer || !(add > 0) ? o : { ...o, answer: { label: 'Inserts so far', text: add } });
    let open = 0, add = 0;
    const waiting = [];                 /* indices of '(' still unpaired: only for the picture, the code keeps just the count */
    const tone = {};                    /* index -> tone that stays */

    const views = (i, extra, hot) => {
      const marks = { ...tone };
      waiting.forEach(k => { marks[k] = 'path'; });
      return [
        { type: 'array', label: 's', items: a, marks: { ...marks, ...(extra || {}) }, pointers: { c: i } },
        { type: 'vars', items: { c: i != null && i < n ? a[i] : '–', [OPEN]: open, add }, hot: hot || [] },
      ];
    };

    step({
      lines: [1], views: views(null),
      html: `<p><b>Goal:</b> a bracket string is <b>valid</b> when every <code>(</code> is closed by a <code>)</code> that comes after it, and every <code>)</code> closes some earlier <code>(</code>. You may insert brackets anywhere in <code>${esc(s)}</code>. What is the smallest number of inserts that makes it valid?</p>`
        + `<p><b>The plan:</b> trying every place and every bracket to insert is hopeless. Instead read the string once, left to right, and keep two counts: how many <code>(</code> are still waiting to be closed, and how many <code>)</code> arrived with nothing to close.</p>`,
    });
    step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, one bracket per cell, with positions (indices) counted from 0. The pointer <code>c</code> will mark the bracket being read, and the chip <code>c</code> shows it. <code>${OPEN}</code> counts the <code>(</code> still waiting for a partner; those cells are purple. <code>add</code> counts the brackets we are forced to insert. Both start at 0.</p>`,
    });

    let saidOpen = false, saidPair = false, saidAdd = false;
    for (let i = 0; i < n; i++) {
      if (a[i] === '(') {
        open++; waiting.push(i);
        step({
          lines: [4, 5, 6], views: views(i, { [i]: 'cur' }, [OPEN]),
          html: `<p>Index ${i} is <code>(</code>. ${saidOpen ? 'One more bracket waits for a partner.' : 'An opening bracket is never a problem by itself: a <code>)</code> may still come later and close it. So just remember that one more is waiting.'}</p><div class="calc">${OPEN} = ${open - 1} + 1 = <b>${open}</b></div>`,
        });
        saidOpen = true;
      } else if (open > 0) {
        const j = waiting.pop();
        open--;
        tone[j] = 'match'; tone[i] = 'match';
        step({
          lines: [4, 7, 8], views: views(i, {}, [OPEN]),
          html: `<p>Index ${i} is <code>)</code>, and <code>${OPEN}</code> is ${open + 1}, so a <code>(</code> is waiting. <span class="eq">It pairs with the <code>(</code> at index ${j}.</span></p><div class="calc">${OPEN} = ${open + 1} - 1 = <b>${open}</b></div>`
            + (saidPair ? '' : `<p>The picture shows which bracket it pairs with (the most recent waiting one), but the code does not need to know: one fewer is waiting, and the count is enough.</p>`),
        });
        saidPair = true;
      } else {
        add++;
        tone[i] = 'bad';
        step({
          lines: [4, 7, 9, 10], views: views(i, {}, ['add']), answer: { label: 'Inserts so far', text: add },
          html: `<p>Index ${i} is <code>)</code>, but <code>${OPEN}</code> is 0: <span class="no">no <code>(</code> is waiting for it.</span></p><div class="calc">add = ${add - 1} + 1 = <b>${add}</b></div>`
            + `<p>${saidAdd ? 'Again one <code>(</code> must be inserted somewhere before it.' : 'Its partner would have to stand to its left, and everything to its left is already paired up or is another stray <code>)</code>. Nothing later in the string can help. So one <code>(</code> <i>must</i> be inserted before it: count it now.'}</p>`,
        });
        saidAdd = true;
      }
    }

    const left = waiting.slice();
    left.forEach(k => { tone[k] = 'bad'; });
    waiting.length = 0;
    const total = add + open;
    step({
      lines: [13], views: views(null, {}, [OPEN, 'add']), done: true, answer: { label: 'Inserts needed', text: total },
      html: `<p>The whole string is read. ${open ? `${open} <code>(</code> ${open === 1 ? 'is' : 'are'} still waiting (index ${left.join(', ')}): each needs one <code>)</code> inserted after it.` : 'No <code>(</code> is left waiting.'}</p>`
        + `<div class="calc">add + ${OPEN} = ${add} + ${open} = <b>${total}</b></div>`
        + `<p><span class="eq">${total === 0 ? 'The string is already valid: 0 inserts.' : `${total} insert${total === 1 ? '' : 's'} make it valid.`}</span></p>`
        + `<p><b>Why the greedy choice is safe:</b> pairing a <code>)</code> with a waiting <code>(</code> the moment it arrives costs nothing and wastes nothing, so it can never be a mistake. An insert is counted only for a bracket that no bracket in the string can ever pair with, so every insert counted is forced, and no fewer can work.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-add-to-make-parentheses-valid',
    category: 'Greedy',
    title: 'Minimum Add to Make Parentheses Valid',
    subtitle: 'Count the brackets that can never find a partner',
    goal: 'Find the fewest brackets to insert so that every bracket in the string has a partner.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Insert as few <code>(</code> or <code>)</code> as possible to make a bracket string valid. Trying insert positions is exponential. Read left to right and pair each <code>)</code> with a waiting <code>(</code> whenever one exists. A <code>)</code> with nothing waiting needs one insert; so does every <code>(</code> still waiting at the end.',
    insight: both(`<span class="k">open = '(' still waiting, add = inserts forced so far</span>
c == '('              <span class="k">→ open++</span>
c == ')' and open &gt; 0 <span class="k">→ open--   (a pair)</span>
c == ')' and open == 0<span class="k">→ add++    (needs an inserted '(')</span>
<span class="k">answer = add + open</span>`,
      `<span class="k">open_count = "(" still waiting, add = inserts forced so far</span>
c == "("                    <span class="k">→ open_count += 1</span>
c == ")" and open_count &gt; 0  <span class="k">→ open_count -= 1   (a pair)</span>
c == ")" and open_count == 0 <span class="k">→ add += 1          (needs an inserted "(")</span>
<span class="k">answer = add + open_count</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int minAddToMakeValid(String s) {',
        '    int open = 0;   // \'(\' still waiting for a \')\'',
        '    int add = 0;    // brackets we must insert',
        '    for (char c : s.toCharArray()) {',
        '        if (c == \'(\') {',
        '            open++;',
        '        } else if (open > 0) {',
        '            open--;     // pairs with a waiting \'(\'',
        '        } else {',
        '            add++;      // nothing to pair with',
        '        }',
        '    }',
        '    return add + open;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Brackets ( and ) (up to 12)', type: 'text', max: 12, min: 1, value: '())(()(' },
    ],
    presets: [
      { label: 'strays on both sides', values: { s: '())(()(' } },
      { label: 'closers first', values: { s: '()))((' } },
      { label: 'only openers', values: { s: '(((' } },
      { label: 'already valid', values: { s: '(()())' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the bracket just read' },
      { tone: 'match', label: 'accepted: two brackets that pair up' },
      { tone: 'bad', label: 'rejected: a bracket with no partner, it needs an insert' },
      { tone: 'path', label: 'kept aside: a ( still waiting for its )' },
    ],
    answerHint: 'No insert needed so far',
    openAt: 4,
    build,
  });
})();
