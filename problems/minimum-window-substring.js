/* Minimum Window Substring: need/window counts, "have == required", grow right then shrink left. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s: inS, t: inT }, L) {
    const WL = L('window length', 'window size'), BL = L('bestLen', 'best_len'), INF = L('Integer.MAX_VALUE', 'float("inf")');
    const s = String(inS), t = String(inT);
    if ([...s + t].some(c => c.charCodeAt(0) > 127)) throw new Error('Use plain letters, digits and symbols only.');
    const n = s.length;
    const letters = [...new Set(t)];
    const r = recorder(['Count t', 'Slide the window']);
    const need = {}, win = {};
    letters.forEach(c => { need[c] = 0; win[c] = 0; });
    const required = letters.length;
    let have = 0, left = 0, bestStart = 0, bestLen = Infinity;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const q = c => `'${esc(c)}'`;
    const sub = (lo, hi) => `"${esc(s.slice(lo, hi + 1))}"`;
    const at = (lo, hi) => (lo === hi ? `index ${lo}` : `indices ${lo}..${hi}`);
    const bestText = () => `"${s.substr(bestStart, bestLen)}" (length ${bestLen})`;
    const soFar = () => (bestLen < Infinity ? { label: 'Smallest so far', text: bestText() } : undefined);
    const col = c => letters.indexOf(c);
    const W = c => L(`window[${q(c)}]`, `window[ord(${q(c)})]`), N = c => L(`need[${q(c)}]`, `need[ord(${q(c)})]`);   /* the slot as each language writes it */

    const views = (right, o = {}) => {
      const sm = {};
      for (let i = 0; i < left && i < n; i++) sm[i] = 'dim';
      if (o.final && bestLen < Infinity) for (let i = 0; i < n; i++) sm[i] = i >= bestStart && i < bestStart + bestLen ? 'match' : 'dim';
      if (o.final && bestLen === Infinity) for (const key in sm) delete sm[key];
      Object.assign(sm, o.marks);
      const gm = {};
      if (!o.final && !o.noMet) letters.forEach((c, i) => { if (need[c] && win[c] >= need[c]) gm['1,' + i] = 'match'; });
      Object.assign(gm, o.gridMarks);
      const live = right != null && !o.final && right >= left;
      return [
        { type: 'array', label: 's', items: s.split(''), marks: sm,
          pointers: { left: o.final ? null : left, right: o.final ? null : right }, window: live ? [left, right] : undefined },
        { type: 'grid', label: 'need: letters of t · window: the same letters inside the band', colLabels: letters.map(c => `'${c}'`), rowLabels: ['need', 'window'],
          cells: [letters.map(c => need[c] || (o.blankNeed ? '' : 0)), letters.map(c => win[c])], marks: gm },
        { type: 'vars', items: { t: `"${t}"`, have: o.final && bestLen < Infinity ? '–' : `${have} of ${o.blankNeed ? '?' : required}`, [WL]: live ? right - left + 1 : '–', best: bestLen < Infinity ? `"${s.substr(bestStart, bestLen)}"` : 'none yet' }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null, { blankNeed: true }),
      html: `<p><b>Goal:</b> find the shortest stretch of neighbouring characters in <b>"${esc(s)}"</b> that contains every character of <b>"${esc(t)}"</b>, counting repeats. The order inside the stretch does not matter. If there is none, the answer is the empty string.</p>`
        + `<p><b>The plan:</b> checking every stretch takes n² tries or worse. Instead slide one window. Grow it to the right until it covers all of "${esc(t)}", then drop characters from the left for as long as it still covers it, measuring each time.</p>`,
    });
    r.step({
      lines: [1], views: views(null, { blankNeed: true }),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string being searched, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, the shaded band. In the table, <code>need</code> will say how many of each character of <code>t</code> are wanted, and <code>window</code> how many of them are inside the band. <code>have</code> counts the columns where the window holds enough, and <code>best</code> is the shortest covering window found so far.</p>`,
    });

    for (const c of t) need[c]++;
    const gm0 = {};
    letters.forEach((c, i) => { gm0['0,' + i] = 'cur'; });
    r.step({
      lines: [2, 3, 4, 5, 6, 8], views: views(null, { gridMarks: gm0, hot: ['have'] }),
      html: `<p>Count the characters of "${esc(t)}" into the row <code>need</code>: ${letters.map(c => `${q(c)} × ${need[c]}`).join(', ')}. That makes <code>required = ${required}</code> different character${required === 1 ? '' : 's'} to satisfy. The window covers "${esc(t)}" when <code>have</code> reaches ${required}.</p>`
        + L(`<p>In the code, <code>need</code> and <code>window</code> are arrays with 128 slots. A <code>char</code> is stored as a small number, so <code>need[c]</code> uses the character itself as the slot number. Only the columns for the characters of <code>t</code> are drawn here. <code>bestLen</code> starts as <code>Integer.MAX_VALUE</code>, the largest number an <code>int</code> can hold, which stands for "none yet".</p>`,
          `<p>In the code, <code>need</code> and <code>window</code> are lists with 128 slots. <code>ord(ch)</code> is the small number Python stores for a character, and <code>c = ord(ch)</code> keeps it, so <code>need[c]</code> uses that number as the slot number. Only the columns for the characters of <code>t</code> are drawn here. <code>best_len</code> starts as <code>float("inf")</code>, infinity, which is larger than every number and stands for "none yet".</p>`),
    });

    for (let right = 0; right < n; right++) {
      const c = s[right];
      const needed = need[c] > 0;
      let kind, body, lines = [9, 10, 11, 12];
      if (needed) {
        win[c]++;
        if (win[c] === need[c]) {
          have++; kind = 'reach';
          body = `It is wanted: <code>${W(c)}</code> becomes ${win[c]}, which is exactly <code>${N(c)}</code> = ${need[c]}. That column is satisfied, so <code>have</code> goes up to <b>${have}</b> of ${required}.`;
        } else if (win[c] < need[c]) {
          kind = 'partial';
          body = `It is wanted: <code>${W(c)}</code> becomes ${win[c]}, but <code>${N(c)}</code> is ${need[c]}, so that column is not satisfied yet. <code>have</code> stays ${have} of ${required}.`;
        } else {
          kind = 'extra';
          body = `<code>${W(c)}</code> becomes ${win[c]}, more than the ${need[c]} needed. The column was already satisfied, so <code>have</code> stays ${have} of ${required}.`;
        }
      } else {
        kind = 'other';
        body = `"${esc(t)}" has no ${q(c)}, so it joins the window without changing anything that matters. <code>have</code> stays ${have} of ${required}.`;
      }
      const full = have === required;
      r.step({
        phase: 1, routine: !(full && kind === 'reach') && repeat(kind),
        recap: `${q(c)} at index ${right} joined the window${needed ? `: ${W(c)} = ${win[c]}, have = ${have} of ${required}` : ', not a character of t'}`,
        lines, views: views(right, { marks: { [right]: 'cur' }, gridMarks: needed && win[c] < need[c] ? { ['1,' + col(c)]: 'cur' } : {}, hot: kind === 'reach' ? ['have'] : [] }), answer: soFar(),
        html: `<p>Take in <code>s[${right}] = ${q(c)}</code>. ${body}</p>`
          + (full ? `<p><span class="eq">have = required.</span> The window ${sub(left, right)} now contains all of "${esc(t)}".</p>` : ''),
      });

      while (have === required) {
        const len = right - left + 1;
        const isBest = len < bestLen, old = bestLen;
        if (isBest) { bestLen = len; bestStart = left; }
        const wm = {};
        if (isBest) for (let i = left; i <= right; i++) wm[i] = 'match';
        r.step({
          routine: !isBest && repeat('measure'), recap: `window ${sub(left, right)} covers t, length ${len}, not shorter than ${bestLen}`,
          lines: isBest ? [13, 14, 15, 16] : [13, 14], views: views(right, { marks: wm, hot: isBest ? [WL, 'best'] : [WL] }), answer: soFar(),
          html: `<p>The window ${sub(left, right)} at ${at(left, right)} covers "${esc(t)}". Measure it.</p><div class="calc">${L('length', 'size')} = ${right} - ${left} + 1 = <b>${len}</b>${isBest ? (old < Infinity ? ` &lt; ${old}  <span class="eq">new best</span>` : `  <span class="eq">first covering window, it is the best so far</span>`) : `, not shorter than ${bestLen}  <span class="rd">best stays</span>`}</div>`,
        });
        const d = s[left], oldLeft = left;
        let dk, dbody;
        if (need[d] > 0) {
          win[d]--;
          if (win[d] < need[d]) {
            have--; dk = 'break';
            dbody = `<code>${W(d)}</code> falls to ${win[d]}, below <code>${N(d)}</code> = ${need[d]}, so <code>have</code> drops to <b>${have}</b> of ${required}. <span class="rd">The window no longer covers "${esc(t)}".</span> Stop shrinking${right < n - 1 ? ' and grow to the right again' : ''}.`;
          } else {
            dk = 'spare';
            dbody = `<code>${W(d)}</code> falls to ${win[d]}, still at least the ${need[d]} needed: that ${q(d)} was a spare. The shorter window still covers "${esc(t)}", so measure it too.`;
          }
        } else {
          dk = 'free';
          dbody = `"${esc(t)}" has no ${q(d)}, so nothing that matters changes. The shorter window still covers "${esc(t)}", so measure it too.`;
        }
        left++;
        r.step({
          routine: repeat('drop-' + dk),
          recap: `${q(d)} at index ${oldLeft} left the window${dk === 'break' ? `: ${W(d)} = ${win[d]}, have fell to ${have} of ${required}` : dk === 'spare' ? `: ${W(d)} = ${win[d]}, still covered` : ', not a character of t, still covered'}`,
          lines: [18, 19, 20, 21, 13], views: views(right, { gridMarks: dk === 'break' ? { ['1,' + col(d)]: 'bad', ['0,' + col(d)]: 'read' } : {}, hot: dk === 'break' ? ['have'] : [] }), answer: soFar(),
          html: `<p>Try a shorter window: drop <code>s[${oldLeft}] = ${q(d)}</code> from the left and move <code>left</code> to ${left}. ${dbody}</p>`,
        });
      }
    }

    const ok = bestLen < Infinity;
    r.step({
      lines: [24], views: views(null, { final: true }), done: true,
      answer: { label: 'Minimum window', text: ok ? bestText() : '"" (none)' },
      html: ok
        ? `<p><span class="eq">Done.</span> The shortest stretch that contains all of "${esc(t)}" is <b>${sub(bestStart, bestStart + bestLen - 1)}</b>, length ${bestLen}, at ${at(bestStart, bestStart + bestLen - 1)}. It is correct because each starting index was dropped only after the shortest covering window that starts there had been measured. <code>${L('s.substring(bestStart, bestStart + bestLen)', 's[best_start:best_start + best_len]')}</code> cuts that stretch out of <code>s</code>.</p>`
        : `<p><span class="no">The window never covered "${esc(t)}".</span> Even with all of "${esc(s)}" inside, <code>have</code> only reached ${have} of ${required}, so <code>${BL}</code> is still <code>${INF}</code> (${L('the largest <code>int</code>', 'infinity')}, standing for "none yet") and the ${L('method', 'function')} returns the empty string.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-window-substring',
    category: 'Sliding Window',
    title: 'Minimum Window Substring',
    subtitle: 'Grow until everything is covered, then shrink',
    goal: 'Find the shortest stretch of one string that contains every character of another string.',
    complexity: both('O(n + m) time · O(1) extra space (two 128-slot arrays)', 'O(n + m) time · O(1) extra space (two 128-slot lists)'),
    idea: 'Find the shortest stretch of s that contains every character of t, repeats included. Checking every stretch takes n² tries or worse. Keep two count tables, what t needs and what the window holds, and a number "have" that counts the satisfied characters. Grow the window on the right until have equals required, then shrink from the left while it stays equal, measuring every time.',
    insight: `<span class="k">have = characters of t the window holds enough of</span>
have &lt; required    <span class="k">→ not covered: grow right</span>
have == required   <span class="k">→ covered: measure, drop s[left]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String minWindow(String s, String t) {',
        '    int[] need = new int[128], window = new int[128];',
        '    int required = 0;',
        '    for (char c : t.toCharArray()) {',
        '        if (need[c] == 0) required++;',
        '        need[c]++;',
        '    }',
        '    int have = 0, left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;',
        '    for (int right = 0; right < s.length(); right++) {',
        '        char c = s.charAt(right);',
        '        window[c]++;',
        '        if (need[c] > 0 && window[c] == need[c]) have++;',
        '        while (have == required) {',
        '            if (right - left + 1 < bestLen) {',
        '                bestLen = right - left + 1;',
        '                bestStart = left;',
        '            }',
        '            char d = s.charAt(left);',
        '            window[d]--;',
        '            if (need[d] > 0 && window[d] < need[d]) have--;',
        '            left++;',
        '        }',
        '    }',
        '    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's (up to 13)', type: 'text', max: 13, min: 1, value: 'ADOBECODEBANC' },
      { id: 't', label: 't (up to 5)', type: 'text', max: 5, min: 1, value: 'ABC' },
    ],
    presets: [
      { label: 'ADOBECODEBANC, t = ABC', values: { s: 'ADOBECODEBANC', t: 'ABC' } },
      { label: 't needs two A: BBAACAB, t = AAB', values: { s: 'BBAACAB', t: 'AAB' } },
      { label: 'spare letters: ABAACBAB, t = ABC', values: { s: 'ABAACBAB', t: 'ABC' } },
      { label: 'impossible: a, t = aa (edge)', values: { s: 'a', t: 'aa' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the character under right, and a count still below what is needed' },
      { tone: 'read', label: 'compared: the need count the window just fell below' },
      { tone: 'match', label: 'accepted: a count that meets its need, a new shortest window, and the answer' },
      { tone: 'bad', label: 'rejected: a count that just fell below its need' },
      { tone: 'dim', label: 'ruled out: outside the window' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No covering window yet',
    openAt: 9,
    build,
  });
})();
