/* Remove K Digits: a monotonic stack of digits. A bigger digit standing just before a smaller one is the best digit to delete. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ num, k }, L) {
    const a = [...num];
    a.forEach((c, p) => { if (!/[0-9]/.test(c)) throw new Error(`num: use digits only. Character ${p + 1} is "${c}".`); });
    const n = a.length;
    if (k > n) throw new Error(`k must be at most the number of digits (${n}).`);
    const K = k;
    const r = recorder(['Scan the digits', 'Tidy up']);
    const stack = [];                   /* indices into a: the digits kept so far, left = bottom, right = top */
    const gone = {};                    /* index -> 'dim' once that digit is removed */

    const views = (i, o = {}) => {
      const marks = { ...gone };
      stack.forEach(p => { marks[p] = o.final ? 'match' : 'path'; });
      const sm = {};
      stack.forEach((_, d) => { sm[d] = o.final ? 'match' : 'path'; });
      return [
        { type: 'array', label: 'num', items: a, marks: { ...marks, ...(o.num || {}) }, pointers: { i } },
        { type: 'array', label: 'stack: the digits kept so far (the right end is the top)', items: stack.map(p => a[p]),
          marks: { ...sm, ...(o.stack || {}) }, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { d: i != null && i < n ? a[i] : '–', top: stack.length ? a[stack[stack.length - 1]] : 'none', 'k (removals left)': k }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> delete exactly ${K} digit${K === 1 ? '' : 's'} from <b>${esc(num)}</b>, keeping the others in their order, so that the number left is as small as possible.</p>`
        + `<p><b>The plan:</b> trying every set of ${K} digit${K === 1 ? '' : 's'} to delete is far too slow for long numbers. The trick: the leftmost digits matter most (4999 is bigger than 1000 whatever follows the first digit). So read the digits left to right and, whenever a digit is bigger than the digit that comes right after it, delete the bigger one.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>num</code> is the number, one digit per cell, and the pointer <code>i</code> will mark the digit being read (<code>d</code> in the code). The second row is a <b>stack</b>: a pile where digits are added and removed only at one end, called the top. Here it is drawn lying down, so it reads as the number kept so far, and its right end is the top. ${L('In the code it is a <code>StringBuilder</code>, a piece of text that can grow and shrink at its end.', 'In the code it is a list of one-character strings, which can grow and shrink at its end; its last item is the top.')} The chips show <code>d</code>, the <code>top</code> of the stack, and <code>k</code>, how many deletions are still allowed.</p>`,
    });

    let pops = 0, pushes = 0, saidMono = false, saidWhyStop = false;
    for (let i = 0; i < n; i++) {
      const d = a[i];
      let fresh = true;
      while (k > 0 && stack.length && a[stack[stack.length - 1]] > d) {
        const p = stack.pop(), t = a[p];
        k--; pops++;
        gone[p] = 'dim';
        r.step({
          phase: 0, lines: fresh ? [3, 4, 5, 6, 7] : [4, 5, 6, 7], views: views(i, { num: { [i]: 'cur', [p]: 'bad' }, hot: ['k (removals left)'] }),
          html: `<p>${fresh ? `Read digit <b>${d}</b>. ` : ''}The top of the stack is ${t}, and ${t} is bigger than ${d}.</p><div class="calc">top &gt; d → ${t} &gt; ${d} → <b>yes</b>, and k = ${k + 1} &gt; 0</div>`
            + `<p><span class="no">Delete ${t}.</span> ${pops === 1
              ? `With ${t} gone, ${d} slides into its place, and a smaller digit further left always makes a smaller number. In the code: ${L('<code>deleteCharAt</code> removes the last character of the stack, and <code>k--</code> uses up one deletion.', '<code>stack.pop()</code> removes the last item of the stack, and <code>k -= 1</code> uses up one deletion.')}`
              : `${d} moves one place to the left, which makes the number smaller.`}</p><div class="calc">k = ${k + 1} - 1 = <b>${k}</b></div>`
            + (pops === 2 && !fresh ? `<p>The <code>while</code> loop keeps deleting as long as the new top is still bigger than ${d} and deletions remain.</p>` : ''),
        });
        fresh = false;
      }
      const top = stack.length ? a[stack[stack.length - 1]] : null;
      let why;
      if (top == null) why = `The stack is empty, so there is nothing to compare with.`;
      else if (top > d) why = `The top, ${top}, is bigger than ${d}, but <span class="rd">k is 0: no deletions are left</span>. It has to stay.`;
      else {
        why = `The top is ${top}, which is ${top === d ? 'equal to' : 'smaller than'} ${d}.</p><div class="calc">top &gt; d → ${top} &gt; ${d} → <b>no</b></div><p>${saidWhyStop ? 'Nothing is deleted.' : `Deleting ${top} would put the ${top === d ? 'same' : 'bigger'} digit ${d} in its place, which does not help, so nothing is deleted.`}`;
        saidWhyStop = true;
      }
      stack.push(i); pushes++;
      const mono = !saidMono && stack.length >= 3 && k > 0;
      if (mono) saidMono = true;
      r.step({
        phase: 0, lines: fresh ? [3, 4, 5, 9] : [4, 5, 9], views: views(i, { num: { [i]: 'cur' }, stack: { [stack.length - 1]: 'cur' } }),
        html: `<p>${fresh ? `Read digit <b>${d}</b>. ` : `Still on digit <b>${d}</b>. `}${why} ${pushes === 1 ? `<code>append</code> adds ${d} to the end of the stack: it is kept, for now.` : `Keep ${d}: it goes on top.`}</p>`
          + (mono ? `<p>Read the stack left to right: ${stack.map(p => a[p]).join(', ')}. The digits never go down. A stack kept in order like this is called a <b>monotonic stack</b>. That order is exactly what makes a number small: small digits in front.</p>` : ''),
      });
    }

    /* ---- tidy up ---- */
    if (k > 0) {
      const cut = stack.splice(stack.length - k, k);
      cut.forEach(p => { gone[p] = 'dim'; });
      const was = k;
      k = 0;
      r.step({
        phase: 1, lines: [11], views: views(n, { hot: ['k (removals left)'] }),
        html: `<p>All digits are read, but ${was} deletion${was === 1 ? ' is' : 's are'} still owed. The stack never goes down from left to right, so its biggest digits sit at the right end. <span class="no">Cut the last ${was === 1 ? 'digit' : was + ' digits'}: ${cut.map(p => a[p]).join(', ')}.</span></p>`
          + L(`<p><code>setLength</code> shortens the text to the given length, dropping what is past it.</p><div class="calc">new length = ${stack.length + was} - ${was} = <b>${stack.length}</b></div>`,
            `<p><code>del stack[len(stack) - k:]</code> deletes every item from that position to the end of the list.</p><div class="calc">len(stack) - k = ${stack.length + was} - ${was} = <b>${stack.length}</b></div>`),
      });
    }
    let start = 0;
    while (start < stack.length - 1 && a[stack[start]] === '0') start++;
    if (start > 0) {
      const z = stack.splice(0, start);
      z.forEach(p => { gone[p] = 'dim'; });
      r.step({
        phase: 1, lines: [12, 13, 14, 15], views: views(n),
        html: `<p>The digits kept start with ${start === 1 ? 'a zero' : `${start} zeros`}. A number is not written with zeros in front, so skip ${start === 1 ? 'it' : 'them'}: <code>start</code> moves to ${start} and ${L(`<code>substring(${start})</code> keeps the text from that position on.`, `<code>stack[${start}:]</code> keeps the items from that position on. <code>\"\".join</code> glues them into one string.`)}</p>`,
      });
    }
    const res = stack.length ? stack.map(p => a[p]).join('') : '0';
    r.step({
      phase: 1, lines: [16], views: views(n, { final: true }), done: true, answer: { label: 'Smallest number', text: res },
      html: (stack.length
        ? `<p><span class="eq">What is left on the stack is the answer: ${res}.</span> ${K} digit${K === 1 ? ' was' : 's were'} deleted from ${esc(num)}.</p>`
        : `<p>Every digit was deleted, so nothing is left. An empty text is not a number, so the code returns <span class="eq">"0"</span>. (<code>${L('res.isEmpty() ? "0" : res', '"0" if res == "" else res')}</code> reads: if <code>res</code> is empty use "0", otherwise use <code>res</code>.)</p>`)
        + `<p><b>Why the greedy choice is safe:</b> two numbers of the same length are decided by the first place where they differ. Deleting a digit that is bigger than its right neighbour makes that place smaller, and no choice further right can ever make up for a bigger digit further left. So the first such digit is always the best one to delete.</p>`,
    });
    return r.finish();
  }

  const insight = dec => `<span class="k">for each digit d, while k &gt; 0:</span>
top &gt; d    <span class="k">→ pop top, ${dec}(d moves left: smaller number)</span>
top &lt;= d   <span class="k">→ stop, push d</span>
<span class="k">after the scan: cut k more from the end, then skip leading zeros</span>`;

  AlgoLab.register({
    id: 'remove-k-digits',
    category: 'Greedy',
    title: 'Remove K Digits',
    subtitle: 'Delete a digit when a smaller one comes right after it',
    goal: 'Delete exactly k digits from a number so that what is left is as small as possible.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Remove <code>k</code> digits from a number, keeping the rest in order, to get the smallest result. Trying every choice of k digits is exponential. The leftmost digits weigh the most, so keep the digits on a stack and pop the top whenever the next digit is smaller. The stack stays in rising order: a monotonic stack.',
    insight: both(insight('k--   '), insight('k -= 1 ')),
    code: {
      lang: 'Java',
      lines: [
        'static String removeKdigits(String num, int k) {',
        '    StringBuilder stack = new StringBuilder();',
        '    for (char d : num.toCharArray()) {',
        '        while (k > 0 && stack.length() > 0',
        '                && stack.charAt(stack.length() - 1) > d) {',
        '            stack.deleteCharAt(stack.length() - 1);',
        '            k--;',
        '        }',
        '        stack.append(d);',
        '    }',
        '    stack.setLength(stack.length() - k);  // still owed',
        '    int start = 0;',
        '    while (start < stack.length() - 1',
        '            && stack.charAt(start) == \'0\') start++;',
        '    String res = stack.substring(start);',
        '    return res.isEmpty() ? "0" : res;',
        '}',
      ],
    },
    inputs: [
      { id: 'num', label: 'num (up to 10 digits)', type: 'text', max: 10, min: 1, value: '1432219' },
      { id: 'k', label: 'k', type: 'int', lo: 0, hi: 10, value: 3 },
    ],
    presets: [
      { label: 'classic', values: { num: '1432219', k: 3 } },
      { label: 'leading zeros appear', values: { num: '10200', k: 1 } },
      { label: 'rising digits: cut the tail', values: { num: '12345', k: 2 } },
      { label: 'delete everything', values: { num: '10', k: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the digit being read, and where it lands on the stack' },
      { tone: 'match', label: 'accepted: the digits of the answer' },
      { tone: 'bad', label: 'rejected: the digit being deleted in this step' },
      { tone: 'path', label: 'kept aside: digits on the stack, kept for now' },
      { tone: 'dim', label: 'ruled out: digits deleted earlier, or leading zeros' },
    ],
    answerHint: 'The stack is the answer being built',
    openAt: 4,
    build,
  });
})();
