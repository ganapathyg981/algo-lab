/* Reconstruct Itinerary: Hierholzer's algorithm. Fly the smallest ticket first; write an airport down when stuck. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ nodes, tickets }, L) {
    if (!Array.isArray(tickets) || !tickets.length) throw new Error('At least one ticket is needed.');
    if (tickets.length > 8) throw new Error('At most 8 tickets.');
    const ids = nodes.map(x => x.id);
    if (!ids.includes('JFK')) throw new Error('The trip must start at JFK.');
    const E = tickets.length;

    const r = recorder(['Sort the tickets', 'Fly and write down']);
    const left = {};                         /* airport -> destinations still unused, smallest first */
    ids.forEach(id => { left[id] = null; });
    const stack = [], route = [];
    const flown = {};                        /* "a-b" -> order in which the ticket was used */
    let usedCount = 0, built = false;
    const list = a => (left[a] && left[a].length ? left[a].join(', ') : '–');

    /* One helper draws every step. o: { edge: 'a-b' flown now, fresh: true when route[0] was just added, airport } */
    const views = (o = {}) => {
      const marks = {}, tmarks = {};
      stack.forEach((a, i) => {
        const t = i === stack.length - 1 ? 'cur' : 'path';
        marks[a] = t; tmarks[ids.indexOf(a) + ',0'] = t;
      });
      const edgeMarks = {};
      Object.keys(flown).forEach(k => { edgeMarks[k] = 'done'; });
      if (o.edge) edgeMarks[o.edge] = 'cur';
      return [
        { type: 'graph', label: 'tickets (an arrow is one flight; #1, #2… = the order the search took them)', height: 230, nodes,
          edges: tickets.map(([a, b]) => ({ a, b, directed: true, w: flown[a + '-' + b] ? '#' + flown[a + '-' + b] : null })),
          marks, edgeMarks },
        { type: 'grid', label: 'adj: unused tickets out of each airport, smallest first', rowLabels: ids, colLabels: ['to'],
          cells: ids.map(a => [built ? list(a) : '']), marks: tmarks },
        { type: 'array', label: 'call stack: dfs calls still open (the newest is on the right)', items: stack.slice(),
          marks: Object.fromEntries(stack.map((_, i) => [i, i === stack.length - 1 ? 'cur' : 'path'])), showIndex: false, emptyText: '(empty)' },
        { type: 'array', label: 'route (filled from the back towards the front)', items: route.slice(),
          marks: Object.fromEntries(route.map((_, i) => [i, 'match'])), pointers: { 'just added': o.fresh ? 0 : null }, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { airport: o.airport || '–', 'tickets used': `${usedCount} of ${E}` }, hot: o.airport ? ['airport'] : [] },
      ];
    };

    r.step({
      phase: 0, lines: [4], views: views(),
      html: `<p><b>Goal:</b> these ${E} plane ticket${E === 1 ? '' : 's'} belong to one traveller who starts at <b>JFK</b>. Put them in an order that uses every ticket exactly once. If several orders work, give the one that comes first alphabetically.</p>`
        + `<p><b>The plan:</b> trying every order of the tickets is hopeless, since ${E} tickets already have ${fact(E).toLocaleString('en-US')} orders. Instead, from each airport always fly the alphabetically smallest unused ticket, and write an airport down only when you are stuck there with no ticket left. Written down back to front, that is the trip.</p>`,
    });
    r.step({
      lines: [4], views: views(),
      html: `<p><b>Reading the picture:</b> each circle is an airport and each arrow is one ticket, so this is a <b>directed graph</b>: dots joined by one-way links. The table <code>adj</code> will list the unused tickets out of each airport. The <b>call stack</b> shows which airports the search is in the middle of, and <code>route</code> is the answer being built. The chips show <code>airport</code>, the one being handled now, and how many tickets are used.</p>`,
    });

    ids.forEach(id => { left[id] = []; });
    tickets.forEach(([a, b]) => left[a].push(b));
    ids.forEach(id => left[id].sort());
    built = true;
    r.step({
      lines: [5, 6, 7, 8], views: views(),
      html: `<p>First sort the tickets by where they leave from. <code>adj</code> is ${L('a <b>hash map</b>', 'a <b>dictionary</b> (a <code>dict</code>, Python\'s hash map)')}, a lookup table: give it an airport and it hands back that airport's list. ${L('<code>computeIfAbsent</code> fetches the list, creating an empty one the first time an airport is seen, and <code>offer</code> adds the destination to it.', '<code>if t[0] not in adj</code> creates an empty list the first time an airport is seen, and <code>heapq.heappush</code> adds the destination to it.')}</p>`
        + `<p>${L('Each list is a <code>PriorityQueue</code>, also called a <b>min-heap</b>', 'Each list is kept as a <b>min-heap</b> by the <code>heapq</code> module')}: a waiting list that always hands back its smallest item first. For text, smallest means first in alphabetical order, so the table shows each list in that order. "–" means no ticket leaves from there.</p>`,
    });

    let firstTake = true, firstStuck = true, firstBack = true, firstDeadEnd = true;

    function dfs(a, came) {
      let returned = false;
      while (left[a].length) {
        const options = left[a].slice();
        const b = left[a].shift();
        usedCount++; flown[a + '-' + b] = usedCount;
        stack.push(b);
        const lead = returned
          ? `<p>Back in <code>dfs(${esc(a)})</code>. Its <code>while</code> loop checks again: ${esc(a)} still has ${options.length === 1 ? 'the ticket' : 'tickets'} to ${options.map(esc).join(', ')}.${firstBack ? ' A returning call always continues exactly where it left off, which is how a ticket skipped earlier still gets used.' : ''}</p>`
          : `<p>At <b>${esc(a)}</b>, the unused ticket${options.length === 1 ? ' goes' : 's go'} to ${options.map(esc).join(', ')}.</p>`;
        if (returned) firstBack = false;
        r.step({
          phase: 1, lines: [14, 15, 16, 13], views: views({ edge: a + '-' + b, airport: b }),
          html: lead
            + `<p>${options.length > 1 ? `<b>${esc(b)}</b> is the smallest, so take it` : `Take the ticket to <b>${esc(b)}</b>`}${firstTake ? `: <code>${L('poll', 'heapq.heappop')}</code> removes it from ${esc(a)}'s list, so it can never be used twice, and <code>dfs(${esc(b)})</code> starts.` : ` and start <code>dfs(${esc(b)})</code>.`}</p>`
            + (firstTake ? `<p><code>dfs</code> calling <code>dfs</code> is <b>recursion</b>: the ${L('method', 'function')} calls itself, and when that inner call ends, the outer one carries on from this line. The call stack remembers every call that is still waiting.</p>` : ''),
        });
        firstTake = false;
        dfs(b, a);
        returned = true;
      }
      route.unshift(a);
      const deadEnd = !returned;
      const remaining = E - usedCount;
      let why;
      if (firstStuck) {
        why = `<p><span class="rd">${esc(a)} has no unused ticket, so the search is stuck here.</span>${remaining ? ` ${remaining} ticket${remaining === 1 ? ' is' : 's are'} still unused elsewhere, and that is fine.` : ' Every ticket is used.'} Nothing can come after ${esc(a)} from here, so ${esc(a)} is the <b>last stop</b> of the trip. Put it in <code>route</code>${L('; <code>addFirst</code>', ', a <code>deque</code> (a list that can grow at both ends); <code>appendleft</code>')} adds at the front, so later airports will line up before it.</p>`
          + `<p>This is the whole trick, known as Hierholzer's algorithm: an airport is written down only once all its tickets are used, so everything that must follow it is already in the route.</p>`;
      } else if (deadEnd && remaining && firstDeadEnd) {
        why = `<p><span class="rd">${esc(a)} has no unused ticket: stuck again, with ${remaining} ticket${remaining === 1 ? '' : 's'} still unused elsewhere.</span> Whatever is flown later, the trip has to pass through here before the stops already written, so ${esc(a)} goes in front of them.</p>`;
      } else {
        why = `<p>${returned ? `Back in <code>dfs(${esc(a)})</code>: every ticket out of ${esc(a)} is used now.` : `${esc(a)} has no unused ticket.`} Add <b>${esc(a)}</b> at the front of <code>route</code>.</p>`;
      }
      if (deadEnd && remaining && !firstStuck) firstDeadEnd = false;
      firstStuck = false;
      r.step({
        phase: 1, lines: [15, 17], views: views({ fresh: true, airport: a }),
        html: why + `<div class="calc">route = ${route.map(esc).join(' → ')}</div>`
          + `<p><code>dfs(${esc(a)})</code> ends${came ? ` and control returns to <code>dfs(${esc(came)})</code>` : ', and it was the first call, so the search is over'}.</p>`,
      });
      stack.pop();
    }

    stack.push('JFK');
    r.step({
      phase: 1, lines: [9, 13, 14], views: views({ airport: 'JFK' }),
      html: `<p>The trip starts at JFK, so call <code>dfs("JFK")</code>. <code>dfs</code> stands for depth-first search: keep flying onwards as far as possible before coming back. The call looks up JFK's list: ${esc(list('JFK'))}.</p>`,
    });
    dfs('JFK', null);

    if (usedCount !== E) throw new Error('These tickets cannot all be used starting from JFK.');
    r.step({
      phase: 1, lines: [10], done: true, views: views(),
      answer: { label: 'Itinerary', text: route.join(' → ') },
      html: `<p><span class="eq">All ${E} ticket${E === 1 ? ' is' : 's are'} used. Return the route.</span></p><div class="calc">${route.map(esc).join(' → ')}</div>`
        + `<p>This is correct because every airport was written down only after all its tickets were flown, so read from front to back every hop in the route is one of the tickets, each used once, and taking the smallest ticket first puts alphabetically earlier airports as early as they can go.</p>`,
    });
    return r.finish();
  }

  function fact(k) { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; }

  const insight = add => `<span class="k">dfs(airport):</span>
while airport has an unused ticket: take the smallest, dfs(its destination)
${add}<span class="k">← only when stuck</span>
<span class="k">the first airport written is the last stop of the trip</span>`;

  AlgoLab.register({
    id: 'reconstruct-itinerary',
    category: 'Advanced Graphs',
    title: 'Reconstruct Itinerary',
    subtitle: 'Fly the smallest ticket; write the airport down when stuck',
    goal: 'Given a pile of plane tickets and a starting airport, find the order that uses every ticket exactly once, the alphabetically first one if there are several.',
    complexity: 'O(E log E) time · O(E) space',
    idea: 'Each ticket is a one-way flight, and all of them must be used once, starting at JFK. Trying every order of the tickets is factorial. Always flying the smallest ticket can run into a dead end early, so the trick (Hierholzer\'s algorithm) is to keep flying anyway and write an airport down only when it has no ticket left: the dead end becomes the end of the trip, and the route is built from the back.',
    insight: both(insight('route.addFirst(airport)            '), insight('route.appendleft(airport)          ')),
    code: {
      lang: 'Java',
      lines: [
        'Map<String, PriorityQueue<String>> adj = new HashMap<>();',
        'LinkedList<String> route = new LinkedList<>();',
        '',
        'List<String> findItinerary(List<List<String>> tickets) {',
        '    for (List<String> t : tickets)  // t = {from, to}',
        '        adj.computeIfAbsent(t.get(0),',
        '                k -> new PriorityQueue<>())',
        '           .offer(t.get(1));',
        '    dfs("JFK");',
        '    return route;',
        '}',
        '',
        'void dfs(String airport) {',
        '    PriorityQueue<String> next = adj.get(airport);',
        '    while (next != null && !next.isEmpty())',
        '        dfs(next.poll());     // smallest ticket',
        '    route.addFirst(airport);  // stuck here',
        '}',
      ],
    },
    presets: [
      { label: 'smallest ticket is a dead end', values: {
        nodes: [{ id: 'JFK', x: 0, y: 55 }, { id: 'ATL', x: 45, y: 5 }, { id: 'SFO', x: 45, y: 100 }, { id: 'LAX', x: 100, y: 55 }],
        tickets: [['JFK', 'SFO'], ['JFK', 'ATL'], ['SFO', 'LAX'], ['LAX', 'JFK']] } },
      { label: 'side loop joined in later', values: {
        nodes: [{ id: 'JFK', x: 0, y: 70 }, { id: 'BOS', x: 22, y: 5 }, { id: 'ATL', x: 48, y: 70 }, { id: 'DEN', x: 80, y: 5 }, { id: 'ORD', x: 100, y: 95 }],
        tickets: [['JFK', 'ATL'], ['ATL', 'DEN'], ['ATL', 'BOS'], ['BOS', 'JFK'], ['DEN', 'ORD'], ['ORD', 'ATL']] } },
      { label: 'one straight chain', values: {
        nodes: [{ id: 'JFK', x: 0, y: 50 }, { id: 'MUC', x: 25, y: 8 }, { id: 'LHR', x: 50, y: 92 }, { id: 'SFO', x: 75, y: 8 }, { id: 'SJC', x: 100, y: 50 }],
        tickets: [['MUC', 'LHR'], ['JFK', 'MUC'], ['SFO', 'SJC'], ['LHR', 'SFO']] } },
      { label: 'single ticket', values: {
        nodes: [{ id: 'JFK', x: 15, y: 50 }, { id: 'SFO', x: 85, y: 50 }],
        tickets: [['JFK', 'SFO']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the airport dfs is at, and the ticket being flown' },
      { tone: 'match', label: 'accepted: airports written into the route' },
      { tone: 'path', label: 'remembered: airports whose dfs call is waiting on the call stack' },
      { tone: 'done', label: 'finished: tickets already flown' },
    ],
    answerHint: 'The route is complete once dfs("JFK") returns.',
    openAt: 5,
    build,
  });
})();
