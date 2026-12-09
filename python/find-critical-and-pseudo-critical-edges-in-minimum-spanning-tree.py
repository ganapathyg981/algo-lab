INF = float("inf")


def find_critical_and_pseudo_critical_edges(n: int, edges: list[list[int]]) -> list[list[int]]:  #@1
    m = len(edges)  #@2
    es = []  #@3
    for i in range(m):  # [from, to, weight, original number]  #@4
        es.append([edges[i][0], edges[i][1], edges[i][2], i])  #@5
    es.sort(key=lambda e: e[2])  # lightest first  #@6
    best = mst(n, es, -1, -1)  #@7
    critical, pseudo = [], []  #@8
    for i in range(m):  #@9
        if mst(n, es, i, -1) > best:  #@10
            critical.append(es[i][3])  #@10
        elif mst(n, es, -1, i) == best:  #@11
            pseudo.append(es[i][3])  #@11
    return [critical, pseudo]  #@13


def mst(n: int, es: list[list[int]], skip: int, force: int) -> int:  # Kruskal  #@16
    parent = list(range(n))  #@17,18
    weight, used = 0, 0  #@19
    if force >= 0:  # put this edge in first  #@20
        union(parent, es[force][0], es[force][1])  #@21
        weight += es[force][2]  #@22
        used += 1  #@22
    for i in range(len(es)):  #@24
        if i == skip:  # this edge is banned  #@25
            continue  #@25
        if union(parent, es[i][0], es[i][1]):  #@26
            weight += es[i][2]  #@27
            used += 1  #@27
    return weight if used == n - 1 else INF  #@30


def union(p: list[int], a: int, b: int) -> bool:  #@33
    while p[a] != a:  # walk up to a's root  #@34
        a = p[a]  #@34
    while p[b] != b:  # walk up to b's root  #@35
        b = p[b]  #@35
    if a == b:  # already connected  #@36
        return False  #@36
    p[a] = b  # merge the two groups  #@37
    return True  #@38

# ---- tests (not shown in the app) ----
_f = find_critical_and_pseudo_critical_edges
assert _f(4, [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 2, 3]]) == [[0, 1], [2, 3]]
assert _f(5, [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 4, 3], [3, 4, 3], [1, 4, 6]]) == [
    [0, 1], [2, 3, 4, 5]]
assert _f(4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]]) == [[], [0, 1, 2, 3]]
assert _f(4, [[0, 1, 1], [2, 3, 1], [1, 2, 2], [0, 2, 2]]) == [[0, 1], [2, 3]]
assert _f(2, [[0, 1, 5]]) == [[0], []]

import random
from itertools import combinations


def _brute(n, edges):
    # list every spanning tree, keep the cheapest ones, see which edges they use
    trees = []
    for pick in combinations(range(len(edges)), n - 1):
        p = list(range(n))
        if all(union(p, edges[i][0], edges[i][1]) for i in pick):
            trees.append((sum(edges[i][2] for i in pick), set(pick)))
    low = min(w for w, _ in trees)
    best_trees = [s for w, s in trees if w == low]
    crit = [i for i in range(len(edges)) if all(i in s for s in best_trees)]
    some = [i for i in range(len(edges))
            if any(i in s for s in best_trees) and i not in crit]
    return [crit, some]


random.seed(15)
for _ in range(150):
    nn = random.randint(2, 5)
    pairs = list(combinations(range(nn), 2))
    random.shuffle(pairs)
    # a random spanning path first, so the graph is connected
    order = random.sample(range(nn), nn)
    chosen = {tuple(sorted(pr)) for pr in zip(order, order[1:])}
    for pr in pairs:
        if random.random() < 0.4:
            chosen.add(pr)
    ed = [[a, b, random.randint(1, 4)] for a, b in chosen]
    random.shuffle(ed)
    got = _f(nn, ed)
    assert [sorted(got[0]), sorted(got[1])] == _brute(nn, ed), (nn, ed)
