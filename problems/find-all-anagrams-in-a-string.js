/* Find All Anagrams in a String: a fixed-size window over s whose letter counts are compared with p's. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ s: inS, p: inP }, L) {
    const s = String(inS).toLowerCase(), p = String(inP).toLowerCase();
    if (!/^[a-z]+$/.test(s) || !/^[a-z]+$/.test(p)) throw new Error('Use letters a to z only.');
    const m = p.length, n = s.length;
    const letters = [...new Set(p + s)];             /* fixed column order: p's letters first */
    const r = recorder(['Count p', 'Slide the window']);
    const need = {}, have = {};
    letters.forEach(c => { need[c] = 0; have[c] = 0; });
    const res = [];
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const col = c => letters.indexOf(c);
    const sub = (lo, hi) => `"${s.slice(lo, hi + 1)}"`;
    const resText = () => `[${res.join(', ')}]`;
    const soFar = () => (res.length ? { label: 'Start indices so far', text: resText() } : undefined);

    /* lo..hi = the window drawn; o.final = no window */
    const views = (lo, hi, o = {}) => {
      const sm = {};
      if (lo != null && !o.final) for (let i = 0; i < lo; i++) sm[i] = 'dim';
      if (o.final) res.forEach(i => { sm[i] = 'match'; });
      Object.assign(sm, o.marks);
      return [
        { type: 'array', label: 's', items: s.split(''), marks: sm,
          pointers: { left: lo != null && o.showLeft ? lo : null, right: o.final ? null : hi },
          window: lo != null && hi != null && !o.final ? [lo, hi] : undefined },
        { type: 'grid', label: 'need: letters of p · have: letters inside the window', colLabels: letters.map(c => `'${c}'`), rowLabels: ['need', 'have'],
          cells: [letters.map(c => need[c]), letters.map(c => have[c])], marks: o.gridMarks || {} },
        { type: 'vars', items: { p: `"${p}"`, 'window size': m, left: o.left ?? '–', window: lo != null && hi != null && !o.final && o.showLeft ? sub(lo, hi) : '–', res: resText() }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(null, null),
      html: `<p><b>Goal:</b> find every index in <b>"${s}"</b> where an anagram of <b>"${p}"</b> starts. An anagram is a rearrangement: a stretch of neighbouring letters that uses exactly the letters of "${p}", the same number of times each, in any order.</p>`
        + `<p><b>The plan:</b> sorting or re-counting the letters at every start index repeats almost all the work. An anagram has the same length and the same letter counts as "${p}", so slide a window of exactly ${m} letter${m === 1 ? '' : 's'} over "${s}", update its counts with one letter in and one letter out, and compare counts instead of spellings.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string being searched, one letter per cell, with positions (indices) counted from 0. The shaded band will be the window, and <code>left</code> and <code>right</code> are pointers, markers on its two ends. In the table, the row <code>need</code> counts each letter of <code>p</code>, and the row <code>have</code> counts each letter inside the window. The chips show <code>p</code>, the window size, <code>left</code>, the window's letters, and <code>res</code>, the list of start indices found so far.</p>`,
    });

    if (m > n) {
      r.step({
        phase: 1, lines: [3], views: views(null, null, { final: true }), done: true, answer: { label: 'Start indices', text: '[] (none)' },
        html: `<p><span class="no">"${p}" is longer than "${s}"</span> (${m} letters against ${n}). No stretch of "${s}" can hold all ${m} letters, so return the empty list at once. That is correct because an anagram must be exactly ${m} letters long.</p>`,
      });
      return r.finish();
    }

    for (const c of p) need[c]++;
    const gm0 = {};
    letters.forEach((c, i) => { if (need[c]) gm0['0,' + i] = 'cur'; });
    r.step({
      lines: [4, 5], views: views(null, null, { gridMarks: gm0 }),
      html: `<p>Count the letters of "${p}" into the row <code>need</code>: ${letters.filter(c => need[c]).map(c => `'${c}' × ${need[c]}`).join(', ')}. A window is an anagram of "${p}" exactly when its row <code>have</code> is equal to this row.</p>`
        + L(`<p>In the code, <code>p.toCharArray()</code> walks through the letters one at a time, and <code>c - 'a'</code> turns a letter into a slot number: 'a' gives 0, 'b' gives 1, and so on up to 25. Only the letters that appear in this input are drawn.</p>`,
          `<p>In the code, <code>for c in p</code> walks through the letters one at a time. <code>ord(c)</code> is the number Python stores for a letter, so <code>ord(c) - ord("a")</code> turns a letter into a slot number: 'a' gives 0, 'b' gives 1, and so on up to 25. Only the letters that appear in this input are drawn.</p>`),
    });

    let saidEquals = false;
    for (let right = 0; right < n; right++) {
      const c = s[right];
      have[c]++;
      const left = right - m + 1;
      if (left < 0) {
        r.step({
          phase: 1, routine: repeat('fill'), recap: `'${c}' at index ${right} joined the window, which is still shorter than ${m}`,
          lines: [6, 7, 8], views: views(0, right, { marks: { [right]: 'cur' }, gridMarks: { ['1,' + col(c)]: 'cur' }, left, hot: ['left'] }), answer: soFar(),
          html: `<p>Take in <code>s[${right}] = '${c}'</code>: <code>have['${c}']</code> becomes ${have[c]}. The window holds ${right + 1} of the ${m} letters it needs.</p><div class="calc">left = ${right} - ${m} + 1 = <b>${left}</b> &lt; 0</div><p>A negative <code>left</code> means the window is not full yet, so there is nothing to compare.</p>`,
        });
        continue;
      }
      const gm = { ['1,' + col(c)]: 'cur' };
      let dropText = '', recap, same = false;
      if (left > 0) {
        const d = s[left - 1];
        have[d]--;
        same = d === c;
        gm['1,' + col(d)] = 'cur';
        dropText = ` To keep the window at ${m} letter${m === 1 ? '' : 's'}, the letter that fell off the left end, <code>s[${left - 1}] = '${d}'</code>, is taken out: <code>have['${d}']</code> ${same ? 'goes back to' : 'falls to'} ${have[d]}.`;
        recap = `window slid to ${sub(left, right)}: '${c}' in, '${d}' out`;
      } else {
        recap = `window is full for the first time: ${sub(left, right)}`;
      }
      const equal = letters.every(y => need[y] === have[y]);
      r.step({
        phase: 1, routine: !equal && repeat(left > 0 ? 'slide' : 'full'), recap,
        lines: left > 0 ? [6, 7, 8, 9] : [6, 7, 8], views: views(left, right, { showLeft: true, marks: { [right]: 'cur' }, gridMarks: gm, left, hot: ['left', 'window'] }), answer: soFar(),
        html: `<p>Take in <code>s[${right}] = '${c}'</code>: <code>have['${c}']</code> becomes ${same ? `${have[c] + 1} for a moment` : have[c]}.${dropText}</p><div class="calc">left = ${right} - ${m} + 1 = <b>${left}</b></div><p>The window is now ${sub(left, right)}, indices ${left}..${right}${left === 0 ? ', full for the first time' : ''}.</p>`,
      });
      const eqNote = saidEquals ? '' : L(` <code>Arrays.equals(need, have)</code> compares the two rows slot by slot.`, ` <code>need == have</code> compares the two lists slot by slot.`);
      saidEquals = true;
      if (equal) {
        res.push(left);
        const all = {}, wm = {};
        letters.forEach((x, i) => { if (need[x]) { all['0,' + i] = 'match'; all['1,' + i] = 'match'; } });
        for (let i = left; i <= right; i++) wm[i] = 'match';
        r.step({
          lines: [10], views: views(left, right, { showLeft: true, marks: wm, gridMarks: all, left, hot: ['res'] }), answer: soFar(),
          html: `<p>Compare the rows for the window ${sub(left, right)}.${eqNote} <span class="eq">need and have are equal in every column.</span> The window uses exactly the letters of "${p}", so it is an anagram. Add its start index, <code>left = ${left}</code>, to <code>res</code>: ${resText()}.${right < n - 1 ? ' The search goes on, because more anagrams may follow.' : ''}</p>`,
        });
        continue;
      }
      const diff = letters.filter(x => need[x] !== have[x]);
      const x = diff[0], dm = {};
      diff.forEach(y => { dm['0,' + col(y)] = 'read'; dm['1,' + col(y)] = 'bad'; });
      r.step({
        routine: repeat('differ'), recap: `${sub(left, right)} is not an anagram: need['${x}'] = ${need[x]} but have['${x}'] = ${have[x]}`,
        lines: [10], views: views(left, right, { showLeft: true, gridMarks: dm, left }), answer: soFar(),
        html: `<p>Compare the rows for the window ${sub(left, right)}.${eqNote} They are not equal: look at '${x}'.</p><div class="calc">need['${x}'] = ${need[x]}, have['${x}'] = ${have[x]}  <span class="no">not equal</span></div><p>So ${sub(left, right)} is not an anagram of "${p}", and index ${left} is not added. ${right < n - 1 ? 'Slide the window one letter to the right.' : 'That was the last window.'}</p>`,
      });
    }

    r.step({
      lines: [12], views: views(null, null, { final: true }), done: true,
      answer: { label: 'Start indices', text: res.length ? resText() : '[] (none)' },
      html: (res.length
        ? `<p><span class="eq">Return ${resText()}.</span> The green cells are the start indices: ${res.map(i => `${sub(i, i + m - 1)} at ${i}`).join(', ')}.</p>`
        : `<p><span class="no">No anagram found.</span> Return the empty list.</p>`)
        + `<p>This is correct because every stretch of ${m} neighbouring letter${m === 1 ? '' : 's'} in "${s}" was the window exactly once, and a stretch is an anagram of "${p}" exactly when its letter counts equal those of "${p}".</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-all-anagrams-in-a-string',
    category: 'Sliding Window',
    title: 'Find All Anagrams in a String',
    subtitle: 'A fixed window with letter counts, collecting every match',
    goal: 'Find every position in a string where a rearrangement of a shorter string starts.',
    complexity: 'O(26 · n) time · O(26) space',
    idea: 'List every start index in <code>s</code> of an anagram (a rearrangement) of <code>p</code>. Sorting each stretch of s and comparing costs far more than needed. An anagram keeps the length and the letter counts, so slide a window of length p over s, keep its letter counts up to date with one letter in and one letter out, and record the start whenever the counts equal those of p.',
    insight: both(`<span class="k">the window always has exactly p.length() letters</span>
slide right by one    <span class="k">→ have[new letter]++, have[letter that left]--</span>
need equals have      <span class="k">→ the window is an anagram: res.add(left), keep going</span>`,
      `<span class="k">the window always has exactly len(p) letters</span>
slide right by one    <span class="k">→ have[new letter] += 1, have[letter that left] -= 1</span>
need == have          <span class="k">→ the window is an anagram: res.append(left), keep going</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> findAnagrams(String s, String p) {',
        '    List<Integer> res = new ArrayList<>();',
        '    if (p.length() > s.length()) return res;',
        '    int[] need = new int[26], have = new int[26];',
        "    for (char c : p.toCharArray()) need[c - 'a']++;",
        '    for (int right = 0; right < s.length(); right++) {',
        "        have[s.charAt(right) - 'a']++;",
        '        int left = right - p.length() + 1;',
        "        if (left > 0) have[s.charAt(left - 1) - 'a']--;",
        '        if (left >= 0 && Arrays.equals(need, have)) res.add(left);',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's, letters a-z (up to 10)', type: 'text', max: 10, min: 1, value: 'cbaebabacd' },
      { id: 'p', label: 'p, letters a-z (up to 4)', type: 'text', max: 4, min: 1, value: 'abc' },
    ],
    presets: [
      { label: 'abc in cbaebabacd', values: { s: 'cbaebabacd', p: 'abc' } },
      { label: 'ab in abab (overlapping)', values: { s: 'abab', p: 'ab' } },
      { label: 'aab in banana (none)', values: { s: 'banana', p: 'aab' } },
      { label: 'p longer than s (edge)', values: { s: 'ab', p: 'abc' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter under right, and the counts being changed' },
      { tone: 'read', label: 'compared: the need count that the window fails to match' },
      { tone: 'match', label: 'accepted: a window whose counts equal those of p (at the end: the start indices)' },
      { tone: 'bad', label: 'rejected: a have count that differs from need' },
      { tone: 'dim', label: 'ruled out: letters the window has already passed' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No anagram found yet',
    openAt: 6,
    build,
  });
})();
