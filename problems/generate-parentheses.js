/* Generate Parentheses: backtracking on two counters, open and close. */
(function () {
  const { recorder, both } = AlgoLab;

  const CODE = [
    'static List<String> res = new ArrayList<>();',
    '',
    'static List<String> generateParenthesis(int n) {',
    '    backtrack(n, 0, 0, new StringBuilder());',
    '    return res;',
    '}',
    '',
    'static void backtrack(int n, int open, int close, StringBuilder sb) {',
    '    if (sb.length() == 2 * n) {',
    '        res.add(sb.toString());',
    '        return;',
    '    }',
    '    if (open < n) {',
    "        sb.append('(');",
    '        backtrack(n, open + 1, close, sb);',
    '        sb.deleteCharAt(sb.length() - 1);',
    '    }',
    '    if (close < open) {',
    "        sb.append(')');",
    '        backtrack(n, open, close + 1, sb);',
    '        sb.deleteCharAt(sb.length() - 1);',
    '    }',
    '}',
  ];
  const L = s => CODE.findIndex(l => l.includes(s)) + 1;
  const LN = {
    first: L('backtrack(n, 0, 0'), ret: L('return res'), head: L('static void backtrack'), full: L('sb.length() == 2 * n'),
    save: L('res.add'), back: L('        return;'), ifOpen: L('if (open < n)'), addOpen: L("sb.append('(')"), recOpen: L('open + 1'),
    undoOpen: L('open + 1') + 1, ifClose: L('if (close < open)'), addClose: L("sb.append(')')"), recClose: L('close + 1'), undoClose: L('close + 1') + 1,
  };

  function build({ n }, L) {
    const SBK = L('sb', '"".join(sb)');              /* chip: Python holds a list, shown joined */
    const qc = ch => L(`'${ch}'`, `"${ch}"`);
    const sbEq = () => `<code>sb</code> ${L('=', 'spells')} ${str()}`;
    if (n < 1 || n > 3) throw new Error('n must be 1, 2 or 3.');
    const r = recorder(['Backtrack']);
    const nodes = [{ id: 0, label: '•', children: [] }];
    const status = {}, edgeStatus = {}, notes = {}, stack = [0];
    const sb = [], res = [];
    const str = () => `"${sb.join('')}"`;
    const count = ch => sb.filter(x => x === ch).length;
    let extra = {}, hot = [];

    const views = () => {
      const marks = { ...status }, edgeMarks = { ...edgeStatus };
      stack.forEach((id, k) => {
        marks[id] = status[id] === 'match' ? 'match' : k === stack.length - 1 ? 'cur' : 'path';
        if (k) edgeMarks[stack[k - 1] + '>' + id] = 'path';
      });
      const items = Array.from({ length: 2 * n }, (_, k) => sb[k] ?? '');
      const found = {};
      res.forEach((s, k) => { found['#' + (k + 1)] = s; });
      return [
        { type: 'array', label: L(`sb, the string being built (${2 * n} places)`, `sb, the list of characters being built (${2 * n} places)`), items, marks: extra },
        { type: 'tree', label: 'decision tree: one circle per call, the character it added inside', root: 0, nodes, marks, notes, edgeMarks },
        { type: 'vars', items: { [SBK]: str(), open: count('('), close: count(')'), n }, hot },
        { type: 'vars', items: res.length ? found : { res: '(empty)' } },
      ];
    };
    const ans = () => ({ label: 'Strings so far', text: res.length });
    const child = (parent, label) => {
      const id = nodes.length;
      nodes.push({ id, label, children: [] });
      nodes[parent].children.push(id);
      return id;
    };

    r.step({
      lines: [LN.first], views: views(), answer: ans(),
      html: `<p>Goal: list every well-formed string made of ${n} pair${n === 1 ? '' : 's'} of round brackets, so ${2 * n} characters. Well-formed means every <code>(</code> is closed by a later <code>)</code> and no <code>)</code> comes before the <code>(</code> it closes.</p><p>The obvious way writes all ${2 ** (2 * n)} strings of ${2 * n} brackets and tests each, and most of them fail. Plan: build the string one character at a time by backtracking, which means <b>choose</b> a character, <b>explore</b> everything that can follow, then <b>undo</b> it and try the other one. Two counters make sure a bad string is never even started.</p>`,
    });
    r.step({
      lines: [LN.first], views: views(), answer: ans(),
      html: `<p>Reading the picture: the row <b>sb</b> is the string being built, one cell per character. ${L('', 'A Python string cannot be changed in place, so <code>sb</code> is a list of one-character pieces, and <code>"".join(sb)</code> glues them into one string. The page writes the list joined, like "(()", to keep it short. ')}In the <b>tree</b>, each circle is one call of <code>backtrack</code> and holds the character it added; reading down from the top spells <code>sb</code>. The chips show <code>open</code> and <code>close</code>, how many <code>(</code> and <code>)</code> are in <code>sb</code> right now${L('', ', next to <code>"".join(sb)</code>, the string built so far')}.</p><p>Blue is the call running now, purple circles are calls waiting for a call below them, grey ones are finished, green is a finished string (numbered like the list at the bottom), and red is a <code>)</code> the rules refuse.</p>`,
    });
    r.step({
      lines: [LN.head, LN.full, LN.ifOpen, LN.ifClose], views: views(), answer: ans(),
      html: `<p>The first call: <code>sb</code> is empty, <code>open = 0</code>, <code>close = 0</code>. The string is not full (0 of ${2 * n}), so the call asks two questions, one after the other.</p><div class="calc">open &lt; n ?       → a ${qc('(')} may be added: there are still some left to place
close &lt; open ?   → a ${qc(')')} may be added: an earlier ${qc('(')} is waiting to be closed</div>`,
    });

    let chooseShown = 0, undoShown = 0, leafShown = false, badShown = 0;
    let pending = '';

    function choose(id, ch) {
      const o = count('('), c = count(')'), before = str();
      const here = `In the call for ${before} (open = ${o}, close = ${c}):`;
      sb.push(ch);
      const k = child(id, ch);
      const leaf = sb.length === 2 * n;
      if (leaf) { res.push(sb.join('')); status[k] = 'match'; edgeStatus[id + '>' + k] = 'match'; notes[k] = '#' + res.length; }
      stack.push(k);
      extra = { [sb.length - 1]: leaf ? 'match' : 'cur' }; hot = [SBK, ch === '(' ? 'open' : 'close'];
      let html;
      if (ch === '(') {
        html = `<p>${here} open &lt; n (${o} &lt; ${n}), so one more <code>(</code> is allowed. <b>Choose</b> it: ${sbEq()}.</p>`;
        if (chooseShown === 0) html += `<p><b>Explore</b>: call <code>backtrack</code> again with <code>open = ${o + 1}</code> to pick the next character. This is recursion: the ${L('method', 'function')} calls itself and comes back to this line when that call has finished.</p>`;
      } else {
        html = `<p>${here} ${pending}close &lt; open (${c} &lt; ${o}), so a <code>(</code> is waiting to be closed and a <code>)</code> is allowed. Choose it: ${sbEq()}.</p>`;
      }
      pending = '';
      if (leaf) {
        html += leafShown
          ? `<p><span class="eq">${2 * n} characters, so the string is full.</span> The next call saves ${str()} as #${res.length} and returns.</p>`
          : `<p><span class="eq">${2 * n} characters, so the string is full.</span> The next call sees <code>${L('sb.length() == 2 * n', 'len(sb) == 2 * n')}</code>, ${L('saves', 'joins the pieces and saves')} ${str()} in <code>res</code> and returns at once. That stopping test is the base case.</p>`;
        leafShown = true;
      }
      r.step({
        lines: ch === '(' ? [LN.ifOpen, LN.addOpen, LN.recOpen] : leaf ? [LN.ifClose, LN.addClose, LN.recClose, LN.full, LN.save, LN.back] : [LN.ifClose, LN.addClose, LN.recClose],
        views: views(), answer: ans(), html,
      });
      chooseShown++;
      const was = str();
      if (!leaf) visit(k);
      stack.pop(); if (!leaf) status[k] = 'done';
      sb.pop();
      extra = {}; hot = [SBK, ch === '(' ? 'open' : 'close'];
      const next = ch === '('
        ? `Next question for this call: may a <code>)</code> go here?`
        : (stack.length > 1 ? `Both questions have now been dealt with for ${str()}, so this call returns too.` : `Both questions have been dealt with for the first call.`);
      r.step({
        routine: undoShown >= 3, recap: L(`deleted '${ch}': sb back to ${str()}`, `removed "${ch}": sb spells ${str()} again`),
        lines: [ch === '(' ? LN.undoOpen : LN.undoClose], views: views(), answer: ans(),
        html: undoShown === 0
          ? `<p>The call for ${was} has returned. <b>Undo</b>: ${L(`delete the last character, so <code>sb</code> is ${str()} again`, `<code>sb.pop()</code> removes the last piece, so <code>sb</code> spells ${str()} again`)}, exactly as it was before the choice. Without the undo the next choice would be added on top of the old one.</p><p>${next}</p>`
          : `<p>The call for ${was} has returned. Undo: ${L('delete', 'remove')} the last <code>${ch}</code>, so ${sbEq()} again. ${next}</p>`,
      });
      undoShown++;
    }

    function visit(id) {
      const o = count('('), c = count(')');
      if (o < n) choose(id, '(');
      else pending = `open = ${o} = n, so every <code>(</code> is placed and no more is tried. `;
      if (c < o) choose(id, ')');
      else {
        const b = child(id, ')');
        status[b] = 'bad'; edgeStatus[id + '>' + b] = 'bad'; notes[b] = '✗';
        extra = {}; hot = ['open', 'close'];
        r.step({
          routine: badShown >= 2, recap: `no ${qc(')')} allowed after ${str()}: close = open = ${c}`,
          lines: [LN.ifClose], views: views(), answer: ans(),
          html: `<p>In the call for ${str()} (open = ${o}, close = ${c}): close &lt; open is false, because ${c} is not less than ${o}. Every <code>(</code> so far is already closed, so a <code>)</code> here would have nothing to close. <span class="no">Not allowed.</span></p>${badShown === 0 ? `<p>The red circle is the string ${`"${sb.join('')})"`} that is never built. Stopping here saves exploring everything that would have followed it.</p>` : ''}<p>${stack.length > 1 ? 'Both questions are dealt with, so this call returns.' : 'Both questions are dealt with for the first call.'}</p>`,
        });
        badShown++;
      }
    }
    visit(0);

    stack.length = 0;
    status[0] = 'done';
    extra = {}; hot = [];
    r.step({
      lines: [LN.ret], views: views(), done: true,
      answer: { label: 'Well-formed strings', text: `${res.length}: ${res.join('  ')}` },
      html: `<p><span class="eq">Done: ${res.length} string${res.length === 1 ? '' : 's'}.</span> Each green circle ends one of them.</p><p>Every string is well formed because a <code>)</code> was only ever added while <code>close &lt; open</code>, and a <code>(</code> only while <code>open &lt; n</code>. None is missing because at every step both allowed characters were tried.</p>`,
    });
    return r.finish();
  }

  const insight = (len, q, undo) => `<span class="k">${len} == 2n → save it, return</span>
open &lt; n      <span class="k">→ may add ${q}(${q}</span>
close &lt; open  <span class="k">→ may add ${q})${q}</span>
<span class="k">add → recurse → ${undo}</span>`;

  AlgoLab.register({
    id: 'generate-parentheses',
    category: 'Backtracking',
    title: 'Generate Parentheses',
    subtitle: 'Add ( while open < n, add ) while close < open',
    goal: 'List every correctly matched string of n pairs of round brackets.',
    complexity: 'O(4ⁿ / √n) time · O(n) extra space',
    idea: 'List all well-formed strings of n bracket pairs. Writing all 2²ⁿ bracket strings and testing each one throws most of them away. Build the string one character at a time by choose, explore, undo, and keep two counts so that only characters that can still lead to a well-formed string are ever added.',
    insight: both(insight('sb.length()', "'", 'delete the last character'), insight('len(sb)', '"', 'pop the last piece')),
    code: { lang: 'Java', lines: CODE },
    inputs: [
      { id: 'n', label: 'n (1 to 3)', type: 'int', lo: 1, hi: 3, value: 3 },
    ],
    presets: [
      { label: 'n = 3', values: { n: 3 } },
      { label: 'n = 2', values: { n: 2 } },
      { label: 'n = 1', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call running now, and the character just added' },
      { tone: 'match', label: 'accepted: a full, well-formed string' },
      { tone: 'bad', label: 'rejected: a ) with no ( left to close' },
      { tone: 'path', label: 'kept aside: calls waiting for a call below' },
      { tone: 'done', label: 'finished: a call that has returned' },
      { label: '#k under a green circle = its number in the result list' },
    ],
    answerHint: 'The strings appear as each one is completed',
    openAt: 13,
    build,
  });
})();
