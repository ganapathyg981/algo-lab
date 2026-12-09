/* Dota2 Senate: two queues of seat indices; the earlier of the two fronts bans the other and re-queues. */
(function () {
  const { recorder } = AlgoLab;

  function build({ senate }, L) {
    const s = String(senate).toUpperCase();
    if (!/^[RD]+$/.test(s)) throw new Error('Senate: use only the letters R and D.');
    const n = s.length;
    const r = recorder(['Fill the queues', 'Ban one by one']);
    const radiant = [], dire = [];
    const banned = {};                               /* seat -> true once that senator lost his rights */
    const seat = x => x % n;
    const turn = x => (x < n ? `${x}` : `${x} (seat ${seat(x)})`);

    const views = (o = {}) => {
      const sm = {};
      for (let k = 0; k < n; k++) if (banned[k]) sm[k] = 'dim';
      Object.assign(sm, o.seats);
      return [
        { type: 'array', label: 'senate (seat number under each senator)', items: s.split(''), marks: sm,
          pointers: { i: o.i ?? null, r: o.r != null ? seat(o.r) : null, d: o.d != null ? seat(o.d) : null } },
        { type: 'array', kind: 'queue', label: 'radiant (turn numbers of R senators still active)', items: radiant, marks: o.rq || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'array', kind: 'queue', label: 'dire (turn numbers of D senators still active)', items: dire, marks: o.dq || {}, showIndex: false, emptyText: '(empty)' },
        { type: 'vars', items: { n, r: o.r ?? '–', d: o.d ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Goal:</b> the senate "${s}" has two parties, Radiant (R) and Dire (D). Senators act in seat order, round after round. On his turn a senator bans one senator of the other party for good. When only one party is left, it wins. Who wins if everyone plays as well as possible?</p>`
        + `<p><b>The plan:</b> replaying whole rounds and searching for someone to ban each time is slow and fiddly. The trick: keep one waiting line per party, holding <i>when</i> each senator acts next. The two front senators face off, the earlier one bans the other and goes to the back of his line.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>senate</code> shows the senators with their seat numbers, counted from 0. <code>radiant</code> and <code>dire</code> are <b>queues</b>: waiting lines where you join at the back and leave from the front${L('', ' (each is a <code>deque</code>, a list that is fast at both ends)')}. Each holds turn numbers: a smaller number acts sooner. The chips show <code>n</code> (the number of senators) and <code>r</code> and <code>d</code>, the two turn numbers being compared, which also appear as pointers under their seats.</p>`,
    });

    /* ---- phase 1 ---- */
    const seen = { R: 0, D: 0 };
    for (let i = 0; i < n; i++) {
      const c = s[i];
      (c === 'R' ? radiant : dire).push(i);
      const routine = seen[c] >= 2;
      seen[c]++;
      const q = c === 'R' ? 'radiant' : 'dire';
      r.step({
        phase: 0, routine, recap: `seat ${i} (${c}) joined the ${q} queue`,
        lines: c === 'R' ? [5, 6] : [5, 6, 7], views: views({ i, seats: { [i]: 'cur' }, [c === 'R' ? 'rq' : 'dq']: { [(c === 'R' ? radiant : dire).length - 1]: 'cur' } }),
        html: `<p>Seat ${i} holds ${c === 'R' ? 'an R' : 'a D'}, so the number ${i} joins the back of <code>${q}</code>.${i === 0 ? ` <code>${L('senate.charAt(i)', 'senate[i]')}</code> reads the letter at seat <code>i</code>. In the first round a senator's turn number is simply his seat number.` : ''}</p>`,
      });
    }

    /* ---- phase 2 ---- */
    let fight = 0;
    if (!radiant.length || !dire.length) {
      /* nothing to do: fall through to the final step */
    }
    while (radiant.length && dire.length) {
      fight++;
      const rr = radiant[0], dd = dire[0];
      r.step({
        phase: 1, lines: [9, 10, 11], views: views({ r: rr, d: dd, seats: { [seat(rr)]: 'read', [seat(dd)]: 'read' }, rq: { 0: 'read' }, dq: { 0: 'read' }, hot: ['r', 'd'] }),
        html: `<p>Both queues still have senators, so the fight goes on. Look at the two fronts: Radiant's next senator acts at turn ${turn(rr)}, Dire's at turn ${turn(dd)}.</p>`
          + (fight === 1 ? `<p><code>${L('poll()', 'popleft()')}</code> takes the front number out of a queue. Both fronts are taken out, and only the winner will be put back.</p>` : ''),
      });
      radiant.shift(); dire.shift();
      const rWins = rr < dd;
      const win = rWins ? rr : dd, lose = rWins ? dd : rr;
      banned[seat(lose)] = true;
      (rWins ? radiant : dire).push(win + n);
      const wq = rWins ? 'radiant' : 'dire', wName = rWins ? 'Radiant' : 'Dire', lName = rWins ? 'Dire' : 'Radiant';
      r.step({
        lines: rWins ? [12] : [12, 13],
        views: views({ r: rr, d: dd, seats: { [seat(win)]: 'cur', [seat(lose)]: 'bad' }, [rWins ? 'rq' : 'dq']: { [(rWins ? radiant : dire).length - 1]: 'cur' }, hot: ['r', 'd'] }),
        html: `<div class="calc">r = ${rr}, d = ${dd}: ${rr} ${rWins ? '&lt;' : '&gt;'} ${dd}  <span class="${rWins ? 'eq' : 'rd'}">${wName} acts first</span></div>`
          + `<p>The ${wName} senator at seat ${seat(win)} acts before the ${lName} senator at seat ${seat(lose)}, so he bans him. <span class="no">Seat ${seat(lose)} is out for good</span> and is not put back in any queue.</p>`
          + `<p>The winner will act again in the next round, so he rejoins the back of <code>${wq}</code> as ${win} + ${n} = <b>${win + n}</b>.${fight === 1 ? ` Adding <code>n</code> = ${n} keeps his place in seat order but puts him after everyone still waiting in this round.` : ''}</p>`,
      });
    }

    const rad = radiant.length > 0;
    const seats = {};
    (rad ? radiant : dire).forEach(x => { seats[seat(x)] = 'match'; });
    const qm = {}; (rad ? radiant : dire).forEach((_, k) => { qm[k] = 'match'; });
    r.step({
      phase: 1, lines: [9, 15], views: views({ seats, [rad ? 'rq' : 'dq']: qm }), done: true,
      answer: { label: 'Winner', text: rad ? 'Radiant' : 'Dire' },
      html: `<p>The <code>${rad ? 'dire' : 'radiant'}</code> queue is empty${fight === 0 ? ' from the start' : ''}, so the loop ends: no ${rad ? 'Dire' : 'Radiant'} senator is left to vote. <span class="eq">${rad ? 'Radiant' : 'Dire'} wins.</span></p>`
        + `<p>The last line reads: if <code>radiant</code> is empty answer "Dire", otherwise "Radiant" (<code>${L('x ? a : b', 'a if x else b')}</code> is a short if/else).</p>`
        + `<p>This is a <b>greedy</b> method: each senator takes the move that looks best right now and never goes back. Banning the opponent who would act <i>soonest</i> is safe because that opponent is the nearest threat: sparing him to ban a later one would only let him ban one of your own side first.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'dota2-senate',
    category: 'Greedy',
    title: 'Dota2 Senate',
    subtitle: 'Two queues: the earlier senator bans the other',
    goal: 'Work out which of two parties wins a vote in which each senator, in turn, removes one senator of the other party.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Senators act in seat order, round after round, and each bans one opponent. Replaying every round and scanning for a victim costs up to n² steps. The best victim is always the next opponent due to act, so keep one queue of turn numbers per party: compare the two fronts, the smaller one wins and rejoins the back with <code>+ n</code>.',
    insight: `<span class="k">each queue holds turn numbers, smallest at the front</span>
r &lt; d  <span class="k">→ Radiant acts first: d is banned, r + n rejoins radiant</span>
r &gt; d  <span class="k">→ Dire acts first: r is banned, d + n rejoins dire</span>
<span class="k">a queue runs empty → the other party wins</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String predictPartyVictory(String senate) {',
        '    int n = senate.length();',
        '    Queue<Integer> radiant = new LinkedList<>();',
        '    Queue<Integer> dire = new LinkedList<>();',
        '    for (int i = 0; i < n; i++) {',
        "        if (senate.charAt(i) == 'R') radiant.add(i);",
        '        else dire.add(i);',
        '    }',
        '    while (!radiant.isEmpty() && !dire.isEmpty()) {',
        '        int r = radiant.poll();',
        '        int d = dire.poll();',
        '        if (r < d) radiant.add(r + n);',
        '        else dire.add(d + n);',
        '    }',
        '    return radiant.isEmpty() ? "Dire" : "Radiant";',
        '}',
      ],
    },
    inputs: [
      { id: 'senate', label: 'senate (letters R and D, up to 10)', type: 'text', max: 10, min: 1, value: 'DRRDRDD' },
    ],
    presets: [
      { label: 'several rounds', values: { senate: 'DRRDRDD' } },
      { label: 'first to act wins', values: { senate: 'RD' } },
      { label: 'outnumbered', values: { senate: 'RDD' } },
      { label: 'one party only', values: { senate: 'RRR' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the senator who acts, and the number just added to a queue' },
      { tone: 'read', label: 'comparing: the two front senators facing off' },
      { tone: 'match', label: 'accepted: senators of the winning party still active' },
      { tone: 'bad', label: 'rejected: the senator being banned' },
      { tone: 'dim', label: 'ruled out: banned earlier' },
    ],
    answerHint: 'Not decided yet',
    openAt: 10,
    build,
  });
})();
