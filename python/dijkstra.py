import heapq
from collections import deque

INF = float("inf")


def dijkstra(adj: list[list[tuple[int, int]]], src: int, prev: list[int]) -> list[int]:  #@1
    n = len(adj)  #@2
    dist = [INF] * n  #@3,4
    for i in range(n):  #@5
        prev[i] = -1  #@5
    dist[src] = 0  #@6
    pq = []  # entries are (distance, node), smallest distance first  #@7,8
    heapq.heappush(pq, (0, src))  #@9
    while pq:  #@10
        d, u = heapq.heappop(pq)  #@11,12
        if d > dist[u]:  # stale entry  #@13
            continue  #@13
        for e in adj[u]:  # e = (node, weight)  #@14
            v, nd = e[0], d + e[1]  #@15
            if nd < dist[v]:  #@16
                dist[v] = nd  #@17
                prev[v] = u  #@18
                heapq.heappush(pq, (nd, v))  #@19
    return dist  #@23


def path_to(end: int, dist: list[int], prev: list[int]) -> list[int]:  #@26
    path = deque()  #@27
    if dist[end] == INF:  #@28
        return list(path)  #@28
    at = end  #@29
    while at != -1:  #@29
        path.appendleft(at)  #@30
        at = prev[at]  #@29
    return list(path)  #@31

# ---- tests (not shown in the app) ----
def _run(ids, edges, source, target):
    # the app's graphs are undirected and use letters; map them to 0..n-1
    num = {name: k for k, name in enumerate(ids)}
    adj = [[] for _ in ids]
    for a, b, w in edges:
        adj[num[a]].append((num[b], w))
        adj[num[b]].append((num[a], w))
    prev = [0] * len(ids)
    dist = dijkstra(adj, num[source], prev)
    path = path_to(num[target], dist, prev)
    return [ids[v] for v in path], dist[num[target]]


assert _run("ABCDE", [("A", "B", 3), ("B", "C", 2), ("C", "D", 2), ("A", "D", 10),
                      ("A", "E", 4), ("E", "D", 5)], "A", "D") == (["A", "B", "C", "D"], 7)
assert _run("ABCDEF", [("A", "B", 7), ("A", "C", 2), ("C", "B", 3), ("B", "D", 1),
                       ("C", "E", 8), ("D", "E", 1), ("D", "F", 6), ("E", "F", 2)],
            "A", "F") == (["A", "C", "B", "D", "E", "F"], 9)
assert _run("ABCDEF", [("A", "B", 2), ("A", "C", 5), ("B", "C", 1), ("B", "D", 6),
                       ("C", "D", 2), ("E", "F", 3)], "A", "F") == ([], INF)
assert _run("A", [], "A", "A") == (["A"], 0)

import random

random.seed(14)
for _ in range(200):
    nn = random.randint(1, 7)
    g = [[] for _ in range(nn)]
    for a in range(nn):
        for b in range(nn):
            if a != b and random.random() < 0.3:
                g[a].append((b, random.randint(0, 9)))
    s = random.randrange(nn)
    # Bellman-Ford as the reference
    want = [INF] * nn
    want[s] = 0
    for _ in range(nn):
        for a in range(nn):
            for b, w in g[a]:
                if want[a] + w < want[b]:
                    want[b] = want[a] + w
    pv = [0] * nn
    got = dijkstra(g, s, pv)
    assert got == want, (g, s)
    for t in range(nn):
        p = path_to(t, got, pv)
        if want[t] == INF:
            assert p == []
        else:
            assert p[0] == s and p[-1] == t
            assert sum(min(w for b, w in g[a] if b == c) for a, c in zip(p, p[1:])) == want[t]
