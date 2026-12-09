/* Matchsticks to Square: backtracking, longest stick first, each stick tried on each of the four sides. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int[] sides = new int[4];',
    '',
    'static boolean makesquare(int[] sticks) {',
    '    int total = 0;',
    '    for (int s : sticks) total += s;',
    '    if (total % 4 != 0) return false;',
    '    Arrays.sort(sticks);',
    '    return place(sticks, sticks.length - 1, total / 4);',
    '}',
    '',
    'static boolean place(int[] sticks, int i, int target) {',
    '    if (i < 0) return true;',
    '    for (int j = 0; j < 4; j++) {',
    '        if (sides[j] + sticks[i] > target) continue;',
    '        sides[j] += sticks[i];      // choose',
    '        // explore: place the remaining sticks',
    '        if (place(sticks, i - 1, target)) return true;',
    '        sides[j] -= sticks[i];      // undo',
    '        if (sides[j] == 0) break;',
    '    }',
    '    return false;',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    total: L('int total'), sum: L('total += s'), div: L('total % 4'), sort: L('Arrays.sort'), start: L('return place('),
    base: L('if (i < 0)'), loop: L('for (int j'), full: L('> target'), choose: L('+= sticks[i]'), explore: L('if (place('),
    undo: L('-= sticks[i]'), brk: L('== 0) break'), fail: L('    return false;'),
  };

  function build({ sticks }, pick) {
    const T = pick('true', 'True'), F = pick('false', 'False'), fn = pick('method', 'function');
    const K = 4, n = sticks.length;
    const r = recorder(['Check the total', 'Backtrack']);
    let count = 0;
    const step = o => { if (++count > 220) throw new Error('This input needs too many steps to show. Try fewer sticks.'); r.step(o); };

    let a = sticks.slice();                     /* shown order: as given first, then sorted ascending */
    const total = a.reduce((x, y) => x + y, 0), target = total / K;
    const sides = Array(K).fill(0), holds = Array.from({ length: K }, () => []);
    const where = Array(n).fill(null);          /* where[i] = side holding stick i, or null */
    let started = false;
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));

    const views = (i, j, o = {}) => {
      const sm = {}, dm = {};
      where.forEach((w, k) => { if (w != null) sm[k] = 'match'; });
      if (started) sides.forEach((v, k) => { if (v === target) dm[k] = 'match'; });
      return [
        { type: 'vars', items: [['total', total], ['target per side', started ? target : '–'], ['i', i ?? '–'], ['stick', i == null || i < 0 ? '–' : a[i]], ['j', j ?? '–']], hot: o.hot || [] },
        { type: 'array', label: started ? 'sticks, sorted from shortest to longest (the code walks from the right end)' : 'sticks, in the order given', items: a,
          marks: { ...sm, ...(o.stick || {}) }, pointers: { i: i != null && i >= 0 ? i : null } },
        { type: 'array', label: `sides: the length laid on each side so far${started ? ` (each must reach ${target})` : ''}`, items: sides.slice(),
          marks: { ...dm, ...(o.side || {}) }, pointers: { j: j ?? null } },
        { type: 'vars', items: holds.map((h, k) => [`side ${k} holds`, h.length ? h.join(' + ') : 'nothing']) },
      ];
    };
    const ans = () => ({ label: 'Sticks placed', text: `${where.filter(w => w != null).length} of ${n}` });

    step({
      phase: 0, lines: [LN.total, LN.sum, LN.div], views: views(null, null),
      html: `<p>Goal: use <b>every</b> one of these ${n} matchsticks (lengths ${a.join(', ')}) exactly once, without breaking any, to form a square. A square has four sides of equal length, so the sticks must be split into four groups with the same total.</p>`
        + `<p>Plan: <b>backtracking</b>, which is three moves repeated: <b>choose</b> a side for the next stick, <b>explore</b> by going on to the stick after it, and <b>undo</b> the choice if that leads nowhere. Trying every way to hand ${n} sticks to 4 sides is 4 × 4 × … = ${Math.pow(4, n).toLocaleString('en-US')} ways; the trick is to stop a line of attempts the moment a side would grow too long.</p>`,
    });
    step({
      lines: [LN.total, LN.sum, LN.div], views: views(null, null),
      html: `<p>Reading the picture: the row <b>sticks</b> lists the stick lengths, and pointer <code>i</code> will mark the stick being placed. The row <b>sides</b> has four cells, one per side of the square, each showing the length laid on that side so far, and pointer <code>j</code> will mark the side being tried. The chips under it name the sticks each side holds. The top chips show the <code>total</code> of all sticks and the <code>target</code> every side must reach.</p>`,
    });

    if (total % K !== 0) {
      step({
        lines: [LN.sum, LN.div], views: views(null, null, { hot: ['total'] }), done: true, answer: { label: 'Can make a square', text: F },
        html: `<p>Add up all the sticks and divide by 4. The <code>%</code> sign gives the remainder of a division.</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b>, and ${total} % 4 = <b>${total % K}</b></div><p><span class="no">The total does not split into four equal whole sides</span>, so no square is possible. Return ${F} without placing a single stick.</p>`,
      });
      return r.finish();
    }
    step({
      lines: [LN.sum, LN.div], views: views(null, null, { hot: ['total'] }), answer: ans(),
      html: `<p>Add up all the sticks and divide by 4. The <code>%</code> sign gives the remainder of a division, and here it is 0.</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b>, target = ${total} ${pick('/', '//')} 4 = <b>${target}</b></div><p>${pick('', '<code>//</code> is division that keeps only the whole number. ')}So every side must end at exactly ${target}. This does not yet prove a square exists; the sticks still have to fit.</p>`,
    });
    a = a.slice().sort((x, y) => x - y);
    started = true;
    step({
      phase: 1, lines: [LN.sort, LN.start], views: views(n - 1, null, { hot: ['target per side', 'i'], stick: { [n - 1]: 'cur' } }), answer: ans(),
      html: `<p>Sort the sticks. ${pick('Java sorts', '<code>sticks.sort()</code> sorts')} from shortest to longest, so the code starts at the <b>right end</b>, <code>i = ${n - 1}</code>, and walks left: the longest stick, ${a[n - 1]}, is placed first.</p><p>Why longest first? A long stick fits in very few places, so a wrong choice is found out after a few steps. Placing short sticks first lets many wrong arrangements grow large before the long sticks expose them.</p>`,
    });

    /* Pacing: a placement or an undo is never routine. A "too long for this side" rejection is routine once it has
       been shown in full twice, except the first rejection of every visit to a stick, so no stick is tried off-screen. */
    let shownRej = 0, saidRec = false, saidBreak = false, saidUndo = false;

    function place(i) {
      if (i < 0) return { ok: true };
      const s = a[i];
      const noRoom = [], dead = [];
      let skipped = null, seen = false;
      for (let j = 0; j < K; j++) {
        if (sides[j] + s > target) {
          const routine = ++shownRej > 2 && seen;
          seen = true;
          noRoom.push(j);
          step({
            routine, recap: 'a side with too little room for the stick',
            lines: [LN.loop, LN.full], views: views(i, j, { hot: ['j'], stick: { [i]: 'cur' }, side: { [j]: 'bad' } }), answer: ans(),
            html: `<p>Stick ${s} (index ${i}) on side ${j}? <span class="no">Rejected.</span> Side ${j} already holds ${sides[j]}, and the stick would push it past the target.</p><div class="calc">${sides[j]} + ${s} = ${sides[j] + s} &gt; ${target}</div><p>${j + 1 < K ? `<code>continue</code> skips to the next side.` : `Side ${j} was the last side.`}</p>`,
          });
          continue;
        }
        const before = sides[j];
        sides[j] += s; holds[j].push(s); where[i] = j;
        const rec = saidRec ? (i > 0 ? `<b>Explore</b>: call <code>place</code> for the next stick, ${a[i - 1]} at index ${i - 1}.` : `<b>Explore</b>: call <code>place</code> with <code>i = -1</code>.`)
          : `<b>Explore</b>: the ${fn} now calls itself for the next stick${i > 0 ? `, ${a[i - 1]} at index ${i - 1}` : ''}. This is recursion: a ${fn} calling itself, and coming back to this spot when that call is finished.`;
        saidRec = true;
        step({
          lines: [LN.loop, LN.full, LN.choose, LN.explore], views: views(i, j, { hot: ['j'], stick: { [i]: 'cur' }, side: { [j]: sides[j] === target ? 'match' : 'cur' } }), answer: ans(),
          html: `<p>Stick ${s} (index ${i}) on side ${j}? It fits. <b>Choose</b> side ${j}.</p><div class="calc">sides[${j}] = ${before} + ${s} = <b>${sides[j]}</b>${sides[j] === target ? `, exactly the target ${target}: this side is complete` : `, room left: ${target} - ${sides[j]} = ${target - sides[j]}`}</div><p>${rec}</p>`,
        });
        const sub = place(i - 1);
        if (sub.ok) return sub;
        sides[j] -= s; holds[j].pop(); where[i] = null;
        const empty = sides[j] === 0, last = j === K - 1;
        let tail;
        if (empty && !last) {
          skipped = j + 1;
          tail = saidBreak ? `Side ${j} is empty again, so <code>break</code>: the other empty sides would fail the same way.`
            : `Side ${j} is <b>empty again</b>. Every side after it is empty too, and an empty side is the same as any other empty side: stick ${s} would fail there in exactly the same way. So <code>break</code> leaves the loop instead of repeating the same failure on side${K - j - 1 > 1 ? 's' : ''} ${list(Array.from({ length: K - j - 1 }, (_, t) => j + 1 + t))}.`;
          saidBreak = true;
        } else tail = last ? (empty ? `Side ${j} is empty again, and it was the last side anyway, so the loop ends.` : `Side ${j} was the last side.`) : `The loop moves on to side ${j + 1}.`;
        const undoNote = saidUndo ? '' : ` Undoing puts the picture back exactly as it was before the choice, so the next choice starts clean.`;
        saidUndo = true;
        dead.push(j);
        step({
          lines: empty ? [LN.explore, LN.undo, LN.brk] : [LN.explore, LN.undo], views: views(i, j, { hot: ['j'], stick: { [i]: 'bad' }, side: { [j]: 'bad' } }), answer: ans(),
          html: `<p><span class="no">Dead end.</span> ${sub.why}</p><p><b>Undo</b>: take stick ${s} (index ${i}) back off side ${j}.${undoNote}</p><div class="calc">sides[${j}] = ${sides[j] + s} - ${s} = <b>${sides[j]}</b></div><p>${tail}</p>`,
        });
        if (empty) break;
      }
      const parts = [];
      const sd = xs => `side${xs.length > 1 ? 's' : ''} ${list(xs)}`;
      if (noRoom.length === K) parts.push('none of the four sides has room for it');
      else {
        if (noRoom.length) parts.push(`${sd(noRoom)} ${noRoom.length > 1 ? 'have' : 'has'} no room for it`);
        if (dead.length) parts.push(`putting it on ${sd(dead)} led to a dead end`);
        if (skipped != null && skipped < K) parts.push(`${sd(Array.from({ length: K - skipped }, (_, t) => skipped + t))} ${K - skipped > 1 ? 'were skipped because they are' : 'was skipped because it is'} just as empty`);
      }
      return { ok: false, why: `Stick ${s} (index ${i}) could not be placed: ${list(parts)}.`, i };
    }
    const out = place(n - 1);

    if (out.ok) {
      step({
        lines: [LN.base], views: views(-1, null, { hot: ['i'] }), done: true, answer: { label: 'Can make a square', text: T },
        html: `<p><code>i = -1</code>: there is no stick left to place. <span class="eq">Return ${T}.</span> This is correct because every stick sits on a side, no side was ever allowed past ${target}, and four sides that are each at most ${target} and add up to ${total} must each be exactly ${target}.</p><div class="calc">${holds.map(h => h.join(' + ') + ' = ' + target).join('<br>')}</div>`,
      });
    } else {
      step({
        lines: [LN.fail], views: views(n - 1, null, { stick: { [n - 1]: 'bad' } }), done: true, answer: { label: 'Can make a square', text: F },
        html: `<p><span class="no">Return ${F}.</span> ${out.why} The longest stick has to go on some side, and since empty sides are all alike, every arrangement has been ruled out, so no square exists.</p>`,
      });
    }
    return r.finish();
  }

  const insight = div => `target = ${div}  <span class="k">(no square if total % 4 != 0)</span>
<span class="k">choose</span>  sides[j] += stick   <span class="k">only if sides[j] + stick &lt;= target</span>
<span class="k">undo</span>    sides[j] -= stick   <span class="k">when the later sticks do not fit</span>
<span class="k">an empty side that failed: all empty sides fail, so break</span>`;

  AlgoLab.register({
    id: 'matchsticks-to-square',
    category: 'Backtracking',
    title: 'Matchsticks to Square',
    subtitle: 'Longest stick first, four sides, undo on a dead end',
    goal: 'Decide whether all the matchsticks can be laid out, unbroken and each used once, as the four equal sides of a square.',
    complexity: 'O(4ⁿ) time worst case · O(n) space',
    idea: 'Every stick must go on one of four sides, and all four sides must end at total / 4. Trying every assignment is 4ⁿ possibilities. Backtracking places one stick at a time, refuses a side the stick would overfill, and takes the stick back when the sticks after it cannot be placed. Placing the longest sticks first makes bad choices fail early.',
    insight: both(insight('total / 4 '), insight('total // 4')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'sticks', label: 'Stick lengths (4 to 8)', type: 'ints', max: 8, min: 4, lo: 1, hi: 20, value: [1, 1, 2, 2, 2] },
    ],
    presets: [
      { label: 'square, no undo', values: { sticks: [1, 1, 2, 2, 2] } },
      { label: 'square after undos', values: { sticks: [7, 7, 3, 3, 2, 2, 2, 2] } },
      { label: 'right total, no square', values: { sticks: [3, 3, 3, 3, 4] } },
      { label: 'total not divisible', values: { sticks: [1, 2, 3, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the stick being placed and the side it goes on' },
      { tone: 'match', label: 'accepted: a stick that is on a side, or a side that has reached the target' },
      { tone: 'bad', label: 'rejected: a side with too little room, or a stick taken back on undo' },
    ],
    answerHint: both('true or false appears once every stick is placed or every option has failed', 'True or False appears once every stick is placed or every option has failed'),
    openAt: 5,
    build,
  });
})();
