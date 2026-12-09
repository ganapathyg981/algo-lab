/* Design HashMap: an array of buckets, each bucket a chain of key:value pairs. Tiny bucket count so collisions show. */
(function () {
  const { recorder, both } = AlgoLab;
  const SIZE = 4;

  function build({ ops }, L) {
    const FIND = L('find', '_find'), NUL = L('null', 'None'), CHAIN = L('chain', 'list');
    const BUCKETS = L('buckets', 'self.buckets');   /* Python reaches the field through self */
    const list = ops.map(s => { const [name, k, v] = String(s).trim().split(/\s+/); return { name, key: +k, value: v === undefined ? null : +v }; });
    list.forEach(o => {
      const ok = ['put', 'get', 'remove'].includes(o.name) && Number.isInteger(o.key) && o.key >= 0
        && (o.name === 'put' ? Number.isInteger(o.value) && o.value >= 0 : true);
      if (!ok) throw new Error('Operations must look like "put 5 50", "get 5" or "remove 5", with numbers of 0 or more.');
    });
    const r = recorder(['Operations']);
    const buckets = Array.from({ length: SIZE }, () => []);   /* each chain: [[key, value], ...] */
    const out = list.map(() => null);
    const label = o => (o.name === 'put' ? `put(${o.key},${o.value})` : `${o.name}(${o.key})`);
    const show = p => `${p[0]}:${p[1]}`;
    const chainText = c => (c.length ? c.map(show).join(L(' → ', ', ')) : 'empty');   /* Java links the pairs; Python keeps them side by side in a list */
    const seen = {};
    let hashShown = 0;
    const opSeen = {};

    const views = (at, b, chainMarks, ret) => {
      const opMarks = {};
      list.forEach((_, j) => { if (at != null && j < at) opMarks[j] = 'done'; });
      if (at != null && at < list.length) opMarks[at] = 'cur';
      const o = at != null && at < list.length ? list[at] : null;
      return [
        { type: 'array', label: 'operations (run left to right)', items: list.map(label), marks: opMarks, showIndex: false },
        { type: 'array', label: `buckets (${SIZE} of them, each cell shows that bucket's ${CHAIN} of key:value pairs)`, items: buckets.map(chainText),
          marks: b == null ? {} : { [b]: 'cur' }, pointers: { bucket: b } },
        { type: 'array', kind: L('linked', 'array'), label: b == null ? (at === list.length ? `${CHAIN} in the chosen bucket (all operations are done)` : `${CHAIN} in the chosen bucket (no bucket chosen yet)`) : `${CHAIN} in buckets[${b}]`,
          items: b == null ? [] : buckets[b].map(show), marks: chainMarks || {} },
        { type: 'vars', items: { key: o ? o.key : '–', value: o && o.value != null ? o.value : '–', [`key % ${SIZE}`]: b == null ? '–' : b, returns: ret == null ? '–' : ret },
          hot: ret == null ? [] : ['returns'] },
      ];
    };
    const ans = () => ({ label: 'Outputs', slots: out.slice() });
    const walk = (chain, key) => {
      const idx = chain.findIndex(p => p[0] === key);
      const upto = idx < 0 ? chain.length : idx;
      const marks = {};
      for (let j = 0; j < upto; j++) marks[j] = 'read';
      const said = chain.slice(0, upto).map(p => `key ${p[0]} is not ${key}`);
      let text;
      if (!chain.length) text = `The ${CHAIN} is empty: there is nothing to compare, so <code>${FIND}</code> gives back <code>${NUL}</code> ("no such pair").`;
      else if (idx < 0) text = `<code>${FIND}</code> walks the ${CHAIN} from the front: ${said.join(', ')}, then the end. It gives back <code>${NUL}</code> ("no such pair").`;
      else text = `<code>${FIND}</code> walks the ${CHAIN} from the front: ${said.length ? said.join(', ') + ', then ' : ''}key ${key} is ${key}. It gives back the pair ${show(chain[idx])}.`;
      return { idx, marks, text };
    };

    r.step({
      lines: [1, 2, 3], views: views(null, null),
      html: `<p><b>Goal:</b> build a map, a table that stores a value under a key, and run these ${list.length} operations on it: <code>put</code> stores or replaces the value for a key, <code>get</code> reads it (or gives -1 if the key is absent), and <code>remove</code> deletes the key.</p>`
        + `<p><b>The plan:</b> one long list of pairs would have to be searched from start to end every time. Instead keep ${SIZE} short lists called buckets, and let a small formula on the key, the hash function, say which bucket a key belongs to. Each operation then looks in one bucket only. Real code uses thousands of buckets. ${SIZE} is tiny on purpose, so you can see keys share a bucket.</p>`,
    });
    r.step({
      lines: [4, 5, 6], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row lists the operations, the blue one being the one running. The row <code>buckets</code> is ${L('an array', 'a list')} of ${SIZE} cells numbered 0 to ${SIZE - 1}, and each cell shows the pairs in that bucket, written <code>key:value</code>. ${L(`The third row redraws the chosen bucket as a chain: a <code>LinkedList</code>, Java's ready-made list where each entry links to the next, ending at <code>null</code> ("nothing after this"). In the code a pair is a two-cell array: <code>pair[0]</code> is the key and <code>pair[1]</code> the value.`,
          `The third row redraws the chosen bucket on its own: each bucket is a plain Python list of pairs, with positions counted from 0. In the code a pair is a two-item list, <code>[key, value]</code>: <code>pair[0]</code> is the key and <code>pair[1]</code> the value. The code writes <code>self.buckets</code> and <code>self.SIZE</code>: <code>self</code> is the map object, and that is how a method reaches its own fields.`)} The chips show the key, the value, the bucket number and what the operation returns, and the answer strip collects the outputs, with "–" for operations that return nothing.</p>`,
    });

    list.forEach((o, at) => {
      const key = o.key, b = key % SIZE, chain = buckets[b];
      const firstOfOp = !opSeen[o.name]; opSeen[o.name] = (opSeen[o.name] || 0) + 1;
      const opLine = o.name === 'put' ? [12, 13] : o.name === 'get' ? [17, 18] : [21, 22];
      const hashCalc = `<div class="calc">${key} % ${SIZE} = <b>${b}</b></div>`;

      /* 1. hash: choose the bucket */
      const hashRoutine = hashShown >= 3 && !firstOfOp; hashShown++;
      r.step({
        routine: hashRoutine, recap: `${label(o)} hashed to bucket ${b}`,
        lines: [...opLine, 7, 8], views: views(at, b, {}), answer: ans(),
        html: `<p><b>${label(o)}</b>: every operation starts by calling <code>${FIND}</code>, which first works out the bucket for key ${key}.`
          + (hashShown === 1 ? ` The hash function here is the remainder after dividing by ${SIZE}, written <code>%</code> in ${L('Java', 'Python')}. A remainder is always between 0 and ${SIZE - 1}, so it is always a valid bucket number, and the same key always gives the same bucket. Only the key is hashed, never the value.` : '')
          + ` ${chain.length ? `Bucket ${b} already holds ${chainText(chain)}.` : `Bucket ${b} is empty.`}</p>` + hashCalc,
      });

      const w = walk(chain, key);
      const kindKey = `${o.name}:${w.idx >= 0 ? 'hit' : chain.length ? 'miss' : 'empty'}`;
      const n = seen[kindKey] = (seen[kindKey] || 0) + 1;
      const where = `<b>${label(o)}</b>, bucket ${b} (${key} % ${SIZE}). `;

      if (o.name === 'put') {
        out[at] = '–';
        if (w.idx >= 0) {
          const old = chain[w.idx][1];
          chain[w.idx][1] = o.value;
          r.step({
            lines: [9, 13, 14], views: views(at, b, { ...w.marks, [w.idx]: 'cur' }), answer: ans(),
            html: `<p>${where}${w.text.replace(show([key, o.value]), show([key, old]))} <span class="eq">The key is already in the map, so only its value changes: ${old} becomes ${o.value}.</span> No second pair is added: a map holds one value per key.</p>`
              + `<div class="calc">pair[1] = <b>${o.value}</b>   ${BUCKETS}[${b}] = ${chainText(chain)}</div>`,
          });
        } else {
          const collide = chain.length > 0;
          chain.push([key, o.value]);
          r.step({
            lines: [10, 13, 15], views: views(at, b, { ...w.marks, [chain.length - 1]: 'cur' }), answer: ans(),
            html: `<p>${where}${w.text} <span class="eq">The key is new, so add the pair ${key}:${o.value} at the end of the ${CHAIN}.</span>`
              + (collide && !seen.collision ? ` Two different keys landing in one bucket is called a <b>collision</b>. It is not an error: the bucket keeps both pairs in its ${CHAIN}, which is why <code>${FIND}</code> must compare keys and not just trust the bucket number.` : '')
              + `</p><div class="calc">${BUCKETS}[${b}] = ${chainText(chain)}</div>`,
          });
          if (collide) seen.collision = true;
        }
      } else if (o.name === 'get') {
        const hit = w.idx >= 0;
        const ret = hit ? chain[w.idx][1] : -1;
        out[at] = String(ret);
        r.step({
          lines: hit ? [9, 18, 19] : [10, 18, 19], views: views(at, b, hit ? { ...w.marks, [w.idx]: 'match' } : w.marks, String(ret)), answer: ans(),
          html: `<p>${where}${w.text} ` + (hit ? `<span class="eq">Return its value, ${ret}.</span>` : `<span class="no">Return -1, the agreed answer for "key not in the map".</span>`)
            + (firstOfOp ? ` The line <code>${L('pair == null ? -1 : pair[1]', '-1 if pair is None else pair[1]')}</code> reads "if there is no pair, -1, otherwise the pair's value".` : '')
            + (n === 1 && !hit && chain.length ? ` The other ${SIZE - 1} buckets were never looked at: key ${key} could only ever be in bucket ${b}.` : '') + `</p>`,
        });
      } else {
        out[at] = '–';
        if (w.idx < 0) {
          r.step({
            lines: [10, 22, 23], views: views(at, b, w.marks), answer: ans(),
            html: `<p>${where}${w.text} <span class="rd">There is nothing to remove</span>, and that is fine: the map is unchanged.</p>`,
          });
        } else {
          const gone = show(chain[w.idx]);
          r.step({
            lines: [9, 22], views: views(at, b, { ...w.marks, [w.idx]: 'match' }), answer: ans(),
            html: `<p>${where}${w.text} This is the pair to take out of the ${CHAIN}.</p>`,
          });
          chain.splice(w.idx, 1);
          r.step({
            lines: [23], views: views(at, b, {}), answer: ans(),
            html: `<p><span class="eq">The pair ${gone} is ${L('unlinked from the chain', 'removed from the list')}.</span> ${chain.length ? `${L('Its neighbours are joined up', 'Any pairs after it move up one place')}, so bucket ${b} now holds ${chainText(chain)}.` : `Bucket ${b} is empty again.`} The other buckets were not touched.</p>`
              + `<div class="calc">${BUCKETS}[${b}] = ${chainText(chain)}</div>`,
          });
        }
      }
    });

    const all = buckets.flat().sort((x, y) => x[0] - y[0]);
    r.step({
      lines: [1], views: views(list.length, null), done: true, answer: ans(),
      html: `<p>All ${list.length} operations are done. <span class="eq">The map now holds ${all.length ? '{' + all.map(show).join(', ') + '}' : 'nothing'}</span>, and the outputs are in the answer strip.</p>`
        + `<p>Why this works: a key always hashes to the same bucket, so if it is in the map at all its pair is in that one ${CHAIN}, and looking nowhere else can never miss it. With plenty of buckets the ${CHAIN}s stay very short, so each operation takes about one step.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'design-hashmap',
    category: 'Arrays & Hashing',
    title: 'Design HashMap',
    subtitle: both('Buckets of key:value pairs, collisions kept in a chain', 'Buckets of key:value pairs, collisions kept in a short list'),
    goal: both('Build a table that stores a value under a key and finds it again quickly, without using a built-in map.', 'Build a table that stores a value under a key and finds it again quickly, without using the built-in dictionary.'),
    complexity: 'O(1) average per operation · O(n) worst case · O(n) space',
    idea: both('Build your own map with <code>put</code>, <code>get</code> and <code>remove</code>. Keeping all pairs in one list means searching the whole list every time. A hash map keeps an array of buckets and uses a hash function (here <code>key % SIZE</code>) to jump straight to the one bucket a key can be in. Pairs whose keys share a bucket are kept in a short chain.',
      'Build your own map with <code>put</code>, <code>get</code> and <code>remove</code>. Keeping all pairs in one list means searching the whole list every time. A hash map keeps a list of buckets and uses a hash function (here <code>key % self.SIZE</code>) to jump straight to the one bucket a key can be in. Pairs whose keys share a bucket are kept together in that bucket, a short list.'),
    insight: `bucket = key % SIZE   <span class="k">same key → same bucket, every time</span>
put   <span class="k">→ key found: overwrite its value · else append key:value</span>
get   <span class="k">→ key found: its value · else -1</span>
<span class="k">collision: two keys in one bucket (1, 5, 9 with SIZE = 4)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'class MyHashMap {',
        '    private static final int SIZE = 4;',
        '    private LinkedList<int[]>[] buckets = new LinkedList[SIZE];',
        '    public MyHashMap() {',
        '        for (int i = 0; i < SIZE; i++) buckets[i] = new LinkedList<>();',
        '    }',
        '    private int[] find(int key) {',
        '        for (int[] pair : buckets[key % SIZE])',
        '            if (pair[0] == key) return pair;',
        '        return null;',
        '    }',
        '    public void put(int key, int value) {',
        '        int[] pair = find(key);',
        '        if (pair != null) pair[1] = value;',
        '        else buckets[key % SIZE].add(new int[] {key, value});',
        '    }',
        '    public int get(int key) {',
        '        int[] pair = find(key);',
        '        return pair == null ? -1 : pair[1];',
        '    }',
        '    public void remove(int key) {',
        '        int[] pair = find(key);',
        '        if (pair != null) buckets[key % SIZE].remove(pair);',
        '    }',
        '}',
      ],
    },
    inputs: [],
    presets: [
      { label: 'collisions and update', values: { ops: ['put 1 10', 'put 5 50', 'put 9 90', 'get 5', 'put 5 55', 'get 5', 'get 13', 'remove 1', 'get 1', 'get 9'] } },
      { label: 'LeetCode example', values: { ops: ['put 1 1', 'put 2 2', 'get 1', 'get 3', 'put 2 1', 'get 2', 'remove 2', 'get 2'] } },
      { label: 'spread over buckets', values: { ops: ['put 4 7', 'put 7 3', 'put 10 6', 'put 13 2', 'get 10', 'remove 4', 'get 4', 'get 8'] } },
      { label: 'empty map, missing keys', values: { ops: ['get 6', 'remove 6', 'put 6 60', 'put 2 20', 'remove 6', 'remove 6', 'get 2'] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the running operation, its bucket, and a pair just added or changed' },
      { tone: 'read', label: 'comparing: pairs whose key was checked and found different' },
      { tone: 'match', label: 'accepted: the pair whose key equals the key asked for' },
      { tone: 'done', label: 'finished: operations already run' },
    ],
    answerHint: 'No operation has run yet',
    openAt: 5,
    build,
  });
})();
