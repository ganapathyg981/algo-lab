/* Next Greater Element II: the array is a circle, so walk it twice. A monotonic stack of indices waits for a
   larger number; the second lap only answers, it never pushes. */
(function () {
  const { recorder } = AlgoLab;

  function build({ nums }, L) {
    const F = L('false', 'False');
    const N = nums, n = N.length;
    const r = recorder(['First lap', 'Second lap', 'Result']);
    const stack = [];                         /* indices still waiting */
    const res = Array(n).fill(-1);
    const solved = {};                        /* index -> 'done' once its answer is written */
    const at = k => `index ${k} (value ${N[k]})`;

    const views = (i, o = {}) => {
      const wait = {};
      stack.forEach(k => { wait[k] = o.final ? 'dim' : 'path'; });
      const sm = {};
      stack.forEach((_, d) => { sm[d] = o.final ? 'dim' : 'path'; });
      const live = i != null;
      const top = stack.length ? stack[stack.length - 1] : null;
      return [
        { type: 'array', kind: 'bars', label: 'nums: a circle, after the last bar comes the first again', items: N, marks: { ...solved, ...wait, ...(o.marks || {}) }, pointers: { 'i % n': live ? i % n : null } },
        { type: 'array', label: 'res: the next greater number for each index (−1 = none found yet)', items: res.slice(), marks: o.resMarks || {} },
        { type: 'vars',
          items: [['i', live ? i : '–'], ['i % n', live ? i % n : '–'], ['x', live ? N[i % n] : '–'], ['top of stack', top != null ? `index ${top}, value ${N[top]}` : 'none']],
          hot: o.hot || [] },
        { type: 'array', kind: 'stack', label: 'stack: [index] value of the numbers still waiting, newest on top', items: stack.map(k => `[${k}] ${N[k]}`), marks: { ...sm, ...(o.stackMarks || {}) }, emptyText: '(empty)' },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2, 3, 4, 5], views: views(null),
      html: `<p><b>Goal:</b> the numbers [${N.join(', ')}] sit in a <b>circle</b>: after the last one comes the first again. For each number, find the first larger number met when walking to the right, going around the circle if needed. If no number is larger, the answer is −1.</p>`
        + `<p><b>The plan:</b> walking around the circle separately from every position is slow (n × n steps). Instead keep the positions still waiting for a larger number on a <b>stack</b>, a pile where the last item put in is the first taken out, and walk the array <b>twice</b>. The second lap plays the part of "going around": it lets the numbers at the start answer the ones still waiting at the end.</p>`,
    });
    r.step({
      lines: [1, 2, 3, 4, 5], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar is one number, with its index underneath. <b>res</b> holds the answer for each index; <code>${L('Arrays.fill(res, -1)', 'res = [-1] * n')}</code> has set every slot to −1, the answer for "nothing larger". The <b>stack</b>${L('', ' (in the Python code a plain list, with the top at its end)')} holds the indices still waiting, written as <code>[index] value</code>. The chips show the loop counter <code>i</code>, the position <code>i % n</code> it stands on (marked under the bars), the number <code>x</code> there, and the top of the stack.</p>`,
    });

    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;
    let saidMono = false, saidStop = false, saidLoop = false, firstPop = true, saidLap = false, saidNoPush = false, saidWrap = false;

    for (let i = 0; i < 2 * n; i++) {
      const p = i % n, x = N[p], lap2 = i >= n;
      let fresh = true, pops = 0;
      let lapIntro = '';
      if (lap2 && !saidLap) {
        saidLap = true;
        lapIntro = `<p>The first lap is over, and ${stack.length === 1 ? `index ${stack[0]} is` : `indices ${stack.join(', ')} are`} still waiting. Now <code>i</code> = ${i}, which is past the end of the array. <code>%</code> gives the remainder of a division, so <code>i % n</code> = ${i} % ${n} = ${p}: the walk wraps around to index ${p} again.</p>`;
      }
      while (stack.length && N[stack[stack.length - 1]] < x) {
        const j = stack.pop();
        pops++;
        const second = pops === 2 && !saidLoop;
        if (second) saidLoop = true;
        res[j] = x;
        solved[j] = 'done';
        const under = stack.length ? stack[stack.length - 1] : null;
        const more = under != null && N[under] < x;
        const wrapped = lap2 && p <= j;
        let tail = '';
        if (lap2 && !more && !saidNoPush) {
          saidNoPush = true;
          tail = `<p>In this second lap nothing is pushed (<code>i &lt; n</code> is ${F}): index ${p} already had its turn to wait in the first lap.</p>`;
        }
        r.step({
          phase: lap2 ? 1 : 0,
          lines: fresh ? [6, 7, 8, 9] : [8, 9], views: views(i, { marks: { [p]: 'cur', [j]: 'read' }, resMarks: { [j]: 'match' }, hot: fresh ? ['i', 'i % n', 'x'] : [] }),
          answer: { label: 'res so far', slots: res.slice() },
          html: (fresh ? lapIntro : '') + `<p>${fresh ? `<code>x</code> = ${x}, at index ${p}. ` : ''}The top of the stack is ${at(j)}, which is smaller.</p><div class="calc">${N[j]} &lt; ${x}, so res[${j}] = <b>${x}</b></div>`
            + `<p><span class="eq">${x} is the next greater number for index ${j}</span>${firstPop ? `: any earlier larger number would already have popped it. Its wait is over, so it is popped (taken off the top)` : `, so it is popped`}.${wrapped && !saidWrap ? ` The answer sits to the <b>left</b> of index ${j} in the array: it was reached by going around the circle.` : ''}</p>`
            + (second ? `<p>One large number can answer several waiting positions in a row. The <code>while</code> loop keeps popping as long as the top is smaller than <code>x</code>.</p>` : '')
            + (more ? `<p>The new top, ${at(under)}, is smaller than ${x} as well.</p>` : '')
            + tail,
        });
        if (wrapped) saidWrap = true;
        firstPop = false;
        fresh = false;
      }
      const top = stack.length ? stack[stack.length - 1] : null;
      if (lap2) {
        if (pops) continue;                   /* the last pop step already showed everything this turn did */
        /* the stack is never empty here: the largest number is never popped */
        const self = top === p;
        const first = !saidNoPush;
        saidNoPush = true;
        r.step({
          phase: 1, routine: repeat('lap2-quiet') && !lapIntro, recap: `second lap: ${x} at index ${p} was not larger than the top, ${N[top]}`,
          lines: [6, 7, 8, 11], views: views(i, { marks: { [p]: 'cur', ...(self ? {} : { [top]: 'read' }) }, stackMarks: { [stack.length - 1]: 'read' }, hot: ['i', 'i % n', 'x'] }),
          answer: { label: 'res so far', slots: res.slice() },
          html: lapIntro + `<p><code>x</code> = ${x}, at index ${p}. The top of the stack is ${at(top)}${self ? ', which is this very position' : ''}.</p>`
            + `<div class="calc">${N[top]} &lt; ${x} is ${F}</div>`
            + `<p>${x} answers nobody.${first ? ` And in this second lap nothing is pushed (<code>i &lt; n</code> is ${F}): index ${p} already had its turn to wait in the first lap.` : ' Nothing is pushed in the second lap.'}</p>`,
        });
        continue;
      }
      const kind = top == null ? 'push-empty' : 'push-behind';
      let why;
      if (top == null) {
        why = `<p>${fresh ? `<code>x</code> = ${x}, at index ${p}. ` : ''}${fresh ? 'The stack is empty, so no position is waiting' : 'The stack is now empty: every waiting position has been answered'}. Index ${i} does not know its own next greater number yet, so it is pushed onto the stack to wait.${i === 0 ? ' The stack stores the index, not the value, because the answer has to be written into <code>res</code> at that index.' : ''}</p>`;
      } else {
        why = `<p>${fresh ? `<code>x</code> = ${x}, at index ${p}. ` : ''}The top of the stack is ${at(top)}, which is ${N[top] === x ? 'equal, and equal is not smaller' : 'not smaller'}.</p>`
          + `<div class="calc">${N[top]} &lt; ${x} is ${F}</div>`
          + (saidStop ? `<p>The loop stops, and index ${i} is pushed to wait for its own next greater number.</p>`
            : `<p>So ${x} answers nobody${fresh ? '' : ' else'}: the loop stops. There is no need to look deeper, because every value below the top is at least as large as the top. Since <code>i &lt; n</code>, index ${i} is pushed to wait for its own next greater number.</p>`);
        saidStop = true;
      }
      stack.push(i);
      const mono = !saidMono && stack.length >= 2;
      if (mono) saidMono = true;
      r.step({
        phase: 0, routine: repeat(kind) && !fresh && !mono, recap: `index ${i} (value ${x}) joined the stack to wait`,
        lines: fresh ? [6, 7, 8, 11, 12] : [8, 11, 12], views: views(i, { marks: { [p]: 'cur' }, stackMarks: { [stack.length - 1]: 'cur' }, hot: fresh ? ['i', 'i % n', 'x'] : [] }),
        answer: i ? { label: 'res so far', slots: res.slice() } : undefined,
        html: why
          + (mono ? `<p>Read the stack from the bottom up: ${stack.map(k => N[k]).join(', ')}. The values never rise. A stack kept in order like this is called a <b>monotonic stack</b> ("monotonic" means the values only ever go one way). It stays that way by itself, because any smaller value is popped before a larger one is pushed on top of it.</p>` : ''),
      });
    }

    const left = stack.slice();
    const rm = {};
    res.forEach((v, k) => { rm[k] = v === -1 ? 'bad' : 'match'; });
    const big = Math.max(...N);
    r.step({
      phase: 2, lines: [15], views: views(null, { final: true, resMarks: rm }), done: true, answer: { label: 'Next greater', text: `[${res.join(', ')}]` },
      html: `<p>Both laps are done. ${left.length === 1 ? `Index ${left[0]} is still on the stack: it holds ${big}, the largest number, so nothing in the circle is larger and its answer stays −1.` : `Indices ${left.join(', ')} are still on the stack: they all hold ${big}, the largest number, so nothing in the circle is larger and their answers stay −1.`} <span class="eq">Return [${res.join(', ')}].</span></p>`
        + `<p>It is correct because a position leaves the stack only when the first larger number after it comes by, and two laps let every position see all the other numbers of the circle once.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'next-greater-element-ii',
    category: 'Stack',
    title: 'Next Greater Element II',
    subtitle: 'A circular array: walk it twice with a monotonic stack',
    goal: 'For each number in a circle of numbers, find the first larger number after it.',
    complexity: 'O(n) time · O(n) space',
    idea: 'The array is circular: the element after the last is the first. For every element, find the first larger one going right, or −1. Walking the circle from each position is O(n²). Keep a stack of indices still waiting for a larger number and loop <code>i</code> from 0 to 2n − 1, reading <code>nums[i % n]</code>: the second lap gives the waiting positions a look at the numbers before them.',
    insight: `<span class="k">for i = 0 .. 2n-1, x = nums[i % n]:</span>
while nums[top] &lt; x   <span class="k">→ res[pop] = x</span>
if i &lt; n: push i       <span class="k">→ only the first lap pushes</span>
<span class="k">still on the stack at the end → stays -1</span>`,
    code: {
      lang: 'Java',
      lines: [
        'int[] nextGreaterElements(int[] nums) {',
        '    int n = nums.length;',
        '    int[] res = new int[n];',
        '    Arrays.fill(res, -1);',
        '    Deque<Integer> stack = new ArrayDeque<>();  // indices',
        '    for (int i = 0; i < 2 * n; i++) {',
        '        int x = nums[i % n];',
        '        while (!stack.isEmpty() && nums[stack.peek()] < x) {',
        '            res[stack.pop()] = x;',
        '        }',
        '        if (i < n) {',
        '            stack.push(i);',
        '        }',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'nums', label: 'nums (up to 7)', type: 'ints', max: 7, min: 1, lo: 0, hi: 99, value: [3, 8, 4, 2, 5, 1] },
    ],
    presets: [
      { label: 'typical', values: { nums: [3, 8, 4, 2, 5, 1] } },
      { label: 'classic', values: { nums: [1, 2, 1] } },
      { label: 'falling: all answers wrap around', values: { nums: [5, 4, 3, 2] } },
      { label: 'all equal', values: { nums: [4, 4, 4] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the number x being read' },
      { tone: 'read', label: 'comparing: the waiting position on top of the stack' },
      { tone: 'match', label: 'accepted: an answer written into res' },
      { tone: 'bad', label: 'rejected: no larger number exists, answer −1' },
      { tone: 'path', label: 'kept aside: positions waiting on the stack' },
      { tone: 'done', label: 'finished: positions that have their answer' },
      { tone: 'dim', label: 'ruled out: positions that never meet a larger number' },
    ],
    answerHint: 'res fills in as waiting positions meet a larger number.',
    openAt: 6,
    build,
  });
})();
