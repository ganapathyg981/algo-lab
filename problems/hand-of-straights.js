/* Hand of Straights: count the cards in a sorted map, then always start a group at the smallest card left. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ hand, groupSize }, L) {
    const a = hand.slice(), n = a.length, g = groupSize;
    const r = recorder(['Count the cards', 'Build groups']);
    const sortedKeys = [...new Set(a)].sort((x, y) => x - y);
    const keys = L.py ? [...new Set(a)] : sortedKeys;     /* every column the map will ever have: sorted in a TreeMap, in first-seen order in a Python dict */
    /* Python also keeps the different cards in a heapq list. It is moved here exactly as CPython's heapq moves it,
       so the chip shows the list in its real order. Java has no such list and never shows it. */
    const heap = [];
    const siftDown = (start, pos) => {
      const item = heap[pos];
      while (pos > start) { const par = (pos - 1) >> 1; if (item < heap[par]) { heap[pos] = heap[par]; pos = par; } else break; }
      heap[pos] = item;
    };
    const heapPush = x => { heap.push(x); siftDown(0, heap.length - 1); };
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
    const M = L('map', 'dictionary'), GS = L('groupSize', 'group_size');
    const col = {}; keys.forEach((k, c) => { col[k] = c; });
    const count = {};                                     /* card -> copies left; missing = not in the map (yet) */
    const everHad = {};                                   /* card -> it was in the map at some point */
    const groups = [];
    let current = [];

    const views = (o = {}) => {
      const gm = {};
      keys.forEach((k, c) => {
        if (everHad[k] && !(k in count)) { gm['0,' + c] = 'done'; gm['1,' + c] = 'done'; }
      });
      Object.entries(o.cols || {}).forEach(([k, tone]) => { gm['0,' + col[k]] = tone; gm['1,' + col[k]] = tone; });
      const gmarks = {};
      groups.forEach((_, k) => { gmarks[k] = 'match'; });
      return [
        { type: 'array', label: 'hand (the cards as given)', items: a, marks: o.handMarks || {}, pointers: { card: o.handPtr ?? null } },
        { type: 'grid', label: L('count (sorted map: card value → copies left)', 'count (a dict: card value → copies left, in the order the cards were first seen)'), rowLabels: ['card', 'left'],
          cells: [keys.map(k => (everHad[k] ? k : '')), keys.map(k => (!everHad[k] ? '' : k in count ? count[k] : 0))], marks: gm },
        { type: 'array', label: 'groups finished', items: groups.map(x => x.join(' ')), marks: gmarks, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: L.py
          ? { [GS]: g, heap: '[' + heap.join(', ') + ']', first: o.first ?? '–', c: o.card ?? '–', 'group being built': current.length ? current.join(' ') : '–' }
          : { [GS]: g, first: o.first ?? '–', c: o.card ?? '–', 'group being built': current.length ? current.join(' ') : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> split the ${n} cards [${a.join(', ')}] into groups of exactly ${g}, where each group is a run of consecutive numbers such as 4 5 6. Answer ${L('true', 'True')} if it can be done with every card used once.</p>`
        + `<p><b>The plan:</b> trying every way to deal the cards into groups is far too slow. The trick: the smallest card still left <i>must</i> be the start of a group, so count the cards, then repeatedly take the smallest card and the ${g - 1 > 0 ? `${g - 1} number${g - 1 > 1 ? 's' : ''} that follow it` : 'card alone'}.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>hand</code> is the cards in the order given. The table <code>count</code> is ${L('a <b>map</b>', 'a <b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}: a lookup table that stores, for each card value (top row), how many copies are still unused (bottom row). ${L('It is a <code>TreeMap</code>, a map that keeps its keys sorted, so the smallest card is always in the first live column.', 'A dict keeps its keys in the order they were first added, not sorted. So the code also keeps <code>heap</code>: a plain list that the <code>heapq</code> module arranges as a <b>min-heap</b>. In a min-heap the smallest value is always at the front, <code>heap[0]</code>, and the rest are only partly sorted.')} <code>groups finished</code> lists each completed group, and the chips show <code>${GS}</code>, ${L('', '<code>heap</code> (the different cards still waiting, in the list\'s real order), ')}<code>first</code> (the card that starts the current group), <code>c</code> (the card value the group needs now) and the group being built.</p>`,
    });

    if (n % g !== 0) {
      r.step({
        lines: [2], views: views(), done: true, answer: { label: 'Can be grouped', text: L('false', 'False') },
        html: `<p><span class="no">${n} cards cannot be cut into groups of ${g}.</span></p><div class="calc">${n} % ${g} = <b>${n % g}</b>  <span class="rd">cards left over</span></div><p>The <code>%</code> sign gives the remainder of a division. It is not 0, so some cards would always be left without a full group. Return <code>${L('false', 'False')}</code> without looking at the values.</p>`,
      });
      return r.finish();
    }
    r.step({
      lines: [2], views: views(),
      html: `<p>First a quick test: do the cards divide evenly into groups?</p><div class="calc">${n} % ${g} = <b>0</b>  <span class="eq">${n / g} group${n / g > 1 ? 's' : ''} of ${g}</span></div><p>The <code>%</code> sign gives the remainder of a division. It is 0, so the sizes work out. Whether the values work is still open.</p>`,
    });

    /* ---- phase 1: count ---- */
    const seenKind = { fresh: 0, again: 0 };
    a.forEach((c, i) => {
      const kind = c in count ? 'again' : 'fresh';
      const before = count[c] || 0;
      count[c] = before + 1; everHad[c] = true;
      if (kind === 'fresh') heapPush(c);
      const routine = seenKind[kind] >= 2;
      seenKind[kind]++;
      r.step({
        phase: 0, routine, recap: `card ${c} counted, it now has ${count[c]} cop${count[c] > 1 ? 'ies' : 'y'}`,
        lines: [4, 5], views: views({ handPtr: i, handMarks: { [i]: 'cur' }, cols: { [c]: 'cur' }, hot: L.py && kind === 'fresh' ? ['heap'] : [] }),
        html: (i === 0 ? `<p>Walk over the hand and count each card. <code>${L('getOrDefault(card, 0)', 'count.get(card, 0)')}</code> reads the count stored for this card, or 0 if the card is not in the ${M} yet.</p>` : '')
          + (kind === 'fresh'
            ? `<p>Card ${c} is not in the ${M} yet, so its count starts from 0 and becomes 1. ${L('The map puts the new column in sorted position.', `The dictionary adds the new column after the ones it already has. A new card also goes into the heap: <code>heapq.heappush(heap, card)</code> adds ${c} and keeps the smallest card at <code>heap[0]</code>.`)}</p>`
            : `<p>Card ${c} is already in the ${M} with count ${before}, so its count goes up by one.</p>`)
          + `<div class="calc">count[${c}] = ${before} + 1 = <b>${count[c]}</b></div>`,
      });
    });

    /* ---- phase 2: groups ---- */
    const seenMove = { lower: 0, remove: 0 };
    let ok = true, groupNo = 0;
    const live = () => sortedKeys.filter(k => k in count);
    while (live().length) {
      const first = live()[0];
      groupNo++;
      const prev = groups.length ? `Group [${groups[groups.length - 1].join(', ')}] is complete. ` : '';
      r.step({
        phase: 1, lines: [7, 8], views: views({ first, cols: { [first]: 'cur' }, hot: ['first'] }),
        html: `<p>${prev}The ${M} still holds cards, so start group ${groupNo}. ${L('<code>firstKey()</code> gives the smallest card left', '<code>heap[0]</code>, the front of the heap, is the smallest card left')}: <b>${first}</b>.</p>`
          + (groupNo === 1
            ? `<p>Why start here? No smaller card is left, so ${first} cannot be the second or later card of any run. It has to be the <i>first</i> card of its group, and then the group is forced: ${Array.from({ length: g }, (_, k) => first + k).join(', ')}.</p>`
            : `<p>As before, nothing smaller is left, so ${first} must start a group: ${Array.from({ length: g }, (_, k) => first + k).join(', ')}.</p>`),
      });
      for (let c = first; c < first + g; c++) {
        if (!(c in count)) {
          ok = false;
          const cols = {}; current.forEach(x => { if (x in count) cols[x] = 'read'; });
          if (c in col) cols[c] = 'bad';
          r.step({
            lines: [9, 10], views: views({ first, card: c, cols, hot: ['c'] }), done: true,
            answer: { label: 'Can be grouped', text: L('false', 'False') },
            html: `<p><span class="no">The group needs card ${c}, but the ${M} has no ${c} left.</span> The group starting at ${first} holds only [${current.join(', ')}] and cannot reach ${g} cards.</p>`
              + `<p>Card ${first} had to start a group, because nothing smaller was left to come before it. That group cannot be completed, so no way of dealing the cards works. Return <code>${L('false', 'False')}</code>.</p>`,
          });
          break;
        }
        const before = count[c];
        const kind = before === 1 ? 'remove' : 'lower';
        const top = heap[0];                              /* Python: the heap loses c only when c is at its front */
        if (before === 1) { delete count[c]; if (c === top) heapPop(); } else count[c] = before - 1;
        current.push(c);
        const full = current.length === g;
        const shownGroup = current.slice();
        if (full) { groups.push(current); current = []; }
        const routine = seenMove[kind] >= 2;
        seenMove[kind]++;
        r.step({
          routine, recap: `card ${c} taken for the group starting at ${first}` + (kind === 'remove' ? `, no ${c} left` : `, ${before - 1} left`) + (full ? `; group [${shownGroup.join(', ')}] complete` : ''),
          lines: kind === 'remove' ? [9, 10, 11] : [9, 10, 11, 12],
          views: views({ first, card: c, cols: { [c]: 'cur' }, hot: L.py && kind === 'remove' && c === top ? ['c', 'heap'] : ['c'] }),
          html: `<p>The group starting at ${first} needs card ${c}. ${L(`<code>containsKey(${c})</code> asks the map whether ${c} is still there: yes`, `The test <code>c not in count</code> asks whether ${c} is missing from the dictionary. It is not missing`)}, ${before} cop${before > 1 ? 'ies' : 'y'}.</p>`
            + (kind === 'remove'
              ? `<p>It is the last copy, so take it and remove ${c} from the ${M}${L('', ' with <code>del count[c]</code>')}. Its column turns grey: used up.</p>`
                + L('', c === top
                  ? `<p>${c} is also <code>heap[0]</code>, the smallest card in the heap, so <code>heapq.heappop(heap)</code> takes it out of the heap as well.</p>`
                  : `<p>${c} is not <code>heap[0]</code>: the smaller card ${top} still has copies left. So ${c} stays in the heap for now. It will never be read as <code>first</code>, because the next group starts at ${top}, needs a ${c}, and finds none.</p>`)
              : `<p>Take one copy and write the smaller count back.</p><div class="calc">count[${c}] = ${before} - 1 = <b>${before - 1}</b></div>`)
            + (full ? `<p><span class="eq">Group [${shownGroup.join(', ')}] is complete.</span></p>` : ''),
        });
      }
      if (!ok) break;
    }

    if (ok) {
      r.step({
        lines: [7, 15], views: views(), done: true, answer: { label: 'Can be grouped', text: L('true', 'True') },
        html: `<p>The ${M} is empty, so the loop ends: every card went into a group.</p><p><span class="eq">${groups.length} group${groups.length > 1 ? 's' : ''} of ${g}: ${groups.map(x => '[' + x.join(', ') + ']').join(' ')}.</span> Return <code>${L('true', 'True')}</code>.</p>`
          + `<p>This is a <b>greedy</b> method: it always takes the choice that looks best right now (start at the smallest card) and never goes back. That is safe because the smallest card left has no smaller card to come before it, so it can only ever be the start of a group. The choice was never really a choice.</p>`,
      });
    }
    return r.finish();
  }

  const idea = (size, table) => `Split the cards into groups of <code>${size}</code> consecutive numbers, using every card once. Trying every way to deal the cards is exponential. The smallest card left can never sit in the middle of a run, so it must start one. Count the cards in ${table} and keep peeling off the run that starts at the smallest card.`;
  const insight = (size, no, empty, yes, first) => `<span class="k">the smallest card left must be the first card of its group</span>
${first}  <span class="k">→ need first, first+1, ..., first+${size}-1</span>
one of them missing   <span class="k">→ ${no}</span>
${empty}            <span class="k">→ ${yes}</span>`;

  AlgoLab.register({
    id: 'hand-of-straights',
    category: 'Greedy',
    title: 'Hand of Straights',
    subtitle: 'Always start a group at the smallest card left',
    goal: 'Decide whether a hand of cards can be split into groups of a fixed size, each group being consecutive numbers.',
    complexity: 'O(n log n) time · O(n) space',
    idea: both(idea('groupSize', 'a sorted map'), idea('group_size', 'a dictionary, keep the different card values in a min-heap,')),
    insight: both(insight('groupSize', 'false', 'map empty ', 'true', 'first = smallest key'), insight('group_size', 'False', 'dict empty', 'True', 'first = heap[0]     ')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isNStraightHand(int[] hand, int groupSize) {',
        '    if (hand.length % groupSize != 0) return false;',
        '    TreeMap<Integer, Integer> count = new TreeMap<>();',
        '    for (int card : hand) {',
        '        count.put(card, count.getOrDefault(card, 0) + 1);',
        '    }',
        '    while (!count.isEmpty()) {',
        '        int first = count.firstKey();',
        '        for (int c = first; c < first + groupSize; c++) {',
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
      { id: 'hand', label: 'hand (0 to 20, up to 12 cards)', type: 'ints', max: 12, min: 1, lo: 0, hi: 20, value: [1, 2, 3, 6, 2, 3, 4, 7, 8] },
      { id: 'groupSize', label: both('groupSize', 'group_size'), type: 'int', lo: 1, hi: 6, value: 3 },
    ],
    presets: [
      { label: 'three groups of 3', values: { hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize: 3 } },
      { label: 'a card runs out', values: { hand: [1, 2, 2, 3, 4, 4], groupSize: 3 } },
      { label: 'doubles', values: { hand: [5, 6, 5, 6, 8, 9, 8, 9], groupSize: 2 } },
      { label: 'count does not divide', values: { hand: [1, 2, 3, 4, 5], groupSize: 4 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the card being counted or taken' },
      { tone: 'read', label: 'looked at: cards already in the group that cannot be finished' },
      { tone: 'match', label: 'accepted: a completed group' },
      { tone: 'bad', label: both('rejected: the card the group needs but the map no longer has', 'rejected: the card the group needs but the dictionary no longer has') },
      { tone: 'done', label: both('finished: a card value with no copies left (removed from the map)', 'finished: a card value with no copies left (removed from the dictionary)') },
    ],
    answerHint: 'Not decided yet',
    openAt: 12,
    build,
  });
})();
