/* Longest Increasing Subsequence, O(n²): dp[i] = length of the longest increasing subsequence that ends at nums[i]. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const a = nums.slice(), n = a.length;
    const r = recorder(['Fill dp']);
    const dp = Array(n).fill(null);                  /* null = not reached yet, drawn as an empty cell */
    const prev = Array(n).fill(-1);                  /* which earlier index gave dp[i], to show one answer at the end */
    let best = 0;
    const seen = {};                                 /* kind of comparison -> times shown, for pacing */
    let saidWhy = false;
    let top = 1;                                     /* largest dp value written so far: a new record is never hidden */
    const chain = i => { const out = []; for (let k = i; k >= 0; k = prev[k]) out.unshift(k); return out; };
    const nums_ = idx => idx.map(k => a[k]).join(', ');
    const len = k => `${k} number${k === 1 ? '' : 's'}`;

    /* i = number being worked on, j = earlier number compared with it; dp cells before i are settled */
    const views = (i, j, o = {}) => {
      const dm = {};
      for (let k = 0; k < n; k++) if (dp[k] != null && (i == null || k < i)) dm[k] = 'done';
      Object.assign(dm, o.dp);
      return [
        { type: 'array', label: 'nums', items: a, marks: o.nums || {}, pointers: { j: j ?? null, i: i ?? null } },
        { type: 'array', label: 'dp (dp[i] = length of the longest increasing subsequence that ends at nums[i])', items: dp, marks: dm },
        { type: 'vars', items: { i: i ?? '–', j: j ?? '–', best }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3, 4], views: views(null, null),
      html: `<p><b>Goal:</b> find the length of the longest increasing subsequence of [${a.join(', ')}]. A subsequence is what is left when you cross out any numbers you like and keep the rest in their original order, and it is increasing when every number is bigger than the one before it.</p>`
        + `<p><b>The plan:</b> for each number, work out the longest increasing subsequence that ends exactly on it, by trying to add it after every smaller number to its left.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row is the list <code>nums</code>, with positions (indices) counted from 0. Pointer <code>i</code> will mark the number being worked on and pointer <code>j</code> an earlier number being compared with it. The row <code>dp</code> has one cell per number: <code>dp[i]</code> will hold the length of the longest increasing subsequence whose last number is <code>nums[i]</code>, and cells are drawn empty until the loop reaches them. The chips show <code>i</code>, <code>j</code> and <code>best</code>, the largest <code>dp</code> value seen so far, 0 for now.</p>`,
    });

    for (let i = 0; i < n; i++) {
      dp[i] = 1;
      if (i === 0) {
        best = 1;
        r.step({
          lines: [5, 6, 12], views: views(0, null, { nums: { 0: 'cur' }, dp: { 0: 'cur' }, hot: ['best'] }),
          answer: { label: 'Longest so far', text: best },
          html: `<p>Start with <code>nums[0]</code> = ${a[0]}. <code>dp[0]</code> must hold the length of the longest increasing subsequence that <b>ends</b> on ${a[0]}. Any number on its own is an increasing subsequence of length 1, and nothing stands to the left of ${a[0]}, so that is all there is.</p>`
            + `<div class="calc">dp[0] = <b>1</b> · best = max(0, 1) = <b>1</b></div>`
            + `<p>Why "ends on"? To decide whether a later number can be added to a subsequence, only its last number matters: the new one just has to be bigger. ${L('<code>Math.max(a, b)</code> is Java for "the larger of the two".', '<code>max(a, b)</code> gives the larger of the two.')}</p>`,
        });
        continue;
      }
      r.step({
        lines: [5, 6], views: views(i, null, { nums: { [i]: 'cur' }, dp: { [i]: 'cur' } }),
        answer: { label: 'Longest so far', text: best },
        html: `<p>Now <code>nums[${i}]</code> = ${a[i]}. On its own it is an increasing subsequence of length 1, so <code>dp[${i}]</code> starts at 1. Next, ${i === 1 ? 'the one number' : `each of the ${i} numbers`} to its left is checked: can ${a[i]} be added after it to make something longer?</p>`
          + `<div class="calc">dp[${i}] = <b>1</b></div>`,
      });
      for (let j = 0; j < i; j++) {
        const old = dp[i];
        let kind, say, recap, marks, lines = [7, 8], record = false;
        if (a[j] < a[i]) {
          const cand = dp[j] + 1, up = cand > old;
          if (up) { dp[i] = cand; prev[i] = j; }
          if (cand > top) { top = cand; record = true; }
          kind = up ? 'up' : 'same';
          lines = [7, 8, 9];
          say = `<p>Compare <code>nums[${j}]</code> = ${a[j]} with <code>nums[${i}]</code> = ${a[i]}. ${a[j]} is smaller, so ${a[i]} can be added after any increasing subsequence that ends on ${a[j]}. The longest of those has <code>dp[${j}]</code> = ${len(dp[j])}, so with ${a[i]} added it has ${cand}.`
            + (saidWhy ? '' : ` This is the whole rule: the best subsequence ending on ${a[i]} is either ${a[i]} alone, or ${a[i]} added to the best one ending on some smaller number to its left, and trying every such number and keeping the largest result covers every case.`) + `</p>`
            + `<div class="calc">dp[${i}] = max(dp[${i}], dp[${j}] + 1) = max(${old}, ${dp[j]} + 1) = <b>${dp[i]}</b></div>`
            + (up ? `<p><span class="eq">${cand} beats ${old}, so <code>dp[${i}]</code> becomes ${cand}</span> (${nums_(chain(i))}).${record && cand > 2 ? ` This is the first subsequence of ${cand} numbers found: it grew out of an earlier answer, <code>dp[${j}]</code>, instead of starting again.` : ''}</p>`
              : `<p><span class="rd">${cand} is not more than ${old}, so <code>dp[${i}]</code> stays ${old}.</span></p>`);
          saidWhy = true;
          recap = up ? `dp[${i}] rose to ${dp[i]} by adding ${a[i]} after ${a[j]} (index ${j})`
            : `${a[j]} (index ${j}) is smaller than ${a[i]} but gives nothing longer, dp[${i}] stays ${old}`;
          marks = { nums: { [i]: 'cur', [j]: 'read' }, dp: { [j]: 'read', [i]: 'cur' } };
        } else {
          const eq = a[j] === a[i];
          kind = eq ? 'equal' : 'bigger';
          say = `<p>Compare <code>nums[${j}]</code> = ${a[j]} with <code>nums[${i}]</code> = ${a[i]}. `
            + (eq ? `<span class="no">They are equal</span>, and increasing means strictly bigger, so ${a[i]} cannot come after ${a[j]}.`
              : `<span class="no">${a[j]} is bigger than ${a[i]}</span>, so ${a[i]} cannot come after it in an increasing subsequence.`)
            + ` <code>dp[${i}]</code> stays ${old}.</p>`
            + `<div class="calc">nums[${j}] &lt; nums[${i}] ? ${a[j]} &lt; ${a[i]} is <span class="no">${L('false', 'False')}</span> · dp[${i}] stays <b>${old}</b></div>`;
          recap = `${a[j]} (index ${j}) is not smaller than ${a[i]}, dp[${i}] stays ${old}`;
          marks = { nums: { [i]: 'cur', [j]: 'bad' }, dp: { [i]: 'cur' } };
        }
        const routine = !record && (seen[kind] || 0) >= 2;
        seen[kind] = (seen[kind] || 0) + 1;
        r.step({
          routine, recap, lines, views: views(i, j, marks),
          answer: { label: 'Longest so far', text: best }, html: say,
        });
      }
      const oldBest = best;
      best = Math.max(best, dp[i]);
      r.step({
        lines: [12], views: views(i, null, { nums: { [i]: 'cur' }, dp: { [i]: 'read' }, hot: best > oldBest ? ['best'] : [] }),
        answer: { label: 'Longest so far', text: best },
        html: `<p>Every number to the left of <code>nums[${i}]</code> = ${a[i]} has been checked, so <code>dp[${i}]</code> = ${dp[i]} is final: the longest increasing subsequence ending on ${a[i]} has ${len(dp[i])} (${nums_(chain(i))}).</p>`
          + `<div class="calc">best = max(best, dp[${i}]) = max(${oldBest}, ${dp[i]}) = <b>${best}</b></div>`
          + (best > oldBest ? `<p><span class="eq">A new longest: ${best}.</span></p>` : `<p>That does not beat the longest so far, ${oldBest}.</p>`),
      });
    }

    const end = dp.indexOf(best), ans = chain(end);
    const green = Object.fromEntries(ans.map(k => [k, 'match']));
    r.step({
      lines: [14], views: views(null, null, { nums: green, dp: green }), done: true,
      answer: { label: 'Longest increasing subsequence', text: best },
      html: `<p>The loop is over, and <code>best</code> is the largest value in the <code>dp</code> row.</p>`
        + `<div class="calc">return best = <b>${best}</b></div>`
        + `<p><span class="eq">The longest increasing subsequence has ${len(best)}.</span> One of them is shown in green: ${nums_(ans)}. This is correct because every increasing subsequence ends on some number, <code>dp</code> holds the best length for each possible ending, and <code>best</code> is the largest of those.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'longest-increasing-subsequence',
    category: '1-D DP',
    title: 'Longest Increasing Subsequence',
    subtitle: 'For each number, the best run that ends on it',
    goal: 'Cross out as few numbers as possible so that the ones left, in their original order, keep getting bigger. How many are left?',
    complexity: 'O(n²) time · O(n) space',
    idea: 'A subsequence keeps some of the numbers in their original order; it is increasing when each is bigger than the one before. There are 2ⁿ ways to choose which numbers to keep, far too many to try. Instead, answer a smaller question for every position: how long is the best increasing subsequence that <b>ends</b> here? Each answer is built from the answers to its left.',
    insight: `<span class="k">dp[i] = length of the longest increasing subsequence that ends at nums[i]</span>
dp[i] = 1                               <span class="k">the number on its own</span>
for each j &lt; i with nums[j] &lt; nums[i]:   dp[i] = max(dp[i], dp[j] + 1)
answer = the largest dp[i]`,
    code: {
      lang: 'Java',
      lines: [
        'static int lengthOfLIS(int[] nums) {',
        '    int n = nums.length;',
        '    int[] dp = new int[n];',
        '    int best = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        dp[i] = 1;',
        '        for (int j = 0; j < i; j++) {',
        '            if (nums[j] < nums[i]) {',
        '                dp[i] = Math.max(dp[i], dp[j] + 1);',
        '            }',
        '        }',
        '        best = Math.max(best, dp[i]);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 9)', type: 'ints', max: 9, min: 1, lo: -99, hi: 999, value: [10, 9, 2, 5, 3, 7, 101, 18] },
    ],
    presets: [
      { label: 'classic', values: { nums: [10, 9, 2, 5, 3, 7, 101, 18] } },
      { label: 'with repeats', values: { nums: [0, 1, 0, 3, 2, 3] } },
      { label: 'all equal', values: { nums: [7, 7, 7, 7] } },
      { label: 'one number', values: { nums: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: nums[i] and the dp cell being filled' },
      { tone: 'read', label: 'compared: a smaller earlier number and its dp value' },
      { tone: 'match', label: 'accepted: one longest increasing subsequence, the answer' },
      { tone: 'bad', label: 'rejected: an earlier number that is not smaller, so nums[i] cannot follow it' },
      { tone: 'done', label: 'finished: dp values that will not change again' },
    ],
    answerHint: 'Longest so far: 0',
    openAt: 13,
    build,
  });
})();
