/* Largest Rectangle in Histogram: a stack of bar indices with rising heights; each pop measures one rectangle. */
(function () {
  const { recorder } = AlgoLab;

  function build({ heights }, L) {
    const n = heights.length;
    const r = recorder(['Scan']);
    const stack = [];                 /* indices of bars still waiting, heights rising toward the top */
    const finished = {};              /* index -> 'done' once the bar has been measured */
    let best = 0, bestL = -1, bestR = -1, bestH = 0;

    const views = (i, o = {}) => {
      const marks = { ...finished };
      stack.forEach(k => { marks[k] = 'path'; });
      Object.assign(marks, o.marks || {});
      return [
        { type: 'array', kind: 'bars', label: 'heights', items: heights, marks, pointers: { i }, window: o.window },
        { type: 'vars', items: [['h', o.h ?? '–'], ['height', o.height ?? '–'], ['left', o.left ?? '–'], ['width', o.width ?? '–'], ['best', best]], hot: o.hot || [] },
        { type: 'array', kind: 'stack', label: 'stack: bars whose rectangle can still grow to the right, shortest at the bottom',
          items: stack.map(k => `index ${k}, height ${heights[k]}`), marks: o.stackMarks || {}, emptyText: '(empty)' },
      ];
    };

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> the bars ${heights.join(', ')} stand side by side, each 1 wide. Find the area of the largest rectangle that fits inside them. A rectangle spanning several bars can only be as tall as the shortest bar it covers.</p>`
        + `<p><b>The plan:</b> trying every pair of left and right ends takes about n × n checks. Instead ask, for each bar, "how far can a rectangle of exactly my height stretch left and right?" A <b>stack</b>, a pile where the last item put in is the first taken out, answers both at the moment a shorter bar arrives.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> each bar in <code>heights</code> is one number, with its index underneath, and the pointer <b>i</b> marks the bar being read. The stack below holds the <b>indices</b> of bars that are still waiting to be measured, drawn with their heights; purple bars are the ones on the stack. When a bar is measured, the shaded band shows its rectangle. The chips show <code>h</code> (the height at <code>i</code>), the <code>height</code>, <code>left</code> edge and <code>width</code> of the rectangle being measured, and <code>best</code>, the largest area so far.${L('', ' In the Python code the stack is a plain list: <code>stack.append(i)</code> pushes onto the end, <code>stack[-1]</code> reads the top and <code>stack.pop()</code> takes it off.')}</p>`,
    });

    let saidPush = false, saidPop = false, saidEnd = false, saidStop = false;
    for (let i = 0; i <= n; i++) {
      const h = i === n ? 0 : heights[i];
      let pops = 0;
      while (stack.length && heights[stack[stack.length - 1]] > h) {
        const idx = stack.pop(), height = heights[idx];
        const left = stack.length ? stack[stack.length - 1] + 1 : 0;
        const width = i - left, area = height * width;
        const improved = area > best;
        if (improved) { best = area; bestL = left; bestR = i - 1; bestH = height; }
        finished[idx] = 'done';
        const first = !saidPop;
        saidPop = true;
        let lead;
        if (i === n && !saidEnd) {
          saidEnd = true;
          lead = `<p><code>i</code> has reached ${n}, one past the last bar. The code pretends there is a bar of height 0 here (<code>h = 0</code>). It is lower than everything, so every bar still on the stack gets measured now.</p><p>Start with the top: the bar at index ${idx}, height ${height}.`;
        } else if (i === n) {
          lead = `<p>Still at the pretend bar of height 0. Next on top was the bar at index ${idx}, height ${height}.`;
        } else if (pops === 0) {
          lead = `<p>Bar ${i} has height ${h}. The top of the stack was the bar at index ${idx}, height ${height}. <b>${height} &gt; ${h}</b>, so a rectangle of height ${height} cannot pass bar ${i}: its right end is now known. Pop it and measure it.`;
        } else {
          lead = `<p>Bar ${i} (height ${h}) is still lower than the next top, the bar at index ${idx}, height ${height}. Pop it and measure it too.`;
        }
        const leftWhy = stack.length
          ? `the new top, index ${stack[stack.length - 1]} (height ${heights[stack[stack.length - 1]]}), is the nearest bar on the left that is not taller, so the rectangle starts just after it${heights[stack[stack.length - 1]] === height ? ` (that bar is equally tall, so the full-width rectangle of height ${height} is measured when it is popped)` : ''}`
          : `the stack is empty, so no bar to the left is shorter and the rectangle starts at index 0`;
        r.step({
          lines: pops === 0 ? [4, 5, 6, 7, 8, 9, 10] : [6, 7, 8, 9, 10],
          views: views(i, { h, height, left, width, window: [left, i - 1], marks: { [idx]: 'cur', ...(i < n ? { [i]: 'read' } : {}) }, hot: improved ? ['width', 'best'] : ['width'] }),
          answer: { label: 'Best so far', text: best },
          html: `${lead}</p><div class="calc">left = ${left}    width = ${i} - ${left} = ${width}    area = ${height} × ${width} = <b>${area}</b></div>`
            + (first
              ? `<p>Left edge: ${leftWhy}. Right edge: ${i === n ? `the pretend bar at index ${i}` : `bar ${i}`} stops it, so it ends at index ${i - 1}. The shaded band is that rectangle, and every bar in it is at least ${height} tall.</p>`
              : `<p>Left edge: ${leftWhy}. It ends at index ${i - 1}.</p>`)
            + `<p>${improved ? `<span class="eq">${area} is the best area so far.</span>` : `${area} does not beat the best so far, ${best}.`}</p>`,
        });
        pops++;
      }
      if (i === n) break;
      const top = stack.length ? stack[stack.length - 1] : null;
      stack.push(i);
      let why;
      if (pops) {
        why = top == null
          ? `The stack is empty now, so the popping stops.`
          : `The top is now the bar at index ${top}, height ${heights[top]}, which is not taller than ${h}, so the popping stops.`;
        why += ` Push index ${i}: bar ${i} waits for its own right end.`;
        if (!saidStop) { saidStop = true; why += ` From bottom to top, the heights on the stack never go down.`; }
      } else if (top == null) {
        why = `Bar ${i} has height ${h}. The stack is empty, so there is nothing to measure. Push index ${i}: this bar waits until a shorter bar shows where its rectangle ends.`;
      } else {
        why = `Bar ${i} has height ${h}. The top of the stack is the bar at index ${top}, height ${heights[top]}. <b>${heights[top]} ${heights[top] === h ? '=' : '&lt;'} ${h}</b>, so a rectangle of height ${heights[top]} can run on through bar ${i}: its right end is not known yet. Nothing is measured. Push index ${i}.`;
        if (!saidPush) why += ` From bottom to top, the heights on the stack never go down.`;
      }
      if (top != null && !pops) saidPush = true;
      r.step({
        lines: pops ? [6, 12] : [4, 5, 6, 12],
        views: views(i, { h, marks: { [i]: 'cur', ...(top != null ? { [top]: 'read' } : {}) }, stackMarks: { [stack.length - 1]: 'cur', ...(top != null ? { [stack.length - 2]: 'read' } : {}) }, hot: ['h'] }),
        answer: { label: 'Best so far', text: best },
        html: `<p>${why}</p>`,
      });
    }

    const bm = {};
    for (let k = bestL; k <= bestR; k++) bm[k] = 'match';
    r.step({
      lines: [14], views: views(null, { height: bestH, left: bestL, width: bestR - bestL + 1, window: [bestL, bestR], marks: bm, hot: ['best'] }),
      done: true, answer: { label: 'Largest area', text: best },
      html: `<p><span class="eq">The largest rectangle has area ${best}</span>: height ${bestH} across ${bestR - bestL + 1} bar${bestR === bestL ? '' : 's'}, index ${bestL}${bestR === bestL ? '' : ` to ${bestR}`}.</p><p>It is correct because the largest rectangle must be exactly as tall as its shortest bar, and the scan measured, for every height, the widest rectangle that fits around a bar of that height.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'largest-rectangle-in-histogram',
    category: 'Stack',
    title: 'Largest Rectangle In Histogram',
    subtitle: 'A shorter bar ends the rectangles of the taller bars before it',
    goal: 'Find the area of the biggest rectangle that fits inside a row of bars.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Given bar heights, find the largest rectangle that fits under them. Checking every left and right end takes about n² steps. A stack of bars with rising heights finds, for each bar, the widest rectangle of that bar\'s height: it is measured the moment a shorter bar arrives.',
    insight: `<span class="k">stack: indices, heights never falling toward the top</span>
bar i lower than the top   <span class="k">→ pop; that bar's rectangle ends at i - 1</span>
left = new top + 1         <span class="k">(0 if the stack is empty)</span>
area = height * (i - left)`,
    code: {
      lang: 'Java',
      lines: [
        'static int largestRectangleArea(int[] heights) {',
        '    int n = heights.length, best = 0;',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (int i = 0; i <= n; i++) {',
        '        int h = (i == n) ? 0 : heights[i];',
        '        while (!stack.isEmpty() && heights[stack.peek()] > h) {',
        '            int height = heights[stack.pop()];',
        '            int left = stack.isEmpty() ? 0 : stack.peek() + 1;',
        '            int width = i - left;',
        '            best = Math.max(best, height * width);',
        '        }',
        '        stack.push(i);',
        '    }',
        '    return best;',
        '}',
      ],
    },
    inputs: [
      { id: 'heights', label: 'heights (up to 10)', type: 'ints', max: 10, min: 1, lo: 1, hi: 30, value: [2, 1, 5, 6, 2, 3] },
    ],
    presets: [
      { label: 'classic', values: { heights: [2, 1, 5, 6, 2, 3] } },
      { label: 'rising steps', values: { heights: [1, 2, 3, 4, 5] } },
      { label: 'equal bars', values: { heights: [3, 3, 3, 3] } },
      { label: 'single bar', values: { heights: [7] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the bar being measured, or the bar just pushed' },
      { tone: 'read', label: 'comparing: the bar checked against it' },
      { tone: 'match', label: 'accepted: the bars under the largest rectangle' },
      { tone: 'path', label: 'kept aside: bars waiting on the stack' },
      { tone: 'done', label: 'finished: bars already measured' },
      { label: 'shaded band = the rectangle being measured' },
    ],
    answerHint: 'The best area so far appears after the first rectangle is measured.',
    openAt: 3,
    build,
  });
})();
