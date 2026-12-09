/* Wiggle Subsequence: count the turning points. Each time the direction flips, the subsequence gets one number longer. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const PD = L('prevDiff', 'prev_diff');
    const a = nums.slice(), n = a.length;
    const r = recorder(['Scan']);
    /* the answer strip shows only what a step carries, so every step carries the running answer */
    const step = o => r.step(o.answer || !(count > 1) ? o : { ...o, answer: { label: 'Longest so far', text: count } });
    let prevDiff = 0, count = 1;
    const picked = [0];                 /* indices of one longest wiggle so far: for the picture only, the code keeps just count */
    const dir = d => (d > 0 ? 'up' : 'down');
    const sign = d => (d > 0 ? '+' + d : String(d));

    const views = (i, o = {}) => {
      const marks = {};
      picked.forEach(p => { marks[p] = 'match'; });
      const pm = {};
      picked.forEach((_, k) => { pm[k] = 'match'; });
      return [
        { type: 'array', kind: 'bars', label: 'nums: one bar per number', items: a, marks: { ...marks, ...(o.marks || {}) }, pointers: { i } },
        { type: 'array', label: 'one longest wiggle found so far', items: picked.map(p => a[p]), marks: { ...pm, ...(o.pm || {}) }, showIndex: false },
        { type: 'vars', items: { diff: o.diff ?? '–', [PD]: o.prev ?? prevDiff, count }, hot: o.hot || [] },
      ];
    };

    step({
      lines: [1], views: views(null),
      html: `<p><b>Goal:</b> a <b>subsequence</b> is what is left after crossing out some numbers and keeping the rest in order. It <b>wiggles</b> when its steps strictly alternate: up, down, up, down (or down, up, ...). Find the length of the longest wiggle hidden in [${a.join(', ')}].</p>`
        + `<p><b>The plan:</b> trying every way to cross numbers out doubles the work with each extra number. The trick: walk left to right and only watch the direction of each step. Every time the direction <i>flips</i>, the wiggle can grow by one.</p>`,
    });
    step({
      lines: [2], views: views(null, { hot: [PD, 'count'] }),
      html: `<p><b>Reading the picture:</b> each bar is one number of <code>nums</code>, with its position (index) underneath; the pointer <code>i</code> will mark the number being read. The row below shows one longest wiggle found so far, and those numbers are green in the bars too. The code does not store that row, it only keeps its length in <code>count</code>. <code>diff</code> is the current step (this number minus the one before it) and <code>${PD}</code> is the last step that was counted.</p>`
        + `<p><code>count</code> starts at 1 because the first number, ${a[0]}, is a wiggle by itself. <code>${PD}</code> starts at 0, meaning "no direction yet".</p>`,
    });

    const seen = {};
    const said = {};
    for (let i = 1; i < n; i++) {
      const diff = a[i] - a[i - 1], was = prevDiff;
      const calc = `<div class="calc">diff = nums[${i}] - nums[${i - 1}] = ${a[i]} - ${a[i - 1]} = <b>${sign(diff)}</b></div>`;
      const turns = (diff > 0 && prevDiff <= 0) || (diff < 0 && prevDiff >= 0);
      if (turns) {
        count++; prevDiff = diff;
        picked.push(i);
        const first = was === 0;
        const kind = first ? 'first' : 'turn';
        step({
          lines: diff > 0 ? [3, 4, 5, 7, 8, 9] : [3, 4, 5, 6, 7, 8, 9],
          views: views(i, { diff: sign(diff), marks: { [i]: 'cur', [i - 1]: 'read' }, pm: { [picked.length - 1]: 'cur' }, hot: ['diff', PD, 'count'] }),
          answer: { label: 'Longest so far', text: count },
          html: `<p>From ${a[i - 1]} to ${a[i]} the step goes <b>${dir(diff)}</b>.</p>${calc}`
            + (first
              ? `<p><code>${PD}</code> is 0: there is no direction yet, so any real step counts. <span class="eq">${a[i]} joins the wiggle.</span></p>`
              : `<p>The last counted step was ${sign(was)} (${dir(was)}), and this one goes ${dir(diff)}: <span class="eq">the direction flipped, so ${a[i]} joins the wiggle.</span></p>`)
            + `<div class="calc">count = ${count - 1} + 1 = <b>${count}</b>, ${PD} = <b>${sign(diff)}</b></div>`
            + (said[kind] ? '' : first
              ? L(`<p>The test in the code is <code>diff &gt; 0 &amp;&amp; prevDiff &lt;= 0</code> for a turn upward and <code>diff &lt; 0 &amp;&amp; prevDiff &gt;= 0</code> for a turn downward. <code>&amp;&amp;</code> means "and", <code>||</code> means "or". The <code>=</code> in <code>&lt;=</code> and <code>&gt;=</code> is what lets the very first step through.</p>`,
                `<p>The test in the code is <code>diff &gt; 0 and prev_diff &lt;= 0</code> for a turn upward and <code>diff &lt; 0 and prev_diff &gt;= 0</code> for a turn downward. The <code>if</code> joins the two with <code>or</code>: either one is enough. The <code>=</code> in <code>&lt;=</code> and <code>&gt;=</code> is what lets the very first step through.</p>`)
              : `<p>${a[i - 1]} was a turning point: a ${was > 0 ? 'peak (the top of a climb)' : 'valley (the bottom of a drop)'}.</p>`),
        });
        said[kind] = true;
      } else if (diff === 0) {
        const routine = (seen.flat = (seen.flat || 0) + 1) > 2;
        step({
          routine, recap: `${a[i]} equals the number before it: nothing changed`,
          lines: [3, 4, 5, 6, 7], views: views(i, { diff: 0, marks: { [i]: 'cur', [i - 1]: 'read' }, hot: ['diff'] }),
          html: `<p>From ${a[i - 1]} to ${a[i]} there is no step at all.</p>${calc}<p>A wiggle needs strict ups and downs, so an equal number can never add to it. Both tests are false: <code>count</code> stays ${count} and <code>${PD}</code> stays ${sign(prevDiff)}.</p>`,
        });
      } else {
        const old = a[picked[picked.length - 1]];
        picked[picked.length - 1] = i;
        const routine = (seen.same = (seen.same || 0) + 1) > 2;
        step({
          routine, recap: `still going ${dir(diff)}: the end of the wiggle moved from ${old} to ${a[i]}, count stays ${count}`,
          lines: [3, 4, 5, 6, 7], views: views(i, { diff: sign(diff), marks: { [i]: 'cur', [i - 1]: 'read' }, pm: { [picked.length - 1]: 'cur' }, hot: ['diff'] }),
          html: `<p>From ${a[i - 1]} to ${a[i]} the step goes <b>${dir(diff)}</b>.</p>${calc}`
            + `<p>The last counted step was ${sign(was)}, also ${dir(was)}: <span class="rd">same direction, no flip</span>, so <code>count</code> stays ${count}.</p>`
            + (said.same
              ? `<p>The wiggle's last number is swapped from ${old} to ${a[i]}: same length, more room to turn.</p>`
              : `<p>Two steps the same way cannot both be in a wiggle. But the wiggle does not get worse: swap its last number ${old} for ${a[i]}. The length is the same, and ending ${diff > 0 ? 'higher' : 'lower'} leaves more room for the next step ${diff > 0 ? 'down' : 'up'}. The picture shows the swap; the code needs no change for it, because only the length is asked for.</p>`),
        });
        said.same = true;
      }
    }

    const seq = picked.map(p => a[p]);
    step({
      lines: [12], views: views(null), done: true, answer: { label: 'Longest wiggle', text: count },
      html: `<p>${n === 1 ? 'There is only one number, so the loop never runs.' : 'Every number is read.'} <span class="eq">Return count = ${count}.</span> One wiggle of that length: ${seq.join(', ')}.</p>`
        + `<p><b>Why the greedy choice is safe:</b> inside one climb or one drop, a wiggle can use at most one step, so the answer can never be more than the number of direction flips plus one. Keeping the most extreme number of each run (its peak or its valley) reaches exactly that many, so counting flips gives the longest wiggle.</p>`,
    });
    return r.finish();
  }

  const insight = (pd, inc, pad) => `<span class="k">diff = nums[i] - nums[i-1], ${pd} = last counted step</span>
diff &gt; 0 and ${pd} &lt;= 0${pad}   <span class="k">→ turned up:   ${inc}, ${pd} = diff</span>
diff &lt; 0 and ${pd} &gt;= 0${pad}   <span class="k">→ turned down: ${inc}, ${pd} = diff</span>
otherwise                    <span class="k">→ same direction or flat: nothing</span>`;

  AlgoLab.register({
    id: 'wiggle-subsequence',
    category: 'Greedy',
    title: 'Wiggle Subsequence',
    subtitle: 'Count how often the direction flips',
    goal: 'Find the longest run of picked numbers that goes up, down, up, down in turn.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Cross out numbers so that the rest strictly alternates between rising and falling, and keep as many as possible. Trying every subsequence is exponential. Only the turning points matter: each time the direction of the step flips, the wiggle grows by one, and steps that continue the same way add nothing.',
    insight: both(insight('prevDiff', 'count++', ' '), insight('prev_diff', 'count += 1', '')),
    code: {
      lang: 'Java',
      lines: [
        'static int wiggleMaxLength(int[] nums) {',
        '    int prevDiff = 0, count = 1;',
        '    for (int i = 1; i < nums.length; i++) {',
        '        int diff = nums[i] - nums[i - 1];',
        '        boolean turnsUp = diff > 0 && prevDiff <= 0;',
        '        boolean turnsDown = diff < 0 && prevDiff >= 0;',
        '        if (turnsUp || turnsDown) {',
        '            count++;',
        '            prevDiff = diff;',
        '        }',
        '    }',
        '    return count;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 30, up to 10)', type: 'ints', max: 10, min: 1, lo: 1, hi: 30, value: [1, 17, 5, 10, 13, 15, 10, 5, 16, 8] },
    ],
    presets: [
      { label: 'climbs and drops', values: { nums: [1, 17, 5, 10, 13, 15, 10, 5, 16, 8] } },
      { label: 'every step flips', values: { nums: [1, 7, 4, 9, 2, 5] } },
      { label: 'only rising', values: { nums: [1, 2, 3, 4, 5, 6, 7, 8] } },
      { label: 'equal numbers', values: { nums: [3, 3, 3, 5, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read' },
      { tone: 'read', label: 'comparing: the number just before it' },
      { tone: 'match', label: 'accepted: numbers of the longest wiggle so far' },
    ],
    answerHint: 'Longest so far: 1',
    openAt: 4,
    build,
  });
})();
