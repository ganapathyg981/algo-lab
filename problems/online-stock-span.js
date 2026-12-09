/* Online Stock Span: a stack of (price, span) pairs, prices shrinking toward the top. */
(function () {
  const { recorder } = AlgoLab;

  function build({ prices }, L) {
    const n = prices.length;
    const r = recorder(['Prices arrive']);
    const stack = [];                          /* { price, span, day } */
    const spans = prices.map(() => null);
    const pair = e => `${e.price}, span ${e.span}`;

    const views = (i, span, o = {}) => [
      { type: 'array', label: 'prices, one arrives per day', items: prices, marks: o.marks || {}, pointers: { today: i },
        window: i != null && span != null ? [i - span + 1, i] : undefined },
      { type: 'array', label: 'span returned for each day', items: spans, marks: o.spanMarks || {} },
      { type: 'vars', items: [['price', i == null ? '–' : prices[i]], ['span', span ?? '–']], hot: o.hot || [] },
      { type: 'array', kind: 'stack', label: 'stack: (price, span) pairs, every price larger than the one above it',
        items: stack.map(pair), marks: o.stackMarks || {}, emptyText: '(empty)' },
    ];

    r.step({
      lines: [2], views: views(null, null),
      html: `<p><b>Goal:</b> the prices ${prices.join(', ')} arrive one per day. For each day, report its <b>span</b>: how many days in a row, ending today and counting today, had a price less than or equal to today's.</p>`
        + `<p><b>The plan:</b> walking back day by day for every new price is slow, because the same days get counted again and again. Instead keep a <b>stack</b>, a pile where the last item put in is the first taken out, of (price, span) pairs. A new price swallows every smaller pair on top and adds their spans to its own.</p>`,
    });
    r.step({
      lines: [2], views: views(null, null),
      html: `<p><b>Reading the picture:</b> the top row holds the prices, and the pointer <code>today</code> marks the one that has just arrived (the code never sees later ones). The shaded band covers the days counted in today's span. The second row collects the span returned for each day. The chips show today's <code>price</code> and its <code>span</code> so far. At the bottom is the stack, newest pair on top. ${L('<code>Deque</code> is the Java class used as that stack, and each <code>int[]</code> in it holds two numbers: a price and its span.', 'In the code the stack is a plain Python list whose end is the top, and each item in it is a tuple <code>(price, span)</code>: two numbers kept together, a price and its span.')}</p>`,
    });

    let saidPop = false, saidBlock = false;
    for (let i = 0; i < n; i++) {
      const p = prices[i];
      let span = 1;
      r.step({
        lines: [4, 5], views: views(i, span, { marks: { [i]: 'cur' }, hot: ['price', 'span'] }),
        html: `<p>Day ${i}: the price <b>${p}</b> arrives, so <code>next(${p})</code> is called. Start with <code>span = 1</code>, because today always counts.</p>`,
      });
      while (stack.length && stack[stack.length - 1].price <= p) {
        const e = stack.pop();
        const before = span;
        span += e.span;
        const first = !saidPop;
        saidPop = true;
        r.step({
          lines: [6, 7], views: views(i, span, { marks: { [i]: 'cur', [e.day]: 'read' }, hot: ['span'] }),
          html: `<p>The top of the stack was (${pair(e)}), the price from day ${e.day}.</p><div class="calc">${e.price} &le; ${p}, so span = ${before} + ${e.span} = <b>${span}</b></div>`
            + (first
              ? `<p>That price is not higher than today's, so it belongs to today's span, and so does every day it had already counted (here ${e.span === 1 ? 'just itself' : `${e.span} days`}). Add its whole span in one go and pop it. The picture shows the moment after the pop.</p><p>Popping is safe: any later price that reaches back over ${p} will also cover ${e.price}, and today's pair will carry that count.</p>`
              : `<p>It is not higher than ${p}, so its ${e.span === 1 ? 'day joins' : `${e.span} days join`} today's span. It is popped, and the band now covers days ${i - span + 1} to ${i}.</p>`),
        });
      }
      const top = stack[stack.length - 1];
      stack.push({ price: p, span, day: i });
      spans[i] = span;
      const marks = { [i]: 'cur' }, stackMarks = { [stack.length - 1]: 'cur' };
      let why;
      if (!top) {
        why = `The stack is empty, so no earlier price is higher than ${p}: ${i === 0 ? 'this is the first day' : `every day so far is in the span`}.`;
      } else {
        marks[top.day] = 'read';
        stackMarks[stack.length - 2] = 'read';
        why = `The top of the stack is (${pair(top)}). <b>${top.price} &gt; ${p}</b>, so day ${top.day} stops the run of smaller-or-equal prices.`;
        if (!saidBlock) {
          saidBlock = true;
          why += ` Nothing below it needs checking: the span must be days in a row, and it is broken here.`;
        }
      }
      r.step({
        lines: [6, 9, 10], views: views(i, span, { marks, stackMarks, spanMarks: { [i]: 'match' }, hot: ['span'] }),
        html: `<p>${why}</p><p>Push (${p}, span ${span}) so later days can reuse this count, and <span class="eq">return ${span}</span>.</p>`,
      });
    }

    const all = {};
    spans.forEach((_, k) => { all[k] = 'match'; });
    r.step({
      lines: [10], views: views(null, null, { spanMarks: all }), done: true, answer: { label: 'Spans', text: spans.join(', ') },
      html: `<p><span class="eq">The spans are ${spans.join(', ')}.</span> They are correct because a pair is popped only by a price at least as large, and that price takes over the pair's whole count, so no day is missed or counted twice.</p><p>Each price is pushed once and popped at most once, so the work is small even for a long stream.</p>`,
    });
    return r.finish();
  }

  AlgoLab.register({
    id: 'online-stock-span',
    category: 'Stack',
    title: 'Online Stock Span',
    subtitle: 'A stack of (price, span) pairs that swallows smaller prices',
    goal: 'For each day\'s price, count how many days in a row up to today had a price no higher than today\'s.',
    complexity: 'O(1) per price on average · O(n) space',
    idea: 'Prices arrive one per day, and each day needs its span: the number of days in a row, ending today, with a price less than or equal to today\'s. Walking backwards for every price can take n steps each time. A stack of (price, span) pairs lets a new price jump over whole runs of smaller prices at once.',
    insight: `span = 1                       <span class="k">today counts</span>
while top.price &lt;= price        <span class="k">→ span += top.span, pop</span>
push (price, span)             <span class="k">prices on the stack shrink toward the top</span>`,
    code: {
      lang: 'Java',
      lines: [
        'class StockSpanner {',
        '    Deque<int[]> stack = new ArrayDeque<>();   // {price, span}',
        '',
        '    public int next(int price) {',
        '        int span = 1;',
        '        while (!stack.isEmpty() && stack.peek()[0] <= price) {',
        '            span += stack.pop()[1];',
        '        }',
        '        stack.push(new int[]{price, span});',
        '        return span;',
        '    }',
        '}',
      ],
    },
    inputs: [
      { id: 'prices', label: 'prices (up to 10)', type: 'ints', max: 10, min: 1, lo: 1, hi: 999, value: [100, 80, 60, 70, 60, 75, 85] },
    ],
    presets: [
      { label: 'classic', values: { prices: [100, 80, 60, 70, 60, 75, 85] } },
      { label: 'always rising', values: { prices: [10, 20, 30, 40, 50] } },
      { label: 'always falling', values: { prices: [50, 40, 30, 20, 10] } },
      { label: 'equal prices', values: { prices: [30, 30, 30, 20, 30] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: today\'s price and its pair on the stack' },
      { tone: 'read', label: 'comparing: the earlier price checked against today\'s' },
      { tone: 'match', label: 'accepted: a span that has been returned' },
      { label: 'shaded band = the days counted in today\'s span' },
    ],
    answerHint: 'One span is returned per price.',
    openAt: 9,
    build,
  });
})();
