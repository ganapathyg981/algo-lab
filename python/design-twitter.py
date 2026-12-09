import heapq


class Twitter:  #@1
    def __init__(self):
        self.clock = 0  # +1 per tweet: larger = newer  #@2
        # user -> list of (time, tweet_id), oldest first
        self.tweets = {}  #@4
        self.follows = {}  #@5

    def post_tweet(self, user: int, tweet_id: int) -> None:  #@7
        if user not in self.tweets:  #@8
            self.tweets[user] = []  #@8
        self.tweets[user].append((self.clock, tweet_id))  #@9
        self.clock += 1  #@9

    def get_news_feed(self, user: int) -> list[int]:  #@11
        # max-heap of (time, id, author, index);
        # heapq is a min-heap, so the time is stored negated
        heap = []  #@13,14
        authors = set(self.follows.get(user, set()))  #@15,16
        authors.add(user)  #@17
        for a in authors:  #@18
            tweet_list = self.tweets.get(a)  #@19
            if tweet_list is None:  #@20
                continue  #@20
            i = len(tweet_list) - 1  # its newest tweet  #@21
            t = tweet_list[i]  #@22
            heapq.heappush(heap, (-t[0], t[1], a, i))  #@23
        feed = []  #@25
        while heap and len(feed) < 10:  #@26
            top = heapq.heappop(heap)  # newest candidate  #@27
            feed.append(top[1])  #@28
            i = top[3] - 1  # same author, one older  #@29
            if i < 0:  #@30
                continue  #@30
            t = self.tweets[top[2]][i]  #@31
            heapq.heappush(heap, (-t[0], t[1], top[2], i))  #@32
        return feed  #@34

    def follow(self, a: int, b: int) -> None:  #@36
        if a not in self.follows:  #@37
            self.follows[a] = set()  #@37
        self.follows[a].add(b)  #@38

    def unfollow(self, a: int, b: int) -> None:  #@40
        s = self.follows.get(a)  #@41
        if s is not None:  #@42
            s.discard(b)  #@42

# ---- tests (not shown in the app) ----
def _run(ops):
    tw = Twitter()
    out = []
    for op in ops:
        name, args = op[0], op[1:]
        if name == "postTweet":
            tw.post_tweet(*args)
        elif name == "getNewsFeed":
            out.append(tw.get_news_feed(*args))
        elif name == "follow":
            tw.follow(*args)
        else:
            tw.unfollow(*args)
    return out


assert _run([["postTweet", 1, 5], ["getNewsFeed", 1], ["follow", 1, 2], ["postTweet", 2, 6],
             ["getNewsFeed", 1], ["unfollow", 1, 2], ["getNewsFeed", 1]]) == [[5], [6, 5], [5]]
assert _run([["postTweet", 1, 10], ["postTweet", 2, 20], ["postTweet", 1, 11],
             ["postTweet", 3, 30], ["postTweet", 2, 21], ["postTweet", 1, 12], ["follow", 1, 2],
             ["follow", 1, 3], ["getNewsFeed", 1], ["getNewsFeed", 2]]) == [
    [12, 21, 30, 11, 20, 10], [21, 20]]
assert _run([["postTweet", 1, 1], ["postTweet", 2, 2], ["postTweet", 1, 3], ["postTweet", 2, 4],
             ["postTweet", 1, 5], ["postTweet", 2, 6], ["postTweet", 1, 7], ["postTweet", 2, 8],
             ["postTweet", 1, 9], ["postTweet", 2, 10], ["postTweet", 1, 11], ["follow", 1, 2],
             ["getNewsFeed", 1]]) == [[11, 10, 9, 8, 7, 6, 5, 4, 3, 2]]
assert _run([["getNewsFeed", 1], ["follow", 1, 2], ["unfollow", 1, 3], ["getNewsFeed", 1],
             ["postTweet", 2, 7], ["getNewsFeed", 1], ["unfollow", 1, 2],
             ["getNewsFeed", 1]]) == [[], [], [7], []]
# following yourself must not duplicate tweets
assert _run([["postTweet", 1, 5], ["follow", 1, 1], ["getNewsFeed", 1]]) == [[5]]
