/* Open the Lock: breadth-first search over lock combinations.
 * The Java code is the real 4-wheel, digits 0..9 solution. The picture runs the same search on a small lock
 * (2 wheels, digits 0..3, 16 combinations) so that every combination fits on screen. Locks come from presets. */
(function () {
  const { recorder } = AlgoLab;

  const W = 2, D = 4;                               /* the small lock: wheels, digits per wheel */
  const START = '0'.repeat(W);

  function build({ target, deadends }, L) {
    const NX = L('next', 'nxt');
    const valid = s => typeof s === 'string' && s.length === W && [...s].every(ch => ch >= '0' && +ch < D);
    if (!valid(target) || !deadends.every(valid)) throw new Error(`Combinations of the small lock have ${W} digits, each 0 to ${D - 1}.`);

    const r = recorder(['Set up', 'Search level by level']);
    const dead = new Set(deadends);
    const seen = new Set(deadends);
    const dist = {};                                /* picture only: turns at which a combination was first reached */
    const polled = new Set();
    let q = [], turns = 0, size = null, found = false;
    const labels = Array.from({ length: D }, (_, i) => String(i));

    /* One helper draws every step. o: { cur, next, nextTone, hot } */
    const views = (o = {}) => {
      const gm = {}, cells = [];
      for (let a = 0; a < D; a++) {
        const row = [];
        for (let b = 0; b < D; b++) {
          const s = '' + a + b, k = a + ',' + b;
          let text = dead.has(s) ? 'X' : dist[s] != null ? String(dist[s]) : '';
          if (s === target) text += '★';
          row.push(text);
          if (dead.has(s)) gm[k] = 'bad';
          else if (polled.has(s)) gm[k] = 'done';
          else if (q.includes(s)) gm[k] = 'path';
        }
        cells.push(row);
      }
      const key = s => s[0] + ',' + s[1];
      const qm = {};
      q.forEach((_, i) => { qm[i] = 'path'; });
      if (o.cur) gm[key(o.cur)] = found ? 'match' : 'cur';
      if (o.next) {
        gm[key(o.next)] = o.nextTone || 'read';
        const qi = q.indexOf(o.next);
        if (qi >= 0 && o.nextTone !== 'bad') qm[qi] = o.nextTone || 'read';
      }
      return [
        { type: 'grid', label: `all ${D ** W} combinations of the small lock: row = first wheel, column = second wheel (number = turns from ${START}, X = deadend, ★ = target)`,
          cells, marks: gm, rowLabels: labels.map(x => x + '_'), colLabels: labels.map(x => '_' + x) },
        { type: 'array', kind: 'queue', label: 'q: combinations reached but not yet handled, oldest at the front', items: q.slice(), marks: qm,
          showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { target, turns, 'left in this level': size ?? '–', cur: o.cur || '–', [NX]: o.next || '–' }, hot: o.hot || [] },
      ];
    };
    const deadList = deadends.length ? deadends.map(x => `"${x}"`).join(', ') : 'none';

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> a lock starts at <b>${START}</b>. One turn moves <b>one</b> wheel one notch up or down, and the digits wrap around (after ${D - 1} comes 0, before 0 comes ${D - 1}). Reach the target <b>${target}</b> in as few turns as possible without ever showing a deadend (${deadList}), or answer -1 if that is impossible.</p>`
        + `<p><b>Size of this picture:</b> the real problem has <b>4 wheels with digits 0 to 9</b>, which is 10,000 combinations. That cannot be drawn, so the picture uses a small lock with <b>${W} wheels and digits 0 to ${D - 1}</b>. The ${L('Java', 'Python')} code on the left is the real 4-wheel solution, unchanged.</p>`
        + `<p><b>The plan:</b> trying turn sequences one after another may wander for a long time. Instead explore in rings: first everything 1 turn away, then everything 2 turns away, and so on. The first ring that contains the target gives the fewest turns.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the grid has one cell per combination: the row is the first wheel and the column the second, so one turn moves to the cell above, below, left or right, wrapping round the edges. X marks a deadend and ★ the target. <code>q</code> is a <b>queue</b>${L('', ' (in Python a <code>deque</code>, a list built for use at both ends)')}, a waiting line where new items join at the back and are taken from the front. The chips show <code>turns</code> (the ring number), how many combinations of this ring are still waiting, <code>cur</code> (the one taken from the queue) and <code>${NX}</code> (a combination one turn from <code>cur</code>).</p>`
        + `<p>Where the code says <code>"0000"</code>, ${L('<code>i &lt; 4</code>', '<code>range(4)</code>')} and <code>% 10</code>, the small lock uses <code>"${START}"</code>, ${W} wheels and <code>% ${D}</code>.</p>`,
    });

    if (seen.has(START)) {
      r.step({
        lines: [2, 3], views: views({ next: START, nextTone: 'bad' }), done: true, answer: { label: 'Fewest turns', text: '-1 (start is a deadend)' },
        html: `<p>The set <code>seen</code> starts out holding the deadends: ${deadList}. The starting combination ${START} is one of them.</p>`
          + `<p><span class="no">The lock is stuck before the first turn: return -1.</span> Every sequence of turns begins at ${START}, so if showing ${START} is forbidden, no sequence is allowed.</p>`,
      });
      return r.finish();
    }

    q.push(START); seen.add(START); dist[START] = 0;
    r.step({
      lines: [2, 4, 5, 6, 7], views: views({ next: START, hot: ['turns'] }),
      html: `<p><code>seen</code> is a ${L('<b>hash set</b>', '<b>set</b> (Python\'s hash set)')}: a collection that answers "is this already in here?" in one step. It starts with the deadends (${deadList}), so the search will treat them as already visited and never step onto them.</p>`
        + `<p>${START} goes into the queue and into <code>seen</code>. It is 0 turns from itself, so <code>turns = 0</code>.</p>`
        + `<p>Think of each combination as a <b>node</b> of a <b>graph</b> and each single turn as an <b>edge</b> joining two nodes. The question is then the shortest path from ${START} to ${target}.</p>`,
    });

    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    let saidBfs = false, saidPoll = false, saidWrap = false, saidNew = false, saidSeen = false, saidDead = false, answer = -1;

    search:
    while (q.length) {
      size = q.length;
      r.step({
        phase: 1, lines: [8, 9], views: views({ hot: ['turns', 'left in this level'] }),
        html: `<p>${turns === 0 ? '' : `<code>${L('turns++', 'turns += 1')}</code> makes <code>turns = ${turns}</code>. `}The queue holds <b>${size}</b> ${size === 1 ? 'combination' : 'combinations'}: ${q.join(', ')}. ${size === 1 ? 'It is' : 'Each is'} exactly <b>${turns}</b> ${turns === 1 ? 'turn' : 'turns'} from ${START}.</p>`
          + (saidBfs ? `<p>The inner loop handles exactly these ${size}; whatever they add belongs to ring ${turns + 1}.</p>`
            : `<p>${L('<code>size = q.size()</code> remembers that number', '<code>range(len(q))</code> reads that number once, before the inner loop starts')}, so the inner loop handles exactly this ring (called a <b>level</b>) and nothing added during it. Exploring level by level like this is called <b>breadth-first search</b> (BFS). Because nearer combinations are always handled first, the first time the target is taken from the queue, <code>turns</code> is the smallest possible.</p>`),
      });
      saidBfs = true;
      for (; size > 0;) {
        const cur = q.shift();
        size--;
        if (cur === target) {
          found = true; answer = turns;
          polled.add(cur);
          r.step({
            lines: [10, 11], views: views({ cur, hot: ['cur', 'turns'] }), done: true, answer: { label: 'Fewest turns', text: turns },
            html: `<p>Take the front of the queue: <code>cur = ${cur}</code>.</p><div class="calc">${L(`cur.equals(target) → "${cur}" = "${target}"`, `cur == target → "${cur}" == "${target}"`)} → return turns = ${turns}</div>`
              + `<p><span class="eq">The lock opens in ${turns} ${turns === 1 ? 'turn' : 'turns'}.</span> ${turns === 0 ? 'The lock already shows the target.' : `Every combination reachable in fewer than ${turns} turns was taken from the queue before this one and none was the target, so no shorter way exists.`}</p>`,
          });
          break search;
        }
        polled.add(cur);
        r.step({
          lines: [10, 11, 12, 13], views: views({ cur, hot: ['cur', 'left in this level'] }),
          html: `<p>Take the front of the queue (<code>${L('poll', 'popleft')}</code>): <code>cur = ${cur}</code>, which is ${turns} ${turns === 1 ? 'turn' : 'turns'} from ${START}. It is not the target ${target}.</p>`
            + (saidPoll ? `<p>Try its ${2 * W} single turns.</p>` : `<p>So try every single turn from it: for each wheel <code>i</code> ${L('(the code turns the text into an array of letters, changes letter <code>i</code>, and builds the text <code>next</code> from it), one notch down (<code>d = -1</code>) and one notch up (<code>d = +1</code>). <code>d += 2</code> is what jumps from -1 to +1.', '(the code turns the text into a list of characters, changes character <code>i</code>, and joins them back into the text <code>nxt</code>), one notch down (<code>d = -1</code>) and one notch up (<code>d = 1</code>). <code>for d in (-1, 1)</code> tries exactly those two.')} That is ${2 * W} combinations here, and 8 on the real 4-wheel lock.</p>`),
        });
        saidPoll = true;
        for (let i = 0; i < W; i++) {
          for (const d of [-1, 1]) {
            const digit = +cur[i], nd = (digit + d + D) % D;
            const next = cur.slice(0, i) + nd + cur.slice(i + 1);
            const wrap = digit + d < 0 || digit + d >= D;
            const calc = `<div class="calc">wheel ${i}: (${digit} ${d < 0 ? '- 1' : '+ 1'} + ${D}) % ${D} = ${digit + d + D} % ${D} = <b>${nd}</b> → ${NX} = ${next}</div>`;
            const wrapNote = wrap && !saidWrap
              ? `<p><code>%</code> gives the remainder of a division, and that is what makes the wheel wrap round: ${digit} ${d < 0 ? 'down one' : 'up one'} becomes ${nd}. Adding ${D} first keeps the number from going negative.${L('', ' (Python\'s <code>%</code> would wrap a negative number the right way even without it.)')} (Real lock: <code>+ 10</code> and <code>% 10</code>.)</p>` : '';
            if (wrap) saidWrap = true;
            const head = `<p>From ${cur}, turn wheel ${i} ${d < 0 ? 'down' : 'up'}.</p>` + calc;
            if (dead.has(next)) {
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, nextTone: 'bad', hot: [NX] }),
                routine: repeat('dead', 1), recap: `${cur} → ${next} is a deadend: not added`,
                html: head + `<p><span class="no">${next} is a deadend.</span> ${saidDead ? 'It is in <code>seen</code>, so it is not added.' : `It has been in <code>seen</code> since the start, so ${L('<code>seen.add(next)</code> answers <code>false</code> ("already there")', '<code>nxt not in seen</code> is <code>False</code>')} and nothing joins the queue. The search never stands on a deadend.`}</p>` + wrapNote,
              });
              saidDead = true;
            } else if (seen.has(next)) {
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, hot: [NX] }),
                routine: repeat('seen', 1), recap: `${cur} → ${next} was already reached (${dist[next]} ${dist[next] === 1 ? 'turn' : 'turns'}): not added`,
                html: head + `<p><span class="rd">${next} was reached before</span>, at ${dist[next]} ${dist[next] === 1 ? 'turn' : 'turns'}. ${saidSeen ? 'Not added again.' : `${L('<code>seen.add(next)</code> answers <code>false</code>', '<code>nxt not in seen</code> is <code>False</code>')}, so it is not added again. A combination already in <code>seen</code> is called <b>visited</b>. The earlier visit was at least as short as this one (${turns + 1} turns), and skipping it also stops the search from going back and forth for ever.`}</p>` + wrapNote,
              });
              saidSeen = true;
            } else {
              seen.add(next); q.push(next); dist[next] = turns + 1;
              const isT = next === target;
              r.step({
                lines: [14, 15, 16, 17, 18], views: views({ cur, next, hot: [NX] }),
                routine: !isT && !(wrap && wrapNote) && repeat('new'), recap: `${cur} → ${next} is new: joined the queue, ${turns + 1} ${turns + 1 === 1 ? 'turn' : 'turns'} away`,
                html: head + `<p><span class="eq">${next} is new.</span> ${saidNew ? `It joins <code>seen</code> and the back of the queue, ${turns + 1} ${turns + 1 === 1 ? 'turn' : 'turns'} from ${START}.` : `${L('<code>seen.add(next)</code> puts it into the set and answers <code>true</code> ("it was not there"), so <code>q.offer(next)</code> adds it to the back of the queue.', '<code>nxt not in seen</code> is <code>True</code> ("it is not there yet"), so <code>seen.add(nxt)</code> puts it into the set and <code>q.append(nxt)</code> adds it to the back of the queue.')} It is one turn further than ${cur}: ${turns + 1} ${turns + 1 === 1 ? 'turn' : 'turns'} from ${START}, the number written in its cell.`}</p>`
                  + (isT ? `<p>This is the target ★. The code only checks for the target when a combination is <b>taken from</b> the queue, so the search carries on until ${next} reaches the front.</p>` : '') + wrapNote,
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
        lines: [8, 24], views: views({ hot: ['turns'] }), done: true, answer: { label: 'Fewest turns', text: '-1 (cannot be opened)' },
        html: `<p>The queue is empty: every combination that can be reached from ${START} without touching a deadend has been handled, and none was ${target}.</p>`
          + `<p><span class="no">The target cannot be reached: return -1.</span> ${dist[target] == null ? `Every single turn into ${target} comes from a deadend, so its cell never got a number.` : ''}</p>`,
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
    complexity: 'O(10⁴ · 8) time · O(10⁴) space for the real lock',
    idea: 'A lock has 4 wheels showing 0 to 9; one turn moves one wheel one notch, and some combinations (deadends) jam the lock. Trying turn sequences blindly can go on for ever. Treat every combination as a node and every turn as an edge, then search <b>level by level</b> from 0000 with a queue: the first time the target comes out of the queue, the level number is the answer. <b>The picture uses a small lock (2 wheels, digits 0 to 3) so all 16 combinations fit; the code is the real 4-wheel one.</b>',
    insight: `level 0 = {start}
level k+1 = new, non-deadend combinations one turn from level k
<span class="k">answer = the level at which the target leaves the queue</span>
one turn on wheel i:  digit → (digit ± 1 + 10) % 10
<span class="k">picture: 2 wheels, digits 0..3 → "00", % 4</span>
<span class="k">code:    4 wheels, digits 0..9 → "0000", % 10</span>`,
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
      { label: 'two deadends in the way', values: { target: '12', deadends: ['02', '11'] } },
      { label: 'wrap-around is shorter', values: { target: '33', deadends: [] } },
      { label: 'target walled in', values: { target: '22', deadends: ['12', '32', '21', '23'] } },
      { label: 'start is a deadend', values: { target: '11', deadends: ['00'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the combination just taken from the queue' },
      { tone: 'read', label: 'looked at: the combination one turn away being checked' },
      { tone: 'match', label: 'accepted: the target, reached' },
      { tone: 'bad', label: 'rejected: deadends' },
      { tone: 'path', label: 'remembered: combinations waiting in the queue' },
      { tone: 'done', label: 'finished: combinations already handled' },
      { label: 'small lock in the picture (2 wheels, 0 to 3); real lock in the code (4 wheels, 0 to 9)' },
    ],
    answerHint: 'The answer is the level at which the target leaves the queue.',
    openAt: 6,
    build,
  });
})();
