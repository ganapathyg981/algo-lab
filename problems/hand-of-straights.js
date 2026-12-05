/* Hand of Straights: count the cards in a sorted map, then always start a group at the smallest card left. */
(function () {
  const { recorder } = AlgoLab;

  function build({ hand, groupSize }) {
    const a = hand.slice(), n = a.length, g = groupSize;
    const r = recorder(['Count the cards', 'Build groups']);
    const keys = [...new Set(a)].sort((x, y) => x - y);   /* every column the map will ever have */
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
        { type: 'grid', label: 'count (sorted map: card value → copies left)', rowLabels: ['card', 'left'],
          cells: [keys.map(k => (everHad[k] ? k : '')), keys.map(k => (!everHad[k] ? '' : k in count ? count[k] : 0))], marks: gm },
        { type: 'array', label: 'groups finished', items: groups.map(x => x.join(' ')), marks: gmarks, showIndex: false, emptyText: '(none yet)' },
        { type: 'vars', items: { groupSize: g, first: o.first ?? '–', c: o.card ?? '–', 'group being built': current.length ? current.join(' ') : '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> split the ${n} cards [${a.join(', ')}] into groups of exactly ${g}, where each group is a run of consecutive numbers such as 4 5 6. Answer true if it can be done with every card used once.</p>`
        + `<p><b>The plan:</b> trying every way to deal the cards into groups is far too slow. The trick: the smallest card still left <i>must</i> be the start of a group, so count the cards, then repeatedly take the smallest card and the ${g - 1 > 0 ? `${g - 1} number${g - 1 > 1 ? 's' : ''} that follow it` : 'card alone'}.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>hand</code> is the cards in the order given. The table <code>count</code> is a <b>map</b>: a lookup table that stores, for each card value (top row), how many copies are still unused (bottom row). It is a <code>TreeMap</code>, a map that keeps its keys sorted, so the smallest card is always in the first live column. <code>groups finished</code> lists each completed group, and the chips show <code>groupSize</code>, <code>first</code> (the card that starts the current group), <code>c</code> (the card value the group needs now) and the group being built.</p>`,
    });

    if (n % g !== 0) {
      r.step({
        lines: [2], views: views(), done: true, answer: { label: 'Can be grouped', text: 'false' },
        html: `<p><span class="no">${n} cards cannot be cut into groups of ${g}.</span></p><div class="calc">${n} % ${g} = <b>${n % g}</b>  <span class="rd">cards left over</span></div><p>The <code>%</code> sign gives the remainder of a division. It is not 0, so some cards would always be left without a full group. Return <code>false</code> without looking at the values.</p>`,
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
      const routine = seenKind[kind] >= 2;
      seenKind[kind]++;
      r.step({
        phase: 0, routine, recap: `card ${c} counted, it now has ${count[c]} cop${count[c] > 1 ? 'ies' : 'y'}`,
        lines: [4, 5], views: views({ handPtr: i, handMarks: { [i]: 'cur' }, cols: { [c]: 'cur' } }),
        html: (i === 0 ? `<p>Walk over the hand and count each card. <code>getOrDefault(card, 0)</code> reads the count stored for this card, or 0 if the card is not in the map yet.</p>` : '')
          + (kind === 'fresh'
            ? `<p>Card ${c} is not in the map yet, so its count starts from 0 and becomes 1. The map puts the new column in sorted position.</p>`
            : `<p>Card ${c} is already in the map with count ${before}, so its count goes up by one.</p>`)
          + `<div class="calc">count[${c}] = ${before} + 1 = <b>${count[c]}</b></div>`,
      });
    });

    /* ---- phase 2: groups ---- */
    const seenMove = { lower: 0, remove: 0 };
    let ok = true, groupNo = 0;
    const live = () => keys.filter(k => k in count);
    while (live().length) {
      const first = live()[0];
      groupNo++;
      const prev = groups.length ? `Group [${groups[groups.length - 1].join(', ')}] is complete. ` : '';
      r.step({
        phase: 1, lines: [7, 8], views: views({ first, cols: { [first]: 'cur' }, hot: ['first'] }),
        html: `<p>${prev}The map still holds cards, so start group ${groupNo}. <code>firstKey()</code> gives the smallest card left: <b>${first}</b>.</p>`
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
            answer: { label: 'Can be grouped', text: 'false' },
            html: `<p><span class="no">The group needs card ${c}, but the map has no ${c} left.</span> The group starting at ${first} holds only [${current.join(', ')}] and cannot reach ${g} cards.</p>`
              + `<p>Card ${first} had to start a group, because nothing smaller was left to come before it. That group cannot be completed, so no way of dealing the cards works. Return <code>false</code>.</p>`,
          });
          break;
        }
        const before = count[c];
        const kind = before === 1 ? 'remove' : 'lower';
        if (before === 1) delete count[c]; else count[c] = before - 1;
        current.push(c);
        const full = current.length === g;
        const shownGroup = current.slice();
        if (full) { groups.push(current); current = []; }
        const routine = seenMove[kind] >= 2;
        seenMove[kind]++;
        r.step({
          routine, recap: `card ${c} taken for the group starting at ${first}` + (kind === 'remove' ? `, no ${c} left` : `, ${before - 1} left`) + (full ? `; group [${shownGroup.join(', ')}] complete` : ''),
          lines: kind === 'remove' ? [9, 10, 11] : [9, 10, 11, 12],
          views: views({ first, card: c, cols: { [c]: 'cur' }, hot: ['c'] }),
          html: `<p>The group starting at ${first} needs card ${c}. <code>containsKey(${c})</code> asks the map whether ${c} is still there: yes, ${before} cop${before > 1 ? 'ies' : 'y'}.</p>`
            + (kind === 'remove'
              ? `<p>It is the last copy, so take it and remove ${c} from the map. Its column turns grey: used up.</p>`
              : `<p>Take one copy and write the smaller count back.</p><div class="calc">count[${c}] = ${before} - 1 = <b>${before - 1}</b></div>`)
            + (full ? `<p><span class="eq">Group [${shownGroup.join(', ')}] is complete.</span></p>` : ''),
        });
      }
      if (!ok) break;
    }

    if (ok) {
      r.step({
        lines: [7, 15], views: views(), done: true, answer: { label: 'Can be grouped', text: 'true' },
        html: `<p>The map is empty, so the loop ends: every card went into a group.</p><p><span class="eq">${groups.length} group${groups.length > 1 ? 's' : ''} of ${g}: ${groups.map(x => '[' + x.join(', ') + ']').join(' ')}.</span> Return <code>true</code>.</p>`
          + `<p>This is a <b>greedy</b> method: it always takes the choice that looks best right now (start at the smallest card) and never goes back. That is safe because the smallest card left has no smaller card to come before it, so it can only ever be the start of a group. The choice was never really a choice.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'hand-of-straights',
    category: 'Greedy',
    title: 'Hand of Straights',
    subtitle: 'Always start a group at the smallest card left',
    goal: 'Decide whether a hand of cards can be split into groups of a fixed size, each group being consecutive numbers.',
    complexity: 'O(n log n) time · O(n) space',
    idea: 'Split the cards into groups of <code>groupSize</code> consecutive numbers, using every card once. Trying every way to deal the cards is exponential. The smallest card left can never sit in the middle of a run, so it must start one. Count the cards in a sorted map and keep peeling off the run that starts at the smallest card.',
    insight: `<span class="k">the smallest card left must be the first card of its group</span>
first = smallest key  <span class="k">→ need first, first+1, ..., first+groupSize-1</span>
one of them missing   <span class="k">→ false</span>
map empty             <span class="k">→ true</span>`,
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
      { id: 'groupSize', label: 'groupSize', type: 'int', lo: 1, hi: 6, value: 3 },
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
      { tone: 'bad', label: 'rejected: the card the group needs but the map no longer has' },
      { tone: 'done', label: 'finished: a card value with no copies left (removed from the map)' },
    ],
    answerHint: 'Not decided yet',
    openAt: 12,
    build,
  });
})();
