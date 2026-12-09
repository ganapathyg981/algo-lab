/* Permutation in String: a fixed-size window over s2 whose letter counts are compared with s1's. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ s1: in1, s2: in2 }, L) {
    const T = L('true', 'True'), F = L('false', 'False');
    const s1 = String(in1).toLowerCase(), s2 = String(in2).toLowerCase();
    if (!/^[a-z]+$/.test(s1) || !/^[a-z]+$/.test(s2)) throw new Error('Use letters a to z only.');
    const m = s1.length, n = s2.length;
    const letters = [...new Set(s1 + s2)];           /* fixed column order: s1's letters first */
    const r = recorder(['Count s1', 'Slide the window']);
    const need = {}, have = {};
    letters.forEach(c => { need[c] = 0; have[c] = 0; });
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const col = c => letters.indexOf(c);
    const sub = (lo, hi) => `"${s2.slice(lo, hi + 1)}"`;

    /* lo..hi = the window drawn; o.final = no window */
    const views = (lo, hi, o = {}) => {
      const sm = {};
      if (lo != null) for (let i = 0; i < lo; i++) sm[i] = 'dim';
      Object.assign(sm, o.marks);
      return [
        { type: 'array', label: 's2', items: s2.split(''), marks: sm,
          pointers: { left: lo != null && o.showLeft ? lo : null, right: hi },
          window: lo != null && hi != null && !o.final ? [lo, hi] : undefined },
        { type: 'grid', label: 'need: letters of s1 · have: letters inside the window', colLabels: letters.map(c => `'${c}'`), rowLabels: ['need', 'have'],
          cells: [letters.map(c => need[c]), letters.map(c => have[c])], marks: o.gridMarks || {} },
        { type: 'vars', items: { s1: `"${s1}"`, 'window size': m, left: o.left ?? '–', right: hi ?? '–', window: lo != null && hi != null && !o.final ? sub(lo, hi) : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null, null),
      html: `<p><b>Goal:</b> decide whether <b>"${s2}"</b> contains a permutation of <b>"${s1}"</b>: a stretch of neighbouring letters that uses exactly the letters of "${s1}", the same number of times each, in any order.</p>`
        + `<p><b>The plan:</b> building every reordering of "${s1}" and searching for each one is far too slow. A permutation has the same length and the same letter counts as "${s1}", so slide a window of exactly ${m} letter${m === 1 ? '' : 's'} over "${s2}" and compare letter counts instead of spellings.</p>`,
    });
    r.step({
      lines: [1], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row <code>s2</code> is the string being searched, one letter per cell, with positions (indices) counted from 0. The shaded band will be the window, the ${m} letter${m === 1 ? '' : 's'} being looked at, and <code>left</code> and <code>right</code> are pointers, markers on its two ends. In the table, the row <code>need</code> counts each letter of <code>s1</code>, and the row <code>have</code> counts each letter inside the window. The chips show <code>s1</code>, the window size, the pointers and the window's letters.</p>`,
    });

    if (m > n) {
      r.step({
        phase: 1, lines: [2], views: views(null, null, { final: true }), done: true, answer: { label: 'Contains a permutation', text: F },
        html: `<p><span class="no">"${s1}" is longer than "${s2}"</span> (${m} letters against ${n}). No stretch of "${s2}" can hold all ${m} letters, so return <code>${F}</code> at once.</p>`,
      });
      return r.finish();
    }

    for (const c of s1) need[c]++;
    const gm0 = {};
    letters.forEach((c, i) => { if (need[c]) gm0['0,' + i] = 'cur'; });
    r.step({
      lines: [3, 4], views: views(null, null, { gridMarks: gm0 }),
      html: `<p>Count the letters of "${s1}" into the row <code>need</code>: ${letters.filter(c => need[c]).map(c => `'${c}' × ${need[c]}`).join(', ')}. A window is a permutation of "${s1}" exactly when its row <code>have</code> is equal to this row.</p>`
        + L(`<p>In the code, <code>s1.toCharArray()</code> walks through the letters one at a time, and <code>c - 'a'</code> turns a letter into a slot number: 'a' gives 0, 'b' gives 1, and so on up to 25.</p>`,
          `<p>In the code, <code>for c in s1</code> walks through the letters one at a time. <code>ord(c)</code> is the number Python stores for a letter, so <code>ord(c) - ord("a")</code> turns a letter into a slot number: 'a' gives 0, 'b' gives 1, and so on up to 25.</p>`),
    });

    let found = false, saidEquals = false;
    for (let right = 0; right < n; right++) {
      const c = s2[right];
      have[c]++;
      const left = right - m + 1;
      if (left < 0) {
        r.step({
          phase: 1, routine: repeat('fill'), recap: `'${c}' at index ${right} joined the window, which is still shorter than ${m}`,
          lines: [5, 6, 7], views: views(0, right, { marks: { [right]: 'cur' }, gridMarks: { ['1,' + col(c)]: 'cur' }, left, hot: ['left'] }),
          html: `<p>Take in <code>s2[${right}] = '${c}'</code>: <code>have['${c}']</code> becomes ${have[c]}. The window holds ${right + 1} of the ${m} letters it needs.</p><div class="calc">left = ${right} - ${m} + 1 = <b>${left}</b> &lt; 0</div><p>A negative <code>left</code> means the window is not full yet, so there is nothing to compare.</p>`,
        });
        continue;
      }
      const gm = { ['1,' + col(c)]: 'cur' };
      let dropText = '', recap;
      if (left > 0) {
        const d = s2[left - 1];
        have[d]--;
        gm['1,' + col(d)] = 'cur';
        dropText = ` To keep the window at ${m} letter${m === 1 ? '' : 's'}, the letter that fell off the left end, <code>s2[${left - 1}] = '${d}'</code>, is taken out: <code>have['${d}']</code> ${d === c ? 'goes back to' : 'falls to'} ${have[d]}.`;
        recap = `window slid to ${sub(left, right)}: '${c}' in, '${d}' out`;
      } else {
        recap = `window is full for the first time: ${sub(left, right)}`;
      }
      r.step({
        phase: 1, routine: !letters.every(y => need[y] === have[y]) && repeat(left > 0 ? 'slide' : 'full'), recap,
        lines: left > 0 ? [5, 6, 7, 8] : [5, 6, 7], views: views(left, right, { showLeft: true, marks: { [right]: 'cur' }, gridMarks: gm, left, hot: ['left', 'right', 'window'] }),
        html: `<p>Take in <code>s2[${right}] = '${c}'</code>: <code>have['${c}']</code> becomes ${d0(have[c], left > 0 && s2[left - 1] === c)}.${dropText}</p><div class="calc">left = ${right} - ${m} + 1 = <b>${left}</b></div><p>The window is now ${sub(left, right)}, indices ${left}..${right}${left === 0 ? ', full for the first time' : ''}.</p>`,
      });
      const diff = letters.filter(x => need[x] !== have[x]);
      const eqNote = saidEquals ? '' : L(` <code>Arrays.equals(need, have)</code> compares the two rows slot by slot.`, ` <code>need == have</code> compares the two lists slot by slot.`);
      saidEquals = true;
      if (!diff.length) {
        found = true;
        const all = {}, wm = {};
        letters.forEach((x, i) => { if (need[x]) { all['0,' + i] = 'match'; all['1,' + i] = 'match'; } });
        for (let i = left; i <= right; i++) wm[i] = 'match';
        r.step({
          lines: [9], views: views(left, right, { showLeft: true, marks: wm, gridMarks: all, left }), done: true,
          answer: { label: 'Contains a permutation', text: `${T} (${sub(left, right)} at indices ${left}..${right})` },
          html: `<p>Compare the rows.${eqNote} <span class="eq">need and have are equal in every column.</span> The window ${sub(left, right)} uses exactly the letters of "${s1}", the same number of times each, so it is a permutation of "${s1}". Return <code>${T}</code>.</p>`,
        });
        break;
      }
      const x = diff[0], dm = {};
      diff.forEach(y => { dm['0,' + col(y)] = 'read'; dm['1,' + col(y)] = 'bad'; });
      r.step({
        routine: repeat('differ'), recap: `${sub(left, right)} is not a permutation: need['${x}'] = ${need[x]} but have['${x}'] = ${have[x]}`,
        lines: [9], views: views(left, right, { showLeft: true, gridMarks: dm, left }),
        html: `<p>Compare the rows for the window ${sub(left, right)}.${eqNote} They are not equal: look at '${x}'.</p><div class="calc">need['${x}'] = ${need[x]}, have['${x}'] = ${have[x]}  <span class="no">not equal</span></div><p>So ${sub(left, right)} is not a permutation of "${s1}". ${right < n - 1 ? 'Slide the window one letter to the right.' : 'That was the last window.'}</p>`,
      });
    }

    if (!found) {
      r.step({
        lines: [11], views: views(null, null, { final: true }), done: true, answer: { label: 'Contains a permutation', text: F },
        html: `<p><span class="no">No permutation found.</span> Every stretch of ${m} neighbouring letter${m === 1 ? '' : 's'} in "${s2}" was the window once, and none had the same letter counts as "${s1}". Return <code>${F}</code>.</p>`,
      });
    }
    return r.finish();

    function d0(v, same) { return same ? `${v} for a moment` : v; }
  }

  AlgoLab.register({
    id: 'permutation-in-string',
    category: 'Sliding Window',
    title: 'Permutation In String',
    subtitle: 'A fixed-size window compared by letter counts',
    goal: 'Decide whether one string contains some rearrangement of another string as a stretch of neighbouring letters.',
    complexity: 'O(26 · n) time · O(26) space',
    idea: 'Does s2 contain a permutation (a rearrangement) of s1? Listing every rearrangement is hopeless: there are m! of them. A rearrangement keeps the length and the letter counts, so slide a window of length m over s2, keep its letter counts up to date with one letter in and one letter out, and compare them with the counts of s1.',
    insight: both(`<span class="k">the window always has exactly s1.length() letters</span>
slide right by one    <span class="k">→ have[new letter]++, have[letter that left]--</span>
need equals have      <span class="k">→ the window is a permutation of s1</span>`,
      `<span class="k">the window always has exactly len(s1) letters</span>
slide right by one    <span class="k">→ have[new letter] += 1, have[letter that left] -= 1</span>
need == have          <span class="k">→ the window is a permutation of s1</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static boolean checkInclusion(String s1, String s2) {',
        '    if (s1.length() > s2.length()) return false;',
        '    int[] need = new int[26], have = new int[26];',
        "    for (char c : s1.toCharArray()) need[c - 'a']++;",
        '    for (int right = 0; right < s2.length(); right++) {',
        "        have[s2.charAt(right) - 'a']++;",
        '        int left = right - s1.length() + 1;',
        "        if (left > 0) have[s2.charAt(left - 1) - 'a']--;",
        '        if (left >= 0 && Arrays.equals(need, have)) return true;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 's1', label: 's1, letters a-z (up to 5)', type: 'text', max: 5, min: 1, value: 'ab' },
      { id: 's2', label: 's2, letters a-z (up to 10)', type: 'text', max: 10, min: 1, value: 'eidbaooo' },
    ],
    presets: [
      { label: 'ab in eidbaooo', values: { s1: 'ab', s2: 'eidbaooo' } },
      { label: 'ab in eidboaoo (not there)', values: { s1: 'ab', s2: 'eidboaoo' } },
      { label: 'aab in cbabaab (repeated letter)', values: { s1: 'aab', s2: 'cbabaab' } },
      { label: 's1 longer than s2 (edge)', values: { s1: 'hello', s2: 'ole' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter under right, and the counts being changed' },
      { tone: 'read', label: 'compared: the need count that the window fails to match' },
      { tone: 'match', label: 'accepted: the window whose counts equal those of s1' },
      { tone: 'bad', label: 'rejected: a have count that differs from need' },
      { tone: 'dim', label: 'ruled out: letters the window has already passed' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No matching window yet',
    openAt: 5,
    build,
  });
})();
