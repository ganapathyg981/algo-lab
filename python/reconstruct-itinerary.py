import heapq
from collections import deque

adj: dict[str, list[str]] = {}  # airport -> min-heap of destinations  #@1
route: deque[str] = deque()  #@2


def find_itinerary(tickets: list[list[str]]) -> list[str]:  #@4
    for t in tickets:  # t = [from, to]  #@5
        if t[0] not in adj:  #@6
            adj[t[0]] = []  #@7
        heapq.heappush(adj[t[0]], t[1])  #@8
    dfs("JFK")  #@9
    return list(route)  #@10


def dfs(airport: str) -> None:  #@13
    nxt = adj.get(airport)  #@14
    while nxt:  # not None and not empty  #@15
        dfs(heapq.heappop(nxt))  # smallest ticket  #@16
    route.appendleft(airport)  # stuck here  #@17

# ---- tests (not shown in the app) ----
def _run(tickets):
    # adj and route are module-level (like the Java fields), so start each run clean
    adj.clear()
    route.clear()
    return find_itinerary(tickets)


assert _run([["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "LAX"], ["LAX", "JFK"]]) == [
    "JFK", "SFO", "LAX", "JFK", "ATL"]
assert _run([["JFK", "ATL"], ["ATL", "DEN"], ["ATL", "BOS"], ["BOS", "JFK"], ["DEN", "ORD"],
             ["ORD", "ATL"]]) == ["JFK", "ATL", "DEN", "ORD", "ATL", "BOS", "JFK"]
assert _run([["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]) == [
    "JFK", "MUC", "LHR", "SFO", "SJC"]
assert _run([["JFK", "SFO"]]) == ["JFK", "SFO"]
assert _run([]) == ["JFK"]
assert _run([["JFK", "KUL"], ["JFK", "NRT"], ["NRT", "JFK"]]) == ["JFK", "NRT", "JFK", "KUL"]

import random


def _brute(tickets):
    # smallest route (alphabetically) that uses every ticket once
    best = None

    def go(at, left, path):
        nonlocal best
        if not left:
            if best is None or path < best:
                best = path
            return
        for k, (a, b) in enumerate(left):
            if a == at:
                go(b, left[:k] + left[k + 1:], path + [b])

    go("JFK", tickets, ["JFK"])
    return best


random.seed(19)
for _ in range(200):
    # a random walk from JFK guarantees a valid itinerary exists
    names = ["JFK", "AAA", "BBB", "CCC"]
    at, tk = "JFK", []
    for _ in range(random.randint(0, 6)):
        to = random.choice([x for x in names if x != at])
        tk.append([at, to])
        at = to
    random.shuffle(tk)
    assert _run(tk) == _brute(tk), tk
