/* Falling Squares: keep a list of landed squares {left, right, top}. A new square rests on the tallest landed
   square it overlaps. O(n²) comparisons, drawn on a grid: columns = x, rows = height. */
(function () {
  const { recorder } = AlgoLab;
  const NAMES = 'ABCDEF';

  function build({ positions }) {
    if (!Array.isArray(positions) || !positions.length || positions.length > 5) throw new Error('Give 1 to 5 squares.');
    positions.forEach(([l, s]) => { if (!(l >= 0 && s >= 1)) throw new Error('Each square needs left >= 0 and side >= 1.'); });
    const n = positions.length;
    /* dry run for the size of the picture */
    const fin = [];
    positions.forEach(([l, s]) => {
      let base = 0;
      fin.forEach(q => { if (q[0] < l + s && l < q[1]) base = Math.max(base, q[2]); });
      fin.push([l, l + s, base + s]);
    });
    const W = Math.max(...fin.map(q => q[1])), H = Math.max(...fin.map(q => q[2]));
    if (W > 10 || H > 9) throw new Error('Keep the picture small: right edges up to 10, total height up to 9.');

    const r = recorder(['Drop the squares']);
    const placed = [];                               /* { name, left, right, top, base } */
    const res = positions.map(() => null);
    let tallest = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const cols = Array.from({ length: W }, (_, c) => String(c));
    const rowLabels = ['new ↓', ...Array.from({ length: H }, (_, k) => String(H - k))];
    const answer = () => (res.some(v => v != null) ? { label: 'Tallest after each drop', slots: res.map(v => (v == null ? null : String(v))) } : undefined);

    /* o.fall = { name, left, right } drawn in the top row; o.tones = { squareName: tone }; o.vars */
    const views = (o = {}) => {
      const cells = Array.from({ length: H + 1 }, () => Array(W).fill('')), marks = {};
      if (o.fall) for (let c = o.fall.left; c < o.fall.right; c++) { cells[0][c] = o.fall.name; marks['0,' + c] = 'cur'; }
      placed.forEach(q => {
        const tone = (o.tones || {})[q.name] || 'done';
        for (let h = q.base + 1; h <= q.top; h++) for (let c = q.left; c < q.right; c++) { const row = 1 + H - h; cells[row][c] = q.name; marks[row + ',' + c] = tone; }
      });
      const lm = {};
      placed.forEach((q, k) => { const t = (o.tones || {})[q.name]; if (t) [0, 1, 2].forEach(c => { lm[k + ',' + c] = t; }); });
      return [
        { type: 'grid', label: 'the stack, seen from the side: columns = x, rows = height', cells, marks, rowLabels, colLabels: cols },
        { type: 'grid', label: 'placed: one entry per landed square', colLabels: ['left', 'right', 'top'],
          rowLabels: placed.length ? placed.map(q => q.name) : ['–'], cells: placed.length ? placed.map(q => [q.left, q.right, q.top]) : [['–', '–', '–']], marks: lm },
        { type: 'vars', items: { square: '–', left: '–', right: '–', base: '–', top: '–', tallest, ...(o.vars || {}) }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> ${n} square${n > 1 ? 's are' : ' is'} dropped one at a time onto a flat line. Each is given as (left edge, side length) and falls straight down until it lands on the ground or on top of a square already there, where it stays. After every drop, report the height of the tallest stack.</p>`
        + `<p><b>The plan:</b> remember every landed square as (left, right, top). A new square comes to rest on the highest top among the landed squares that lie under it, so compare it with each of them and take the largest top. That is a handful of comparisons per square; nothing has to be simulated cell by cell.</p>`,
    });
    r.step({
      lines: [2, 3, 4, 5], views: views(),
      html: `<p><b>Reading the picture:</b> the big grid is the scene from the side. Column 3 is the strip between x = 3 and x = 4, and the number left of a row is the height of that row's top edge. The row <code>new ↓</code> shows which columns the falling square covers. The small table <code>placed</code> is the list the code keeps: one line per landed square (named A, B, C in drop order) with its left edge, right edge and top. The chips show the falling square's <code>left</code> and <code>right</code>, <code>base</code> (the height it will rest on), its <code>top</code>, and <code>tallest</code>.</p>`,
    });

    let saidTouch = false, saidOverlap = false, saidMiss = false;
    positions.forEach(([left, side], i) => {
      const name = NAMES[i], right = left + side;
      let base = 0;
      const fall = { name, left, right };
      const vars = () => ({ square: name, left, right, base, top: '–' });
      r.step({
        lines: [6, 7, 8], answer: answer(), views: views({ fall, vars: vars(), hot: ['square', 'left', 'right', 'base'] }),
        html: `<p><b>Square ${name}:</b> left edge ${left}, side ${side}.</p><div class="calc">right = left + side = ${left} + ${side} = <b>${right}</b></div>`
          + `<p>It covers column${side > 1 ? `s ${left} to ${right - 1}` : ` ${left}`} (blue, top row). <code>base = 0</code> assumes it will fall all the way to the ground; the landed squares may raise that.${placed.length ? '' : ' Nothing has landed yet, so the inner loop has nothing to check.'}</p>`,
      });
      placed.forEach(q => {
        const c1 = q.left < right, c2 = left < q.right, over = c1 && c2;
        const calc = `<div class="calc">q.left &lt; right → ${q.left} &lt; ${right} ${c1 ? '✓' : '✗'},   left &lt; q.right → ${left} &lt; ${q.right} ${c2 ? '✓' : '✗'}</div>`;
        const ask = `<p>Is landed square ${q.name} (amber, x from ${q.left} to ${q.right}) under falling square ${name} (x from ${left} to ${right})?</p>`;
        if (over) {
          const old = base, raised = q.top > base;
          base = Math.max(base, q.top);
          const sc = Math.max(left, q.left), ec = Math.min(right, q.right) - 1;
          r.step({
            lines: [9, 10, 11], routine: !raised && repeat('over-low'), recap: `${name} overlaps ${q.name} (top ${q.top}): base stays ${base}`, answer: answer(),
            views: views({ fall, tones: { [q.name]: 'read' }, vars: vars(), hot: ['base'] }),
            html: ask + calc
              + `<p><span class="eq">Both hold, so they overlap</span>: they share column${sc === ec ? ` ${sc}` : `s ${sc} to ${ec}`}. ${name} cannot fall below the top of ${q.name}, which is ${q.top}.</p>`
              + `<div class="calc">base = max(${old}, ${q.top}) = <b>${base}</b></div>`
              + (!saidOverlap ? `<p>Two stretches overlap exactly when each one starts before the other one ends. That is the two-part test above.</p>` : '')
              + (!raised ? `<p>${q.name} is not higher than what ${name} already rests on, so <code>base</code> stays ${base}.</p>` : ''),
          });
          saidOverlap = true;
        } else {
          const touch = q.right === left || q.left === right;
          const firstTouch = touch && !saidTouch;
          if (touch) saidTouch = true;
          r.step({
            lines: [9, 10], routine: !firstTouch && repeat('miss'), recap: `${name} does not overlap ${q.name}: base stays ${base}`, answer: answer(),
            views: views({ fall, tones: { [q.name]: 'read' }, vars: vars() }),
            html: ask + calc
              + `<p><span class="rd">No overlap</span>: ${touch
                ? `${q.name} ${q.right === left ? `ends at x = ${q.right}, exactly where ${name} starts` : `starts at x = ${q.left}, exactly where ${name} ends`}. Edges that only touch do not count: the square slides past the side of ${q.name}. That is why the test uses <code>&lt;</code> and not <code>&lt;=</code>.`
                : `${q.name} lies entirely to the ${q.right <= left ? 'left' : 'right'} of ${name}, so ${name} falls past it.`} <code>base</code> stays ${base}.</p>`
              + (!saidMiss && !saidOverlap ? `<p>Two stretches overlap exactly when each one starts before the other one ends; here one of the two checks fails.</p>` : ''),
          });
          saidMiss = true;
        }
      });
      const top = base + side, oldTall = tallest;
      placed.push({ name, left, right, top, base });
      tallest = Math.max(tallest, top);
      res[i] = tallest;
      r.step({
        lines: [14, 15, 16, 17], answer: answer(), views: views({ tones: { [name]: 'cur' }, vars: { square: name, left, right, base, top }, hot: ['top', 'tallest'] }),
        html: `<p>${placed.length > 2 ? `Every landed square has been checked. ` : placed.length === 2 ? `The only landed square has been checked. ` : ''}Square ${name} comes to rest at height <code>base</code> = ${base}${base === 0 ? ' (the ground)' : ''}, and its own side adds ${side}.</p>`
          + `<div class="calc">top = base + side = ${base} + ${side} = <b>${top}</b>,   tallest = max(${oldTall}, ${top}) = <b>${tallest}</b></div>`
          + `<p>${name} joins <code>placed</code> as (${left}, ${right}, ${top}), and ${tallest} is written to <code>res</code> as the answer after drop ${i + 1}.${top < tallest ? ` ${name} is lower than the tallest stack, so the answer does not change.` : ''}</p>`,
      });
    });

    const tones = {};
    placed.forEach(q => { if (q.top === tallest) tones[q.name] = 'match'; });
    r.step({
      lines: [19], done: true, views: views({ tones, hot: ['tallest'] }), answer: { label: 'Tallest after each drop', text: `[${res.join(', ')}]` },
      html: `<p><span class="eq">All ${n} square${n > 1 ? 's have' : ' has'} landed. Tallest stack after each drop: [${res.join(', ')}].</span> ${Object.keys(tones).length > 1 ? 'The green squares reach' : 'The green square reaches'} the final height ${tallest}.</p>`
        + `<p>This is correct because a square stops on the highest top among the squares under it, and every landed square was checked. Comparing each square with all earlier ones is about n² checks, which is fine at this size; a segment tree over the x positions answers "highest top in this stretch" faster, but is not needed here.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'falling-squares',
    category: 'Segment Trees',
    title: 'Falling Squares',
    subtitle: 'Each square rests on the tallest landed square under it',
    goal: 'Drop squares one by one and report the height of the tallest stack after each drop.',
    complexity: 'O(n²) time · O(n) space (a segment tree gives O(n log n))',
    idea: 'Squares fall onto a line and stick where they land. Simulating every unit of x is hopeless when coordinates are huge. Instead remember each landed square as (left, right, top). A new square rests on the largest top among the landed squares it overlaps, so its own top is that plus its side. Squares whose edges only touch do not overlap.',
    insight: `<span class="k">overlap  exactly when  q.left &lt; right  and  left &lt; q.right</span>
base = max top of every landed square that overlaps   <span class="k">(0 if none)</span>
top  = base + side
res  = running maximum of top`,
    code: {
      lang: 'Java',
      lines: [
        'static List<Integer> fallingSquares(int[][] positions) {',
        '    // placed: one {left, right, top} per landed square',
        '    List<int[]> placed = new ArrayList<>();',
        '    List<Integer> res = new ArrayList<>();',
        '    int tallest = 0;',
        '    for (int[] p : positions) {',
        '        int left = p[0], side = p[1], right = left + side;',
        '        int base = 0;',
        '        for (int[] q : placed) {',
        '            if (q[0] < right && left < q[1]) {',
        '                base = Math.max(base, q[2]);',
        '            }',
        '        }',
        '        int top = base + side;',
        '        placed.add(new int[]{left, right, top});',
        '        tallest = Math.max(tallest, top);',
        '        res.add(tallest);',
        '    }',
        '    return res;',
        '}',
      ],
    },
    presets: [
      { label: 'classic', values: { positions: [[1, 2], [2, 3], [6, 1]] } },
      { label: 'a bridge across two towers', values: { positions: [[1, 2], [5, 2], [2, 4], [0, 1]] } },
      { label: 'touching edges', values: { positions: [[1, 2], [3, 2]] } },
      { label: 'single square', values: { positions: [[0, 3]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the falling square, and the square that just landed' },
      { tone: 'read', label: 'comparing: the landed square being checked for overlap' },
      { tone: 'match', label: 'accepted: the square that reaches the final tallest height' },
      { tone: 'done', label: 'finished: squares that have landed' },
    ],
    answerHint: 'One height per dropped square',
    openAt: 5,
    build,
  });
})();
