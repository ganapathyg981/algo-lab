/* Substring with Concatenation of All Words: a window that moves a whole word at a time, one pass per offset. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ s: inS, words: inW }, L) {
    const wl = L('words.length', 'len(words)');
    const s = String(inS).toLowerCase(), words = (inW || []).map(x => String(x).toLowerCase());
    if (!/^[a-z]+$/.test(s)) throw new Error('Use letters a to z only.');
    if (!words.length) throw new Error('Give at least one word.');
    const w = words[0].length, m = words.length, n = s.length;
    if (words.some(x => x.length !== w)) throw new Error('All words must have the same length.');
    const keys = [...new Set(words)];                /* fixed column order */
    const r = recorder(['Count the words', 'Slide word by word']);
    const need = {}, have = {};
    keys.forEach(k => { need[k] = 0; have[k] = 0; });
    const res = [];
    let offset = null, left = null, count = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const q = x => `"${x}"`;
    const col = k => keys.indexOf(k);
    const at = (lo, hi) => `indices ${lo}..${hi}`;
    const resText = () => `[${res.join(', ')}]`;
    const soFar = () => (res.length ? { label: 'Start indices so far', text: resText() } : undefined);
    const wordList = `[${words.map(q).join(', ')}]`;

    /* o.right = start of the block being read; o.win = [lo, hi] band; o.block = tone for the block's cells */
    const views = (o = {}) => {
      const sm = {};
      if (o.final) res.forEach(i => { sm[i] = 'match'; });
      else if (left != null) for (let i = 0; i < left && i < n; i++) sm[i] = 'dim';
      if (o.block && o.right != null) for (let i = o.right; i < o.right + w; i++) sm[i] = o.block;
      Object.assign(sm, o.marks);
      return [
        { type: 'array', label: 's', items: s.split(''), marks: sm,
          pointers: { left: o.final ? null : left, right: o.final ? null : (o.right ?? null) },
          window: o.win && !o.final ? o.win : undefined },
        { type: 'grid', label: 'need: how often each word is wanted · have: how often it is inside the window', colLabels: keys.map(q), rowLabels: ['need', 'have'],
          cells: [keys.map(k => need[k] || (o.blankNeed ? '' : 0)), keys.map(k => have[k])], marks: o.gridMarks || {} },
        { type: 'vars', items: { [L('word length', 'w')]: w, offset: offset ?? '–', word: o.word != null ? q(o.word) : '–', count, [wl]: m, res: resText() }, hot: o.hot || [] },
      ];
    };
    const win = right => (count > 0 ? [left, right + w - 1] : undefined);

    r.step({
      phase: 0, lines: [1, 2], views: views({ blankNeed: true }),
      html: `<p><b>Goal:</b> find every index in <b>"${s}"</b> where a stretch starts that is all the words of ${wordList} glued together, each used exactly once, in any order, with nothing in between.</p>`
        + `<p><b>The plan:</b> building every ordering of the words and searching for each is far too slow. All words have the same length, ${w}, so cut "${s}" into blocks of ${w} letter${w === 1 ? '' : 's'} and slide a window over whole blocks, counting words the way other windows count letters. A match may start at any index, so do one pass for each of the ${w} possible starting offset${w === 1 ? '' : 's'}.</p>`,
    });
    r.step({
      lines: [1, 2], views: views({ blankNeed: true }),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> is the string, one letter per cell, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the start of the window and the start of the block being read, and the shaded band is the window. In the table, <code>need</code> says how often each word is wanted and <code>have</code> how often it is inside the window. The chips show the word length${L('', ' (<code>w</code>)')}, the pass's <code>offset</code>, the block just read (<code>word</code>), how many words the window holds (<code>count</code>) against how many it must hold (<code>${wl}</code>), and <code>res</code>, the start indices found.</p>`,
    });

    for (const x of words) need[x]++;
    const gm0 = {};
    keys.forEach((k, i) => { gm0['0,' + i] = 'cur'; });
    r.step({
      lines: [3, 4, 5], views: views({ gridMarks: gm0 }),
      html: `<p>Count the words into the row <code>need</code>: ${keys.map(k => `${q(k)} × ${need[k]}`).join(', ')}. A window is an answer when it holds ${m} word${m === 1 ? '' : 's'} and no word more often than <code>need</code> allows.</p>`
        + `<p>${L('In the code, <code>need</code> and <code>have</code> are hash maps: lookup tables from a key to a value, here from a word to a count. <code>merge(word, 1, Integer::sum)</code> adds 1 to the count stored for <code>word</code>, or stores 1 if the word is not in the map yet. With -1 it takes one away.',
          'In the code, <code>need</code> and <code>have</code> are dictionaries (a <code>dict</code> is Python\'s hash map): lookup tables from a key to a value, here from a word to a count. <code>need.get(x, 0)</code> reads the count stored for <code>x</code>, or gives 0 if the word is not in the dictionary yet. So <code>need[x] = need.get(x, 0) + 1</code> adds 1 to the count, or stores 1 the first time.')}</p>`,
    });

    let saidSub = false, saidDrop = false;
    for (offset = 0; offset < w; offset++) {
      keys.forEach(k => { have[k] = 0; });
      left = offset; count = 0;
      const blocks = [];
      for (let b = offset; b + w <= n; b += w) blocks.push(s.slice(b, b + w));
      r.step({
        phase: 1, lines: [6, 7, 8], views: views({ hot: ['offset'] }), answer: soFar(),
        html: `<p><b>Pass with offset ${offset}.</b> Start with an empty window at index ${offset}: <code>have</code> is a fresh empty ${L('map', 'dictionary')}, <code>count = 0</code>.</p>`
          + (blocks.length ? `<div class="calc">blocks from index ${offset}: ${blocks.join(' | ')}</div>` : `<p>No full block of ${w} letters fits from index ${offset}, so this pass has nothing to read.</p>`)
          + (offset === 0 && w > 1 ? `<p>This pass only finds answers that start at index 0, ${w}, ${2 * w}, and so on. ${w === 2 ? 'The next pass, offset 1, covers the odd indices.' : `The other ${w - 1} passes shift the cuts by one letter each.`}</p>` : ''),
      });

      for (let right = offset; right + w <= n; right += w) {
        const word = s.slice(right, right + w);
        const subNote = saidSub ? '' : ` <code>${L('s.substring(a, b)', 's[a:b]')}</code> copies the letters from index a up to, but not including, index b.`;
        saidSub = true;

        if (!(word in need)) {
          const had = count;
          keys.forEach(k => { have[k] = 0; });
          count = 0; left = right + w;
          r.step({
            routine: repeat(had ? 'resetFull' : 'resetEmpty'),
            recap: `${q(word)} at ${at(right, right + w - 1)} is not a word: window emptied, left = ${left}`,
            lines: [9, 10, 11, 12, 13, 14], views: views({ right, block: 'bad', word, hot: ['count'] }), answer: soFar(),
            html: `<p>Read the block at ${at(right, right + w - 1)}: <span class="no">${q(word)} is not one of the words.</span>${subNote} No answer can contain this block, so ${had ? `throw away the whole window (${had} word${had === 1 ? '' : 's'})` : 'the window stays empty'}: <code>have</code> is cleared, <code>count = 0</code>, and <code>left</code> jumps just past the block.</p><div class="calc">left = ${right} + ${w} = <b>${left}</b></div>`
              + (shown.resetFull === 1 && had || shown.resetEmpty === 1 && !had ? `<p><code>continue</code> skips the rest of the loop body and goes on to the next block.</p>` : ''),
          });
          continue;
        }

        have[word]++; count++;
        const excess = have[word] > need[word];
        if (excess) {
          r.step({
            lines: [9, 10, 11, 16, 17, 18], views: views({ right, block: 'cur', word, win: win(right), gridMarks: { ['0,' + col(word)]: 'read', ['1,' + col(word)]: 'bad' }, hot: ['count'] }), answer: soFar(),
            html: `<p>Read the block at ${at(right, right + w - 1)}: ${q(word)} is a word, so it joins the window.${subNote}</p><div class="calc">have[${q(word)}] = <b>${have[word]}</b>, need[${q(word)}] = <b>${need[word]}</b>  <span class="no">one too many</span></div>`
              + `<p>The window now holds ${q(word)} more often than allowed. ${saidDrop ? 'Drop words from the left until the count fits again.' : 'The <code>while</code> loop repeats its body, dropping one whole word from the left each time, until the count fits again.'}</p>`,
          });
          saidDrop = true;
          while (have[word] > need[word]) {
            const out = s.slice(left, left + w);
            have[out]--; count--;
            const from = left;
            left += w;
            const fixed = have[word] <= need[word];
            r.step({
              routine: repeat('drop'), recap: `dropped ${q(out)} from the left, left = ${left}, count = ${count}`,
              lines: [18, 19, 20, 21, 22], views: views({ right, block: 'cur', word, win: win(right), gridMarks: { ['1,' + col(out)]: 'cur' }, hot: ['count'] }), answer: soFar(),
              html: `<p>Drop the leftmost word, ${q(out)} at ${at(from, from + w - 1)}: <code>have[${q(out)}]</code> falls to ${have[out]}, <code>count</code> to ${count}, and <code>left</code> moves one word right.</p><div class="calc">left = ${from} + ${w} = <b>${left}</b></div>`
                + (fixed ? `<p><span class="eq">have[${q(word)}] = ${have[word]} fits need[${q(word)}] = ${need[word]} again</span>, so the loop stops. The window is "${s.slice(left, right + w)}", ${at(left, right + w - 1)}.</p>`
                  : `<p>There are still too many of ${q(word)}, so drop another.</p>`),
            });
          }
        }

        if (count === m) {
          res.push(left);
          const wm = {};
          for (let i = left; i < right + w; i++) wm[i] = 'match';
          const gm = {};
          keys.forEach((k, i) => { gm['0,' + i] = 'match'; gm['1,' + i] = 'match'; });
          r.step({
            lines: excess ? [24] : [9, 10, 11, 16, 17, 18, 24], views: views({ right, word, win: win(right), marks: wm, gridMarks: gm, hot: ['count', 'res'] }), answer: soFar(),
            html: (excess ? `<p>Check the window "${s.slice(left, right + w)}", ${at(left, right + w - 1)}.</p>`
              : `<p>Read the block at ${at(right, right + w - 1)}: ${q(word)} is a word, and <code>have[${q(word)}] = ${have[word]}</code> is within <code>need[${q(word)}] = ${need[word]}</code>, so it joins the window.${subNote}</p>`)
              + `<div class="calc">count = <b>${count}</b> == ${wl} = ${m}</div>`
              + `<p><span class="eq">The window "${s.slice(left, right + w)}" holds ${m} word${m === 1 ? '' : 's'} and none too often, so it is every word exactly once.</span> Add its start, <code>left = ${left}</code>, to <code>res</code>: ${resText()}.</p>`,
          });
        } else if (!excess) {
          r.step({
            routine: repeat('fit'), recap: `${q(word)} at ${at(right, right + w - 1)} joined the window, count = ${count} of ${m}`,
            lines: [9, 10, 11, 16, 17, 18, 24], views: views({ right, block: 'cur', word, win: win(right), gridMarks: { ['1,' + col(word)]: 'cur' }, hot: ['count'] }), answer: soFar(),
            html: `<p>Read the block at ${at(right, right + w - 1)}: ${q(word)} is a word, so it joins the window.${subNote}</p><div class="calc">have[${q(word)}] = <b>${have[word]}</b>, need[${q(word)}] = <b>${need[word]}</b>  <span class="eq">fits</span></div>`
              + `<p>The window "${s.slice(left, right + w)}" holds ${count} of the ${m} words, so it is not complete yet.</p>`,
          });
        } else {
          r.step({
            routine: repeat('short'), recap: `window "${s.slice(left, right + w)}" holds ${count} of ${m} words, not complete`,
            lines: [24], views: views({ right, word, win: win(right) }), answer: soFar(),
            html: `<p>Check the window "${s.slice(left, right + w)}", ${at(left, right + w - 1)}.</p><div class="calc">count = <b>${count}</b>, ${wl} = ${m}  <span class="rd">not complete</span></div><p>It holds only ${count} of the ${m} words, so nothing is recorded.</p>`,
          });
        }
      }
    }

    offset = null; left = null; count = 0;
    keys.forEach(k => { have[k] = 0; });
    const fin = views({ final: true });
    fin[2].items.count = '–';
    r.step({
      phase: 1, lines: [27], views: fin, done: true,
      answer: { label: 'Start indices', text: res.length ? resText() : '[] (none)' },
      html: (res.length
        ? `<p><span class="eq">Return ${resText()}.</span> The green cells are the start indices: ${res.map(i => `"${s.slice(i, i + m * w)}" at ${i}`).join(', ')}.</p>`
        : `<p><span class="no">No stretch of "${s}" is all the words glued together.</span> Return the empty list.</p>`)
        + `<p>This is correct because any answer starts at some index, and that index falls on a block boundary of exactly one of the ${w} pass${w === 1 ? '' : 'es'}. In that pass the window reaches it with all ${m} word${m === 1 ? '' : 's'} inside and none too often.</p>`,
    });
    return r.finish();
  }

  const insight = (full, add) => `<span class="k">per pass: s[left .. right+w) is whole words, none over need</span>
block is not a word   <span class="k">→ empty the window, left = right + w</span>
have[word] &gt; need     <span class="k">→ drop words from the left until it fits</span>
${full} <span class="k">→ ${add}</span>`;

  AlgoLab.register({
    id: 'substring-with-concatenation-of-all-words',
    category: 'Sliding Window',
    title: 'Substring with Concatenation of All Words',
    subtitle: 'A window that moves one whole word at a time',
    goal: 'Find every place in a string where all the given equal-length words appear glued together, each exactly once, in any order.',
    complexity: 'O(n · w) time · O(m) space, w = word length, m = number of words',
    idea: 'Find every start index where the words, all of the same length, appear back to back in some order. Trying every ordering is m! searches. Because the words have one length <code>w</code>, treat each block of w letters as a single unit and slide a window of whole words with <code>need</code> and <code>have</code> counts. One pass per starting offset 0 .. w-1 covers every possible alignment.',
    insight: both(insight('count == words.length', 'res.add(left)'), insight('count == len(words)  ', 'res.append(left)')),
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> findSubstring(String s, String[] words) {',
        '    List<Integer> res = new ArrayList<>();',
        '    int w = words[0].length();',
        '    Map<String, Integer> need = new HashMap<>();',
        '    for (String x : words) need.merge(x, 1, Integer::sum);',
        '    for (int offset = 0; offset < w; offset++) {',
        '        Map<String, Integer> have = new HashMap<>();',
        '        int left = offset, count = 0;',
        '        for (int right = offset; right + w <= s.length(); right += w) {',
        '            String word = s.substring(right, right + w);',
        '            if (!need.containsKey(word)) {',
        '                have.clear(); count = 0;',
        '                left = right + w;',
        '                continue;',
        '            }',
        '            have.merge(word, 1, Integer::sum);',
        '            count++;',
        '            while (have.get(word) > need.get(word)) {',
        '                String out = s.substring(left, left + w);',
        '                have.merge(out, -1, Integer::sum);',
        '                count--;',
        '                left += w;',
        '            }',
        '            if (count == words.length) res.add(left);',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's, letters a-z (up to 12)', type: 'text', max: 12, min: 1, value: 'abcdabxcdab' },
      { id: 'words', label: 'words, same length (up to 3, 2 letters each)', type: 'words', max: 3, maxLen: 2, value: ['ab', 'cd'] },
    ],
    presets: [
      { label: 'ab, cd in abcdabxcdab', values: { s: 'abcdabxcdab', words: ['ab', 'cd'] } },
      { label: 'a word used twice', values: { s: 'ababcdabab', words: ['ab', 'ab', 'cd'] } },
      { label: 'no match', values: { s: 'abcxdab', words: ['ab', 'cd'] } },
      { label: 's too short (edge)', values: { s: 'abc', words: ['ab', 'cd', 'ef'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the block just read, and the count being changed' },
      { tone: 'read', label: 'compared: the need count that the window has gone over' },
      { tone: 'match', label: 'accepted: a window holding every word exactly once (at the end: the start indices)' },
      { tone: 'bad', label: 'rejected: a block that is not a word, or a have count above need' },
      { tone: 'dim', label: 'ruled out: letters left of the window in this pass' },
      { label: 'shaded band = current window of whole words' },
    ],
    answerHint: 'No match found yet',
    openAt: 5,
    build,
  });
})();
