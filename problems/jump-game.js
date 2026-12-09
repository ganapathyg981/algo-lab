/* Jump Game: one pass tracking the farthest reachable index. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice();
    const n = a.length, lastIdx = n - 1;
    const r = recorder(['Scan']);
    let farthest = 0;
    const shownAfter = {};                          /* kind of no-gain position -> shown in full after the end was covered */
    let saidKeepScanning = false;                   /* explain once why the scan goes on after the end is covered */

    /* cells before i are settled, cells past the reach are dimmed, the band is where index i can jump to */
    const views = (i, o = {}) => {
      const marks = {};
      const past = farthest > lastIdx;                /* the reach went beyond the list: far sits on the ghost cell */
      const reach = Math.min(farthest, lastIdx);
      for (let k = 0; k < n; k++) {
        if (k > reach) marks[k] = 'dim';
        else if (i != null && k < i) marks[k] = 'done';
      }
      Object.assign(marks, o.marks);
      return [
        { type: 'array', label: 'nums (value = longest jump from that index)', items: a, marks,
          pointers: { i: i != null && i < n ? i : null, far: past ? n : reach },
          window: o.jump ? [o.jump[0], Math.min(o.jump[1], lastIdx)] : undefined },
        { type: 'vars', items: { i: i ?? '–', farthest: past ? `${farthest} (past the end)` : farthest, 'last index': lastIdx }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Goal:</b> you stand on the first position (index 0) of [${a.join(', ')}]: can you reach the last position, index ${lastIdx}? Each number is the longest jump allowed from its position, and shorter jumps are fine too.</p>`
        + `<p><b>The plan:</b> walk left to right and let each reachable position push the farthest reachable index forward; if we ever stand on a position beyond it, the answer is no.</p>`,
    });
    r.step({
      lines: [2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> shows the numbers, with positions (indices) counted from 0. Pointer <code>i</code> will mark the position being examined, and a shaded band will show where it can jump to. Pointer <code>far</code> and the chip <code>farthest</code> both show the largest index known to be reachable, 0 for now because only the start is reachable. The chips also show <code>i</code> and the <code>last index</code>.</p>`,
    });

    let result = true;
    for (let i = 0; i < n; i++) {
      if (i > farthest) {
        result = false;
        r.step({
          lines: [3, 4], views: views(i, { marks: { [i]: 'bad' } }), done: true,
          answer: { label: 'Reaches the end', text: L('false', 'False') },
          html: `<p><span class="no">Index ${i} is past farthest = ${farthest}.</span> No index from 0 to ${farthest} can jump beyond ${farthest}, so index ${i} and everything after it can never be reached. Return <code>${L('false', 'False')}</code>.</p>`,
        });
        break;
      }
      /* Pacing: once the reach covers the end and one later position of this kind (a zero, or a jump that
         adds nothing) has been shown in full, further positions that change nothing are routine. */
      const kind = a[i] === 0 ? 'zero' : 'jump';
      const idle = saidKeepScanning && i + a[i] <= farthest;
      const routine = idle && !!shownAfter[kind];
      if (idle) shownAfter[kind] = true;
      r.step({
        routine, recap: `an index inside the covered part (up to farthest = ${farthest}) was scanned`, lines: [3, 4], views: views(i, { marks: { [i]: 'cur' } }),
        html: `<p>Index ${i} is reachable because ${i} ≤ farthest = ${farthest}. So jumps starting here count.</p>`,
      });
      const cand = i + a[i], old = farthest;
      farthest = Math.max(farthest, cand);
      const grew = farthest > old;
      const say = a[i] === 0
        ? `<p><code>nums[${i}]</code> is 0, so no jump is possible from index ${i}. It cannot push the reach any further.</p>`
        : !grew
          ? `<p>From index ${i} the longest jump is ${a[i]}, landing on index ${cand}. This jump reaches only index ${cand}, which is already covered, so <code>farthest</code> stays ${old}.</p>`
          : cand > lastIdx
            ? `<p>From index ${i} the longest jump is ${a[i]}, landing on index ${cand}, past the end. That is beyond the old reach of ${old}, so <code>farthest</code> becomes ${cand}. Shorter jumps are allowed too, so every index of the list up to the last one, ${lastIdx}, is reachable.</p>`
            : `<p>From index ${i} the longest jump is ${a[i]}, landing on index ${cand}. Shorter jumps are allowed too, so every index up to ${cand} is reachable.</p>`;
      const pastNote = grew && farthest > lastIdx
        ? `<p>${farthest} is past the last index, ${lastIdx}, so the <code>far</code> pointer now sits on the empty cell past the end of the list.</p>` : '';
      let keepNote = '';
      if (!saidKeepScanning && farthest >= lastIdx && i < lastIdx) {
        saidKeepScanning = true;
        keepNote = `<p><code>farthest</code> now covers the last index, so the answer is already sure to be <code>${L('true', 'True')}</code>. This simple version only decides when the loop ends, so it still scans the remaining positions. Nothing they do can change the answer.</p>`;
      }
      r.step({
        routine, recap: `its jump reached nothing new, farthest stays ${farthest}`, lines: [5], views: views(i, { marks: { [i]: 'cur' }, jump: [i, cand], hot: grew ? ['farthest'] : [] }),
        html: `${say}<div class="calc">farthest = max(${old}, ${i} + ${a[i]}) = <b>${farthest}</b>  ${grew ? '<span class="eq">reach grows</span>' : '<span class="rd">no gain</span>'}</div>${pastNote}${keepNote}`,
      });
    }

    if (result) {
      r.step({
        lines: [3, 7], views: views(L(n, lastIdx), { marks: { [lastIdx]: 'match' } }), done: true,
        answer: { label: 'Reaches the end', text: L('true', 'True') },
        html: `<p>${L(`<code>i</code> is now ${n}, which is not less than the list length ${n}, so the loop has ended.`, `<code>range(len(nums))</code> gives the indices 0 to ${lastIdx} and has no more to give, so the loop has ended.`)}</p><p><span class="eq">The scan never met an unreachable index.</span> farthest = ${farthest} covers the last index ${lastIdx}. This is a greedy method: it keeps only the best reach found so far and never goes back to try other routes. That is enough because reachable indices always form one block from 0 to <code>farthest</code>, so that single number tells the whole story. Return <code>${L('true', 'True')}</code>.</p>`,
      });
    }
    return r.finish();
  }

  const insight = no => `<span class="k">invariant: every index in [0, farthest] is reachable</span>
i &gt; farthest   <span class="k">→ nothing can land on i: ${no}</span>
i &lt;= farthest  <span class="k">→ farthest = max(farthest, i + nums[i])</span>`;

  AlgoLab.register({
    id: 'jump-game',
    category: 'Greedy',
    title: 'Jump Game',
    subtitle: 'Track the farthest index you can reach',
    goal: 'Decide whether you can hop from the first position of a list to the last, when each number is the longest hop allowed from its position.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Each number is the longest jump allowed from that index. Can you get from index 0 to the last index? Trying every jump sequence is exponential. You do not need the route at all: if you can reach index k you can reach every index before it, so the only fact worth keeping is the farthest index reachable so far.',
    insight: both(insight('false'), insight('False')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean canJump(int[] nums) {',
        '    int farthest = 0;',
        '    for (int i = 0; i < nums.length; i++) {',
        '        if (i > farthest) return false;',
        '        farthest = Math.max(farthest, i + nums[i]);',
        '    }',
        '    return true;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (0 to 9, up to 10)', type: 'ints', max: 10, min: 1, lo: 0, hi: 9, value: [2, 3, 1, 1, 4] },
    ],
    presets: [
      { label: 'reachable', values: { nums: [2, 3, 1, 1, 4] } },
      { label: 'stuck on a zero', values: { nums: [3, 2, 1, 0, 4] } },
      { label: 'one big jump', values: { nums: [7, 0, 0, 0, 0, 0, 0, 1] } },
      { label: 'zeros hopped over', values: { nums: [2, 0, 2, 0, 0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: index i being scanned' },
      { tone: 'match', label: 'accepted: the last index, reached' },
      { tone: 'bad', label: both('rejected: an index no jump can land on, the reason for false', 'rejected: an index no jump can land on, the reason for False') },
      { tone: 'done', label: 'finished: scanned and reachable' },
      { tone: 'dim', label: 'not in play: beyond the farthest reach so far' },
      { label: 'shaded band = where index i can jump to · far = farthest reach' },
    ],
    answerHint: 'Not decided yet',
    openAt: 5,
    build,
  });
})();
