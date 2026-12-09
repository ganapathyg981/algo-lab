/* Longest Repeating Character Replacement: variable window, letter counts, "length - most common <= k". */
(function () {
  const { recorder } = AlgoLab;

  function build({ text, k }, L) {
    const WL = L('window length', 'window size');
    const s = String(text).toUpperCase();
    if (!/^[A-Z]+$/.test(s)) throw new Error('Use letters A to Z only.');
    const n = s.length;
    const letters = [...new Set(s)].sort();
    const r = recorder(['Slide the window']);
    const count = {};
    letters.forEach(c => { count[c] = 0; });
    let left = 0, best = 0, bestStart = 0;
    let saidIdiom = false;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const top = () => letters.reduce((b, c) => (count[c] > count[b] ? c : b), letters[0]);
    const win = (lo, hi) => `"${s.slice(lo, hi + 1)}"`;
    const soFar = () => (best ? { label: 'Best so far', text: `${best} (${win(bestStart, bestStart + best - 1)})` } : undefined);

    const views = (right, o = {}) => {
      const m = {};
      for (let i = 0; i < n; i++) if (i < left) m[i] = 'dim';
      if (o.final) for (let i = 0; i < n; i++) m[i] = i >= bestStart && i < bestStart + best ? 'match' : 'dim';
      Object.assign(m, o.marks);
      const live = right != null && !o.final && right >= left;
      const len = live ? right - left + 1 : null, mx = live ? count[top()] : null;
      return [
        { type: 'array', label: 's', items: s.split(''), marks: m,
          pointers: { left: o.final ? null : left, right: o.final ? null : right }, window: live ? [left, right] : undefined },
        { type: 'grid', label: 'count: how many of each letter are inside the window', colLabels: letters.map(c => `'${c}'`), rowLabels: ['count'],
          cells: [letters.map(c => count[c])], marks: o.gridMarks || {} },
        { type: 'vars', items: { k, [WL]: len ?? '–', 'most common': live ? `'${top()}' × ${mx}` : '–', 'to replace': live ? len - mx : '–', best }, hot: o.hot || [] },
      ];
    };
    const col = c => '0,' + letters.indexOf(c);

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> you may change at most <b>k = ${k}</b> letter${k === 1 ? '' : 's'} of <b>"${s}"</b> into any other letter. Find the length of the longest stretch of neighbouring letters that can be made all the same letter.</p>`
        + `<p><b>The plan:</b> checking every stretch takes about n² tries. Instead slide a window over the string. A window can be made all one letter by keeping its most common letter and replacing the rest, so it is fine while (window length − count of the most common letter) is at most ${k}. Grow it on the right, and shrink it from the left only when it breaks that rule.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, one letter per cell, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, which is drawn as a shaded band. The table <code>count</code> says how many of each letter are inside the window right now. The chips show the <code>${WL}</code>${L('', ' (its length)')}, its <code>most common</code> letter, how many letters would need replacing (<code>to replace</code>), the limit <code>k</code>, and <code>best</code>, the longest good window so far.</p>`,
    });

    for (let right = 0; right < n; right++) {
      const c = s[right];
      count[c]++;
      let len = right - left + 1, t = top(), need = len - count[t];
      const idiom = saidIdiom ? '' : L(`<p>In the code, <code>s.charAt(right) - 'A'</code> turns a letter into a slot number: 'A' gives 0, 'B' gives 1, and so on, so every letter has its own slot in <code>count</code>. <code>maxOf(count)</code> returns the largest number in the table.</p>`,
        `<p>In the code, <code>ord(x)</code> is the number Python stores for a letter, so <code>ord(s[right]) - ord("A")</code> turns a letter into a slot number: 'A' gives 0, 'B' gives 1, and so on, so every letter has its own slot in <code>count</code>. <code>max_of(count)</code> returns the largest number in the table.</p>`);
      saidIdiom = true;
      const gm = { [col(c)]: 'cur' };
      if (t !== c) gm[col(t)] = 'read';
      const line = `to replace = ${len} - ${count[t]} = <b>${need}</b>`;
      if (need <= k) {
        const isBest = len > best, old = best;
        if (isBest) { best = len; bestStart = left; }
        r.step({
          routine: !isBest && repeat('fit'), recap: `'${c}' at index ${right} joined: window ${win(left, right)} needs ${need} replaced, fits, best stays ${best}`,
          lines: [4, 5, 6, 10], views: views(right, { marks: { [right]: 'cur' }, gridMarks: gm, hot: isBest ? ['to replace', 'best'] : ['to replace'] }), answer: soFar(),
          html: `<p>Take in <code>s[${right}] = '${c}'</code>: <code>count['${c}']</code> becomes ${count[c]}. The window is ${win(left, right)}, ${len} letter${len === 1 ? '' : 's'}, and its most common letter '${t}' appears ${count[t]} time${count[t] === 1 ? '' : 's'}.</p><div class="calc">${line} ≤ k = ${k}  <span class="eq">fits</span></div>`
            + `<div class="calc">best = max(${old}, ${len}) = <b>${best}</b>${isBest ? '  <span class="eq">new best</span>' : ''}</div>${idiom}`,
        });
        continue;
      }
      r.step({
        routine: repeat('over'), recap: `'${c}' at index ${right} joined: window ${win(left, right)} needs ${need} replaced, more than k = ${k}`,
        lines: [4, 5, 6], views: views(right, { marks: { [right]: 'cur' }, gridMarks: gm, hot: ['to replace'] }), answer: soFar(),
        html: `<p>Take in <code>s[${right}] = '${c}'</code>: <code>count['${c}']</code> becomes ${count[c]}. The window is ${win(left, right)}, ${len} letters, and its most common letter '${t}' appears ${count[t]} time${count[t] === 1 ? '' : 's'}.</p><div class="calc">${line} &gt; k = ${k}  <span class="no">too many</span></div><p>${k === 0 ? 'No replacement is' : `Only ${k} replacement${k === 1 ? ' is' : 's are'}`} allowed, so the window must give up letters on the left.</p>${idiom}`,
      });
      while (need > k) {
        const d = s[left], old = left;
        count[d]--; left++;
        len = right - left + 1; t = top(); need = len - count[t];
        const ok = need <= k;
        r.step({
          routine: repeat('shrink'), recap: `'${d}' at index ${old} left the window: ${win(left, right)} needs ${need} replaced${ok ? `, fits, best stays ${best}` : ', still too many'}`,
          lines: ok ? [7, 8, 6, 10] : [7, 8, 6], views: views(right, { marks: { [right]: 'cur' }, gridMarks: { [col(d)]: 'cur', ...(t !== d ? { [col(t)]: 'read' } : {}) }, hot: ['to replace'] }), answer: soFar(),
          html: `<p>Drop <code>s[${old}] = '${d}'</code> from the left: <code>count['${d}']</code> falls to ${count[d]} and <code>left</code> moves to ${left}. The window is now ${win(left, right)}, most common letter '${t}' × ${count[t]}.</p><div class="calc">to replace = ${len} - ${count[t]} = <b>${need}</b> ${ok ? `≤ k = ${k}  <span class="eq">fits again</span>` : `&gt; k = ${k}  <span class="no">still too many</span>`}</div>`
            + (ok ? `<p>Its length ${len} is not more than <code>best</code> = ${best}, so the best stays.</p>` : '<p>Drop another letter.</p>'),
        });
      }
    }

    const cnt = {};
    for (let i = bestStart; i < bestStart + best; i++) cnt[s[i]] = (cnt[s[i]] || 0) + 1;
    const keep = Object.keys(cnt).sort().reduce((b, c) => (cnt[c] > cnt[b] ? c : b));
    const repl = best - cnt[keep];
    r.step({
      lines: [12], views: views(null, { final: true }), done: true,
      answer: { label: 'Longest length', text: `${best} (${win(bestStart, bestStart + best - 1)})` },
      html: `<p><span class="eq">Done.</span> The answer is <b>${best}</b>: the window ${win(bestStart, bestStart + best - 1)} at ${best === 1 ? `index ${bestStart}` : `indices ${bestStart}..${bestStart + best - 1}`}. ${repl ? `Replace its ${repl} letter${repl === 1 ? '' : 's'} that ${repl === 1 ? 'is' : 'are'} not '${keep}' and it is all '${keep}'.` : `It is already all '${keep}', with no replacement needed.`}</p><p>This is correct because every index was the right end of the window once, and each time the window reached as far left as the limit of ${k} replacement${k === 1 ? '' : 's'} allows.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-repeating-character-replacement',
    category: 'Sliding Window',
    title: 'Longest Repeating Character Replacement',
    subtitle: 'Window length minus its most common letter',
    goal: 'Find the longest stretch of a string that becomes one repeated letter after changing at most k letters.',
    complexity: 'O(26 · n) time · O(26) space',
    idea: 'Change at most k letters so that some stretch is all one letter, and make that stretch as long as possible. Trying every stretch takes about n² checks. A window works when (its length − the count of its most common letter) is at most k, so grow a window on the right and shrink it from the left only when that number goes above k.',
    insight: `<span class="k">to replace = window length - most common letter count</span>
to replace &lt;= k   <span class="k">→ fits: measure the window</span>
to replace &gt; k    <span class="k">→ drop letters from the left until it fits</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int characterReplacement(String s, int k) {',
        '    int[] count = new int[26];',
        '    int left = 0, best = 0;',
        '    for (int right = 0; right < s.length(); right++) {',
        "        count[s.charAt(right) - 'A']++;",
        '        while (right - left + 1 - maxOf(count) > k) {',
        "            count[s.charAt(left) - 'A']--;",
        '            left++;',
        '        }',
        '        best = Math.max(best, right - left + 1);',
        '    }',
        '    return best;',
        '}',
        '',
        'static int maxOf(int[] count) {',
        '    int max = 0;',
        '    for (int c : count) max = Math.max(max, c);',
        '    return max;',
        '}',
      ],
    },
    inputs: [
      { id: 'text', label: 'String, letters A-Z (up to 12)', type: 'text', max: 12, min: 1, value: 'AABABBA' },
      { id: 'k', label: 'k', type: 'int', lo: 0, hi: 9, value: 1 },
    ],
    presets: [
      { label: 'AABABBA, k = 1', values: { text: 'AABABBA', k: 1 } },
      { label: 'ABAB, k = 2 (whole string)', values: { text: 'ABAB', k: 2 } },
      { label: 'ABCCBCDA, k = 2', values: { text: 'ABCCBCDA', k: 2 } },
      { label: 'AABCC, k = 0 (no changes)', values: { text: 'AABCC', k: 0 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the letter under right, and the count being changed' },
      { tone: 'read', label: 'looked at to decide: the count of the most common letter' },
      { tone: 'match', label: 'accepted: the answer, the longest window that fits' },
      { tone: 'dim', label: 'ruled out: outside the window' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No window measured yet',
    openAt: 6,
    build,
  });
})();
