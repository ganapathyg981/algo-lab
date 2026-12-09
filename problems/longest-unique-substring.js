/* Longest substring without repeating characters: sliding window with a last-seen map. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ text }, L) {
    const WL = L('window length', 'window size'), BL = L('bestLen', 'best_len');
    const s = String(text);
    const n = s.length;
    const chars = [...new Set(s)];                  /* fixed column order, so the map view never jumps */
    const r = recorder(['Slide the window']);
    const last = {};                                /* char -> last index seen */
    let left = 0, bestStart = 0, bestLen = 0;
    const shown = {};                               /* kind of round -> times shown in full */
    const q = c => `'${esc(c)}'`;
    const soFar = () => (bestLen ? { label: 'Best so far', text: `"${s.substr(bestStart, bestLen)}" (length ${bestLen})` } : undefined);

    const views = (right, o = {}) => {
      const sm = {};
      for (let i = 0; i < n; i++) if (i < left) sm[i] = 'dim';
      if (o.final) for (let i = 0; i < n; i++) sm[i] = i >= bestStart && i < bestStart + bestLen ? 'match' : 'dim';
      Object.assign(sm, o.marks);
      const lm = {};
      chars.forEach((c, k) => { if (last[c] != null && last[c] < left) lm['0,' + k] = 'dim'; });
      if (o.final) for (const key in lm) delete lm[key];   /* no window on the final picture, so nothing is "outside" it */
      Object.assign(lm, o.mapMarks);
      const hasWin = right != null && right >= left && !o.final;
      const winEnd = o.before ? right - 1 : right;    /* before: the character under right is not admitted yet */
      return [
        { type: 'array', label: 's', items: s.split(''), marks: sm,
          pointers: { left: o.final ? null : left, right: o.final ? null : right },
          window: o.final ? undefined : hasWin && winEnd >= left ? [left, winEnd] : undefined },
        { type: 'grid', label: 'last: index where each character was last seen', colLabels: chars.map(c => `'${c}'`), rowLabels: ['index'],
          cells: [chars.map(c => (last[c] == null ? '–' : last[c]))], marks: lm },
        { type: 'vars', items: { left, right: right ?? '–', [WL]: hasWin && !o.before ? winEnd - left + 1 : '–', [BL]: bestLen,
          best: `"${s.substr(bestStart, bestLen)}"` }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> find the longest substring of <b>"${esc(s)}"</b>, a stretch of neighbouring characters, in which no character appears twice.</p>`
        + `<p><b>The plan:</b> grow a window, the stretch being looked at, one character at a time to the right. When the new character is already inside the window, move the window's left end just past the old copy so there is no repeat.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, one character per cell, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, which is drawn as a shaded band. The table <code>last</code> (${L('a map in the code', 'a dictionary in the code, a <code>dict</code>, Python\'s hash map')}: a lookup table from a character to a number) records the index where each character was last seen. The chips show <code>left</code>, <code>right</code>, the <code>${WL}</code>${L('', ' (its length)')}, and the longest window so far: <code>best</code> and its length <code>${BL}</code>.</p>`,
    });

    for (let right = 0; right < n; right++) {
      const c = s[right], k = chars.indexOf(c);
      const prev = last[c];
      /* Pacing: a whole round (one character) is routine once its kind of move has been shown in full twice,
         unless it sets a new best. Kinds: new character, old copy outside the window, repeat at the left
         edge (left moves by one), repeat deeper inside (left jumps over several). */
      const inside = prev != null && prev >= left;
      const kind = inside ? (prev === left ? 'edge' : 'jump') : prev != null ? 'outside' : 'new';
      const newBest = right - (inside ? prev + 1 : left) + 1 > bestLen;
      const routine = !newBest && (shown[kind] || 0) >= 2;
      if (!routine) shown[kind] = (shown[kind] || 0) + 1;
      const at = (lo, hi) => `"${esc(s.slice(lo, hi + 1))}" at ${lo === hi ? `index ${lo}` : `indices ${lo}..${hi}`}`;
      if (prev != null && prev >= left) {
        r.step({
          routine, recap: `${q(c)} at index ${right} was already in the window, at index ${prev}`, answer: soFar(), lines: [4, 5, 6], views: views(right, { before: true, marks: { [right]: 'cur', [prev]: 'read' }, mapMarks: { ['0,' + k]: 'read' } }),
          html: `<p>The next character is <code>s[${right}] = ${q(c)}</code>, under <code>right</code>. The table <code>last</code> says ${q(c)} was last seen at index <b>${prev}</b>, and ${prev} ≥ left = ${left}. That copy is inside the window ${at(left, right - 1)}, so ${q(c)} cannot join yet: the window would hold it twice.</p>`,
        });
        const old = left;
        left = prev + 1;
        r.step({
          routine, recap: `left jumped from ${old} to ${left}, just past the old ${q(c)}`, answer: soFar(), lines: [7], views: views(right, { marks: { [right]: 'cur' }, hot: ['left'] }),
          html: `<p>Jump <code>left</code> just past the old ${q(c)}, so the new ${q(c)} can join the window. ${old === prev ? `A window starting at index ${old}` : `Any window starting from index ${old} to ${prev}`} would still contain both copies, so skipping straight to ${left} loses nothing.</p><div class="calc">left = ${prev} + 1 = <b>${left}</b></div>`,
        });
      } else if (prev != null) {
        r.step({
          routine, recap: `${q(c)} at index ${right} joined the window: its old copy at index ${prev} is outside it`, answer: soFar(), lines: [4, 5, 6], views: views(right, { marks: { [right]: 'cur', [prev]: 'read' }, mapMarks: { ['0,' + k]: 'read' } }),
          html: `<p>Take in <code>s[${right}] = ${q(c)}</code>. The table <code>last</code> still has ${q(c)} at index ${prev}, but ${prev} &lt; left = ${left}. That is an old position that is already outside the window. The window itself holds no ${q(c)}, so there is no repeat and <code>left</code> stays at ${left}.</p>`,
        });
      } else {
        r.step({
          routine, recap: `${q(c)} at index ${right} is new and joined the window`, answer: soFar(), lines: [4, 5, 6], views: views(right, { marks: { [right]: 'cur' } }),
          html: `<p>Take in <code>s[${right}] = ${q(c)}</code>. It is not in the table <code>last</code>, so it has not appeared before. The window stays free of repeats.</p>`,
        });
      }
      last[c] = right;
      const len = right - left + 1;
      const win = at(left, right);
      if (len > bestLen) {
        const old = bestLen;
        bestLen = len; bestStart = left;
        r.step({
          lines: [9, 10, 11, 12], views: views(right, { marks: { [right]: 'cur' }, mapMarks: { ['0,' + k]: 'cur' }, hot: [BL, 'best'] }),
          answer: soFar(),
          html: `<p>Record <code>last[${q(c)}] = ${right}</code>. The window is ${win}.</p><div class="calc">${L('length', 'size')} = ${right} - ${left} + 1 = <b>${len}</b> &gt; ${old}  <span class="eq">new best</span></div>`,
        });
      } else {
        r.step({
          routine, recap: `last[${q(c)}] set to ${right}; the window is now ${win}, length ${len}, best stays ${bestLen}`, answer: soFar(), lines: [9, 10], views: views(right, { marks: { [right]: 'cur' }, mapMarks: { ['0,' + k]: 'cur' } }),
          html: `<p>Record <code>last[${q(c)}] = ${right}</code>. The window is ${win}.</p><div class="calc">${L('length', 'size')} = ${right} - ${left} + 1 = <b>${len}</b>, not more than ${bestLen}  <span class="rd">best stays</span></div>`,
        });
      }
    }

    const best = s.substr(bestStart, bestLen);
    r.step({
      lines: [15], views: views(n - 1, { final: true }), done: true,
      answer: { label: 'Longest substring', text: `"${best}" (length ${bestLen})` },
      html: `<p><span class="eq">Done.</span> Every index was the right end of the window once, and each time the window was the longest repeat-free one ending there. The longest of them is <b>"${esc(best)}"</b>, length ${bestLen}, starting at index ${bestStart}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-unique-substring',
    category: 'Sliding Window',
    title: 'Longest Substring Without Repeating Characters',
    subtitle: 'A window whose left edge jumps past repeats',
    goal: 'Find the longest stretch of a string in which no character appears twice.',
    complexity: 'O(n) time · O(k) space, k = distinct characters',
    idea: 'Find the longest stretch of a string with no character used twice. Checking every substring takes n² or worse. Instead grow a window to the right one character at a time, and when the new character is already inside, jump the left edge to just past its previous position.',
    insight: `<span class="k">invariant: s[left..right] has no repeated character</span>
last[c] &gt;= left   <span class="k">→ repeat inside the window: left = last[c] + 1</span>
last[c] &lt; left    <span class="k">→ old copy is already outside: ignore it</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String longestUnique(String s) {',
        '    Map<Character, Integer> last = new HashMap<>();',
        '    int left = 0, bestStart = 0, bestLen = 0;',
        '    for (int right = 0; right < s.length(); right++) {',
        '        char c = s.charAt(right);',
        '        if (last.containsKey(c) && last.get(c) >= left) {',
        '            left = last.get(c) + 1;',
        '        }',
        '        last.put(c, right);',
        '        if (right - left + 1 > bestLen) {',
        '            bestLen = right - left + 1;',
        '            bestStart = left;',
        '        }',
        '    }',
        '    return s.substring(bestStart, bestStart + bestLen);',
        '}',
      ],
    },
    inputs: [
      { id: 'text', label: 'String (up to 12)', type: 'text', max: 12, min: 1, value: 'abcabcbb' },
    ],
    presets: [
      { label: 'abcabcbb', values: { text: 'abcabcbb' } },
      { label: 'pwwkew', values: { text: 'pwwkew' } },
      { label: 'abba (old position outside the window)', values: { text: 'abba' } },
      { label: 'bbbbb (all same)', values: { text: 'bbbbb' } },
      { label: 'abcdef (no repeats)', values: { text: 'abcdef' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the character under right, and the cell of the table last being written' },
      { tone: 'read', label: 'looked at to decide: its earlier copy, found in the table last' },
      { tone: 'match', label: 'accepted: the answer, the longest window' },
      { tone: 'dim', label: 'ruled out: outside the window (in the table last: an old position that is already outside it)' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No window measured yet',
    openAt: 9,
    build,
  });
})();
