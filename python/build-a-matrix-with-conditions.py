from collections import deque


def build_matrix(k: int, row_conditions: list[list[int]],  #@1
                 col_conditions: list[list[int]]) -> list[list[int]]:  #@1
    row_order = topo_sort(k, row_conditions)  #@2
    col_order = topo_sort(k, col_conditions)  #@3
    if row_order is None or col_order is None:  #@4
        return []  #@4
    col_of = [0] * (k + 1)  # col_of[v] = column of number v  #@5
    for c in range(k):  #@6
        col_of[col_order[c]] = c  #@6
    grid = [[0] * k for _ in range(k)]  #@7
    for r in range(k):  #@8
        grid[r][col_of[row_order[r]]] = row_order[r]  #@9
    return grid  #@10


def topo_sort(k: int, conditions: list[list[int]]) -> list[int] | None:  #@13
    adj = [[] for _ in range(k + 1)]  #@14,15
    indeg = [0] * (k + 1)  #@16
    for c in conditions:  # c[0] must come before c[1]  #@17
        adj[c[0]].append(c[1])  #@18
        indeg[c[1]] += 1  #@19
    q = deque()  #@21
    for v in range(1, k + 1):  #@22
        if indeg[v] == 0:  #@23
            q.append(v)  #@23
    order = [0] * k  #@24
    n = 0  #@25
    while q:  #@26
        v = q.popleft()  #@27
        order[n] = v  #@28
        n += 1  #@29
        for nxt in adj[v]:  #@30
            indeg[nxt] -= 1  #@31
            if indeg[nxt] == 0:  #@32
                q.append(nxt)  #@32
    return order if n == k else None  #@35

# ---- tests (not shown in the app) ----
assert build_matrix(3, [[1, 2], [3, 2]], [[2, 1], [3, 2]]) == [[0, 0, 1], [3, 0, 0], [0, 2, 0]]
assert build_matrix(4, [[4, 1], [4, 3], [1, 2], [3, 2]], [[3, 4], [1, 2], [4, 2]]) == [
    [0, 0, 4, 0], [1, 0, 0, 0], [0, 3, 0, 0], [0, 0, 0, 2]]
assert build_matrix(4, [[1, 2], [3, 4]], [[4, 1], [1, 2], [2, 3], [3, 1]]) == []
assert build_matrix(2, [[2, 1]], []) == [[0, 2], [1, 0]]
assert build_matrix(1, [], []) == [[1]]
assert build_matrix(2, [[1, 2], [2, 1]], []) == []

import random


def _valid(k, rows, cols, grid):
    where = {}
    for r in range(k):
        for c in range(k):
            if grid[r][c]:
                where[grid[r][c]] = (r, c)
    if sorted(where) != list(range(1, k + 1)):
        return False
    return (all(where[a][0] < where[b][0] for a, b in rows)
            and all(where[a][1] < where[b][1] for a, b in cols))


random.seed(12)
for _ in range(200):
    kk = random.randint(2, 6)
    # conditions drawn from hidden orders, so an answer always exists
    ro = random.sample(range(1, kk + 1), kk)
    co = random.sample(range(1, kk + 1), kk)
    rc = [sorted(random.sample(range(kk), 2)) for _ in range(random.randint(0, 6))]
    cc = [sorted(random.sample(range(kk), 2)) for _ in range(random.randint(0, 6))]
    rows_ = [[ro[a], ro[b]] for a, b in rc]
    cols_ = [[co[a], co[b]] for a, b in cc]
    assert _valid(kk, rows_, cols_, build_matrix(kk, rows_, cols_)), (kk, rows_, cols_)
