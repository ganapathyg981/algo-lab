/* Majority Element: Boyer-Moore voting. Different values cancel in pairs; the majority survives. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ nums }) {
    const a = nums.slice(), n = a.length;
    const freq = {};
    a.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
    const maj = a.find(v => freq[v] > n / 2);
    if (maj === undefined) throw new Error('The problem promises a majority: one value must fill more than half of the list.');

    const r = recorder(['Vote']);
    let candidate = null, count = 0, i = null;
    const marks = {};                 /* index -> tone, persistent */
    const backers = [];               /* indices of votes for the candidate that are not cancelled yet */
    const seen = { join: 0, cancel: 0 };

    const views = (extra, hot) => [
      { type: 'array', label: 'nums', items: a, marks: { ...marks, ...extra }, pointers: { num: i } },
      { type: 'vars', items: { candidate: candidate == null ? '–' : candidate, count }, hot: hot || [] },
    ];
    const ans = () => ({ label: 'Candidate so far', text: `${candidate} (count ${count})` });

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> find the majority element of this list: the value that fills more than half of it. Here that means more than ${n} / 2, so at least <b>${Math.floor(n / 2) + 1}</b> of the ${n} cell${n === 1 ? '' : 's'}. The problem promises such a value exists.</p>`
        + `<p><b>The plan:</b> counting every value needs a table of counts, which costs extra memory. The trick is to treat the list as a vote: let two <i>different</i> values cancel each other out, pair after pair. The majority has more votes than all the others together, so it can never be fully cancelled.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, and the pointer <code>num</code> (a marker under one cell) shows the number being read. <code>candidate</code> is the value currently in the lead, and <code>count</code> is how many of its votes have not been cancelled yet. Those uncancelled votes are shown purple, and cancelled votes are faded. Both chips start empty: no candidate, count 0.</p>`,
    });

    for (i = 0; i < n; i++) {
      const v = a[i];
      if (count === 0) {
        const old = candidate;
        candidate = v; count = 1; backers.push(i);
        r.step({
          lines: [3, 4, 5], views: views({ [i]: 'cur' }, ['candidate', 'count']), answer: ans(),
          html: `<p><code>count</code> is 0, so nobody is in the lead` + (old == null ? '' : `: every vote so far has been cancelled, and the old candidate ${old} is forgotten`) + `. The number being read, <b>${v}</b>, becomes the new candidate, and it counts as its own first vote.</p>`
            + `<div class="calc">candidate = <b>${v}</b>, count = 0 + 1 = <b>1</b></div>`,
        });
        marks[i] = 'path';
      } else if (v === candidate) {
        const routine = seen.join >= 2; seen.join++;
        count++; backers.push(i);
        r.step({
          routine, recap: `${v} at index ${i} voted for the candidate, count = ${count}`,
          lines: [3, 5], views: views({ [i]: 'cur' }, ['count']), answer: ans(),
          html: `<p>nums[${i}] = ${v} is the same as the candidate, ${candidate}. One more vote for it.</p>`
            + `<div class="calc">count = ${count - 1} + 1 = <b>${count}</b></div>`,
        });
        marks[i] = 'path';
      } else {
        const routine = seen.cancel >= 2; seen.cancel++;
        const partner = backers.pop();
        count--;
        r.step({
          routine, recap: `${v} at index ${i} cancelled one vote for ${candidate}, count = ${count}`,
          lines: [3, 5, 6], views: views({ [i]: 'cur', [partner]: 'read' }, ['count']), answer: ans(),
          html: `<p>nums[${i}] = ${v} is different from the candidate, ${candidate}. It cancels one vote for ${candidate}: the amber ${a[partner]} at index ${partner}. Both will fade.`
            + (seen.cancel === 1 ? ` A cancelled pair always holds two <i>different</i> values, so at most one of the two is the majority value. Throwing the pair away can never cost the majority its lead.` : '')
            + (count === 0 ? ` <span class="rd">count is back to 0</span>, so the next number read will become the candidate.` : '') + `</p>`
            + `<div class="calc">count = ${count + 1} - 1 = <b>${count}</b></div>`,
        });
        marks[i] = 'dim'; marks[partner] = 'dim';
      }
    }

    i = null;
    const final = {};
    a.forEach((v, j) => { final[j] = v === candidate ? 'match' : 'dim'; });
    r.step({
      lines: [8], views: [
        { type: 'array', label: 'nums', items: a, marks: final, pointers: { num: null } },
        { type: 'vars', items: { candidate, count }, hot: ['candidate'] },
      ], done: true,
      answer: { label: 'Majority element', text: `${candidate} (appears ${freq[candidate]} of ${n} times)` },
      html: `<p>Every number has been read. <span class="eq">Return the candidate, ${candidate}.</span> It appears ${freq[candidate]} time${freq[candidate] === 1 ? '' : 's'} in ${n} cell${n === 1 ? '' : 's'}, more than half.</p>`
        + `<p>Why this is correct: each cancelled pair removed at most one vote of the majority value and at least one vote of something else. The majority value has more votes than all the others together, so it cannot be cancelled away, and the value still standing at the end is it.</p>`,
    });
    return r.finish();
  }

  const insight = (up, down) => `count == 0          <span class="k">→ candidate = num (start over with this value)</span>
num == candidate    <span class="k">→ ${up}</span>
num != candidate    <span class="k">→ ${down} (one pair of different values cancelled)</span>
<span class="k">the majority outnumbers everything else, so it cannot be cancelled away</span>`;

  AlgoLab.register({
    id: 'majority-element',
    category: 'Arrays & Hashing',
    title: 'Majority Element',
    subtitle: 'Boyer–Moore voting: different values cancel out',
    goal: 'Find the value that fills more than half of a list.',
    complexity: 'O(n) time · O(1) space',
    idea: 'Find the value that appears more than n / 2 times; the problem promises there is one. Counting every value in a hash map (a table from value to count) works but uses extra memory. Boyer–Moore voting keeps just one candidate and one counter: equal values add a vote, different values cancel one, and the majority always survives.',
    insight: both(insight('count++', 'count--'), insight('count += 1', 'count -= 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int majorityElement(int[] nums) {',
        '    int candidate = 0, count = 0;',
        '    for (int num : nums) {',
        '        if (count == 0) candidate = num;',
        '        if (num == candidate) count++;',
        '        else count--;',
        '    }',
        '    return candidate;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (1 to 12, one value in more than half)', type: 'ints', max: 12, min: 1, lo: -99, hi: 99, value: [2, 2, 1, 1, 1, 2, 2] },
    ],
    presets: [
      { label: 'typical', values: { nums: [2, 2, 1, 1, 1, 2, 2] } },
      { label: 'candidate changes', values: { nums: [1, 2, 3, 3, 3, 4, 3, 3] } },
      { label: 'cancelled again and again', values: { nums: [5, 1, 5, 2, 5, 3, 5] } },
      { label: 'single number', values: { nums: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number being read' },
      { tone: 'read', label: 'comparing: the candidate vote that the current number cancels' },
      { tone: 'match', label: 'accepted: every copy of the majority element (final step)' },
      { tone: 'path', label: 'remembered: votes for the candidate not cancelled yet (there are count of them)' },
      { tone: 'dim', label: 'ruled out: cancelled votes' },
    ],
    answerHint: 'No candidate yet',
    openAt: 5,
    build,
  });
})();
