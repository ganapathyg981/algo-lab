/* Boats to Save People: sort by weight, pair the heaviest with the lightest when they fit. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ people, limit }, L) {
    if (!people.length) throw new Error('Give at least one person.');
    if (people.some(w => w > limit)) throw new Error('Every person must weigh at most the limit, or no boat can carry them.');
    const a = people.slice().sort((x, y) => x - y), n = a.length;
    const r = recorder(['Sort', 'Load boats']);
    let l = 0, hi = n - 1, boats = 0;
    const gone = {};                  /* index -> 'done' once that person is in a boat */
    const loads = [];
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;

    /* c = { sum, hot, raw, noPtr } */
    const views = (c, extra) => {
      c = c || {};
      return [
        { type: 'array', label: c.raw ? 'people (weights, as given)' : 'people (weights, lightest to heaviest)', items: c.raw ? people : a,
          marks: { ...gone, ...extra }, pointers: c.raw || c.noPtr ? {} : { l, r: hi }, window: !c.raw && l <= hi ? [l, hi] : undefined },
        { type: 'vars', items: [['limit', limit], ['lightest + heaviest', c.sum ?? '–'], ['boats', boats]], hot: c.hot || [] },
        { type: 'vars', items: [['boats so far', loads.length ? loads.map(x => `[${x}]`).join('  ') : 'none']] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Goal:</b> these ${n === 1 ? 'is one person' : `are ${n} people`}, shown by weight. A boat carries at most <b>two</b> people and at most <b>${limit}</b> in total weight. Use as few boats as possible to carry everyone.</p>`
        + `<p><b>The plan:</b> trying every way of pairing people up is far too slow. Instead, sort by weight and always deal with the heaviest person left: let the lightest person left share that boat if the two fit, otherwise the heaviest goes alone.</p>`,
    });
    r.step({
      phase: 0, lines: [1], views: views({ raw: true }),
      html: `<p><b>Reading the picture:</b> each cell in <code>people</code> is one person's weight, with positions (indices) counted from 0. Once sorted, <code>l</code> and <code>r</code> are pointers, markers on the lightest and the heaviest person still waiting, and the shaded band covers everyone still waiting. The chips show the weight <code>limit</code>, the two marked weights added together, and <code>boats</code>, the number used so far. The last chip lists who went in each boat.</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3, 4], views: views({}),
      html: `<p>Sort the weights from lightest to heaviest: ${a.join(', ')}. Now <code>l = 0</code> marks the lightest person (${a[0]}) and <code>r = ${hi}</code> the heaviest (${a[hi]}). No boats are used yet.</p>`,
    });

    let saidPair = false, saidAlone = false;
    while (l <= hi) {
      if (l === hi) {
        const w = a[l], at = l;
        boats++; loads.push(`${w}`);
        gone[at] = 'done';
        hi--;
        if (2 * w <= limit) l++;
        r.step({
          phase: 1, lines: [5, 6, 7, 8], views: views({ hot: ['boats'], noPtr: true }, { [at]: 'match' }),
          answer: { label: 'Boats', text: boats },
          html: `<p><code>l</code> and <code>r</code> were both on index ${at}: one person is left, weighing ${w}, with nobody to share with. ${L('Line 6', 'The <code>if</code> check')} ends up adding this weight to itself, but whichever way that check goes, <code>r</code> moves left, one boat is counted, and the loop ends.</p><div class="calc">boats = ${boats - 1} + 1 = <b>${boats}</b></div>`,
        });
        break;
      }
      const light = a[l], heavy = a[hi], sum = light + heavy, fits = sum <= limit;
      const calc = `${light} + ${heavy} = ${sum}`;
      const kind = fits ? 'pair' : 'alone';
      const routine = repeat(kind);
      r.step({
        phase: 1, routine, recap: `${calc} is ${fits ? 'within' : 'over'} the limit ${limit}`,
        lines: [5, 6], views: views({ sum: calc, hot: ['lightest + heaviest'] }, { [l]: 'read', [hi]: 'read' }),
        html: `<p>The heaviest person waiting weighs <b>${heavy}</b> and needs a boat. Can the lightest person waiting, <b>${light}</b>, share it?</p><div class="calc">people[${l}] + people[${hi}] = ${light} + ${heavy} = <b>${sum}</b>, limit = ${limit}</div>`
          + `<p>${fits ? `<span class="eq">${sum} is ${sum === limit ? 'exactly' : 'within'} the limit, so yes.</span>` : `<span class="rd">${sum} is over the limit, so no.</span>`}</p>`,
      });
      boats++;
      if (fits) {
        loads.push(`${light} + ${heavy}`);
        gone[l] = 'done'; gone[hi] = 'done';
        const fl = l, fr = hi;
        l++; hi--;
        r.step({
          phase: 1, routine, recap: `${light} and ${heavy} shared boat ${boats}`,
          lines: [6, 7, 8], views: views({ hot: ['boats'], noPtr: l > hi }, { [fl]: 'match', [fr]: 'match' }),
          answer: { label: 'Boats', text: boats },
          html: `<p>${light} and ${heavy} share boat ${boats}. <code>l</code> moves right past ${light}, <code>r</code> moves left past ${heavy}, and <code>boats</code> becomes ${boats}.</p>`
            + (saidPair ? '' : `<p>Pairing them loses nothing: ${heavy} needs a boat anyway, a boat has only two seats, and the lightest person would fit beside anyone, so using them here never blocks a better pairing later.</p>`)
            + (l > hi ? `<p>Nobody is left waiting.</p>` : ''),
        });
        saidPair = true;
      } else {
        loads.push(`${heavy}`);
        gone[hi] = 'done';
        const fr = hi;
        hi--;
        r.step({
          phase: 1, routine, recap: `${heavy} took boat ${boats} alone`,
          lines: [7, 8], views: views({ hot: ['boats'], noPtr: l > hi }, { [fr]: 'match' }),
          answer: { label: 'Boats', text: boats },
          html: `<p>${heavy} takes boat ${boats} alone. Only <code>r</code> moves left; <code>l</code> stays on ${light}, who waits for a lighter partner. <code>boats</code> becomes ${boats}.</p>`
            + (saidAlone ? '' : `<p>Going alone is forced: if even the lightest person waiting cannot share with ${heavy}, nobody can.</p>`),
        });
        saidAlone = true;
      }
    }
    r.step({
      phase: 1, lines: [10], views: views({ noPtr: true }), done: true, answer: { label: 'Boats', text: boats },
      html: `<p><span class="eq">Everyone is carried with ${boats} boat${boats === 1 ? '' : 's'}:</span> ${loads.map(x => `[${x}]`).join(', ')}.</p><p>Fewer is not possible: each boat took the heaviest person left, and it also took a second person every time anyone at all could fit beside them.</p>`,
    });
    return r.finish();
  }

  const insight = (both2, dec) => `<span class="k">sorted; l = lightest waiting, r = heaviest waiting</span>
people[l] + people[r] &lt;= limit  <span class="k">→ they share: ${both2}</span>
otherwise                       <span class="k">→ the heaviest goes alone: ${dec}</span>
<span class="k">one boat is counted either way</span>`;

  AlgoLab.register({
    id: 'boats-to-save-people',
    category: 'Two Pointers',
    title: 'Boats to Save People',
    subtitle: 'Pair the heaviest with the lightest',
    goal: 'Carry everyone using the fewest boats, when a boat takes at most two people and has a weight limit.',
    complexity: 'O(n log n) time for the sort · O(1) extra space',
    idea: 'Each boat holds at most two people and at most <code>limit</code> weight. Trying every way to pair people is hopeless. Sort by weight and look at the heaviest person left: if the lightest person left fits beside them, pair them; if not, nobody fits, so the heaviest goes alone. Either way one boat leaves.',
    insight: both(insight('l++, r--', 'r--'), insight('l += 1, r -= 1', 'r -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int numRescueBoats(int[] people, int limit) {',
        '    Arrays.sort(people);',
        '    int l = 0, r = people.length - 1;',
        '    int boats = 0;',
        '    while (l <= r) {',
        '        if (people[l] + people[r] <= limit) l++;',
        '        r--;',
        '        boats++;',
        '    }',
        '    return boats;',
        '}',
      ],
    },
    inputs: [
      { id: 'people', label: 'weights (1 to 9, sorted for you)', type: 'ints', max: 9, min: 1, lo: 1, hi: 99, value: [5, 1, 4, 2, 7, 3, 6] },
      { id: 'limit', label: 'limit per boat', type: 'int', lo: 1, hi: 99, value: 8 },
    ],
    presets: [
      { label: 'mostly pairs', values: { people: [5, 1, 4, 2, 7, 3, 6], limit: 8 } },
      { label: 'some go alone', values: { people: [3, 2, 2, 1], limit: 3 } },
      { label: 'nobody can share', values: { people: [3, 5, 3, 4], limit: 5 } },
      { label: 'one person', values: { people: [4], limit: 5 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the lightest and heaviest person waiting, weighed together' },
      { tone: 'match', label: 'accepted: just seated in a boat' },
      { tone: 'done', label: 'finished: already carried' },
      { label: 'shaded band = people still waiting' },
    ],
    answerHint: 'No boat used yet',
    openAt: 3,
    build,
  });
})();
