/* Permutation Sequence: find the k-th permutation directly with factorial block sizes, no enumeration. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static String getPermutation(int n, int k) {',
    '    List<Integer> nums = new ArrayList<>();',
    '    int[] fact = new int[n + 1];',
    '    fact[0] = 1;',
    '    for (int i = 1; i <= n; i++) {',
    '        nums.add(i);',
    '        fact[i] = fact[i - 1] * i;',
    '    }',
    '    k--;  // count from 0',
    '    StringBuilder sb = new StringBuilder();',
    '    for (int i = n; i >= 1; i--) {',
    '        int block = fact[i - 1];  // size of one block',
    '        int idx = k / block;  // which block holds k',
    '        sb.append(nums.remove(idx));',
    '        k %= block;  // position inside it',
    '    }',
    '    return sb.toString();',
    '}',
  ];
  const ln = s => CODE.findIndex(l => l.includes(s)) + 1;
  const FACT = [1, 1, 2, 6, 24, 120, 720];
  const nth = x => x + (x % 10 === 1 && x !== 11 ? 'st' : x % 10 === 2 && x !== 12 ? 'nd' : x % 10 === 3 && x !== 13 ? 'rd' : 'th');

  function build({ n, k }, L) {
    if (n < 1 || n > 6) throw new Error('n must be between 1 and 6.');
    if (k < 1 || k > FACT[n]) throw new Error(`k must be between 1 and ${FACT[n]}, because ${n} digits have only ${n}! = ${FACT[n]} orderings.`);
    const r = recorder(['Factorials', 'Pick digit by digit']);
    const K = k;
    let built = false, nums = [], kk = k, block = null, idx = null;
    const out = [];
    let blocks = null;                                /* { size, count, hit, tone } while a decision is on screen */

    const views = (o = {}) => {
      const bl = blocks ? Array.from({ length: blocks.count }, (_, j) => (blocks.size === 1 ? String(j) : `${j * blocks.size}–${(j + 1) * blocks.size - 1}`)) : [];
      const bm = {};
      if (blocks) bl.forEach((_, j) => { bm[j] = j === blocks.hit ? blocks.tone : 'dim'; });
      return [
        { type: 'array', label: 'fact: fact[i] = i! = how many ways i digits can be ordered', items: built ? FACT.slice(0, n + 1) : [], marks: o.fMarks || {}, emptyText: '(not built yet)' },
        { type: 'array', label: 'nums: digits not used yet, smallest first', items: nums, marks: o.nMarks || {}, pointers: { idx: o.showIdx ? idx : null }, emptyText: built ? '(all used)' : '(not built yet)' },
        { type: 'array', label: blocks ? `blocks of ${blocks.size}: the values of k that belong to each choice of the next digit` : 'blocks: the values of k that belong to each choice of the next digit', items: bl, marks: bm, emptyText: '(no decision yet)' },
        { type: 'array', label: L('sb (the answer so far)', 'sb (the pieces of the answer so far, each a one-digit string)'), items: L(out, out.map(d => `"${d}"`)), marks: Object.fromEntries(out.map((_, j) => [j, 'match'])), showIndex: false, emptyText: L('""  (empty)', '[]  (empty)') },
        { type: 'vars', items: { n, k: kk, block: block ?? '–', idx: idx ?? '–' }, hot: o.hot || [] },
      ];
    };
    const ans = () => ({ label: 'Digits fixed so far', text: out.length ? out.join('') : 'none yet' });
    const digits = Array.from({ length: n }, (_, j) => j + 1);

    r.step({
      phase: 0, lines: [1], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> write the digits ${digits.join(', ')} in every possible order (each order is called a permutation), sort that list like words in a dictionary, and return the <b>${nth(K)}</b> entry.</p>`
        + `<p><b>The plan:</b> really writing out all ${FACT[n]} orderings is the slow way, and it explodes: 9 digits already have 362,880. The trick is to count instead. All orderings that start with the same digit sit together in one <b>block</b>, and every block has the same size, so one division tells which block holds the ${nth(K)} entry, and that fixes the first digit. Repeat for the next digit inside that block.</p>`,
    });
    r.step({
      lines: [1], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> <b>fact</b> will hold factorials, the block sizes. <b>nums</b> is the list of digits still unused; the pointer <code>idx</code> will mark the one being picked. <b>blocks</b> shows, for each digit that could come next, which values of <code>k</code> belong to it. ${L('<b>sb</b> is the answer, built one digit at a time (a <code>StringBuilder</code> is Java\'s editable string).', '<b>sb</b> is a list that collects the answer one digit at a time, each as a short string. At the end the pieces are joined into one string.')} The chips show <code>n</code>, <code>k</code>, the block size and <code>idx</code>.</p>`,
    });

    built = true; nums = digits.slice();
    r.step({
      lines: [ln('nums = new'), ln('fact = new'), ln('fact[0] = 1'), ln('for (int i = 1'), ln('nums.add(i)'), ln('fact[i] = fact[i - 1] * i')], views: views(), answer: ans(),
      html: `<p>Fill <code>nums</code> with 1 to ${n}, and <code>fact</code> with factorials. The factorial <code>i!</code> is 1 × 2 × ... × i, and it is exactly the number of ways to order i different things: i choices for the first place, i - 1 for the second, and so on. Each one is the one before it times i.</p>`
        + `<div class="calc">${digits.map(i => `fact[${i}] = fact[${i - 1}] × ${i} = ${FACT[i - 1]} × ${i} = <b>${FACT[i]}</b>`).join('<br>')}</div><p><code>fact[0] = 1</code>: zero digits can be ordered in one way, the empty way.</p>`,
    });

    kk = k - 1;
    r.step({
      lines: [ln('k--'), ln('sb = new')], views: views({ hot: ['k'] }), answer: ans(),
      html: `<p>People count the list from 1, but the division below needs counting from 0. So lower k by one.</p><div class="calc">k = ${K} - 1 = <b>${kk}</b></div><p>From now on, k = ${kk} means "skip ${kk} permutation${kk === 1 ? '' : 's'}, then take the next one". ${kk === 0 ? 'Nothing is skipped: the answer is the very first one.' : ''}</p>`,
    });

    let first = true;
    for (let i = n; i >= 1; i--) {
      block = FACT[i - 1];
      idx = Math.floor(kk / block);
      const pos = n - i + 1, digit = nums[idx];
      const prefix = out.join('');
      blocks = { size: block, count: i, hit: idx, tone: 'cur' };
      const lo = idx * block, hi = lo + block - 1;
      r.step({
        phase: 1, lines: [ln('for (int i = n'), ln('size of one block'), ln('which block holds k')],
        views: views({ fMarks: { [i - 1]: 'read' }, nMarks: { [idx]: 'cur' }, showIdx: true, hot: ['block', 'idx'] }), answer: ans(),
        html: (first
          ? `<p>Digit ${pos} of the answer. ${i} digit${i > 1 ? 's are' : ' is'} unused. Whichever one goes first, the other ${i - 1} can follow in <code>fact[${i - 1}]</code> = ${block} way${block > 1 ? 's' : ''}. So the sorted list is ${i} block${i > 1 ? 's' : ''} of ${block}: first every permutation starting with ${nums[0]}${i > 1 ? `, then every one starting with ${nums[1]}, and so on` : ''}. The <b>blocks</b> row shows which k each block covers.</p>`
          : i === 1
            ? `<p>Digit ${pos} of the answer${prefix ? `, inside the permutations that start with ${prefix}` : ''}. Only ${nums[0]} is unused, so there is nothing left to choose: one block of size <code>fact[0]</code> = 1.</p>`
            : `<p>Digit ${pos} of the answer${prefix ? `, inside the permutations that start with ${prefix}` : ''}. ${i} digits are unused (${nums.join(', ')}), and after choosing one, the remaining ${i - 1 === 1 ? 'digit' : `${i - 1} digits`} can follow in <code>fact[${i - 1}]</code> = ${block} way${block > 1 ? 's' : ''}: ${i} blocks of ${block}.</p>`)
          + `<div class="calc">block = fact[${i - 1}] = <b>${block}</b><br>idx = k ${L('/', '//')} block = ${kk} ${L('/', '//')} ${block} = <b>${idx}</b>${kk % block ? L(' (integer division drops the remainder)', ' (<code>//</code> is integer division: it drops the remainder)') : ''}</div>`
          + `<p>k = ${kk} lies in block ${idx}, which covers ${lo === hi ? `k = ${lo}` : `k = ${lo} to ${hi}`}. ${first ? `Dividing by the block size counts how many whole blocks are skipped: ${idx}. ` : ''}Block ${idx} belongs to <code>nums[${idx}]</code> = <b>${digit}</b>.</p>`,
      });
      const was = kk;
      nums.splice(idx, 1);
      out.push(digit);
      kk = kk % block;
      blocks.tone = 'match';
      r.step({
        lines: [ln('sb.append(nums.remove(idx))'), ln('position inside it')], views: views({ hot: ['k'] }), answer: ans(),
        html: `<p><span class="eq">Digit ${pos} is ${digit}.</span> ${L(`<code>nums.remove(${idx})</code> takes ${digit} out of the list, so it cannot be used again, and hands it to <code>sb.append</code>: sb = "${out.join('')}".`, `<code>nums.pop(${idx})</code> takes ${digit} out of the list, so it cannot be used again. <code>str</code> turns it into the string "${digit}", and <code>sb.append</code> adds that to the end of sb: sb = [${out.map(d => `"${d}"`).join(', ')}].`)}${first ? ' The digits after it in nums slide left, so nums stays sorted.' : ''}</p>`
          + `<div class="calc">k = k % block = ${was} % ${block} = <b>${kk}</b></div>`
          + (first
            ? `<p><code>%</code> is the remainder of the division. ${idx === 0 ? `No whole block comes before this one, so nothing is skipped yet` : `The ${idx} whole block${idx === 1 ? '' : 's'} before this one (${idx} × ${block} = ${idx * block} permutations) ${idx === 1 ? 'is' : 'are'} skipped`}, and what is left, ${kk}, is how many to skip <b>inside</b> this block.</p>`
            : `<p>${idx * block} permutation${idx * block === 1 ? '' : 's'} skipped in whole blocks; ${kk} left to skip inside this block.</p>`)
          + (i === 1 ? '' : `<p>The same question now repeats, one size smaller: which ordering of the digits ${nums.join(', ')} is number ${kk}, counting from 0?</p>`),
      });
      first = false;
    }

    blocks = null; block = null; idx = null;
    const res = out.join('');
    r.step({
      lines: [ln('return sb.toString()')], views: views(), done: true, answer: { label: `Permutation number ${K}`, text: res },
      html: `<p>nums is empty, so every digit has its place.${L('', ` <code>"".join(sb)</code> glues the pieces of sb into one string.`)}</p><p><span class="eq">The ${nth(K)} permutation of ${digits.join(', ')} is "${res}".</span> It is correct because each division skipped only whole blocks of permutations that come earlier in dictionary order, and the skipped amounts add up to exactly ${K - 1}, the number of permutations before the ${nth(K)}. Only ${n} division${n > 1 ? 's were' : ' was'} needed, instead of writing out ${FACT[n]} permutation${FACT[n] > 1 ? 's' : ''}.</p>`,
    });
    return r.finish();
  }

  const insight = (div, dec) => `<span class="k">i digits left: each next digit owns (i-1)! orderings</span>
block = fact[i - 1]
idx   = ${div}  <span class="k">→ whole blocks skipped = which digit comes next</span>
k     = k % block   <span class="k">→ position inside that block</span>
<span class="k">k is counted from 0, hence the ${dec} first</span>`;

  AlgoLab.register({
    id: 'permutation-sequence',
    category: 'Backtracking',
    title: 'Permutation Sequence',
    subtitle: 'Jump straight to the k-th ordering with factorial block sizes',
    goal: 'Find the k-th entry in the sorted list of all orderings of the digits 1 to n, without writing the list out.',
    complexity: 'O(n²) time · O(n) space',
    idea: 'Return the k-th permutation of 1..n in dictionary order. Generating permutations one by one until the k-th is far too slow, since there are n! of them. Permutations that share a first digit form a block of (n-1)! entries, so dividing k by the block size names the first digit at once; the remainder is the position inside that block, and the same step repeats for the next digit.',
    insight: both(insight('k / block ', 'k--'), insight('k // block', 'k -= 1')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n (1 to 6)', type: 'int', lo: 1, hi: 6, value: 4 },
      { id: 'k', label: 'k (1 to n!)', type: 'int', lo: 1, hi: 720, value: 9 },
    ],
    presets: [
      { label: 'n = 4, k = 9', values: { n: 4, k: 9 } },
      { label: 'n = 3, k = 3', values: { n: 3, k: 3 } },
      { label: 'the very last: n = 5, k = 120', values: { n: 5, k: 120 } },
      { label: 'the very first: n = 4, k = 1', values: { n: 4, k: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the block that holds k, and the digit it belongs to' },
      { tone: 'read', label: 'reading: the factorial used as the block size' },
      { tone: 'match', label: 'accepted: digits fixed in the answer, and the block they came from' },
      { tone: 'dim', label: 'ruled out: blocks that do not hold k' },
    ],
    answerHint: 'One digit is fixed per round',
    openAt: 4,
    build,
  });
})();
