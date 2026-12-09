/* Find the Town Judge: count, for every person, how many people trust them and how many they trust. Towns come from presets. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n, trust, nodes }, L) {
    const IN = L('in', 'in_count'), OUT = L('out', 'out_count');   /* the names of the two count arrays in the code */
    const r = recorder(['Count the trust', 'Look for the judge']);
    const inn = Array(n + 1).fill(0), out = Array(n + 1).fill(0);
    const people = Array.from({ length: n }, (_, i) => i + 1);
    const edges = trust.map(([a, b]) => ({ a, b, directed: true }));
    const edgeTone = {};                           /* 'a-b' -> tone */
    const nodeTone = {};                           /* person -> tone */
    let counted = 0;

    /* One helper draws every step. o: { t (index in trust), i (person checked), hotCells: ['row,col'], tone } */
    const views = (o = {}) => {
      const marks = { ...nodeTone, ...(o.nodeMarks || {}) };
      const notes = {};
      people.forEach(p => { notes[p] = `${inn[p]} / ${out[p]}`; });
      const tm = {};
      trust.forEach((_, k) => { if (k < counted) tm[k] = 'done'; });
      if (o.t != null) tm[o.t] = 'cur';
      const cm = {};
      people.forEach(p => { if (marks[p]) { cm['0,' + (p - 1)] = marks[p]; cm['1,' + (p - 1)] = marks[p]; } });
      Object.assign(cm, o.cellMarks || {});
      return [
        { type: 'graph', label: `town: an arrow a → b means "a trusts b" (above each person: ${IN} / ${OUT})`, height: 230,
          nodes, edges, marks, edgeMarks: { ...edgeTone, ...(o.edgeMarks || {}) }, notes },
        { type: 'array', label: 'trust: the input pairs', items: trust.map(([a, b]) => `${a}→${b}`), marks: tm,
          pointers: { t: o.t ?? null }, showIndex: false, emptyText: '(nobody trusts anybody)' },
        { type: 'grid', label: L('the two count arrays', 'the two count lists'), colLabels: people.map(String), rowLabels: [`${IN} (trusted by)`, `${OUT} (trusts)`],
          cells: [people.map(p => inn[p]), people.map(p => out[p])], marks: cm },
        { type: 'vars', items: { n, 'n - 1': n - 1, i: o.i ?? '–' }, hot: o.i != null ? ['i'] : [] },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> a town has <b>${n}</b> ${n === 1 ? 'person' : 'people'}, numbered 1 to ${n}. One of them may secretly be the judge. The judge trusts <b>nobody</b>, and <b>everybody else</b> trusts the judge. Find the judge, or answer -1 if there is none.</p>`
        + `<p><b>The plan:</b> asking "does everyone trust person i?" for each person would re-read the whole list ${n} times. Instead read the list once and keep two counts per person: how many people trust them, and how many people they trust. The judge is the person with counts ${n - 1} and 0.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the town is drawn as a <b>graph</b>: circles called <b>nodes</b> (the people) joined by lines called <b>edges</b>. These edges are <b>directed</b>, meaning each has an arrow, and an arrow from a to b says "a trusts b". The row <code>trust</code> lists the same arrows as pairs, with <code>t</code> on the pair being read. The table holds the two count ${L('arrays', 'lists')}, and the same two numbers appear above each node, written <code>${IN} / ${OUT}</code>: arrows coming in, then arrows going out. The chips show <code>n</code>, the count a judge needs (<code>n - 1</code>), and <code>i</code>, the person being tested.</p>`,
    });

    const seen = {};
    const repeat = (kind, keep = 2) => (seen[kind] = (seen[kind] || 0) + 1) > keep;

    if (!trust.length) {
      r.step({
        lines: [4], views: views(),
        html: `<p>The <code>trust</code> list is empty, so the counting loop has nothing to read. Every count stays 0.</p>`,
      });
    }
    trust.forEach(([a, b], k) => {
      out[a]++; inn[b]++;
      counted = k;
      const key = a + '-' + b;
      r.step({
        lines: [4, 5, 6], views: views({ t: k, edgeMarks: { [key]: 'cur' }, cellMarks: { ['1,' + (a - 1)]: 'cur', ['0,' + (b - 1)]: 'cur' } }),
        routine: repeat('count'), recap: `${a} trusts ${b}: ${OUT}[${a}] = ${out[a]}, ${IN}[${b}] = ${inn[b]}`,
        html: `<p>Pair ${k + 1} of ${trust.length}: person <b>${a}</b> trusts person <b>${b}</b>.</p>`
          + `<div class="calc">${L(`out[${a}]++`, `out_count[${a}] += 1`)} → ${out[a]} &nbsp;&nbsp; ${L(`in[${b}]++`, `in_count[${b}] += 1`)} → ${inn[b]}</div>`
          + (k === 0 ? `<p>One arrow changes two counts: it leaves ${a}, so ${a} trusts one more person, and it arrives at ${b}, so ${b} is trusted by one more person. <code>t[0]</code> is the first number of the pair and <code>t[1]</code> the second.</p>`
            : k === 1 ? `<p>Same move: the arrow leaves ${a} and arrives at ${b}.</p>` : ''),
      });
      edgeTone[key] = 'done';
      counted = k + 1;
    });

    let judge = -1;
    for (let i = 1; i <= n; i++) {
      const okIn = inn[i] === n - 1, okOut = out[i] === 0;
      const first = i === 1;
      if (okIn && okOut) {
        judge = i;
        nodeTone[i] = 'match';
        const em = {};
        trust.forEach(([a, b]) => { if (b === i) em[a + '-' + b] = 'match'; });
        r.step({
          phase: 1, lines: [8, 9, 10], views: views({ i, edgeMarks: em }), done: true,
          answer: { label: 'Judge', text: i },
          html: `<p>${first ? 'Now test each person against the two rules. ' : ''}Person <b>${i}</b>:</p>`
            + `<div class="calc">${IN}[${i}] = ${inn[i]} == n - 1 = ${n - 1} ✓ &nbsp;&nbsp; ${OUT}[${i}] = ${out[i]} == 0 ✓</div>`
            + `<p><span class="eq">Person ${i} is the judge.</span> ${n === 1 ? 'There is nobody else in town, so "everybody else trusts them" needs 0 people, and they trust nobody.' : `All ${n - 1} other people trust ${i}, and ${i} trusts nobody.`} ${n === 1 ? '' : `There can be only one such person, because a second judge would have to be trusted by person ${i}, who trusts no one. `}Return ${i}.</p>`,
        });
        return r.finish();
      }
      const why = !okIn && !okOut
        ? `only ${inn[i]} of the ${n - 1} others trust ${i}, and ${i} trusts ${out[i]} ${out[i] === 1 ? 'person' : 'people'}`
        : !okIn ? `only ${inn[i]} of the ${n - 1} others trust ${i}`
          : `everyone else trusts ${i}, but ${i} trusts ${out[i]} ${out[i] === 1 ? 'person' : 'people'}, and a judge trusts nobody`;
      const kind = !okIn ? 'lowIn' : 'hasOut';
      r.step({
        phase: 1, lines: [8, 9], views: views({ i, nodeMarks: { [i]: 'bad' } }),
        routine: !first && repeat(kind, 2), recap: `person ${i} is not the judge: in ${inn[i]}, out ${out[i]}`,
        html: `<p>${first ? 'The list has been read once. Now test each person against the two rules. ' : ''}Person <b>${i}</b>:</p>`
          + `<div class="calc">${IN}[${i}] = ${inn[i]} == n - 1 = ${n - 1} ${okIn ? '✓' : '✗'} &nbsp;&nbsp; ${OUT}[${i}] = ${out[i]} == 0 ${okOut ? '✓' : '✗'}</div>`
          + `<p><span class="no">Not the judge:</span> ${why}.${first ? L(' <code>&amp;&amp;</code> means "and": both tests must pass.', ' <code>and</code> joins the two tests: both must pass.') : ''}</p>`,
      });
      nodeTone[i] = 'dim';
    }

    r.step({
      lines: [12], views: views(), done: true, answer: { label: 'Judge', text: '-1 (no judge)' },
      html: `<p>All ${n} people were tested and nobody has <code>${IN} = ${n - 1}</code> together with <code>${OUT} = 0</code>.</p>`
        + `<p><span class="no">There is no judge: return -1.</span> The two counts are exactly the two rules of the problem, so if no person passes both, no person can be the judge.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-the-town-judge',
    category: 'Graphs',
    title: 'Find the Town Judge',
    subtitle: 'Count the arrows into and out of every person',
    goal: 'Find the one person whom everybody else trusts and who trusts nobody, or report that there is no such person.',
    complexity: 'O(n + trust pairs) time · O(n) space',
    idea: 'Each pair [a, b] says "a trusts b". The judge trusts nobody and is trusted by all n − 1 others. Checking each person against the whole list is slow. Reading the list once while counting, for every person, the arrows coming in and going out is enough: the judge is the person with n − 1 in and 0 out.',
    insight: both(`for each pair [a, b]:   out[a]++   in[b]++
<span class="k">judge i  ⇔  in[i] == n - 1  and  out[i] == 0</span>
<span class="k">people are numbered from 1: arrays have n + 1 slots</span>`, `for each pair [a, b]:   out_count[a] += 1   in_count[b] += 1
<span class="k">judge i  ⇔  in_count[i] == n - 1  and  out_count[i] == 0</span>
<span class="k">people are numbered from 1: lists have n + 1 slots</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int findJudge(int n, int[][] trust) {',
        '    int[] in = new int[n + 1];   // in[i]: how many trust i',
        '    int[] out = new int[n + 1];  // out[i]: how many i trusts',
        '    for (int[] t : trust) {      // t = {a, b}: a trusts b',
        '        out[t[0]]++;',
        '        in[t[1]]++;',
        '    }',
        '    for (int i = 1; i <= n; i++) {',
        '        if (in[i] == n - 1 && out[i] == 0)',
        '            return i;',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    presets: [
      { label: 'judge is 3', values: { n: 4,
        nodes: [{ id: 1, x: 0, y: 10 }, { id: 2, x: 0, y: 100 }, { id: 3, x: 45, y: 62 }, { id: 4, x: 100, y: 62 }],
        trust: [[1, 3], [1, 4], [2, 3], [2, 4], [4, 3]] } },
      { label: 'candidate trusts someone', values: { n: 3,
        nodes: [{ id: 1, x: 5, y: 15 }, { id: 2, x: 5, y: 95 }, { id: 3, x: 90, y: 55 }],
        trust: [[1, 3], [2, 3], [3, 1]] } },
      { label: 'not trusted by all', values: { n: 4,
        nodes: [{ id: 1, x: 0, y: 15 }, { id: 2, x: 50, y: 15 }, { id: 3, x: 100, y: 15 }, { id: 4, x: 100, y: 95 }],
        trust: [[1, 4], [2, 4], [1, 2]] } },
      { label: 'one person', values: { n: 1, nodes: [{ id: 1, x: 50, y: 60 }], trust: [] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the trust pair being counted and the two counts it changes' },
      { tone: 'match', label: 'accepted: the judge and the arrows of trust pointing at them' },
      { tone: 'bad', label: 'rejected: a person who fails a rule' },
      { tone: 'done', label: 'finished: pairs already counted' },
      { tone: 'dim', label: 'ruled out: people already tested' },
    ],
    answerHint: both('The judge has in = n − 1 and out = 0.', 'The judge has in_count = n − 1 and out_count = 0.'),
    openAt: 3,
    build,
  });
})();
