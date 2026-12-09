/* Detect Squares: store points with their counts; for a query, every stored point that can be the opposite
   (diagonal) corner fixes the other two corners, which are looked up in the count map. Small 0..5 plane. */
(function () {
  const { recorder, both } = AlgoLab;
  const MAX = 5;

  function build({ ops }, L) {
    const CNT = L('count', 'counts');
    const list = ops.map(s => { const [name, x, y] = String(s).trim().split(/\s+/); return { name, x: +x, y: +y }; });
    list.forEach(o => {
      const ok = ['add', 'count'].includes(o.name) && [o.x, o.y].every(v => Number.isInteger(v) && v >= 0 && v <= MAX);
      if (!ok) throw new Error(`Operations must look like "add 1 4" or "count 4 4", with coordinates from 0 to ${MAX}.`);
    });
    const r = recorder(['Operations']);
    const cnt = {};                       /* "x,y" -> how many times that point was added */
    const pts = [];                       /* every added point, duplicates included */
    const out = list.map(() => null);
    const pt = (x, y) => `(${x}, ${y})`;
    const label = o => `${o.name}(${o.x},${o.y})`;
    const cell = (x, y) => (MAX - y) + ',' + x;      /* grid row 0 is the top, so y grows upwards */
    const axis = Array.from({ length: MAX + 1 }, (_, k) => String(k));
    const rowLabels = axis.slice().reverse().map(v => 'y=' + v), colLabels = axis.map(v => 'x=' + v);
    const get = (x, y) => cnt[x + ',' + y] || 0;

    /* o: { q: [px,py] query, gm: grid marks, p: index in pts, pm: tone of pts[p], total, hot } */
    const views = (at, o = {}) => {
      const opMarks = {};
      list.forEach((_, k) => { if (at != null && k < at) opMarks[k] = 'done'; });
      if (at != null && at < list.length) opMarks[at] = 'cur';
      const cells = axis.map((_, row) => axis.map((__, x) => {
        const y = MAX - row, c = get(x, y), isQ = o.q && o.q[0] === x && o.q[1] === y;
        return isQ ? (c ? 'Q ' + c : 'Q') : (c ? String(c) : '');
      }));
      const gm = { ...(o.gm || {}) };
      if (o.q) gm[cell(o.q[0], o.q[1])] = 'cur';
      return [
        { type: 'array', label: 'operations (run left to right)', items: list.map(label), marks: opMarks, showIndex: false },
        { type: 'grid', label: 'the plane: a number = how many points are stored on that spot, Q = the query point', cells, marks: gm, rowLabels, colLabels },
        { type: 'array', label: 'points: every point added, in order, copies included', items: pts.map(p => pt(p[0], p[1])),
          marks: o.p == null ? {} : { [o.p]: o.pm || 'read' }, pointers: { p: o.p ?? null }, showIndex: false, emptyText: '(no points yet)' },
        { type: 'vars', items: { query: o.q ? pt(o.q[0], o.q[1]) : '–', p: o.p == null ? '–' : pt(pts[o.p][0], pts[o.p][1]), total: o.total ?? '–' }, hot: o.hot || [] },
      ];
    };
    const ans = () => ({ label: 'Outputs', slots: out.slice() });

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> build a store of points on a plane that supports two operations and run these ${list.length} on it. <code>add</code> stores a point (the same point may be added several times). <code>count</code> takes a query point and answers: in how many ways can three stored points join it to form a square whose sides run straight across and straight up?</p>`
        + `<p><b>The plan:</b> trying every group of three stored points is far too slow. A square is fixed by two opposite corners, the ends of its diagonal. So for a query, look at each stored point once and ask "could this be the opposite corner?". If yes, the other two corners can only be in two exact spots, and a lookup table says at once how many points sit there.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row lists the operations, the blue one being the one running. The grid is the plane, with x growing to the right and y growing upwards. A number in a cell is how many copies of that point are stored. That is the code's ${L('<code>count</code>, a hash map', '<code>counts</code>, a dictionary (a <code>dict</code>, Python\'s hash map)')}: a lookup table that finds the number stored for a point in one step. The row <code>points</code> is the plain list of every point added, which <code>count</code> walks through with the marker <code>p</code>. The chips show the query point, the point <code>p</code> and the running <code>total</code>.</p>`,
    });

    const seen = { add: 0, count: 0, reject: 0, diag: 0 };
    list.forEach((o, at) => {
      if (o.name === 'add') {
        const key = o.x + ',' + o.y, old = get(o.x, o.y);
        cnt[key] = old + 1;
        pts.push([o.x, o.y]);
        out[at] = '–';
        const k = ++seen.add;
        r.step({
          lines: [5, 6, 7, 8], views: views(at, { gm: { [cell(o.x, o.y)]: 'cur' } }), answer: ans(),
          html: `<p><b>${label(o)}</b>: store the point ${pt(o.x, o.y)}. ${old ? `<span class="rd">This spot already holds ${old} cop${old === 1 ? 'y' : 'ies'}</span>, so its count goes from ${old} to ${old + 1}. Copies matter: each one can be a corner of its own square.` : `The spot was empty, so its count becomes 1.`} The point also joins the end of the list <code>points</code>.</p>`
            + `<div class="calc">${L(`count["${key}"]`, `counts[${pt(o.x, o.y)}]`)} = ${old} + 1 = <b>${old + 1}</b></div>`
            + (k === 1 ? L(`<p>The map needs one key per point, so the code glues x and y into the text "${key}". <code>getOrDefault(key, 0)</code> reads the count stored for that key, or 0 if the key is not in the map yet.</p>`,
              `<p>The dictionary needs one key per point, so the code uses the pair ${pt(o.x, o.y)} as the key. Such a fixed pair is called a tuple. <code>self.counts.get(key, 0)</code> reads the count stored for that key, or 0 if the key is not in the dictionary yet.</p>`) : ''),
        });
        return;
      }

      /* count */
      const px = o.x, py = o.y, q = [px, py];
      let total = 0;
      const firstCount = ++seen.count === 1;
      r.step({
        lines: [11, 12], views: views(at, { q, total, hot: ['query', 'total'] }), answer: ans(),
        html: `<p><b>${label(o)}</b>: the query point Q is ${pt(px, py)}. How many squares have Q as one corner and stored points as the other three? <code>total</code> starts at 0.</p>`
          + (firstCount ? `<p>Each stored point <code>p</code> is tested as the <b>diagonal partner</b> of Q, the corner straight across the square. In a square the diagonal goes exactly as far sideways as it goes up or down, so <code>p</code> qualifies only when those two distances are equal and not zero.</p>` : '')
          + (pts.length ? '' : `<p><span class="rd">Nothing has been stored yet</span>, so there is no point to test.</p>`),
      });

      pts.forEach((p, k) => {
        const [x, y] = p, dx = Math.abs(px - x), dy = Math.abs(py - y);
        const dist = `<div class="calc">dx = |${px} - ${x}| = ${dx},  dy = |${py} - ${y}| = ${dy}</div>`;
        if (dx !== dy || x === px) {
          const same = dx === 0 && dy === 0;
          const c = ++seen.reject;
          r.step({
            routine: c > 2 && !same, recap: `${pt(x, y)} is not diagonal to Q ${pt(px, py)}`,
            lines: [13, 14, 15, 16, 17], views: views(at, { q, p: k, pm: 'bad', gm: same ? {} : { [cell(x, y)]: 'bad' }, total, hot: ['p'] }), answer: ans(),
            html: `<p>Test p = ${pt(x, y)} against Q ${pt(px, py)}. ` + (same
              ? `<span class="no">It is the very same spot as Q</span>: both distances are 0, which would be a "square" of size 0. The test <code>dx == 0</code> skips it.`
              : `<span class="no">Not a diagonal partner</span>: it is ${dx} away sideways but ${dy} away up or down, and a square's diagonal needs these to be equal${dx === 0 || dy === 0 ? ` (p lies straight ${dx === 0 ? 'above or below' : 'left or right of'} Q, so it could only be a side, never the opposite corner)` : ''}.`)
              + ` <code>continue</code> jumps to the next point.</p>` + dist
              + (c === 1 ? `<p><code>${L('Math.abs', 'abs')}</code> gives a distance without its sign, so it does not matter which side of Q the point is on.</p>` : ''),
          });
          return;
        }
        const n1 = get(x, py), n2 = get(px, y), ways = n1 * n2;
        const before = total;
        total += ways;
        const d = ++seen.diag;
        const gm = { [cell(x, y)]: 'read', [cell(x, py)]: n1 ? 'match' : 'bad', [cell(px, y)]: n2 ? 'match' : 'bad' };
        const dupe = pts.slice(0, k).some(e => e[0] === x && e[1] === y);
        r.step({
          lines: [13, 14, 15, 16, 17, 18, 19], views: views(at, { q, p: k, pm: 'read', gm, total, hot: ['p', 'total'] }), answer: ans(),
          html: `<p>Test p = ${pt(x, y)} against Q ${pt(px, py)}. It is ${dx} away sideways (<code>dx</code>) and ${dy} away up or down (<code>dy</code>): <span class="eq">a diagonal partner</span>, for a square of side ${dx}.${dupe ? ` This is another stored copy of ${pt(x, y)}, and each copy counts as its own corner.` : ''}</p>`
            + `<p>The other two corners are now forced: one shares p's x and Q's y, ${pt(x, py)}, the other shares Q's x and p's y, ${pt(px, y)}. Look both up in <code>${CNT}</code>.</p>`
            + `<div class="calc">${CNT}[${pt(x, py)}] = ${n1},  ${CNT}[${pt(px, y)}] = ${n2}<br>total = ${before} + ${n1} × ${n2} = <b>${total}</b></div>`
            + `<p>` + (ways === 0 ? `<span class="no">A corner is missing</span> (the red cell${n1 + n2 === 0 ? 's' : ''}), so this diagonal gives no square: multiplying by 0 adds nothing.`
              : ways === 1 ? `<span class="eq">Both corners are there, so this is 1 square.</span>`
                : `<span class="eq">${ways} squares</span>: any copy of one corner can be paired with any copy of the other, which is why the two counts are multiplied.`)
            + (d === 1 ? ` Multiplying also covers the missing case for free: a count of 0 makes the product 0.` : '') + `</p>`,
        });
      });

      out[at] = String(total);
      r.step({
        lines: [21], views: views(at, { q, total, hot: ['total'] }), answer: ans(),
        html: `<p>${pts.length ? `All ${pts.length} stored point${pts.length === 1 ? ' has' : 's have'} been tested as the diagonal partner of Q ${pt(px, py)}.` : `The list is empty, so the loop body never runs.`} <b>${label(o)}</b> returns <span class="${total ? 'eq' : 'no'}">${total}</span>.</p>`,
      });
    });

    r.step({
      lines: [1], views: views(list.length), done: true, answer: ans(),
      html: `<p>All ${list.length} operations are done, and the outputs are in the answer strip ("–" marks an <code>add</code>, which returns nothing).</p>`
        + `<p>Why counting this way is correct: every square with a corner at the query point has exactly one opposite corner, so walking through the stored points as diagonal partners meets each square once, and ${L('the map', 'the dictionary')} supplies how many copies of the two remaining corners exist.</p>`,
    });
    return r.finish();
  }

  const idea = table => `Points are added one by one, duplicates allowed, and a query asks how many axis-aligned squares (sides straight across and straight up) use the query point plus three stored points. Checking every triple of points is hopeless. Instead treat each stored point as the possible opposite corner: if it is equally far away sideways and vertically, the other two corners are fixed, and ${table} of point counts tells how many copies of each exist.`;
  const insight = cnt => `p is diagonal to Q   <span class="k">when |px - x| == |py - y| and not 0</span>
other corners        <span class="k">(x, py) and (px, y)</span>
total += ${cnt}[(x, py)] × ${cnt}[(px, y)]
<span class="k">duplicates: every copy is a different square</span>`;

  AlgoLab.register({
    id: 'detect-squares',
    category: 'Math & Geometry',
    title: 'Detect Squares',
    subtitle: 'Each diagonal partner fixes the other two corners',
    goal: 'Keep a growing collection of points, and for any query point count the squares it forms with three stored points.',
    complexity: 'add O(1) · count O(n) per query · O(n) space',
    idea: both(idea('a hash map'), idea('a dictionary (Python\'s hash map)')),
    insight: both(insight('count'), insight('counts')),
    code: {
      lang: 'Java',
      lines: [
        'class DetectSquares {',
        '    private Map<String, Integer> count = new HashMap<>();',
        '    private List<int[]> points = new ArrayList<>();',
        '',
        '    public void add(int[] point) {',
        '        String key = point[0] + "," + point[1];',
        '        count.put(key, count.getOrDefault(key, 0) + 1);',
        '        points.add(point);',
        '    }',
        '',
        '    public int count(int[] point) {',
        '        int px = point[0], py = point[1], total = 0;',
        '        for (int[] p : points) {',
        '            int x = p[0], y = p[1];',
        '            int dx = Math.abs(px - x);',
        '            int dy = Math.abs(py - y);',
        '            if (dx != dy || dx == 0) continue;',
        '            total += count.getOrDefault(x + "," + py, 0)',
        '                   * count.getOrDefault(px + "," + y, 0);',
        '        }',
        '        return total;',
        '    }',
        '}',
      ],
    },
    inputs: [],
    presets: [
      { label: 'LeetCode example (scaled down)', values: { ops: ['add 1 4', 'add 4 1', 'add 1 1', 'count 4 4', 'count 5 3', 'add 4 1', 'count 4 4'] } },
      { label: 'two squares around one point', values: { ops: ['add 0 0', 'add 0 2', 'add 2 0', 'add 4 2', 'add 2 4', 'add 4 4', 'count 2 2'] } },
      { label: 'empty store, missing corner', values: { ops: ['count 2 2', 'add 1 1', 'add 1 4', 'count 4 4', 'add 4 1', 'count 4 4', 'count 1 1'] } },
      { label: 'duplicates multiply', values: { ops: ['add 0 0', 'add 0 0', 'add 2 0', 'add 0 2', 'add 0 2', 'count 2 2'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the running operation, a point being added, the query point Q' },
      { tone: 'read', label: 'being checked: the stored point p tested as the opposite corner' },
      { tone: 'match', label: 'accepted: a needed corner that is stored' },
      { tone: 'bad', label: 'rejected: a point that is not a diagonal partner, or a needed corner that is missing' },
      { tone: 'done', label: 'finished: operations already run' },
    ],
    answerHint: 'No operation has run yet',
    openAt: 8,
    build,
  });
})();
