/* Partition to K Equal Sum Subsets: backtracking, largest number first, each number tried in each of k buckets. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static int[] buckets;',
    '',
    'static boolean canPartitionKSubsets(int[] nums, int k) {',
    '    int total = 0;',
    '    for (int x : nums) total += x;',
    '    if (total % k != 0) return false;',
    '    Arrays.sort(nums);',
    '    buckets = new int[k];',
    '    return place(nums, nums.length - 1, total / k);',
    '}',
    '',
    'static boolean place(int[] nums, int i, int target) {',
    '    if (i < 0) return true;',
    '    for (int j = 0; j < buckets.length; j++) {',
    '        if (buckets[j] + nums[i] > target) continue;',
    '        buckets[j] += nums[i];      // choose',
    '        // explore: place the remaining numbers',
    '        if (place(nums, i - 1, target)) return true;',
    '        buckets[j] -= nums[i];      // undo',
    '        if (buckets[j] == 0) break;',
    '    }',
    '    return false;',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    total: L('int total'), sum: L('total += x'), div: L('total % k'), sort: L('Arrays.sort'), mk: L('new int[k]'), start: L('return place('),
    base: L('if (i < 0)'), loop: L('for (int j'), full: L('> target'), choose: L('+= nums[i]'), explore: L('if (place('),
    undo: L('-= nums[i]'), brk: L('== 0) break'), fail: L('    return false;'),
  };

  function build({ nums, k }, pick) {
    const T = pick('true', 'True'), F = pick('false', 'False'), fn = pick('method', 'function');
    const K = k, n = nums.length;
    if (K > n) throw new Error('k must be at most the number of values: every bucket needs at least one.');
    const r = recorder(['Check the total', 'Backtrack']);
    let count = 0;
    const step = o => { if (++count > 220) throw new Error('This input needs too many steps to show. Try fewer numbers or a smaller k.'); r.step(o); };

    let a = nums.slice();                       /* shown order: as given first, then sorted ascending */
    const total = a.reduce((x, y) => x + y, 0), target = total / K;
    const buckets = Array(K).fill(0), holds = Array.from({ length: K }, () => []);
    const where = Array(n).fill(null);          /* where[i] = bucket holding nums[i], or null */
    let started = false;
    const list = xs => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : String(xs[0]));
    const bk = K === 1 ? 'bucket' : 'buckets';

    const views = (i, j, o = {}) => {
      const sm = {}, dm = {};
      where.forEach((w, t) => { if (w != null) sm[t] = 'match'; });
      if (started) buckets.forEach((v, t) => { if (v === target) dm[t] = 'match'; });
      return [
        { type: 'vars', items: [['k', K], ['total', total], ['target per bucket', started ? target : '–'], ['i', i ?? '–'], ['nums[i]', i == null || i < 0 ? '–' : a[i]], ['j', j ?? '–']], hot: o.hot || [] },
        { type: 'array', label: started ? 'nums, sorted from smallest to largest (the code walks from the right end)' : 'nums, in the order given', items: a,
          marks: { ...sm, ...(o.num || {}) }, pointers: { i: i != null && i >= 0 ? i : null } },
        { type: 'array', label: `buckets: the sum in each bucket so far${started ? ` (each must reach ${target})` : ''}`, items: buckets.slice(),
          marks: { ...dm, ...(o.bucket || {}) }, pointers: { j: j ?? null } },
        { type: 'vars', items: holds.map((h, t) => [`bucket ${t} holds`, h.length ? h.join(' + ') : 'nothing']) },
      ];
    };
    const ans = () => ({ label: 'Numbers placed', text: `${where.filter(w => w != null).length} of ${n}` });

    step({
      phase: 0, lines: [LN.total, LN.sum, LN.div], views: views(null, null),
      html: `<p>Goal: split these ${n} numbers (${a.join(', ')}) into <b>k = ${K}</b> group${K > 1 ? 's' : ''} so that every group adds up to the same sum. Every number must land in exactly one group. Such a group is called a subset; the picture calls it a bucket.</p>`
        + `<p>Plan: <b>backtracking</b>, which is three moves repeated: <b>choose</b> a bucket for the next number, <b>explore</b> by going on to the number after it, and <b>undo</b> the choice if that leads nowhere. Trying every way to hand ${n} numbers to ${K} ${bk} is ${Array(Math.min(n, 3)).fill(K).join(' × ')}${n > 3 ? ' × …' : ''} = ${Math.pow(K, n).toLocaleString('en-US')} ways; the trick is to stop a line of attempts the moment a bucket would overflow.</p>`,
    });
    step({
      lines: [LN.total, LN.sum, LN.div], views: views(null, null),
      html: `<p>Reading the picture: the row <b>nums</b> lists the numbers, and pointer <code>i</code> will mark the number being placed. The row <b>buckets</b> has ${K} cell${K > 1 ? 's' : ''}, one per group, each showing the sum of the numbers put in that bucket so far, and pointer <code>j</code> will mark the bucket being tried. The chips under it name the numbers each bucket holds. The top chips show <code>k</code>, the <code>total</code> of all numbers and the <code>target</code> every bucket must reach.</p>`,
    });

    if (total % K !== 0) {
      step({
        lines: [LN.sum, LN.div], views: views(null, null, { hot: ['total'] }), done: true, answer: { label: 'Can partition', text: F },
        html: `<p>Add up all the numbers and divide by k. The <code>%</code> sign gives the remainder of a division.</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b>, and ${total} % ${K} = <b>${total % K}</b></div><p><span class="no">The total does not split into ${K} equal whole sums</span>, so no partition is possible. Return ${F} without placing a single number.</p>`,
      });
      return r.finish();
    }
    step({
      lines: [LN.sum, LN.div], views: views(null, null, { hot: ['total'] }), answer: ans(),
      html: `<p>Add up all the numbers and divide by k. The <code>%</code> sign gives the remainder of a division, and here it is 0.</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b>, target = ${total} ${pick('/', '//')} ${K} = <b>${target}</b></div><p>${pick('', '<code>//</code> is division that keeps only the whole number. ')}So every bucket must end at exactly ${target}. This does not yet prove a partition exists; the numbers still have to fit.</p>`,
    });
    a = a.slice().sort((x, y) => x - y);
    started = true;
    step({
      phase: 1, lines: [LN.sort, LN.mk, LN.start], views: views(n - 1, null, { hot: ['target per bucket', 'i'], num: { [n - 1]: 'cur' } }), answer: ans(),
      html: `<p>Sort the numbers and make ${K} empty ${bk}. ${pick('Java sorts', '<code>nums.sort()</code> sorts')} from smallest to largest, so the code starts at the <b>right end</b>, <code>i = ${n - 1}</code>, and walks left: the largest number, ${a[n - 1]}, is placed first.</p><p>Why largest first? A large number fits in very few places, so a wrong choice is found out after a few steps. Placing small numbers first lets many wrong arrangements grow large before the big numbers expose them.</p>`,
    });

    /* Pacing: a placement or an undo is never routine. A "does not fit this bucket" rejection is routine once it has
       been shown in full twice, except the first rejection of every visit to a number, so no number is tried off-screen. */
    let shownRej = 0, saidRec = false, saidBreak = false, saidUndo = false;

    function place(i) {
      if (i < 0) return { ok: true };
      const s = a[i];
      const noRoom = [], dead = [];
      let skipped = null, seen = false;
      for (let j = 0; j < K; j++) {
        if (buckets[j] + s > target) {
          const routine = ++shownRej > 2 && seen;
          seen = true;
          noRoom.push(j);
          step({
            routine, recap: 'a bucket with too little room for the number',
            lines: [LN.loop, LN.full], views: views(i, j, { hot: ['j'], num: { [i]: 'cur' }, bucket: { [j]: 'bad' } }), answer: ans(),
            html: `<p>Number ${s} (index ${i}) into bucket ${j}? <span class="no">Rejected.</span> Bucket ${j} already holds ${buckets[j]}, and adding ${s} would push it past the target.</p><div class="calc">${buckets[j]} + ${s} = ${buckets[j] + s} &gt; ${target}</div><p>${j + 1 < K ? `<code>continue</code> skips to the next bucket.` : `Bucket ${j} was the last bucket.`}</p>`,
          });
          continue;
        }
        const before = buckets[j];
        buckets[j] += s; holds[j].push(s); where[i] = j;
        const rec = saidRec ? (i > 0 ? `<b>Explore</b>: call <code>place</code> for the next number, ${a[i - 1]} at index ${i - 1}.` : `<b>Explore</b>: call <code>place</code> with <code>i = -1</code>.`)
          : `<b>Explore</b>: the ${fn} now calls itself for the next number${i > 0 ? `, ${a[i - 1]} at index ${i - 1}` : ''}. This is recursion: a ${fn} calling itself, and coming back to this spot when that call is finished.`;
        saidRec = true;
        step({
          lines: [LN.loop, LN.full, LN.choose, LN.explore], views: views(i, j, { hot: ['j'], num: { [i]: 'cur' }, bucket: { [j]: buckets[j] === target ? 'match' : 'cur' } }), answer: ans(),
          html: `<p>Number ${s} (index ${i}) into bucket ${j}? It fits. <b>Choose</b> bucket ${j}.</p><div class="calc">buckets[${j}] = ${before} + ${s} = <b>${buckets[j]}</b>${buckets[j] === target ? `, exactly the target ${target}: this bucket is complete` : `, room left: ${target} - ${buckets[j]} = ${target - buckets[j]}`}</div><p>${rec}</p>`,
        });
        const sub = place(i - 1);
        if (sub.ok) return sub;
        buckets[j] -= s; holds[j].pop(); where[i] = null;
        const empty = buckets[j] === 0, last = j === K - 1;
        let tail;
        if (empty && !last) {
          skipped = j + 1;
          tail = saidBreak ? `Bucket ${j} is empty again, so <code>break</code>: the other empty buckets would fail the same way.`
            : `Bucket ${j} is <b>empty again</b>. Every bucket after it is empty too, and one empty bucket is the same as any other: number ${s} would fail there in exactly the same way. So <code>break</code> leaves the loop instead of repeating the same failure in bucket${K - j - 1 > 1 ? 's' : ''} ${list(Array.from({ length: K - j - 1 }, (_, t) => j + 1 + t))}.`;
          saidBreak = true;
        } else tail = last ? (empty ? `Bucket ${j} is empty again, and it was the last bucket anyway, so the loop ends.` : `Bucket ${j} was the last bucket.`) : `The loop moves on to bucket ${j + 1}.`;
        const undoNote = saidUndo ? '' : ` Undoing puts the picture back exactly as it was before the choice, so the next choice starts clean.`;
        saidUndo = true;
        dead.push(j);
        step({
          lines: empty ? [LN.explore, LN.undo, LN.brk] : [LN.explore, LN.undo], views: views(i, j, { hot: ['j'], num: { [i]: 'bad' }, bucket: { [j]: 'bad' } }), answer: ans(),
          html: `<p><span class="no">Dead end.</span> ${sub.why}</p><p><b>Undo</b>: take number ${s} (index ${i}) back out of bucket ${j}.${undoNote}</p><div class="calc">buckets[${j}] = ${buckets[j] + s} - ${s} = <b>${buckets[j]}</b></div><p>${tail}</p>`,
        });
        if (empty) break;
      }
      const parts = [];
      const sd = xs => `bucket${xs.length > 1 ? 's' : ''} ${list(xs)}`;
      if (noRoom.length === K) parts.push(K === 1 ? 'the bucket has no room for it' : K === 2 ? 'neither bucket has room for it' : `none of the ${K} buckets has room for it`);
      else {
        if (noRoom.length) parts.push(`${sd(noRoom)} ${noRoom.length > 1 ? 'have' : 'has'} no room for it`);
        if (dead.length) parts.push(`putting it in ${sd(dead)} led to a dead end`);
        if (skipped != null && skipped < K) parts.push(`${sd(Array.from({ length: K - skipped }, (_, t) => skipped + t))} ${K - skipped > 1 ? 'were skipped because they are' : 'was skipped because it is'} just as empty`);
      }
      return { ok: false, why: `Number ${s} (index ${i}) could not be placed: ${list(parts)}.` };
    }
    const out = place(n - 1);

    if (out.ok) {
      step({
        lines: [LN.base], views: views(-1, null, { hot: ['i'] }), done: true, answer: { label: 'Can partition', text: T },
        html: `<p><code>i = -1</code>: there is no number left to place. <span class="eq">Return ${T}.</span> This is correct because every number sits in a bucket, no bucket was ever allowed past ${target}, and ${K} bucket${K > 1 ? 's' : ''} that ${K > 1 ? 'are each' : 'is'} at most ${target} and add up to ${total} must ${K > 1 ? 'each ' : ''}be exactly ${target}.</p><div class="calc">${holds.map(h => h.join(' + ') + ' = ' + target).join('<br>')}</div>`,
      });
    } else {
      step({
        lines: [LN.fail], views: views(n - 1, null, { num: { [n - 1]: 'bad' } }), done: true, answer: { label: 'Can partition', text: F },
        html: `<p><span class="no">Return ${F}.</span> ${out.why} The largest number has to go in some bucket, and since empty buckets are all alike, every arrangement has been ruled out, so no equal split exists.</p>`,
      });
    }
    return r.finish();
  }

  const insight = div => `target = ${div}  <span class="k">(impossible if total % k != 0)</span>
<span class="k">choose</span>  buckets[j] += x   <span class="k">only if buckets[j] + x &lt;= target</span>
<span class="k">undo</span>    buckets[j] -= x   <span class="k">when the later numbers do not fit</span>
<span class="k">an empty bucket that failed: all empty buckets fail, so break</span>`;

  AlgoLab.register({
    id: 'partition-to-k-equal-sum-subsets',
    category: 'Backtracking',
    title: 'Partition to K Equal Sum Subsets',
    subtitle: 'Largest number first, k buckets, undo on a dead end',
    goal: 'Decide whether a list of numbers can be split into k groups that all add up to the same sum.',
    complexity: 'O(kⁿ) time worst case · O(n) space',
    idea: 'Every number must go into one of k buckets, and every bucket must end at total / k. Trying every assignment is kⁿ possibilities. Backtracking places one number at a time, refuses a bucket the number would overflow, and takes the number back when the numbers after it cannot be placed. Placing the largest numbers first makes bad choices fail early. Matchsticks to Square is this same problem with k = 4.',
    insight: both(insight('total / k '), insight('total // k')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'nums', label: 'nums (up to 8, each 1 to 20)', type: 'ints', max: 8, min: 1, lo: 1, hi: 20, value: [4, 3, 2, 3, 5, 2, 1] },
      { id: 'k', label: 'k (1 to 5)', type: 'int', lo: 1, hi: 5, value: 4 },
    ],
    presets: [
      { label: 'k = 4, possible', values: { nums: [4, 3, 2, 3, 5, 2, 1], k: 4 } },
      { label: 'possible after undos', values: { nums: [4, 4, 3, 3, 2, 2], k: 2 } },
      { label: 'right total, impossible', values: { nums: [2, 2, 2, 2, 3, 4, 5], k: 4 } },
      { label: 'total not divisible', values: { nums: [1, 2, 3, 4], k: 3 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the number being placed and the bucket it goes in' },
      { tone: 'match', label: 'accepted: a number that is in a bucket, or a bucket that has reached the target' },
      { tone: 'bad', label: 'rejected: a bucket with too little room, or a number taken back on undo' },
    ],
    answerHint: both('true or false appears once every number is placed or every option has failed', 'True or False appears once every number is placed or every option has failed'),
    openAt: 5,
    build,
  });
})();
