/* My Calendar III (design). Every booking is accepted; book() returns the largest number of events that share
   a moment. A sorted map holds +1 at each start and -1 at each end; adding the changes in time order (a sweep
   line) gives the number of events running, and its peak is the answer.
   Each call is a row of a grid whose columns are times; the map is drawn under them in the same columns. */
(function () {
  const { recorder } = AlgoLab;
  const T = 11, MAX = 5;   /* columns 0..11: 12 columns is what fits the picture pane without scrolling */
  const COLS = Array.from({ length: T + 1 }, (_, c) => String(c));
  const show = iv => `[${iv[0]}, ${iv[1]})`;
  const tag = iv => `[${iv[0]},${iv[1]})`;        /* compact, never wraps: used as the row label */
  const pad = s => s.padStart(11).replace(/ /g, ' ');
  const sign = v => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');

  function parse(s) {
    const out = String(s || '').split(',').filter(Boolean).map(p => {
      const m = /^(\d+)-(\d+)$/.exec(p);
      if (!m) throw new Error('Calls: write each one as start-end, for example 1-6, 3-8.');
      const a = +m[1], b = +m[2];
      if (b > T) throw new Error(`Calls: keep every time between 0 and ${T}.`);
      if (a >= b) throw new Error(`Calls: ${a}-${b} must end after it starts.`);
      return [a, b];
    });
    if (!out.length) throw new Error('Calls: enter at least one call.');
    if (out.length > MAX) throw new Error(`Calls: enter at most ${MAX} calls.`);
    return out;
  }

  function build({ calls }) {
    const a = parse(calls), n = a.length;
    const r = recorder(['book() calls']);
    const diff = new Map();               /* time -> change; read in sorted key order, like a TreeMap */
    const ret = [];
    let called = 0;                       /* calls made so far, including the one in progress */
    let run = {};                         /* time -> running total written during the current sweep */
    const keys = () => [...diff.keys()].sort((x, y) => x - y);

    /* o.put = [times just written], o.at = key under the sweep, o.peak = [times where running equals best] */
    const views = (k, o = {}) => {
      const cells = [], marks = {}, rowLabels = [];
      a.forEach((iv, j) => {
        rowLabels.push(pad('#' + (j + 1) + ' ' + tag(iv)));
        const tone = j === k ? 'cur' : j < called ? 'done' : null;
        cells.push(COLS.map((_, c) => {
          const on = c >= iv[0] && c < iv[1];
          if (on && tone) marks[j + ',' + c] = tone;
          return on && !tone ? '•' : '';
        }));
      });
      rowLabels.push(pad('change'));
      cells.push(COLS.map((_, c) => {
        if (!diff.has(c)) return '';
        if ((o.put || []).includes(c)) marks[n + ',' + c] = 'cur';
        else if (o.at === c) marks[n + ',' + c] = 'read';
        return sign(diff.get(c));
      }));
      rowLabels.push(pad('running'));
      cells.push(COLS.map((_, c) => {
        if (run[c] == null) return '';
        marks[(n + 1) + ',' + c] = (o.peak || []).includes(c) ? 'match' : o.at === c ? 'cur' : 'done';
        return String(run[c]);
      }));
      const rm = {};
      ret.forEach((_, j) => { rm[j] = 'match'; });
      return [
        { type: 'grid', label: 'events (one row per call), then the sorted map diff: row "change" is the value stored at each time, blank = no entry', cells, marks, rowLabels, colLabels: COLS },
        { type: 'vars', items: [['start', k != null ? a[k][0] : '–'], ['end', k != null ? a[k][1] : '–'], ['running', o.running ?? '–'], ['best', o.best ?? '–']], hot: o.hot || [] },
        { type: 'array', label: 'what each call returned', items: ret.slice(), marks: rm, emptyText: '(no call yet)' },
      ];
    };
    const ans = () => ({ label: 'Returned so far', text: ret.length ? ret.join(', ') : '–' });

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> build a calendar with one method, <code>book(start, end)</code>. An event runs from <code>start</code> up to, but not including, <code>end</code>. Every booking is accepted, and each call must return the largest number of events that share a single moment so far. This run makes ${n} call${n === 1 ? '' : 's'}: ${a.map(show).join(', ')}.</p>`
        + `<p><b>The plan:</b> comparing every event with every other does not say how many pile up at one moment. Instead write down only the <b>changes</b>: +1 at the time an event starts, −1 at the time it ends. Walking through those changes in time order while adding them up (a "sweep line") gives the number of events running at each moment; the highest total is the answer.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the top rows are the events, one per call; column 3 is the hour from 3 to 4, so [1, 3) fills columns 1 and 2. The code does not store the events themselves. It stores the row <b>change</b>: the map <code>diff</code>, which holds a number for some times (its "keys") and nothing for the others. A <code>TreeMap</code> is a map that always hands its keys back in sorted order, here left to right. The row <b>running</b> is the total being added up during a sweep. The chips show the request, <code>running</code> and <code>best</code>; the bottom row collects what each call returned.</p>`,
    });

    const seen = { up: 0, down: 0, zero: 0 };
    let saidPut = false, saidOld = false;
    for (let k = 0; k < n; k++) {
      const [s, e] = a[k];
      called = k + 1;
      run = {};
      const had = diff.has(s) || diff.has(e);
      const os = diff.get(s) || 0;
      diff.set(s, os + 1);
      const oe = diff.get(e) || 0;
      diff.set(e, oe - 1);
      r.step({
        lines: [4, 5, 6], views: views(k, { put: [s, e], hot: ['start', 'end'] }),
        answer: ans(),
        html: `<p>Call ${k + 1}: <code>book(${s}, ${e})</code>. Record its two changes in the map.</p>`
          + `<div class="calc">diff[${s}] = ${os} + 1 = <b>${sign(os + 1)}</b>    (one more event from time ${s})</div>`
          + `<div class="calc">diff[${e}] = ${oe} − 1 = <b>${sign(oe - 1)}</b>    (one fewer from time ${e})</div>`
          + (saidPut ? '' : `<p><code>getOrDefault(start, 0)</code> reads the number already stored at that time, or 0 if there is none; <code>put</code> stores the new number.</p>`)
          + (had && !saidOld ? `<p>A time that already had an entry keeps one entry: the new change is added to the old one.</p>` : ''),
      });
      saidPut = true;
      if (had) saidOld = true;

      const ks = keys();
      /* the final best of this call, so the step that reaches it can stay visible */
      let fin = 0, tmp = 0;
      ks.forEach(t => { tmp += diff.get(t); fin = Math.max(fin, tmp); });
      let running = 0, best = 0, reached = false;
      ks.forEach((t, q) => {
        const ch = diff.get(t), was = running, wasBest = best;
        running += ch;
        best = Math.max(best, running);
        run[t] = running;
        const kind = ch > 0 ? 'up' : ch < 0 ? 'down' : 'zero';
        seen[kind]++;
        const decides = !reached && best === fin;
        if (decides) reached = true;
        const routine = q > 0 && seen[kind] > 2 && !decides;
        let why;
        if (kind === 'up') why = `${ch === 1 ? 'An event starts' : `${ch} events start`} at time ${t}, so ${running} ${running === 1 ? 'event is' : 'events are'} running from here.`;
        else if (kind === 'down') why = `${ch === -1 ? 'An event ends' : `${-ch} events end`} at time ${t}, so ${running} ${running === 1 ? 'event is' : 'events are'} still running from here.`;
        else why = `At time ${t} as many events end as start, so the change is 0 and the count stays ${running}.`;
        r.step({
          routine, recap: `time ${t}: running ${was} ${ch < 0 ? '−' : '+'} ${Math.abs(ch)} = ${running}, best ${best}`,
          lines: q === 0 ? [7, 8, 9, 10] : [8, 9, 10],
          views: views(k, { at: t, running, best, hot: best > wasBest ? ['running', 'best'] : ['running'] }),
          answer: ans(),
          html: (q === 0 ? `<p>Now sweep: start with <code>running = 0</code> and <code>best = 0</code>, then visit the entries of <code>diff</code> from the earliest time to the latest${k === 0 ? '. <code>diff.values()</code> hands over the stored changes in that order' : ''}.</p>` : '')
            + `<div class="calc">time ${t}: running = ${was} ${ch < 0 ? '−' : '+'} ${Math.abs(ch)} = <b>${running}</b>    best = max(${wasBest}, ${running}) = <b>${best}</b></div>`
            + `<p>${why} ${best > wasBest ? `<span class="eq">That is the most seen in this sweep: <code>best = ${best}</code>.</span>` : `<code>best</code> stays ${best}.`}</p>`,
        });
      });
      ret.push(best);
      const peak = ks.filter(t => run[t] === best);
      const prev = ret.length > 1 ? ret[ret.length - 2] : 0;
      r.step({
        lines: [12], views: views(k, { running, best, peak, hot: ['best'] }),
        answer: ans(),
        html: `<p>Every entry has been added. <code>running</code> is back to ${running}, because every +1 has its −1. <span class="eq">The call returns <code>best = ${best}</code>.</span></p>`
          + `<p>${best > prev && k > 0 ? `The new event raised the peak from ${prev} to ${best}: ` : ''}The green cell${peak.length === 1 ? '' : 's'} in the row <b>running</b> show${peak.length === 1 ? 's' : ''} where ${best} event${best === 1 ? ' is' : 's are'} running at once, first from time ${peak[0]}${k === 0 ? '' : '; count the rows above that column to check'}.</p>`,
      });
    }

    r.step({
      lines: [1, 2], views: views(null, { running: 0, best: ret[n - 1], peak: keys().filter(t => run[t] === ret[n - 1]) }), done: true,
      answer: { label: 'Returned', text: ret.join(', ') },
      html: `<p><span class="eq">All ${n} call${n === 1 ? ' is' : 's are'} done. They returned ${ret.join(', ')}.</span></p>`
        + `<p>This is correct because the number of events running only changes at a start or an end, so adding the +1 and −1 entries in time order passes through every count that ever occurs, and <code>best</code> keeps the largest.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'my-calendar-iii',
    category: 'Intervals',
    title: 'My Calendar III',
    subtitle: 'A sorted map of +1 and −1, swept in time order',
    goal: 'After each booking, report the largest number of events that share a moment.',
    complexity: 'O(n) time per call (plus O(log n) for the map) · O(n) space',
    idea: 'Every booking is accepted; <code>book</code> must return the highest number of events overlapping at one moment. Instead of comparing events, store only where the count changes: +1 at each start, −1 at each end, in a map that keeps its keys sorted. Adding the changes from left to right gives the number of events running at each time, and the largest total is the answer.',
    insight: `<span class="k">diff: sorted map, time → change in the number of running events</span>
book(start, end)   <span class="k">→ diff[start] += 1, diff[end] -= 1</span>
sweep in key order <span class="k">→ running += change; best = max(best, running)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'class MyCalendarThree {',
        '    TreeMap<Integer, Integer> diff = new TreeMap<>();',
        '',
        '    int book(int start, int end) {',
        '        diff.put(start, diff.getOrDefault(start, 0) + 1);',
        '        diff.put(end, diff.getOrDefault(end, 0) - 1);',
        '        int running = 0, best = 0;',
        '        for (int change : diff.values()) {',
        '            running += change;',
        '            best = Math.max(best, running);',
        '        }',
        '        return best;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'calls', label: `book() calls as start-end (up to ${MAX}, times 0 to ${T})`, type: 'text', max: 60, min: 3, value: '1-5, 7-10, 3-8, 4-6' },
    ],
    presets: [
      { label: 'classic', values: { calls: '1-5, 7-10, 3-8, 4-6' } },
      { label: 'back to back, never more than 1', values: { calls: '0-3, 3-6, 6-9' } },
      { label: 'same slot three times', values: { calls: '2-6, 2-6, 2-6' } },
      { label: 'single call', values: { calls: '4-8' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the event being booked, the entries just written, the total just computed' },
      { tone: 'read', label: 'comparing: the change being added to running' },
      { tone: 'match', label: 'accepted: where running reaches best, and the values returned' },
      { tone: 'done', label: 'finished: events booked earlier, totals already computed' },
      { label: '• = not called yet' },
    ],
    answerHint: 'One number per book() call: the most events at one moment so far.',
    openAt: 14,
    build,
  });
})();
