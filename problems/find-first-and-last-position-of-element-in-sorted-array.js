/* Find First and Last Position: two binary searches that keep going after a hit, one leaning left, one leaning right. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums, target }, L) {
    const a = nums.slice().sort((x, y) => x - y);   /* the algorithm needs sorted input */
    const n = a.length;
    const r = recorder(['Search for the first position', 'Search for the last position']);
    let lo = 0, hi = n - 1, ans = -1, first = null, last = null;
    let marks = {};
    let saidRounding = false, saidKeepGoing = false, saidRight = false, smallSeen = 0, bigSeen = 0;
    const range = (x, y) => x === y ? `position ${x}` : `positions ${x} to ${y}`;

    const views = (mid, extra) => [
      { type: 'array', label: 'nums (sorted)', items: a, marks: { ...marks, ...extra },
        pointers: { lo, hi: hi >= 0 ? hi : null, mid }, window: lo <= hi ? [lo, hi] : undefined },
      { type: 'vars', items: { target, lo, hi, mid: mid ?? '–', ans, first: first ?? '–', last: last ?? '–' }, hot: mid == null ? [] : ['mid'] },
    ];

    r.step({
      phase: 0, lines: [1, 2, 3], views: views(null),
      html: `<p><b>Goal:</b> the sorted list may hold <b>${target}</b> several times in a row. Report the first and the last position where it sits, or -1 and -1 if it is not there.</p>`
        + `<p><b>The plan:</b> an ordinary binary search stops at the first ${target} it happens to hit, which may be in the middle of the run of equal numbers. Walking outwards from there one cell at a time is slow when the run is long. Instead run binary search twice, and each time <b>do not stop at a hit</b>: note the position and keep searching, once to the left (for the first position) and once to the right (for the last).</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>nums</code> is the list, smallest to largest, with positions (indices) counted from 0. <code>lo</code> and <code>hi</code> are pointers, markers on the first and last position still being searched, and the shaded band is that window; <code>mid</code> will mark its middle. The chip <code>ans</code> is the best position noted so far in the current search (-1 means "none yet"), and <code>first</code> and <code>last</code> will hold the two results.</p>`,
    });

    function find(leftmost, phase) {
      lo = 0; hi = n - 1; ans = -1;
      marks = {};
      if (!leftmost && first != null && first >= 0) marks[first] = 'match';
      r.step({
        phase, lines: leftmost ? [2, 7, 8] : [3, 7, 8], views: views(null),
        html: leftmost
          ? `<p><b>First search:</b> <code>find(nums, ${target}, ${L('true', 'True')})</code>. The helper <code>find</code> is a binary search with one extra switch: <code>leftmost = ${L('true', 'True')}</code> tells it to keep looking on the <b>left</b> after every hit. The window starts as the whole list, ${range(0, n - 1)}, and <code>ans = -1</code>.</p>`
          : `<p><b>Second search:</b> <code>find(nums, ${target}, ${L('false', 'False')})</code>. The same helper starts again on the whole list with <code>ans = -1</code>, but <code>leftmost = ${L('false', 'False')}</code> makes it keep looking on the <b>right</b> after every hit.`
            + (first >= 0 ? ` The first position, ${first}, stays green.` : ` The first search found nothing, so this one will not either, but the code runs it anyway to stay simple.`) + `</p>`,
      });
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        const v = a[mid];
        const rounds = (hi - lo) % 2 === 1 && !saidRounding;
        if (rounds) saidRounding = true;
        r.step({
          lines: [9, 10], views: views(mid, { [mid]: 'read' }),
          html: `<p>Look at the middle of the window (${range(lo, hi)}).</p><div class="calc">mid = ${L(`${lo} + (${hi} - ${lo}) / 2`, `(${lo} + ${hi}) // 2`)} = <b>${mid}</b>${rounds ? ' (integer division rounds down)' : ''}, nums[${mid}] = <b>${v}</b></div>`
            + (rounds ? L(`<p>${hi - lo} / 2 is ${(hi - lo) / 2}, but dividing two <code>int</code> values in Java drops the fraction, so it counts as ${Math.floor((hi - lo) / 2)}.</p>`, `<p>${lo + hi} / 2 is ${(lo + hi) / 2}, but <code>//</code> is Python's integer division: it drops the fraction, so the result is ${Math.floor((lo + hi) / 2)}.</p>`) : ''),
        });
        if (v < target) {
          smallSeen++;
          for (let k = lo; k <= mid; k++) if (marks[k] !== 'match' && marks[k] !== 'path') marks[k] = 'dim';
          const oldLo = lo;
          lo = mid + 1;
          r.step({
            lines: [11], views: views(mid, { [mid]: 'read' }),
            html: `<p>${v} is smaller than ${target}. ${smallSeen === 1 ? `The list is sorted, so everything left of <code>mid</code> is smaller too. ` : ''}Drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
          });
        } else if (v > target) {
          bigSeen++;
          for (let k = mid; k <= hi; k++) if (marks[k] !== 'match' && marks[k] !== 'path') marks[k] = 'dim';
          const oldHi = hi;
          hi = mid - 1;
          r.step({
            lines: [11, 12], views: views(mid, { [mid]: 'read' }),
            html: `<p>${v} is larger than ${target}. ${bigSeen === 1 ? `The list is sorted, so everything right of <code>mid</code> is larger too. ` : ''}Drop ${range(mid, oldHi)}: <code>hi = ${mid} - 1 = ${hi}</code>.`
              + (hi < 0 ? ` <code>hi</code> is now -1, one step before the first cell, so it has no cell to stand under.` : '') + `</p>`,
          });
        } else {
          const oldAns = ans;
          for (const k of Object.keys(marks)) if (marks[k] === 'path') marks[k] = 'dim';
          ans = mid;
          const firstTime = !saidKeepGoing;
          saidKeepGoing = true;
          if (leftmost) {
            for (let k = mid + 1; k <= hi; k++) if (marks[k] !== 'match') marks[k] = 'dim';
            const oldHi = hi;
            hi = mid - 1;
            marks[mid] = 'path';
            r.step({
              lines: [13, 14, 15], views: views(mid),
              html: `<p><span class="eq">nums[${mid}] = ${v} is the target.</span> Note the position: <code>ans = ${mid}</code>${oldAns >= 0 ? ` (it replaces ${oldAns}, which is further right)` : ''}, shown in purple.</p>`
                + (firstTime ? `<p>But do not stop: there may be another ${target} <b>before</b> this one. This search wants the first position, so keep only the part left of <code>mid</code> and drop ${range(mid, oldHi)}: <code>hi = ${mid} - 1 = ${hi}</code>. If nothing is found there, <code>ans</code> still remembers ${mid}.</p>`
                  : `<p>An earlier ${target} could still sit to the left, so drop ${range(mid, oldHi)}${lo <= hi ? ' and keep looking there' : ''}: <code>hi = ${mid} - 1 = ${hi}</code>.${lo > hi ? ' Nothing is left in the window.' : ''}</p>`)
                + (hi < 0 ? `<p><code>hi</code> is now -1, one step before the first cell, so it has no cell to stand under.</p>` : ''),
            });
          } else {
            for (let k = lo; k < mid; k++) if (marks[k] !== 'match') marks[k] = 'dim';
            const oldLo = lo;
            lo = mid + 1;
            if (marks[mid] !== 'match') marks[mid] = 'path';
            r.step({
              lines: [13, 14, 16], views: views(mid),
              html: `<p><span class="eq">nums[${mid}] = ${v} is the target.</span> Note the position: <code>ans = ${mid}</code>${oldAns >= 0 ? ` (it replaces ${oldAns}, which is further left)` : ''}${mid === first ? '. This cell is also the first position, so it stays green' : ', shown in purple'}.</p>`
                + (!saidRight ? `<p>This search wants the <b>last</b> position, so it leans the other way: there may be another ${target} <b>after</b> this one. Keep only the part right of <code>mid</code> and drop ${range(oldLo, mid)}: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`
                  : `<p>A later ${target} could still sit to the right, so drop ${range(oldLo, mid)}${lo <= hi ? ' and keep looking there' : ''}: <code>lo = ${mid} + 1 = ${lo}</code>.${lo > hi ? ' Nothing is left in the window.' : ''}</p>`),
            });
            saidRight = true;
          }
        }
      }
      return ans;
    }

    first = find(true, 0);
    for (const k of Object.keys(marks)) if (marks[k] === 'path') marks[k] = 'match';
    r.step({
      lines: [19, 2], views: views(null),
      html: `<p>The window is empty (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so the first search ends and returns <code>ans</code>: <code>first = ${first}</code>.</p>`
        + (first >= 0 ? `<p>Position ${first} is the first ${target}: every hit sent the search further left, and nothing left of position ${first} matched.</p>`
          : `<p><span class="no">No cell was equal to ${target}</span>, so <code>ans</code> was never changed from -1.</p>`),
    });
    last = find(false, 1);
    marks = {};
    for (let k = 0; k < n; k++) marks[k] = (first >= 0 && k >= first && k <= last) ? 'match' : 'dim';
    r.step({
      lines: [19, 3, 4], views: views(null), done: true, answer: { label: 'First and last position', text: `[${first}, ${last}]` },
      html: `<p>The window is empty again (<code>lo = ${lo}</code> has passed <code>hi = ${hi}</code>), so the second search returns <code>last = ${last}</code>.</p>`
        + (first >= 0
          ? `<p><span class="eq">Return [${first}, ${last}].</span> This is correct because the first search only stopped when nothing left of position ${first} could be ${target}, and the second only stopped when nothing right of position ${last} could be. The list is sorted, so every cell between them is ${target} as well (${last - first + 1} in total, green).</p>`
          : `<p><span class="no">Return [-1, -1]: ${target} is not in the list.</span> This is correct because both searches ruled out every cell as smaller or larger than ${target}.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'find-first-and-last-position-of-element-in-sorted-array',
    category: 'Binary Search',
    title: 'Find First and Last Position of Element in Sorted Array',
    subtitle: 'Two binary searches: one leans left, one leans right',
    goal: 'Find where a run of equal numbers starts and ends in a sorted list.',
    complexity: 'O(log n) time · O(1) space',
    idea: 'A sorted list may contain the target many times in a row; return the first and last position. Finding one copy and walking outwards takes n steps when the whole list is the target. Instead run binary search twice without stopping at a hit: remember the hit, then keep searching the left half for the first position, or the right half for the last.',
    insight: `<span class="k">on a hit: ans = mid, then keep searching</span>
leftmost search    <span class="k">→ hi = mid - 1 (is there an earlier one?)</span>
rightmost search   <span class="k">→ lo = mid + 1 (is there a later one?)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] searchRange(int[] nums, int target) {',
        '    int first = find(nums, target, true);',
        '    int last = find(nums, target, false);',
        '    return new int[] { first, last };',
        '}',
        '',
        'static int find(int[] nums, int target, boolean leftmost) {',
        '    int lo = 0, hi = nums.length - 1, ans = -1;',
        '    while (lo <= hi) {',
        '        int mid = lo + (hi - lo) / 2;',
        '        if (nums[mid] < target) lo = mid + 1;',
        '        else if (nums[mid] > target) hi = mid - 1;',
        '        else {',
        '            ans = mid;                    // a hit: remember it',
        '            if (leftmost) hi = mid - 1;   // keep looking left',
        '            else lo = mid + 1;            // keep looking right',
        '        }',
        '    }',
        '    return ans;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (sorted for you, up to 12)', type: 'ints', max: 12, value: [5, 7, 7, 8, 8, 8, 8, 10, 12] },
      { id: 'target', label: 'target', type: 'int', value: 8 },
    ],
    presets: [
      { label: 'a run of four', values: { nums: [5, 7, 7, 8, 8, 8, 8, 10, 12], target: 8 } },
      { label: 'not found', values: { nums: [5, 7, 7, 8, 8, 10], target: 6 } },
      { label: 'every number is the target', values: { nums: [2, 2, 2, 2, 2, 2, 2], target: 2 } },
      { label: 'single number', values: { nums: [4], target: 4 } },
    ],
    legend: [
      { tone: 'read', label: 'comparing: the middle number, checked against the target' },
      { tone: 'match', label: 'accepted: a position that is part of the answer' },
      { tone: 'path', label: 'remembered: ans, the best hit so far in this search' },
      { tone: 'dim', label: 'ruled out: cells this search no longer needs' },
      { label: 'shaded band = current window' },
    ],
    openAt: 4,
    build,
  });
})();
