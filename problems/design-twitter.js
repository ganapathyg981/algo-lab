/* Design Twitter: per-user tweet lists plus a max-heap that merges the newest tweets of the followed users.
   The run is a list of calls taken from the preset. The heap is drawn as a sorted row (newest first). */
(function () {
  const { recorder, both } = AlgoLab;
  const SHORT = { postTweet: 'post', getNewsFeed: 'feed', follow: 'follow', unfollow: 'unfollow' };

  function build({ ops }, L) {
    const POST = L('postTweet', 'post_tweet'), FEED = L('getNewsFeed', 'get_news_feed');
    const CLK = L('clock', 'self.clock'), TW = L('tweets', 'self.tweets'), FOL = L('follows', 'self.follows');
    const NIL = L('null', 'None'), LANG = L('Java', 'Python');
    const tup = e => `(${-e.time}, ${e.id}, ${e.user}, ${e.i})`;     /* what the Python heap holds: the time negated */
    const r = recorder(['Run the calls']);
    const users = [...new Set(ops.flatMap(o => o[0] === 'postTweet' ? [o[1]] : o.slice(1)))].sort((a, b) => a - b);
    const tweets = {}, follows = {};       /* user -> [{ time, id }] oldest first; user -> Set of users */
    let clock = 0, at = -1;
    const calls = ops.map(o => `${SHORT[o[0]]}(${o.slice(1).join(',')})`);
    const W = 6;                           /* the calls table shows at most W calls at a time, around the current one */
    const results = ops.map(() => '');
    const width = Math.max(1, ...users.map(u => ops.filter(o => o[0] === 'postTweet' && o[1] === u).length));
    let heap = [], feed = [];              /* heap entries { time, id, user, i }, newest first */

    const views = (o = {}) => {
      const cm = {};
      const from = Math.max(0, Math.min(at - 3, ops.length - W)), to = Math.min(ops.length, from + W);
      for (let j = from; j < to; j++) if (j < at) { cm['0,' + (j - from)] = 'done'; cm['1,' + (j - from)] = 'done'; }
      if (at >= 0 && at < ops.length) cm['0,' + (at - from)] = 'cur';
      if (o.res) cm['1,' + (at - from)] = 'match';
      const cells = users.map(u => { const row = (tweets[u] || []).map(t => `#${t.id}\u00a0t=${t.time}`); while (row.length < width) row.push(''); return row; });
      const tm = {};
      (o.taken || []).forEach(e => { tm[users.indexOf(e.user) + ',' + e.i] = 'match'; });
      heap.forEach(e => { tm[users.indexOf(e.user) + ',' + e.i] = 'path'; });
      Object.entries(o.tweetMarks || {}).forEach(([k, v]) => { tm[k] = v; });
      const fv = {};
      users.forEach(u => { fv[`${FOL}[${u}]`] = follows[u] && follows[u].size ? '{' + [...follows[u]].sort((a, b) => a - b).join(', ') + '}' : L('{}', 'set()'); });
      return [
        { type: 'grid', label: ops.length > W ? `the calls and what each returned (calls ${from + 1} to ${to} of ${ops.length})` : 'the calls, in order, and what each one returned',
          cells: [calls.slice(from, to), results.slice(from, to)], colLabels: calls.slice(from, to).map((_, x) => String(from + x + 1)), rowLabels: ['call', 'returns'], marks: cm },
        { type: 'grid', label: `${TW}: each user's own list, oldest on the left (#tweetId t=time)`, cells, rowLabels: users.map(u => 'user\u00a0' + u), marks: tm },
        { type: 'vars', items: { [CLK]: clock, ...fv }, hot: o.hot || [] },
        { type: 'array', label: L('heap, drawn as a sorted row (newest first): #tweetId t=time, author', 'heap, drawn as a sorted row (smallest first, so newest first): (-time, tweet id, author, index)'), items: heap.map(e => L(`#${e.id} t=${e.time}, user ${e.user}`, tup(e))), marks: o.heapMarks || Object.fromEntries(heap.map((_, j) => [j, 'path'])), showIndex: false, emptyText: '(empty heap)' },
        { type: 'array', label: `feed: the list being built for this ${FEED}`, items: feed.map(e => '#' + e.id), marks: o.feedMarks || Object.fromEntries(feed.map((_, j) => [j, 'match'])), showIndex: false, emptyText: '(empty)' },
      ];
    };

    r.step({
      lines: [1, 2, 4, 5], views: views(),
      html: `<p><b>Goal:</b> build a tiny Twitter and answer these ${ops.length} calls. Users post tweets, follow and unfollow each other, and ask for their news feed: the <b>10 newest</b> tweet ids written by themselves or by people they follow, newest first.</p>`
        + `<p><b>The plan:</b> gathering every tweet of every followed user and sorting them all is slow when people have many tweets. The trick: each user's own list is already in time order, so only the newest unread tweet of each author can be next. Keep just those candidates in a store that hands over the newest, and take 10.</p>`,
    });
    r.step({
      lines: [2, 4, 5], views: views(),
      html: `<p><b>Reading the picture:</b> the top table lists the calls by number (<code>post</code> is short for <code>${POST}</code>, <code>feed</code> for <code>${FEED}</code>) and what each returns${ops.length > W ? `, ${W} at a time` : ''}. ${L('<code>tweets</code> is a hash map (a lookup table: give it a key, get the value at once)', '<code>self.tweets</code> is a dictionary (a <code>dict</code>, Python\'s hash map: a lookup table where you give it a key and get the value at once)')} from a user to that user's list of tweets, each stamped with <code>${CLK}</code>, a counter that goes up by one per tweet, so a larger time means newer. <code>${FOL}</code> maps a user to the set of users they follow.${L('', ' <code>self</code> is the Twitter object itself: <code>self.tweets</code> means \"this object\'s tweets\".')}</p>`
        + L(`<p>The store is a <b>max-heap</b>, a collection that always gives back its largest value first, here the tweet with the largest time. Its inner tree shape is not the point, so it is drawn as a row sorted newest first: the leftmost cell is what <code>poll()</code> takes.</p>`,
          `<p>The store is a <b>heap</b>, a collection that always gives back one extreme value first. Python's <code>heapq</code> module keeps a heap inside a plain list and always gives back the <i>smallest</i> entry. The feed wants the newest tweet, the largest time, so each entry is a tuple (a fixed group of values) that starts with the time negated: <code>(-time, tweet id, author, index)</code>. The largest time is then the smallest <code>-time</code>. The heap's inner order is not the point, so it is drawn as a row sorted smallest first: the leftmost cell is what <code>heapq.heappop(heap)</code> takes.</p>`),
    });

    const seen = {};
    const again = kind => { seen[kind] = (seen[kind] || 0) + 1; return seen[kind] > 2; };
    const insert = e => { let h = 0; while (h < heap.length && heap[h].time > e.time) h++; heap.splice(h, 0, e); return h; };
    let saidAbsent = false, saidLambda = false;

    ops.forEach((op, j) => {
      at = j;
      const [fn, a, b] = op;
      heap = []; feed = [];
      if (fn === 'postTweet') {
        const fresh = !tweets[a];
        (tweets[a] = tweets[a] || []).push({ time: clock, id: b });
        const i = tweets[a].length - 1;
        clock++;
        results[j] = '–';
        let note = '';
        if (fresh && !saidAbsent) { saidAbsent = true; note = L(`<p><code>putIfAbsent</code> means: if user ${a} has no list yet, store an empty one, otherwise do nothing. <code>clock++</code> uses the current value and then adds 1.</p>`,
          `<p><code>if user not in self.tweets</code> asks: has user ${a} no list yet? If so, an empty one is stored first. The tweet is appended as the tuple <code>(self.clock, tweet_id)</code>, a fixed pair of values, and then <code>self.clock += 1</code> adds 1.</p>`); }
        r.step({
          lines: [7, 8, 9], routine: again('post'), recap: `${POST}(${a}, ${b}): tweet #${b} stored in user ${a}'s list with time ${clock - 1}`,
          views: views({ tweetMarks: { [users.indexOf(a) + ',' + i]: 'cur' }, hot: ['clock'] }),
          html: `<p><code>${POST}(${a}, ${b})</code>: user ${a} posts tweet #${b}. It goes on the end of user ${a}'s own list, stamped with the time ${clock - 1}, and <code>${CLK}</code> moves on to ${clock}.</p>${note}`,
        });
      } else if (fn === 'follow') {
        const had = follows[a] && follows[a].has(b);
        (follows[a] = follows[a] || new Set()).add(b);
        results[j] = '–';
        r.step({
          lines: [36, 37, 38], routine: again('follow'), recap: `follow(${a}, ${b}): ${FOL}[${a}] is now {${[...follows[a]].sort((x, y) => x - y).join(', ')}}`,
          views: views({ hot: [`${FOL}[${a}]`] }),
          html: `<p><code>follow(${a}, ${b})</code>: add ${b} to the set of users that user ${a} follows. ${had ? `${b} was already in it, and a set keeps each value once, so nothing changes.` : `A set keeps each value once and can add, remove or look up a value at once.`}</p>`,
        });
      } else if (fn === 'unfollow') {
        const had = follows[a] && follows[a].has(b);
        if (had) follows[a].delete(b);
        results[j] = '–';
        r.step({
          lines: [40, 41, 42], views: views({ hot: [`${FOL}[${a}]`] }),
          html: `<p><code>unfollow(${a}, ${b})</code>: ${had ? `remove ${b} from the set of users that user ${a} follows. User ${b}'s tweets stay in user ${b}'s list. They will simply not be looked at for user ${a}'s feed.`
            : follows[a] ? `user ${a} is not following ${b}, so ${L('<code>remove</code> finds nothing', '<code>s.discard(b)</code> finds nothing (<code>discard</code> removes a value only if it is there)')} and the set stays as it is.` : `user ${a} has never followed anyone, so <code>${FOL}.get(${a})</code> returns <code>${NIL}</code>, ${LANG}'s word for "nothing here". The <code>${L('s != null', 's is not None')}</code> check sees that and skips the removal, so the call cannot crash.`}</p>`,
        });
      } else if (fn === 'getNewsFeed') {
        const authors = [...new Set([...(follows[a] || []), a])].sort((x, y) => x - y);
        r.step({
          lines: [11, 13, 14, 15, 16, 17], views: views({ hot: [`${FOL}[${a}]`] }),
          html: `<p><code>${FEED}(${a})</code>: whose tweets count? Copy the set <code>${FOL}[${a}]</code> and add user ${a}, because your own tweets appear in your feed too. (${L('<code>getOrDefault</code>', '<code>self.follows.get(user, set())</code>')} hands back an empty set if user ${a} has never followed anyone.)</p><div class="calc">authors = {${authors.join(', ')}}</div>`
            + `<p>${L('A fresh, empty heap is made for this call.', 'A fresh, empty list is made for this call. <code>heapq</code> will keep it in heap order.')}${saidLambda ? '' : (saidLambda = true, L(' <code>(a, b) -&gt; b[0] - a[0]</code> is its ordering rule: compare entries by their first number, the time, larger first.', ' <code>heapq</code> compares tuples by their first value, smallest first. That is why the code puts <code>-time</code> there.'))}</p>`,
        });
        /* seed: the newest tweet of each author */
        seen.seed = seen['take-more'] = seen['take-last'] = 0;   /* every feed shows its first two moves of each kind */
        authors.forEach(u => {
          const list = tweets[u];
          if (!list || !list.length) {
            r.step({
              lines: [18, 19, 20], routine: again('none'), recap: `author ${u} has no tweets, so nothing went into the heap`, views: views(),
              html: `<p>Author ${u} has posted nothing: <code>${TW}.get(${u})</code> returns <code>${NIL}</code>, ${LANG}'s word for "no list here", so <code>continue</code> skips to the next author and nothing goes into the heap.</p>`,
            });
            return;
          }
          const i = list.length - 1;
          const h = insert({ time: list[i].time, id: list[i].id, user: u, i });
          r.step({
            lines: [18, 19, 20, 21, 22, 23], routine: again('seed'), recap: `user ${u}'s newest tweet, #${list[i].id} (time ${list[i].time}), went into the heap`,
            views: views({ heapMarks: { ...Object.fromEntries(heap.map((_, x) => [x, 'path'])), [h]: 'cur' }, tweetMarks: { [users.indexOf(u) + ',' + i]: 'cur' } }),
            html: `<p>Author ${u}: the newest tweet is the last one in user ${u}'s list, at index ${i}: #${list[i].id} with time ${list[i].time}. Only this one goes into the heap, together with its author and index so the code can find the tweet before it later.${L('', ` The time goes in negated, as ${-list[i].time}${list[i].time === 0 ? ' (minus 0 is still 0)' : ''}.`)}</p>`
              + `<div class="calc">${L(`offer {time ${list[i].time}, tweet ${list[i].id}, author ${u}, index ${i}}`, `heapq.heappush(heap, (${-list[i].time}, ${list[i].id}, ${u}, ${i}))`)}</div>`,
          });
        });
        /* merge */
        const taken = [];
        while (heap.length && feed.length < 10) {
          const top = heap.shift();
          feed.push(top); taken.push(top);
          const i = top.i - 1;
          let tail, h = -1;
          if (i >= 0) {
            const t = tweets[top.user][i];
            h = insert({ time: t.time, id: t.id, user: top.user, i });
            tail = `<p>User ${top.user} has an older tweet just before it, at index ${top.i} - 1 = ${i}: #${t.id} with time ${t.time}. It takes the place of #${top.id} as user ${top.user}'s candidate in the heap.</p>`;
          } else tail = `<p>That was user ${top.user}'s oldest tweet (index ${top.i} - 1 = -1 is before the start of the list), so <code>continue</code> jumps back to the loop's check and user ${top.user} adds nothing more to the heap.</p>`;
          const tenth = feed.length === 10;
          r.step({
            lines: i >= 0 ? [26, 27, 28, 29, 30, 31, 32] : [26, 27, 28, 29, 30],
            routine: !tenth && again(i >= 0 ? 'take-more' : 'take-last'),
            recap: `#${top.id} (time ${top.time}, user ${top.user}) was the newest in the heap and joined the feed` + (i >= 0 ? `; user ${top.user}'s next tweet #${tweets[top.user][i].id} replaced it` : ''),
            views: views({ taken, heapMarks: { ...Object.fromEntries(heap.map((_, x) => [x, 'path'])), ...(h >= 0 ? { [h]: 'cur' } : {}) },
              feedMarks: { ...Object.fromEntries(feed.map((_, x) => [x, 'match'])), [feed.length - 1]: 'cur' }, tweetMarks: { [users.indexOf(top.user) + ',' + top.i]: 'cur' } }),
            html: `<p>${L('<code>poll()</code> takes the newest tweet in the heap:', '<code>heapq.heappop(heap)</code> takes the smallest entry in the heap, which is the newest tweet:')} #${top.id} (time ${top.time}${L('', `, stored as ${-top.time}`)}, by user ${top.user}). Every tweet not yet in the feed is either in the heap or older than its author's entry in the heap, so nothing newer exists. It becomes number ${feed.length} in the feed.</p>${tail}`
              + (tenth && heap.length ? `<p><span class="rd">The feed now holds 10 tweets, the limit.</span> The loop stops even though the heap still holds ${heap.length}.</p>` : ''),
          });
        }
        const left = heap.length;
        heap = [];
        results[j] = '[' + feed.map(e => e.id).join(', ') + ']';
        r.step({
          lines: [34], views: views({ taken, res: true }),
          answer: { label: `Feed of user ${a}`, text: results[j] },
          html: feed.length
            ? `<p><span class="eq"><code>${FEED}(${a})</code> returns ${results[j]}</span>, newest first. ${feed.length === 10 && left ? `The loop stopped at 10 tweets, with ${left} older candidate${left === 1 ? '' : 's'} left unused.` : 'The loop stopped because the heap ran empty: there were fewer than 10 tweets to show.'}</p>`
            : `<p>The heap is empty from the start, so the loop never runs. <span class="eq"><code>${FEED}(${a})</code> returns an empty list, [].</span> Nobody that user ${a} can see has posted.</p>`,
        });
      } else throw new Error(`Unknown call "${fn}".`);
    });

    at = ops.length; heap = []; feed = [];
    const feeds = ops.map((o, j) => o[0] === 'getNewsFeed' ? results[j] : null).filter(Boolean);
    r.step({
      lines: [1], views: views(), done: true,
      answer: { label: feeds.length === 1 ? 'Feed returned' : 'Feeds returned', text: feeds.join(', ') || 'none' },
      html: `<p><span class="eq">All ${ops.length} calls are answered.</span> ${feeds.length ? `The feeds were ${feeds.join(', ')}.` : ''}</p>`
        + `<p>Each feed is correct because every author's list is in time order, so the newest unseen tweet overall is always the newest of the authors' current candidates, and that is exactly what the heap hands over each time.</p>`,
    });
    return r.finish();
  }

  const idea = heap => `Each user keeps their own tweets in time order, and a set of who they follow. For a news feed, collecting and sorting every tweet of every followed user is wasteful. Put only the newest tweet of each author in ${heap}. Take the top, then push that author's next-newest tweet. Ten takes and the feed is done.`;

  AlgoLab.register({
    id: 'design-twitter',
    category: 'Heap / Priority Queue',
    title: 'Design Twitter',
    subtitle: 'Merge the newest tweets of everyone you follow with a heap',
    goal: 'Build a small Twitter: people post, follow and unfollow, and each person can ask for the 10 newest tweets from themselves and the people they follow.',
    complexity: both('getNewsFeed: O(f + 10 log f) for f followed users · other calls O(1)', 'get_news_feed: O(f + 10 log f) for f followed users · other calls O(1)'),
    idea: both(idea('a max-heap (a store that gives back its largest first, here the newest)'), idea('a heap (a store that gives back one extreme first; Python\'s <code>heapq</code> gives the smallest, so each time is stored negated and the newest comes out first)')),
    insight: both(`tweets[user]   <span class="k">→ {time, tweetId} pairs, oldest first</span>
follows[user]  <span class="k">→ set of users this user follows</span>
<span class="k">heap holds one candidate per author: their newest unseen tweet</span>
poll() → add to feed → offer that author's previous tweet`,
    `self.tweets[user]   <span class="k">→ (time, tweet_id) tuples, oldest first</span>
self.follows[user]  <span class="k">→ set of users this user follows</span>
<span class="k">heap holds one candidate per author: their newest unseen tweet, as (-time, id, author, index)</span>
heappop → add to feed → heappush that author's previous tweet`),
    code: {
      lang: 'Java',
      lines: [
        'class Twitter {',
        '    int clock = 0;  // +1 per tweet: larger = newer',
        '    // user -> list of {time, tweetId}, oldest first',
        '    Map<Integer, List<int[]>> tweets = new HashMap<>();',
        '    Map<Integer, Set<Integer>> follows = new HashMap<>();',
        '',
        '    void postTweet(int user, int tweetId) {',
        '        tweets.putIfAbsent(user, new ArrayList<>());',
        '        tweets.get(user).add(new int[]{clock++, tweetId});',
        '    }',
        '    List<Integer> getNewsFeed(int user) {',
        '        // max-heap of {time, id, author, index}',
        '        PriorityQueue<int[]> heap =',
        '            new PriorityQueue<>((a, b) -> b[0] - a[0]);',
        '        Set<Integer> authors = new HashSet<>(',
        '            follows.getOrDefault(user, Set.of()));',
        '        authors.add(user);',
        '        for (int a : authors) {',
        '            List<int[]> list = tweets.get(a);',
        '            if (list == null) continue;',
        '            int i = list.size() - 1;  // its newest tweet',
        '            int[] t = list.get(i);',
        '            heap.offer(new int[]{t[0], t[1], a, i});',
        '        }',
        '        List<Integer> feed = new ArrayList<>();',
        '        while (!heap.isEmpty() && feed.size() < 10) {',
        '            int[] top = heap.poll();  // newest candidate',
        '            feed.add(top[1]);',
        '            int i = top[3] - 1;  // same author, one older',
        '            if (i < 0) continue;',
        '            int[] t = tweets.get(top[2]).get(i);',
        '            heap.offer(new int[]{t[0], t[1], top[2], i});',
        '        }',
        '        return feed;',
        '    }',
        '    void follow(int a, int b) {',
        '        follows.putIfAbsent(a, new HashSet<>());',
        '        follows.get(a).add(b);',
        '    }',
        '    void unfollow(int a, int b) {',
        '        Set<Integer> s = follows.get(a);',
        '        if (s != null) s.remove(b);',
        '    }',
        '}',
      ],
    },
    presets: [
      { label: 'post, follow, unfollow', values: { ops: [['postTweet', 1, 5], ['getNewsFeed', 1], ['follow', 1, 2], ['postTweet', 2, 6], ['getNewsFeed', 1], ['unfollow', 1, 2], ['getNewsFeed', 1]] } },
      { label: 'merge three users', values: { ops: [['postTweet', 1, 10], ['postTweet', 2, 20], ['postTweet', 1, 11], ['postTweet', 3, 30], ['postTweet', 2, 21], ['postTweet', 1, 12], ['follow', 1, 2], ['follow', 1, 3], ['getNewsFeed', 1], ['getNewsFeed', 2]] } },
      { label: 'only the 10 newest', values: { ops: [['postTweet', 1, 1], ['postTweet', 2, 2], ['postTweet', 1, 3], ['postTweet', 2, 4], ['postTweet', 1, 5], ['postTweet', 2, 6], ['postTweet', 1, 7], ['postTweet', 2, 8], ['postTweet', 1, 9], ['postTweet', 2, 10], ['postTweet', 1, 11], ['follow', 1, 2], ['getNewsFeed', 1]] } },
      { label: 'empty feeds', values: { ops: [['getNewsFeed', 1], ['follow', 1, 2], ['unfollow', 1, 3], ['getNewsFeed', 1], ['postTweet', 2, 7], ['getNewsFeed', 1], ['unfollow', 1, 2], ['getNewsFeed', 1]] } },
    ],
    legend: [
      { tone: 'cur', label: 'working on: the call being run, the tweet just stored, taken or pushed' },
      { tone: 'match', label: 'accepted: tweets in the feed, the value returned' },
      { tone: 'path', label: 'kept aside: candidates waiting in the heap' },
      { tone: 'done', label: 'finished: calls already answered' },
    ],
    answerHint: both('Each getNewsFeed returns a list of tweet ids, newest first.', 'Each get_news_feed returns a list of tweet ids, newest first.'),
    openAt: 9,
    build,
  });
})();
