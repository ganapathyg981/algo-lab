/* Queue Reconstruction by Height: sort tallest first, then insert each person at index k.
   Everyone already in the queue is at least as tall, so index k puts exactly k of them in front. */
(function () {
  const { recorder, both } = AlgoLab;
  const MAX = 7;
  const show = p => `[${p[0]}, ${p[1]}]`;
  const tag = p => `[${p[0]},${p[1]}]`;

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(t => {
      const m = /^(\d+)-(\d+)$/.exec(t);
      if (!m) throw new Error('People: write each one as height-k, for example 7-0, 4-4.');
      if (+m[1] < 1 || +m[1] > 20) throw new Error('People: keep heights between 1 and 20.');
      return [+m[1], +m[2]];
    });
    if (!out.length) throw new Error('People: enter at least one person.');
    if (out.length > MAX) throw new Error(`People: enter at most ${MAX} people.`);
    return out;
  }

  function build({ people }, L) {
    let a = parse(people);
    const n = a.length;
    const r = recorder(['Sort tallest first', 'Insert at index k']);
    const queue = [];
    let sorted = false;

    /* i = index in the sorted list being placed; o.at = index in queue just inserted; o.front = how many in front to tint */
    const views = (i, o = {}) => {
      const pm = {};
      a.forEach((_, k) => { if (o.final || (i != null && k < i)) pm[k] = 'done'; });
      if (i != null && i < n && !o.final) pm[i] = 'cur';
      const qm = {};
      queue.forEach((_, k) => {
        if (o.final) qm[k] = 'match';
        else if (k === o.at) qm[k] = 'cur';
        else if (o.at != null && k < o.at) qm[k] = 'read';
      });
      return [
        { type: 'array', label: sorted ? 'people [height, k], sorted: tallest first, then smaller k first' : 'people [height, k], as given',
          items: a.map(tag), marks: pm, pointers: { p: i != null && i < n && !o.final ? i : null } },
        { type: 'array', label: 'queue: [height, k] of each person placed so far (index 0 is the front)', items: queue.map(tag), marks: qm, emptyText: '(empty)' },
        { type: 'array', kind: 'bars', label: 'queue, drawn as heights', items: queue.map(p => p[0]), marks: qm, emptyText: '(empty)' },
        { type: 'vars', items: { p: i != null && i < n && !o.final ? show(a[i]) : '–', 'insert at index': o.at ?? '–', 'people in queue': queue.length }, hot: o.hot || [] },
      ];
    };

    r.step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> ${n} ${n === 1 ? 'person stands' : 'people stood'} in a queue and then got shuffled. Each one is written as [height, k], where <b>k</b> is how many people <i>in front</i> of them were as tall or taller. From ${a.map(show).join(', ')}, rebuild the queue.</p>`
        + `<p><b>The plan:</b> trying every order of ${n} people is far too slow. The trick: place the tallest people first. A shorter person placed later can never change what a taller person sees in front, so each person can simply be put at index k of the queue built so far.</p>`,
    });
    r.step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is the list of people, each cell a pair [height, k], and the pointer <code>p</code> will mark the person being placed. The second row is the queue being rebuilt, with index 0 at the front. Under it the same queue is drawn as bars, one bar per person, so you can see who is taller. The chips show the person <code>p</code>, the index they are inserted at, and how many people are in the queue.</p>`,
    });

    const before = a.map(tag).join(' ');
    a = a.slice().sort((x, y) => (x[0] !== y[0] ? y[0] - x[0] : x[1] - y[1]));
    sorted = true;
    r.step({
      lines: [2, 3], views: views(null),
      html: L(`<p>Sort the people. The part after <code>(a, b) -&gt;</code> is a rule handed to <code>sort</code> for ordering two people <code>a</code> and <code>b</code>. It reads: if the heights differ (<code>a[0] != b[0]</code>), the taller one goes first (<code>b[0] - a[0]</code>); otherwise the one with the smaller k goes first (<code>a[1] - b[1]</code>). The form <code>test ? x : y</code> means "if the test is true use x, otherwise y".</p>`,
        `<p>Sort the people. <code>key=lambda p: (-p[0], p[1])</code> is a rule handed to <code>sort</code>: it gives each person <code>p</code> a pair of numbers (a tuple), and the people are ordered by those pairs, smallest first. The first number is minus the height (<code>-p[0]</code>), so the taller one goes first. When the heights are equal the second number, k (<code>p[1]</code>), decides: the smaller k goes first.</p>`)
        + `<p>${a.map(tag).join(' ') === before ? 'They were already in that order.' : `Now: ${a.map(show).join(', ')}.`}</p>`,
    });

    let saidShift = false, saidEqual = false;
    for (let i = 0; i < n; i++) {
      const p = a[i], k = p[1];
      if (k > queue.length) throw new Error(`These people cannot form a queue: ${show(p)} needs ${k} people at least as tall in front, but only ${queue.length} exist.`);
      const size = queue.length;
      const shifted = queue.slice(k).map(show);
      const equalAhead = queue.slice(0, k).some(q => q[0] === p[0]);
      queue.splice(k, 0, p);
      let body;
      if (i === 0) {
        body = `<p><code>queue</code> is a list (${L('an <code>ArrayList</code> grows', 'a Python list grows')} as items are added). The tallest person, ${show(p)}, goes first. <code>${L('queue.add(index, p)', 'queue.insert(index, p)')}</code> inserts <code>p</code> at that index; here the index is k = ${k}, the front of the empty queue.</p>`
          + `<p>Nobody is in front, and k = 0 asks for exactly that.</p>`;
      } else {
        const front = k === 0 ? 'nobody in front' : `exactly ${k} of them in front (amber)`;
        body = (i <= 2
          ? `<p>Place ${show(p)}. Everyone already in the queue is at least as tall as ${p[0]}, because taller people were placed earlier. So standing at index ${k} puts ${front}, which is what k = ${k} asks for.</p>`
          : `<p>Place ${show(p)}. All ${size} people in the queue are at least as tall as ${p[0]}, so index ${k} puts ${front}: k = ${k}.</p>`)
          + `<div class="calc">${L('queue.add', 'queue.insert')}(${k}, ${show(p)})   <span class="k">queue size ${size} → ${size + 1}</span></div>`
          + (shifted.length
            ? `<p>${shifted.join(', ')} ${shifted.length === 1 ? 'moves' : 'move'} one place back to make room.${saidShift ? '' : ` Does that spoil their own count? No: ${shifted.length === 1 ? 'that person is' : 'they are all'} taller than ${p[0]}, and k only counts people in front who are <i>as tall or taller</i>. A shorter newcomer in front changes nothing for them.`}</p>`
            : `<p>Index ${k} is the end of the queue, so nobody has to move.</p>`)
          + (equalAhead && !saidEqual ? `<p>People of the same height count for each other. That is why, among equals, the smaller k was sorted first: it must already be standing in front.</p>` : '');
        if (shifted.length) saidShift = true;
        if (equalAhead) saidEqual = true;
      }
      r.step({
        phase: 1, lines: i === 0 ? [4, 5, 6] : [5, 6], views: views(i, { at: k, hot: ['p', 'insert at index', 'people in queue'] }),
        html: body,
      });
    }

    /* check the result really satisfies every k (a nonsense input can slip past the insert test) */
    queue.forEach((p, idx) => {
      const c = queue.slice(0, idx).filter(q => q[0] >= p[0]).length;
      if (c !== p[1]) throw new Error(`These people cannot form a queue: ${show(p)} cannot have exactly ${p[1]} people at least as tall in front.`);
    });

    r.step({
      phase: 1, lines: [8], views: views(null, { final: true }), done: true,
      answer: { label: 'Queue', text: queue.map(show).join(', ') },
      html: `<p><span class="eq">Everyone is placed. The queue, front to back: ${queue.map(show).join(', ')}.</span> Check any bar: the number of bars to its left that are as tall or taller equals that person's k.</p>`
        + `<p><b>Why the greedy choice is safe:</b> when a person is inserted, everyone already there is at least as tall, so index k is the one spot that gives them exactly k such people in front. Everyone inserted afterwards is shorter (or equally tall and placed behind), so that count never changes again.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'queue-reconstruction-by-height',
    category: 'Greedy',
    title: 'Queue Reconstruction by Height',
    subtitle: 'Tallest first, then insert each person at index k',
    goal: 'Rebuild a queue when each person only remembers their height and how many people at least as tall stood in front.',
    complexity: 'O(n²) time · O(n) space',
    idea: 'Each person is <code>[height, k]</code>: <code>k</code> people in front are as tall or taller. Trying every order is n! work. Sort tallest first (smaller <code>k</code> first among equals) and insert each person at index <code>k</code>. Shorter people added later are invisible to the taller ones, so nothing placed earlier is ever broken.',
    insight: both(...['queue.add(p.k, p)', 'queue.insert(p[1], p)'].map(ins => `<span class="k">sort: taller first; same height → smaller k first</span>
for each person p     <span class="k">→ ${ins}</span>
<span class="k">everyone already in the queue is at least as tall as p,</span>
<span class="k">so index k means exactly k of them stand in front</span>`)),
    code: {
      lang: 'Java',
      lines: [
        'static int[][] reconstructQueue(int[][] people) {',
        '    Arrays.sort(people, (a, b) ->',
        '        a[0] != b[0] ? b[0] - a[0] : a[1] - b[1]);',
        '    List<int[]> queue = new ArrayList<>();',
        '    for (int[] p : people) {',
        '        queue.add(p[1], p);   // insert at index k',
        '    }',
        '    return queue.toArray(new int[0][]);',
        '}',
      ],
    },
    inputs: [
      { id: 'people', label: `People as height-k (up to ${MAX}, heights 1 to 20)`, type: 'text', max: 60, min: 1, value: '7-0, 4-4, 7-1, 5-0, 6-1, 5-2' },
    ],
    presets: [
      { label: 'classic', values: { people: '7-0, 4-4, 7-1, 5-0, 6-1, 5-2' } },
      { label: 'short people in front', values: { people: '6-0, 5-0, 4-0, 3-2, 2-2, 1-4' } },
      { label: 'all the same height', values: { people: '5-2, 5-0, 5-1' } },
      { label: 'one person', values: { people: '9-0' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the person being placed, and where they land' },
      { tone: 'read', label: 'looked at: the people in front of them, all at least as tall' },
      { tone: 'match', label: 'accepted: the finished queue' },
      { tone: 'done', label: 'finished: people already placed' },
    ],
    answerHint: 'The queue is being rebuilt',
    openAt: 5,
    build,
  });
})();
