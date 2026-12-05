/* Range Module: a sorted list of ranges that never overlap. add, query and remove each walk the list once.
   Ranges are drawn as rows of a grid whose columns are the unit cells 0..11 of the number line. */
(function () {
  const { recorder } = AlgoLab;
  const T = 12;                                   /* numbers 0..12, so 12 unit cells: what fits the picture pane */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]})`;
  const tag = iv => `[${iv[0]},${iv[1]})`;
  const pad = s => s.padStart(11).replace(/ /g, ' ');

  /* rows: [{ name, iv: [start, end), tone }]. The end is not included, so [2, 5) fills cells 2, 3 and 4. */
  function timeline(label, rows, emptyText) {
    const cells = [], marks = {}, rowLabels = [];
    (rows.length ? rows : [{ name: emptyText || '(empty)' }]).forEach((row, r) => {
      rowLabels.push(pad(row.iv ? (row.name ? row.name + ' ' : '') + tag(row.iv) : row.name));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ ops }) {
    if (!Array.isArray(ops) || !ops.length || ops.length > 7) throw new Error('Give 1 to 7 operations.');
    ops.forEach(([kind, l, rt]) => {
      if (!['add', 'query', 'remove'].includes(kind)) throw new Error('Operations are add, query or remove.');
      if (!(l >= 0 && l < rt && rt <= T)) throw new Error(`Each range needs 0 <= left < right <= ${T}.`);
    });
    const r = recorder(['Run the operations']);
    let ranges = [];
    const results = ops.filter(o => o[0] === 'query').map(() => null);
    const answer = () => (results.some(v => v != null) ? { label: 'queryRange answers', slots: results.map(v => (v == null ? null : String(v))) } : undefined);
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const said = {};
    const once = key => (said[key] ? false : (said[key] = true));
    const list = l => (l.length ? l.map(show).join(', ') : 'nothing');

    /* o.req = [left, right) of the request, o.tones = tone per index of ranges, o.next = rows of the new list (null = not used) */
    const views = (o = {}) => [
      timeline('req = the request, then ranges: the tracked list, sorted, never overlapping', [
        ...(o.req ? [{ name: 'req', iv: o.req, tone: 'cur' }] : []),
        ...ranges.map((iv, k) => ({ name: k + ':', iv, tone: (o.tones || {})[k] })),
      ], '(nothing tracked)'),
      timeline('next: the new list being built by this operation', o.next || [], o.next ? '(empty)' : '(not used)'),
      { type: 'vars', items: { op: o.op || '–', left: o.req ? o.req[0] : '–', right: o.req ? o.req[1] : '–', at: o.at ?? '–' }, hot: o.hot || [] },
    ];

    const count = k => ops.filter(o => o[0] === k).length;
    r.step({
      lines: [1, 3], views: views(),
      html: `<p><b>Goal:</b> build a tracker for stretches of the number line. <code>addRange</code> starts tracking a stretch, <code>removeRange</code> stops tracking one, and <code>queryRange</code> asks "is <b>every</b> number of this stretch tracked right now?". This run does ${ops.length} operation${ops.length > 1 ? 's' : ''}: ${count('add')} add, ${count('remove')} remove, ${count('query')} query.</p>`
        + `<p><b>The plan:</b> marking every single number is impossible (the real problem goes up to a billion, fractions included). Instead keep a short list of ranges that are sorted and never overlap or touch. Every operation walks that list once and decides, range by range, what happens to it.</p>`,
    });
    r.step({
      lines: [1, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the columns are the number line cut into unit cells: column 3 is the piece from 3 up to 4. A range is written <code>[start, end)</code>: it includes <code>start</code> and stops just before <code>end</code>, so [2, 5) fills columns 2, 3 and 4. The top grid shows the current request in the row <code>req</code> (blue) and below it one row per tracked range in <code>ranges</code>. The bottom grid, <code>next</code>, is the replacement list an add or remove builds. The chips show the operation, its <code>left</code> and <code>right</code>, and <code>at</code>, the position where a new range will be inserted.</p>`,
    });

    let qi = 0;
    ops.forEach(([kind, L0, R0]) => {
      if (kind === 'add') {
        let left = L0, right = R0, at = 0;
        const op = `addRange(${L0}, ${R0})`, next = [], tones = {}, old = ranges.length;
        const v = (o = {}) => views({ op, req: [left, right], tones: { ...tones, ...(o.tones || {}) }, next: next.map(iv => ({ iv, tone: 'match' })), at, hot: o.hot || [] });
        r.step({
          lines: [4, 5, 6], answer: answer(), views: v({ hot: ['op', 'left', 'right'] }),
          html: `<p><b><code>${op}</code>:</b> start tracking ${show([L0, R0])} (blue).</p>`
            + (once('add') ? `<p>The code builds a fresh list <code>next</code> and walks the old ranges in order. Each one either ends before the request (copy it, it stays in front), starts after it (copy it, it stays behind), or touches it. A range that touches is swallowed: the request stretches to cover it, and the range itself is not copied.</p>` : '')
            + (old ? '' : `<p><code>ranges</code> is empty, so the loop has nothing to walk.</p>`),
        });
        ranges.forEach((iv, k) => {
          const name = show(iv);
          if (iv[1] < left) {
            next.push(iv); at++; tones[k] = 'done';
            r.step({
              lines: [7, 8], routine: repeat('a-before'), recap: `${name} ends before the request: copied to next, at = ${at}`, answer: answer(),
              views: v({ tones: { [k]: 'read' }, hot: ['at'] }),
              html: `<p>Range ${name} (amber) ends at ${iv[1]}, before the request starts at ${left}, with a gap between them.</p><div class="calc">r[1] &lt; left → ${iv[1]} &lt; ${left} → <b>entirely before</b></div>`
                + `<p>Copy it to <code>next</code> unchanged. <code>at++</code> counts it: <code>at</code> = ${at} is how many ranges sit in front of the new one, which is the position where the new one will be inserted.</p>`,
            });
          } else if (iv[0] > right) {
            next.push(iv); tones[k] = 'done';
            r.step({
              lines: [7, 9], routine: repeat('a-after'), recap: `${name} starts after the request: copied to next`, answer: answer(),
              views: v({ tones: { [k]: 'read' } }),
              html: `<p>Range ${name} (amber) starts at ${iv[0]}, after the request ends at ${right}, with a gap between them.</p><div class="calc">r[0] &gt; right → ${iv[0]} &gt; ${right} → <b>entirely after</b></div>`
                + `<p>Copy it to <code>next</code> unchanged. <code>at</code> stays ${at}, so the new range will be inserted in front of it.</p>`,
            });
          } else {
            const was = show([left, right]);
            left = Math.min(left, iv[0]); right = Math.max(right, iv[1]);
            tones[k] = 'done';
            const touchOnly = iv[1] === +was.slice(1).split(',')[0] || iv[0] === +was.split(', ')[1].replace(')', '');
            r.step({
              lines: [7, 10, 11, 12], routine: repeat('a-touch'), recap: `${name} touches the request: request grew from ${was} to ${show([left, right])}`, answer: answer(),
              views: v({ tones: { [k]: 'read' }, hot: ['left', 'right'] }),
              html: `<p>Range ${name} (amber) is neither entirely before nor entirely after ${was}: they ${touchOnly ? 'meet end to end, with no gap' : 'overlap'}. Two tracked pieces with no gap between them are really one piece, so the request swallows it.</p>`
                + `<div class="calc">left = min(${was.slice(1).split(',')[0]}, ${iv[0]}) = <b>${left}</b>,  right = max(${was.split(', ')[1].replace(')', '')}, ${iv[1]}) = <b>${right}</b></div>`
                + `<p>The request is now ${show([left, right])}. ${name} is <b>not</b> copied to <code>next</code>: the grown request stands for it.</p>`,
            });
          }
        });
        next.splice(at, 0, [left, right]);
        r.step({
          lines: [15, 16], answer: answer(),
          views: views({ op, req: [left, right], tones: Object.fromEntries(ranges.map((_, k) => [k, 'done'])), next: next.map((iv, k) => ({ iv, tone: k === at ? 'cur' : 'match' })), at, hot: ['at'] }),
          html: `<p>${old ? 'Every old range has been handled.' : ''} Insert ${show([left, right])} into <code>next</code> at position <code>at</code> = ${at} (<code>next.add(at, x)</code> puts <code>x</code> at that position and shifts the rest back), so the list stays sorted.</p>`
            + `<p><code>ranges = next</code>: the bottom list replaces the old one. Tracked now: ${list(next)}.</p>`,
        });
        ranges = next;
        return;
      }

      if (kind === 'query') {
        const op = `queryRange(${L0}, ${R0})`, me = qi++, tones = {};
        let hit = -1;
        r.step({
          lines: [18], answer: answer(), views: views({ op, req: [L0, R0], hot: ['op', 'left', 'right'] }),
          html: `<p><b><code>${op}</code>:</b> is every number of ${show([L0, R0])} (blue) tracked?</p>`
            + (once('query') ? `<p>Because the ranges in the list never touch each other, there is a gap between any two of them. So the request is fully tracked only if <b>one single range</b> contains all of it: it must start at or before <code>left</code> and end at or after <code>right</code>.</p>` : '')
            + (ranges.length ? '' : `<p><code>ranges</code> is empty, so the loop has nothing to check.</p>`),
        });
        for (let k = 0; k < ranges.length && hit < 0; k++) {
          const iv = ranges[k], ok = iv[0] <= L0 && R0 <= iv[1];
          if (ok) {
            hit = k; tones[k] = 'match'; results[me] = true;
            r.step({
              lines: [19, 20], answer: answer(), views: views({ op, req: [L0, R0], tones: { ...tones } }),
              html: `<p>Does ${show(iv)} contain ${show([L0, R0])}?</p><div class="calc">r[0] &lt;= left → ${iv[0]} &lt;= ${L0} ✓,  right &lt;= r[1] → ${R0} &lt;= ${iv[1]} ✓</div>`
                + `<p><span class="eq">Yes: the blue request lies completely under the green range. Return true.</span></p>`,
            });
          } else {
            const why = iv[0] > L0 ? `it starts at ${iv[0]}, after the request's left end ${L0}` : `it ends at ${iv[1]}, before the request's right end ${R0}`;
            r.step({
              lines: [19, 20], routine: repeat('q-miss'), recap: `${show(iv)} does not contain the request`, answer: answer(),
              views: views({ op, req: [L0, R0], tones: { ...tones, [k]: 'read' } }),
              html: `<p>Does ${show(iv)} (amber) contain ${show([L0, R0])}?</p><div class="calc">r[0] &lt;= left → ${iv[0]} &lt;= ${L0} ${iv[0] <= L0 ? '✓' : '✗'},  right &lt;= r[1] → ${R0} &lt;= ${iv[1]} ${R0 <= iv[1] ? '✓' : '✗'}</div>`
                + `<p><span class="rd">No</span>: ${why}. ${k === ranges.length - 1 ? 'That was the last range.' : 'Try the next range.'}</p>`,
            });
            tones[k] = 'dim';
          }
        }
        if (hit < 0) {
          results[me] = false;
          const cov = Array.from({ length: R0 - L0 }, (_, t) => L0 + t).filter(c => !ranges.some(iv => c >= iv[0] && c < iv[1]));
          r.step({
            lines: [21], answer: answer(), views: views({ op, req: [L0, R0], tones }),
            html: `<p><span class="no">No range contains all of ${show([L0, R0])}. Return false.</span> ${ranges.length ? `In the picture, column${cov.length > 1 ? 's' : ''} ${cov.join(', ')} of the request ${cov.length > 1 ? 'have' : 'has'} nothing tracked underneath.` : 'Nothing is tracked at all.'}</p>`,
          });
        }
        return;
      }

      /* remove */
      const op = `removeRange(${L0}, ${R0})`, next = [], tones = {}, old = ranges.length;
      const v = (o = {}) => views({ op, req: [L0, R0], tones: { ...tones, ...(o.tones || {}) }, next: next.map((iv, k) => ({ iv, tone: (o.fresh || []).includes(k) ? 'cur' : 'match' })) });
      r.step({
        lines: [23, 24], answer: answer(), views: views({ op, req: [L0, R0], next: [], hot: ['op', 'left', 'right'] }),
        html: `<p><b><code>${op}</code>:</b> stop tracking ${show([L0, R0])} (blue).</p>`
          + (once('remove') ? `<p>Again the code builds a fresh list <code>next</code>. A range that does not reach into the request is copied unchanged. A range that does reach in is cut: whatever sticks out on the left of the request survives, whatever sticks out on the right survives, and the middle is dropped.</p>` : '')
          + (old ? '' : `<p><code>ranges</code> is empty, so there is nothing to cut.</p>`),
      });
      ranges.forEach((iv, k) => {
        const name = show(iv);
        if (iv[1] <= L0 || iv[0] >= R0) {
          next.push(iv); tones[k] = 'done';
          const before = iv[1] <= L0;
          r.step({
            lines: [25, 26, 27], routine: repeat('r-keep'), recap: `${name} is outside the request: copied to next`, answer: answer(),
            views: v({ tones: { [k]: 'read' }, fresh: [next.length - 1] }),
            html: `<p>Range ${name} (amber) ${before ? `ends at ${iv[1]}, and the request starts at ${L0}` : `starts at ${iv[0]}, and the request ends at ${R0}`}.</p><div class="calc">${before ? `r[1] &lt;= left → ${iv[1]} &lt;= ${L0}` : `r[0] &gt;= right → ${iv[0]} &gt;= ${R0}`} → <b>no shared numbers</b></div>`
              + `<p>Copy it to <code>next</code> unchanged. <code>continue</code> means: skip the rest of the loop body and go on with the next range.${(before ? iv[1] === L0 : iv[0] === R0) ? ` Touching ends share nothing here, because a range stops just before its <code>end</code>.` : ''}</p>`,
          });
          return;
        }
        const fresh = [], parts = [];
        if (iv[0] < L0) { next.push([iv[0], L0]); fresh.push(next.length - 1); parts.push(`the left piece ${show([iv[0], L0])} sticks out before ${L0} and survives`); }
        if (iv[1] > R0) { next.push([R0, iv[1]]); fresh.push(next.length - 1); parts.push(`the right piece ${show([R0, iv[1]])} sticks out after ${R0} and survives`); }
        tones[k] = 'done';
        r.step({
          lines: [25, 26, 29, 30], routine: repeat('r-cut' + fresh.length), recap: `${name} cut by the request: ${fresh.length ? 'kept ' + fresh.map(f => show(next[f])).join(' and ') : 'nothing left'}`, answer: answer(),
          views: v({ tones: { [k]: 'read' }, fresh }),
          html: `<p>Range ${name} (amber) reaches into the request ${show([L0, R0])}, so it cannot be copied whole.</p>`
            + `<div class="calc">r[0] &lt; left → ${iv[0]} &lt; ${L0} → ${iv[0] < L0 ? '<b>yes</b>' : 'no'},   r[1] &gt; right → ${iv[1]} &gt; ${R0} → ${iv[1] > R0 ? '<b>yes</b>' : 'no'}</div>`
            + `<p>${parts.length ? parts.join('; ') + '.' : 'Nothing sticks out on either side: the whole range lies inside the request and is dropped.'}${fresh.length === 2 ? ' One range became two.' : ''}</p>`,
        });
      });
      r.step({
        lines: [32], answer: answer(), views: views({ op, req: [L0, R0], tones: Object.fromEntries(ranges.map((_, k) => [k, 'done'])), next: next.map(iv => ({ iv, tone: 'match' })) }),
        html: `<p><code>ranges = next</code>: the bottom list replaces the old one. Tracked now: ${list(next)}. Nothing under the blue request is left.</p>`,
      });
      ranges = next;
    });

    r.step({
      lines: [1, 3], done: true, views: views(),
      answer: { label: 'queryRange answers', text: results.length ? results.join(', ') : '(no queries)' },
      html: `<p><span class="eq">All ${ops.length} operation${ops.length > 1 ? 's are' : ' is'} finished${results.length ? `; the queries returned ${results.join(', ')}` : ''}.</span> Still tracked: ${list(ranges)}.</p>`
        + `<p>This is correct because the list is always sorted with a gap between neighbours: add merges everything the new range touches, remove keeps only the parts outside the removed stretch, and so a query needs just one range that contains it. Each operation here walks the whole list; a sorted map (Java's <code>TreeMap</code>) or a segment tree finds the affected ranges in about log n steps, which matters only when the list is long.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'range-module',
    category: 'Segment Trees',
    title: 'Range Module',
    subtitle: 'A sorted list of ranges that never overlap',
    goal: 'Track stretches of the number line: add one, remove one, and ask whether a stretch is fully tracked.',
    complexity: 'O(n) per operation with a list · O(log n) with a TreeMap or segment tree',
    idea: 'Track half-open ranges <code>[left, right)</code> with add, remove and query. Marking each number is impossible because the numbers go up to a billion. Keep a sorted list of ranges that never overlap or touch. Adding swallows every range the new one touches; removing cuts ranges and keeps what sticks out; a query is true only if one range contains the whole request.',
    insight: `<span class="k">ranges: sorted, with a gap between neighbours; [start, end) leaves end out</span>
add:    r.end &lt; left → before · r.start &gt; right → after · else swallow
remove: keep [r.start, left) and [right, r.end) when they exist
query:  true if one range has r.start &lt;= left and right &lt;= r.end`,
    code: {
      lang: 'Java',
      lines: [
        'class RangeModule {',
        '    // sorted, never touching; each entry is {start, end}',
        '    List<int[]> ranges = new ArrayList<>();',
        '    void addRange(int left, int right) {',
        '        List<int[]> next = new ArrayList<>();',
        '        int at = 0;',
        '        for (int[] r : ranges) {',
        '            if (r[1] < left) { next.add(r); at++; }',
        '            else if (r[0] > right) next.add(r);',
        '            else {  // touches the request',
        '                left = Math.min(left, r[0]);',
        '                right = Math.max(right, r[1]);',
        '            }',
        '        }',
        '        next.add(at, new int[]{left, right});',
        '        ranges = next;',
        '    }',
        '    boolean queryRange(int left, int right) {',
        '        for (int[] r : ranges)',
        '            if (r[0] <= left && right <= r[1]) return true;',
        '        return false;',
        '    }',
        '    void removeRange(int left, int right) {',
        '        List<int[]> next = new ArrayList<>();',
        '        for (int[] r : ranges) {',
        '            if (r[1] <= left || r[0] >= right) {',
        '                next.add(r); continue;',
        '            }',
        '            if (r[0] < left) next.add(new int[]{r[0], left});',
        '            if (r[1] > right) next.add(new int[]{right, r[1]});',
        '        }',
        '        ranges = next;',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'classic: add, remove, three queries', values: { ops: [['add', 2, 10], ['remove', 5, 7], ['query', 2, 5], ['query', 4, 6], ['query', 7, 8]] } },
      { label: 'add joins neighbours', values: { ops: [['add', 1, 3], ['add', 6, 8], ['add', 3, 6], ['query', 2, 7], ['add', 10, 12], ['query', 7, 11]] } },
      { label: 'remove across several', values: { ops: [['add', 0, 4], ['add', 5, 8], ['add', 9, 12], ['remove', 2, 10], ['query', 0, 2], ['query', 1, 3]] } },
      { label: 'empty module', values: { ops: [['query', 3, 5], ['remove', 1, 4], ['add', 3, 5], ['query', 3, 5]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the request, or a piece just written to next' },
      { tone: 'read', label: 'comparing: the tracked range being checked against the request' },
      { tone: 'match', label: 'accepted: ranges kept in next, or the range that contains a query' },
      { tone: 'done', label: 'finished: old ranges already handled by this operation' },
      { tone: 'dim', label: 'ruled out: a range that does not contain the query' },
      { label: '• = tracked, not looked at yet' },
    ],
    answerHint: 'true or false per queryRange call',
    openAt: 5,
    build,
  });
})();
