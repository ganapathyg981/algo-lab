/* Plus One: add one to a number stored as digits, carrying from the right. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ digits }, L) {
    const ARR = L('array', 'list');
    if (digits.length > 1 && digits[0] === 0) throw new Error('digits: a number with more than one digit cannot start with 0.');
    const r = recorder(['Add one']);
    const d = digits.slice(), n = d.length, before = digits.join('');
    const marks = {};
    let result = [];

    const views = (i, extra, resMarks) => [
      { type: 'array', label: 'digits', items: d.slice(), marks: { ...marks, ...extra }, pointers: { i } },
      { type: 'array', label: `result (a longer ${ARR}, only needed when every digit was 9)`, items: result.slice(), marks: resMarks || {}, emptyText: '(not needed so far)' },
      { type: 'vars', items: { i: i ?? '–', 'digits[i]': i == null ? '–' : d[i] }, hot: i == null ? [] : ['digits[i]'] },
    ];

    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Goal:</b> the row of digits is the number <b>${before}</b>, one digit per cell. Add one to it and give back the digits of the result.</p>`
        + `<p><b>The plan:</b> gluing the digits into one number, adding 1 and splitting it again ${L('breaks for long inputs, because the number can be far too big for an <code>int</code>', 'does far more work than needed')}. Instead add the way you do on paper: start at the rightmost digit. A digit below 9 simply goes up by one and we are finished. A 9 becomes 0 and the 1 is carried to the digit on its left.</p>`,
    });
    r.step({
      lines: [1, 2], views: views(null),
      html: `<p><b>Reading the picture:</b> the row <code>digits</code> is the input ${ARR}, with positions (indices) counted from 0 on the left, so the last digit of the number is at index ${n - 1}. The marker <code>i</code> will sit under the digit being changed and moves right to left. The row <code>result</code> stays empty unless the answer needs one more digit than the input. The chips show <code>i</code> and the digit there.</p>`,
    });

    let finished = false, nines = 0;
    for (let i = n - 1; i >= 0; i--) {
      if (d[i] < 9) {
        const old = d[i];
        d[i]++;
        const after = d.join('');
        r.step({
          lines: [2, 3, 4, 5], views: views(i, { [i]: 'match' }), done: true, answer: { label: 'Result', text: '[' + d.join(', ') + ']' },
          html: `<p>Index ${i} holds ${old}, which is below 9, so it can take the extra 1 without spilling over.</p><div class="calc">digits[${i}] = ${old} + 1 = <b>${d[i]}</b></div>`
            + `<p><span class="eq">Nothing is carried further, so return the ${ARR} right away: ${before} + 1 = ${after}.</span> This is correct because ${nines ? `the ${nines === 1 ? '9' : nines + ' nines'} on the right rolled over to 0 and passed the 1 along, and ` : ''}the digits left of index ${i} are not affected by adding one.</p>`,
        });
        finished = true;
        break;
      }
      d[i] = 0;
      marks[i] = 'done';
      nines++;
      r.step({
        routine: nines > 2 && i > 0, recap: `the 9 at index ${i} became 0, 1 carried left`,
        lines: [2, 3, 7], views: views(i, { [i]: 'cur' }),
        html: `<p>Index ${i} holds 9. 9 + 1 = 10 does not fit in one cell, so write 0 here and <b>carry</b> the 1: the digit to the left must now be raised by one instead.</p><div class="calc">digits[${i}] = <b>0</b>, carry 1 to ${i > 0 ? 'index ' + (i - 1) : 'the left'}</div>`
          + (i === 0 ? `<p>But index 0 is the leftmost digit: there is no cell to its left.</p>` : nines === 1 ? L(`<p>The loop's <code>i--</code> moves the marker one step left for the next round.</p>`, `<p>The loop's <code>range(len(digits) - 1, -1, -1)</code> counts down, so the marker moves one step left for the next round.</p>`) : ''),
      });
    }
    if (!finished) {
      result = Array(n + 1).fill(0);
      result[0] = 1;
      r.step({
        lines: [9, 10, 11], views: views(null, {}, { 0: 'match' }), done: true, answer: { label: 'Result', text: '[' + result.join(', ') + ']' },
        html: `<p>The loop ended without returning, which only happens when every digit was 9. All of them are 0 now and a 1 is still being carried, so the answer needs one more digit. ${L(`<code>new int[${n} + 1]</code> makes an array of ${n + 1} cells that Java fills with zeros`, `<code>[0] * (${n} + 1)</code> makes a list of ${n + 1} zeros`)}, and the carried 1 goes in front.</p>`
          + `<p><span class="eq">${before} + 1 = ${result.join('')}.</span> This is correct because one more than a row of ${n === 1 ? 'one nine' : n + ' nines'} is always a 1 followed by ${n === 1 ? 'one zero' : n + ' zeros'}.</p>`,
      });
    }
    return r.finish();
  }

  AlgoLab.register({
    id: 'plus-one',
    category: 'Math & Geometry',
    title: 'Plus One',
    subtitle: 'Add one from the right, a 9 rolls over and carries',
    goal: 'A number is given as a list of its digits. Add one to it and return the new list of digits.',
    complexity: 'O(n) time · O(1) extra space (O(n) when all digits are 9)',
    idea: both('A large number is stored one digit per array cell, and one must be added. Turning the digits into an <code>int</code> overflows for long inputs. Add like on paper instead: from the right, a digit below 9 goes up by one and the work is over, while a 9 becomes 0 and passes a carry to the left. Only a number made of nines needs a longer array.',
      'A large number is stored one digit per list cell, and one must be added. Turning the digits into one number and back does far more work than needed. Add like on paper instead: from the right, a digit below 9 goes up by one and the work is over, while a 9 becomes 0 and passes a carry to the left. Only a number made of nines needs a longer list.'),
    insight: `digit &lt; 9   <span class="k">→ digit + 1, return at once</span>
digit == 9  <span class="k">→ write 0, carry 1 to the left</span>
<span class="k">all nines → 1 followed by zeros (one cell longer)</span>`,
    code: {
      lang: 'Java',
      lines: [
        'static int[] plusOne(int[] digits) {',
        '    for (int i = digits.length - 1; i >= 0; i--) {',
        '        if (digits[i] < 9) {',
        '            digits[i]++;',
        '            return digits;',
        '        }',
        '        digits[i] = 0;',
        '    }',
        '    int[] result = new int[digits.length + 1];',
        '    result[0] = 1;',
        '    return result;',
        '}',
      ],
    },
    inputs: [
      { id: 'digits', label: 'digits (up to 8, each 0 to 9)', type: 'ints', max: 8, min: 1, lo: 0, hi: 9, value: [1, 2, 9, 9] },
    ],
    presets: [
      { label: 'carry twice: 1299', values: { digits: [1, 2, 9, 9] } },
      { label: 'no carry: 123', values: { digits: [1, 2, 3] } },
      { label: 'all nines: 999', values: { digits: [9, 9, 9] } },
      { label: 'single 0', values: { digits: [0] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the digit being changed' },
      { tone: 'match', label: 'accepted: the digit that took the 1, ending the work' },
      { tone: 'done', label: 'finished: a 9 that rolled over to 0' },
    ],
    openAt: 2,
    build,
  });
})();
