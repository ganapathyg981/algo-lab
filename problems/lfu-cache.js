/* LFU Cache: three hash maps. vals and freq describe each key; buckets groups the keys by use count, oldest first. One table row per use count. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ capacity, ops }, L) {
    const cap = capacity;
    const MF = L('minFreq', 'min_freq'), SZ = L('vals.size()', 'len(vals)');
    const r = recorder(['Run the calls']);
    const vals = new Map(), freq = new Map(), buckets = new Map();   /* buckets: use count -> keys, oldest first */
    let minFreq = 0, at = -1, fChip = '–', oldChip = '–';
    const calls = ops.map(o => `${o[0]}(${o.slice(1).join(',')})`);
    const results = ops.map(() => '');
    const times = f => `used ${f}×`;

    /* Highest use count this run reaches, so the table has the same rows on every step. */
    let maxF = 1;
    {
      const c = new Map();
      ops.forEach(([fn, key]) => {
        if (c.has(key)) { c.set(key, c.get(key) + 1); maxF = Math.max(maxF, c.get(key)); }
        else if (fn === 'put') {
          if (c.size === cap) { let lo = Infinity, victim = null; c.forEach((v, k2) => { if (v < lo) { lo = v; victim = k2; } }); c.delete(victim); }
          c.set(key, 1);
        }
      });
    }
    const width = Math.max(cap, 2);
    const colLabels = Array.from({ length: width }, (_, j) => (j === 0 ? 'oldest' : j === width - 1 ? 'newest' : ''));

    const views = (o = {}) => {
      const tones = o.tones || {};
      const cm = {};
      for (let j = 0; j < ops.length; j++) if (j < at) { cm['0,' + j] = 'done'; cm['1,' + j] = 'done'; }
      if (at >= 0 && at < ops.length) cm['0,' + at] = 'cur';
      if (o.resTone) cm['1,' + at] = o.resTone;
      const cells = [], bm = {}, labels = [];
      for (let f = 1; f <= maxF; f++) {
        const keys = buckets.get(f) || [];
        cells.push(Array.from({ length: width }, (_, j) => (j < keys.length ? keys[j] : '')));
        keys.forEach((k2, j) => { if (tones[k2]) bm[(f - 1) + ',' + j] = tones[k2]; });
        labels.push(times(f) + (f === minFreq ? ` (${MF})` : ''));
      }
      const ks = [...vals.keys()].sort((a, b) => a - b), mm = {};
      const pad = row => Array.from({ length: width }, (_, j) => (j < row.length ? row[j] : ''));
      ks.forEach((k2, j) => { if (tones[k2]) for (let q = 0; q < 3; q++) mm[q + ',' + j] = tones[k2]; });
      return [
        { type: 'grid', label: 'the calls, in order, and what each get returned', cells: [calls, results], rowLabels: ['call', 'returns'], marks: cm },
        { type: 'grid', label: 'buckets: one row per use count, holding the keys with that count in the order they arrived', cells, rowLabels: labels, colLabels, marks: bm },
        { type: 'grid', label: 'vals and freq: the value and the use count stored for each key', cells: [pad(ks), pad(ks.map(k2 => vals.get(k2))), pad(ks.map(k2 => freq.get(k2)))], rowLabels: ['key', 'value', 'uses'], marks: mm },
        { type: 'vars', items: { cap, [SZ]: vals.size, [MF]: minFreq, f: fChip, old: oldChip }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2, 6], views: views(),
      html: `<p><b>Goal:</b> build a cache, a small store of key and value pairs, that holds at most ${cap} pair${cap > 1 ? 's' : ''}. <code>get</code> reads a value (or returns -1), <code>put</code> writes one. When the cache is full, <code>put</code> first throws out the key that has been used the fewest times. If several keys tie for fewest, the one among them that has gone unused longest goes.</p>`
        + `<p><b>The plan:</b> counting uses is easy, but searching every key for the smallest count on each eviction is slow. So group the keys by use count, one group per count, each group in arrival order, and remember the smallest count in use. The key to throw out is then always the first key of that one group.</p>`,
    });
    r.step({
      lines: [3, 4, 5], views: views(),
      html: `<p><b>Reading the picture:</b> the top table lists the calls and what each <code>get</code> returns. The code keeps three ${L('hash maps (lookup tables that find an entry by its key in one step)', 'dictionaries (a <code>dict</code> is Python\'s hash map: a lookup table that finds an entry by its key in one step)')}. <code>buckets</code> is the middle table: the row "used 2×" holds the keys used exactly twice, oldest on the left. The bottom table shows <code>vals</code> (key to value) and <code>freq</code> (key to use count) together. The chip <code>${MF}</code> is the smallest use count of any stored key, and its row is labelled.</p>`,
    });

    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    let saidAbsent = false, saidSet = false;
    const absent = () => {
      if (saidAbsent) return '';
      saidAbsent = true;
      return L(`<p><code>computeIfAbsent</code> means "give me the set for this count, and create an empty one first if there is none yet". <code>.add(key)</code> then puts the key at the end of that set.</p>`,
        `<p><code>setdefault(count, {})</code> means "give me the row for this count, and store an empty one first if there is none yet". <code>[key] = True</code> then puts the key at the end of that row. Only the keys matter. <code>True</code> is just a filler value.</p>`);
    };

    /* touch(key): one more use. Recorded as 2 or 3 steps; `call` names the call for the text, `endLines` are the caller's lines after touch. */
    const touch = (key, call, startLines, endLines, ret) => {
      const f = freq.get(key);
      freq.set(key, f + 1);
      const row = buckets.get(f);
      row.splice(row.indexOf(key), 1);
      fChip = f;
      r.step({
        routine: again('touch-out'), recap: `${call.replace(/<[^>]+>/g, '')}: key ${key} went from ${f} to ${f + 1} uses and left row "${times(f)}"`,
        lines: [...startLines, 29, 30, 31, 32], views: views({ tones: { [key]: 'cur' }, hot: ['f'] }),
        html: `<p>${call} counts as one more use of key ${key}, so <code>${L('', 'self.')}touch(${key})</code> updates the bookkeeping.</p><div class="calc">${L(`f = freq.get(${key}) = ${f}, freq[${key}] = ${f} + 1 = <b>${f + 1}</b>`, `f = self.freq[${key}] = ${f}, self.freq[${key}] = ${f} + 1 = <b>${f + 1}</b>`)}</div><p>Key ${key} no longer belongs in row "${times(f)}", so it is taken out of it. It is in no row for a moment.</p>`,
      });
      const emptied = row.length === 0;
      let note;
      if (emptied && f === minFreq) {
        minFreq++;
        r.step({
          lines: [33], views: views({ tones: { [key]: 'cur' }, hot: [MF] }),
          html: `<p>${call} took key ${key} out of row "${times(f)}". That row is now empty, and ${f} was <code>${MF}</code>, the smallest use count. No key has ${f} use${f > 1 ? 's' : ''} any more, so the smallest count is now ${f + 1}, the count key ${key} is moving to.</p><div class="calc">${MF} = ${f} + 1 = <b>${minFreq}</b></div>`,
        });
        note = '';
      } else if (emptied) note = ` Row "${times(f)}" is empty now, but <code>${MF}</code> is ${minFreq}, a lower row, so it stays.`;
      else note = ` Row "${times(f)}" still holds ${row.join(', ')}, so <code>${MF}</code> stays ${minFreq}.`;
      if (!buckets.has(f + 1)) buckets.set(f + 1, []);
      buckets.get(f + 1).push(key);
      r.step({
        lines: [34, ...endLines], views: views({ tones: { [key]: 'cur' }, resTone: ret != null ? 'match' : undefined, hot: [] }),
        html: `<p>${call}: key ${key} now has ${f + 1} uses, so it joins row "${times(f + 1)}" at the right end, as the newest key there.${note}</p>${absent()}`
          + (ret != null ? `<p><span class="eq">Return its value, <b>${ret}</b>.</span></p>` : ''),
      });
      fChip = '–';
    };

    ops.forEach((op, j) => {
      at = j; fChip = '–'; oldChip = '–';
      const [fn, key, value] = op;
      const call = `<code>${calls[j]}</code>`;
      if (fn === 'get') {
        if (!vals.has(key)) {
          results[j] = '-1';
          r.step({
            lines: [7, 8], views: views({ resTone: 'bad' }),
            html: `<p>${call}: <span class="no"><code>vals</code> has no key ${key}.</span> Return <b>-1</b>. Nothing was used, so no count changes.</p>`,
          });
          return;
        }
        results[j] = String(vals.get(key));
        touch(key, call, [7, 8, 9], [10], vals.get(key));
        return;
      }
      if (fn !== 'put') throw new Error(`Unknown call "${fn}".`);
      results[j] = '–';
      if (vals.has(key)) {
        const before = vals.get(key);
        vals.set(key, value);
        r.step({
          lines: [12, 13, 14], views: views({ tones: { [key]: 'cur' } }),
          html: `<p>${call}: key ${key} is already stored, so only its value changes.</p><div class="calc">vals[${key}]: ${before} → <b>${value}</b></div><p>Writing a key is a use too, so its count goes up next.</p>`,
        });
        touch(key, call, [15], [16], null);
        return;
      }
      const full = vals.size === cap;
      r.step({
        routine: !full && again('put-room'), recap: `${calls[j]}: key ${key} is new and there is room (${vals.size} of ${cap})`,
        lines: [12, 13, 18], views: views({ hot: [SZ] }),
        html: `<p>${call}: <code>vals</code> has no key ${key}, so this is a new pair. Check whether the cache is full first.</p><div class="calc">${L('vals.size() == cap', 'len(self.vals) == self.cap')} → ${vals.size} == ${cap} → <b>${L(full, full ? 'True' : 'False')}</b></div>`
          + (full ? `<p>It is full, so one key has to go.</p>` : `<p>There is room, so nothing has to be thrown out.</p>`),
      });
      if (full) {
        const row = buckets.get(minFreq), old = row[0];
        oldChip = old;
        let setNote = '';
        if (!saidSet) { saidSet = true; setNote = L(`<p>Each row is a <code>LinkedHashSet</code>: a set whose items are also chained together in a linked list in the order they were added. <code>iterator().next()</code> asks for the first item of that chain, the one that has waited in this row longest.</p>`,
          `<p>Each row is a <code>dict</code> used as an ordered set: only its keys matter, and a dict keeps its keys in the order they were added. <code>next(iter(row))</code> asks for the first key in that order, the one that has waited in this row longest.</p>`); }
        r.step({
          lines: [19], views: views({ tones: { [old]: 'bad' }, hot: ['old', MF] }),
          html: `<p>Which key goes? <code>${MF}</code> is ${minFreq}, so look only at row "${times(minFreq)}" and take its first key.</p><div class="calc">old = first key of row "${times(minFreq)}" = <b>${old}</b></div>`
            + (row.length > 1 ? `<p><span class="no">A tie:</span> keys ${row.join(', ')} have all been used ${minFreq} time${minFreq > 1 ? 's' : ''}. Key ${old} is the oldest of them, so it goes.</p>` : `<p><span class="no">Key ${old} is the only key used just ${minFreq} time${minFreq > 1 ? 's' : ''}</span>, fewer than any other, so it goes.</p>`)
            + setNote,
        });
        row.shift(); vals.delete(old); freq.delete(old);
        r.step({
          lines: [20, 21, 22], views: views({ hot: ['old', SZ] }),
          html: `<p>Remove key ${old} from all three ${L('maps', 'dictionaries')}: out of its row in <code>buckets</code>, out of <code>vals</code>, out of <code>freq</code>. The cache now holds ${vals.size} of ${cap}.</p>`,
        });
        oldChip = '–';
      }
      vals.set(key, value); freq.set(key, 1);
      if (!buckets.has(1)) buckets.set(1, []);
      buckets.get(1).push(key);
      const was = minFreq;
      minFreq = 1;
      r.step({
        lines: [24, 25, 26, 27], views: views({ tones: { [key]: 'cur' }, hot: [MF, SZ] }),
        html: `<p>${call}: store the new pair. <code>vals[${key}] = ${value}</code>, <code>freq[${key}] = 1</code>, and key ${key} joins row "${times(1)}" at the right end.</p><div class="calc">${MF} = <b>1</b>${was !== 1 ? ` (was ${was})` : ''}</div><p>A brand-new key has exactly 1 use and no stored key can have fewer, so the smallest count is 1 again.</p>${absent()}`,
      });
    });

    at = ops.length; fChip = '–'; oldChip = '–';
    const gets = results.filter((x, j) => ops[j][0] === 'get');
    const left = [...vals.keys()].sort((a, b) => a - b).map(k2 => `${k2}=${vals.get(k2)} (${times(freq.get(k2))})`).join(', ');
    r.step({
      lines: [1], views: views(), done: true, answer: { label: 'get results', text: gets.length ? gets.join(', ') : '(no get calls)' },
      html: `<p><span class="eq">All ${ops.length} calls are done.</span> The cache ends holding ${left || 'nothing'}.</p>`
        + `<p>The results are correct because every use moved its key up exactly one row, so each row always held the keys with that use count in arrival order, and the first key of the <code>${MF}</code> row was always the least used, oldest key. Every call touched a fixed number of ${L('map', 'dictionary')} entries, never the whole cache.</p>`,
    });
    return r.finish();
  }

  const idea = (set, mf) => `A size-limited cache that drops the least frequently used key, and among equally used keys the one unused longest. Scanning all keys for the smallest count on every eviction is slow. Instead keep one bucket per use count, each ${set}, plus ${mf}, the lowest count that has any key. A use moves a key from its bucket to the next one up. An eviction takes the first key of the ${mf} bucket.`;
  const insight = (mf, inc) => `<span class="k">invariant: bucket f = keys used f times, oldest first</span>
<span class="k">${mf} = lowest f whose bucket has a key</span>
use a key   <span class="k">→ move it from bucket f to the end of bucket f + 1</span>
            <span class="k">→ if bucket f emptied and f == ${mf}: ${inc}</span>
cache full  <span class="k">→ throw out the first key of bucket ${mf}</span>
new key     <span class="k">→ end of bucket 1, ${mf} = 1</span>`;

  AlgoLab.register({
    id: 'lfu-cache',
    category: 'Linked List',
    title: 'LFU Cache',
    subtitle: 'Group keys by use count and evict from the lowest group',
    goal: 'Build a small store of key and value pairs that, when full, throws out the pair that has been used the fewest times.',
    complexity: 'O(1) time per call · O(capacity) space',
    idea: both(idea('an ordered set (a set threaded on a linked list, so it remembers arrival order)', 'minFreq'),
      idea('a dict used as an ordered set (only its keys matter, and a dict remembers the order its keys were added)', 'min_freq')),
    insight: both(insight('minFreq', 'minFreq++'), insight('min_freq', 'min_freq += 1')),
    code: {
      lang: 'Java',
      lines: [
        'class LFUCache {',
        '    int cap, minFreq = 0;',
        '    Map<Integer, Integer> vals = new HashMap<>();',
        '    Map<Integer, Integer> freq = new HashMap<>();',
        '    Map<Integer, LinkedHashSet<Integer>> buckets = new HashMap<>();',
        '    LFUCache(int capacity) { cap = capacity; }',
        '    int get(int key) {',
        '        if (!vals.containsKey(key)) return -1;',
        '        touch(key);',
        '        return vals.get(key);',
        '    }',
        '    void put(int key, int value) {',
        '        if (vals.containsKey(key)) {',
        '            vals.put(key, value);',
        '            touch(key);',
        '            return;',
        '        }',
        '        if (vals.size() == cap) {',
        '            int old = buckets.get(minFreq).iterator().next();',
        '            buckets.get(minFreq).remove(old);',
        '            vals.remove(old);',
        '            freq.remove(old);',
        '        }',
        '        vals.put(key, value);',
        '        freq.put(key, 1);',
        '        buckets.computeIfAbsent(1, f -> new LinkedHashSet<>()).add(key);',
        '        minFreq = 1;',
        '    }',
        '    void touch(int key) {',
        '        int f = freq.get(key);',
        '        freq.put(key, f + 1);',
        '        buckets.get(f).remove(key);',
        '        if (buckets.get(f).isEmpty() && f == minFreq) minFreq++;',
        '        buckets.computeIfAbsent(f + 1, x -> new LinkedHashSet<>()).add(key);',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'capacity 2, classic', values: { capacity: 2, ops: [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 3], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]] } },
      { label: 'tie: oldest goes', values: { capacity: 2, ops: [['put', 1, 1], ['put', 2, 2], ['put', 3, 3], ['get', 1], ['get', 2], ['get', 3]] } },
      { label: 'a write counts as a use', values: { capacity: 2, ops: [['put', 1, 1], ['put', 2, 2], ['put', 1, 5], ['put', 3, 3], ['get', 1], ['get', 2]] } },
      { label: 'capacity 1', values: { capacity: 1, ops: [['put', 1, 1], ['get', 1], ['get', 1], ['put', 2, 2], ['get', 1], ['get', 2]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call being run, the key being counted or added' },
      { tone: 'match', label: 'accepted: the value a get returned' },
      { tone: 'bad', label: 'rejected: the key being thrown out, or a get that found nothing (-1)' },
      { tone: 'done', label: 'finished: calls already answered' },
      { label: 'put returns nothing, shown as –' },
    ],
    answerHint: 'Each get fills in its result',
    openAt: 6,
    build,
  });
})();
