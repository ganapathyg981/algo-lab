/* Decode Ways: dp[i] = number of ways to decode the first i digits. */
(function () {
  const { recorder, esc } = AlgoLab;

  function build({ s }, L) {
    if (!/^[0-9]+$/.test(s)) throw new Error('Digits: use the digits 0 to 9 only.');
    const a = [...s], n = a.length;
    const r = recorder(['Fill dp']);
    const dp = Array(n + 1).fill(null);              /* null = not reached yet, drawn as an empty cell */
    const letter = v => String.fromCharCode(64 + v);
    const first = k => `"${esc(s.slice(0, k))}"`;
    const ways = k => `${k} way${k === 1 ? '' : 's'}`;
    const digits = k => `${k} digit${k === 1 ? '' : 's'}`;
    const finish = (k, ch) => (dp[k] ? `and each of those can be finished with ${ch}.` : `<span class="rd">so there is nothing to finish and this choice adds 0.</span>`);
    let saidOne = false, saidTwo = false, saidChar = false;

    /* i = cell being filled; cells before it are settled; the band covers the first i digits */
    const views = (i, o = {}) => {
      const dm = {};
      for (let k = 0; k <= n; k++) if (dp[k] != null && (i == null || k < i)) dm[k] = 'done';
      Object.assign(dm, o.dp);
      return [
        { type: 'array', label: 's (the digits)', items: a, marks: o.s || {}, window: i >= 1 ? [0, i - 1] : undefined },
        { type: 'array', label: 'dp (dp[i] = number of ways to decode the first i digits)', items: dp, marks: dm, pointers: { i: i ?? null } },
        { type: 'vars', items: { i: i ?? '–', one: o.one ?? '–', two: o.two ?? '–' }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Goal:</b> letters were written as numbers, A = 1, B = 2, up to Z = 26, and the numbers were glued together into "${esc(s)}": count how many different letter messages it could stand for.</p>`
        + `<p><b>The plan:</b> work left to right and, for each length <code>i</code>, count the ways to decode just the first <code>i</code> digits, building each count from the two counts before it.</p>`,
    });
    r.step({
      lines: [2, 3], views: views(null),
      html: `<p><b>Reading the picture:</b> the top row is the string <code>s</code>, one digit per cell, with positions (indices) counted from 0. The row <code>dp</code> has one cell more than <code>s</code>: <code>dp[i]</code> will hold the number of ways to decode the first <code>i</code> digits, and the pointer <code>i</code> marks the cell being filled while a shaded band covers those first <code>i</code> digits. ${L('Java starts every cell of a new <code>int</code> array at 0', '<code>[0] * (n + 1)</code> starts every cell of the list at 0')}, but the cells are drawn empty until the loop reaches them, so you can see the progress. The chips show <code>i</code>, <code>one</code> (the last digit as a number) and <code>two</code> (the last two digits as a number).</p>`,
    });

    dp[0] = 1;
    r.step({
      lines: [4], views: views(0, { dp: { 0: 'cur' } }),
      html: `<p>One cell is filled by hand before the loop. <code>dp[0]</code> is the number of ways to decode the first 0 digits, which is nothing at all, and there is exactly one way to do that: write no letters.</p>`
        + `<div class="calc">dp[0] = <b>1</b></div>`
        + `<p>A starting value like this is called a <b>base case</b>: every later cell is built on it. It has to be 1, not 0, so that a message made of a single valid piece counts as one way.</p>`,
    });

    for (let i = 1; i <= n; i++) {
      const one = +a[i - 1];
      dp[i] = 0;
      /* choice one: the last letter is the last digit alone */
      {
        const ok = one >= 1, old = dp[i];
        if (ok) dp[i] += dp[i - 1];
        let say = `<p>Now <code>dp[${i}]</code>: the ways to decode the first ${digits(i)}, ${first(i)}. `
          + (saidOne ? `Choice one: the last letter is the last digit alone, "${a[i - 1]}".` : `Think about the <b>last letter</b> of a decoded message. Choice one: it comes from the last digit alone, "${a[i - 1]}".`) + `</p>`;
        if (!saidChar) {
          saidChar = true;
          say += L(`<p><code>s.charAt(i - 1)</code> is Java for "the character at index ${i - 1} of <code>s</code>". Java stores a character as a number code, and the codes for '0' to '9' are in order, so <code>'${a[i - 1]}' - '0'</code> gives the plain number ${one}.</p>`,
            `<p><code>s[i - 1]</code> is the character at index ${i - 1} of <code>s</code>. It is still a piece of text, not a number. <code>int("${a[i - 1]}")</code> turns that text into the plain number ${one}.</p>`);
        }
        if (ok) {
          say += `<p>${one} is between 1 and 9, so it is a letter (${letter(one)}). What is left in front is the first ${digits(i - 1)}${i - 1 ? `, ${first(i - 1)},` : ' (nothing)'} which can be decoded in <code>dp[${i - 1}]</code> = ${ways(dp[i - 1])}, ${finish(i - 1, letter(one))}`
            + (saidOne ? '' : ` <code>+=</code> means "add to what is already in the cell".`) + `</p>`
            + `<div class="calc">one = ${L(`'${a[i - 1]}' - '0'`, `int("${a[i - 1]}")`)} = ${one} → ${letter(one)} · dp[${i}] = ${old} + dp[${i - 1}] = ${old} + ${dp[i - 1]} = <b>${dp[i]}</b></div>`;
        } else {
          say += `<p><span class="no">0 on its own is not a letter</span> (letters are numbered 1 to 26), so no message can end with this digit alone. This choice adds nothing.</p>`
            + `<div class="calc">one = ${L(`'0' - '0'`, `int("0")`)} = 0 <span class="no">not a letter</span> · dp[${i}] stays <b>0</b></div>`;
        }
        saidOne = true;
        if (i === 1) say += `<p>With only one digit there is no two-digit choice (<code>i &gt;= 2</code> is ${L('false', 'False')}), so <code>dp[1]</code> = ${dp[1]} is final${dp[1] === 0 ? ': <span class="no">the first digit cannot be decoded</span>' : ''}.</p>`;
        r.step({
          lines: i === 1 ? [5, 6, 7, 8] : [5, 6, 7],
          views: views(i, { s: { [i - 1]: ok ? 'read' : 'bad' }, dp: ok ? { [i - 1]: 'read', [i]: 'cur' } : { [i]: 'cur' }, one, hot: ['one'] }),
          html: say,
        });
      }
      if (i < 2) continue;
      /* choice two: the last letter is the last two digits together */
      {
        const two = +a[i - 2] * 10 + one, ok = two >= 10 && two <= 26, old = dp[i];
        if (ok) dp[i] += dp[i - 2];
        const pair = `"${a[i - 2]}${a[i - 1]}"`;
        let say = `<p>Still <code>dp[${i}]</code>, for ${first(i)}. Choice two: the last letter comes from the last <b>two</b> digits together, ${pair}.</p>`;
        if (ok) {
          say += `<p>${two} is between 10 and 26, so it is a letter (${letter(two)}). What is left in front is the first ${digits(i - 2)}${i - 2 ? `, ${first(i - 2)},` : ' (nothing)'} which can be decoded in <code>dp[${i - 2}]</code> = ${ways(dp[i - 2])}, ${finish(i - 2, letter(two))}`
            + (saidTwo ? '' : ` A message ends either with a one-digit letter or with a two-digit letter, never both, so the two choices share no message and their counts can simply be added.`) + `</p>`
            + `<div class="calc">two = ${a[i - 2]} × 10 + ${one} = ${two} → ${letter(two)} · dp[${i}] = ${old} + dp[${i - 2}] = ${old} + ${dp[i - 2]} = <b>${dp[i]}</b></div>`;
          saidTwo = true;
        } else {
          const why = two < 10 ? `${pair} starts with 0, and no letter's number is written with a leading 0`
            : `${two} is larger than 26, and there is no letter number ${two}`;
          say += `<p><span class="no">${why}</span>, so no message can end with these two digits as one letter. This choice adds nothing.</p>`
            + `<div class="calc">two = ${a[i - 2]} × 10 + ${one} = ${two} <span class="no">not between 10 and 26</span> · dp[${i}] stays <b>${dp[i]}</b></div>`;
        }
        say += dp[i] === 0
          ? `<p><span class="no">Neither choice gave a way, so <code>dp[${i}]</code> = 0</span>: the first ${i} digits cannot be decoded at all.</p>`
          : `<p>Both choices are done, so <code>dp[${i}]</code> = ${dp[i]} is final: ${first(i)} can be decoded in ${ways(dp[i])}.</p>`;
        r.step({
          lines: [8, 9, 10],
          views: views(i, { s: { [i - 2]: ok ? 'read' : 'bad', [i - 1]: ok ? 'read' : 'bad' }, dp: ok ? { [i - 2]: 'read', [i]: 'cur' } : { [i]: 'cur' }, one, two, hot: ['two'] }),
          html: say,
        });
      }
    }

    const res = dp[n];
    r.step({
      lines: [13], views: views(null, { dp: { [n]: res ? 'match' : 'bad' } }), done: true,
      answer: { label: 'Ways to decode', text: res },
      html: `<p>The loop is over. <code>dp[${n}]</code> counts the ways to decode the first ${n} digit${n === 1 ? '' : 's'}, and that is the whole string.</p>`
        + `<div class="calc">return dp[${n}] = <b>${res}</b></div>`
        + (res
          ? `<p><span class="eq">"${esc(s)}" can be decoded in ${ways(res)}.</span> This is correct because every message ends with either a one-digit letter or a two-digit letter, and both kinds were counted for every length, on top of counts that were already right.</p>`
          : `<p><span class="no">"${esc(s)}" cannot be decoded at all.</span> This is correct because every message must end with a one-digit or a two-digit letter, and both were tried for every length: a 0 that cannot join the digit before it leaves no way through.</p>`),
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'decode-ways',
    category: '1-D DP',
    title: 'Decode Ways',
    subtitle: 'Count messages by their last letter: one digit or two',
    goal: 'Letters were written as numbers (A = 1 up to Z = 26) and glued together. Count how many different messages the digits could stand for.',
    complexity: 'O(n) time · O(n) space',
    idea: 'With A = 1 up to Z = 26, the digits "12" could be AB (1, 2) or L (12). Trying every way to cut the string can double the work with every digit. Instead, look only at the <b>last</b> letter: it used one digit or two, and what is left in front is a shorter string whose count is already known.',
    insight: `<span class="k">dp[i] = number of ways to decode the first i digits</span>
dp[0] = 1                        <span class="k">base case: one way to decode nothing</span>
last digit is 1..9         <span class="k">→ dp[i] += dp[i - 1]</span>
last two digits are 10..26 <span class="k">→ dp[i] += dp[i - 2]</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int numDecodings(String s) {',
        '    int n = s.length();',
        '    int[] dp = new int[n + 1];',
        '    dp[0] = 1;',
        '    for (int i = 1; i <= n; i++) {',
        "        int one = s.charAt(i - 1) - '0';",
        '        if (one >= 1) dp[i] += dp[i - 1];',
        '        if (i >= 2) {',
        "            int two = (s.charAt(i - 2) - '0') * 10 + one;",
        '            if (two >= 10 && two <= 26) dp[i] += dp[i - 2];',
        '        }',
        '    }',
        '    return dp[n];',
        '}',
      ],
    },
    inputs: [
      { id: 's', label: 'Digits (up to 10)', type: 'text', max: 10, min: 1, value: '226' },
    ],
    presets: [
      { label: 'three ways', values: { s: '226' } },
      { label: 'zeros inside', values: { s: '11106' } },
      { label: 'only small pairs', values: { s: '1234' } },
      { label: 'leading zero', values: { s: '06' } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the dp cell being filled' },
      { tone: 'read', label: 'looked at: the digit or digits tried as the last letter, and the earlier count added in' },
      { tone: 'match', label: 'accepted: the answer, dp[n]' },
      { tone: 'bad', label: 'rejected: digits that are not a letter (a lone 0, a leading 0, or more than 26)' },
      { tone: 'done', label: 'finished: counts that will not change again' },
      { label: 'shaded band = the first i digits' },
    ],
    answerHint: 'Not counted yet',
    openAt: 5,
    build,
  });
})();
