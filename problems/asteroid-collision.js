/* Asteroid Collision: a stack of survivors; a left-mover fights the right-movers on top of it. */
(function () {
  const { recorder } = AlgoLab;

  function build({ asteroids }, L) {
    const A = asteroids;
    A.forEach((v, k) => { if (v === 0) throw new Error(`Asteroid ${k + 1} is 0. Every asteroid needs a size and a direction, so use a non-zero number.`); });
    const n = A.length;
    const r = recorder(['Collide', 'Result']);
    const fmt = v => (v > 0 ? `${v} →` : `← ${v}`);
    const b = v => `<b>${v}</b>`;
    const stack = [];                 /* indices into A of asteroids still flying */
    const gone = {};                  /* index -> 'dim' once exploded */
    let res = [];

    /* cur = live value of the variable a (0 once it explodes). extra = marks on the row, sm = marks on the stack. */
    const views = (i, cur, diff, extra, sm, resMarks) => {
      const kept = {};
      stack.forEach(k => { kept[k] = 'path'; });
      const live = i != null && i < n;
      return [
        { type: 'array', label: 'asteroids: positive moves right →, negative moves left ←', items: A.map(fmt), marks: { ...kept, ...gone, ...extra }, pointers: { i } },
        { type: 'vars',
          items: [['a', live ? cur : '–'], ['top of stack', stack.length ? A[stack[stack.length - 1]] : 'none'], ['diff', diff == null ? '–' : diff]],
          hot: diff == null ? (live ? ['a'] : []) : ['diff'] },
        { type: 'array', kind: 'stack', label: 'stack: asteroids still flying, in row order (top = rightmost survivor)', items: stack.map(k => fmt(A[k])),
          marks: { ...stack.map(() => 'path'), ...sm }, emptyText: '(empty)' },
        { type: 'array', label: 'res: the asteroids left at the end', items: res, marks: resMarks || {}, emptyText: '(not built yet)' },
      ];
    };

    r.step({
      phase: 0, lines: [1, 2], views: views(null),
      html: `<p>Goal: the row [${A.join(', ')}] is a line of asteroids all moving at the same speed. The number is the size, and the sign is the direction: positive flies right, negative flies left. When two meet, the smaller one explodes, and two of equal size both explode. Find what is left after every collision.</p>`
        + `<p>Plan: read left to right and keep the survivors so far in a <b>stack</b>, a pile where the last item put in is the first one taken out. A new asteroid can only hit the survivor nearest to it, and that is the top of the stack. They collide only when the one on the stack flies right and the new one flies left.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p>Reading the picture: the top row is the line of <b>asteroids</b> with an arrow for each direction, and the pointer <b>i</b> will mark the one arriving. The <b>stack</b> holds the asteroids still flying, with the rightmost on top. ${L('The <code>Deque</code> in the code is the Java class used as that stack.', 'In the code the stack is a plain list: <code>stack.append(a)</code> puts an item on top, <code>stack.pop()</code> takes the top one off, and <code>stack[-1]</code> reads the top one.')} The chips show <b>a</b> (the arriving asteroid), the <b>top of stack</b> and <b>diff</b>, the number that decides a collision. <b>res</b> is the final answer, filled in at the end.</p>`,
    });

    let saidDiff = false, saidNoHit = {}, saidSurvive = false;
    for (let i = 0; i < n; i++) {
      const a0 = A[i];
      let a = a0, fought = false, hits = 0;
      while (stack.length && a < 0 && A[stack[stack.length - 1]] > 0) {
        const tIdx = stack[stack.length - 1], top = A[tIdx], diff = a + top;
        r.step({
          lines: fought ? [4, 5] : [3, 4, 5], views: views(i, a, diff, { [i]: 'read', [tIdx]: 'read' }, { [stack.length - 1]: 'read' }),
          html: `<p>${fought ? `${b(a)} is still flying left, and the new top of the stack, ${b(top)}, flies right.` : `Asteroid ${b(a)} flies left, and the top of the stack, ${b(top)}, flies right.`} They are heading toward each other, so they collide.</p>`
            + `<div class="calc">diff = a + top = ${a} + ${top} = <b>${diff}</b></div>`
            + (saidDiff
              ? `<p>${diff < 0 ? `Negative: the left-mover ${a} is bigger.` : diff > 0 ? `Positive: the right-mover ${top} is bigger.` : `Zero: they are the same size.`}</p>`
              : `<p>Adding them compares their sizes, because one is negative and the other positive. A negative <code>diff</code> means the left-mover is bigger, a positive one means the right-mover is bigger, and 0 means equal sizes. Here it is ${diff < 0 ? 'negative' : diff > 0 ? 'positive' : '0'}.</p>`),
        });
        saidDiff = true; fought = true; hits++;
        if (diff < 0) {
          stack.pop(); gone[tIdx] = 'dim';
          const next = stack.length ? A[stack[stack.length - 1]] : null;
          r.step({
            lines: [6, 7], views: views(i, a, diff, { [i]: 'cur', [tIdx]: 'bad' }, {}),
            html: `<p><span class="no">${b(top)} is smaller and explodes.</span> Pop it off the stack. ${b(a)} keeps flying left, so the <code>while</code> loop checks it against what is now on top: `
              + (next == null ? `nothing, the stack is empty.` : next > 0 ? `${b(next)}, another right-mover.` : `${b(next)}, which also flies left, so they will never meet.`) + `</p>`,
          });
        } else if (diff > 0) {
          a = 0; gone[i] = 'dim';
          r.step({
            lines: [6, 8, 9], views: views(i, a, diff, { [i]: 'bad', [tIdx]: 'match' }, { [stack.length - 1]: 'match' }),
            html: `<p><span class="no">${b(a0)} is smaller and explodes.</span> ${b(top)} survives and stays on the stack.</p><p>The code records the explosion by setting <code>a = 0</code>. No real asteroid has size 0, so 0 means "gone": the loop stops, and ${L('line 15', 'the <code>if a != 0</code> check')} will not push it.</p>`,
          });
        } else {
          stack.pop(); a = 0; gone[tIdx] = 'dim'; gone[i] = 'dim';
          r.step({
            lines: [6, 8, 10, 11, 12], views: views(i, a, diff, { [i]: 'bad', [tIdx]: 'bad' }, {}),
            html: `<p><span class="no">Same size, so both explode.</span> Pop ${b(top)} off the stack, and set <code>a = 0</code> to mark ${b(a0)} as gone, so it is not pushed.</p>`,
          });
        }
      }
      if (a !== 0) {
        const top = stack.length ? A[stack[stack.length - 1]] : null;
        let why, kind;
        if (fought) {
          kind = 'won';
          why = `${b(a)} survived its collision${hits > 1 ? 's' : ''}. ${top == null ? 'Nothing is left on the stack to stop it' : `The top of the stack, ${b(top)}, also flies left, so they never meet`}. Push ${b(a)}.`
            + (saidSurvive ? '' : ` ${L('Line 15 pushes', 'The code pushes')} only when <code>a != 0</code>, that is, when it did not explode.`);
          saidSurvive = true;
        } else if (a > 0) {
          kind = 'right';
          why = `${b(a)} flies right. Everything on the stack is to its left, so ${top == null ? 'there is nothing' : 'nothing there is'} in its way${saidNoHit.right ? '' : `: even a right-mover ahead of it flies at the same speed and is never caught`}. No collision, push ${b(a)}.`;
        } else if (top == null) {
          kind = 'empty';
          why = `${b(a)} flies left, and the stack is empty, so nothing is in its way. No collision, push ${b(a)}.`;
        } else {
          kind = 'both-left';
          why = `${b(a)} flies left, and the top of the stack, ${b(top)}, flies left too. Same direction, same speed: they never meet. No collision, push ${b(a)}.`;
        }
        saidNoHit[kind] = true;
        stack.push(i);
        r.step({
          lines: fought ? [4, 15] : [3, 4, 15], views: views(i, a, null, { [i]: 'cur' }, { [stack.length - 1]: 'cur' }),
          html: `<p>${why}</p>`,
        });
      }
    }

    res = stack.map(k => A[k]);
    const final = stack.slice();
    stack.length = 0;
    const rm = {}, am = {};
    res.forEach((_, k) => { rm[k] = 'match'; });
    final.forEach(k => { am[k] = 'match'; });
    r.step({
      phase: 1, lines: [17, 18, 19, 21], views: views(n, 0, null, am, {}, rm), done: true, answer: { label: 'Left flying', text: `[${res.join(', ')}]` },
      html: (res.length
        ? `<p>Every asteroid has arrived. The stack holds the ${res.length} survivor${res.length === 1 ? '' : 's'}. Popping gives the top first, which is the rightmost survivor, so the ${L('loop on line 18', 'last loop')} fills <code>res</code> from its last position back to its first: <span class="eq">[${res.join(', ')}]</span>.</p>`
        : `<p>Every asteroid has arrived and <span class="rd">the stack is empty</span>: every asteroid exploded. <code>res</code> is an empty ${L('array', 'list')}, <span class="eq">[]</span>.</p>`)
        + `<p>It is correct because the stack never holds a right-mover below a left-mover that could still reach it: every such pair was settled the moment the left-mover arrived. So nothing left on it can ever collide.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'asteroid-collision',
    category: 'Stack',
    title: 'Asteroid Collision',
    subtitle: 'A left-mover fights the right-movers on top of the stack',
    goal: 'Find which asteroids are left after all collisions, when the smaller one of each meeting pair explodes.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Each number is an asteroid: its size, and its direction by sign. Simulating the row again and again after each explosion is O(n²). A stack of survivors is enough, because a new asteroid can only hit the nearest survivor, the top of the stack, and only when that one flies right and the new one flies left.',
    insight: `<span class="k">collide only when:</span> top &gt; 0 and a &lt; 0
diff = a + top
diff &lt; 0  <span class="k">→ top explodes, pop, keep checking</span>
diff &gt; 0  <span class="k">→ a explodes</span>
diff = 0  <span class="k">→ both explode</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] asteroidCollision(int[] asteroids) {',
        '    Deque<Integer> stack = new ArrayDeque<>();',
        '    for (int a : asteroids) {',
        '        while (!stack.isEmpty() && a < 0 && stack.peek() > 0) {',
        '            int diff = a + stack.peek();',
        '            if (diff < 0) {',
        '                stack.pop();',
        '            } else if (diff > 0) {',
        '                a = 0;',
        '            } else {',
        '                stack.pop();',
        '                a = 0;',
        '            }',
        '        }',
        '        if (a != 0) stack.push(a);',
        '    }',
        '    int[] res = new int[stack.size()];',
        '    for (int i = res.length - 1; i >= 0; i--) {',
        '        res[i] = stack.pop();',
        '    }',
        '    return res;',
        '}',
      ],
    },
    inputs: [
      { id: 'asteroids', label: 'asteroids (up to 10, non-zero)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [5, 10, -5] },
    ],
    presets: [
      { label: 'one explodes', values: { asteroids: [5, 10, -5] } },
      { label: 'chain of collisions', values: { asteroids: [4, 7, 1, 2, -3, -7, 17, 15, -16] } },
      { label: 'equal sizes', values: { asteroids: [8, -8] } },
      { label: 'never meet', values: { asteroids: [-2, -1, 1, 2] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the arriving asteroid, still flying' },
      { tone: 'read', label: 'comparing: the two asteroids that collide' },
      { tone: 'match', label: 'accepted: the winner of a collision, and the final survivors' },
      { tone: 'bad', label: 'rejected: the asteroid that explodes' },
      { tone: 'path', label: 'kept aside: survivors so far, waiting on the stack' },
      { tone: 'dim', label: 'ruled out: exploded earlier' },
    ],
    answerHint: 'The survivors appear after the last asteroid arrives.',
    openAt: 4,
    build,
  });
})();
