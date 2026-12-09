/* Subarray Sums Divisible by K: running sum mod k, plus an array counting how many points so far had each remainder. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums, k }, L) {
    const SUM = L('sum', 'total');                  /* the name the code uses for the running sum */
    const n = nums.length;
    const r = recorder(['Walk and count remainders']);
    const mod = s => ((s % k) + k) % k;
    const pre = [0];
    nums.forEach(x => pre.push(pre[pre.length - 1] + x));
    const anyNeg = pre.some(s => s % k < 0);
    const count = Array(k).fill(0);
    const sums = pre.map(() => '·'), rems = pre.map(() => '·');
    const cols = ['start', ...nums.map((_, i) => String(i))];
    let sum = 0, res = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    const neededLater = i => { for (let t = i + 1; t < n; t++) if (mod(pre[t + 1]) === mod(pre[i + 1])) return true; return false; };
    const p = v => (v < 0 ? `(${v})` : String(v));
    const said = {};
    const once = key => (said[key] ? false : (said[key] = true));

    const views = (o = {}) => [
      { type: 'array', label: 'nums', items: nums, marks: o.numMarks || {}, pointers: { i: o.i ?? null }, window: o.window },
      { type: 'grid', label: `running sum after each index, and its remainder (0 to ${k - 1}) when divided by k = ${k}. Drawn to help you: the code keeps only the counts below`,
        colLabels: cols, rowLabels: [SUM, 'rem'], cells: [sums, rems], marks: o.gMarks || {} },
      { type: 'array', label: 'count: count[r] = how many points so far had remainder r', items: count, marks: o.cMarks || {} },
      { type: 'vars', items: { k, [SUM]: sum, rem: o.rem ?? '–', res }, hot: o.hot || [] },
    ];
    const col = (c, tone, into = {}) => { into['0,' + c] = tone; into['1,' + c] = tone; return into; };
    const soFar = () => ({ label: 'Subarrays found so far', text: res });
    const seg = (a, b) => `[${nums.slice(a, b + 1).join(', ')}]`;

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> count the subarrays (stretches of neighbouring numbers) of this list whose total is divisible by <b>k = ${k}</b>, meaning ${k} divides it with nothing left over (a total of 0 counts).</p>`
        + `<p><b>The plan:</b> adding up every possible stretch takes about n² sums. The trick: keep one running sum and look only at its remainder after dividing by ${k}. Two points with the same remainder have a stretch between them that is divisible by ${k}. So at each point we only ask: how many earlier points had this same remainder?</p>`,
    });
    r.step({
      lines: [2, 4], views: views(),
      html: `<p><b>Reading the picture:</b> <code>nums</code> is the list and the pointer <code>i</code> will mark the number being added. The table below it shows the running sum (the total from the start up to each index) and its remainder. The row <code>count</code> has one cell per possible remainder, 0 to ${k - 1}: cell <code>r</code> counts the points seen so far whose remainder is <code>r</code>. The chips show <code>k</code>, the current <code>${SUM}</code>, its remainder <code>rem</code>, and <code>res</code>, the answer so far.</p>`,
    });
    count[0] = 1; sums[0] = 0; rems[0] = 0;
    r.step({
      lines: [2, 3, 4], views: views({ gMarks: col(0, 'cur'), cMarks: { 0: 'cur' } }),
      html: `<p>Before reading anything, the running sum is 0 and its remainder is 0. Record that: <code>count[0] = 1</code> says "one point so far has remainder 0".</p><p>This entry stands for "nothing taken yet". It is what lets a stretch that begins at the very first number be counted.</p>`,
    });

    let saidMod = false, saidNeg = false, saidWhy = false, saidMulti = false;
    nums.forEach((x, i) => {
      const before = sum;
      sum += x;
      const raw = (sum % k) || 0, rem = mod(sum);
      sums[i + 1] = sum; rems[i + 1] = rem;
      const neg = raw < 0;
      const firstNeg = neg && !saidNeg;
      let extra = '';
      if (firstNeg) {
        extra = L.py
          ? `<p><span class="rd">The running sum is negative here.</span> In Python, <code>%</code> with a positive <code>k</code> always gives a result from 0 to k - 1: <code>${sum} % ${k}</code> is <b>${rem}</b>. That is what is needed: ${rem} is a valid index of <code>count</code>, and ${sum} and ${rem} belong to the same group, because they differ by a multiple of ${k}.</p>`
            + `<p>Many other languages give ${raw} here and need an extra repair step. Python needs none.</p>`
          : `<p><span class="no">Here is the trap.</span> In Java, <code>%</code> on a negative number gives a negative result: <code>${sum} % ${k}</code> is <b>${raw}</b>, not ${rem}. But ${raw} cannot be an index of <code>count</code>, and it would hide the fact that ${sum} and ${rem} are in the same group: they differ by ${k}, a multiple of ${k}.</p>`
          + `<p>The fix: add <code>k</code> to lift the result above zero, then take <code>% k</code> once more in case it was not negative to begin with. Now every remainder lands in 0 to ${k - 1}.</p>`;
      } else if (!saidMod) {
        extra = `<p><code>%</code> gives the remainder of a division: ${sum} = ${Math.floor(sum / k)} × ${k} + ${raw}, so <code>${sum} % ${k}</code> is ${raw}.`
          + (L.py ? (anyNeg ? ` It also works when the sum goes negative; a later step shows how.</p>`
            : ` In Python the result is never negative when <code>k</code> is positive (for example <code>-3 % 5</code> is 2), so <code>rem</code> is always a valid index, 0 to ${k - 1}.</p>`)
          : anyNeg ? ` The extra <code>+ k) % k</code> changes nothing while the sum is positive; why it is there shows up when the sum goes negative.</p>`
            : ` The extra <code>+ k) % k</code> is a safety step for negative sums: Java's <code>%</code> would give a negative remainder there (for example <code>-3 % 5</code> is -3), and adding <code>k</code> lifts it back into 0 to ${k - 1}. With a positive sum it changes nothing.</p>`);
      }
      saidMod = true;
      if (neg) saidNeg = true;
      const remCalc = L(`rem = ((${sum} % ${k}) + ${k}) % ${k} = (${p(raw)} + ${k}) % ${k} = <b>${rem}</b>`, `rem = ${p(sum)} % ${k} = <b>${rem}</b>`);
      r.step({
        routine: !firstNeg && repeat(neg ? 'neg' : 'plain'), recap: `added ${x}: sum ${sum}, remainder ${rem}`, answer: soFar(),
        lines: [5, 6, 7], views: views({ i, rem, numMarks: { [i]: 'cur' }, gMarks: col(i + 1, 'cur'), hot: [SUM, 'rem'] }),
        html: `<p>Add <code>nums[${i}] = ${x}</code> and take the remainder of the running sum.</p>`
          + `<div class="calc">${SUM} = ${p(before)} + ${p(x)} = <b>${sum}</b></div><div class="calc">${remCalc}</div>${extra}`,
      });

      const c = count[rem];
      const js = [];                                   /* earlier points (columns 0..i) with the same remainder */
      for (let j = 0; j <= i; j++) if (mod(pre[j]) === rem) js.push(j);
      res += c;
      count[rem]++;
      const gm = col(i + 1, 'cur');
      js.forEach(j => col(j, 'read', gm));
      if (c > 0) {
        const numMarks = {};
        for (let t = js[js.length - 1]; t <= i; t++) numMarks[t] = 'match';
        const listing = js.map(j => `${seg(j, i)} = ${sum - pre[j]}`).join(', ');
        r.step({
          answer: soFar(), lines: [8, 9], views: views({ i, rem, numMarks, gMarks: gm, cMarks: { [rem]: 'cur' }, hot: ['res'] }),
          html: `<p>After index ${i} the running sum is ${sum}, remainder <b>${rem}</b>. <span class="eq"><code>count[${rem}]</code> is ${c}: ${c === 1 ? 'one earlier point' : `${c} earlier points`} had the same remainder</span> (amber). Cutting off ${c === 1 ? 'that earlier part' : 'each of those earlier parts'} leaves a stretch divisible by ${k}: ${listing}.</p>`
            + `<div class="calc">res = ${res - c} + ${c} = <b>${res}</b>,  count[${rem}] = ${c} + 1 = <b>${c + 1}</b></div>`
            + (neg && once('saved') ? L(`<p>Without the fix this match would have been missed: Java's raw result ${raw} is not ${rem}, although both stand for the same remainder.</p>`, `<p>The running sum is negative, and <code>%</code> still put it in group ${rem}, so this match is found.</p>`) : '')
            + (!saidWhy ? `<p>Why it works: (sum now) minus (sum at an earlier point) is the total of the numbers in between. If both sums leave the same remainder, the remainders cancel and the difference is a multiple of ${k}.</p>` : '')
            + (c > 1 && !saidMulti ? `<p>${c} earlier points match, so ${c} different stretches end here. The picture colours the shortest one green. Then this point is counted too, for later numbers to find.</p>` : (!saidWhy ? `<p>Then this point is counted too, for later numbers to find.</p>` : '')),
        });
        saidWhy = true;
        if (c > 1) saidMulti = true;
      } else {
        r.step({
          routine: repeat('miss') && !neededLater(i), recap: `remainder ${rem} is new: count[${rem}] = 1, res stays ${res}`, answer: soFar(),
          lines: [8, 9], views: views({ i, rem, numMarks: { [i]: 'cur' }, gMarks: gm, cMarks: { [rem]: 'cur' } }),
          html: `<p>After index ${i} the running sum is ${sum}, remainder <b>${rem}</b>. <span class="rd"><code>count[${rem}]</code> is 0</span>: no earlier point had this remainder, so no stretch ending at index ${i} is divisible by ${k}, and <code>res</code> stays ${res}.</p>`
            + `<div class="calc">res = ${res} + 0 = <b>${res}</b>,  count[${rem}] = 0 + 1 = <b>1</b></div>`
            + `<p>The point is still counted (<code>${L(`count[${rem}]++`, `count[${rem}] += 1`)}</code> adds 1), so a later point with remainder ${rem} can pair with it.</p>`,
        });
      }
    });

    r.step({
      lines: [11], views: views({ hot: ['res'] }), done: true, answer: { label: `Subarrays divisible by ${k}`, text: res },
      html: `<p>${res ? `<span class="eq">${res} subarray${res === 1 ? ' has' : 's have'} a total divisible by ${k}.</span>` : `<span class="no">No subarray has a total divisible by ${k}.</span>`}</p>`
        + `<p>This is correct because a stretch is divisible by ${k} exactly when the running sums at its two ends leave the same remainder, and at each end point <code>count</code> told us how many earlier points share its remainder.</p>`,
    });
    return r.finish();
  }

  const idea = mod => `Count the subarrays whose sum is divisible by k. Checking every start and end takes n² sums. Keep a running sum instead and look at its remainder mod k: the stretch between two points is divisible by k exactly when both points have the same remainder. So keep a count per remainder and, at each point, add the count of its own remainder. ${mod}`;

  AlgoLab.register({
    id: 'subarray-sums-divisible-by-k',
    category: 'Arrays & Hashing',
    title: 'Subarray Sums Divisible by K',
    subtitle: 'Count how many earlier running sums share the remainder',
    goal: 'Count the stretches of neighbouring numbers whose total is divisible by k.',
    complexity: 'O(n + k) time · O(k) space',
    idea: both(idea('Java\'s <code>%</code> can return a negative remainder, which must be lifted back into 0 to k - 1.'), idea('Python\'s <code>%</code> already returns a remainder from 0 to k - 1 when k is positive, even for a negative sum.')),
    insight: both(`sum(j+1..i) = running[i] - running[j]
<span class="k">divisible by k  exactly when both leave the same remainder</span>
rem = ((sum % k) + k) % k   <span class="k">→ Java: -3 % 5 = -3; fixed: 2</span>
res += count[rem]; count[rem]++
count[0] = 1                <span class="k">→ "nothing taken yet"</span>`, `sum(j+1..i) = running[i] - running[j]
<span class="k">divisible by k  exactly when both leave the same remainder</span>
rem = total % k             <span class="k">→ Python: -3 % 5 = 2, never negative</span>
res += count[rem]; count[rem] += 1
count[0] = 1                <span class="k">→ "nothing taken yet"</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static int subarraysDivByK(int[] nums, int k) {',
        '    int[] count = new int[k];',
        '    count[0] = 1;',
        '    int sum = 0, res = 0;',
        '    for (int n : nums) {',
        '        sum += n;',
        '        int rem = ((sum % k) + k) % k;',
        '        res += count[rem];',
        '        count[rem]++;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 8, each -20 to 20)', type: 'ints', max: 8, min: 1, lo: -20, hi: 20, value: [2, -5, 3, 4, -6, 1] },
      { id: 'k', label: 'k (2 to 9)', type: 'int', lo: 2, hi: 9, value: 5 },
    ],
    presets: [
      { label: 'sum dips below zero', values: { nums: [2, -5, 3, 4, -6, 1], k: 5 } },
      { label: 'classic', values: { nums: [4, 5, 0, -2, -3, 1], k: 5 } },
      { label: 'all positive', values: { nums: [2, 4, 6, 3], k: 6 } },
      { label: 'none', values: { nums: [5], k: 9 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being added, its running sum, the count being read and raised' },
      { tone: 'read', label: 'looked at: earlier points with the same remainder' },
      { tone: 'match', label: 'accepted: a stretch divisible by k (the shortest one ending here)' },
    ],
    answerHint: 'Subarrays found so far: 0',
    openAt: 6,
    build,
  });
})();
