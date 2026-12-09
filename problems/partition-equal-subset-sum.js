/* Partition Equal Subset Sum: which sums can a subset reach? One boolean per sum, updated right to left. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const total = a.reduce((x, y) => x + y, 0);
    const even = total % 2 === 0, target = total / 2;
    const dp = even ? Array(target + 1).fill(false) : [];
    const r = recorder(['Set up', 'Fill the table', 'Answer']);
    const tf = v => (v ? 'T' : 'F');
    const T = L('true', 'True'), F = L('false', 'False');   /* how the code in use spells the two values */
    const seen = {};
    let created = false, saidConcrete = false, saidSure = false;

    const views = (o = {}) => [
      { type: 'array', label: 'nums (each number may be used at most once)', items: a,
        marks: o.k != null ? { [o.k]: 'cur' } : {}, pointers: { num: o.k ?? null } },
      { type: 'array', label: 'dp (index = a sum, T = some subset of the numbers handled so far adds up to it)',
        items: created ? dp.map(tf) : [], emptyText: o.never ? '(never created: the total is odd)' : '(not created yet)',
        marks: o.marks || {}, pointers: { s: o.s ?? null, 's - num': o.from ?? null } },
      { type: 'vars', items: { total: o.total ?? '–', target: o.target ?? '–', num: o.k != null ? a[o.k] : '–', s: o.s ?? '–' }, hot: o.hot || [] },
    ];

    r.step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> decide whether the numbers [${a.join(', ')}] can be split into two groups that have the same sum. Every number must go into exactly one of the two groups.</p>`
        + `<p><b>The plan:</b> two equal groups must each add up to half of the total, so find out whether some of the numbers add up to exactly half. A table records, for every sum up to that half, whether it can be reached.</p>`,
    });
    r.step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, and the pointer <code>num</code> will mark the number being handled. The row <code>dp</code> appears once the half is known: one cell per sum, holding T (${T}) or F (${F}). Pointer <code>s</code> marks the cell being decided and <code>s - num</code> the cell it reads. The chips show <code>total</code> (the sum of all numbers), <code>target</code> (half of it), <code>num</code> and <code>s</code>.</p>`,
    });
    r.step({
      lines: [2, 3], views: views({ total, hot: ['total'] }),
      html: `<p>Add up all the numbers. The line <code>${L('for (int x : nums)', 'for x in nums')}</code> takes the numbers one at a time.</p><div class="calc">total = ${a.join(' + ')} = <b>${total}</b></div>`,
    });

    if (!even) {
      r.step({
        phase: 2, lines: [4], done: true, views: views({ total, never: true, hot: ['total'] }),
        answer: { label: 'Can be split equally', text: F },
        html: `<p><code>total % 2</code> is the remainder after dividing by 2. It is 1 here, so the total is odd.</p><div class="calc">total % 2 = ${total} % 2 = <b>${total % 2}</b>, not 0</div>`
          + `<p><span class="no">${total} cannot be cut into two equal whole numbers</span>, and sums of whole numbers are whole. This is correct without any table: two equal groups would add up to an even total. Return <code>${F}</code>.</p>`,
      });
      return r.finish();
    }

    r.step({
      lines: [4, 5], views: views({ total, target, hot: ['target'] }),
      html: `<p><code>total % 2</code> is the remainder after dividing by 2. It is 0, so the total is even and can be halved.${L('', ' In Python <code>//</code> divides and gives a whole number.')}</p><div class="calc">target = total ${L('/', '//')} 2 = ${total} ${L('/', '//')} 2 = <b>${target}</b></div>`
        + `<p>If some of the numbers add up to exactly ${target}, the numbers left over add up to ${total} - ${target} = ${target} as well. A group of numbers picked from the list, each used at most once, is called a <b>subset</b>. So the question is now: does some subset add up to ${target}?</p>`,
    });
    created = true; dp[0] = true;
    r.step({
      lines: [6, 7], views: views({ total, target, marks: { 0: 'cur' } }),
      html: `<p>Create the table <code>dp</code> with ${target + 1} cells, one for each sum 0 to ${target}. <b><code>dp[s]</code> means: some subset of the numbers handled so far adds up to exactly <code>s</code>.</b> Solving a problem by storing answers to smaller versions of it in a table is called dynamic programming (DP). ${L('A new <code>boolean</code> array in Java starts all false (F).', '<code>[False] * (target + 1)</code> makes a list in which every cell starts as <code>False</code> (F).')}</p>`
        + `<p>No number is handled yet, but sum 0 is still reachable: pick nothing. A cell we can fill without any calculation is called a <b>base case</b>.</p><div class="calc">dp[0] = <b>T</b>  (base case: the empty subset adds up to 0)</div>`,
    });

    let saidRule = false, saidDown = false;
    for (let k = 0; k < n; k++) {
      const num = a[k];
      if (num > target) {
        r.step({
          phase: 1, lines: [8, 9], views: views({ total, target, k }),
          html: `<p><b>Number ${num}.</b> ${L(`The inner loop would start at <code>s</code> = ${target} and needs <code>s &gt;= num</code>, but ${target} &gt;= ${num} is false.`, `The inner loop would count <code>s</code> down from ${target} to <code>num</code> = ${num}, but ${target} is already below ${num}, so <code>range(target, num - 1, -1)</code> has no values.`)} ${num} is larger than the target ${target}, so it cannot be part of a subset that adds up to ${target}. The table does not change.</p>`
            + `<div class="calc">${L(`s &gt;= num ?  ${target} &gt;= ${num} is <span class="no">false</span>`, `range(${target}, ${num - 1}, -1) is <span class="no">empty</span>`)}, loop skipped</div>`,
        });
        continue;
      }
      /* the first step of the pass and its first picture-changing step always stay visible */
      let firstChange = -1;
      for (let s = target; s >= num; s--) if (dp[s - num] && !dp[s]) { firstChange = s; break; }
      for (let s = target; s >= num; s--) {
        const from = s - num, first = s === target;
        let head = '';
        if (first) {
          head = `<p><b>Number ${num}.</b> For every sum <code>s</code> from ${target} down to ${num}, ask: can ${num} complete a subset that adds up to <code>s</code>? Sums below ${num} are skipped because ${num} does not fit in them.</p>`;
          if (!saidDown) {
            saidDown = true;
            head += `<p>${L('', `<code>range(target, num - 1, -1)</code> counts down one at a time, from ${target} to ${num}. `)}Why does <code>s</code> go downward? The cell read, <code>dp[s - num]</code>, lies to the left of <code>s</code>. Going right to left, that cell has not been touched in this pass yet, so it still describes subsets <b>without</b> ${num}. That is what keeps each number used at most once.</p>`;
          }
        }
        const rule = saidRule ? '' : `<p>The rule (called a <b>recurrence</b>, because it fills a cell from cells filled earlier): a subset adding up to <code>s</code> either leaves ${num} out, and then <code>dp[s]</code> was already T, or it uses ${num}, and then the rest of it adds up to <code>s - ${num}</code>, which must be reachable without ${num}.</p>`;
        saidRule = true;
        let kind, html, marks = { [s]: 'cur' }, changed = false, recap;
        const was = dp[s];
        if (!dp[from]) {
          kind = 'no'; marks[from] = 'bad';
          recap = 'a sum whose leftover is not reachable was checked, no change';
          html = `${head}<p>Number ${num}, sum ${s}: using ${num} leaves ${s} - ${num} = ${from} for the other numbers. <code>dp[${from}]</code> is F: <span class="no">${from} is not reachable</span>, so ${num} cannot complete ${s}. <code>dp[${s}]</code> stays ${tf(was)}.</p>${rule}`
            + `<div class="calc">dp[s - num] = dp[${s} - ${num}] = dp[${from}] = <b>F</b> → dp[${s}] stays <b>${tf(was)}</b></div>`;
        } else if (was) {
          kind = 'already'; marks[from] = 'read';
          recap = 'a sum that was already T was checked, no change';
          html = `${head}<p>Number ${num}, sum ${s}: using ${num} leaves ${s} - ${num} = ${from}, and <code>dp[${from}]</code> is T. So ${s} can be reached with ${num}, but <code>dp[${s}]</code> was already T from earlier numbers. Nothing changes.</p>${rule}`
            + `<div class="calc">dp[s - num] = dp[${s} - ${num}] = dp[${from}] = <b>T</b> → dp[${s}] = <b>T</b> (it already was)</div>`;
        } else {
          kind = 'set'; marks[from] = 'read'; changed = true;
          dp[s] = true;
          recap = `dp[${s}] became T: ${from} + ${num}`;
          let why = '';
          if (!saidConcrete && s + num <= target) {
            saidConcrete = true;
            why = `<p>Here is what going downward just avoided. Had the loop gone upward, this new T in <code>dp[${s}]</code> would be read a moment later at sum ${s + num}, which would then wrongly turn T by adding ${num} a second time (${s} + ${num} = ${s + num}). Going downward, sum ${s + num} was already decided before <code>dp[${s}]</code> changed.</p>`;
          }
          html = `${head}<p>Number ${num}, sum ${s}: using ${num} leaves ${s} - ${num} = ${from} for the other numbers, and <code>dp[${from}]</code> is T: ${from} is reachable without this ${num}. <span class="eq">Adding ${num} reaches ${s}</span>, so <code>dp[${s}]</code> becomes T.</p>${rule}`
            + `<div class="calc">dp[s - num] = dp[${s} - ${num}] = dp[${from}] = <b>T</b> → dp[${s}] = <b>T</b></div>${why}`;
        }
        const hitTarget = changed && s === target;
        if (hitTarget && !saidSure && k < n - 1) {
          saidSure = true;
          html += `<p><code>dp[${target}]</code> is now T, and a T never goes back to F, so the answer is already sure to be <code>${T}</code>. This simple version still handles the remaining numbers. Nothing they do can change the answer.</p>`;
        }
        seen[kind] = (seen[kind] || 0) + 1;
        const routine = !(seen[kind] <= 2 || first || s === firstChange || hitTarget);
        r.step({
          phase: 1, lines: [8, 9, 10], routine, recap, html,
          views: views({ total, target, k, s, from, marks }),
        });
      }
    }

    const ok = dp[target];
    r.step({
      phase: 2, lines: [13], done: true,
      views: views({ total, target, marks: { [target]: ok ? 'match' : 'bad' } }),
      answer: { label: 'Can be split equally', text: ok ? T : F },
      html: ok
        ? `<p>All numbers are handled. <span class="eq">dp[${target}] is T</span>: some subset adds up to ${target}, and the numbers left over add up to ${total} - ${target} = ${target} too. Return <code>${T}</code>.</p>`
          + `<div class="calc">return dp[target] = dp[${target}] = <b>T</b></div>`
          + `<p>This is correct because every T in the table was built by adding one number, used once, to a sum that was already reachable.</p>`
        : `<p>All numbers are handled. <span class="no">dp[${target}] is still F</span>: no subset adds up to ${target}, so the list cannot be split into two groups of ${target}. Return <code>${F}</code>.</p>`
          + `<div class="calc">return dp[target] = dp[${target}] = <b>F</b></div>`
          + `<p>This is correct because the table turned T for every sum that some subset can reach, and ${target} is not one of them.</p>`,
    });
    return r.finish();
  }

  const insight = (base, rule) => `<span class="k">dp[s] = some subset of the numbers handled so far adds up to exactly s</span>
${base}                       <span class="k">base case: pick nothing</span>
for each num, s from target DOWN to num:
    ${rule}
<span class="k">downward: dp[s - num] is still "without num", so num is used once</span>`;

  AlgoLab.register({
    id: 'partition-equal-subset-sum',
    category: '1-D DP',
    title: 'Partition Equal Subset Sum',
    subtitle: 'Can some of the numbers add up to half the total?',
    goal: 'Decide whether a list of numbers can be split into two groups with the same sum.',
    complexity: 'O(n × target) time · O(target) space',
    idea: 'Split a list into two groups with equal sums. Two equal groups each hold half the total, so the real question is whether some of the numbers add up to exactly half. Trying every way to pick numbers doubles the work with each number. Instead keep one true/false cell per sum and let each number, one at a time, extend the sums that are already reachable.',
    insight: both(insight('dp[0] = true ', 'if dp[s - num] then dp[s] = true'), insight('dp[0] = True ', 'if dp[s - num]: dp[s] = True')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean canPartition(int[] nums) {',
        '    int total = 0;',
        '    for (int x : nums) total += x;',
        '    if (total % 2 != 0) return false;',
        '    int target = total / 2;',
        '    boolean[] dp = new boolean[target + 1];',
        '    dp[0] = true;',
        '    for (int num : nums) {',
        '        for (int s = target; s >= num; s--) {',
        '            if (dp[s - num]) dp[s] = true;',
        '        }',
        '    }',
        '    return dp[target];',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 11, up to 6)', type: 'ints', max: 6, min: 1, lo: 1, hi: 11, value: [1, 5, 11, 5] },
    ],
    presets: [
      { label: 'can be split', values: { nums: [1, 5, 11, 5] } },
      { label: 'even total, no split', values: { nums: [2, 2, 3, 5] } },
      { label: 'odd total', values: { nums: [1, 2, 3, 5] } },
      { label: 'found before the end', values: { nums: [4, 5, 3, 3, 3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the cell dp[s] being decided, and the number being handled' },
      { tone: 'read', label: 'looked at: dp[s - num], a reachable sum that num can extend' },
      { tone: 'match', label: 'accepted: the target sum, reachable' },
      { tone: 'bad', label: 'rejected: a sum that is not reachable' },
      { label: 'T = reachable · F = not reachable (so far)' },
    ],
    answerHint: 'Not decided yet',
    openAt: 5,
    build,
  });
})();
