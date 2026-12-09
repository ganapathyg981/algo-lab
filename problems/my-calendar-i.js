/* My Calendar I (design). book(start, end) is accepted only if it overlaps no event already in the calendar.
   Each call is a row of a grid whose columns are hours, which reads as a timeline. */
(function () {
  const { recorder, both } = AlgoLab;
  const T = 12, MAX = 6;   /* 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]})`;
  const tag = iv => `[${iv[0]},${iv[1]})`;        /* compact, never wraps: used as the row label */

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Calls: write each one as start-end, for example 2-5, 4-7.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Calls: keep every time between 0 and ${T}.`);
      if (a >= b) throw new Error(`Calls: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Calls: enter at least one call.');
    if (out.length > MAX) throw new Error(`Calls: enter at most ${MAX} calls.`);
    return out;
  }

  /* rows: [{ name, iv, tone }]. Column c is the hour from c to c+1, so [1, 3) fills columns 1 and 2. */
  function timeline(label, rows) {
    const cells = [], marks = {}, rowLabels = [];
    rows.forEach((row, r) => {
      rowLabels.push((row.name + ' ' + tag(row.iv)).padStart(11).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ calls }, L) {
    const B = v => L(String(v), v ? 'True' : 'False');      /* a boolean as this language writes it */
    const bk = L('booked', 'self.booked'), AND = L('&amp;&amp;', 'and');
    const a = parse(calls), n = a.length;
    const r = recorder(['book() calls']);
    const state = a.map(() => null);      /* null = not called yet, 'match' = in the calendar, 'dim' = was rejected */
    const ret = [];
    const booked = [];                    /* indices of accepted calls, in the order they were added */

    const views = (k, o = {}) => {
      const rm = {};
      ret.forEach((v, j) => { rm[j] = v ? 'match' : 'bad'; });
      return [
        timeline('every book() call, in order: one row each', a.map((iv, j) => ({
          name: '#' + (j + 1), iv, tone: j === k ? (o.tone || 'cur') : j === o.cmp ? 'read' : state[j] || undefined,
        }))),
        { type: 'vars', items: [['start', k != null ? a[k][0] : '–'], ['end', k != null ? a[k][1] : '–'], ['b', o.cmp != null ? show(a[o.cmp]) : '–'], [bk, booked.length ? booked.map(j => show(a[j])).join(' ') : 'empty']], hot: o.hot || [] },
        { type: 'array', label: 'what each call returned', items: ret.map(B), marks: rm, emptyText: '(no call yet)' },
      ];
    };

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> build a calendar with one method, <code>book(start, end)</code>. An event runs from <code>start</code> up to, but not including, <code>end</code>. A booking is accepted (<code>${B(true)}</code>) only if it shares no time with an event already in the calendar; otherwise the calendar is left alone and the answer is <code>${B(false)}</code>. This run makes ${n} call${n === 1 ? '' : 's'}: ${a.map(show).join(', ')}.</p>`
        + `<p><b>The plan:</b> keep every accepted event in a list. For a new request, compare it with each stored event. Two events clash exactly when each one starts before the other ends, so one small test per stored event is enough.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the grid is one <code>book</code> call, numbered in the order it is made, drawn over the hours 0 to ${T}. Column 3 is the hour from 3 to 4, so [1, 3) fills columns 1 and 2; the round bracket is a reminder that the end itself is not included. Rows turn green once they are in the calendar and fade if they were refused. The chips show the request (<code>start</code>, <code>end</code>), the stored event <code>b</code> it is being compared with, and the list <code>${bk}</code>${L('', ' (<code>self</code> is the calendar object itself, so <code>self.booked</code> is its own list)')}. The bottom row collects what each call returned.</p>`,
    });

    let misses = 0, saidTest = false, saidTouch = false, saidAdd = false;
    for (let k = 0; k < n; k++) {
      const [s, e] = a[k];
      const intro = `<p>Call ${k + 1}: <code>book(${s}, ${e})</code>.</p>`;
      if (!booked.length) {
        state[k] = 'match'; booked.push(k); ret.push(true);
        r.step({
          lines: [4, 5, 10, 11], views: views(k, { tone: 'match', hot: ['start', 'end', bk] }),
          answer: { label: 'Returned so far', text: ret.map(B).join(', ') },
          html: `${intro}<p>The calendar is empty, so the loop over <code>${bk}</code> has nothing to check and nothing can clash. <span class="eq">The event ${show(a[k])} is added to the list and the call returns <code>${B(true)}</code>.</span></p>`
            + `<p>${L('<code>new int[]{start, end}</code> makes a tiny array', '<code>[start, end]</code> makes a tiny list')} holding the two numbers; that is how one event is stored.</p>`,
        });
        continue;
      }
      let clash = false;
      for (let q = 0; q < booked.length; q++) {
        const j = booked[q], [bs, be] = a[j];
        const p1 = s < be, p2 = bs < e, hit = p1 && p2;
        const calc = `<div class="calc">start &lt; b[1] ${AND} b[0] &lt; end → ${s} &lt; ${be} ${AND} ${bs} &lt; ${e} → ${B(p1)} ${AND} ${B(p2)} → <b>${B(hit)}</b></div>`;
        const lead = (q === 0 ? intro : '') + `<p>Compare the request ${show(a[k])} with the stored event <code>b</code> = ${show(a[j])}.</p>`;
        const first = !saidTest;
        saidTest = true;
        const explain = first ? `<p>Read the test as two questions: does the request start before <code>b</code> ends, and does <code>b</code> start before the request ends? Only if <b>both</b> are true${L(' (<code>&amp;&amp;</code> means "and")', '')} do the two share some time.</p>` : '';
        if (hit) {
          clash = true; ret.push(false);
          r.step({
            lines: q === 0 ? [4, 5, 6, 7] : [5, 6, 7], views: views(k, { tone: 'bad', cmp: j, hot: ['start', 'end', 'b'] }),
            answer: { label: 'Returned so far', text: ret.map(B).join(', ') },
            html: `${lead}${calc}${explain}<p><span class="no">They overlap from ${Math.max(s, bs)} to ${Math.min(e, be)}, which would be a double booking.</span> The call returns <code>${B(false)}</code> straight away and the calendar is not changed.</p>`,
          });
          state[k] = 'dim';
          break;
        }
        const touch = s === be || bs === e;
        const why = touch
          ? `The request ${s === be ? `starts at ${s}, exactly when <code>b</code> ends` : `ends at ${e}, exactly when <code>b</code> starts`}. ${saidTouch ? 'Touching is not overlapping.' : 'Because the end of an event is not included, touching is not overlapping: one can begin the moment the other finishes. That is why the test uses <code>&lt;</code> and not <code>&lt;=</code>.'}`
          : !p1 ? `The request starts at ${s}, after <code>b</code> has ended at ${be}, so they share no time.` : `The request ends at ${e}, before <code>b</code> starts at ${bs}, so they share no time.`;
        if (touch) saidTouch = true;
        misses++;
        r.step({
          routine: misses > 2 && q > 0 && !first && !(touch && why.includes('Because')),
          recap: `${show(a[k])} does not overlap ${show(a[j])}`,
          lines: q === 0 ? [4, 5, 6] : [5, 6], views: views(k, { cmp: j, hot: ['start', 'end', 'b'] }),
          answer: { label: 'Returned so far', text: ret.length ? ret.map(B).join(', ') : '–' },
          html: `${lead}${calc}${explain}<p>${why} ${q === booked.length - 1 ? 'That was the last stored event.' : 'On to the next stored event.'}</p>`,
        });
      }
      if (clash) continue;
      state[k] = 'match'; booked.push(k); ret.push(true);
      r.step({
        lines: [10, 11], views: views(k, { tone: 'match', hot: [bk] }),
        answer: { label: 'Returned so far', text: ret.map(B).join(', ') },
        html: `<p>The request ${show(a[k])} was compared with ${booked.length === 2 ? 'the one stored event' : `all ${booked.length - 1} stored events`} and clashed with none. <span class="eq">It is added to <code>${bk}</code> and the call returns <code>${B(true)}</code>.</span>${saidAdd ? '' : ' Later calls will be compared with it too.'}</p>`,
      });
      saidAdd = true;
    }

    const ok = ret.filter(Boolean).length;
    r.step({
      lines: [1, 2], views: views(null), done: true,
      answer: { label: 'Returned', text: ret.map(B).join(', ') },
      html: `<p><span class="eq">All ${n} call${n === 1 ? ' is' : 's are'} done. They returned ${ret.map(B).join(', ')}: ${ok} event${ok === 1 ? ' is' : 's are'} in the calendar (green)${n - ok ? ` and ${n - ok} ${n - ok === 1 ? 'was' : 'were'} refused (faded)` : ''}.</span></p>`
        + `<p>This is correct because every request is compared with every event already stored, and it is added only when none of them shares time with it, so no two stored events can ever overlap.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'my-calendar-i',
    category: 'Intervals',
    title: 'My Calendar I',
    subtitle: 'Accept a booking only if it overlaps nothing stored',
    goal: 'Build a calendar that refuses any booking that would overlap an earlier one.',
    complexity: 'O(n) time per call · O(n) space',
    idea: 'Design a calendar whose <code>book(start, end)</code> adds an event unless it would cause a double booking. Keep the accepted events in a list and compare each new request with every one of them. Two half-open events [s1, e1) and [s2, e2) overlap exactly when each starts before the other ends.',
    insight: both(`<span class="k">events are [start, end): the end is not included</span>
start &lt; b.end &amp;&amp; b.start &lt; end   <span class="k">→ overlap: return false</span>
<span class="k">no stored event overlaps → store it, return true</span>`, `<span class="k">events are [start, end): the end is not included</span>
start &lt; b.end and b.start &lt; end   <span class="k">→ overlap: return False</span>
<span class="k">no stored event overlaps → store it, return True</span>`),
    code: {
      lang: 'Java',
      lines: [
        'class MyCalendar {',
        '    List<int[]> booked = new ArrayList<>();',
        '',
        '    boolean book(int start, int end) {',
        '        for (int[] b : booked) {',
        '            if (start < b[1] && b[0] < end) {',
        '                return false;  // overlap',
        '            }',
        '        }',
        '        booked.add(new int[]{start, end});',
        '        return true;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'calls', label: `book() calls as start-end (up to ${MAX}, times 0 to ${T})`, type: 'text', max: 60, min: 3, value: '2-5, 4-7, 5-8, 9-11, 7-10' },
    ],
    presets: [
      { label: 'classic', values: { calls: '2-5, 4-7, 5-8, 9-11, 7-10' } },
      { label: 'back to back, all fit', values: { calls: '6-9, 0-3, 3-6, 9-12' } },
      { label: 'one big event blocks the rest', values: { calls: '1-11, 0-2, 4-6, 10-12, 11-12' } },
      { label: 'single call', values: { calls: '3-7' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the request being booked' },
      { tone: 'read', label: 'comparing: the stored event b' },
      { tone: 'match', label: both('accepted: in the calendar, returned true', 'accepted: in the calendar, returned True') },
      { tone: 'bad', label: both('rejected: overlaps a stored event, returned false', 'rejected: overlaps a stored event, returned False') },
      { tone: 'dim', label: 'ruled out: a refused request, not in the calendar' },
      { label: '• = not called yet' },
    ],
    answerHint: both('One true or false per book() call.', 'One True or False per book() call.'),
    openAt: 3,
    build,
  });
})();
