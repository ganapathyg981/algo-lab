/* Assign Cookies: sort both lists, then give the smallest cookie that is big enough to the least greedy child. */
(function () {
  const { recorder, both } = AlgoLab;

  function build({ g, s }, L) {
    let kids = g.slice(), cookies = s.slice();
    const r = recorder(['Sort', 'Hand out cookies']);
    /* the answer strip shows only what a step carries, so every step carries the running answer */
    const step = o => r.step(o.answer || !(child > 0) ? o : { ...o, answer: { label: 'Content so far', text: child } });
    let child = 0, cookie = 0, sorted = false;
    const kidTone = {}, cookieTone = {};          /* index -> tone that stays for the rest of the run */
    const pairs = [];                             /* "cookie → child" for the final sentence */

    const views = (o = {}) => [
      { type: 'array', label: sorted ? 'g: how big a cookie each child needs (sorted)' : 'g: how big a cookie each child needs (as given)',
        items: kids, marks: { ...kidTone, ...(o.kids || {}) }, pointers: { child: o.ptr ? child : null } },
      { type: 'array', label: sorted ? 's: cookie sizes (sorted)' : 's: cookie sizes (as given)',
        items: cookies, marks: { ...cookieTone, ...(o.cookies || {}) }, pointers: { cookie: o.ptr ? cookie : null } },
      { type: 'vars', items: { child: o.ptr ? child : '–', cookie: o.ptr ? cookie : '–', 'children content': o.ptr ? child : 0 }, hot: o.hot || [] },
    ];

    step({
      phase: 0, lines: [1], views: views(),
      html: `<p><b>Goal:</b> ${kids.length} ${kids.length === 1 ? 'child wants' : 'children want'} a cookie. Each child has a number: the smallest cookie size that makes that child content. Each child gets at most one cookie and each cookie goes to at most one child. With cookies of sizes [${cookies.join(', ')}], make as many children content as possible.</p>`
        + `<p><b>The plan:</b> trying every way to pair cookies with children is far too slow. The trick: sort both lists, then walk through the cookies from smallest to largest and offer each one to the child who needs the least. That is a <b>greedy</b> method: take the choice that looks best right now and never go back.</p>`,
    });
    step({
      lines: [1], views: views(),
      html: `<p><b>Reading the picture:</b> the row <code>g</code> has one cell per child, holding the size that child needs. The row <code>s</code> has one cell per cookie, holding its size. Positions (indices) are counted from 0. Two <b>pointers</b>, markers that sit on one cell each, will appear: <code>child</code> on the child being served and <code>cookie</code> on the cookie being offered. The chips show both pointers as numbers and how many children are content so far.</p>`,
    });

    kids = kids.slice().sort((a, b) => a - b);
    cookies = cookies.slice().sort((a, b) => a - b);
    sorted = true;
    step({
      lines: [2, 3, 4], views: views({ ptr: true, hot: ['child', 'cookie'] }),
      html: `<p>${L('<code>Arrays.sort</code> puts both lists in order', '<code>g.sort()</code> and <code>s.sort()</code> put both lists in order')}, smallest first: children [${kids.join(', ')}], cookies [${cookies.join(', ')}].</p>`
        + `<p>Both pointers start at index 0: the child who needs the least, and the smallest cookie. Because <code>child</code> only moves forward when a child gets a cookie, its value is also the count of content children.</p>`,
    });

    let saidFeed = false, saidSmall = false;
    while (child < kids.length && cookie < cookies.length) {
      const need = kids[child], size = cookies[cookie];
      if (size >= need) {
        kidTone[child] = 'match'; cookieTone[cookie] = 'match';
        pairs.push(`a size ${size} cookie to the child needing ${need}`);
        const c0 = child, k0 = cookie;
        child++; cookie++;
        step({
          phase: 1, lines: [5, 6, 7, 9], views: views({ ptr: true, hot: ['child', 'cookie', 'children content'] }),
          answer: { label: 'Content so far', text: child },
          html: `<p>Offer cookie ${k0} (size ${size}) to child ${c0} (needs ${need}).</p><div class="calc">s[${k0}] &gt;= g[${c0}] → ${size} &gt;= ${need} → <b>yes, big enough</b></div>`
            + `<p><span class="eq">The child takes it and is content.</span> ${saidFeed ? 'Both pointers move on.' : `Both pointers move on: <code>${L('child++', 'child += 1')}</code> to the next child, <code>${L('cookie++', 'cookie += 1')}</code> because this cookie is used.${L(' (<code>++</code> adds 1.)', '')}`}</p>`,
        });
        saidFeed = true;
      } else {
        cookieTone[cookie] = 'dim';
        const k0 = cookie;
        cookie++;
        step({
          phase: 1, lines: [5, 6, 9], views: views({ ptr: true, kids: { [child]: 'cur' }, hot: ['cookie'] }),
          html: `<p>Offer cookie ${k0} (size ${size}) to child ${child} (needs ${need}).</p><div class="calc">s[${k0}] &gt;= g[${child}] → ${size} &gt;= ${need} → <b>no, too small</b></div>`
            + `<p><span class="no">This cookie is set aside for good.</span> ${saidSmall ? `Child ${child} keeps waiting for a bigger cookie, so only <code>cookie</code> moves.` : `Child ${child} needs the least of everyone still waiting, so a cookie too small for this child is too small for all of them. Nothing is lost by dropping it. Only <code>cookie</code> moves; the child keeps waiting.`}</p>`,
        });
        saidSmall = true;
      }
    }

    for (let k = cookie; k < cookies.length; k++) cookieTone[k] = 'dim';
    for (let k = child; k < kids.length; k++) kidTone[k] = 'bad';
    const why = child >= kids.length
      ? `Every child has a cookie, so the loop stops (<code>child</code> = ${child} is past the last child).`
      : `The cookies have run out (<code>cookie</code> = ${cookie} is past the last cookie), so the loop stops. ${kids.length - child === 1 ? `The child needing ${kids[child]} gets` : `The children needing ${kids.slice(child).join(', ')} get`} nothing.`;
    step({
      phase: 1, lines: [5, 11], views: views({ ptr: true }), done: true, answer: { label: 'Content children', text: child },
      html: `<p>${why}</p><p><span class="eq">Return child = ${child}.</span>${pairs.length ? ` Handed out: ${pairs.join('; ')}.` : ' No cookie was big enough for anyone.'}</p>`
        + `<p><b>Why the greedy choice is safe:</b> the child who needs the least is the easiest to please, and the smallest cookie that fits is the least valuable one that works. Spending it there never blocks a better plan: any plan that gives this cookie to a needier child could swap the two children and be no worse.</p>`,
    });
    return r.finish();
  }

  const insight = (feed, skip) => `<span class="k">both lists sorted, child = least greedy child still waiting</span>
s[cookie] &gt;= g[child]   <span class="k">→ content: ${feed}</span>
s[cookie] &lt;  g[child]   <span class="k">→ too small for everyone left: ${skip}</span>
<span class="k">answer = child (how many were served)</span>`;

  AlgoLab.register({
    id: 'assign-cookies',
    category: 'Greedy',
    title: 'Assign Cookies',
    subtitle: 'Smallest cookie that fits goes to the least greedy child',
    goal: 'Hand out cookies so that as many children as possible get one that is big enough for them.',
    complexity: 'O(n log n) time · O(1) space',
    idea: 'Each child needs a cookie of at least a certain size; each cookie feeds one child. Trying every pairing is exponential. Sort both lists and walk them with two pointers: a cookie that is too small for the least greedy child is useless to everyone, and a cookie that fits is best spent right there.',
    insight: both(insight('child++, cookie++', 'cookie++'), insight('child += 1, cookie += 1', 'cookie += 1')),
    code: {
      lang: 'Java',
      lines: [
        'static int findContentChildren(int[] g, int[] s) {',
        '    Arrays.sort(g);',
        '    Arrays.sort(s);',
        '    int child = 0, cookie = 0;',
        '    while (child < g.length && cookie < s.length) {',
        '        if (s[cookie] >= g[child]) {',
        '            child++;      // this child is content',
        '        }',
        '        cookie++;         // used, or too small for anyone',
        '    }',
        '    return child;',
        '}',
      ],
    },
    inputs: [
      { id: 'g', label: 'g: what each child needs (up to 7)', type: 'ints', max: 7, min: 1, lo: 1, hi: 99, value: [3, 1, 5, 2] },
      { id: 's', label: 's: cookie sizes (up to 8)', type: 'ints', max: 8, min: 1, lo: 1, hi: 99, value: [1, 4, 1, 2, 3] },
    ],
    presets: [
      { label: 'some cookies too small', values: { g: [3, 1, 5, 2], s: [1, 4, 1, 2, 3] } },
      { label: 'cookies run out', values: { g: [1, 2, 3], s: [1, 1] } },
      { label: 'everyone content', values: { g: [1, 2], s: [1, 2, 3] } },
      { label: 'no cookie fits', values: { g: [5, 6], s: [1, 2, 3] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on now: the child still waiting' },
      { tone: 'match', label: 'accepted: a content child and the cookie it got' },
      { tone: 'bad', label: 'rejected: a child left without a cookie' },
      { tone: 'dim', label: 'ruled out: a cookie too small for anyone left, or never needed' },
    ],
    answerHint: 'No child served yet',
    openAt: 3,
    build,
  });
})();
