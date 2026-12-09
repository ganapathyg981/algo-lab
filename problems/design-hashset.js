/* Design HashSet: an array of buckets, each bucket a chain of keys. Tiny bucket count so collisions show. */
(function () {
  const { recorder, both } = AlgoLab;
  const SIZE = 4;

  function build({ ops }, L) {
    const CHAIN = L('chain', 'list'), SEP = L(' → ', ', ');   /* Java links the keys; Python keeps them side by side in a list */
    const BUCKETS = L('buckets', 'self.buckets');             /* Python reaches the field through self */
    const B = v => L(String(v), v ? 'True' : 'False');
    const list = ops.map(s => { const [name, k] = String(s).trim().split(/\s+/); return { name, key: +k }; });
    list.forEach(o => {
      if (!['add', 'remove', 'contains'].includes(o.name) || !Number.isInteger(o.key) || o.key < 0) throw new Error('Operations must look like "add 5", "remove 5" or "contains 5" with a key of 0 or more.');
    });
    const r = recorder(['Operations']);
    const buckets = Array.from({ length: SIZE }, () => []);
    const out = list.map(() => null);
    const label = o => `${o.name}(${o.key})`;
    const seen = {};                 /* outcome kind -> times shown */
    let hashShown = 0;
    const opSeen = {};               /* op name -> times started */

    const views = (at, b, chainMarks, ret) => {
      const opMarks = {};
      list.forEach((_, j) => { if (at != null && j < at) opMarks[j] = 'done'; });
      if (at != null && at < list.length) opMarks[at] = 'cur';
      const o = at != null && at < list.length ? list[at] : null;
      return [
        { type: 'array', label: 'operations (run left to right)', items: list.map(label), marks: opMarks, showIndex: false },
        { type: 'array', label: `buckets (${SIZE} of them, each cell shows that bucket's ${CHAIN})`, items: buckets.map(c => (c.length ? c.join(SEP) : 'empty')),
          marks: b == null ? {} : { [b]: 'cur' }, pointers: { bucket: b } },
        { type: 'array', kind: L('linked', 'array'), label: b == null ? (at === list.length ? `${CHAIN} in the chosen bucket (all operations are done)` : `${CHAIN} in the chosen bucket (no bucket chosen yet)`) : `${CHAIN} in buckets[${b}]`,
          items: b == null ? [] : buckets[b], marks: chainMarks || {} },
        { type: 'vars', items: { key: o ? o.key : '–', [`key % ${SIZE}`]: b == null ? '–' : b, returns: ret == null ? '–' : ret }, hot: ret == null ? [] : ['returns'] },
      ];
    };
    const ans = () => ({ label: 'Outputs', slots: out.slice() });
    const walk = (chain, key) => {
      const idx = chain.indexOf(key);
      const upto = idx < 0 ? chain.length : idx;
      const marks = {};
      for (let j = 0; j < upto; j++) marks[j] = 'read';
      const said = chain.slice(0, upto).map(x => `${x} is not ${key}`);
      let text;
      if (!chain.length) text = `The ${CHAIN} is empty: there is nothing to compare, so ${key} is not here.`;
      else if (idx < 0) text = `Walk the ${CHAIN} from the front: ${said.join(', ')}, then ${L('<code>null</code>, the end', 'the end of the list')}. ${key} is not here.`;
      else text = `Walk the ${CHAIN} from the front: ${said.length ? said.join(', ') + ', then ' : ''}${key} is ${key}. Found it.`;
      return { idx, marks, text };
    };

    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> build a set, a collection that holds each number (called a key) at most once, and run these ${list.length} operations on it: <code>add</code> puts a key in, <code>remove</code> takes it out, and <code>contains</code> answers whether it is there.</p>`
        + `<p><b>The plan:</b> one long list would have to be searched from start to end on every operation. Instead keep ${SIZE} short lists called buckets, and let a small formula on the key, the hash function, say which bucket a key belongs to. Each operation then looks in one bucket only. Real code uses thousands of buckets. ${SIZE} is tiny on purpose, so you can see keys share a bucket.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row lists the operations, the blue one being the one running. The row <code>buckets</code> is ${L('an array', 'a list')} of ${SIZE} cells numbered 0 to ${SIZE - 1}, and each cell shows the keys stored in that bucket. ${L(`The third row redraws the chosen bucket as a chain: a <code>LinkedList</code>, Java's ready-made list where each entry links to the next, ending at <code>null</code> ("nothing after this"). The constructor (the code that runs when the set is created) makes all ${SIZE} chains empty.`,
          `The third row redraws the chosen bucket on its own: each bucket is a plain Python list of keys, with positions counted from 0. The code names the chosen one <code>chain</code>. <code>__init__</code> (the code that runs when the set is created) makes all ${SIZE} lists empty. The code writes <code>self.buckets</code> and <code>self.SIZE</code>: <code>self</code> is the set object, and that is how a method reaches its own fields.`)} The chips show the key, its bucket number and what the operation returns, and the answer strip collects the outputs, with "–" for operations that return nothing.</p>`,
    });

    list.forEach((o, at) => {
      const key = o.key, b = key % SIZE, chain = buckets[b];
      const firstOfOp = !opSeen[o.name]; opSeen[o.name] = (opSeen[o.name] || 0) + 1;
      const opLine = o.name === 'add' ? [10, 11] : o.name === 'remove' ? [14, 15] : [17, 18];
      const hashCalc = `<div class="calc">${L('hash', '_hash')}(${key}) = ${key} % ${SIZE} = <b>${b}</b></div>`;

      /* 1. hash: choose the bucket */
      const hashRoutine = hashShown >= 3 && !firstOfOp; hashShown++;
      r.step({
        routine: hashRoutine, recap: `${label(o)} hashed to bucket ${b}`,
        lines: [...opLine, 7, 8], views: views(at, b, {}), answer: ans(),
        html: `<p><b>${label(o)}</b>: first work out which bucket ${key} belongs to.`
          + (hashShown === 1 ? ` The hash function here is the remainder after dividing by ${SIZE}, written <code>%</code> in ${L('Java', 'Python')}. A remainder is always between 0 and ${SIZE - 1}, so it is always a valid bucket number, and the same key always gives the same bucket.` : '')
          + ` ${chain.length ? `Bucket ${b} already holds ${chain.join(SEP)}.` : `Bucket ${b} is empty.`}</p>` + hashCalc,
      });

      const w = walk(chain, key);
      const kindKey = `${o.name}:${w.idx >= 0 ? 'hit' : chain.length ? 'miss' : 'empty'}`;
      const n = seen[kindKey] = (seen[kindKey] || 0) + 1;
      const where = `<b>${label(o)}</b>, bucket ${b} (${key} % ${SIZE}). `;

      if (o.name === 'add') {
        out[at] = '–';
        if (w.idx >= 0) {
          r.step({
            lines: [11, 12], views: views(at, b, { ...w.marks, [w.idx]: 'match' }), answer: ans(),
            html: `<p>${where}${w.text} <span class="rd">A set holds each key once</span>, so nothing is added and the ${CHAIN} stays as it is. ${L('The <code>!</code> in the code means "not": add only if the chain does not contain the key.', 'The test <code>key not in chain</code> says it: add only if the list does not hold the key.')}</p>`,
          });
        } else {
          const collide = chain.length > 0;
          chain.push(key);
          r.step({
            lines: [11, 12], views: views(at, b, { ...w.marks, [chain.length - 1]: 'cur' }), answer: ans(),
            html: `<p>${where}${w.text} <span class="eq">Add ${key} at the end of the ${CHAIN}.</span>`
              + (collide && !seen.collision ? ` Two different keys landing in one bucket is called a <b>collision</b>. It is not an error: the bucket simply keeps both in its ${CHAIN}, which is why every lookup must compare the keys in the ${CHAIN} and not just trust the bucket number. In the code, <code>${L('chain.contains(key)', 'key in chain')}</code> is that walk: it compares the entries one by one.` : '')
              + `</p><div class="calc">${BUCKETS}[${b}] = ${chain.join(SEP)}</div>`,
          });
          if (collide) seen.collision = true;
        }
      } else if (o.name === 'contains') {
        const yes = w.idx >= 0;
        out[at] = B(yes);
        r.step({
          lines: [17, 18], views: views(at, b, yes ? { ...w.marks, [w.idx]: 'match' } : w.marks, B(yes)), answer: ans(),
          html: `<p>${where}${w.text} ` + (yes ? `<span class="eq">Return ${B(true)}.</span>` : `<span class="no">Return ${B(false)}.</span>`)
            + (n === 1 && !yes && chain.length ? ` The other ${SIZE - 1} buckets were never looked at: ${key} could only ever be in bucket ${b}.` : '') + `</p>`,
        });
      } else {
        out[at] = '–';
        const cast = firstOfOp ? L(` In the code, <code>(Integer) key</code> tells Java to remove the entry whose <i>value</i> is ${key}. A bare number there would mean "remove the entry at position ${key}".`,
          ` In the code, <code>chain.remove(key)</code> removes the entry whose <i>value</i> is ${key}. It raises an error when the key is missing, so the code asks <code>key in chain</code> first.`) : '';
        if (w.idx < 0) {
          r.step({
            lines: [14, 15], views: views(at, b, w.marks), answer: ans(),
            html: `<p>${where}${w.text} <span class="rd">There is nothing to remove</span>, and that is fine: the set is unchanged.${cast}</p>`,
          });
        } else {
          r.step({
            lines: [14, 15], views: views(at, b, { ...w.marks, [w.idx]: 'match' }), answer: ans(),
            html: `<p>${where}${w.text} This is the entry to take out of the ${CHAIN}.${cast}</p>`,
          });
          chain.splice(w.idx, 1);
          r.step({
            lines: [15], views: views(at, b, {}), answer: ans(),
            html: `<p><span class="eq">${key} is ${L('unlinked from the chain', 'removed from the list')}.</span> ${chain.length ? `${L('Its neighbours are joined up', 'Any keys after it move up one place')}, so bucket ${b} now holds ${chain.join(SEP)}.` : `Bucket ${b} is empty again.`} The other buckets were not touched.</p>`
              + `<div class="calc">${BUCKETS}[${b}] = ${chain.length ? chain.join(SEP) : 'empty'}</div>`,
          });
        }
      }
    });

    const all = buckets.flat().sort((x, y) => x - y);
    r.step({
      lines: [1], views: views(list.length, null), done: true, answer: ans(),
      html: `<p>All ${list.length} operations are done. <span class="eq">The set now holds ${all.length ? '{' + all.join(', ') + '}' : 'nothing'}</span>, and the outputs are in the answer strip.</p>`
        + `<p>Why this works: a key always hashes to the same bucket, so if it is in the set at all it is in that one ${CHAIN}, and looking nowhere else can never miss it. With plenty of buckets the ${CHAIN}s stay very short, so each operation takes about one step.</p>`,
    });
    return r.finish();
  }

  const insight = chain => `bucket = key % SIZE   <span class="k">same key → same bucket, every time</span>
add / remove / contains   <span class="k">→ walk only that bucket's ${chain}</span>
<span class="k">collision: two keys in one bucket (1, 5, 9 with SIZE = 4)</span>`;

  AlgoLab.register({
    id: 'design-hashset',
    category: 'Arrays & Hashing',
    title: 'Design HashSet',
    subtitle: both('Buckets chosen by key % size, collisions kept in a chain', 'Buckets chosen by key % size, collisions kept in a short list'),
    goal: 'Build a set of numbers that can add, remove and look up a key quickly, without using a built-in set.',
    complexity: 'O(1) average per operation · O(n) worst case · O(n) space',
    idea: both('Build your own set with <code>add</code>, <code>remove</code> and <code>contains</code>. Keeping all keys in one list means searching the whole list every time. A hash set keeps an array of buckets and uses a hash function (here <code>key % SIZE</code>) to jump straight to the one bucket a key can be in. Keys that share a bucket are kept in a short chain.',
      'Build your own set with <code>add</code>, <code>remove</code> and <code>contains</code>. Keeping all keys in one list means searching the whole list every time. A hash set keeps a list of buckets and uses a hash function (here <code>key % self.SIZE</code>) to jump straight to the one bucket a key can be in. Keys that share a bucket are kept together in that bucket, a short list.'),
    insight: both(insight('chain'), insight('list')),
    code: {
      lang: 'Java',
      lines: [
        'class MyHashSet {',
        '    private static final int SIZE = 4;',
        '    private LinkedList<Integer>[] buckets = new LinkedList[SIZE];',
        '    public MyHashSet() {',
        '        for (int i = 0; i < SIZE; i++) buckets[i] = new LinkedList<>();',
        '    }',
        '    private int hash(int key) {',
        '        return key % SIZE;',
        '    }',
        '    public void add(int key) {',
        '        LinkedList<Integer> chain = buckets[hash(key)];',
        '        if (!chain.contains(key)) chain.add(key);',
        '    }',
        '    public void remove(int key) {',
        '        buckets[hash(key)].remove((Integer) key);',
        '    }',
        '    public boolean contains(int key) {',
        '        return buckets[hash(key)].contains(key);',
        '    }',
        '}',
      ],
    },
    inputs: [],
    presets: [
      { label: 'collisions', values: { ops: ['add 1', 'add 5', 'add 9', 'contains 5', 'contains 13', 'add 5', 'remove 5', 'contains 5', 'contains 9'] } },
      { label: 'LeetCode example', values: { ops: ['add 1', 'add 2', 'contains 1', 'contains 3', 'add 2', 'contains 2', 'remove 2', 'contains 2'] } },
      { label: 'spread over buckets', values: { ops: ['add 4', 'add 7', 'add 10', 'add 13', 'contains 10', 'remove 4', 'contains 4', 'contains 8'] } },
      { label: 'empty set, missing keys', values: { ops: ['contains 7', 'remove 7', 'add 7', 'add 3', 'remove 7', 'remove 7', 'contains 3'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the running operation, its bucket, and a key just added' },
      { tone: 'read', label: both('comparing: chain entries checked against the key and found different', 'comparing: entries of the list checked against the key and found different') },
      { tone: 'match', label: 'accepted: the entry equal to the key' },
      { tone: 'done', label: 'finished: operations already run' },
    ],
    answerHint: 'No operation has run yet',
    openAt: 5,
    build,
  });
})();
