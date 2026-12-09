/* Happy Number: follow n -> sum of squared digits, remembering every value in a set to notice a loop. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ n }, L) {
    const SUM = L('sum', 'total');
    if (n < 1) throw new Error('n must be 1 or more.');
    const start = n;
    const r = recorder(['Follow the chain']);
    const chain = [n];                 /* every value n has taken, in order; the last one is the current n */
    const seen = new Set();
    const digitsOf = v => String(v).split('').map(Number);
    const setText = () => '{' + [...seen].join(', ') + '}';

    /* o.digitsFor: the number whose digits are drawn; o.last: tone of the current n; o.again: index of the earlier copy */
    const views = (o = {}) => {
      const last = chain.length - 1, marks = {};
      chain.forEach((v, k) => { if (k < last && seen.has(v)) marks[k] = 'path'; });
      marks[last] = o.last || 'cur';
      if (o.again != null) marks[o.again] = 'read';
      const shown = o.digitsFor ?? chain[last];
      const dm = {};
      if (o.digitsFor != null) digitsOf(shown).forEach((_, k) => { dm[k] = 'read'; });
      return [
        { type: 'array', label: 'chain: every value n has taken, in order', items: chain.slice(), marks, pointers: { n: last }, showIndex: false },
        { type: 'array', label: `digits of ${shown}`, items: digitsOf(shown), marks: dm, showIndex: false },
        { type: 'vars', items: { n: chain[last], [SUM]: o.sum ?? '–', 'numbers in seen': seen.size }, hot: o.hot || [] },
      ];
    };

    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Goal:</b> decide whether <b>${start}</b> is a happy number. Replace the number by the sum of the squares of its digits, again and again. The number is happy if this ever reaches 1.</p>`
        + `<p><b>The plan:</b> an unhappy number never reaches 1. It goes round and round the same few values, so simply repeating the move would never stop. The trick is to remember every value already met. The moment a value comes back, we know we are going in a circle and can stop.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>chain</code> lists every value <code>n</code> has had so far, with the marker <code>n</code> under the current one. Purple cells are stored in <code>seen</code>, a set: a collection that holds each value once and can answer "have I met this value before?" in one step. The second row shows the digits that are about to be squared. The chips show <code>n</code>, the last <code>${SUM}</code> worked out, and how many numbers <code>seen</code> holds.</p>`,
    });

    let round = 0;
    while (true) {
      const cur = chain[chain.length - 1];
      if (cur === 1) {
        r.step({
          lines: [3, 7], views: views({ last: 'match' }), done: true, answer: { label: 'Happy', text: L('true', 'True') },
          html: `<p><span class="eq">n is 1, so the loop stops and ${L('the method returns true', 'the function returns True')}: ${start} is a happy number.</span></p>`
            + `<p>Why this is right: reaching 1 is the definition of happy, and 1 stays 1 forever because 1² = 1.</p>`
            + (chain.length > 1 ? `<div class="calc">${chain.join(' → ')}</div>` : ''),
        });
        break;
      }
      if (seen.has(cur)) {
        const again = chain.indexOf(cur);
        r.step({
          lines: [3, 7], views: views({ last: 'bad', again }), done: true, answer: { label: 'Happy', text: L('false', 'False') },
          html: `<p><span class="no">n = ${cur} is already in seen</span> (the amber cell is where it was met first). The loop stops, and since n is not 1 ${L('the method returns false', 'the function returns False')}: ${start} is not a happy number.</p>`
            + `<p>Why this is right: each value decides the next one completely, so from ${cur} the chain must repeat the very same values and come back to ${cur} forever. 1 is not among them, so 1 can never appear.</p>`
            + `<div class="calc">${chain.slice(again).join(' → ')}</div>`,
        });
        break;
      }
      const before = setText();
      seen.add(cur);
      r.step({
        routine: round >= 2, recap: `stored ${cur} in seen`,
        lines: [3, 4], views: views(),
        html: `<p>Check the loop condition for n = ${cur}: it is not 1, and it is not in <code>seen</code> ${before}, so the search goes on. Store ${cur} in <code>seen</code> so that we would notice if it ever came back.</p>`
          + (round === 0 ? L(`<p><code>!seen.contains(n)</code> reads "seen does not contain n". The <code>!</code> means "not".</p>`, `<p><code>n not in seen</code> reads "n is not one of the values in seen".</p>`) : ''),
      });
      const ds = digitsOf(cur), sum = ds.reduce((a, d) => a + d * d, 0);
      chain.push(sum);
      const calc = `${ds.map(d => d + '²').join(' + ')} = ${ds.length > 1 ? ds.map(d => d * d).join(' + ') + ' = ' : ''}<b>${sum}</b>`;
      r.step({
        routine: round >= 2, recap: `${cur} became ${ds.map(d => d + '²').join(' + ')} = ${sum}`,
        lines: [5, 11, 12, 13, 14, 15], views: views({ digitsFor: cur, sum, hot: [SUM, 'n'] }),
        html: `<p>Square each digit of ${cur} and add the squares. The result, ${sum}, becomes the new n, and ${cur} turns purple: it is remembered.</p><div class="calc">${calc}</div>`
          + (round === 0 ? `<p>How the helper <code>${L('sumOfSquares', 'sum_of_squares')}</code> gets the digits: <code>n % 10</code> is the remainder after dividing by 10, which is the last digit (${cur} % 10 = ${cur % 10}). ${L('<code>n /= 10</code> divides by 10 and, because these are whole numbers, drops the fraction', '<code>n //= 10</code> divides by 10 and drops the fraction (<code>//</code> is whole-number division)')}, which removes that last digit (${cur} becomes ${Math.floor(cur / 10)}). It repeats until nothing is left.</p>` : ''),
      });
      round++;
    }
    return r.finish();
  }

  const insight = (t, f) => `19 → 1² + 9² = 82 → 8² + 2² = 68 → 100 → 1   <span class="k">happy</span>
