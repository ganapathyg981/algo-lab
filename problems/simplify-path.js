/* Simplify Path: split at "/", keep folder names on a stack, ".." pops. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ path }, L) {
    if (path[0] !== '/') throw new Error('The path must start with "/".');
    if (!/^[A-Za-z0-9._/]+$/.test(path)) throw new Error('Use letters, digits, ".", "_" and "/" only.');
    const parts = path.split('/');
    while (parts.length && parts[parts.length - 1] === '') parts.pop();   /* Java's split drops trailing empty pieces */
    /* Python's split keeps them: they are drawn in Python mode, and skipped like every other empty piece */
    const drawn = L(parts, path.split('/')), extra = drawn.length - parts.length;

    const r = recorder(['Read the parts', 'Build the answer']);
    const stack = [];                 /* indices into parts */
    const state = {};                 /* index -> tone for parts already handled */
    const q = s => `<b>"${esc(s)}"</b>`;
    const shown = {};
    const repeat = kind => (shown[kind] = (shown[kind] || 0) + 1) > 2;

    const views = (i, o = {}) => [
      { type: 'array', label: 'parts: the path cut at every "/"', items: drawn.map(p => (p === '' ? '""' : p)), marks: { ...state, ...(o.marks || {}) },
        pointers: { part: i }, emptyText: '(no parts)' },
      { type: 'vars', items: [['path', path], ['part', i == null || i >= parts.length ? '–' : `"${parts[i]}"`], ['stack size', stack.length], ['result', o.result ?? '–']], hot: o.hot || [] },
      { type: 'array', kind: 'stack', label: 'stack: the folders on the way from the root to here', items: stack.map(k => parts[k]), marks: o.stackMarks || {}, emptyText: '(empty: at the root)' },
    ];

    r.step({
      phase: 0, lines: [2], views: views(null),
      html: `<p><b>Goal:</b> rewrite the file path <b>${esc(path)}</b> in its shortest standard form: one <code>/</code> between folder names, no <code>.</code> or <code>..</code>, and no <code>/</code> at the end.</p>`
        + `<p><b>The plan:</b> cut the path at every <code>/</code> and read the pieces in order. A folder name means "go into it", so push it on a <b>stack</b>, a pile where the last item put in is the first taken out. <code>..</code> means "go back up one folder", which is exactly a pop. <code>.</code> and empty pieces mean "stay here".</p>`,
    });
    r.step({
      phase: 0, lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>parts</code> is what <code>path.split("/")</code> returns: the text between the slashes. ${L('Two slashes in a row, or the slash at the very start, leave an empty piece', 'Two slashes in a row, or a slash at the very start or the very end, leave an empty piece')}, drawn as <code>""</code>. The pointer <code>part</code> marks the piece being read. The <b>stack</b>${L('', ' (in the Python code a plain list, with the top at its end)')} holds the folders entered so far, deepest on top, and the chips show the path, the current part, the stack size and the final <code>result</code>.</p>`,
    });

    let saidEmpty = false, saidDot = false, saidPush = false, saidPop = false;
    parts.forEach((part, i) => {
      if (part === '' || part === '.') {
        state[i] = 'dim';
        const kind = part === '' ? 'empty' : 'dot';
        const first = part === '' ? !saidEmpty : !saidDot;
        if (part === '') saidEmpty = true; else saidDot = true;
        r.step({
          phase: 0, routine: repeat(kind), recap: part === '' ? 'skipped an empty piece between two slashes' : 'skipped a "." (stay in this folder)',
          lines: [3, 4], views: views(i, { hot: ['part'] }),
          html: part === ''
            ? `<p>The part is ${q('')}, an empty piece${i === 0 ? ' (there is nothing before the first <code>/</code>)' : ' left by two slashes in a row'}. It names no folder, so skip it.${first ? ' <code>continue</code> jumps straight to the next part.' : ''}</p>`
            : `<p>The part is ${q('.')}, which means "this same folder". Nothing changes, so skip it.${first && !saidEmpty ? ' <code>continue</code> jumps straight to the next part.' : ''}</p>`,
        });
        return;
      }
      if (part === '..') {
        state[i] = 'dim';
        if (stack.length) {
          const gone = stack.pop();
          state[gone] = 'dim';
          const first = !saidPop;
          saidPop = true;
          r.step({
            phase: 0, lines: [3, 5, 6], views: views(i, { marks: { [i]: 'cur' }, hot: ['part', 'stack size'] }),
            html: `<p>The part is ${q('..')}, which means "go back up one folder". The folder entered last was ${q(parts[gone])}, on top of the stack, so pop it. ${stack.length ? `The top is ${q(parts[stack[stack.length - 1]])} again.` : 'The stack is empty: back at the root.'}</p>`
              + (first ? `<p>The two cancel each other, so both are faded in the top row: neither will appear in the answer.</p>` : ''),
          });
        } else {
          r.step({
            phase: 0, lines: [3, 5, 6], views: views(i, { marks: { [i]: 'cur' }, hot: ['part', 'stack size'] }),
            html: `<p>The part is ${q('..')}, "go back up one folder", but <span class="rd">the stack is empty</span>: this is already the root, and there is nothing above it. ${L('The check <code>!stack.isEmpty()</code> fails', 'The check <code>if stack</code> fails (an empty list counts as false)')}, so nothing is popped.</p>`,
          });
        }
        return;
      }
      stack.push(i);
      state[i] = 'path';
      const first = !saidPush;
      saidPush = true;
      const odd = /^\.+$/.test(part) || part.includes('.');
      r.step({
        phase: 0, lines: [3, 5, 7, 8], views: views(i, { marks: { [i]: 'cur' }, stackMarks: { [stack.length - 1]: 'cur' }, hot: ['part', 'stack size'] }),
        html: `<p>The part is ${q(part)}. ${odd ? `It contains dots, but only exactly <code>.</code> and <code>..</code> are special, so this is an ordinary name. ` : ''}It is a name: go into it by pushing it on the stack.</p>`
          + (first ? `<p>It stays purple in the top row while it waits on the stack. A later <code>..</code> may still remove it.</p>` : ''),
      });
    });

    for (let k = parts.length; k < drawn.length; k++) state[k] = 'dim';
    const tailNote = extra ? ` The last piece, the empty text after the final <code>/</code>, was skipped like the other empty pieces.` : '';
    const tern = L('<code>x ? a : b</code> means "if x is true use a, otherwise b"', '<code>a if x else b</code> means "use a if x is true, otherwise b"');
    const names = stack.map(k => parts[k]);
    const result = names.length ? '/' + names.join('/') : '/';
    const kept = {}, sm = {};
    stack.forEach((k, d) => { kept[k] = 'match'; sm[d] = 'match'; });
    if (names.length) {
      r.step({
        phase: 1, lines: [11, 12], views: views(null, { marks: kept, stackMarks: sm, result: '/' + names.join('/'), hot: ['result'] }),
        html: `<p>Every part is read.${tailNote} The stack holds the folders that survived, deepest on top. ${L('<code>StringBuilder</code> is a piece of text that can grow. The loop reads the stack from the top down and puts <code>"/" + name</code> at the <b>front</b> of the text each time (<code>insert(0, …)</code>), so the deepest folder ends up last.', '<code>sb</code> starts as an empty string. <code>reversed(stack)</code> reads the stack from the top down, and each turn puts <code>"/" + d</code> at the <b>front</b> of the text (<code>sb = "/" + d + sb</code>), so the deepest folder ends up last.')}</p><div class="calc">${names.slice().reverse().map((_, k) => '/' + names.slice(names.length - 1 - k).join('/')).map(esc).join('  →  ')}</div>`,
      });
    }
    r.step({
      phase: 1, lines: [13], views: views(null, { marks: kept, stackMarks: sm, result, hot: ['result'] }), done: true, answer: { label: 'Simplified', text: result },
      html: names.length
        ? `<p>The text is not empty, so return it: <span class="eq">${esc(result)}</span>. ${tern}.</p><p>It is correct because the stack always held exactly the folders between the root and the current place, so at the end it spells the shortest path there.</p>`
        : `<p>Every part is read and the stack is empty, so the path ends at the root.${tailNote} The text built from the stack has length 0, and ${tern}, so the code returns <span class="eq">/</span>.</p><p>It is correct because the stack always held exactly the folders between the root and the current place, and here there are none.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'simplify-path',
    category: 'Stack',
    title: 'Simplify Path',
    subtitle: 'Folder names push, ".." pops',
    goal: 'Rewrite a file path in its shortest form, with no ".", no ".." and no doubled or trailing slashes.',
    complexity: 'O(n) time · O(n) space',
    idea: 'Turn a Unix file path such as <code>/a/./b/../c/</code> into its shortest standard form. Editing the text in place is error-prone, because one <code>..</code> can cancel a folder written far to its left. A stack of folder names makes "go back up" a simple pop.',
    insight: `""  or  "."   <span class="k">→ skip</span>
".."          <span class="k">→ pop, if the stack is not empty</span>
a name        <span class="k">→ push</span>
answer        <span class="k">→ "/" + the stack from bottom to top, joined by "/"</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static String simplifyPath(String path) {',
        '    Deque<String> stack = new ArrayDeque<>();',
        '    for (String part : path.split("/")) {',
        '        if (part.equals("") || part.equals(".")) continue;',
        '        if (part.equals("..")) {',
        '            if (!stack.isEmpty()) stack.pop();',
        '        } else {',
        '            stack.push(part);',
        '        }',
        '    }',
        '    StringBuilder sb = new StringBuilder();',
        '    for (String dir : stack) sb.insert(0, "/" + dir);',
        '    return sb.length() == 0 ? "/" : sb.toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'path', label: 'path (up to 28 characters)', type: 'text', max: 28, min: 1, value: '/home//foo/./bar/../baz/' },
    ],
    presets: [
      { label: 'typical', values: { path: '/home//foo/./bar/../baz/' } },
      { label: 'back up twice', values: { path: '/a/./b/../../c/' } },
      { label: 'above the root', values: { path: '/../' } },
      { label: 'names with dots', values: { path: '/.../a/..b/../c.txt' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the part being read, or the name just pushed' },
      { tone: 'match', label: 'accepted: a folder that is part of the answer' },
      { tone: 'path', label: 'kept aside: a folder name waiting on the stack' },
      { tone: 'dim', label: 'ruled out: skipped pieces, and folders cancelled by ".."' },
    ],
    answerHint: 'The answer is built from the stack after the last part.',
    openAt: 4,
    build,
  });
})();
