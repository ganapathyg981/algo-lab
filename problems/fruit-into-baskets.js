/* Fruit Into Baskets: the longest window that holds at most two kinds, counted in a map. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ fruits }, L) {
    const WL = L('window length', 'trees in window'), MAP = L('map', 'dictionary');
    const a = fruits.slice(), n = a.length;
    const kinds = [...new Set(a)];                   /* fixed column order, so the table never jumps */
    const r = recorder(['Slide the window']);
    const count = {};
    let left = 0, best = 0, bestStart = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const col = f => kinds.indexOf(f);
    const size = () => kinds.filter(f => count[f] > 0).length;
    const inWin = () => kinds.filter(f => count[f] > 0).join(' and ');
    const at = (lo, hi) => (lo === hi ? `index ${lo}` : `indices ${lo}..${hi}`);
    const soFar = () => (best ? { label: 'Most fruit so far', text: `${best} (${at(bestStart, bestStart + best - 1)})` } : undefined);

    const views = (right, o = {}) => {
      const m = {};
      if (o.final) for (let j = 0; j < n; j++) m[j] = j >= bestStart && j < bestStart + best ? 'match' : 'dim';
      else for (let j = 0; j < left; j++) m[j] = 'dim';
      Object.assign(m, o.marks);
      const live = right != null && !o.final && right >= left;
      return [
        { type: 'array', label: 'fruits (the kind of fruit on each tree)', items: a, marks: m,
          pointers: { left: o.final ? null : left, right: o.final ? null : right },
          window: live ? [left, right] : undefined },
        { type: 'grid', label: `count: how many of each kind are inside the window (– = not in the ${MAP})`, colLabels: kinds.map(f => `kind ${f}`), rowLabels: ['count'],
          cells: [kinds.map(f => (count[f] > 0 ? count[f] : '–'))], marks: o.final ? {} : (o.gridMarks || {}) },
        { type: 'vars', items: { left, right: right ?? '–', 'kinds in window': o.final ? '–' : size(), [WL]: live ? right - left + 1 : '–', best }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> each number is the kind of fruit on one tree in a row. You have two baskets, and each basket holds only one kind. Start at any tree, pick one fruit from every tree going right, and stop at the first fruit that fits neither basket. Find the most fruit you can pick.</p>`
        + `<p><b>The plan:</b> that is the longest stretch of neighbouring trees with at most two different kinds. Trying every start and walking right from it takes about n² steps. Instead grow one window to the right, and when a third kind gets in, drop trees from the left until only two kinds remain.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>fruits</code> is the row of trees, with positions (indices) counted from 0. <code>left</code> and <code>right</code> are pointers, markers on the two ends of the window, the shaded band of trees being picked. The table <code>count</code> is ${L('a hash map', 'a dictionary (a <code>dict</code>, Python\'s hash map)')} in the code: a lookup table from a key to a value, here from a kind of fruit to how many of it are in the window. The chips show the pointers, how many kinds the window holds, ${L('its length', 'how many trees it holds')}, and <code>best</code>, the longest allowed window so far.</p>`,
    });

    let saidMap = false, saidMeasure = false;
    for (let right = 0; right < n; right++) {
      const f = a[right];
      count[f] = (count[f] || 0) + 1;
      const sz = size();
      const mapNote = saidMap ? '' : L(`<p>In the code, <code>count.getOrDefault(x, 0)</code> reads the count stored for <code>x</code>, or 0 if <code>x</code> is not in the map yet, and <code>count.put(x, v)</code> stores the new count. <code>count.size()</code> is the number of kinds in the map.</p>`,
        `<p>In the code, <code>count.get(x, 0)</code> reads the count stored for <code>x</code>, or 0 if <code>x</code> is not in the dictionary yet, and <code>count[x] = v</code> stores the new count. <code>len(count)</code> is the number of kinds in the dictionary.</p>`);
      saidMap = true;

      if (sz > 2) {
        r.step({
          lines: [4, 5, 6], views: views(right, { marks: { [right]: 'bad' }, gridMarks: { ['0,' + col(f)]: 'bad' }, hot: ['kinds in window'] }), answer: soFar(),
          html: `<p>Take in <code>fruits[${right}] = ${f}</code>: <code>count[${f}]</code> becomes ${count[f]}. <span class="no">Now the window holds 3 kinds (${kinds.filter(x => count[x] > 0).join(', ')}), one more than the two baskets allow.</span> The <code>while</code> loop repeats its body as long as there are more than 2 kinds, dropping one tree from the left each time.</p>${mapNote}`,
        });
        while (size() > 2) {
          const d = a[left];
          count[d]--;
          left++;
          const gone = count[d] === 0;
          r.step({
            routine: !gone && repeat('drop'), recap: `dropped the ${d} at index ${left - 1} from the left, count[${d}] = ${count[d]}`,
            lines: gone ? [6, 7, 8, 9, 10] : [6, 7, 8, 10], views: views(right, { gridMarks: { ['0,' + col(d)]: 'cur' }, hot: ['left', 'kinds in window'] }), answer: soFar(),
            html: `<p>Drop the leftmost tree, <code>fruits[${left - 1}] = ${d}</code>: <code>count[${d}]</code> falls to ${count[d]} and <code>left</code> moves to ${left}.</p>`
              + (gone
                ? `<p><span class="eq">No ${d} is left in the window</span>, so kind ${d} is removed from the ${MAP} (shown as –). The window, ${at(left, right)}, is back to 2 kinds: ${inWin()}. The loop stops.</p>`
                : `<p>There ${count[d] === 1 ? 'is' : 'are'} still ${count[d]} of kind ${d} inside, so the window still holds 3 kinds. Drop another.</p>`),
          });
        }
      }

      const len = right - left + 1, better = len > best, old = best;
      if (better) { best = len; bestStart = left; }
      const shrunk = sz > 2;
      const lead = shrunk
        ? `<p>Measure the window, ${at(left, right)}, which holds ${size() === 1 ? 'one kind' : 'two kinds'}: ${inWin()}.</p>`
        : `<p>Take in <code>fruits[${right}] = ${f}</code>: <code>count[${f}]</code> becomes ${count[f]}. The window, ${at(left, right)}, holds ${sz === 1 ? `one kind, ${inWin()}` : `two kinds, ${inWin()}`}, so the baskets can carry it.</p>`;
      const mNote = saidMeasure ? '' : `<p>The ${L('length of a window', 'number of trees in a window')} is <code>right - left + 1</code>: both ends count.</p>`;
      saidMeasure = true;
      r.step({
        routine: !better && repeat(shrunk ? 'measure' : 'grow'),
        recap: shrunk ? `window ${at(left, right)} has length ${len}, best stays ${best}` : `${f} at index ${right} joined the window, length ${len}, best stays ${best}`,
        lines: shrunk ? [12] : [4, 5, 6, 12],
        views: views(right, { marks: shrunk ? {} : { [right]: 'cur' }, gridMarks: shrunk ? {} : { ['0,' + col(f)]: 'cur' }, hot: better ? [WL, 'best'] : [WL] }),
        answer: soFar(),
        html: lead + `<div class="calc">${L('length', 'trees')} = ${right} - ${left} + 1 = <b>${len}</b>${better ? ` &gt; ${old}  <span class="eq">new best</span>` : `, not more than ${old}  <span class="rd">best stays</span>`}</div>`
          + (shrunk ? '' : mapNote) + mNote,
      });
    }

    r.step({
      lines: [14], views: views(n - 1, { final: true }), done: true,
      answer: { label: 'Most fruit', text: `${best} (${at(bestStart, bestStart + best - 1)})` },
      html: `<p><span class="eq">Return ${best}.</span> The green trees, ${at(bestStart, bestStart + best - 1)}, are the longest stretch with at most two kinds. This is correct because every tree was the right end of the window once, and each time <code>left</code> stood as far left as two kinds allow, so the window was the longest allowed one ending there.</p>`,
    });
    return r.finish();
  }

  const idea = map => `Two baskets, one kind each, picking from neighbouring trees: the question is the longest stretch with at most two different values. Walking right from every start takes n² steps. Instead grow one window to the right, count each kind in ${map}, and when a third kind appears drop trees from the left until one kind is gone.`;
  const insight = (size, inc) => `<span class="k">invariant after the while loop: fruits[left..right] has at most 2 kinds</span>
${size} &gt; 2   <span class="k">→ drop fruits[left], ${inc}, until a kind's count hits 0</span>
${size} &lt;= 2  <span class="k">→ best = max(best, right - left + 1)</span>`;

  AlgoLab.register({
    id: 'fruit-into-baskets',
    category: 'Sliding Window',
    title: 'Fruit Into Baskets',
    subtitle: 'The longest window with at most two kinds',
    goal: 'Find the longest stretch of neighbouring trees that has at most two different kinds of fruit.',
    complexity: both('O(n) time · O(1) space (the map holds at most 3 kinds)', 'O(n) time · O(1) space (the dictionary holds at most 3 kinds)'),
    idea: both(idea('a map'), idea('a dictionary (Python\'s hash map)')),
    insight: both(insight('count.size()', 'left++'), insight('len(count)', 'left += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int totalFruit(int[] fruits) {',
        '    Map<Integer, Integer> count = new HashMap<>();',
        '    int left = 0, best = 0;',
        '    for (int right = 0; right < fruits.length; right++) {',
        '        count.put(fruits[right], count.getOrDefault(fruits[right], 0) + 1);',
        '        while (count.size() > 2) {',
        '            int f = fruits[left];',
        '            count.put(f, count.get(f) - 1);',
        '            if (count.get(f) == 0) count.remove(f);',
        '            left++;',
        '        }',
        '        best = Math.max(best, right - left + 1);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'fruits', label: 'fruits: kind per tree (1 to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 9, value: [1, 2, 3, 2, 2] },
    ],
    presets: [
      { label: '1 2 3 2 2', values: { fruits: [1, 2, 3, 2, 2] } },
      { label: 'longer row, several drops', values: { fruits: [3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4] } },
      { label: 'never more than two kinds', values: { fruits: [1, 2, 1, 1, 2] } },
      { label: 'one tree (edge)', values: { fruits: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the tree under right, and the count being changed' },
      { tone: 'match', label: 'accepted: the answer, the longest window with at most two kinds' },
      { tone: 'bad', label: 'rejected: the fruit that brings a third kind into the window' },
      { tone: 'dim', label: 'ruled out: trees the window has dropped from the left' },
      { label: 'shaded band = current window' },
    ],
    answerHint: 'No window measured yet',
    openAt: 4,
    build,
  });
})();