<span class="k">n == 1            → stop, ${t}</span>
<span class="k">n already in seen → a loop without 1: stop, ${f}</span>`;

  AlgoLab.register({
    id: 'happy-number',
    category: 'Math & Geometry',
    title: 'Happy Number',
    subtitle: 'Sum the squared digits until 1 appears or a value repeats',
    goal: 'Decide whether repeatedly replacing a number by the sum of the squares of its digits ever reaches 1.',
    complexity: 'O(log n) time · O(log n) space',
    idea: 'Replace a number by the sum of the squares of its digits, over and over. It is happy if this reaches 1. Just repeating the move never ends for an unhappy number, because it circles through the same values forever. Remember every value in a set: a value that shows up a second time proves there is a loop.',
    insight: both(insight('true', 'false'), insight('True', 'False')),
    code: {
      lang: 'Java',
      lines: [
        'static boolean isHappy(int n) {',
        '    Set<Integer> seen = new HashSet<>();',
        '    while (n != 1 && !seen.contains(n)) {',
        '        seen.add(n);',
        '        n = sumOfSquares(n);',
        '    }',
        '    return n == 1;',
        '}',
        '',
        'static int sumOfSquares(int n) {',
        '    int sum = 0;',
        '    while (n > 0) {',
        '        int digit = n % 10;',
        '        sum += digit * digit;',
        '        n /= 10;',
        '    }',
        '    return sum;',
        '}',
      ],
    },
    inputs: [
      { id: 'n', label: 'n (1 to 999)', type: 'int', lo: 1, hi: 999, value: 19 },
    ],
    presets: [
      { label: 'happy: 19', values: { n: 19 } },
      { label: 'not happy: 2', values: { n: 2 } },
      { label: 'happy: 7', values: { n: 7 } },
      { label: 'already 1', values: { n: 1 } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the current value of n' },
      { tone: 'read', label: 'being read: the digits being squared, or the earlier copy of a repeated value' },
      { tone: 'match', label: 'accepted: n reached 1' },
      { tone: 'bad', label: 'rejected: a value that was already seen, so the chain loops' },
      { tone: 'path', label: 'remembered: values stored in seen' },
    ],
    openAt: 3,
    build,
  });
})();
