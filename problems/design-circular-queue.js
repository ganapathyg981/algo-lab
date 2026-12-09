/* Design Circular Queue: a fixed array plus front / rear indexes that wrap around with %. The run is a list of calls taken from the preset. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ k, ops }, L) {
    const r = recorder(['Run the calls']);
    const B = v => L(String(v), v ? 'True' : 'False');   /* how each language writes a boolean */
    const S = L('', 'self.');                            /* Python reaches the fields through self */
    const FULL = L('size == q.length', 'self.size == len(self.q)'), EMPTY = `${S}size == 0`;
    const isFull = 'isFull()', isEmpty = 'isEmpty()';
    const q = Array(k).fill(null);
    let front = 0, rear = -1, size = 0, at = -1;
    const calls = ops.map(o => `${o[0]}(${o.length > 1 ? o[1] : ''})`);
    const results = ops.map(() => '');
    const live = () => { const s = new Set(); for (let j = 0; j < size; j++) s.add((front + j) % k); return s; };
    const inOrder = () => { const out = []; for (let j = 0; j < size; j++) out.push(q[(front + j) % k]); return out; };

    const views = (o = {}) => {
      const cm = {};
      for (let j = 0; j < ops.length; j++) if (j < at) { cm['0,' + j] = 'done'; cm['1,' + j] = 'done'; }
      if (at >= 0 && at < ops.length) cm['0,' + at] = 'cur';
      if (o.resTone) cm['1,' + at] = o.resTone;
      const qm = {}, alive = live();
      for (let j = 0; j < k; j++) qm[j] = alive.has(j) ? 'path' : q[j] == null ? undefined : 'dim';
      return [
        { type: 'grid', label: 'the calls, in order, and what each one returned', cells: [calls, results], rowLabels: ['call', 'returns'], marks: cm },
        { type: 'array', label: L(`q: the fixed array of ${k} slot${k > 1 ? 's' : ''}`, `q: the list of ${k} slot${k > 1 ? 's' : ''}, its length never changes`), items: q, marks: { ...qm, ...(o.marks || {}) },
          pointers: { front, rear: rear < 0 ? null : rear } },
        { type: 'vars', items: { front, rear, size, [L('q.length', 'len(q)')]: k }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Goal:</b> build a queue that holds at most ${k} number${k > 1 ? 's' : ''} and answer these ${ops.length} calls. A queue is a waiting line: numbers join at the back (the rear) and leave from the front, so the first one in is the first one out.</p>`
        + `<p><b>The plan:</b> keep the numbers in ${L('an array that never changes size', 'a list whose length never changes')}. The obvious way, shifting every number one slot left whenever the front one leaves, costs a full pass each time. The trick is to leave the numbers where they are and move two indexes instead, letting them wrap from the last slot back to slot 0, like the hands of a clock.</p>`,
    });
    r.step({
      lines: [1, 2, 3], views: views(),
      html: `<p><b>Reading the picture:</b> the table lists the calls and fills in what each returns. The row <code>q</code> is the ${L('array', 'list')}, with slot numbers under it. <code>front</code> marks the slot of the oldest number, the one that leaves next. <code>rear</code> marks the slot of the newest number and starts at -1, "no slot yet", so it is not drawn. <code>size</code> counts how many numbers are waiting, and <code>${L('q.length', 'len(q)')}</code> is ${k}, the number of slots.${L('', ' In the code these names have <code>self.</code> in front, as in <code>self.front</code>: <code>self</code> is the queue object, and that is how a Python method reaches its own fields.')}</p>`,
    });

    /* Pacing: each kind of move is shown in full twice. After that its check step is routine; the step that changes the picture or returns stays. */
    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    let saidMod = false, saidWrap = false, saidStale = false;
    const modNote = (old, now) => {
      let t = '';
      if (!saidMod) { saidMod = true; t += `<p><code>%</code> gives the remainder after dividing. For any index below ${k} the remainder is the index itself, so <code>% ${k}</code> only matters when the index reaches ${k}: then it becomes 0.</p>`; }
      if (old + 1 === k && !saidWrap) { saidWrap = true; t += `<p><b>This is the wrap-around.</b> ${old} + 1 = ${k} is past the last slot, and ${k} % ${k} = 0, so the index goes back to slot 0.</p>`; }
      return t;
    };

    ops.forEach((op, j) => {
      at = j;
      const [fn, val] = op;
      if (fn === 'enQueue') {
        if (size === k) {
          results[j] = B(false);
          r.step({
            lines: [4, 5, 21], views: views({ resTone: 'bad', hot: ['size'] }),
            html: `<p><code>enQueue(${val})</code> first asks <code>${isFull}</code>.</p><div class="calc">${FULL} → ${size} == ${k} → <b>${B(true)}</b></div><p><span class="no">Every slot holds a waiting number, so ${val} is turned away.</span> Return <b>${B(false)}</b> and change nothing.</p>`,
          });
          return;
        }
        r.step({
          routine: again('enq-check'), recap: `enQueue(${val}): not full, size ${size} of ${k}`, lines: [4, 5, 21], views: views({ hot: ['size'] }),
          html: `<p><code>enQueue(${val})</code> wants to add ${val} at the back. First ask <code>${isFull}</code>.</p><div class="calc">${FULL} → ${size} == ${k} → <b>${B(false)}</b></div><p>There is room, so go on.</p>`,
        });
        const old = rear;
        rear = (rear + 1) % k; q[rear] = val; size++;
        results[j] = B(true);
        r.step({
          lines: [6, 7, 8, 9], views: views({ marks: { [rear]: 'cur' }, resTone: 'match', hot: ['rear', 'size'] }),
          html: `<p><code>enQueue(${val})</code>: move <code>rear</code> one slot on and write ${val} there.</p><div class="calc">${S}rear = (${old} + 1) % ${k} = <b>${rear}</b>, ${S}q[${rear}] = <b>${val}</b>, ${S}size = <b>${size}</b></div>`
            + modNote(old, rear) + `<p>Return <b>${B(true)}</b>. The line now reads, front to back: ${inOrder().join(', ')}.</p>`,
        });
      } else if (fn === 'deQueue') {
        if (size === 0) {
          results[j] = B(false);
          r.step({
            lines: [11, 12, 20], views: views({ resTone: 'bad', hot: ['size'] }),
            html: `<p><code>deQueue()</code> first asks <code>${isEmpty}</code>.</p><div class="calc">${EMPTY} → ${size} == 0 → <b>${B(true)}</b></div><p><span class="no">Nobody is waiting, so there is nothing to remove.</span> Return <b>${B(false)}</b> and change nothing.</p>`,
          });
          return;
        }
        r.step({
          routine: again('deq-check'), recap: `deQueue(): not empty, size ${size}`, lines: [11, 12, 20], views: views({ marks: { [front]: 'read' }, hot: ['size'] }),
          html: `<p><code>deQueue()</code> removes the oldest number, ${q[front]}, the one at <code>front</code>. First ask <code>${isEmpty}</code>.</p><div class="calc">${EMPTY} → ${size} == 0 → <b>${B(false)}</b></div><p>Someone is waiting, so go on.</p>`,
        });
        const old = front, gone = q[front];
        front = (front + 1) % k; size--;
        results[j] = B(true);
        let stale = '';
        if (!saidStale) { saidStale = true; stale = ` The code does not erase ${gone}. It stays in slot ${old}, faded, as a leftover that no method will ever read, and a later <code>enQueue</code> may overwrite it.`; }
        r.step({
          lines: [13, 14, 15], views: views({ resTone: 'match', hot: ['front', 'size'] }),
          html: `<p><code>deQueue()</code>: removing ${gone}, the oldest number, is just stepping <code>front</code> past it.</p><div class="calc">${S}front = (${old} + 1) % ${k} = <b>${front}</b>, ${S}size = <b>${size}</b></div>`
            + modNote(old, front) + `<p>Return <b>${B(true)}</b>.${stale} ${size ? `The line now reads: ${inOrder().join(', ')}.` : 'The line is now empty.'}</p>`,
        });
      } else if (fn === 'Front' || fn === 'Rear') {
        const idx = fn === 'Front' ? front : rear, line = fn === 'Front' ? 18 : 19;
        if (size === 0) {
          results[j] = '-1';
          r.step({
            lines: [line, 20], views: views({ resTone: 'bad', hot: ['size'] }),
            html: `<p><code>${fn}()</code> asks <code>${isEmpty}</code> first: size is ${size}, so it is ${B(true)}. <span class="no">There is no ${fn === 'Front' ? 'oldest' : 'newest'} number to show.</span> Return <b>-1</b>, the agreed sign for "empty".</p>`
              + L(`<p>The <code>? :</code> on this line is a short if/else: if the queue is empty give -1, otherwise give the number in the slot.</p>`,
                `<p>The <code>-1 if ... else ...</code> on this line is a short if/else: if the queue is empty give -1, otherwise give the number in the slot.</p>`),
          });
        } else {
          results[j] = String(q[idx]);
          r.step({
            lines: [line, 20], views: views({ marks: { [idx]: 'read' }, resTone: 'match', hot: [fn === 'Front' ? 'front' : 'rear'] }),
            html: `<p><code>${fn}()</code> looks at the ${fn === 'Front' ? 'oldest' : 'newest'} number without removing it. The queue is not empty (size ${size}), so read the slot under <code>${fn === 'Front' ? 'front' : 'rear'}</code>.</p><div class="calc">${S}q[${idx}] = <b>${q[idx]}</b></div>`,
          });
        }
      } else if (fn === 'isEmpty' || fn === 'isFull') {
        const yes = fn === 'isEmpty' ? size === 0 : size === k;
        results[j] = B(yes);
        r.step({
          lines: [fn === 'isEmpty' ? 20 : 21], views: views({ resTone: 'match', hot: ['size'] }),
          html: `<p><code>${fn}()</code> only compares two numbers.</p><div class="calc">${fn === 'isEmpty' ? `${EMPTY} → ${size} == 0` : `${FULL} → ${size} == ${k}`} → <b>${B(yes)}</b></div>`,
        });
      } else throw new Error(`Unknown call "${fn}".`);
    });

    at = ops.length;
    r.step({
      lines: [1], views: views(), done: true, answer: { label: 'Returned', text: results.join(', ') },
      html: `<p><span class="eq">All ${ops.length} calls are answered.</span> ${size ? `The queue ends holding ${inOrder().join(', ')}, front to back.` : 'The queue ends empty.'}</p>`
        + `<p>The answers are correct because the waiting numbers are always the <code>size</code> slots starting at <code>front</code>, wrapping past the last slot to slot 0, and every call did its work by moving one index, never by shifting numbers.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'design-circular-queue',
    category: 'Arrays & Hashing',
    title: 'Design Circular Queue',
    subtitle: both('A fixed array whose two indexes wrap around', 'A fixed-length list whose two indexes wrap around'),
    goal: 'Build a waiting line with a fixed number of slots, where adding at the back and removing from the front are both instant.',
    complexity: 'O(1) time per call · O(k) space',
    idea: both('Build a queue (first in, first out) of at most k numbers. In a plain array, removing the front means shifting everything left, which costs k moves. Instead keep two indexes, front and rear, and move those. When an index walks off the end of the array it wraps back to slot 0, so freed slots at the start get used again.',
      'Build a queue (first in, first out) of at most k numbers. In a plain list, removing the front means shifting everything left, which costs k moves. Instead keep a list of k slots and two indexes, front and rear, and move those. When an index walks off the end of the list it wraps back to slot 0, so freed slots at the start get used again.'),
    insight: `<span class="k">the waiting numbers are the size slots starting at front, wrapping around</span>
rear = (rear + 1) % k    <span class="k">→ next free slot at the back, wraps to 0</span>
front = (front + 1) % k  <span class="k">→ drop the oldest, wraps to 0</span>
size == k  full   ·   size == 0  empty`,
    code: {
      lang: 'Java',
      lines: [
        'class MyCircularQueue {',
        '    int[] q; int front = 0, rear = -1, size = 0;',
        '    MyCircularQueue(int k) { q = new int[k]; }',
        '    boolean enQueue(int value) {',
        '        if (isFull()) return false;',
        '        rear = (rear + 1) % q.length;',
        '        q[rear] = value;',
        '        size++;',
        '        return true;',
        '    }',
        '    boolean deQueue() {',
        '        if (isEmpty()) return false;',
        '        front = (front + 1) % q.length;',
        '        size--;',
        '        return true;',
        '    }',
        '',
        '    int Front() { return isEmpty() ? -1 : q[front]; }',
        '    int Rear() { return isEmpty() ? -1 : q[rear]; }',
        '    boolean isEmpty() { return size == 0; }',
        '    boolean isFull() { return size == q.length; }',
        '}',
      ],
    },
    presets: [
      { label: 'wrap around (k = 3)', values: { k: 3, ops: [['enQueue', 1], ['enQueue', 2], ['enQueue', 3], ['enQueue', 4], ['Rear'], ['isFull'], ['deQueue'], ['enQueue', 4], ['Rear'], ['Front']] } },
      { label: 'calls on an empty queue', values: { k: 2, ops: [['deQueue'], ['Front'], ['isEmpty'], ['enQueue', 7], ['Front'], ['Rear'], ['deQueue'], ['Rear']] } },
      { label: 'one slot (k = 1)', values: { k: 1, ops: [['enQueue', 5], ['enQueue', 6], ['deQueue'], ['enQueue', 6], ['Front'], ['isFull']] } },
      { label: 'round and round (k = 4)', values: { k: 4, ops: [['enQueue', 1], ['enQueue', 2], ['enQueue', 3], ['enQueue', 4], ['deQueue'], ['deQueue'], ['enQueue', 5], ['enQueue', 6], ['Front'], ['Rear'], ['deQueue'], ['deQueue'], ['deQueue'], ['Front'], ['enQueue', 7], ['Rear']] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call being run, the slot just written' },
      { tone: 'read', label: 'looked at: the slot a call reads' },
      { tone: 'match', label: 'accepted: the value this call returned' },
      { tone: 'bad', label: both('rejected: the call could not do its job (false or -1)', 'rejected: the call could not do its job (False or -1)') },
      { tone: 'path', label: 'kept: numbers waiting in the queue' },
      { tone: 'done', label: 'finished: calls already answered' },
      { tone: 'dim', label: 'no longer in play: a leftover value that already left the queue' },
    ],
    answerHint: 'The return values fill in call by call',
    openAt: 9,
    build,
  });
})();
