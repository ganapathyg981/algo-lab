/* Minimum Number of Arrows to Burst Balloons. Sort by right edge, shoot at the right edge of the first balloon not yet
   burst, and skip every balloon that arrow also passes through.
   Balloons are drawn as rows of a grid whose columns are the positions 0..11, like the Intervals problems. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 11, MAX = 7;
  const COLS = Array.from({ length: T + 1 }, (_, c) => String(c));
  const show = b => `[${b[0]}, ${b[1]}]`;
  const tag = b => `[${b[0]},${b[1]}]`;

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Balloons: write each one as start-end, for example 1-6, 2-8.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Balloons: keep every number between 0 and ${T}.`);
      if (a > b) throw new Error(`Balloons: ${a}-${b} ends before it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Balloons: enter at least one balloon.');
    if (out.length > MAX) throw new Error(`Balloons: enter at most ${MAX} balloons.`);
    return out;
  }

  function build({ points }, L) {
    const AX = L('arrowX', 'arrow_x');   /* the name each language's code uses */
    let a = parse(points);
    const n = a.length;
    const r = recorder(['Sort by right edge', 'Shoot and skip']);
    /* the answer strip shows only what a step carries, so every step carries the running answer */
    const step = o => r.step(o.answer || !(arrows > 0) ? o : { ...o, answer: { label: 'Arrows so far', text: arrows } });
    let sorted = false, arrows = 0, arrowX = null;
    const shots = [];                   /* x of every arrow so far */
    const hitBy = {};                   /* balloon index -> x of the arrow that burst it */

    /* i = balloon being read; o.tone = its tone; o.cmp = true tints the newest arrow amber (it is being compared) */
    const views = (i, o = {}) => {
      const cells = [], marks = {}, rowLabels = [];
      const pad = t => t.padStart(10).replace(/ /g, ' ');
      a.forEach((b, k) => {
        rowLabels.push(pad(k + ': ' + tag(b)));
        const tone = k === i ? (o.tone || 'cur') : k in hitBy ? 'done' : undefined;
        cells.push(COLS.map((_, c) => {
          const on = c >= b[0] && c <= b[1];
          if (on && tone) marks[k + ',' + c] = tone;
          if (on && k in hitBy && c === hitBy[k]) return '↑';
          return on && !tone ? '•' : '';
        }));
      });
      rowLabels.push(pad('arrows'));
      cells.push(COLS.map((_, c) => (shots.includes(c) ? '↑' : '')));
      shots.forEach((x, k) => { marks[n + ',' + x] = o.cmp && k === shots.length - 1 ? 'read' : 'match'; });
      return [
        { type: 'grid', label: sorted ? 'balloons, sorted by right edge (each row is one balloon)' : 'balloons, as given (each row is one balloon)', cells, marks, rowLabels, colLabels: COLS },
        { type: 'vars', items: { i: i ?? '–', balloon: i != null && i < n ? show(a[i]) : '–', [AX]: arrowX ?? '–', arrows }, hot: o.hot || [] },
      ];
    };

    step({
      phase: 0, lines: [1], views: views(null),
      html: `<p><b>Goal:</b> ${n} balloon${n === 1 ? ' hangs' : 's hang'} on a wall. Each one covers a stretch of positions from a start to an end, both included: ${a.map(show).join(', ')}. An arrow shot straight up at position x bursts every balloon that covers x. What is the smallest number of arrows that bursts them all?</p>`
        + `<p><b>The plan:</b> trying every set of shooting positions is far too slow. The trick: sort the balloons by where they <i>end</i>. The balloon that ends first has to be burst by some arrow, and the best place for that arrow is the balloon's right edge, because that is the spot most likely to pass through later balloons too.</p>`,
    });
    step({
      lines: [1], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the grid is one balloon, drawn as a bar over the positions 0 to ${T}; the row label gives its place in the list and its [start,end]. The bottom row, <code>arrows</code>, will show an ↑ at each position where an arrow is shot, and the same ↑ appears inside every balloon that arrow bursts. The chips show <code>i</code> (the balloon being read), that balloon, <code>${AX}</code> (where the newest arrow was shot) and <code>arrows</code> (how many were shot).</p>`,
    });

    const before = a.map(tag).join(' ');
    a = a.slice().sort((x, y) => x[1] - y[1]);
    sorted = true;
    step({
      lines: [2, 3], views: views(null),
      html: `<p>Sort the balloons by their right edge. ${L('<code>(a, b) -&gt; Integer.compare(a[1], b[1])</code> is a small rule handed to <code>sort</code>: "to order two balloons a and b, compare their end numbers". (<code>a[1]</code> is the end; <code>a[0]</code> is the start.)', '<code>key=lambda p: p[1]</code> is a small rule handed to <code>sort</code>: "order the balloons by this number, taken from each balloon p". (<code>p[1]</code> is the end; <code>p[0]</code> is the start.)')}</p>`
        + `<p>${a.map(tag).join(' ') === before ? 'They were already in that order.' : `The rows are now: ${a.map(show).join(', ')}.`} From here on, a balloon lower in the grid never ends before one above it.</p>`,
    });

    arrows = 1; arrowX = a[0][1]; shots.push(arrowX); hitBy[0] = arrowX;
    step({
      phase: 1, lines: [4, 5], views: views(0, { hot: ['arrows', AX] }), answer: { label: 'Arrows so far', text: arrows },
      html: `<p>Balloon 0, ${show(a[0])}, ends first, and some arrow has to burst it. Shoot the first arrow at its right edge.</p><div class="calc">${AX} = points[0][1] = <b>${arrowX}</b>, arrows = <b>1</b></div>`
        + `<p>Why the right edge? Every other balloon ends at ${arrowX} or later. So any balloon that overlaps balloon 0 at all also covers position ${arrowX}. No other spot inside balloon 0 could burst more.</p>`,
    });

    let saidHit = false, saidMiss = false;
    for (let i = 1; i < n; i++) {
      const b = a[i];
      if (b[0] > arrowX) {
        const old = arrowX;
        arrows++; arrowX = b[1]; shots.push(arrowX); hitBy[i] = arrowX;
        step({
          lines: [6, 7, 8, 9], views: views(i, { hot: ['i', 'balloon', AX, 'arrows'] }), answer: { label: 'Arrows so far', text: arrows },
          html: `<p>Balloon ${i} is ${show(b)}. Does the arrow at ${old} pass through it? It does only if the balloon starts at or before ${old}.</p>`
            + `<div class="calc">points[${i}][0] &gt; ${AX} → ${b[0]} &gt; ${old} → <b>yes, it starts after the arrow</b></div>`
            + `<p><span class="no">The arrow at ${old} misses it.</span> ${saidMiss ? '' : `No earlier arrow can help either: they were all shot further left. `}A new arrow is needed, again at the right edge of the balloon it is shot for.</p>`
            + `<div class="calc">arrows = ${arrows - 1} + 1 = <b>${arrows}</b>, ${AX} = <b>${arrowX}</b></div>`,
        });
        saidMiss = true;
      } else {
        hitBy[i] = arrowX;
        step({
          lines: [6, 7], views: views(i, { tone: 'cur', cmp: true, hot: ['i', 'balloon'] }),
          html: `<p>Balloon ${i} is ${show(b)}. Does the arrow at ${arrowX} pass through it?</p>`
            + `<div class="calc">points[${i}][0] &gt; ${AX} → ${b[0]} &gt; ${arrowX} → <b>no</b></div>`
            + `<p><span class="eq">It starts at ${b[0]}, at or before the arrow${b[0] === arrowX ? ' (touching the edge counts)' : ''}, so the arrow at ${arrowX} bursts it too.</span> ${saidHit ? 'No new arrow.' : `Its end does not need checking: the balloons are sorted by end, so it ends at ${arrowX} or later, and the arrow is inside it. No new arrow.`}</p>`,
        });
        saidHit = true;
      }
    }

    step({
      lines: [12], views: views(null), done: true, answer: { label: 'Arrows needed', text: arrows },
      html: `<p><span class="eq">Every balloon is burst. ${arrows} arrow${arrows === 1 ? '' : 's'}, shot at position${arrows === 1 ? '' : 's'} ${shots.join(', ')}.</span></p>`
        + `<p><b>Why the greedy choice is safe:</b> the balloon that ends first must be hit somewhere, and every balloon overlapping it reaches its right edge, so shooting there bursts at least as many as any other spot. And the balloons that forced a new arrow do not overlap one another at all, so no plan can use fewer than ${arrows}.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'minimum-number-of-arrows-to-burst-balloons',
    category: 'Greedy',
    title: 'Minimum Number of Arrows to Burst Balloons',
    subtitle: 'Sort by right edge, shoot at the edge, skip what it bursts',
    goal: 'Find the fewest upward arrows that burst every balloon on the wall.',
    complexity: 'O(n log n) time · O(1) space',
    idea: 'Each balloon covers a range of positions; one arrow bursts every balloon covering its position. Trying sets of positions is exponential. Sort by right edge and shoot at the right edge of the first balloon still whole: every balloon overlapping it reaches that edge. Then skip all balloons that start at or before the arrow.',
    insight: both(...[['arrowX', 'arrows++'], ['arrow_x', 'arrows += 1']].map(([x, inc]) => `<span class="k">sorted by end; ${x} = right edge of the balloon the newest arrow was shot for</span>
start &lt;= ${x}   <span class="k">→ already burst by that arrow</span>
start &gt;  ${x}   <span class="k">→ new arrow: ${inc}, ${x} = this balloon's end</span>`)),
    code: {
      lang: 'Java',
      lines: [
        'static int findMinArrowShots(int[][] points) {',
        '    Arrays.sort(points,',
        '        (a, b) -> Integer.compare(a[1], b[1]));',
        '    int arrows = 1;',
        '    int arrowX = points[0][1];   // right edge of balloon 0',
        '    for (int i = 1; i < points.length; i++) {',
        '        if (points[i][0] > arrowX) {   // arrow misses it',
        '            arrows++;',
        '            arrowX = points[i][1];',
        '        }',
        '    }',
        '    return arrows;',
        '}',
      ],
    },
    inputs: [
      { id: 'points', label: `Balloons as start-end (up to ${MAX}, numbers 0 to ${T})`, type: 'text', max: 60, min: 1, value: '6-10, 1-5, 0-3, 4-8, 9-11' },
    ],
    presets: [
      { label: 'classic', values: { points: '6-10, 1-5, 0-3, 4-8, 9-11' } },
      { label: 'touching edges', values: { points: '1-2, 2-3, 3-4, 4-5' } },
      { label: 'one arrow for all', values: { points: '0-11, 2-9, 4-6, 5-7' } },
      { label: 'nothing overlaps', values: { points: '0-1, 3-4, 6-7, 9-10' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the balloon being read' },
      { tone: 'read', label: 'comparing: the newest arrow, checked against the balloon' },
      { tone: 'match', label: 'accepted: an arrow of the answer' },
      { tone: 'done', label: 'finished: a burst balloon (↑ = the arrow that burst it)' },
      { label: '• = not read yet' },
    ],
    answerHint: 'No arrow shot yet',
    openAt: 4,
    build,
  });
})();
