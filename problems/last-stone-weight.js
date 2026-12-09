/* Last Stone Weight: a max-heap hands over the two heaviest stones each round. The heap is drawn as a tree. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ stones }, L) {
    const r = recorder(['Load the heap', 'Smash']);
    const heap = [];                      /* a real binary max-heap, so the tree is what Java would hold */
    /* Python: heapq keeps a min-heap in a list, so the code stores every weight negated. The tree then shows the
       negated numbers, arranged exactly as heapq arranges them (pyPush / pyPop follow heapq's own sifting). */
    const push = x => {
      if (L.py) return pyPush(-x);
      heap.push(x);
      let c = heap.length - 1;
      while (c > 0 && heap[(c - 1) >> 1] < heap[c]) { const p = (c - 1) >> 1; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; }
      return c;
    };
    const pySiftDown = (start, pos) => {
      const item = heap[pos];
      while (pos > start) {
        const p = (pos - 1) >> 1;
        if (!(item < heap[p])) break;
        heap[pos] = heap[p]; pos = p;
      }
      heap[pos] = item;
      return pos;
    };
    const pyPush = v => { heap.push(v); return pySiftDown(0, heap.length - 1); };
    const pyPop = () => {
      const last = heap.pop();
      if (!heap.length) return -last;
      const top = heap[0], end = heap.length;
      let pos = 0, ch = 1;
      while (ch < end) {
        if (ch + 1 < end && !(heap[ch] < heap[ch + 1])) ch++;
        heap[pos] = heap[ch]; pos = ch; ch = 2 * pos + 1;
      }
      heap[pos] = last;
      pySiftDown(0, pos);
      return -top;
    };
    const pop = () => {
      if (L.py) return pyPop();
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let p = 0; ;) {
          let ch = 2 * p + 1;
          if (ch >= heap.length) break;
          if (ch + 1 < heap.length && heap[ch + 1] > heap[ch]) ch++;
          if (heap[p] >= heap[ch]) break;
          [heap[p], heap[ch]] = [heap[ch], heap[p]]; p = ch;
        }
      }
      return top;
    };
    let loaded = 0, stays = 0;
    const SIZE = L('heap size', 'len(heap)');
    const POP = L('poll()', 'heapq.heappop(heap)');

    const views = (o = {}) => {
      const sm = {};
      for (let j = 0; j < stones.length; j++) if (j < loaded) sm[j] = 'done';
      if (o.stone != null) sm[o.stone] = 'cur';
      return [
        { type: 'array', label: 'stones', items: stones, marks: sm },
        { type: 'vars', items: { y: o.y ?? '–', x: o.x ?? '–', 'y - x': o.diff ?? '–', [SIZE]: heap.length }, hot: o.hot || [] },
        { type: 'tree', label: L('heap, drawn as a tree (heaviest on top)', 'heap, drawn as a tree (weights stored negated, so the heaviest is on top)'), root: 0, marks: o.marks || {}, emptyText: '(empty heap)',
          nodes: heap.map((v, j) => ({ id: j, label: String(v), left: 2 * j + 1 < heap.length ? 2 * j + 1 : undefined, right: 2 * j + 2 < heap.length ? 2 * j + 2 : undefined })) },
      ];
    };

    r.step({
      phase: 0, lines: [1, 3, 4], views: views(),
      html: `<p><b>Goal:</b> ${stones.length} ${stones.length === 1 ? 'stone weighs' : 'stones weigh'} ${stones.join(', ')}. Keep smashing the two heaviest together: equal stones both vanish, otherwise the lighter vanishes and the heavier loses that much weight. Report the weight of the last stone, or 0 if none is left.</p>`
        + `<p><b>The plan:</b> finding the two heaviest by scanning or re-sorting the whole list every round is slow. Put the stones in a store that always hands over its heaviest first, take two out, and put the leftover piece back.</p>`,
    });
    r.step({
      lines: [1, 3, 4], views: views(),
      html: `<p><b>Reading the picture:</b> the store is a <b>max-heap</b>, a collection that always gives back its largest value first. ${L('Java\'s <code>PriorityQueue</code> gives the smallest first, and <code>Collections.reverseOrder()</code> flips that. It is drawn as a tree in which no parent is lighter than its children, so the heaviest stone sits on top (the root).', 'Python\'s <code>heapq</code> module keeps a heap inside a plain list, but it gives the smallest first. So the code stores every weight <b>negated</b>: a stone of weight 8 goes in as -8, and the heaviest stone becomes the smallest number. It is drawn as a tree in which no parent is larger than its children, so the heaviest stone (the most negative number) sits on top (the root).')} It is empty now. The chips show <code>y</code> (the heaviest stone taken out), <code>x</code> (the second heaviest), their difference and ${L('the <code>heap size</code>', '<code>len(heap)</code>, the number of stones in the heap')}.</p>`,
    });

    /* ---- load ---- */
    stones.forEach((s, j) => {
      const sizeBefore = heap.length, c = push(s);
      const last = j === stones.length - 1;
      const where = L(!sizeBefore ? `The heap was empty, so ${s} is the root.`
        : c === 0 ? `${s} is heavier than everything in the heap, so it rises to the top. The heap does this itself with a few swaps along one branch, not a full sort.`
        : `It settles under ${heap[(c - 1) >> 1]}, a parent that is not lighter than it.`,
      !sizeBefore ? `The heap was empty, so -${s} is the root.`
        : c === 0 ? `-${s} is smaller than everything in the heap, so it rises to the top. The heap does this itself with a few swaps along one branch, not a full sort.`
        : `It settles under ${heap[(c - 1) >> 1]}, a parent that is not larger than it.`);
      loaded = j;
      r.step({
        phase: 0, lines: [5], routine: sizeBefore > 0 && c !== 0 && ++stays > 2 && !last, recap: L(`offer(${s}) put ${s} in the heap`, `heappush put ${s} in the heap as -${s}`),
        views: views({ stone: j, marks: { [c]: 'cur' }, hot: ['heap size'] }),
        html: `<p>${L(`<code>heap.offer(${s})</code> puts the stone of weight ${s} in the heap.`, `<code>heapq.heappush(heap, -s)</code> puts the stone of weight ${s} in the heap as -${s}.`)} ${where}</p>`
          + (last && stones.length > 1 ? `<p>All ${stones.length} stones are in. The root, <b>${heap[0]}</b>, is the heaviest${L('', ` stone, ${-heap[0]}`)}.</p>` : ''),
      });
      loaded = j + 1;
    });

    /* ---- smash ---- */
    let round = 0;
    while (heap.length > 1) {
      round++;
      const n0 = heap.length;
      const y = pop();
      r.step({
        phase: 1, lines: [6, 7], views: views({ y, hot: ['y', 'heap size'], marks: heap.length ? { 0: 'read' } : {} }),
        html: `<p>Round ${round}: the heap holds ${n0} stones, more than 1, so smash again. ${L(`<code>poll()</code> removes the root and returns it: <code>y = ${y}</code>, the heaviest stone.`, `<code>${POP}</code> removes the root and returns it: -${y}. The minus sign in front turns it back into a weight: <code>y = ${y}</code>, the heaviest stone.`)}</p>`
          + `<p>The heap fixes itself, and its new root ${heap[0]} is the heaviest of what is left.</p>`,
      });
      const x = pop();
      r.step({
        lines: [8], views: views({ y, x, hot: ['x', 'heap size'] }),
        html: `<p>A second <code>${POP}</code> removes the next root${L('', `, -${x}`)}: <code>x = ${x}</code>, the second heaviest. Both stones are now out of the heap${heap.length ? `, which keeps ${heap.length}` : ', which is empty'}.</p>`,
      });
      if (y > x) {
        const c = push(y - x);
        r.step({
          lines: [9], views: views({ y, x, diff: y - x, hot: ['y - x', 'heap size'], marks: { [c]: 'cur' } }),
          html: `<p>Smash ${y} against ${x}. They differ, so the lighter one is destroyed and the heavier one keeps the difference.</p><div class="calc">y - x = ${y} - ${x} = <b>${y - x}</b></div>`
            + `<p>${L(`<code>offer(${y - x})</code> puts the leftover stone back in the heap`, `<code>heapq.heappush(heap, -(y - x))</code> puts the leftover stone back in the heap as -${y - x}`)}${c === 0 && heap.length > 1 ? ', where it is now the heaviest' : ''}.</p>`,
        });
      } else {
        r.step({
          lines: [9], views: views({ y, x, diff: 0, hot: ['y - x'] }),
          html: `<p>Smash ${y} against ${x}. <span class="no">They are equal, so both are destroyed</span> and <code>y &gt; x</code> is false: nothing goes back in the heap.</p><div class="calc">y - x = ${y} - ${x} = <b>0</b></div>`,
        });
      }
    }

    const ans = heap.length ? (L.py ? -heap[0] : heap[0]) : 0;
    r.step({
      phase: 1, lines: [11], done: true, views: views({ marks: heap.length ? { 0: 'match' } : {} }),
      answer: { label: 'Last stone weight', text: ans },
      html: (heap.length
        ? `<p>The heap holds 1 stone, so the loop ${round ? 'stops' : 'never runs'}: there is nothing left to smash it against. <span class="eq">${L(`<code>peek()</code> reads it: return ${ans}.`, `<code>heap[0]</code> is the root, -${ans}, and the minus sign turns it back into a weight: return ${ans}.`)}</span></p>`
        : `<p><span class="eq">The heap is empty: every stone was destroyed, so return 0.</span></p>`)
        + `<p>${L('<code>a ? b : c</code> is a short if/else: if the heap is empty give 0, otherwise give the root.', '<code>0 if not heap else -heap[0]</code> is a short if/else: if the heap is empty (<code>not heap</code>) give 0, otherwise give the root with its sign flipped back.')} The answer is correct because every round smashed the two heaviest stones left, exactly as the rules say, and the heap's top was always the heaviest.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'last-stone-weight',
    category: 'Heap / Priority Queue',
    title: 'Last Stone Weight',
    subtitle: 'A max-heap hands over the two heaviest',
    goal: 'Keep smashing the two heaviest stones together and say how much the last stone weighs.',
    complexity: 'O(n log n) time · O(n) space',
    idea: (idea => both(idea, idea + ' Python\'s <code>heapq</code> gives the smallest first, so the code stores each weight negated.'))('Each round the two heaviest stones are smashed: equal stones vanish, otherwise the difference survives. Scanning for the two heaviest every round costs O(n) per round. A max-heap (a store that gives back its largest first) hands them over in O(log n), and the leftover goes back in.'),
    insight: both(`<span class="k">the root of a max-heap is always the heaviest stone left</span>
y = poll(), x = poll()   <span class="k">→ the two heaviest</span>
y &gt; x  → offer(y - x)    <span class="k">→ the leftover piece goes back</span>
y == x → nothing         <span class="k">→ both destroyed</span>`, `<span class="k">weights are stored negated, so the root of the heap is always the heaviest stone left</span>
y = -heappop(heap), x = -heappop(heap)   <span class="k">→ the two heaviest</span>
y &gt; x  → heappush(heap, -(y - x))       <span class="k">→ the leftover piece goes back</span>
y == x → nothing                        <span class="k">→ both destroyed</span>`),
    code: {
      lang: 'Java',
      lines: [
        'int lastStoneWeight(int[] stones) {',
        '    // max-heap: the heaviest stone sits at the root',
        '    PriorityQueue<Integer> heap =',
        '        new PriorityQueue<>(Collections.reverseOrder());',
        '    for (int s : stones) heap.offer(s);',
        '    while (heap.size() > 1) {',
        '        int y = heap.poll();  // heaviest',
        '        int x = heap.poll();  // second heaviest',
        '        if (y > x) heap.offer(y - x);',
        '    }',
        '    return heap.isEmpty() ? 0 : heap.peek();',
        '}',
      ],
    },
    inputs: [
      { id: 'stones', label: 'stones (up to 8)', type: 'ints', max: 8, min: 1, lo: 1, hi: 99, value: [2, 7, 4, 1, 8, 1] },
    ],
    presets: [
      { label: 'one stone left', values: { stones: [2, 7, 4, 1, 8, 1] } },
      { label: 'equal pairs', values: { stones: [10, 4, 2, 10] } },
      { label: 'all destroyed', values: { stones: [3, 3] } },
      { label: 'single stone', values: { stones: [5] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the stone just put in the heap' },
      { tone: 'read', label: 'looked at: the new root, next to be taken' },
      { tone: 'match', label: 'accepted: the last stone' },
      { tone: 'done', label: 'finished: stones already loaded' },
    ],
    answerHint: 'The answer is known when at most one stone is left.',
    openAt: 9,
    build,
  });
})();
