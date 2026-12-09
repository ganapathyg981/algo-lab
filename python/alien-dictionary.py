from collections import deque


def alien_order(words: list[str]) -> str:  #@1
    adj = {}  # letter -> the letters that come after it, as dict keys (kept in the order added)  #@2
    indeg = {}  #@3
    for w in words:  #@4
        for c in w:  #@5
            adj.setdefault(c, {})  #@6
            indeg.setdefault(c, 0)  #@7
    for i in range(len(words) - 1):  #@9
        a, b = words[i], words[i + 1]  #@10
        n, j = min(len(a), len(b)), 0  #@11
        while j < n and a[j] == b[j]:  #@12
            j += 1  #@12
        if j == n:  # one word is the start of the other  #@13
            if len(a) > len(b):  #@14
                return ""  #@14
            continue  #@15
        x, y = a[j], b[j]  #@17
        if y not in adj[x]:  # skip a rule we already have  #@18
            adj[x][y] = True  # a dict used as a set that keeps its order  #@18
            indeg[y] += 1  #@19
    q = deque()  #@21
    for c in indeg:  #@22
        if indeg[c] == 0:  #@23
            q.append(c)  #@23
    order = []  #@24
    while q:  #@25
        c = q.popleft()  #@26
        order.append(c)  #@27
        for y in adj[c]:  #@28
            indeg[y] -= 1  #@29
            if indeg[y] == 0:  #@30
                q.append(y)  #@30
    if len(order) < len(indeg):  #@33
        return ""  #@33
    return "".join(order)  #@34

# ---- tests (not shown in the app) ----
assert alien_order(["wrt", "wrf", "er", "ett", "rftt"]) == "wertf"
assert alien_order(["ba", "bc", "ac", "cab", "cabd"]) == "bdac"
assert alien_order(["ab", "bc", "ca", "ab"]) == ""
assert alien_order(["abc", "ab"]) == ""
assert alien_order(["z"]) == "z"
assert alien_order(["z", "z"]) == "z"
assert alien_order(["ab", "abc"]) == "abc"
# the answer must be the same on every run (try PYTHONHASHSEED=0, 1, 2, ...):
# letters nothing points into start in the order they first appear,
# and a letter's followers are visited in the order the rules were learned
assert alien_order(["a", "b", "xa", "xc"]) == "abcx"
assert alien_order(["zx", "zc", "zb", "za", "y"]) == "zxycba"
assert alien_order(["tz", "ty", "tx", "s", "r", "q", "p"]) == "tzsyrxqp"
assert alien_order(["qp", "qo", "qn", "wm", "wl", "e"]) == "qpmwolen"
assert alien_order(["d", "c", "db", "da", "a"]) == ""

import random


def _check(letters_order, n_words):
    # build words sorted by a hidden alphabet, then confirm the answer keeps them sorted
    rank = {ch: k for k, ch in enumerate(letters_order)}
    ws = ["".join(random.choice(letters_order) for _ in range(random.randint(1, 4)))
          for _ in range(n_words)]
    ws.sort(key=lambda w: [rank[ch] for ch in w])
    got = alien_order(ws)
    assert sorted(got) == sorted(set("".join(ws))), (ws, got)
    pos = {ch: k for k, ch in enumerate(got)}
    assert ws == sorted(ws, key=lambda w: [pos[ch] for ch in w]), (ws, got)


random.seed(11)
for _ in range(200):
    alphabet = random.sample("abcdef", random.randint(1, 6))
    _check(alphabet, random.randint(1, 8))
