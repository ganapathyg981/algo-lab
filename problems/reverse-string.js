/* Reverse String: swap the two ends and walk inward. */
(function () {
  const { recorder, esc, both } = AlgoLab;
  const q = c => `'${esc(c)}'`;

  function build({ s }, L) {
    const a = [...s], n = a.length;
    const r = recorder(['Swap inward']);
    let lo = 0, hi = n - 1, tmp = null;
    const marks = {};                                /* swapped cells stay grey: finished */
    const arr = L('array', 'list');
    const spare = L('tmp', 's[r], s[l]');            /* Python has no tmp: it reads both cells, then writes both */
    let read = null;

    const views = (extra, hot) => [
      { type: 'array', label: `s (${arr} of characters, indices from 0)`, items: a, marks: { ...marks, ...extra },
        pointers: { l: lo, r: hi }, window: lo < hi ? [lo, hi] : undefined },
      { type: 'vars', items: { l: lo, r: hi, [spare]: tmp == null ? '–' : L(`'${tmp}'`, read) }, hot: hot || [] },
    ];

    r.step({
      lines: [2], views: views(),
      html: `<p><b>Goal:</b> reverse the characters of <b>${esc(s)}</b> inside the same ${arr}, so it reads <b>${esc([...s].reverse().join(''))}</b>.</p>`
        + `<p><b>The plan:</b> the obvious way is to copy the characters backwards into a second ${arr}, but that needs as much extra memory as the input. The trick: swap the first and last characters, then the second and second-to-last, and keep walking inward until the two sides meet.</p>`,
    });
    r.step({
      lines: [2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> holds one character per cell, with positions (indices) counted from 0. <code>l</code> and <code>r</code> are pointers, markers that each remember one position: <code>l</code> starts on the first cell and <code>r</code> on the last. The shaded band covers the characters not yet swapped. The chips show <code>l</code>, <code>r</code> and ${L('<code>tmp</code>, a spare variable that holds one character during a swap', '<code>s[r], s[l]</code>, the two characters read for a swap')}.</p>`,
    });

    let pair = 0;
    while (lo < hi) {
      pair++;
      const x = a[lo], y = a[hi], at = lo, R = hi;
      const routine = pair > 2;
      tmp = x; read = `${q(y)}, ${q(x)}`;
      r.step({
        lines: [3, 4], views: views({ [lo]: 'cur', [hi]: 'cur' }, [spare]), routine,
        recap: routine ? L(`saved ${q(x)} from index ${at} in tmp`, `read ${q(y)} and ${q(x)} for the swap`) : undefined,
        html: `<p><code>l = ${lo}</code> is left of <code>r = ${hi}</code>, so there is a pair to swap: ${q(x)} and ${q(y)}.</p>`
          + L((pair === 1
            ? `<p>A swap needs a spare variable. Writing ${q(y)} into <code>s[${lo}]</code> straight away would erase ${q(x)}, so first keep a copy of it in <code>tmp</code>.</p>`
            : `<p>Keep a copy of ${q(x)} in <code>tmp</code> before it is overwritten.</p>`)
          + `<div class="calc">tmp = s[${lo}] = <b>${q(x)}</b></div>`,
          (pair === 1
            ? `<p>Python swaps two cells in one line: <code>s[l], s[r] = s[r], s[l]</code>. The right side is read first, so both characters are in hand before anything is written. Nothing gets erased, and no spare variable is needed.</p>`
            : `<p>The right side of the swap line is read first.</p>`)
          + `<div class="calc">s[r], s[l] = s[${hi}], s[${lo}] = <b>${q(y)}, ${q(x)}</b></div>`),
      });
      a[lo] = y; a[hi] = x;
      marks[lo] = 'done'; marks[hi] = 'done';
      lo++; hi--;
      r.step({
        lines: [5, 6, 7, 8], views: views(null, ['l', 'r']), routine,
        recap: routine ? `swapped ${q(x)} and ${q(y)} at indices ${at} and ${R}` : undefined,
        html: `<div class="calc">${L(`s[${at}] = s[${R}] = <b>${q(y)}</b>, then s[${R}] = tmp = <b>${q(x)}</b>`, `s[${at}], s[${R}] = <b>${q(y)}, ${q(x)}</b>`)}</div>`
          + `<p>Indices ${at} and ${R} now hold their final characters (grey). Both pointers step inward: <code>${L('l++', 'l += 1')}</code> means "add 1 to l", so <code>l = ${lo}</code>; <code>${L('r--', 'r -= 1')}</code> means "subtract 1 from r", so <code>r = ${hi}</code>.</p>`,
      });
    }
    tmp = null; read = null;
    const out = a.join('');
    const why = n === 1
      ? `There is only one character, so <code>l</code> and <code>r</code> start on the same cell and there is nothing to swap.`
      : lo === hi
        ? `The pointers met at index ${lo}. The middle character ${q(a[lo])} has no partner, and the middle of a reversed string is the same character, so it stays.`
        : `The pointers crossed (<code>l = ${lo}</code>, <code>r = ${hi}</code>), so no pair is left.`;
    if (lo === hi) marks[lo] = 'done';
    r.step({
      lines: [3], views: views(), done: true, answer: { label: 'Reversed', text: out },
      html: `<p>${why}</p><p><span class="eq">The ${arr} now reads ${esc(out)}.</span> It is correct because every character changed places with the one at the same distance from the other end, which is exactly what reversing means.</p>`,
    });
    return r.finish();
  }

  const idea = (an, copy) => `Reverse ${an} of characters in place. Copying it backwards into ${copy} works but needs extra memory. Instead put one pointer at each end, swap the two characters, and move both pointers one step inward until they meet.`;
  const insight = step => `<span class="k">invariant: everything outside [l, r] is already in its final place</span>
swap s[l] and s[r]   <span class="k">→ both ends are now correct</span>
${step}       <span class="k">→ the unsolved part shrinks by two</span>`;

  AlgoLab.register({
    id: 'reverse-string',
    category: 'Two Pointers',
    title: 'Reverse String',
    subtitle: 'Swap the two ends, then step inward',
    goal: 'Turn a list of characters back to front without using a second list.',
    complexity: 'O(n) time · O(1) space',
    idea: both(idea('an array', 'a new array'), idea('a list', 'a new list')),
    insight: both(insight('l++, r--      '), insight('l += 1, r -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static void reverseString(char[] s) {',
        '    int l = 0, r = s.length - 1;',
        '    while (l < r) {',
        '        char tmp = s[l];',
        '        s[l] = s[r];',
        '        s[r] = tmp;',
        '        l++;',
        '        r--;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Characters (1 to 12)', type: 'text', max: 12, min: 1, value: 'hello' },
    ],
    presets: [
      { label: 'odd length', values: { s: 'hello' } },
      { label: 'even length', values: { s: 'Hannah' } },
      { label: 'longer word', values: { s: 'algorithm' } },
      { label: 'one character', values: { s: 'a' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the pair being swapped' },
      { tone: 'done', label: 'finished: already in its final place' },
      { label: 'shaded band = characters not yet swapped' },
    ],
    answerHint: 'Not reversed yet',
    openAt: 3,
    build,
  });
})();
