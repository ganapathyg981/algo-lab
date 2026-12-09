res = []  #@1
cur = []  #@2


def combine(n: int, k: int) -> list[list[int]]:  #@4
    global res
    res = []  # start fresh on every call
    dfs(n, k, 1)  #@5
    return res  #@6


def dfs(n: int, k: int, start: int) -> None:  #@9
    if len(cur) == k:  #@10
        res.append(cur[:])  # save a copy  #@11
        return  #@12
    need = k - len(cur)  #@14
    if n - start + 1 < need:  # too few left: prune  #@15
        return  #@15
    for i in range(start, n + 1):  #@16
        cur.append(i)  # choose  #@17
        dfs(n, k, i + 1)  # explore  #@18
        cur.pop()  # undo  #@19

# ---- tests (not shown in the app) ----
assert combine(4, 2) == [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]
assert combine(4, 3) == [[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]]
assert combine(3, 3) == [[1, 2, 3]]
assert combine(3, 1) == [[1], [2], [3]]
assert combine(1, 1) == [[1]]

import itertools

for nn in range(1, 8):
    for kk in range(1, nn + 1):
        want = [list(combo) for combo in itertools.combinations(range(1, nn + 1), kk)]
        assert combine(nn, kk) == want
