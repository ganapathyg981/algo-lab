/* First Bad Version: binary search for the border between good and bad versions, asking isBadVersion as few times as possible. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n, bad }, L) {
    if (bad > n) throw new Error('first bad version: it must be between 1 and n.');
    const r = recorder(['Search']);
    const versions = Array.from({ length: n }, (_, i) => i + 1);
    let lo = 1, hi = n, calls = 0;
    let saidRounding = false, saidOverflow = false, goodSeen = 0, badSeen = 0;
    const marks = {};                                  /* cell index (version - 1) -> tone */
    const fn = L('isBadVersion', 'is_bad_version');
    const B = x => L(String(x), x ? 'True' : 'False');   /* a boolean as this language writes it */
    const range = (x, y) => x === y ? `version ${x}` : `versions ${x} to ${y}`;

    const views = (mid, extra) => [
      { type: 'array', label: 'versions 1 to n, oldest on the left (the code cannot see which are bad, it must ask)', items: versions, showIndex: false,
        marks: { ...marks, ...extra }, pointers: { lo: lo - 1, hi: hi - 1, mid: mid == null ? null : mid - 1 }, window: [lo - 1, hi - 1] },
      { type: 'vars', items: { n, lo, hi, mid: mid ?? '–', [L('isBadVersion calls', 'is_bad_version calls')]: calls }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> a product has versions 1 to ${n}. One version introduced a bug, and every version after it is bad too. Find the <b>first bad version</b>, asking the helper <code>${fn}(v)</code> (it answers ${B(true)} when version v is bad) as few times as possible.</p>`
        + `<p><b>The plan:</b> asking about every version from 1 upward can take ${n} question${n > 1 ? 's' : ''}. The versions go good, good, …, bad, bad, so one question about the middle version tells us which half holds the border, and the other half is thrown away.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row shows the version numbers 1 to ${n}. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last version that could still be the first bad one, and the shaded band between them is the window still being searched. <code>mid</code> will mark the middle version, the one asked about each round. The chips show the same values as numbers and count the calls to <code>${fn}</code>.</p>`,
    });

    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const rounds = (hi - lo) % 2 === 1 && !saidRounding;
      if (rounds) saidRounding = true;
      const first = !saidOverflow;
      saidOverflow = true;
      const isBad = mid >= bad;
      calls++;
      r.step({
        lines: [4, 5, 6], views: views(mid, { [mid - 1]: 'read' }),
        html: `<p>The first bad version is somewhere in ${range(lo, hi)}. Ask about the middle one.</p>`
          + `<div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, ${fn}(${mid}) = <b>${B(isBad)}</b></div>`
          + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : '')
          + (first ? L(`<p>Why not the shorter <code>(lo + hi) / 2</code>? In the real problem n can be about 2 billion, close to the largest number an <code>int</code> can hold. Adding <code>lo + hi</code> could go past that limit and turn into a wrong, negative number. <code>lo + (hi - lo) / 2</code> gives the same middle and never grows past <code>hi</code>.</p>`, `<p>Adding <code>lo + hi</code> is safe however large n is: Python's integers have no upper limit, so the sum can never overflow.</p>`) : ''),
      });
      if (isBad) {
        badSeen++;
        for (let v = mid + 1; v <= hi; v++) marks[v - 1] = 'dim';
        for (const k of Object.keys(marks)) if (marks[k] === 'path') marks[k] = 'dim';
        marks[mid - 1] = 'path';
        const oldHi = hi;
        hi = mid;
        r.step({
          lines: [6], views: views(mid),
          html: `<p>Version ${mid} is <b>bad</b>. `
            + (badSeen === 1 ? `So the first bad version is ${mid} itself or an earlier one. The later ones (${range(mid + 1, oldHi)}) are bad too, but they cannot be the <i>first</i> bad one, so drop them: <code>hi = mid = ${hi}</code>. Version ${mid} stays in the window because it may be the answer; it is remembered (purple) as the earliest bad version known so far.</p>`
              : `It is now the earliest bad version known (purple). Drop everything after it (${range(mid + 1, oldHi)}): <code>hi = mid = ${hi}</code>.</p>`),
        });
      } else {
        goodSeen++;
        for (let v = lo; v <= mid; v++) marks[v - 1] = 'dim';
        const oldLo = lo;
        lo = mid + 1;
        r.step({
          lines: [6, 7], views: views(mid),
          html: `<p>Version ${mid} is <b>good</b>. `
            + (goodSeen === 1 ? `Once a version is bad, all later ones are bad, so if anything at or before ${mid} were bad, ${mid} would be bad too. That means ${range(oldLo, mid)} ${oldLo === mid ? 'is' : 'are all'} good. Drop ${oldLo === mid ? 'it' : 'them'}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
              : `So everything up to ${mid} is good. Drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`),
        });
      }
    }
    marks[lo - 1] = 'match';
    r.step({
      lines: [9], views: views(null), done: true, answer: { label: 'First bad version', text: lo },
      html: (n === 1
        ? `<p>There is only one version, so <code>lo</code> and <code>hi</code> both start at 1 and the loop <code>${L('while (lo &lt; hi)', 'while lo &lt; hi')}</code> never runs. No question is needed.</p>`
        : `<p><code>lo</code> and <code>hi</code> meet at version ${lo}, so the window holds a single version and the loop stops.</p>`)
        + `<p><span class="eq">Return ${lo}: the first bad version.</span> This is correct because only two kinds of versions were ever dropped: versions shown to be good, and versions that come after a known bad one. The first bad version is neither, so it is the one left. It took ${calls} call${calls === 1 ? '' : 's'} to <code>${fn}</code> instead of up to ${n}.</p>`,
    });
    return r.finish();
  }

  const idea = (fn, no, yes) => `Versions 1 to n are good up to some point and bad from there on. Asking <code>${fn}</code> about every version takes up to n calls. Because the answers go ${no}, ${no}, …, ${yes}, ${yes}, asking about the middle version tells you on which side the border lies, so each call halves the window.`;
  const insight = (fn, yes, no) => `<span class="k">invariant: the first bad version is inside [lo, hi]</span>
${fn}(mid) = ${yes}   <span class="k">→ answer is mid or earlier: hi = mid</span>
${fn}(mid) = ${no}   <span class="k">→ answer is after mid: lo = mid + 1</span>`;

  AlgoLab.register({
    id: 'first-bad-version',
    category: 'Binary Search',
    title: 'First Bad Version',
    subtitle: 'Binary search for the border between good and bad',
    goal: 'Find the first broken version of a product when every version after a broken one is broken too.',
    complexity: 'O(log n) time · O(1) space',
    idea: both(idea('isBadVersion', 'false', 'true'), idea('is_bad_version', 'False', 'True')),
    insight: both(insight('isBadVersion', 'true ', 'false'), insight('is_bad_version', 'True ', 'False')),
    code: {
      lang: 'Java',
      lines: [
        '// isBadVersion(v) is given: true when version v is bad',
        'static int firstBadVersion(int n) {',
        '    int lo = 1, hi = n;',
        '    while (lo < hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (isBadVersion(mid)) hi = mid;',
        '        else lo = mid + 1;',
        '    }',
        '    return lo;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (number of versions, 1 to 16)', type: 'int', lo: 1, hi: 16, value: 12 },
      { id: 'bad', label: 'first bad version (hidden from the code)', type: 'int', lo: 1, hi: 16, value: 9 },
    ],
    presets: [
      { label: 'bad from 9 of 12', values: { n: 12, bad: 9 } },
      { label: 'bad from the start', values: { n: 10, bad: 1 } },
      { label: 'only the last is bad', values: { n: 8, bad: 8 } },
      { label: 'a single version', values: { n: 1, bad: 1 } },
    ],
    legend: [
      { tone: 'read', label: 'looked at: the middle version, being asked about' },
      { tone: 'match', label: 'accepted: the first bad version' },
      { tone: 'path', label: 'remembered: the earliest version known to be bad so far' },
      { tone: 'dim', label: 'ruled out: versions that cannot be the first bad one' },
      { label: 'shaded band = current window' },
    ],
    openAt: 2,
    build,
  });
})();
