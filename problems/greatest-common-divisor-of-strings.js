/* Greatest Common Divisor of Strings: str1 + str2 must equal str2 + str1; then the answer is the prefix of length gcd(len1, len2). */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ str1, str2 }, L) {
    if (!str1 || !str2) throw new Error('Both strings need at least one character.');
    const s1 = str1.split(''), s2 = str2.split('');
    const ab = (str1 + str2).split(''), ba = (str2 + str1).split('');
    const N = ab.length;
    const r = recorder(['Same building block?', 'Length of the block']);
    const q = s => `"${esc(s)}"`;
    let a = null, b = null, rem = null;
    let cmp = {};                                   /* marks shared by the two glued rows */
    let showGlue = false;
    let prefix = {};

    const views = (hot) => [
      { type: 'array', label: 'str1', items: s1, marks: prefix, showIndex: true },
      { type: 'array', label: 'str2', items: s2, showIndex: true },
      { type: 'array', label: 'str1 + str2', items: showGlue ? ab : [], marks: cmp, showIndex: true, emptyText: '(not built yet)' },
      { type: 'array', label: 'str2 + str1', items: showGlue ? ba : [], marks: cmp, showIndex: true, emptyText: '(not built yet)' },
      { type: 'vars', items: { a: a ?? '–', b: b ?? '–', rem: rem ?? '–' }, hot: hot || [] },
    ];

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> find the longest piece of text that, written some whole number of times, gives ${q(str1)}, and written some whole number of times also gives ${q(str2)}. If there is no such piece, the answer is the empty string.</p>`
        + `<p><b>The plan:</b> trying every possible piece and rebuilding both strings is slow. Two quick checks are enough: glue the strings together in both orders and see if the results are equal; if they are, the answer is the start of <code>str1</code>, cut at a length that divides both lengths.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the rows <code>str1</code> (${s1.length} letter${s1.length === 1 ? '' : 's'}) and <code>str2</code> (${s2.length} letter${s2.length === 1 ? '' : 's'}) are the input, one letter per cell with its position underneath. The next two rows will hold the two glued strings so they can be compared cell by cell. The chips <code>a</code>, <code>b</code> and <code>rem</code> are numbers used later to work out the block length.</p>`,
    });

    showGlue = true;
    r.step({
      phase: 0, lines: [2], views: views(),
      html: `<p>Glue the strings together both ways. In ${L('Java', 'Python')}, <code>+</code> between two strings joins them end to end.</p><div class="calc">str1 + str2 = ${q(str1 + str2)}</div><div class="calc">str2 + str1 = ${q(str2 + str1)}</div>`
        + `<p><b>Why this test?</b> If both strings are the same block repeated, then either order is just that block repeated more times, so the two rows are identical. If the rows differ anywhere, no shared block exists. The ${L('<code>!</code> in the code means "not": the method', '<code>!=</code> in the code means "not equal": the function')} gives up only when the two are <b>not</b> equal.</p>`,
    });

    let diff = -1;
    for (let i = 0; i < N; i++) {
      const same = ab[i] === ba[i];
      cmp = {};
      for (let k = 0; k < i; k++) cmp[k] = 'done';
      cmp[i] = same ? 'read' : 'bad';
      if (!same) { diff = i; break; }
      r.step({
        phase: 0, lines: [2], views: views(), routine: i >= 2 && i < N - 1, recap: 'the next position held the same letter in both rows',
        html: `<p>Compare position ${i} of the two glued rows: <b>'${esc(ab[i])}'</b> and <b>'${esc(ba[i])}'</b>. They are the same${i === 0 ? L('. <code>.equals</code> checks every position like this, left to right', '. <code>!=</code> compares every position like this, left to right') : ''}${i === N - 1 ? ', and that was the last position' : ''}.</p>`,
      });
    }

    if (diff >= 0) {
      r.step({
        phase: 0, lines: [2, 3], views: views(), done: true, answer: { label: 'Common divisor string', text: '"" (none)' },
        html: `<p><span class="no">Position ${diff} differs: '${esc(ab[diff])}' in one row, '${esc(ba[diff])}' in the other.</span> The glued strings are not equal, so ${L('<code>!</code> ("not") makes the test true and the method', '<code>!=</code> ("not equal") is true and the function')} returns the empty string <code>""</code>.</p>`
          + `<p>This is correct because two strings built from one shared block would read the same in either order, and these do not.</p>`,
      });
      return r.finish();
    }

    cmp = Object.fromEntries(ab.map((_, i) => [i, 'done']));
    a = s1.length; b = s2.length;
    r.step({
      phase: 1, lines: [5, 9], views: views(['a', 'b']),
      html: `<p><span class="eq">All ${N} positions agree</span>, so a shared block exists. How long is the longest one?</p>`
        + `<p>The block must fit a whole number of times into ${s1.length} letters and into ${s2.length} letters, so its length must divide both numbers. The largest number that divides two numbers with nothing left over is their <b>greatest common divisor</b>, or <b>gcd</b>. The helper ${L('method', 'function')} <code>gcd</code> starts with <code>a = ${a}</code>, <code>b = ${b}</code>.</p>`,
    });

    let it = 0;
    while (b !== 0) {
      it++;
      const oa = a, ob = b;
      rem = a % b; a = b; b = rem;
      r.step({
        phase: 1, lines: [10, 11, 12, 13], views: views(['a', 'b', 'rem']), routine: it > 2 && b !== 0, recap: `${oa} % ${ob} = ${rem}, so a = ${a}, b = ${b}`,
        html: (it === 1
          ? `<p>This loop is <b>Euclid's method</b>. Anything that divides both ${oa} and ${ob} also divides what is left of ${oa} after taking out copies of ${ob}. So the pair (${oa}, ${ob}) can be swapped for the smaller pair (${ob}, remainder) without changing the gcd.</p>`
          : `<p><code>b</code> is ${ob}, not 0, so go again with the pair (${oa}, ${ob}).</p>`)
          + `<div class="calc">rem = ${oa} % ${ob} = <b>${rem}</b>${oa < ob ? ` (${ob} does not fit into ${oa} at all)` : ` (${oa} = ${Math.floor(oa / ob)} × ${ob} + ${rem})`}</div><div class="calc">a = ${a}, b = ${b}</div>`
          + (b === 0 ? `<p>The remainder is 0: ${a} divides ${oa} exactly.</p>` : (it === 1 && oa < ob ? `<p>The first number was the smaller one, so this round only swapped the two.</p>` : '')),
      });
    }

    const g = a;
    const ans = str1.slice(0, g);
    for (let i = 0; i < g; i++) prefix[i] = 'match';
    r.step({
      phase: 1, lines: [15, 5, 6], views: views(['a']), done: true, answer: { label: 'Common divisor string', text: `"${ans}"` },
      html: `<p><code>b</code> is 0, so the loop stops and <code>a = ${g}</code> is the gcd of ${s1.length} and ${s2.length}. <code>${L(`substring(0, ${g})`, `str1[:${g}]`)}</code> takes the first ${g} letter${g === 1 ? '' : 's'} of <code>str1</code>.</p>`
        + `<div class="calc">${q(ans)} × ${s1.length / g} = ${q(str1)}</div><div class="calc">${q(ans)} × ${s2.length / g} = ${q(str2)}</div>`
        + `<p><span class="eq">The answer is ${q(ans)}.</span> It is correct because the equal glued strings prove a shared block exists, and ${g} is the largest length that fits a whole number of times into both strings.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'greatest-common-divisor-of-strings',
    category: 'Math & Geometry',
    title: 'Greatest Common Divisor of Strings',
    subtitle: 'str1 + str2 equals str2 + str1, then cut at gcd of the lengths',
    goal: 'Find the longest piece of text that both strings are made of, repeated a whole number of times.',
    complexity: 'O(m + n) time · O(m + n) space',
    idea: 'A string "divides" another when repeating it some number of times gives the other. Trying every prefix and rebuilding both strings is slow. Instead: if both strings are repeats of one block, gluing them in either order gives the same text. When that holds, the longest block has the length of the greatest common divisor of the two lengths.',
    insight: `str1 + str2 ≠ str2 + str1   <span class="k">→ no shared block, return ""</span>
gcd(a, b) = gcd(b, a % b)   <span class="k">→ Euclid: shrink until b is 0</span>
answer = first gcd(len1, len2) letters of str1`,
    code: {
      lang: 'Java',
      lines: [
        'static String gcdOfStrings(String str1, String str2) {',
        '    if (!(str1 + str2).equals(str2 + str1)) {',
        '        return "";',
        '    }',
        '    int g = gcd(str1.length(), str2.length());',
        '    return str1.substring(0, g);',
        '}',
        '',
        'static int gcd(int a, int b) {',
        '    while (b != 0) {',
        '        int rem = a % b;',
        '        a = b;',
        '        b = rem;',
        '    }',
        '    return a;',
        '}',
      ],
    },
    inputs: [
      { id: 'str1', label: 'str1 (up to 9)', type: 'text', max: 9, min: 1, value: 'ABABAB' },
      { id: 'str2', label: 'str2 (up to 9)', type: 'text', max: 9, min: 1, value: 'ABAB' },
    ],
    presets: [
      { label: 'ABABAB, ABAB → AB', values: { str1: 'ABABAB', str2: 'ABAB' } },
      { label: 'ABCABC, ABC → ABC', values: { str1: 'ABCABC', str2: 'ABC' } },
      { label: 'no shared block', values: { str1: 'ABAB', str2: 'ABA' } },
      { label: 'shorter one first', values: { str1: 'XYXY', str2: 'XYXYXYXY' } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the same position in the two glued rows' },
      { tone: 'match', label: 'accepted: the block that builds both strings' },
      { tone: 'bad', label: 'rejected: the position where the glued rows differ' },
      { tone: 'done', label: 'finished: positions already found equal' },
    ],
    answerHint: 'Known once the glued strings are compared and the gcd is found',
    openAt: 3,
    build,
  });
})();
