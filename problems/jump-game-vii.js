/* Jump Game VII: explore reachable indices from a queue, never scanning the same index twice. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ s, minJump, maxJump }, L) {
    if (!/^[01]+$/.test(s)) throw new Error('s may contain only the characters 0 and 1.');
    if (s[0] !== '0') throw new Error('s must start with 0: that is where you stand.');
    if (s.length < 2) throw new Error('s needs at least 2 characters.');
    if (minJump > maxJump) throw new Error(L('minJump must be at most maxJump.', 'min_jump must be at most max_jump.'));
    const a = s.split('');
    const n = a.length, lastIdx = n - 1;
    const r = recorder(['Explore']);
    const queue = [0];
    const state = { 0: 'path' };                    /* index -> tone: waiting in the queue (path) or explored (done) */
    let farthest = 0;
    let pops = 0, zeros = 0, ones = 0, skips = 0;

    const views = (i, o = {}) => {
      const marks = { ...state, ...(o.marks || {}) };
      const qMarks = {};
      queue.forEach((_, k) => { qMarks[k] = 'path'; });
      return [
        { type: 'array', label: 's (0 = you may stand here, 1 = blocked)', items: a, marks,
          pointers: { i: i != null ? i : null, j: o.j != null ? o.j : null, far: Math.min(farthest, n) },
          window: o.win || undefined },
        { type: 'array', kind: 'queue', label: 'queue (reached indices waiting to be explored)', items: queue.slice(), marks: qMarks, emptyText: '(empty)' },
        { type: 'vars', items: { [L('minJump', 'min_jump')]: minJump, [L('maxJump', 'max_jump')]: maxJump, i: i ?? '–', start: o.start ?? '–', end: o.end ?? '–', farthest: farthest > lastIdx ? `${farthest} (past the end)` : farthest }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><b>Goal:</b> you stand on index 0 of the string ${esc(s)}. From index i you may jump forward by at least ${minJump} and at most ${maxJump} positions, and you may only land on a <code>0</code>. Can you reach the last index, ${lastIdx}?</p>`
        + `<p><b>The plan:</b> keep a list of indices known to be reachable and explore them one by one, adding every new <code>0</code> they can jump to. Done plainly, each index re-checks up to ${maxJump - minJump + 1} landing spots that earlier indices already checked. The trick: remember the farthest index already checked, and start each scan just after it.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>s</code> shows the characters, with positions (indices) counted from 0. The <code>queue</code> is a waiting line: indices join at the back and leave from the front, so they are explored in the order they were reached.${L('', ' In the code it is a <code>deque</code>, Python\'s double-ended queue, which adds at the back and removes from the front quickly.')} It already holds index 0, the start. Pointer <code>i</code> will mark the index being explored, the shaded band its landing spots still to check, and <code>j</code> the spot being checked. Pointer <code>far</code> and the chip <code>farthest</code> mark how far the checking has got.</p>`,
    });

    let result = false;
    while (queue.length && !result) {
      const i = queue.shift();
      state[i] = 'cur';
      const start = Math.max(i + minJump, farthest + 1);
      const end = Math.min(i + maxJump, lastIdx);
      const empty = start > end;
      const skipped = farthest + 1 > i + minJump;
      pops++;
      const calc = `<div class="calc">start = max(${i} + ${minJump}, ${farthest} + 1) = max(${i + minJump}, ${farthest + 1}) = <b>${start}</b></div><div class="calc">end = min(${i} + ${maxJump}, ${n} − 1) = min(${i + maxJump}, ${lastIdx}) = <b>${end}</b></div>`;
      let say = pops === 1
        ? `<p>Take the front of the queue: index ${i}. <code>${L('poll()', 'popleft()')}</code> removes the front item and hands it back. From ${i} the rules allow landing on ${i} + ${minJump} = ${i + minJump} up to ${i} + ${maxJump} = ${i + maxJump}. <code>${L('Math.max', 'max')}</code> and <code>${L('Math.min', 'min')}</code> give the larger and the smaller of two numbers: the scan must not begin at or before <code>farthest</code>, and must not run past the last index.</p>`
        : `<p>Take the front of the queue: index ${i}. Its jumps can land on ${i + minJump} up to ${i + maxJump}.</p>`;
      if (skipped && !empty) {
        skips++;
        say += `<p><span class="rd">Indices up to ${farthest} have already been dealt with</span>${skips === 1 ? ': every reachable <code>0</code> among them is already in the queue or explored, and checking them again would change nothing' : ''}. So the scan starts at ${start}.</p>`;
      }
      let tail = '';
      if (empty) {
        farthest = i + maxJump;
        tail = `<p><span class="rd">start is past end, so there is nothing new to check from index ${i}.</span> ${i + minJump > lastIdx ? `Even the shortest jump lands past the last index.` : `Everything in its range was already checked.`} <code>farthest</code> becomes ${i} + ${maxJump} = ${farthest}.</p>`;
      }
      r.step({
        lines: empty ? [5, 6, 7, 8, 15] : [5, 6, 7, 8],
        views: views(i, { start, end, win: empty ? undefined : [start, end], hot: empty ? ['start', 'end', 'farthest'] : ['start', 'end'] }),
        html: say + calc + tail,
      });
      if (empty) { state[i] = 'done'; continue; }

      for (let j = start; j <= end; j++) {
        const isLast = j === end;
        if (a[j] === '0' && j === lastIdx) {
          result = true;
          r.step({
            lines: [9, 10, 11], views: views(i, { start, end, j, win: [start, end], marks: { [j]: 'match' } }), done: true,
            answer: { label: 'Reaches the end', text: L('true', 'True') },
            html: `<p><code>s[${j}]</code> is <code>0</code> and ${j} is the last index. <span class="eq">A jump from index ${i} lands on the end: return <code>${L('true', 'True')}</code>.</span></p>`
              + `<p>The method is greedy: it takes what looks best right now, checking each index once at the first moment it comes into range, and never goes back. That is safe because indices leave the queue from left to right, so every reachable <code>0</code> at or before <code>far</code> has already been found, and that never changes afterwards.</p>`,
          });
          break;
        }
        let html, marks, lines;
        if (a[j] === '0') {
          queue.push(j); state[j] = 'path'; zeros++;
          marks = {};
          lines = [9, 10, 11, 12];
          html = `<p><code>s[${j}]</code> is <code>0</code>, so a jump from ${i} can land on index ${j}. <span class="eq">Index ${j} is reachable</span>${j === lastIdx ? '' : ', but it is not the last index'}: add it to the back of the queue to explore later.</p>`
            + (zeros === 1 ? `<p><code>${L('s.charAt(j)', 's[j]')}</code> reads the character at position j of the string.</p>` : '');
        } else {
          ones++;
          marks = { [j]: 'bad' };
          lines = [9, 10];
          html = `<p><code>s[${j}]</code> is <code>1</code>: <span class="no">blocked</span>, nobody can land on index ${j}.${j === lastIdx ? ' This is the last index, so no jump can ever finish here.' : ''} Nothing joins the queue.</p>`;
        }
        if (isLast) {
          farthest = i + maxJump;
          lines = lines.concat([15]);
          html += `<p>That was the last spot in the band. Record how far the checking has got: <code>farthest</code> = ${i} + ${maxJump} = ${farthest}.</p>`;
        }
        r.step({
          lines, views: views(i, { start, end, j, win: [start, end], marks, hot: isLast ? ['farthest'] : [] }),
          html,
        });
      }
      state[i] = 'done';
    }

    if (!result) {
      r.step({
        lines: [5, 17], views: views(null, { marks: { [lastIdx]: 'bad' } }), done: true,
        answer: { label: 'Reaches the end', text: L('false', 'False') },
        html: `<p><span class="no">The queue is empty</span>: every reachable index has been explored and none of them could land on the last index, ${lastIdx}${a[lastIdx] === '1' ? ', which is a blocked <code>1</code>' : ''}. Return <code>${L('false', 'False')}</code>.</p>`
          + `<p>The method is greedy: it takes what looks best right now, checking each index once at the first moment it comes into range, and never goes back. That is safe because indices leave the queue from left to right, so every reachable <code>0</code> at or before <code>far</code> has already been found, and that never changes afterwards. Nothing was missed.</p>`,
      });
    }
    return r.finish();
  }

  const idea = (lo, hi) => `From index i you may jump to any j with i + ${lo} ≤ j ≤ i + ${hi} where s[j] is 0. Exploring every reachable index and scanning its whole range is O(n × ${hi}), because the ranges of neighbouring indices overlap. Keeping the farthest index already scanned lets each new scan start just past it, so every index is looked at once.`;
  const insight = (lo, hi, zero, yes) => `<span class="k">queue = reached indices, explored left to right</span>
start = max(i + ${lo}, farthest + 1)   <span class="k">skip what was already checked</span>
end   = min(i + ${hi}, n - 1)
s[j] == ${zero}  <span class="k">→ reachable: last index? ${yes} : join the queue</span>`;

  AlgoLab.register({
    id: 'jump-game-vii',
    category: 'Greedy',
    title: 'Jump Game VII',
    subtitle: 'Explore reachable zeros from a queue, never re-check an index',
    goal: 'Decide whether you can hop from the first to the last character of a 0/1 string, when every hop has a smallest and a largest allowed length and may only land on a 0.',
    complexity: 'O(n) time · O(n) space',
    idea: both(idea('minJump', 'maxJump'), idea('min_jump', 'max_jump')),
    insight: both(insight('minJump', 'maxJump', "'0'", 'true'), insight('min_jump', 'max_jump', '"0"', 'True')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean canReach(String s, int minJump, int maxJump) {',
        '    int n = s.length(), farthest = 0;',
        '    Queue<Integer> queue = new ArrayDeque<>();',
        '    queue.add(0);',
        '    while (!queue.isEmpty()) {',
        '        int i = queue.poll();',
        '        int start = Math.max(i + minJump, farthest + 1);',
        '        int end = Math.min(i + maxJump, n - 1);',
        '        for (int j = start; j <= end; j++) {',
        '            if (s.charAt(j) == \'0\') {',
        '                if (j == n - 1) return true;',
        '                queue.add(j);',
        '            }',
        '        }',
        '        farthest = i + maxJump;',
        '    }',
        '    return false;',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 's (0s and 1s, starts with 0, 2 to 12 long)', type: 'text', max: 12, min: 2, value: '011010' },
      { id: 'minJump', label: both('minJump', 'min_jump'), type: 'int', lo: 1, hi: 11, value: 2 },
      { id: 'maxJump', label: both('maxJump', 'max_jump'), type: 'int', lo: 1, hi: 11, value: 3 },
    ],
    presets: [
      { label: 'reachable', values: { s: '011010', minJump: 2, maxJump: 3 } },
      { label: 'stuck', values: { s: '01101110', minJump: 2, maxJump: 3 } },
      { label: 'overlapping ranges', values: { s: '00000000', minJump: 2, maxJump: 4 } },
      { label: 'end is blocked', values: { s: '0101', minJump: 1, maxJump: 2 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: index i being explored' },
      { tone: 'match', label: 'accepted: the last index, reached' },
      { tone: 'bad', label: 'rejected: a blocked 1, or a last index that cannot be reached' },
      { tone: 'path', label: 'remembered: reached indices waiting in the queue' },
      { tone: 'done', label: 'finished: explored indices' },
      { label: 'shaded band = landing spots being checked (start to end) · far = last index already checked' },
    ],
    answerHint: 'Not decided yet',
    openAt: 3,
    build,
  });
})();
