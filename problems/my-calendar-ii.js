/* My Calendar II (design). Double bookings are allowed, triple bookings are not. Two lists: every accepted
   booking, and every stretch that is already booked twice. A request that touches a twice-booked stretch is refused.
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
      if (!m) throw new Error('Calls: write each one as start-end, for example 2-6, 4-8.');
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
  function timeline(label, rows, empty) {
    const cells = [], marks = {}, rowLabels = [];
    (rows.length ? rows : [{ name: empty }]).forEach((row, r) => {
      rowLabels.push((row.iv ? (row.name ? row.name + ' ' : '') + tag(row.iv) : row.name).padStart(11).replace(/ /g, ' '));
      cells.push(COLS.map((_, c) => {
        const on = row.iv && c >= row.iv[0] && c < row.iv[1];
        if (on && row.tone) marks[r + ',' + c] = row.tone;
        return on && !row.tone ? '•' : '';
      }));
    });
    return { type: 'grid', label, cells, marks, rowLabels, colLabels: COLS };
  }

  function build({ calls }, L) {
    const B = v => L(String(v), v ? 'True' : 'False');      /* a boolean as this language writes it */
    const bks = L('bookings', 'self.bookings'), ovs = L('overlaps', 'self.overlaps'), AND = L('&amp;&amp;', 'and');
    const a = parse(calls), n = a.length;
    const r = recorder(['book() calls']);
    const state = a.map(() => null);      /* null = not called yet, 'match' = accepted, 'dim' = was refused */
    const ret = [];
    const bookings = [];                  /* indices of accepted calls */
    const overlaps = [];                  /* [from, to) stretches booked twice */

    /* o.b = booking row being compared, o.ov = overlap row being compared, o.ovTone its tone, o.newOv = row just added */
    const views = (k, o = {}) => {
      const rm = {};
      ret.forEach((v, j) => { rm[j] = v ? 'match' : 'bad'; });
      return [
        timeline('every book() call, in order: one row each', a.map((iv, j) => ({
          name: '#' + (j + 1), iv, tone: j === k ? (o.tone || 'cur') : j === o.b ? 'read' : state[j] || undefined,
        }))),
        timeline(ovs + ': stretches that are already booked twice', overlaps.map((iv, j) => ({
          name: '', iv, tone: j === o.ov ? (o.ovTone || 'read') : j === o.newOv ? 'cur' : 'path',
        })), '(none)'),
        { type: 'vars', items: [['start', k != null ? a[k][0] : '–'], ['end', k != null ? a[k][1] : '–'], ['comparing with', o.b != null ? `b = ${show(a[o.b])}` : o.ov != null ? `o = ${show(overlaps[o.ov])}` : '–']], hot: o.hot || [] },
        { type: 'array', label: 'what each call returned', items: ret.map(B), marks: rm, emptyText: '(no call yet)' },
      ];
    };
    const ans = () => ({ label: 'Returned so far', text: ret.length ? ret.map(B).join(', ') : '–' });

    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> build a calendar with one method, <code>book(start, end)</code>. An event runs from <code>start</code> up to, but not including, <code>end</code>. Two events may share time (a double booking), but <b>three</b> may never share the same moment. A request that would cause a triple booking is refused with <code>${B(false)}</code>. This run makes ${n} call${n === 1 ? '' : 's'}: ${a.map(show).join(', ')}.</p>`
        + `<p><b>The plan:</b> counting, for every moment, how many events cover it is slow. Instead keep a second list of the stretches that are already booked twice. A new request causes a triple booking exactly when it touches one of those stretches, so that list is all that has to be checked.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> each row of the top grid is one <code>book</code> call, numbered in the order it is made. Column 3 is the hour from 3 to 4, so [1, 3) fills columns 1 and 2. Rows turn green once accepted (the list <code>${bks}</code>) and fade if refused. The second grid is the list <code>${ovs}</code>${L('', ' (<code>self</code> is the calendar object itself, so both lists belong to it)')}: one purple row for every stretch booked twice. The chips show the request and what it is being compared with; the bottom row collects what each call returned.</p>`,
    });

    let missO = 0, missB = 0, saidTest = false, saidPiece = false, saidWhyFirst = false, saidEmpty = false;
    for (let k = 0; k < n; k++) {
      const [s, e] = a[k];
      let intro = `<p>Call ${k + 1}: <code>book(${s}, ${e})</code>.</p>`;
      const test = (x, nameLo, nameHi) => {
        const p1 = s < x[1], p2 = x[0] < e;
        return { hit: p1 && p2, p1, p2, calc: `<div class="calc">start &lt; ${nameHi} ${AND} ${nameLo} &lt; end → ${s} &lt; ${x[1]} ${AND} ${x[0]} &lt; ${e} → ${B(p1)} ${AND} ${B(p2)} → <b>${B(p1 && p2)}</b></div>` };
      };
      const testNote = () => {
        if (saidTest) return '';
        saidTest = true;
        return `<p>The test asks two questions: does the request start before the other one ends, and does the other one start before the request ends? Only if <b>both</b> are true${L(' (<code>&amp;&amp;</code> means "and")', '')} do the two share time. The end is not included, so events that only touch do not overlap.</p>`;
      };
      const apart = (x, t) => !t.p1 ? `The request starts at ${s}, and ${show(x)} is over by ${x[1]}, so they share no time.` : `The request ends at ${e}, and ${show(x)} does not start until ${x[0]}, so they share no time.`;

      /* loop 1: would this be a third booking somewhere? */
      let refused = false;
      for (let q = 0; q < overlaps.length; q++) {
        const o = overlaps[q], t = test(o, 'o[0]', 'o[1]');
        const lead = (q === 0 ? intro + `<p>First loop: would this request put a third event on a stretch that is already booked twice? ` : '<p>') + `Compare the request ${show(a[k])} with the twice-booked stretch <code>o</code> = ${show(o)}.</p>`;
        if (t.hit) {
          refused = true; ret.push(false);
          r.step({
            lines: q === 0 ? [5, 6, 7, 8] : [6, 7, 8], views: views(k, { tone: 'bad', ov: q, ovTone: 'bad', hot: ['start', 'end', 'comparing with'] }),
            answer: ans(),
            html: `${lead}${t.calc}${testNote()}<p><span class="no">From ${Math.max(s, o[0])} to ${Math.min(e, o[1])} two events are already booked, and this would be the third.</span> The call returns <code>${B(false)}</code> at once; neither list is changed.</p>`,
          });
          state[k] = 'dim';
          break;
        }
        missO++;
        r.step({
          routine: missO > 2 && q > 0, recap: `${show(a[k])} does not touch the twice-booked stretch ${show(o)}`,
          lines: q === 0 ? [5, 6, 7] : [6, 7], views: views(k, { ov: q, hot: ['start', 'end', 'comparing with'] }),
          answer: ans(),
          html: `${lead}${t.calc}${testNote()}<p>${apart(o, t)} ${q === overlaps.length - 1 ? `No twice-booked stretch is touched, so the request is safe to accept.` : 'On to the next stretch.'}</p>`,
        });
      }
      if (refused) continue;
      const loop1Shown = overlaps.length > 0;
      if (!loop1Shown) {
        intro += `<p>The list <code>${ovs}</code> is empty, so the first loop has nothing to check: ${saidEmpty ? 'a triple booking is impossible' : 'with no stretch booked twice, a triple booking is impossible'}.</p>`;
        saidEmpty = true;
      }

      /* loop 2: record the new double bookings this request creates */
      if (!bookings.length) {
        state[k] = 'match'; bookings.push(k); ret.push(true);
        r.step({
          lines: [5, 6, 11, 18, 19], views: views(k, { tone: 'match', hot: ['start', 'end'] }),
          answer: ans(),
          html: `${intro}<p>The list <code>${bks}</code> is empty too, so the second loop also has nothing to do. <span class="eq">The event ${show(a[k])} is added to <code>${bks}</code> and the call returns <code>${B(true)}</code>.</span></p>`
            + `<p>${L('<code>new int[]{start, end}</code> makes a tiny array', '<code>[start, end]</code> makes a tiny list')} holding the two numbers; that is how one event is stored.</p>`,
        });
        continue;
      }
      const made = [];
      for (let q = 0; q < bookings.length; q++) {
        const j = bookings[q], b = a[j], t = test(b, 'b[0]', 'b[1]');
        const firstOfCall = q === 0 && !loop1Shown;
        const lead = (firstOfCall ? intro : '')
          + `<p>${q === 0 ? `Second loop: the request will be accepted${saidWhyFirst ? '' : ', but it may create new double bookings, and those must be remembered for later calls'}. ` : ''}Compare ${show(a[k])} with the accepted booking <code>b</code> = ${show(b)}.</p>`;
        if (q === 0) saidWhyFirst = true;
        if (t.hit) {
          const piece = [Math.max(s, b[0]), Math.min(e, b[1])];
          overlaps.push(piece); made.push(piece);
          r.step({
            lines: firstOfCall ? [5, 6, 11, 12, 13, 14, 15] : [11, 12, 13, 14, 15], views: views(k, { b: j, newOv: overlaps.length - 1, hot: ['start', 'end', 'comparing with'] }),
            answer: ans(),
            html: `${lead}${t.calc}${testNote()}<p>They share time. The shared part starts at the later of the two starts and stops at the earlier of the two ends:</p>`
              + `<div class="calc">${L('from', 'overlap_from')} = max(${s}, ${b[0]}) = <b>${piece[0]}</b>    ${L('to', 'overlap_to')} = min(${e}, ${b[1]}) = <b>${piece[1]}</b></div>`
              + `<p>${show(piece)} is now booked twice, so it joins <code>${ovs}</code>.${saidPiece ? '' : ' Any later request that touches it will be refused.'}</p>`,
          });
          saidPiece = true;
        } else {
          missB++;
          r.step({
            routine: missB > 2 && q > 0, recap: `${show(a[k])} shares no time with booking ${show(b)}`,
            lines: firstOfCall ? [5, 6, 11, 12] : [11, 12], views: views(k, { b: j, hot: ['start', 'end', 'comparing with'] }),
            answer: ans(),
            html: `${lead}${t.calc}${testNote()}<p>${apart(b, t)} Nothing is added to <code>${ovs}</code>.</p>`,
          });
        }
      }
      state[k] = 'match'; bookings.push(k); ret.push(true);
      r.step({
        lines: [18, 19], views: views(k, { tone: 'match' }),
        answer: ans(),
        html: `<p>Every accepted booking has been compared with ${show(a[k])}. ${made.length ? `It created ${made.length === 1 ? 'one new twice-booked stretch' : `${made.length} new twice-booked stretches`}: ${made.map(show).join(', ')}.` : 'It overlaps none of them, so no new double booking exists.'} <span class="eq">The event is added to <code>${bks}</code> and the call returns <code>${B(true)}</code>.</span></p>`,
      });
    }

    const ok = ret.filter(Boolean).length;
    r.step({
      lines: [1, 2, 3], views: views(null), done: true,
      answer: { label: 'Returned', text: ret.map(B).join(', ') },
      html: `<p><span class="eq">All ${n} call${n === 1 ? ' is' : 's are'} done. They returned ${ret.map(B).join(', ')}: ${ok} accepted (green)${n - ok ? `, ${n - ok} refused (faded)` : ''}.</span></p>`
        + `<p>This is correct because <code>${ovs}</code> always holds exactly the time covered by two accepted events, so a request reaches a third booking only by touching one of its stretches, and those requests are the ones refused.</p>`,
    });
    return r.finish();
  }

  const insight = (ovs, bks, no, yes) => `<span class="k">${ovs} = every stretch covered by two accepted events</span>
