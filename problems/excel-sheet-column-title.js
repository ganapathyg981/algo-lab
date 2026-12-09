/* Excel Sheet Column Title: a number to letters, base 26 with no zero digit (so subtract 1 before every division). */
(function () {
  const { recorder, both } = AlgoLab;
  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const POS = ALPHA.map((_, i) => String(i));

  function build({ n }, L) {
    const SB = L('sb', 'letters');
    if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw new Error('n must be a whole number from 1 to 2147483647.');
    const start = n;
    const r = recorder(['Peel off letters', 'Reverse']);
    const sb = [];                                  /* letters in the order the code appends them: last letter first */
    let rem = null;

    const views = (hot, marks, sbMarks) => [
      { type: 'grid', label: 'alphabet, with each letter\'s position above it: 0 is A ...', cells: [ALPHA.slice(0, 13)], colLabels: POS.slice(0, 13),
        marks: marks && marks.pos < 13 ? { ['0,' + marks.pos]: 'cur' } : {} },
      { type: 'grid', label: '... and 25 is Z', cells: [ALPHA.slice(13)], colLabels: POS.slice(13),
        marks: marks && marks.pos >= 13 ? { ['0,' + (marks.pos - 13)]: 'cur' } : {} },
      { type: 'array', label: `${SB}: letters appended so far (the LAST letter of the title comes first)`, items: sb, marks: sbMarks || {}, emptyText: '(empty)' },
      { type: 'vars', items: { n, rem: rem ?? '–' }, hot: hot || [] },
    ];
    const ans = () => ({ label: 'Letters so far, back to front', text: sb.length ? sb.join('') : '(none)' });

    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Goal:</b> a spreadsheet names its columns A, B, ... Z, then AA, AB, ... AZ, BA and so on. Find the name of column number <b>${start}</b>.</p>`
        + `<p><b>The plan:</b> counting columns one by one up to ${start} is slow. Instead, work out the <b>last</b> letter with a remainder, divide by 26 to drop it, and repeat until nothing is left. This is like reading the digits of a number, but with 26 letters instead of 10 digits.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(), answer: ans(),
      html: `<p><b>Reading the picture:</b> the top two rows are the alphabet, split in half, with a position above each letter, counted from 0. The row <code>${SB}</code> is ${L('a <code>StringBuilder</code>, a piece of text the code can add letters to', 'a list, a row of values the code can add to at the end')}; it fills up with the title's letters, last letter first. The chips show <code>n</code>, the number still to be turned into letters, and <code>rem</code>, the alphabet position just worked out.</p>`,
    });

    let round = 0, saidZ = false;
    while (n > 0) {
      round++;
      const before = n;
      n--;
      const first = round === 1;
      const routine = round > 2;
      r.step({
        phase: 0, lines: [3, 4], views: views(['n']), answer: ans(), routine, recap: `n - 1: ${before} became ${n}`,
        html: first
          ? `<p><code>n</code> is ${before}, more than 0, so there is a letter to find. First subtract 1.</p><div class="calc">n = ${before} - 1 = <b>${n}</b></div>`
            + `<p><b>Why subtract 1?</b> Column names count A = 1, B = 2, ... Z = 26. There is no letter for 0. But a remainder after dividing by 26 runs from 0 to 25. Subtracting 1 shifts 1..26 down to 0..25, so the remainder lines up with the alphabet positions in the picture: 0 is A, 25 is Z.</p>`
          : `<p><code>n</code> is ${before}, still more than 0, so there is another letter to the left. Subtract 1 again, for the same reason: the letters count from 1, the remainders count from 0.</p><div class="calc">n = ${before} - 1 = <b>${n}</b></div>`,
      });

      rem = n % 26;
      const letter = ALPHA[rem];
      sb.push(letter);
      const isZ = rem === 25 && !saidZ;
      if (isZ) saidZ = true;
      r.step({
        phase: 0, lines: [5, 6], views: views(['rem'], { pos: rem }, { [sb.length - 1]: 'cur' }), answer: ans(),
        html: (first
          ? `<p>Now take the remainder. <code>%</code> gives what is left over after dividing: ${n} = ${Math.floor(n / 26)} × 26 + ${rem}.</p>`
          : `<p>Take the remainder of ${n} divided by 26.</p>`)
          + `<div class="calc">rem = ${n} % 26 = <b>${rem}</b> → alphabet position ${rem} is <b>${letter}</b></div>`
          + (first ? `<p><code>${L("(char) ('A' + rem)", 'chr(ord("A") + rem)')}</code> means "the letter ${rem} place${rem === 1 ? '' : 's'} after A". Append <b>${letter}</b> to <code>${SB}</code>. It is the <b>last</b> letter of the title, because the remainder is the part that does not fill a whole group of 26.</p>` : `<p>Append <b>${letter}</b> to <code>${SB}</code>. It sits one place to the left of the letter found before it.</p>`)
          + (isZ ? `<p>This is where the subtraction matters. Without it, ${before} % 26 would be ${before % 26}${before % 26 === 0 ? ', and there is no letter for 0' : ', one position too far'}. With it, a full group of 26 correctly becomes <b>Z</b>.</p>` : ''),
      });

      const q = Math.floor(n / 26);
      const was = n;
      n = q;
      r.step({
        phase: 0, lines: [7], views: views(['n'], null, {}), answer: ans(), routine, recap: `n ${L('/', '//')} 26: ${was} became ${n}`,
        html: `<p>Drop the letter just found by dividing by 26. ${L('Dividing two <code>int</code> values in Java throws the fraction away.', '<code>//</code> is the division that throws the fraction away.')}</p><div class="calc">n = ${was} ${L('/', '//')} 26 = <b>${n}</b></div>`
          + (n > 0 ? `<p>${n} is what is left for the letters further left.</p>` : `<p>Nothing is left, so there are no more letters.</p>`),
      });
    }

    const title = sb.slice().reverse().join('');
    const appended = sb.join('');
    sb.reverse();
    rem = null;
    r.step({
      phase: 1, lines: [3, 9], views: views([], null, Object.fromEntries(sb.map((_, i) => [i, 'match']))), done: true,
      answer: { label: 'Column title', text: title },
      html: `<p><code>n</code> is 0, so the loop ends. The letters were found last one first${appended.length > 1 ? `, as ${appended}` : ''}, so ${L('<code>reverse()</code> turns them around', '<code>reversed(letters)</code> turns them around and <code>"".join(...)</code> glues them into one string')}.</p>`
        + `<p><span class="eq">Column ${start} is ${title}.</span> This is correct because each round removed exactly one letter from the right end of the name, and subtracting 1 first made every remainder a real alphabet position.</p>`
        + `<div class="calc">${check(title)} = <b>${start}</b></div>`,
    });
    return r.finish();
  }

  /* Show the title read back as a number: A = 1 ... Z = 26, each place worth 26 times the one to its right. */
  function check(title) {
    const k = title.length;
    return title.split('').map((ch, i) => {
      const v = ch.charCodeAt(0) - 64, p = k - 1 - i;
      return `${ch}(${v})` + (p === 0 ? '' : p === 1 ? ' × 26' : ` × 26^${p}`);
    }).join(' + ');
  }

  AlgoLab.register({
    id: 'excel-sheet-column-title',
    category: 'Math & Geometry',
    title: 'Excel Sheet Column Title',
    subtitle: 'Base 26 with no zero: subtract 1, take the remainder, divide',
    goal: 'Turn a column number into its spreadsheet name: 1 is A, 26 is Z, 27 is AA, 28 is AB.',
    complexity: 'O(log n) time · O(log n) space',
    idea: 'Spreadsheet columns are named A to Z, then AA, AB and so on. Counting up one name at a time takes n steps. The names are really a number system with 26 symbols, so the last letter is a remainder after dividing by 26. The catch: the letters stand for 1 to 26, not 0 to 25, so subtract 1 before every division.',
    insight: both(`<span class="k">letters count 1..26, remainders count 0..25</span>
n = n - 1          <span class="k">→ shift to 0..25</span>
letter = 'A' + n % 26   <span class="k">→ the last letter</span>
n = n / 26         <span class="k">→ what is left for the letters before it</span>`, `<span class="k">letters count 1..26, remainders count 0..25</span>
n = n - 1                        <span class="k">→ shift to 0..25</span>
letter = chr(ord("A") + n % 26)  <span class="k">→ the last letter</span>
n = n // 26                      <span class="k">→ what is left for the letters before it</span>`),
    code: {
      lang: 'Java',
      lines: [
        'static String convertToTitle(int n) {',
        '    StringBuilder sb = new StringBuilder();',
        '    while (n > 0) {',
        '        n--;',
        '        int rem = n % 26;',
        "        sb.append((char) ('A' + rem));",
        '        n /= 26;',
        '    }',
        '    return sb.reverse().toString();',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'Column number', type: 'int', lo: 1, hi: 2147483647, value: 701 },
    ],
    presets: [
      { label: '701 → ZY', values: { n: 701 } },
      { label: '28 → AB', values: { n: 28 } },
      { label: '26 → Z (no zero digit)', values: { n: 26 } },
      { label: both('largest int', 'a very large number'), values: { n: 2147483647 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the letter just worked out and appended' },
      { tone: 'match', label: 'accepted: the finished title' },
      { label: 'rem = a position in the alphabet rows' },
    ],
    answerHint: 'Letters appear last one first, then get reversed',
    openAt: 3,
    build,
  });
})();
