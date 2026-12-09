/* Time Based Key Value Store: a hash map of lists; get() binary searches one key's timestamps. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  const CODE = [
    'class TimeMap {',
    '    // Pair = one saved value and the time it was saved: (time, value)',
    '    Map<String, List<Pair>> map = new HashMap<>();',
    '',
    '    void set(String key, String value, int timestamp) {',
    '        if (!map.containsKey(key)) map.put(key, new ArrayList<>());',
    '        map.get(key).add(new Pair(timestamp, value));',
    '    }',
    '',
    '    String get(String key, int timestamp) {',
    '        if (!map.containsKey(key)) return "";',
    '        List<Pair> list = map.get(key);',
    '        int lo = 0, hi = list.size() - 1;',
    '        String res = "";',
    '        while (lo <= hi) {',
    '            int mid = lo + (hi - lo) / 2;',
    '            if (list.get(mid).time <= timestamp) {',
    '                res = list.get(mid).value;',
    '                lo = mid + 1;',
    '            } else {',
    '                hi = mid - 1;',
    '            }',
    '        }',
    '        return res;',
    '    }',
    '}',
  ];
  const at = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    map: at('Map<String'), set: at('void set'), mk: at('new ArrayList'), add: at('.add(new Pair'),
    get: at('String get'), miss: at('return "";'), list: at('List<Pair> list'), lohi: at('int lo = 0'), res: at('String res'),
    loop: at('while (lo <= hi)'), mid: at('int mid'), cmp: at('.time <= timestamp'), keep: at('res = list.get(mid).value'),
    right: at('lo = mid + 1'), els: at('} else {'), left: at('hi = mid - 1'), ret: at('return res'),
  };

  function build({ ops }, L) {
    const M = L('map', 'dictionary'), MAP = L('map', 'self.map');   /* the word for the structure, and its name in the code */
    const pr = (t, v) => L(`${t}: ${v}`, `(${t}, "${v}")`);        /* one saved pair: Java draws "time: value", Python holds a tuple */
    if (!Array.isArray(ops) || !ops.length) throw new Error('This problem runs from its presets.');
    const r = recorder(['Operations']);
    const keys = [];                               /* every key that is ever set, in first-set order: one row each, from the start */
    ops.forEach(o => { if (o[0] === 'set' && !keys.includes(o[1])) keys.push(o[1]); });
    const store = {};                              /* key -> [{ t, v }] */
    const returns = ops.map(() => '');
    const results = [];
    const q = s => `"${s}"`;
    const callText = o => o[0] === 'set' ? `set(${q(o[1])}, ${q(o[2])}, ${o[3]})` : `get(${q(o[1])}, ${o[2]})`;

    let cur = -1;
    /* s: { key, lo, hi, mid, marks, vars, hot } describes the list being worked on */
    const views = (s = {}) => {
      const opMarks = {};
      ops.forEach((_, k) => { if (k < cur) ['0', '1', '2'].forEach(c => { opMarks[k + ',' + c] = 'done'; }); else if (k === cur) ['0', '1', '2'].forEach(c => { opMarks[k + ',' + c] = 'cur'; }); });
      const pad = t => t === '' ? '' : `\u00a0${String(t).replace(/ /g, '\u00a0')}\u00a0`;   /* grid cells are narrow: keep each call on one line */
      const vs = [];
      keys.forEach(key => {
        const list = store[key] || [];
        const mine = s.key === key;
        vs.push({ type: 'array', label: L(`map[${q(key)}]: its saved pairs "time: value", oldest first`, `self.map[${q(key)}]: its saved (time, value) tuples, oldest first`), items: list.map(p => pr(p.t, p.v)),
          marks: mine ? (s.marks || {}) : {}, pointers: { lo: mine ? s.lo : null, hi: mine ? s.hi : null, mid: mine ? s.mid : null },
          window: mine && s.lo != null && s.lo <= s.hi ? [s.lo, s.hi] : undefined,
          emptyText: store[key] ? '(empty list)' : `(this key is not in the ${M} yet)` });
      });
      if (!keys.length) vs.push({ type: 'array', label: MAP, items: [], pointers: {}, emptyText: `(the ${M} is empty: no key was ever set)` });
      vs.push({ type: 'vars', items: s.vars || { key: '–', timestamp: '–', lo: '–', hi: '–', mid: '–', res: '–' }, hot: s.hot || [] });
      vs.push({ type: 'grid', label: 'calls, run from top to bottom', cells: ops.map((o, k) => [k + 1, pad(callText(o)), pad(returns[k])]),
        colLabels: ['#', 'call', 'returns'], marks: opMarks });
      return vs;
    };
    const answer = () => results.length ? { label: 'get() returned so far', text: results.map(q).join(', ') } : undefined;

    const nSet = ops.filter(o => o[0] === 'set').length, nGet = ops.length - nSet;
    r.step({
      lines: [LN.map], views: views(),
      html: `<p><b>Goal:</b> build a store that remembers every value a key ever had, each with the time it was saved. <code>${L('set(key, value, time)', 'set(key, value, timestamp)')}</code> saves a value. <code>${L('get(key, time)', 'get(key, timestamp)')}</code> returns the value that key had <b>at that time</b>: the one saved most recently at or before <code>${L('time', 'timestamp')}</code>, or <code>""</code> (empty text) if there is none. This run makes ${nSet} <code>set</code> and ${nGet} <code>get</code> calls.</p>`
        + `<p><b>The plan:</b> keep one list of (time, value) pairs per key. Scanning a whole list on every <code>get</code> is slow when a key has many values. The problem promises that the times given to <code>set</code> only go up, so every list is already sorted by time, and <code>get</code> can binary search it: look at the middle pair and throw away half the list each round.</p>`,
    });
    r.step({
      lines: [LN.map], views: views(),
      html: `<p><b>Reading the picture:</b> at the top is the ${L('<b>hash map</b>, a structure', '<b>dictionary</b> (a <code>dict</code>, Python\'s hash map), a structure')} that finds the entry for a key in one step: one row per key, where each cell is one saved pair written as ${L('<code>time: value</code>', '<code>(timestamp, value)</code>. That is a tuple: a fixed group of values in round brackets')}. During a <code>get</code>, the pointers <code>lo</code>, <code>hi</code> and <code>mid</code> and the shaded band show the part of that list still being searched. The chips show the current call's <code>key</code> and <code>timestamp</code>, and <code>res</code>, the best value found so far. The table at the bottom lists the calls in the order they run; its <code>returns</code> column fills in as each <code>get</code> finishes.</p>`,
    });

    let setSeen = 0, getSeen = 0, keepSeen = 0, dropSeen = 0, saidRes = false;
    ops.forEach((o, k) => {
      cur = k;
      if (o[0] === 'set') {
        const [, key, value, t] = o;
        const isNew = !store[key];
        if (isNew) store[key] = [];
        const list = store[key];
        if (list.length && list[list.length - 1].t >= t) throw new Error('set() times must strictly increase.');
        list.push({ t, v: value });
        setSeen++;
        const idx = list.length - 1;
        const routine = setSeen > 2 && !isNew;
        r.step({
          lines: isNew ? [LN.set, LN.mk, LN.add] : [LN.set, LN.add], answer: answer(),
          routine, recap: routine ? L(`set saved "${t}: ${value}" at the end of map["${key}"]`, `set saved (${t}, "${value}") at the end of self.map["${key}"]`) : '',
          views: views({ key, marks: { [idx]: 'cur' }, vars: { key: q(key), timestamp: t, lo: '–', hi: '–', mid: '–', res: '–' } }),
          html: `<p>Call ${k + 1}: <code>${esc(callText(o))}</code>. `
            + (isNew ? `The ${M} has no entry for ${esc(q(key))} yet, so first an empty list is created for it. Then the pair <code>${esc(pr(t, value))}</code> is added to the end of that list.` : `${esc(q(key))} already has a list, so the pair <code>${esc(pr(t, value))}</code> is added to its end.`)
            + (setSeen === 1 ? ` <code>set</code> returns nothing.</p><p>Adding at the end is one quick step. Because times only go up, a new pair always has the largest time, so the list stays sorted without any extra work.</p>` : (list.length > 1 ? ` ${t} is larger than ${list[idx - 1].t}, so the list is still sorted by time.</p>` : `</p>`)),
        });
        return;
      }

      /* ---- get ---- */
      const [, key, t] = o;
      getSeen++;
      const list = store[key];
      if (!list) {
        returns[k] = '""';
        results.push('');
        r.step({
          lines: [LN.get, LN.miss], answer: answer(),
          views: views({ vars: { key: q(key), timestamp: t, lo: '–', hi: '–', mid: '–', res: '""' }, hot: ['res'] }),
          html: `<p>Call ${k + 1}: <code>${esc(callText(o))}</code>. <span class="no">The ${M} has no entry for ${esc(q(key))}</span>: nothing was ever saved under that key. There is no list to search, so the method returns <code>""</code> right away.</p>`,
        });
        return;
      }
      let lo = 0, hi = list.length - 1, res = '', resIdx = -1;
      const marks = {};
      const vars = mid => ({ key: q(key), timestamp: t, lo, hi, mid: mid ?? '–', res: q(res) });
      r.step({
        lines: [LN.get, LN.list, LN.lohi, LN.res], answer: answer(),
        views: views({ key, lo, hi, marks, vars: vars(null) }),
        html: `<p>Call ${k + 1}: <code>${esc(callText(o))}</code>. Which value did ${esc(q(key))} have at time ${t}? Fetch its list from the ${M}: ${list.length} pair${list.length > 1 ? 's' : ''}, sorted by time. The window <code>lo = 0</code> to <code>hi = ${hi}</code> covers all of it.</p>`
          + (!saidRes ? `<p><code>res</code> starts as <code>""</code>. It will hold the value of the latest pair seen so far whose time is not after ${t}. If no such pair exists, <code>""</code> is what gets returned.</p>` : ''),
      });
      saidRes = true;
      while (lo <= hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        const p = list[mid];
        r.step({
          lines: [LN.loop, LN.mid, LN.cmp], answer: answer(),
          views: views({ key, lo, hi, mid, marks: { ...marks, [mid]: 'read' }, vars: vars(mid), hot: ['mid'] }),
          html: `<p>Look at the middle pair of the window and compare its time with ${t}.</p>`
            + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>${(hi - lo) % 2 ? L(' (integer division drops the fraction)', ' (// drops the fraction)') : ''}, pair ${mid} is ${L(`"${p.t}: ${esc(p.v)}"`, esc(pr(p.t, p.v)))} → is ${p.t} ≤ ${t}? <b>${p.t <= t ? 'yes' : 'no'}</b></div>`,
        });
        if (p.t <= t) {
          keepSeen++;
          res = p.v;
          const oldRes = resIdx;
          resIdx = mid;
          for (let j = lo; j < mid; j++) marks[j] = 'dim';
          if (oldRes >= 0) marks[oldRes] = 'dim';
          marks[mid] = 'path';
          lo = mid + 1;
          r.step({
            lines: [LN.keep, LN.right], answer: answer(),
            views: views({ key, lo, hi, mid, marks, vars: vars(mid), hot: ['res', 'lo'] }),
            html: `<p>Time ${p.t} is not after ${t}, so <code>${esc(p.v)}</code> already existed at time ${t}. Remember it: <code>res = ${esc(q(p.v))}</code> (purple). `
              + (keepSeen === 1 ? `But a later pair might also be at or before ${t}, and the latest one is wanted. Pairs left of <code>mid</code> are older than this one, so they can never be the answer.` : `Pairs left of it are older and cannot beat it.`)
              + ` Keep looking only to the right: <code>lo = ${mid} + 1 = ${lo}</code>.</p>`,
          });
        } else {
          dropSeen++;
          for (let j = mid; j <= hi; j++) marks[j] = 'dim';
          hi = mid - 1;
          r.step({
            lines: [LN.els, LN.left], answer: answer(),
            views: views({ key, lo, hi, mid, marks: { ...marks, [mid]: 'read' }, vars: vars(mid), hot: ['hi'] }),
            html: `<p>Time ${p.t} is after ${t}: <code>${esc(p.v)}</code> was saved too late to count. `
              + (dropSeen === 1 ? `Every pair right of <code>mid</code> has an even later time, so all of them are too late as well.` : `Everything right of it is later still.`)
              + ` Drop <code>mid</code> and everything right of it: <code>hi = ${mid} - 1 = ${hi}</code>.</p>`,
          });
        }
      }
      returns[k] = q(res);
      results.push(res);
      const fm = {};
      list.forEach((_, j) => { fm[j] = 'dim'; });
      if (resIdx >= 0) fm[resIdx] = 'match';
      r.step({
        lines: [LN.loop, LN.ret], answer: answer(),
        views: views({ key, lo, hi, marks: fm, vars: vars(null), hot: ['res'] }),
        html: resIdx >= 0
          ? `<p>The window is empty (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so the loop ends. <span class="eq">Return <code>res = ${esc(q(res))}</code></span>: the pair <code>${esc(pr(list[resIdx].t, res))}</code> is the latest one saved at or before time ${t}`
            + (resIdx + 1 < list.length ? `; the next pair, at time ${list[resIdx + 1].t}, comes too late.</p>` : `; nothing was saved after it.</p>`)
          : `<p>The window is empty (<code>lo = ${lo}</code> passed <code>hi = ${hi}</code>), so the loop ends. <span class="no">No pair has a time at or before ${t}</span>: the earliest one was saved at time ${list[0].t}. <code>res</code> was never changed, so the method returns <code>""</code>.</p>`,
      });
    });

    cur = ops.length;
    r.step({
      lines: [LN.ret], views: views(), done: true,
      answer: { label: 'get() returned', text: results.length ? results.map(q).join(', ') : '(no get calls)' },
      html: `<p><span class="eq">All ${ops.length} calls are done. The <code>get</code> calls returned ${results.length ? esc(results.map(q).join(', ')) : 'nothing'}.</span> Each answer is correct because a key's list is sorted by time, so the binary search dropped only pairs that were saved too late or were older than a pair already remembered.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'time-based-key-value-store',
    category: 'Binary Search',
    title: 'Time Based Key Value Store',
    subtitle: 'A list of (time, value) per key; binary search the times',
    goal: 'Build a store that can tell what value a key had at any moment in the past.',
    complexity: 'set O(1) · get O(log n) time · O(n) space',
    idea: 'A key can be set many times, each time with a larger timestamp, and get(key, time) must return the value saved most recently at or before that time. Scanning all of a key\'s values on every get takes n steps. Because timestamps only go up, each key\'s list is already sorted by time, so get can binary search it.',
    insight: both(`map: key → list of (time, value), <span class="k">always sorted by time</span>
get: pair.time &lt;= timestamp  <span class="k">→ remember its value, look right</span>
     pair.time &gt;  timestamp  <span class="k">→ too late, look left</span>`,
    `self.map: key → list of (time, value) tuples, <span class="k">always sorted by time</span>
get: pairs[mid][0] &lt;= timestamp  <span class="k">→ remember its value, look right</span>
     pairs[mid][0] &gt;  timestamp  <span class="k">→ too late, look left</span>`),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'one key, five values', values: { ops: [
        ['set', 'mood', 'calm', 10], ['set', 'mood', 'busy', 20], ['set', 'mood', 'tired', 30], ['set', 'mood', 'happy', 40], ['set', 'mood', 'sleepy', 50],
        ['get', 'mood', 35], ['get', 'mood', 50], ['get', 'mood', 5],
      ] } },
      { label: 'LeetCode example', values: { ops: [
        ['set', 'foo', 'bar', 1], ['get', 'foo', 1], ['get', 'foo', 3], ['set', 'foo', 'bar2', 4], ['get', 'foo', 4], ['get', 'foo', 5],
      ] } },
      { label: 'two keys and a missing key', values: { ops: [
        ['set', 'alice', 'happy', 1], ['set', 'bob', 'sad', 2], ['set', 'alice', 'sad', 3], ['set', 'bob', 'ok', 6], ['set', 'alice', 'glad', 7],
        ['get', 'alice', 5], ['get', 'bob', 2], ['get', 'carol', 4], ['get', 'alice', 9],
      ] } },
      { label: 'asked too early', values: { ops: [
        ['get', 'key', 1], ['set', 'key', 'v1', 5], ['set', 'key', 'v2', 8], ['get', 'key', 3], ['get', 'key', 6],
      ] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the call being run, and the pair it just saved' },
      { tone: 'read', label: 'comparing: the middle pair, its time checked against the timestamp' },
      { tone: 'match', label: 'accepted: the pair whose value get() returns' },
      { tone: 'path', label: 'remembered: the best pair so far (res)' },
      { tone: 'done', label: 'finished: calls already run' },
      { tone: 'dim', label: 'ruled out: pairs saved too late, or older than the remembered one' },
      { label: 'shaded band = part of the list still being searched' },
    ],
    answerHint: 'the values returned by get() appear here',
    openAt: 9,
    build,
  });
})();
