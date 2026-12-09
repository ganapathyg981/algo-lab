/* Divide Array in Sets of K Consecutive Numbers: count the numbers in a sorted map, then always start a set at the
   smallest number left. Same idea and same picture as Hand of Straights. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Count the numbers', 'Build sets']);
    const sortedKeys = [...new Set(a)].sort((x, y) => x - y);
    const keys = L.py ? [...new Set(a)] : sortedKeys;     /* every column the map will ever have: sorted in a TreeMap, in first-seen order in a Python dict */
    /* Python also keeps the different numbers in a heapq list. It is moved here exactly as CPython's heapq moves it,
       so the chip shows the list in its real order. Java has no such list and never shows it. */
    const heap = [];
    const siftDown = (start, pos) => {
      const item = heap[pos];
      while (pos > start) { const par = (pos - 1) >> 1; if (item < heap[par]) { heap[pos] = heap[par]; pos = par; } else break; }
      heap[pos] = item;
    };
    const heapPush = v => { heap.push(v); siftDown(0, heap.length - 1); };
    const heapPop = () => {
      const last = heap.pop();
      if (!heap.length) return;
      let pos = 0, child = 1;
      const end = heap.length;
      while (child < end) {
        if (child + 1 < end && !(heap[child] < heap[child + 1])) child++;
        heap[pos] = heap[child]; pos = child; child = 2 * pos + 1;
      }
      heap[pos] = last;
      siftDown(0, pos);
    };
    const M = L('map', 'dictionary');
    const col = {}; keys.forEach((v, c) => { col[v] = c; });
    const count = {};                                     /* number -> copies left; missing = not in the map (yet) */
    const everHad = {};
    const sets = [];
    let current = [];
    const run = first => Array.from({ length: k }, (_, d) => first + d).join(', ');

    const views = (o = {}) => {
      const gm = {};
      keys.forEach((v, c) => {
        if (everHad[v] && !(v in count)) { gm['0,' + c] = 'done'; gm['1,' + c] = 'done'; }
      });
      Object.entries(o.cols || {}).forEach(([v, tone]) => { gm['0,' + col[v]] = tone; gm['1,' + col[v]] = tone; });
      const sm = {};
      sets.forEach((_, d) => { sm[d] = 'match'; });
      return [
        { type: 'array', label: 'nums (as given)', items: a, marks: o.numMarks || {}, pointers: { x: o.ptr ?? null } },
        { type: 'grid', label: L('count (sorted map: number → copies left)', 'count (a dict: number → copies left, in the order the numbers were first seen)'), rowLabels: ['number', 'left'],
          cells: [keys.map(v => (everHad[v] ? v : '')), keys.map(v => (!everHad[v] ? '' : v in count ? count[v] : 0))], marks: gm },
        { type: 'array', label: 'sets finished', items: sets.map(x => x.join(' ')), marks: sm, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: L.py
          ? { k, heap: '[' + heap.join(', ') + ']', first: o.first ?? '–', c: o.c ?? '–', 'set being built': current.length ? current.join(' ') : '–' }
          : { k, first: o.first ?? '–', c: o.c ?? '–', 'set being built': current.length ? current.join(' ') : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> split the ${n} numbers [${a.join(', ')}] into sets of exactly ${k}, where each set is ${k} <b>consecutive</b> numbers (each one 1 more than the one before, such as 4 5 6). Every number must be used exactly once. Answer ${L('true', 'True')} if it can be done.</p>`
        + `<p><b>The plan:</b> trying every way to deal the numbers into sets is far too slow. The trick: the smallest number still left <i>must</i> be the start of a set, so count the numbers, then repeatedly take the smallest one and the ${k - 1 > 0 ? `${k - 1} number${k - 1 > 1 ? 's' : ''} that follow it` : 'number alone'}.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the input in the order given. The table <code>count</code> is ${L('a <b>map</b>', 'a <b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}: a lookup table that stores, for each number (top row), how many copies are still unused (bottom row). ${L('It is a <code>TreeMap</code>, a map that keeps its keys sorted, so the smallest number is always in the first live column.', 'A dict keeps its keys in the order they were first added, not sorted. So the code also keeps <code>heap</code>: a plain list that the <code>heapq</code> module arranges as a <b>min-heap</b>. In a min-heap the smallest value is always at the front, <code>heap[0]</code>, and the rest are only partly sorted.')} <code>sets finished</code> lists each completed set, and the chips show <code>k</code>, ${L('', '<code>heap</code> (the different numbers still waiting, in the list\'s real order), ')}<code>first</code> (the number that starts the current set), <code>c</code> (the number the set needs now) and the set being built.</p>`,
    });

    if (n % k !== 0) {
      r.step({
        lines: [2], views: views(), done: true, answer: { label: 'Can be divided', text: L('false', 'False') },
        html: `<p><span class="no">${n} numbers cannot be cut into sets of ${k}.</span></p><div class="calc">${n} % ${k} = <b>${n % k}</b>  <span class="rd">numbers left over</span></div><p>The <code>%</code> sign gives the remainder of a division. It is not 0, so some numbers would always be left without a full set. Return <code>${L('false', 'False')}</code> without looking at the values.</p>`,
      });
      return r.finish();
    }
    r.step({
      lines: [2], views: views(),
      html: `<p>First a quick test: do the numbers divide evenly into sets?</p><div class="calc">${n} % ${k} = <b>0</b>  <span class="eq">${n / k} set${n / k > 1 ? 's' : ''} of ${k}</span></div><p>The <code>%</code> sign gives the remainder of a division. It is 0, so the sizes work out. Whether the values work is still open.</p>`,
    });

    /* ---- phase 1: count ---- */
    const seenKind = { fresh: 0, again: 0 };
    a.forEach((x, i) => {
      const kind = x in count ? 'again' : 'fresh';
      const before = count[x] || 0;
      count[x] = before + 1; everHad[x] = true;
      if (kind === 'fresh') heapPush(x);
      const routine = seenKind[kind] >= 2;
      seenKind[kind]++;
      r.step({
        phase: 0, routine, recap: `${x} counted, it now has ${count[x]} cop${count[x] > 1 ? 'ies' : 'y'}`,
        lines: [4, 5], views: views({ ptr: i, numMarks: { [i]: 'cur' }, cols: { [x]: 'cur' }, hot: L.py && kind === 'fresh' ? ['heap'] : [] }),
        html: (i === 0 ? `<p>Walk over <code>nums</code> and count each number. <code>${L('getOrDefault(x, 0)', 'count.get(x, 0)')}</code> reads the count stored for <code>x</code>, or 0 if it is not in the ${M} yet.</p>` : '')
          + (kind === 'fresh'
            ? `<p>${x} is not in the ${M} yet, so its count starts from 0 and becomes 1. ${L('The map puts the new column in sorted position.', `The dictionary adds the new column after the ones it already has. A new number also goes into the heap: <code>heapq.heappush(heap, x)</code> adds ${x} and keeps the smallest number at <code>heap[0]</code>.`)}</p>`
            : `<p>${x} is already in the ${M} with count ${before}, so its count goes up by one.</p>`)
          + `<div class="calc">count[${x}] = ${before} + 1 = <b>${count[x]}</b></div>`,
      });
    });

    /* ---- phase 2: sets ---- */
    const seenMove = { lower: 0, remove: 0 };
    let ok = true, setNo = 0;
    const live = () => sortedKeys.filter(v => v in count);
    while (live().length) {
      const first = live()[0];
      setNo++;
      const prev = sets.length ? `Set [${sets[sets.length - 1].join(', ')}] is complete. ` : '';
      r.step({
        phase: 1, lines: [7, 8], views: views({ first, cols: { [first]: 'cur' }, hot: ['first'] }),
        html: `<p>${prev}The ${M} still holds numbers, so start set ${setNo}. ${L('<code>firstKey()</code> gives the smallest number left', '<code>heap[0]</code>, the front of the heap, is the smallest number left')}: <b>${first}</b>.</p>`
          + (setNo === 1
            ? `<p>Why start here? Nothing smaller is left, so ${first} cannot be the second or later number of any run. It has to be the <i>first</i> number of its set, and then the set is forced: ${run(first)}.</p>`
            : `<p>Again nothing smaller is left, so ${first} must start a set: ${run(first)}.</p>`),
      });
      for (let c = first; c < first + k; c++) {
        if (!(c in count)) {
          ok = false;
          const cols = {}; current.forEach(x => { if (x in count) cols[x] = 'read'; });
          if (c in col) cols[c] = 'bad';
          r.step({
            lines: [9, 10], views: views({ first, c, cols, hot: ['c'] }), done: true,
            answer: { label: 'Can be divided', text: L('false', 'False') },
            html: `<p><span class="no">The set needs ${c}, but the ${M} has no ${c} left.</span> The set starting at ${first} holds only [${current.join(', ')}] and cannot reach ${k} numbers.</p>`
              + `<p><b>Why stopping here is safe:</b> ${first} had to start a set, because nothing smaller was left to come before it. That set cannot be completed, so no way of dividing the numbers works. Return <code>${L('false', 'False')}</code>.</p>`,
          });
          break;
        }
        const before = count[c];
        const kind = before === 1 ? 'remove' : 'lower';
        const top = heap[0];                              /* Python: the heap loses c only when c is at its front */
        if (before === 1) { delete count[c]; if (c === top) heapPop(); } else count[c] = before - 1;
        current.push(c);
        const full = current.length === k;
        const shown = current.slice();
        if (full) { sets.push(current); current = []; }
        const routine = seenMove[kind] >= 2 && c !== first;   /* the first take of every set stays visible */
        seenMove[kind]++;
        r.step({
          routine, recap: `${c} taken for the set starting at ${first}` + (kind === 'remove' ? `, no ${c} left` : `, ${before - 1} left`) + (full ? `; set [${shown.join(', ')}] complete` : ''),
          lines: kind === 'remove' ? [9, 10, 11] : [9, 10, 11, 12],
          views: views({ first, c, cols: { [c]: 'cur' }, hot: L.py && kind === 'remove' && c === top ? ['c', 'heap'] : ['c'] }),
          html: `<p>The set starting at ${first} needs ${c}. ${L(`<code>containsKey(${c})</code> asks the map whether ${c} is still there: yes`, `The test <code>c not in count</code> asks whether ${c} is missing from the dictionary. It is not missing`)}, ${before} cop${before > 1 ? 'ies' : 'y'}.</p>`
            + (kind === 'remove'
              ? `<p>It is the last copy, so take it and remove ${c} from the ${M}${L('', ' with <code>del count[c]</code>')}. Its column turns grey: used up.</p>`
                + L('', c === top
                  ? `<p>${c} is also <code>heap[0]</code>, the smallest number in the heap, so <code>heapq.heappop(heap)</code> takes it out of the heap as well.</p>`
                  : `<p>${c} is not <code>heap[0]</code>: the smaller number ${top} still has copies left. So ${c} stays in the heap for now. It will never be read as <code>first</code>, because the next set starts at ${top}, needs a ${c}, and finds none.</p>`)
              : `<p>Take one copy and write the smaller count back.</p><div class="calc">count[${c}] = ${before} - 1 = <b>${before - 1}</b></div>`)
            + (full ? `<p><span class="eq">Set [${shown.join(', ')}] is complete.</span></p>` : ''),
        });
      }
      if (!ok) break;
    }

    if (ok) {
      r.step({
        lines: [7, 15], views: views(), done: true, answer: { label: 'Can be divided', text: L('true', 'True') },
        html: `<p>The ${M} is empty, so the loop ends: every number went into a set.</p><p><span class="eq">${sets.length} set${sets.length > 1 ? 's' : ''} of ${k}: ${sets.map(x => '[' + x.join(', ') + ']').join(' ')}.</span> Return <code>${L('true', 'True')}</code>.</p>`
          + `<p><b>Why the greedy choice is safe:</b> a greedy method takes the choice that looks best right now and never goes back. Here the smallest number left has nothing smaller to come before it, so it can only ever be the start of a set, and that set's other numbers are then fixed. The choice was never really a choice.</p>`,
      });
    }
    return r.finish();
  }

  const idea = table => `Split <code>nums</code> into sets of <code>k</code> consecutive numbers, using every number once. Trying every way to deal them out is exponential. The smallest number left can never sit in the middle of a run, so it must start one. Count the numbers in ${table} and keep peeling off the run that starts at the smallest key. (This is the same problem as Hand of Straights.)`;
  const insight = (no, empty, yes, first) => `<span class="k">the smallest number left must be the first number of its set</span>
${first}  <span class="k">→ need first, first+1, ..., first+k-1</span>
one of them missing   <span class="k">→ ${no}</span>
${empty}            <span class="k">→ ${yes}</span>`;

  AlgoLab.register({
    id: 'divide-array-in-sets-of-k-consecutive-numbers',
    category: 'Greedy',
    title: 'Divide Array in Sets of K Consecutive Numbers',
    subtitle: 'Always start a set at the smallest number left',
    goal: 'Decide whether a list of numbers can be split into sets of k numbers that follow one another.',
    complexity: 'O(n log n) time · O(n) space',
    idea: both(idea('a sorted map'), idea('a dictionary, keep the different numbers in a min-heap,')),
    insight: both(insight('false', 'map empty ', 'true', 'first = smallest key'), insight('False', 'dict empty', 'True', 'first = heap[0]     ')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isPossibleDivide(int[] nums, int k) {',
        '    if (nums.length % k != 0) return false;',
        '    TreeMap<Integer, Integer> count = new TreeMap<>();',
        '    for (int x : nums) {',
        '        count.put(x, count.getOrDefault(x, 0) + 1);',
        '    }',
        '    while (!count.isEmpty()) {',
        '        int first = count.firstKey();',
        '        for (int c = first; c < first + k; c++) {',
        '            if (!count.containsKey(c)) return false;',
        '            if (count.get(c) == 1) count.remove(c);',
        '            else count.put(c, count.get(c) - 1);',
        '        }',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 20, up to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 20, value: [1, 2, 3, 3, 4, 4, 5, 6] },
      { id: 'k', label: 'k', type: 'int', lo: 1, hi: 6, value: 4 },
    ],
    presets: [
      { label: 'two sets of 4', values: { nums: [1, 2, 3, 3, 4, 4, 5, 6], k: 4 } },
      { label: 'four sets of 3', values: { nums: [3, 2, 1, 2, 3, 4, 3, 4, 5, 9, 10, 11], k: 3 } },
      { label: 'a number is missing', values: { nums: [1, 2, 3, 5, 6, 8], k: 3 } },
      { label: 'count does not divide', values: { nums: [1, 2, 3, 4], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being counted or taken' },
      { tone: 'read', label: 'looked at: numbers already in the set that cannot be finished' },
      { tone: 'match', label: 'accepted: a completed set' },
      { tone: 'bad', label: both('rejected: the number the set needs but the map no longer has', 'rejected: the number the set needs but the dictionary no longer has') },
      { tone: 'done', label: both('finished: a number with no copies left (removed from the map)', 'finished: a number with no copies left (removed from the dictionary)') },
    ],
    answerHint: 'Not decided yet',
    openAt: 11,
    build,
  });
})();
