/* Trapping Rain Water: two pointers, settle the side whose tallest wall so far is lower. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ height }, L) {
    const LM = L('leftMax', 'left_max'), RM = L('rightMax', 'right_max');
    const h = height.slice(), n = h.length;
    if (!n) throw new Error('Give at least one bar.');
    const r = recorder(['Fill']);
    let l = 0, hi = n - 1, leftMax = h[0], rightMax = h[n - 1], lmAt = 0, rmAt = n - 1, water = 0;
    const w = h.map(() => null);       /* water above each bar; null = not decided yet */
    w[0] = 0; w[n - 1] = 0;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;

    /* c = { cur, hot, final } */
    const views = (c) => {
      c = c || {};
      const marks = {}, wm = {};
      for (let i = 0; i < n; i++) if (i <= l || i >= hi) marks[i] = 'done';
      if (c.final) { for (let i = 0; i < n; i++) if (w[i] > 0) { marks[i] = 'match'; wm[i] = 'match'; } }
      else {
        marks[lmAt] = 'path'; marks[rmAt] = 'path';
        if (c.cur != null) { marks[c.cur] = 'cur'; wm[c.cur] = 'cur'; }
      }
      return [
        { type: 'array', kind: 'bars', label: 'height', items: h, marks, pointers: c.final ? {} : { l, r: hi },
          window: !c.final && l + 1 <= hi - 1 ? [l + 1, hi - 1] : undefined },
        { type: 'array', label: 'water above each bar (blank = not decided yet)', items: w, marks: wm },
        { type: 'vars', items: [[LM, leftMax], [RM, rightMax], ['water', water]], hot: c.hot || [] },
      ];
    };

    r.step({
      lines: [1], views: views(),
      html: `<p><b>Goal:</b> each bar is a block of that height. After rain, water stays in the dips between taller blocks. Count how many units of water are trapped in total.</p>`
        + `<p><b>The plan:</b> the water above one bar reaches up to the lower of the tallest block on its left and the tallest on its right. Searching both sides for every bar takes about n² steps. Instead, walk two pointers inward from the ends, each remembering the tallest block it has passed.</p>`,
    });
    r.step({
      lines: [2, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> each bar in <code>height</code> is one block, and the row below it shows the water standing above that bar, blank until it is decided (the two end bars hold 0, because nothing stands outside them to keep water in). <code>l</code> and <code>r</code> are pointers, markers that walk in from the two ends, and the shaded band covers the bars not decided yet. <code>${LM}</code> is the tallest block from the left end up to <code>l</code>, <code>${RM}</code> the tallest from the right end down to <code>r</code>; those two bars are purple.</p>`,
    });

    const saidWhy = {};
    let saidMax = false;
    while (l < hi) {
      const left = leftMax < rightMax;
      const side = left ? 'left' : 'right';
      const cmp = `${LM} ${leftMax} ${left ? '<' : leftMax === rightMax ? '=' : '>'} ${RM} ${rightMax}`;
      const nextAt = left ? l + 1 : hi - 1;
      const firstWhy = !saidWhy[side];
      r.step({
        routine: repeat('pick-' + side) && firstWhy !== true, recap: `${cmp}: the ${side} side went next`,
        lines: [5, 6], views: views({ hot: [LM, RM] }),
        html: `<p>Which side is lower? <code>${LM}</code> = ${leftMax}, <code>${RM}</code> = ${rightMax}.</p><div class="calc">${leftMax} &lt; ${rightMax} is ${left ? L('true', 'True') : L('false', 'False')}</div>`
          + (saidWhy[side] ? `<p>So the ${side} side is decided next: the bar at index ${nextAt}.</p>`
            : left
              ? `<p>The left side is lower, so the next bar on the left (index ${nextAt}) is decided now. That is safe: somewhere to its right stands a block of height ${rightMax}, taller than anything on its left, so the right side will hold the water in. Only the tallest block on its <b>left</b> limits the water level, and that is already known.</p>`
              : `<p>The left side is not lower, so the next bar on the right (index ${nextAt}) is decided now. That is safe: somewhere to its left stands a block of height ${leftMax}, at least as tall as anything on its right, so the left side will hold the water in. Only the tallest block on its <b>right</b> limits the water level, and that is already known.</p>`),
      });
      saidWhy[side] = true;
      const maxNote = saidMax ? '' : ` <code>${L('Math.max', 'max')}</code> picks the larger of two numbers.`;
      saidMax = true;
      if (left) {
        l++;
        const old = leftMax;
        if (h[l] > leftMax) { leftMax = h[l]; lmAt = l; }
        const add = leftMax - h[l];
        w[l] = add; water += add;
        r.step({
          routine: add === 0 && repeat('dry-left') && l !== hi, recap: `bar ${l} (height ${h[l]}) on the left holds no water${h[l] > old ? `, ${LM} rose to ${leftMax}` : ''}`,
          lines: [7, 8, 9], views: views({ cur: l, hot: add ? ['water'] : h[l] > old ? [LM] : [] }),
          answer: { label: 'Water trapped', text: water },
          html: `<p><code>l</code> moves right to index ${l}, a bar of height ${h[l]}. Update the tallest block on the left, then measure the water above this bar.${maxNote}</p>`
            + `<div class="calc">${LM} = max(${old}, ${h[l]}) = <b>${leftMax}</b><br>water above = ${LM} − height[${l}] = ${leftMax} − ${h[l]} = <b>${add}</b></div>`
            + (add ? `<p><span class="eq">${add} unit${add === 1 ? '' : 's'} of water stand${add === 1 ? 's' : ''} here</span>, up to level ${leftMax}. Total: ${water - add} + ${add} = <b>${water}</b>.</p>`
              : `<p>${h[l] > old ? `This bar is the new tallest on the left, so nothing can sit on top of it.` : `This bar is as tall as the tallest on its left, so nothing can sit on top of it.`} Total stays ${water}.</p>`)
             + (l === hi ? `<p><code>l</code> has landed on the bar <code>r</code> is on, which was already decided as 0, so measuring it again changes nothing. The two pointers have met.</p>` : ''),
        });
      } else {
        hi--;
        const old = rightMax;
        if (h[hi] > rightMax) { rightMax = h[hi]; rmAt = hi; }
        const add = rightMax - h[hi];
        w[hi] = add; water += add;
        r.step({
          routine: add === 0 && repeat('dry-right') && l !== hi, recap: `bar ${hi} (height ${h[hi]}) on the right holds no water${h[hi] > old ? `, ${RM} rose to ${rightMax}` : ''}`,
          lines: [10, 11, 12, 13], views: views({ cur: hi, hot: add ? ['water'] : h[hi] > old ? [RM] : [] }),
          answer: { label: 'Water trapped', text: water },
          html: `<p><code>r</code> moves left to index ${hi}, a bar of height ${h[hi]}. Update the tallest block on the right, then measure the water above this bar.${maxNote}</p>`
            + `<div class="calc">${RM} = max(${old}, ${h[hi]}) = <b>${rightMax}</b><br>water above = ${RM} − height[${hi}] = ${rightMax} − ${h[hi]} = <b>${add}</b></div>`
            + (add ? `<p><span class="eq">${add} unit${add === 1 ? '' : 's'} of water stand${add === 1 ? 's' : ''} here</span>, up to level ${rightMax}. Total: ${water - add} + ${add} = <b>${water}</b>.</p>`
              : `<p>${h[hi] > old ? `This bar is the new tallest on the right, so nothing can sit on top of it.` : `This bar is as tall as the tallest on its right, so nothing can sit on top of it.`} Total stays ${water}.</p>`)
             + (l === hi ? `<p><code>r</code> has landed on the bar <code>l</code> is on, which was already decided as 0, so measuring it again changes nothing. The two pointers have met.</p>` : ''),
        });
      }
    }
    const parts = w.filter(x => x > 0);
    r.step({
      lines: [16], views: views({ final: true }), done: true, answer: { label: 'Water trapped', text: water },
      html: (n === 1 ? `<p><span class="eq">One bar alone traps no water: 0.</span> <code>l</code> and <code>r</code> start on the same bar, so the loop never runs.</p>`
        : `<p><code>l</code> and <code>r</code> have met at index ${l}, so every bar is decided. <span class="eq">Total water trapped: ${water}</span>${parts.length > 1 ? ` (${parts.join(' + ')})` : ''}.</p>`
          + `<p>It is correct because each bar got water up to the lower of the tallest blocks on its two sides, which is exactly how high water can stand there before it runs off.</p>`),
    });
    return r.finish();
  }

  const insight = (lm, rm, inc, dec, pad) => `water above a bar = min(tallest left, tallest right) − height
${lm} &lt; ${rm}  <span class="k">→ ${inc}, add ${lm} − height[l]</span>
otherwise            ${pad}<span class="k">→ ${dec}, add ${rm} − height[r]</span>`;

  AlgoLab.register({
    id: 'trapping-rain-water',
    category: 'Two Pointers',
    title: 'Trapping Rain Water',
    subtitle: both('Two pointers with leftMax and rightMax', 'Two pointers with left_max and right_max'),
    goal: 'Count how much rain water stays trapped between blocks of different heights.',
    complexity: 'O(n) time · O(1) space',
    idea: 'The water above a bar rises to the lower of the tallest bar on its left and the tallest on its right. Looking both ways for every bar takes n² steps. Two pointers walk inward, each tracking the tallest bar passed so far; the side whose tallest is lower can be settled at once, because the other side is known to be at least that tall.',
    insight: both(insight('leftMax', 'rightMax', 'l++', 'r--', ''), insight('left_max', 'right_max', 'l += 1', 'r -= 1', '  ')),
    code: {
      lang: 'Java',
      lines: [
        'static int trap(int[] height) {',
        '    int l = 0, r = height.length - 1;',
        '    int leftMax = height[l], rightMax = height[r];',
        '    int water = 0;',
        '    while (l < r) {',
        '        if (leftMax < rightMax) {',
        '            l++;',
        '            leftMax = Math.max(leftMax, height[l]);',
        '            water += leftMax - height[l];',
        '        } else {',
        '            r--;',
        '            rightMax = Math.max(rightMax, height[r]);',
        '            water += rightMax - height[r];',
        '        }',
        '    }',
        '    return water;',
        '}',
      ],
    },
    inputs: [
      { id: 'height', label: 'height (1 to 12)', type: 'ints', max: 12, min: 1, lo: 0, hi: 20, value: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
    ],
    presets: [
      { label: 'classic', values: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] } },
      { label: 'one deep basin', values: { height: [4, 2, 0, 3, 2, 5] } },
      { label: 'stairs (no water)', values: { height: [1, 2, 3, 4, 5] } },
      { label: 'two bars', values: { height: [2, 5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the bar whose water is being decided' },
      { tone: 'match', label: 'accepted: at the end, the bars that hold water' },
      { tone: 'path', label: both('remembered: the bars that set leftMax and rightMax', 'remembered: the bars that set left_max and right_max') },
      { tone: 'done', label: 'finished: bars already decided' },
      { label: 'shaded band = bars not decided yet' },
    ],
    answerHint: 'No water counted yet',
    openAt: 5,
    build,
  });
})();
