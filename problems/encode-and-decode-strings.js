/* Encode and Decode Strings: write each string as <length>#<string>; decode by reading the length, then jumping that many characters. */
(function () {
  const { recorder, esc, both } = AlgoLab;

  function build({ strs }, L) {
    if (!Array.isArray(strs) || strs.some(s => typeof s !== 'string')) throw new Error('strs must be a list of strings.');
    if (strs.reduce((t, s) => t + s.length + String(s.length).length + 1, 0) > 14) throw new Error('Keep the encoded text at 14 characters or fewer, so it fits on one line.');

    const r = recorder(['Encode: join the list into one string', 'Decode: split it back']);
    let enc = '';                                   /* the encoded string, growing during phase 0 */
    const pieces = [];                              /* Python: encode collects one piece per string in the list sb and joins them at the end */
    let decoding = false;
    const LEN = L('len', 'length');
    const res = [];
    const shown = {};
    const repeat = (kind, keep) => (shown[kind] = (shown[kind] || 0) + 1) > keep;
    const q = s => `"${esc(s)}"`;
    const list = a => '[' + a.map(s => `"${s}"`).join(', ') + ']';
    const kindOf = s => (s === '' ? 'empty' : /[#0-9]/.test(s) ? 'tricky' : s.length > 9 ? 'long' : 'plain');

    /* o: strMarks, encMarks, resMarks, i, j, window, len, hot */
    const views = (o = {}) => [
      { type: 'array', label: 'strs: the list to send', items: strs.map(s => `"${s}"`), marks: o.strMarks || {}, emptyText: '(empty list)' },
      L.py && !decoding
        ? { type: 'array', label: 'sb: the list of pieces, joined into one string at the end', items: pieces.map(s => `"${s}"`), marks: o.pieceMarks || {}, emptyText: '(empty list)' }
        : { type: 'array', label: L('encoded: one string, one character per cell', 'text: the encoded string, one character per cell'), items: enc.split(''), marks: o.encMarks || {},
          pointers: { i: o.i ?? null, j: o.j ?? null }, window: o.window, emptyText: '(empty string)' },
      { type: 'array', label: 'res: the list rebuilt by decode', items: res.map(s => `"${s}"`), marks: o.resMarks || {}, emptyText: '(nothing decoded yet)' },
      { type: 'vars', items: { i: o.i ?? '–', j: o.j ?? '–', [LEN]: o.len ?? '–' }, hot: o.hot || [] },
    ];
    const range = (a, b, tone) => { const m = {}; for (let x = a; x <= b; x++) m[x] = tone; return m; };

    r.step({
      phase: 0, lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> turn the list ${esc(list(strs))} into <b>one</b> string that can be sent over a network, and then turn that one string back into exactly the same list.</p>`
        + `<p><b>The plan:</b> gluing the strings together with a separator such as a comma breaks as soon as a string itself contains that separator. The trick: before each string write its <b>length</b> and a <code>#</code>. The reader then knows how many characters to take and never has to search inside the string.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> <code>strs</code> is the input list. ${L('<code>encoded</code> is the single string that <code>encode</code> builds, shown one character per cell with positions (indices) counted from 0.', '<code>sb</code> is the list of pieces that <code>encode</code> builds, one piece per string. Joined together they make the single string that <code>decode</code> receives as <code>text</code>. From then on the middle row shows <code>text</code>, one character per cell with positions (indices) counted from 0.')} <code>res</code> is the list that <code>decode</code> rebuilds from it. During decoding, <code>i</code> marks where the next piece starts, <code>j</code> walks forward to find the <code>#</code>, <code>${LEN}</code> is the length read between them, and the shaded band is the piece being read.</p>`,
    });

    /* Phase 0: encode */
    strs.forEach((s, idx) => {
      const from = enc.length, kind = kindOf(s);
      const lenStr = String(s.length);
      enc += lenStr + '#' + s;
      pieces.push(lenStr + '#' + s);
      const firstOfKind = !shown['e-' + kind + '-seen'];
      shown['e-' + kind + '-seen'] = true;
      const routine = kind !== 'tricky' && repeat('enc', 2) && !firstOfKind;
      r.step({
        phase: 0, lines: [3, 4], routine, recap: `appended ${lenStr}#${s} for "${s}"`,
        views: views({ strMarks: { ...range(0, idx - 1, 'done'), [idx]: 'cur' }, encMarks: { ...range(0, from - 1, 'done'), ...range(from, enc.length - 1, 'cur') }, pieceMarks: { ...range(0, idx - 1, 'done'), [idx]: 'cur' } }),
        html: (idx === 0
          ? L(`<p><code>StringBuilder</code> is a string that can grow: <code>append</code> adds text to its end. <code>for (String s : strs)</code> means "do this once for every string <code>s</code> in the list". The first string is ${q(s)}, which has ${s.length} character${s.length === 1 ? '' : 's'}. Append three things: its length, a <code>#</code>, and the string itself.</p>`,
            `<p>A Python string cannot grow in place, so <code>sb</code> is a list of pieces: <code>append</code> adds a piece to its end, and <code>"".join(sb)</code> glues all the pieces into one string at the end. <code>for s in strs</code> means "do this once for every string <code>s</code> in the list". The first string is ${q(s)}, which has ${s.length} character${s.length === 1 ? '' : 's'}. Build one piece from three things: its length (<code>str(len(s))</code> writes the number as text), a <code>#</code>, and the string itself. Then append the piece.</p>`)
          : `<p>Next string: ${q(s)}, ${s.length} character${s.length === 1 ? '' : 's'}. ${L('Append its length, a <code>#</code>, and the string itself.', 'Append one piece: its length, a <code>#</code>, and the string itself.')}</p>`)
          + L(`<div class="calc">append ${esc(lenStr)}, then #, then ${q(s)}   →   <b>${esc(lenStr + '#' + s)}</b></div>`,
            `<div class="calc">sb.append("${esc(lenStr)}" + "#" + ${q(s)})   →   <b>"${esc(lenStr + '#' + s)}"</b></div>`)
          + (kind === 'empty' && firstOfKind ? `<p>An empty string still leaves a mark, <code>0#</code>, so it will not be lost.</p>` : '')
          + (kind === 'tricky' && firstOfKind ? `<p>This string contains a <code>#</code> or a digit of its own. Nothing special is done for that; watch how decoding copes with it.</p>` : '')
          + (kind === 'long' && firstOfKind ? `<p>The length ${s.length} takes two digits. That is why a <code>#</code> follows the length: it shows where the number ends.</p>` : ''),
      });
    });

    const n = enc.length;
    decoding = true;
    r.step({
      phase: 1, lines: [9, 10, 11], views: views({ i: 0, hot: ['i'] }),
      html: `<p>${L('<code>encode</code> returns', '<code>encode</code> joins its pieces with <code>"".join(sb)</code> and returns')} <b>${q(enc)}</b>. That one string is all that <code>decode</code> receives${L('', ', under the name <code>text</code>')}; it has never seen the list.</p>`
        + `<p><code>decode</code> starts with an empty list <code>res</code> and <code>i = 0</code>: the start of the first piece.${n === 0 ? '' : ` Every piece looks the same: digits, a <code>#</code>, then exactly that many characters.`}</p>`,
    });

    /* Phase 1: decode */
    let i = 0, chunk = 0;
    while (i < n) {
      let j = i;
      while (enc[j] !== '#') j++;
      const len = parseInt(enc.slice(i, j), 10);
      const word = enc.slice(j + 1, j + 1 + len);
      const kind = kindOf(word);
      const firstOfKind = !shown['d-' + kind + '-seen'];
      shown['d-' + kind + '-seen'] = true;
      const routine = kind !== 'tricky' && repeat('dec', 2) && !firstOfKind;
      const past = range(0, i - 1, 'done');
      const resDone = () => range(0, res.length - 1, 'done');

      r.step({
        phase: 1, lines: [12, 13, 14, 15], routine, recap: `read the length ${len} at index ${i}${j - i > 1 ? '..' + (j - 1) : ''}`,
        views: views({ i, j, len, window: [i, j], encMarks: { ...past, ...range(i, j, 'read') }, resMarks: resDone(), hot: ['j', LEN] }),
        html: (chunk === 0
          ? `<p>A piece starts at <code>i = ${i}</code>. Put <code>j</code> there too and move it right, one cell at a time, until it stands on a <code>#</code>: that happens at index ${j}. <code>${L('charAt(j)', 'text[j]')}</code> is the character at position <code>j</code>. The characters from <code>i</code> up to just before <code>j</code> are the length, written as text; <code>${L('Integer.parseInt', 'int(...)')}</code> turns the text "${esc(enc.slice(i, j))}" into the number ${len}. (${L('<code>substring(a, b)</code> takes', 'The slice <code>text[a:b]</code> takes')} the characters from index a up to, but not including, index b.)</p>`
          : `<p>The next piece starts at <code>i = ${i}</code>. Move <code>j</code> right to the first <code>#</code>, at index ${j}. The text between them, "${esc(enc.slice(i, j))}", is the length.</p>`)
          + L(`<div class="calc">len = parseInt(encoded[${i}..${j - 1}]) = parseInt("${esc(enc.slice(i, j))}") = <b>${len}</b></div>`,
            `<div class="calc">length = int(text[${i}:${j}]) = int("${esc(enc.slice(i, j))}") = <b>${len}</b></div>`),
      });

      res.push(word);
      const a = j + 1, b = j + len;                  /* inclusive range of the word; empty when len = 0 */
      const next = j + 1 + len;
      r.step({
        phase: 1, lines: [16, 17], routine, recap: `took ${len} character${len === 1 ? '' : 's'}, "${word}", and moved i to ${next}`,
        views: views({ i, j, len, window: [i, Math.max(j, b)], encMarks: { ...past, ...range(i, j, 'done'), ...range(a, b, 'cur') }, resMarks: { ...resDone(), [res.length - 1]: 'cur' }, hot: ['i'] }),
        html: (len === 0
          ? `<p>The length is 0, so take no characters at all: the piece is the empty string <code>""</code>. Add it to <code>res</code>.</p>`
          : `<p>Take exactly ${len} character${len === 1 ? '' : 's'} after the <code>#</code>, ${b > a ? `indices ${a} to ${b}` : `index ${a}`}: ${q(word)}. Add it to <code>res</code>.</p>`)
          + L(`<div class="calc">res.add(${len === 0 ? 'nothing after the #' : `encoded[${a}..${b}]`}) = ${q(word)},   i = j + 1 + len = ${j} + 1 + ${len} = <b>${next}</b></div>`,
            `<div class="calc">res.append(text[${j + 1}:${next}]) = ${q(word)},   i = j + 1 + length = ${j} + 1 + ${len} = <b>${next}</b></div>`)
          + (kind === 'tricky' && firstOfKind ? `<p>This piece has a <code>#</code> or a digit inside it, and it did no harm. The code only looks for <code>#</code> while reading a length. Once the length is known it jumps over the next ${len} character${len === 1 ? '' : 's'} without looking at what they are.</p>` : '')
          + (chunk === 0 ? `<p>Then jump <code>i</code> to just past the piece, index ${next}${next < n ? ', where the next length begins' : ', the end of the string'}.</p>` : ''),
      });
      i = next;
      chunk++;
    }

    const same = res.length === strs.length && res.every((s, k) => s === strs[k]);
    r.step({
      phase: 1, lines: [19], done: true, answer: { label: 'Decoded list', text: `${list(res)} from "${enc}"` },
      views: views({ strMarks: range(0, strs.length - 1, 'match'), encMarks: range(0, n - 1, 'done'), resMarks: range(0, res.length - 1, 'match') }),
      html: (n === 0
        ? `<p><span class="eq">The encoded string is empty, so the loop never runs and <code>decode</code> returns an empty list,</span> the same as the input.</p>`
        : `<p><span class="eq"><code>i</code> has reached the end of the string, index ${n}. <code>decode</code> returns ${esc(list(res))},</span> ${same ? 'the same list that went in' : 'which differs from the input'}.</p>`)
        + `<p>This is correct because every piece announces its own length before its text, so the reader always knows where a string ends without depending on what the string contains.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'encode-and-decode-strings',
    category: 'Arrays & Hashing',
    title: 'Encode and Decode Strings',
    subtitle: 'Write each string as its length, a #, then the string',
    goal: 'Pack a list of strings into one string, and unpack that string back into the same list.',
    complexity: 'O(n) time · O(n) space, n = total characters',
    idea: 'Pack a list of strings into a single string and get the same list back. Joining with a separator such as a comma fails when a string contains the separator. Instead write the length of each string, then <code>#</code>, then the string: the decoder reads the number, then takes exactly that many characters, so the contents can be anything.',
    insight: both(`encode: ["neet", "co#de"]  →  4#neet5#co#de
decode: read digits up to '#'    <span class="k">→ len</span>
        take the next len chars  <span class="k">→ a '#' inside is harmless</span>`, `encode: ["neet", "co#de"]  →  4#neet5#co#de
decode: read digits up to "#"       <span class="k">→ length</span>
        take the next length chars  <span class="k">→ a "#" inside is harmless</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static String encode(List<String> strs) {',
        '    StringBuilder sb = new StringBuilder();',
        '    for (String s : strs) {',
        "        sb.append(s.length()).append('#').append(s);",
        '    }',
        '    return sb.toString();',
        '}',
        '',
        'static List<String> decode(String str) {',
        '    List<String> res = new ArrayList<>();',
        '    int i = 0;',
        '    while (i < str.length()) {',
        '        int j = i;',
        "        while (str.charAt(j) != '#') j++;",
        '        int len = Integer.parseInt(str.substring(i, j));',
        '        res.add(str.substring(j + 1, j + 1 + len));',
        '        i = j + 1 + len;',
        '    }',
        '    return res;',
        '}',
      ],
    },
    presets: [
      { label: 'neet, co, de', values: { strs: ['neet', 'co', 'de'] } },
      { label: '# and digits inside the strings', values: { strs: ['a#b', '#', '4#x'] } },
      { label: 'empty strings in the list', values: { strs: ['', 'hi', '', 'ok'] } },
      { label: 'a two-digit length', values: { strs: ['algorithms'] } },
      { label: 'empty list', values: { strs: [] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the string being written, or the characters being copied out' },
      { tone: 'read', label: 'looked at to decide: the digits of the length and the # that ends them' },
      { tone: 'match', label: 'accepted: the rebuilt list equals the input' },
      { tone: 'done', label: 'finished: already written or already decoded' },
      { label: 'shaded band = the piece being decoded' },
    ],
    answerHint: 'The list comes back once decode reaches the end',
    openAt: 7,
    build,
  });
})();
