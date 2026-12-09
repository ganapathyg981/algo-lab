/* Range Module: a segment tree over the number line. Every node stores one flag, "is my whole span tracked?",
   plus a lazy note for its children. Nodes are created only when an operation has to look below a node.
   The picture uses the line 0..8 so the whole tree fits; the code uses 0..1,000,000,000. */
(function () {
  const { recorder, both } = AlgoLab;
  const N = 8;                                    /* the picture's number line is [0, 8): 8 unit boxes, so the whole tree fits the pane */

  const CODE = [
    'class RangeModule {',
    '    static final int MAX = 1_000_000_000;',
    '    class Node {',
    '        Node left, right;  // made only when needed',
    '        boolean all;       // is my whole span tracked?',
    '        int lazy;          // note for my children:',
    '    }                      // 1 track all, -1 untrack all, 0 none',
    '    Node root = new Node();',
    '    void addRange(int left, int right) {',
    '        update(root, 0, MAX, left, right, true);',
    '    }',
    '    void removeRange(int left, int right) {',
    '        update(root, 0, MAX, left, right, false);',
    '    }',
    '    boolean queryRange(int left, int right) {',
    '        return query(root, 0, MAX, left, right);',
    '    }',
    '    // node covers [lo, hi); the request is [l, r)',
    '    void update(Node node, int lo, int hi,',
    '                int l, int r, boolean val) {',
    '        if (r <= lo || hi <= l) return;           // outside',
    '        if (l <= lo && hi <= r) {                 // fully inside',
    '            node.all = val;',
    '            node.lazy = val ? 1 : -1;',
    '            return;',
    '        }',
    '        pushDown(node);',
    '        int mid = lo + (hi - lo) / 2;',
    '        update(node.left, lo, mid, l, r, val);',
    '        update(node.right, mid, hi, l, r, val);',
    '        node.all = node.left.all && node.right.all;',
    '    }',
    '    boolean query(Node node, int lo, int hi, int l, int r) {',
    '        if (r <= lo || hi <= l) return true;      // outside',
    '        if (l <= lo && hi <= r) return node.all;  // fully inside',
    '        pushDown(node);',
    '        int mid = lo + (hi - lo) / 2;',
    '        return query(node.left, lo, mid, l, r)',
    '            && query(node.right, mid, hi, l, r);',
    '    }',
    '    void pushDown(Node node) {',
    '        if (node.left == null) node.left = new Node();',
    '        if (node.right == null) node.right = new Node();',
    '        if (node.lazy == 0) return;',
    '        node.left.all = node.right.all = node.lazy == 1;',
    '        node.left.lazy = node.right.lazy = node.lazy;',
    '        node.lazy = 0;',
    '    }',
    '}',
  ];

  function build({ ops }, L) {
    const AND = L('&&', 'and'), PD = L('pushDown', 'push_down');
    const fn = kind => L(kind + 'Range', kind + '_range');      /* addRange / add_range ... */
    const B = v => L(String(v), v ? 'True' : 'False');          /* a boolean as the code in use prints it */
    const TR = B(true), FA = B(false);
    if (!Array.isArray(ops) || !ops.length || ops.length > 6) throw new Error('Give 1 to 6 operations.');
    ops.forEach(o => {
      const [kind, l, rt] = Array.isArray(o) ? o : [];
      if (!['add', 'remove', 'query'].includes(kind)) throw new Error('Each operation must be add, remove or query.');
      if (!Number.isInteger(l) || !Number.isInteger(rt)) throw new Error(`${kind}: left and right must be whole numbers.`);
      if (!(l >= 0 && l < rt && rt <= N)) throw new Error(`${kind}: the range needs 0 <= left < right <= ${N}.`);
    });

    /* fixed shape of the full tree, so the picture never jumps; S[id].made says whether the code has created the node */
    const T = {}, S = {};
    (function shape(id, lo, hi, parent) {
      T[id] = { id, lo, hi, parent };
      S[id] = { made: id === 1, all: false, lazy: 0 };
      if (hi - lo === 1) return;
      const mid = lo + Math.floor((hi - lo) / 2);
      T[id].left = 2 * id; T[id].right = 2 * id + 1;
      shape(2 * id, lo, mid, id); shape(2 * id + 1, mid, hi, id);
    })(1, 0, N, 0);
    const ids = Object.keys(T).map(Number);
    const leaf = id => T[id].left == null;
    const sp = id => `[${T[id].lo}, ${T[id].hi})`;
    const rg = (l, rt) => `[${l}, ${rt})`;
    const word = v => (v ? 'all' : 'none');
    const lazyWord = z => (z === 1 ? 'all' : 'none');

    /* what a node's stored flag says about its own span: all / none / mix (ignores notes waiting above it) */
    const cov = id => {
      const s = S[id];
      if (!s.made) return null;
      if (s.all) return 'all';
      if (s.lazy !== 0 || leaf(id) || !S[T[id].left].made) return 'none';
      return cov(T[id].left) === 'none' && cov(T[id].right) === 'none' ? 'none' : 'mix';
    };
    /* what the whole tree means: a note on a node overrules everything below it */
    const line = () => {
      const out = new Array(N).fill(false);
      (function walk(id) {
        const s = S[id];
        if (!s.made) return;
        if (s.lazy !== 0 || leaf(id) || !S[T[id].left].made) { for (let c = T[id].lo; c < T[id].hi; c++) out[c] = s.all; return; }
        walk(T[id].left); walk(T[id].right);
      })(1);
      return out;
    };
    const stale = id => { for (let p = T[id].parent; p; p = T[p].parent) if (S[p].lazy !== 0) return true; return false; };
    const tracked = () => {
      const ln = line(), out = [];
      for (let c = 0; c < N; c++) if (ln[c]) { let e = c; while (e < N && ln[e]) e++; out.push(rg(c, e)); c = e; }
      return out.length ? out.join(', ') : 'nothing';
    };
    const madeCount = () => ids.filter(id => S[id].made).length;

    /* the code's pushDown: make the two children if missing, then hand a waiting note to them */
    const push = id => {
      const a = T[id].left, b = T[id].right, info = { made: false, note: S[id].lazy };
      if (!S[a].made) { S[a].made = S[b].made = true; info.made = true; }
      if (S[id].lazy !== 0) {
        S[a].all = S[b].all = S[id].lazy === 1;
        S[a].lazy = S[b].lazy = S[id].lazy;
        S[id].lazy = 0;
      }
      return info;
    };
    const pushLines = info => [...(info.made ? [42, 43] : []), ...(info.note ? [45, 46, 47] : [])];
    const pushText = (id, info) => {
      const kids = `${sp(T[id].left)} and ${sp(T[id].right)}`;
      let h = '';
      if (info.made) h += `<p><code>${PD}</code> first: the children ${kids} do not exist yet, so they are created now. A new node starts as <b>none</b> with no note.</p>`;
      if (info.note) h += `<p>${info.made ? 'Then the' : `<code>${PD}</code> first: this node carries a`} waiting note <b>▼${lazyWord(info.note)}</b>${info.made ? ' on this node' : ''}. Someone now needs to look below, so the note is handed down: both children ${kids} become <b>${lazyWord(info.note)}</b> and ${leaf(T[id].left) ? 'the note is erased here' : 'each carries the note for its own children; it is erased here'}.</p>`;
      return h;
    };

    const r = recorder(['Run the operations']);
    let marks = {}, edgeMarks = {};
    const results = ops.filter(o => o[0] === 'query').map(() => null);
    const answer = () => (results.some(v => v != null) ? { label: `${fn('query')} answers`, slots: results.map(v => (v == null ? null : B(v))) } : undefined);
    const shown = {};
    const repeat = (kind, keep = 2) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const said = {};
    const once = key => (said[key] ? false : (said[key] = true));

    /* o.req = [l, r) asked for, o.cells = tone per box of the line, o.marks = extra node tones for this step only */
    const views = (o = {}) => {
      const ln = line(), nMarks = {}, notes = {};
      if (o.req) for (let c = o.req[0]; c < o.req[1]; c++) nMarks[c] = 'cur';
      Object.assign(nMarks, o.cells || {});
      ids.forEach(id => {
        const s = S[id];
        notes[id] = `[${T[id].lo},${T[id].hi})` + (!s.made ? '' : stale(id) ? ' old' : s.lazy !== 0 && !leaf(id) ? ` ▼${lazyWord(s.lazy)}` : '');
      });
      return [
        { type: 'array', label: `number line 0..${N}: box i is the stretch from i up to i + 1 · ■ = tracked`, items: ln.map(v => (v ? '■' : '·')),
          marks: nMarks, window: o.req ? [o.req[0], o.req[1] - 1] : undefined, showIndex: true },
        { type: 'tree', wide: true, root: 1,
          label: 'segment tree: all / none / mix = how much of the node\'s span is tracked · text under it = its span, ▼ = a lazy note, old = overruled by a note above · a dot = node not created yet',
          nodes: ids.map(id => ({ id, label: cov(id) || '·', left: T[id].left, right: T[id].right })),
          marks: { ...marks, ...(o.marks || {}) }, edgeMarks, notes },
        { type: 'vars', items: { op: o.op || '–', node: o.node != null ? sp(o.node) : '–', mid: o.mid ?? '–', 'nodes created': madeCount() }, hot: o.hot || [] },
      ];
    };

    const count = k => ops.filter(o => o[0] === k).length;
    r.step({
      lines: [1, 8], views: views(),
      html: `<p><b>Goal:</b> keep track of stretches of the number line. <code>${fn('add')}</code> starts tracking a stretch, <code>${fn('remove')}</code> stops tracking one, and <code>${fn('query')}</code> asks "is <b>every</b> point of this stretch tracked right now?". This run does ${ops.length} operation${ops.length > 1 ? 's' : ''}: ${count('add')} add, ${count('remove')} remove, ${count('query')} query.</p>`
        + `<p><b>The plan:</b> build a <b>segment tree</b> over the line. The top node stands for the whole line and each node below for half of its parent. A node only remembers whether its <b>whole</b> span is tracked, so a long stretch is handled by a few big nodes instead of point by point.</p>`,
    });
    r.step({
      lines: [3, 4, 5, 6, 8], views: views(),
      html: `<p><b>Reading the picture:</b> the top row is the number line, here 0 to ${N}; box <code>i</code> is the stretch from <code>i</code> up to <code>i + 1</code>, and ■ means tracked. A range <code>[left, right)</code> includes <code>left</code> and stops just before <code>right</code>. Below is the tree: the text under a node is its span, the word inside says how much of it is tracked (<b>all</b>, <b>none</b>, or <b>mix</b> for some), and a dot is a node the code has not created yet. The chips show the operation, the <code>node</code> being visited, its split point <code>mid</code>, and how many nodes exist.</p>`
        + `<p>The real line runs to 1,000,000,000, far too long to build every node, so the code creates a node only when an operation has to look below its parent. Only the root exists at the start.</p>`,
    });

    let qi = 0;
    ops.forEach(([kind, Lt, Rt]) => {
      marks = {}; edgeMarks = {};
      const req = [Lt, Rt], asked = rg(Lt, Rt);
      const where = id => {
        const { lo, hi } = T[id];
        return `r &lt;= lo → ${Rt} &lt;= ${lo} ${Rt <= lo ? '✓' : '✗'},  hi &lt;= l → ${hi} &lt;= ${Lt} ${hi <= Lt ? '✓' : '✗'}`;
      };
      const outside = id => (T[id].hi <= Lt ? `it ends at ${T[id].hi}, and the request starts at ${Lt}` : `it starts at ${T[id].lo}, and the request ends at ${Rt}`);

      if (kind !== 'query') {
        const val = kind === 'add', op = `${fn(kind)}(${Lt}, ${Rt})`, K = val ? 'a' : 'd';
        const before = madeCount();
        let visited = 0;
        const whole = [];
        r.step({
          lines: val ? [9, 10] : [12, 13], answer: answer(), views: views({ op, req, hot: ['op'] }),
          html: `<p><b><code>${op}</code>:</b> ${val ? 'start' : 'stop'} tracking ${asked} (blue). Both add and remove run the same method, <code>update</code>, with <code>val = ${B(val)}</code>.</p>`
            + (once('update') ? `<p><code>update</code> starts at the root and asks one question at every node: how does this node's span lie compared with ${asked}? <b>Outside</b>: leave it alone. <b>Fully inside</b>: write the answer on this one node and stop. <b>Partly inside</b>: split and ask both children.</p>`
              : `<p>Same three cases at every node: outside is left alone, fully inside is written whole, partly inside asks both children.</p>`),
        });
        (function upd(id) {
          const { lo, hi } = T[id];
          visited++;
          if (Rt <= lo || hi <= Lt) {
            marks[id] = 'dim';
            r.step({
              lines: [21], routine: repeat('u-out'), recap: `${sp(id)} is outside ${asked}: left alone`, answer: answer(),
              views: views({ op, req, node: id, hot: ['node'] }),
              html: `<p>Node ${sp(id)} lies <b>entirely outside</b> ${asked}: ${outside(id)}.</p><div class="calc">${where(id)}</div><p>Nothing in it changes, so return at once. Nothing below it is visited.</p>`,
            });
            return;
          }
          if (Lt <= lo && hi <= Rt) {
            const was = cov(id), kidsMade = !leaf(id) && S[T[id].left].made;
            S[id].all = val; S[id].lazy = val ? 1 : -1;
            marks[id] = 'match';
            whole.push(id);
            const first = once('lazy');
            r.step({
              lines: [22, 23, 24, 25], routine: !first && repeat('u-in-' + K + (kidsMade ? 'k' : '')), recap: `${sp(id)} is fully inside ${asked}: set to ${word(val)}${leaf(id) ? '' : `, note ▼${word(val)} left`}`, answer: answer(),
              views: views({ op, req, node: id, hot: ['node'] }),
              html: `<p>Node ${sp(id)} lies <b>entirely inside</b> ${asked}, so every point of it gets the same answer.</p>`
                + `<div class="calc">node.all = <b>${B(val)}</b> (was ${was}),  node.lazy = <b>${val ? 1 : -1}</b></div>`
                + (leaf(id) ? `<p><span class="eq">Written.</span> This node is a single box with nothing below it, so its note will never be needed and the picture does not show one.</p>`
                  : `<p><span class="eq">Stop here.</span> The ${hi - lo} boxes below are not visited. Instead the node keeps a <b>lazy note</b> (▼${word(val)})${first ? `: a reminder that says "everything below me is ${val ? 'tracked' : 'untracked'}". It is pushed down to the children only when a later operation needs to look below this node. Being lazy like this is what keeps every operation short.` : `, to be pushed down only if someone later looks below.`}`
                    + (kidsMade ? ` The nodes already below it now hold old values (marked <b>old</b>): the note overrules them until it is pushed down.` : ` Its children ${first ? 'do not even exist yet' : 'are still not created'}.`) + `</p>`),
            });
            return;
          }
          const info = push(id), mid = lo + Math.floor((hi - lo) / 2);
          marks[id] = 'path';
          const firstPush = info.note && once('push'), firstMade = info.made && once('made');
          r.step({
            lines: [27, ...pushLines(info), 28, 29, 30],
            routine: !firstPush && !firstMade && repeat('u-part' + (info.note ? 'n' : '')), answer: answer(),
            recap: `${sp(id)} is partly inside ${asked}: ${info.made ? 'children created, ' : ''}${info.note ? `note ▼${lazyWord(info.note)} pushed down, ` : ''}asked ${sp(T[id].left)} and ${sp(T[id].right)}`,
            views: views({ op, req, node: id, mid, marks: { [id]: 'cur' }, hot: ['node', 'mid'] }),
            html: `<p>Node ${sp(id)} is only <b>partly inside</b> ${asked}: some of its boxes are asked for and some are not. One flag for the whole node cannot say that, so the work moves to its children.</p>`
              + pushText(id, info)
              + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>  →  left child ${sp(T[id].left)}, right child ${sp(T[id].right)}</div>`
              + `<p>This node waits (purple) while <code>update</code> calls itself on each child.</p>`,
          });
          upd(T[id].left); upd(T[id].right);
          const a = S[T[id].left].all, b = S[T[id].right].all;
          S[id].all = a && b;
          marks[id] = 'done';
          r.step({
            lines: [31], routine: repeat('u-join'), recap: `rebuilt ${sp(id)}: ${B(a)} ${AND} ${B(b)} = ${B(a && b)}`, answer: answer(),
            views: views({ op, req, node: id, marks: { [id]: 'cur', [T[id].left]: 'read', [T[id].right]: 'read' }, hot: ['node'] }),
            html: `<p>Back at node ${sp(id)}. Its children may have changed, so its own flag is rebuilt from theirs (amber): a span is fully tracked only when <b>both</b> halves are fully tracked.</p>`
              + `<div class="calc">node.all = left.all ${AND} right.all = ${B(a)} ${AND} ${B(b)} = <b>${B(a && b)}</b></div>`
              + `<p>The node now reads <b>${cov(id)}</b>${cov(id) === 'mix' ? ': part of its span is tracked and part is not. The code stores that as <code>all = ' + FA + '</code>' : ''}.</p>`,
          });
        })(1);
        const grew = madeCount() - before;
        r.step({
          lines: val ? [10] : [13], answer: answer(), views: views({ op, req, hot: ['nodes created'] }),
          html: `<p><span class="eq"><code>${op}</code> is finished.</span> Tracked now: ${tracked()}.</p>`
            + `<p>${whole.length === 1 ? `One node, ${sp(whole[0])}, was written whole` : `${whole.length} nodes were written whole (green): ${whole.map(sp).join(', ')}`}. Only ${visited} node${visited === 1 ? ' was' : 's were'} visited${grew ? ` and ${grew} new one${grew === 1 ? ' was' : 's were'} created` : ''}; the full tree for this line would have ${ids.length}. On the real line of a billion points an operation still visits only about 30 levels of nodes.</p>`,
        });
        return;
      }

      /* queryRange */
      const op = `${fn('query')}(${Lt}, ${Rt})`, me = qi++;
      let visited = 0, culprit = null;
      r.step({
        lines: [15, 16], answer: answer(), views: views({ op, req, hot: ['op'] }),
        html: `<p><b><code>${op}</code>:</b> is every point of ${asked} (blue) tracked?</p>`
          + (once('query') ? `<p><code>query</code> walks the tree with the same three cases. A node <b>outside</b> ${asked} has no say and answers ${TR}. A node <b>fully inside</b> answers with its own flag <code>all</code>, without looking below. A node <b>partly inside</b> asks both children and joins their answers with ${L('<code>&&</code> (and)', '<code>and</code>')}: one ${FA} anywhere makes the whole answer ${FA}.</p>`
            : `<p>Outside nodes answer ${TR}, a fully inside node answers with its flag, a partly inside node asks both children and joins them with <code>${AND}</code>.</p>`),
      });
      const res = (function q(id) {
        const { lo, hi } = T[id];
        visited++;
        if (Rt <= lo || hi <= Lt) {
          marks[id] = 'dim';
          r.step({
            lines: [34], routine: repeat('q-out'), recap: `${sp(id)} is outside ${asked}: answers ${TR}`, answer: answer(),
            views: views({ op, req, node: id, hot: ['node'] }),
            html: `<p>Node ${sp(id)} lies <b>entirely outside</b> ${asked}: ${outside(id)}.</p><div class="calc">${where(id)}</div><p>Nobody asked about its points, so it answers <b>${TR}</b>, the value that never spoils an <code>${AND}</code>. Nothing below it is visited.</p>`,
          });
          return true;
        }
        if (Lt <= lo && hi <= Rt) {
          const ok = S[id].all;
          marks[id] = ok ? 'match' : 'bad';
          if (!ok) culprit = id;
          r.step({
            lines: [35], answer: answer(), views: views({ op, req, node: id, hot: ['node'] }),
            html: `<p>Node ${sp(id)} lies <b>entirely inside</b> ${asked}, so its flag answers for its whole span.</p>`
              + (ok ? `<p><span class="eq">It reads all: return ${TR}.</span> ${leaf(id) ? 'It is a single box.' : `The ${hi - lo} boxes below it are never looked at.`}</p>`
                : `<p><span class="no">It reads ${cov(id)}, so <code>all</code> is ${FA}: return ${FA}.</span> ${leaf(id) ? `Box ${lo} is not tracked.` : 'Some point of its span is not tracked, and that is enough to fail the query.'}</p>`),
          });
          return ok;
        }
        const info = push(id), mid = lo + Math.floor((hi - lo) / 2);
        marks[id] = 'path';
        const firstPush = info.note && once('push'), firstMade = info.made && once('made'), firstQPush = info.note && once('qpush');
        r.step({
          lines: [36, ...pushLines(info), 37, 38],
          routine: !firstPush && !firstMade && !firstQPush && repeat('q-part' + (info.note ? 'n' : '')), answer: answer(),
          recap: `${sp(id)} is partly inside ${asked}: ${info.made ? 'children created, ' : ''}${info.note ? `note ▼${lazyWord(info.note)} pushed down, ` : ''}asked ${sp(T[id].left)}`,
          views: views({ op, req, node: id, mid, marks: { [id]: 'cur' }, hot: ['node', 'mid'] }),
          html: `<p>Node ${sp(id)} is only <b>partly inside</b> ${asked}. Its flag (${cov(id)}) speaks for its whole span, including boxes nobody asked about, so it cannot be used. Look below.</p>`
            + pushText(id, info)
            + (firstQPush ? `<p>Even a query pushes notes down: the children must hold correct flags before they are read.</p>` : '')
            + `<div class="calc">${L(`mid = ${lo} + (${hi} - ${lo}) / 2`, `mid = (${lo} + ${hi}) // 2`)} = <b>${mid}</b>  →  ask ${sp(T[id].left)} first, then ${sp(T[id].right)}</div>`,
        });
        const a = q(T[id].left);
        if (!a) {
          marks[id] = 'done';
          const firstCut = once('cut');
          r.step({
            lines: [38, 39], routine: !firstCut, recap: `${sp(id)} passed up ${FA} without asking ${sp(T[id].right)}`, answer: answer(),
            views: views({ op, req, node: id, marks: { [id]: 'cur' }, hot: ['node'] }),
            html: `<p>Back at node ${sp(id)}: its left half ${sp(T[id].left)} answered <b>${FA}</b>.</p><div class="calc">${FA} ${AND} (anything) = <b>${FA}</b></div>`
              + `<p><span class="no">The answer is already decided</span>, so ${L('Java', 'Python')} does not run the right side of <code>${AND}</code>: ${sp(T[id].right)} is never visited. ${id === 1 ? `The root returns ${FA}.` : `This node passes ${FA} up to its caller.`}</p>`,
          });
          return false;
        }
        const b = q(T[id].right);
        marks[id] = 'done';
        r.step({
          lines: [38, 39], routine: repeat('q-join'), recap: `${sp(id)} passed up ${TR} ${AND} ${B(b)} = ${B(b)}`, answer: answer(),
          views: views({ op, req, node: id, marks: { [id]: 'cur' }, hot: ['node'] }),
          html: `<p>Node ${sp(id)} has both answers back: ${TR} from ${sp(T[id].left)} and ${B(b)} from ${sp(T[id].right)}.</p><div class="calc">${TR} ${AND} ${B(b)} = <b>${B(b)}</b></div><p>${id === 1 ? `The root returns ${B(b)}.` : `It passes ${B(b)} up to its caller.`}</p>`,
        });
        return b;
      })(1);
      results[me] = res;
      const ln = line(), cells = {}, gaps = [];
      for (let c = Lt; c < Rt; c++) { cells[c] = ln[c] ? 'match' : 'bad'; if (!ln[c]) gaps.push(c); }
      r.step({
        lines: [16], answer: answer(), views: views({ op, req, cells, hot: ['op'] }),
        html: (res ? `<p><span class="eq"><code>${op}</code> = ${TR}.</span> Every box of ${asked} is tracked (green on the line).` : `<p><span class="no"><code>${op}</code> = ${FA}.</span> Node ${sp(culprit)} (red) is inside the request and not fully tracked. On the line, box${gaps.length > 1 ? 'es' : ''} ${gaps.join(', ')} of the request ${gaps.length > 1 ? 'are' : 'is'} not tracked (red).`)
          + ` Only ${visited} node${visited === 1 ? ' was' : 's were'} visited.</p>`,
      });
    });

    marks = {}; edgeMarks = {};
    r.step({
      lines: [1, 8], done: true, views: views({ op: 'done' }),
      answer: { label: `${fn('query')} answers`, text: results.length ? results.map(B).join(', ') : '(no queries)' },
      html: `<p><span class="eq">All ${ops.length} operation${ops.length > 1 ? 's are' : ' is'} finished${results.length ? `; the queries returned ${results.map(B).join(', ')}` : ''}.</span> Still tracked: ${tracked()}. The tree needed ${madeCount()} of its ${ids.length} possible nodes.</p>`
        + `<p>This is correct because of two rules that always hold. A node with a note speaks for everything below it, and the note is pushed down before anyone reads or writes below. A node without a note equals <code>left.all ${AND} right.all</code>, rebuilt after every change below it. So the flag of any node a query reads is always true to the line.</p>`,
    });
    return r.finish();
  }

  const insight = (pd, and, yes) => `<span class="k">node covers [lo, hi), children [lo, mid) and [mid, hi)</span>
update: outside → skip · inside → set all, leave note, stop
        partly → ${pd}, ask both children, rebuild
node.all = left.all ${and} right.all
query:  outside → ${yes} · inside → node.all · partly → left ${and} right
<span class="k">${pd}: make missing children, hand them the note, erase it</span>`;

  AlgoLab.register({
    id: 'range-module',
    category: 'Segment Trees',
    title: 'Range Module',
    subtitle: 'Segment tree with lazy notes: write one node, push down later',
    goal: 'Track stretches of the number line: add one, remove one, and ask whether every point of a stretch is tracked.',
    complexity: 'O(log M) per operation · M = length of the line',
    idea: 'Track half-open ranges <code>[left, right)</code> with add, remove and query. Marking every point one by one is far too slow: one range can hold a billion points. A <b>segment tree</b> cuts the line in halves again and again, and each node stores one flag: is my whole span tracked? An add or remove writes that flag on the few big nodes that lie fully inside the range and leaves a <b>lazy note</b> there ("everything below me is tracked / untracked"), pushed down to the children only when a later operation must look below. The line is far too long to build every node up front, so nodes are created only when first needed.',
    insight: both(insight('pushDown', '&&', 'true'), insight('push_down', 'and', 'True')),
    code: { lang: 'Java', lines: CODE },
    presets: [
      { label: 'classic: add, remove, three queries', values: { ops: [['add', 2, 7], ['remove', 4, 5], ['query', 2, 4], ['query', 3, 5], ['query', 5, 6]] } },
      { label: 'two added ranges join', values: { ops: [['add', 1, 3], ['add', 3, 6], ['query', 2, 5], ['query', 5, 7]] } },
      { label: 'whole line, cut a hole, refill part', values: { ops: [['add', 0, 8], ['remove', 2, 6], ['add', 3, 4], ['query', 3, 4], ['query', 2, 4]] } },
      { label: 'empty module', values: { ops: [['query', 3, 5], ['remove', 1, 4], ['add', 3, 5], ['query', 3, 5]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the node being visited, the boxes of the requested range' },
      { tone: 'read', label: 'looked at: the two children whose flags rebuild their parent' },
      { tone: 'match', label: 'accepted: a node fully inside the range, written whole (update) or answering true (query)' },
      { tone: 'bad', label: 'rejected: a node or box inside the query that is not fully tracked' },
      { tone: 'path', label: 'kept aside: a node waiting for its children' },
      { tone: 'done', label: 'finished: a node that rebuilt its flag or passed its answer up' },
      { tone: 'dim', label: 'ruled out: a node entirely outside the range' },
      { label: '▼all / ▼none = lazy note waiting on a node · old = value overruled by a note above · dot = not created' },
    ],
    answerHint: both('true or false per queryRange call', 'True or False per query_range call'),
    openAt: 21,
    build,
  });
})();
