/* Open the Lock: breadth-first search over lock combinations (4 wheels, digits 0..9, start "0000").
 * 10,000 combinations cannot be drawn, so the picture shows what the code holds: the combination in hand,
 * the neighbour being built, the queue, the deadends and the counters. Locks come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  const START = '0000';

  function build({ target, deadends }, L) {
    const NX = L('next', 'nxt');
    const SEEN = L('seen.size()', 'len(seen)');
    const valid = s => typeof s === 'string' && /^[0-9]{4}$/.test(s);
    if (!valid(target) || !deadends.every(valid)) throw new Error('A combination has 4 digits, each 0 to 9.');

    const r = recorder(['Set up', 'Search level by level']);
    const dead = new Set(deadends);
    const seen = new Set(deadends);
    const dist = {};                                /* text only: turns at which a combination was first reached */
    let q = [], turns = 0, size = null, found = false, handled = 0;
    const turnsWord = n => `${n} ${n === 1 ? 'turn' : 'turns'}`;
    const blank = ['–', '–', '–', '–'];

    /* One helper draws every step. o: { cur, next, nextTone, i, d, hot } */
    const views = (o = {}) => {
      const curMarks = {}, nextMarks = {}, qm = {}, dm = {};
      if (o.cur) for (let k = 0; k < 4; k++) curMarks[k] = found ? 'match' : 'cur';
      if (o.next) for (let k = 0; k < 4; k++) nextMarks[k] = o.nextTone || 'read';
      /* the queue can grow long: draw the front five, a count, and the back one */
      const long = q.length > 7;
      const items = long ? [...q.slice(0, 5), `… ${q.length - 6} more …`, q[q.length - 1]] : q.slice();
      items.forEach((s, k) => { if (!(long && k === 5)) qm[k] = 'path'; });
      if (o.next && o.nextTone !== 'bad') {
        const k = items.indexOf(o.next);
        if (k >= 0) qm[k] = o.nextTone || 'read';
      }
      deadends.forEach((_, k) => { dm[k] = 'bad'; });
      return [
        { type: 'array', label: 'cur: the combination taken from the queue, one cell per wheel (the number under a cell is the wheel, i)',
          items: o.cur ? [...o.cur] : blank, marks: curMarks, pointers: { i: o.i ?? null }, showIndex: true },
        { type: 'array', label: `${NX}: cur with wheel i turned one notch`,
          items: o.next ? [...o.next] : blank, marks: nextMarks, pointers: { i: o.next ? o.i ?? null : null }, showIndex: true },
        { type: 'array', kind: 'queue', label: `q: ${q.length} ${q.length === 1 ? 'combination' : 'combinations'} reached but not yet handled, oldest at the front`,
          items, marks: qm, showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'deadends: combinations the lock must never show', items: deadends.slice(), marks: dm, showIndex: false, emptyText: '(none)' },
        { type: 'vars', items: { target, turns, 'left in this level': size ?? '–', [SEEN]: seen.size, d: o.d == null ? '–' : o.d }, hot: o.hot || [] },
      ];
    };
    const deadList = deadends.length ? deadends.join(', ') : 'none';

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> a lock has 4 wheels, each showing a digit 0 to 9, and starts at <b>${START}</b>. One turn moves <b>one</b> wheel one notch up or down, and the digits wrap around (after 9 comes 0, before 0 comes 9). Reach the target <b>${target}</b> in as few turns as possible without ever showing a deadend (${deadList}), or answer -1 if that is impossible.</p>`
        + `<p><b>The plan:</b> explore in rings: first every combination 1 turn away, then every combination 2 turns away, and so on. The first ring that contains the target gives the fewest turns.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the lock has 10,000 combinations, far too many to draw, so the picture shows only what the code is holding. <code>cur</code> is the combination being handled and <code>${NX}</code> is a combination one turn away from it; the pointer <code>i</code> marks the wheel that was turned. <code>q</code> is a <b>queue</b>${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')}, a waiting line where new items join at the back and are taken from the front; when it is long, only its front and back are drawn. The chips show <code>turns</code> (the ring number), how many combinations of this ring are still waiting, <code>${SEEN}</code> (how many combinations are in the set <code>seen</code>) and <code>d</code> (-1 = one notch down, ${L('+1', '1')} = one notch up).</p>`,
    });

    if (seen.has(START)) {
      r.step({
        lines: [2, 3], views: views({ next: START, nextTone: 'bad', hot: [SEEN] }), done: true, answer: { label: 'Fewest turns', text: '-1 (start is a deadend)' },
        html: `<p>The set <code>seen</code> starts out holding the deadends: ${deadList}. The starting combination ${START} is one of them.</p>`
          + `<div class="calc">${L(`seen.contains("${START}") → true`, `"${START}" in seen → True`)} → return -1</div>`
          + `<p><span class="no">The lock is stuck before the first turn: return -1.</span> Every sequence of turns begins at ${START}, so if showing ${START} is forbidden, no sequence is allowed.</p>`,
      });
      return r.finish();
    }

    q.push(START); seen.add(START); dist[START] = 0;
    r.step({
      lines: [2, 4, 5, 6, 7], views: views({ hot: ['turns', SEEN] }),
      html: `<p><code>seen</code> is a ${L('<b>hash set</b>', '<b>set</b> (Python\'s hash set)')}: a collection that answers "is this already in here?" in one step. It starts with the deadends (${deadList}), so the search will treat them as already visited and never step onto them.</p>`
        + `<p>${START} goes into the queue and into <code>seen</code>, which now holds ${seen.size}. ${START} is 0 turns from itself, so <code>turns = 0</code>.</p>`
        + `<p>Think of each combination as a <b>node</b> of a <b>graph</b> and each single turn as an <b>edge</b> joining two nodes. The question is then the shortest path from ${START} to ${target}.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidBfs = false, saidPoll = false, saidWrap = false, saidNew = false, saidSeen = false, saidDead = false;

    search:
    while (q.length) {
      size = q.length;
      const some = q.length > 6 ? q.slice(0, 5).join(', ') + ` and ${q.length - 5} more` : q.join(', ');
      r.step({
        phase: 1, lines: [8, 9], views: views({ hot: ['turns', 'left in this level'] }),
        html: `<p>${turns === 0 ? '' : `<code>${L('turns++', 'turns += 1')}</code> makes <code>turns = ${turns}</code>. `}The queue holds <b>${size}</b> ${size === 1 ? 'combination' : 'combinations'}: ${some}. ${size === 1 ? 'It is' : 'Each is'} exactly <b>${turnsWord(turns)}</b> from ${START}.</p>`
          + (saidBfs ? `<p>The inner loop handles exactly these ${size}; whatever they add belongs to ring ${turns + 1}.</p>`
            : `<p>${L('<code>size = q.size()</code> remembers that number', '<code>range(len(q))</code> reads that number once, before the inner loop starts')}, so the inner loop handles exactly this ring (called a <b>level</b>) and nothing added during it. Exploring level by level like this is called <b>breadth-first search</b> (BFS). Because nearer combinations are always handled first, the first time the target is taken from the queue, <code>turns</code> is the smallest possible.</p>`),
      });
      saidBfs = true;
      for (; size > 0;) {
        const cur = q.shift();
        size--;
        handled++;
        if (cur === target) {
          found = true;
          r.step({
            lines: [10, 11], views: views({ cur, hot: ['turns'] }), done: true, answer: { label: 'Fewest turns', text: turns },
            html: `<p>Take the front of the queue: <code>cur = ${cur}</code>.</p><div class="calc">${L(`cur.equals(target) → "${cur}" = "${target}"`, `cur == target → "${cur}" == "${target}"`)} → return turns = ${turns}</div>`
              + `<p><span class="eq">The lock opens in ${turnsWord(turns)}.</span> ${turns === 0 ? 'The lock already shows the target.' : `Every combination reachable in fewer than ${turnsWord(turns)} was taken from the queue before this one and none was the target, so no shorter way exists.`}</p>`,
          });
          break search;
        }
        r.step({
          lines: [10, 11, 12, 13], views: views({ cur, hot: ['left in this level'] }),
          html: `<p>Take the front of the queue (<code>${L('q.poll()', 'q.popleft()')}</code>): <code>cur = ${cur}</code>, which is ${turnsWord(turns)} from ${START}. It is not the target ${target}.</p>`
            + (saidPoll ? `<p>Try its 8 single turns: each of the 4 wheels, one notch down and one notch up.</p>` : `<p>So try every single turn from it: for each wheel <code>i</code> (0 to 3), ${L('one notch down (<code>d = -1</code>) and one notch up (<code>d = +1</code>). <code>d += 2</code> is what jumps from -1 to +1.', 'one notch down (<code>d = -1</code>) and one notch up (<code>d = 1</code>). <code>for d in (-1, 1)</code> tries exactly those two.')} 4 wheels times 2 directions is 8 combinations.</p>`),
        });
        saidPoll = true;
        for (let i = 0; i < 4; i++) {
          for (const d of [-1, 1]) {
            const digit = +cur[i], nd = (digit + d + 10) % 10;
            const next = cur.slice(0, i) + nd + cur.slice(i + 1);
            const wrap = digit + d < 0 || digit + d >= 10;
            const calc = `<div class="calc">i = ${i}, d = ${d}: (${digit} ${d < 0 ? '- 1' : '+ 1'} + 10) % 10 = ${digit + d + 10} % 10 = <b>${nd}</b> → ${NX} = ${next}</div>`;
            const wrapNote = wrap && !saidWrap
              ? `<p><code>%</code> gives the remainder of a division, and that is what makes the wheel wrap round: ${digit} ${d < 0 ? 'down one' : 'up one'} becomes ${nd}. Adding 10 first keeps the number from going negative.${L('', ' (Python\'s <code>%</code> would wrap a negative number the right way even without it.)')}</p>` : '';
            const first = !saidNew && !saidSeen && !saidDead
              ? `<p>${L('The code copies <code>cur</code> into an array of letters <code>a</code>, changes letter <code>i</code>, and builds the text <code>next</code> from it.', 'The code copies <code>cur</code> into a list of characters <code>a</code>, changes character <code>i</code>, and joins them back into the text <code>nxt</code>.')}</p>` : '';
            if (wrap) saidWrap = true;
            const head = `<p>From ${cur}, turn wheel ${i} one notch ${d < 0 ? 'down' : 'up'}.</p>` + calc + first;
            if (dead.has(next)) {
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, nextTone: 'bad', i, d, hot: ['d'] }),
                routine: !wrapNote && repeat('dead'), recap: `${cur} → ${next} is a deadend: not added`,
                html: head + `<p><span class="no">${next} is a deadend.</span> ${saidDead ? 'It is in <code>seen</code>, so it is not added.' : `It has been in <code>seen</code> since the start, so ${L('<code>seen.add(next)</code> answers <code>false</code> ("already there")', '<code>nxt not in seen</code> is <code>False</code>')} and nothing joins the queue. The search never stands on a deadend.`}</p>` + wrapNote,
              });
              saidDead = true;
            } else if (seen.has(next)) {
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, i, d, hot: ['d'] }),
                routine: !wrapNote && repeat('seen'), recap: `${cur} → ${next} was already reached (${turnsWord(dist[next])}): not added`,
                html: head + `<p><span class="rd">${next} was reached before</span>, at ${turnsWord(dist[next])}. ${saidSeen ? 'It is in <code>seen</code>, so it is not added again.' : `${L('<code>seen.add(next)</code> answers <code>false</code>', '<code>nxt not in seen</code> is <code>False</code>')}, so it is not added again. A combination already in <code>seen</code> is called <b>visited</b>. The earlier visit was at least as short as this one (${turnsWord(turns + 1)}), and skipping it also stops the search from going back and forth for ever.`}</p>` + wrapNote,
              });
              saidSeen = true;
            } else {
              seen.add(next); q.push(next); dist[next] = turns + 1;
              const isT = next === target;
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, i, d, hot: ['d', SEEN] }),
                routine: !isT && !wrapNote && repeat('new'), recap: `${cur} → ${next} is new: joined the queue, ${turnsWord(turns + 1)} away`,
                html: head + `<p><span class="eq">${next} is new.</span> ${saidNew ? `It joins <code>seen</code> (now ${seen.size}) and the back of the queue, ${turnsWord(turns + 1)} from ${START}.` : `${L('<code>seen.add(next)</code> puts it into the set and answers <code>true</code> ("it was not there"), so <code>q.offer(next)</code> adds it to the back of the queue.', '<code>nxt not in seen</code> is <code>True</code> ("it is not there yet"), so <code>seen.add(nxt)</code> puts it into the set and <code>q.append(nxt)</code> adds it to the back of the queue.')} It is one turn further than ${cur}: ${turnsWord(turns + 1)} from ${START}.`}</p>`
                  + (isT ? `<p>This is the target. The code only checks for the target when a combination is <b>taken from</b> the queue, so the search carries on until ${next} reaches the front.</p>` : '') + wrapNote,
              });
              saidNew = true;
            }
          }
        }
      }
      turns++;
      size = null;
    }

    if (!found) {
      r.step({
        lines: [8, 24], views: views({ hot: [SEEN] }), done: true, answer: { label: 'Fewest turns', text: '-1 (cannot be opened)' },
        html: `<p>The queue is empty${L('', ', so <code>while q</code> stops')}. ${handled === 1 ? `All 8 single turns from ${START} landed on a deadend, so nothing ever joined the queue.` : `All ${handled} combinations that can be reached from ${START} without showing a deadend have been handled, and none was ${target}.`}</p>`
          + `<p><span class="no">The target ${target} cannot be reached: return -1.</span> An empty queue means there is nowhere left to go.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'open-the-lock',
    category: 'Graphs',
    title: 'Open The Lock',
    subtitle: 'Breadth-first search over combinations, one ring of turns at a time',
    goal: 'Find the fewest single-wheel turns that take a combination lock from 0000 to a target without ever showing a forbidden combination.',
    complexity: 'O(10⁴ · 8) time · O(10⁴) space',
    idea: 'A lock has 4 wheels showing 0 to 9; one turn moves one wheel one notch, and some combinations (deadends) jam the lock. Trying turn sequences blindly can go on for ever. Treat every combination as a node and every turn as an edge, then search <b>level by level</b> from 0000 with a queue: the first time the target comes out of the queue, the level number is the answer. There are at most 10,000 combinations and each has 8 single turns, so the search is small.',
    insight: `level 0 = {"0000"}
level k+1 = new, non-deadend combinations one turn from level k
<span class="k">answer = the level at which the target leaves the queue</span>
one turn on wheel i:  digit → (digit ± 1 + 10) % 10
<span class="k">so 9 + 1 wraps to 0, and 0 - 1 wraps to 9</span>`,
    code: {
      lang: 'Java',
      lines: [
        'int openLock(String[] deadends, String target) {',
        '    Set<String> seen = new HashSet<>(Arrays.asList(deadends));',
        '    if (seen.contains("0000")) return -1;',
        '    Queue<String> q = new LinkedList<>();',
        '    q.offer("0000");',
        '    seen.add("0000");',
        '    int turns = 0;',
        '    while (!q.isEmpty()) {',
        '        for (int size = q.size(); size > 0; size--) {',
        '            String cur = q.poll();',
        '            if (cur.equals(target)) return turns;',
        '            for (int i = 0; i < 4; i++) {  // each wheel',
        '                for (int d = -1; d <= 1; d += 2) {',
        '                    char[] a = cur.toCharArray();',
        "                    int x = (a[i] - '0' + d + 10) % 10;",
        "                    a[i] = (char) (x + '0');",
        '                    String next = new String(a);',
        '                    if (seen.add(next)) q.offer(next);',
        '                }',
        '            }',
        '        }',
        '        turns++;',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    presets: [
      { label: 'two turns, deadends in the way', values: { target: '1100', deadends: ['9000', '1000', '0900'] } },
      { label: 'wrap-around: 9 is one turn below 0', values: { target: '9000', deadends: [] } },
      { label: 'every first turn is a deadend', values: { target: '8888', deadends: ['9000', '1000', '0900', '0100', '0090', '0010', '0009', '0001'] } },
      { label: 'start is a deadend', values: { target: '8888', deadends: ['0000'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the combination just taken from the queue' },
      { tone: 'read', label: both('looked at: next, the combination one turn away being checked', 'looked at: nxt, the combination one turn away being checked') },
      { tone: 'match', label: 'accepted: the target, taken from the queue' },
      { tone: 'bad', label: 'rejected: deadends' },
      { tone: 'path', label: 'remembered: combinations waiting in the queue' },
    ],
    answerHint: 'The answer is the level at which the target leaves the queue.',
    openAt: 8,
    build,
  });
})();
