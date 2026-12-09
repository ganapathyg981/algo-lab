/* Remove Duplicate Letters: a monotonic stack of letters, a table of each letter's last index, and an "in stack" flag.
   A bigger letter on top is popped only if it appears again later. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s }, L) {
    const IS = L('inStack', 'in_stack');
    const a = [...s];
    a.forEach((c, p) => { if (!/[a-z]/.test(c)) throw new Error(`Use lowercase letters a to z only. Character ${p + 1} is "${c}".`); });
    const n = a.length;
    const r = recorder(['Record last positions', 'Build the answer']);
    const keys = [...new Set(a)].sort();
    const col = {}; keys.forEach((c, k) => { col[c] = k; });
    const last = {};                    /* letter -> last index seen (filled in phase 0) */
    const inStack = {};                 /* letter -> true while it is on the stack */
    const stack = [];                   /* indices into a */
    const gone = {};                    /* index -> 'dim' for copies that are not used */

    const views = (i, o = {}) => {
      const marks = { ...gone };
      stack.forEach(p => { marks[p] = o.final ? 'match' : 'path'; });
      const sm = {};
      stack.forEach((_, d) => { sm[d] = o.final ? 'match' : 'path'; });
      const gm = {};
      Object.entries(o.cols || {}).forEach(([c, tone]) => { [0, 1, 2].forEach(row => { gm[row + ',' + col[c]] = tone; }); });
      return [
        { type: 'array', label: 's', items: a, marks: { ...marks, ...(o.s || {}) }, pointers: { i } },
        { type: 'grid', label: 'what the code remembers about each letter', rowLabels: ['letter', 'last index', 'in stack?'],
          cells: [keys, keys.map(c => (c in last ? last[c] : '')), keys.map(c => (inStack[c] ? 'yes' : 'no'))], marks: gm },
        { type: 'array', label: 'stack: the answer being built (the right end is the top)', items: stack.map(p => a[p]),
          marks: { ...sm, ...(o.stack || {}) }, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { i: i ?? '–', ch: i != null && i < n ? a[i] : '–', top: stack.length ? a[stack[stack.length - 1]] : 'none' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> from <b>${esc(s)}</b>, delete letters until every letter appears exactly once, keeping the rest in their order. Many results are possible. Return the one that comes first in dictionary order (compare the first letters; if they are equal, the second letters, and so on).</p>`
        + `<p><b>The plan:</b> trying every choice of which copy to keep is far too slow. The trick: build the answer letter by letter, and whenever a smaller letter arrives, throw out a bigger letter in front of it, but only if that bigger letter shows up again later.</p>`,
    });
    r.step({
      lines: [2, 6, 7], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, with positions (indices) from 0; the pointer <code>i</code> marks the letter being read, called <code>ch</code> in the code. The table holds two facts per letter: <code>last</code>, the last index where it appears, and <code>${IS}</code>, whether it is already in the answer. The row below is a <b>stack</b>: a pile where letters are added and removed only at one end, the top. It is drawn lying down so it reads as the answer so far; its right end is the top.</p>`
        + `<p>${L(`In the code both tables are arrays with 26 slots, one per letter. <code>ch - 'a'</code> turns a letter into its slot number: a is 0, b is 1, up to z = 25.`, `In the code both tables are lists with 26 slots, one per letter. <code>ord(ch) - ord("a")</code> turns a letter into its slot number: <code>ord</code> gives a letter's character code, so a is 0, b is 1, up to z = 25. The stack is a plain list too; its last item is the top.`)} The picture shows only the letters that occur.</p>`,
    });

    /* ---- phase 0: last index of every letter ---- */
    const seenKind = { fresh: 0, again: 0 };
    for (let i = 0; i < n; i++) {
      const c = a[i], kind = c in last ? 'again' : 'fresh', before = last[c];
      last[c] = i;
      const routine = seenKind[kind] >= 2;
      seenKind[kind]++;
      r.step({
        phase: 0, routine, recap: kind === 'fresh' ? `last[${c}] set to ${i}` : `last[${c}] moved from ${before} to ${i}`,
        lines: [3, 4], views: views(i, { s: { [i]: 'cur' }, cols: { [c]: 'cur' } }),
        html: (i === 0 ? `<p>First pass: walk over the string and write down where each letter is seen. A later sighting overwrites an earlier one, so what remains at the end is the <i>last</i> index of every letter.</p>` : '')
          + (kind === 'fresh'
            ? `<p>Letter <b>${c}</b> at index ${i}: seen for the first time.</p>`
            : `<p>Letter <b>${c}</b> again, at index ${i}. This replaces the ${before} written before.</p>`)
          + `<div class="calc">last[${c}] = <b>${i}</b></div>`,
      });
    }

    /* ---- phase 1: build ---- */
    let skips = 0, pops = 0, pushes = 0, saidKeep = false, saidSmaller = false;
    for (let i = 0; i < n; i++) {
      const c = a[i];
      if (inStack[c]) {
        gone[i] = 'dim'; skips++;
        r.step({
          phase: 1, lines: [8, 9, 10], views: views(i, { s: { [i]: 'cur' }, cols: { [c]: 'read' }, hot: ['i', 'ch'] }),
          html: `<p>Read <b>${c}</b> at index ${i}. <code>${IS}[${c}]</code> is yes: ${c} is already in the answer.</p>`
            + `<p><span class="rd">Skip this copy.</span> ${skips === 1 ? `Each letter may appear only once, and the ${c} already placed stands further left, where it was put in the best spot found so far. <code>continue</code> jumps straight to the next letter of the loop.` : `The ${c} already on the stack stays where it is.`}</p>`,
        });
        continue;
      }
      let fresh = true;
      while (stack.length) {
        const tp = stack[stack.length - 1], top = a[tp];
        if (top < c || last[top] < i) break;
        stack.pop(); inStack[top] = false; pops++;
        gone[tp] = 'dim';
        r.step({
          phase: 1, lines: fresh ? [8, 9, 10, 11, 12, 13, 14, 15] : [11, 12, 13, 14, 15],
          views: views(i, { s: { [i]: 'cur', [tp]: 'bad', [last[top]]: 'read' }, cols: { [top]: 'read' }, hot: ['top'] }),
          html: `<p>${fresh ? `Read <b>${c}</b> at index ${i}. It is not in the stack yet. ` : ''}The top is <b>${top}</b>, which comes after ${c} in the alphabet, and ${top} appears again later (amber, index ${last[top]}).</p>`
            + `<div class="calc">top &gt; ch → ${top} &gt; ${c} → <b>yes</b>     last[${top}] &gt; i → ${last[top]} &gt; ${i} → <b>yes</b></div>`
            + `<p><span class="no">Pop ${top}.</span> ${pops === 1
              ? `Putting ${c} in ${top}'s place makes the answer start with a smaller letter, and ${top} is not lost: its later copy can still be added behind. ${L('<code>deleteCharAt</code>', '<code>stack.pop()</code>')} removes the stack's last letter, and <code>${IS}[${top}]</code> goes back to no so that the later copy will be accepted.`
              : `${c} moves one place forward, and ${top} can be picked up again at index ${last[top]}.`}</p>`,
        });
        fresh = false;
      }
      let why;
      if (!stack.length) why = `The stack is empty, so there is nothing to compare with.`;
      else {
        const tp = stack[stack.length - 1], top = a[tp];
        if (top < c) {
          why = `The top is <b>${top}</b>, which comes before ${c} in the alphabet${saidSmaller ? '' : `. A smaller letter in front is exactly what we want, so it stays`}.</p><div class="calc">top &lt; ch → ${top} &lt; ${c} → <b>stop popping</b></div><p>`;
          saidSmaller = true;
        } else {
          why = `The top is <b>${top}</b>, which comes after ${c}, so we would like to pop it. But <span class="rd">index ${last[top]} was the last ${top}</span>.</p><div class="calc">last[${top}] &lt; i → ${last[top]} &lt; ${i} → <b>stop popping</b></div><p>${saidKeep ? `${top} must stay.` : `If ${top} were popped now, it could never be put back, and the answer needs every letter once. So ${top} must stay, even though it is bigger.`}`;
          saidKeep = true;
        }
      }
      stack.push(i); inStack[c] = true; pushes++;
      r.step({
        phase: 1, lines: fresh ? [8, 9, 10, 11, 12, 13, 17, 18] : [11, 12, 13, 17, 18],
        views: views(i, { s: { [i]: 'cur' }, stack: { [stack.length - 1]: 'cur' }, cols: { [c]: 'cur' }, hot: ['i', 'ch'] }),
        html: `<p>${fresh ? `Read <b>${c}</b> at index ${i}. It is not in the stack yet. ` : `Still on <b>${c}</b> (index ${i}). `}${why} ${pushes === 1 ? `<code>append</code> puts ${c} on top of the stack, and <code>${IS}[${c}]</code> becomes yes.` : `Push ${c} and mark it as in the stack.`}</p>`,
      });
    }

    const res = stack.map(p => a[p]).join('');
    r.step({
      phase: 1, lines: [20], views: views(null, { final: true }), done: true, answer: { label: 'Smallest result', text: res },
      html: `<p>Every letter is read. <span class="eq">The stack, read left to right, is the answer: ${res}.</span> ${L('', '<code>"".join(stack)</code> glues its letters into one string. ')}${keys.length === 1 ? 'The one letter there is' : `Each of the ${keys.length} different letters`} appears once, in an order that exists inside ${esc(s)}.</p>`
        + `<p><b>Why the greedy choice is safe:</b> dictionary order is decided by the first position that differs, so a smaller letter further left always wins. Popping a bigger letter is done only when another copy of it still lies ahead, so nothing is ever lost by it; and a letter with no copy ahead is never popped, because the answer must contain it.</p>`,
    });
    return r.finish();
  }

  const insight = flag => `<span class="k">for each letter ch not already in the stack:</span>
top &gt; ch and last[top] &gt; i  <span class="k">→ pop top (it comes back later)</span>
top &lt; ch or  last[top] &lt; i  <span class="k">→ stop</span>
push ch                       <span class="k">→ ${flag}</span>`;

  AlgoLab.register({
    id: 'remove-duplicate-letters',
    category: 'Greedy',
    title: 'Remove Duplicate Letters',
    subtitle: 'Pop a bigger letter only if it comes again later',
    goal: 'Keep one copy of every letter, in order, so that the result comes first in the dictionary.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Delete duplicate letters so each appears once and the result is the smallest in dictionary order. Trying every choice of copies is exponential. Keep the answer on a stack: when a smaller letter arrives, pop the bigger letters on top of it, as long as each of them occurs again later (known from a table of last positions). A flag per letter says whether it is already on the stack.',
    insight: both(insight('inStack[ch] = true'), insight('in_stack[ch] = True')),
    code: {
      lang: 'Java',
      lines: [
        'static String removeDuplicateLetters(String s) {',
        '    int[] last = new int[26];',
        '    for (int i = 0; i < s.length(); i++) {',
        '        last[s.charAt(i) - \'a\'] = i;',
        '    }',
        '    boolean[] inStack = new boolean[26];',
        '    StringBuilder stack = new StringBuilder();',
        '    for (int i = 0; i < s.length(); i++) {',
        '        char ch = s.charAt(i);',
        '        if (inStack[ch - \'a\']) continue;',
        '        while (stack.length() > 0) {',
        '            char top = stack.charAt(stack.length() - 1);',
        '            if (top < ch || last[top - \'a\'] < i) break;',
        '            stack.deleteCharAt(stack.length() - 1);',
        '            inStack[top - \'a\'] = false;',
        '        }',
        '        stack.append(ch);',
        '        inStack[ch - \'a\'] = true;',
        '    }',
        '    return stack.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Lowercase letters (up to 10)', type: 'text', max: 10, min: 1, value: 'cbacdcbc' },
    ],
    presets: [
      { label: 'classic', values: { s: 'cbacdcbc' } },
      { label: 'two pops in a row', values: { s: 'bcabc' } },
      { label: 'nothing to remove', values: { s: 'abc' } },
      { label: 'one letter repeated', values: { s: 'aaaa' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter being read, and where it lands on the stack' },
      { tone: 'read', label: 'looked at: the table entry or later copy that decides the step' },
      { tone: 'match', label: 'accepted: the letters of the answer' },
      { tone: 'bad', label: 'rejected: the copy being popped in this step' },
      { tone: 'path', label: 'kept aside: letters on the stack, kept for now' },
      { tone: 'dim', label: 'ruled out: copies that were skipped or popped' },
    ],
    answerHint: 'The stack is the answer being built',
    openAt: 11,
    build,
  });
})();