request touches an overlap   <span class="k">→ triple booking: return ${no}</span>
request touches a booking b  <span class="k">→ ${ovs} gets the shared part</span>
<span class="k">then store the request in ${bks}, return ${yes}</span>`;

  AlgoLab.register({
    id: 'my-calendar-ii',
    category: 'Intervals',
    title: 'My Calendar II',
    subtitle: 'Double bookings are fine, triple bookings are refused',
    goal: 'Build a calendar that allows two events to overlap but never three.',
    complexity: 'O(n) time per call · O(n) space',
    idea: 'Design a calendar whose <code>book(start, end)</code> adds an event unless it would make three events share a moment. Counting the events over every moment is slow. Keep two lists: all accepted <b>bookings</b>, and the <b>overlaps</b>, the stretches already booked twice. A request that touches an overlap would be a third booking, so it is refused; otherwise its shared parts with earlier bookings become new overlaps.',
    insight: both(insight('overlaps', 'bookings', 'false', 'true'), insight('self.overlaps', 'self.bookings', 'False', 'True')),
    code: {
      lang: 'Java',
      lines: [
        'class MyCalendarTwo {',
        '    List<int[]> bookings = new ArrayList<>();',
        '    List<int[]> overlaps = new ArrayList<>();',
        '',
        '    boolean book(int start, int end) {',
        '        for (int[] o : overlaps) {',
        '            if (start < o[1] && o[0] < end) {',
        '                return false;  // would be a triple booking',
        '            }',
        '        }',
        '        for (int[] b : bookings) {',
        '            if (start < b[1] && b[0] < end) {',
        '                int from = Math.max(start, b[0]);',
        '                int to = Math.min(end, b[1]);',
        '                overlaps.add(new int[]{from, to});',
        '            }',
        '        }',
        '        bookings.add(new int[]{start, end});',
        '        return true;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'calls', label: `book() calls as start-end (up to ${MAX}, times 0 to ${T})`, type: 'text', max: 60, min: 3, value: '1-4, 6-9, 3-7, 2-5, 4-6, 9-12' },
    ],
    presets: [
      { label: 'classic', values: { calls: '1-4, 6-9, 3-7, 2-5, 4-6, 9-12' } },
      { label: 'same slot three times', values: { calls: '2-6, 2-6, 2-6, 6-9' } },
      { label: 'nothing ever overlaps', values: { calls: '0-3, 3-6, 6-9' } },
      { label: 'single call', values: { calls: '4-8' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the request being booked, or an overlap just recorded' },
      { tone: 'read', label: 'comparing: the booking or overlap being tested' },
      { tone: 'match', label: both('accepted: in bookings, returned true', 'accepted: in self.bookings, returned True') },
      { tone: 'bad', label: 'rejected: would be a triple booking' },
      { tone: 'path', label: 'remembered: stretches already booked twice' },
      { tone: 'dim', label: 'ruled out: a refused request, not stored' },
      { label: '• = not called yet' },
    ],
    answerHint: both('One true or false per book() call.', 'One True or False per book() call.'),
    openAt: 5,
    build,
  });
})();
