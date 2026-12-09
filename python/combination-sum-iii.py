res = []  #@1
cur = []  #@2


def combination_sum3(k: int, n: int) -> list[list[int]]:  #@4
    global res
    res = []  # start fresh on every call
    dfs(1, k, n)  #@5
    return res  #@6


def dfs(start: int, k: int, remain: int) -> None:  #@9
    if len(cur) == k:  # k digits chosen  #@10
        if remain == 0:  #@11
            res.append(cur[:])  # save a copy  #@12
        return  #@13
    for d in range(start, 10):  #@15
        if d > remain:  # too big: prune  #@16
            break  #@16
        cur.append(d)  # choose  #@17
        dfs(d + 1, k, remain - d)  # explore  #@18
        cur.pop()  # undo  #@19

# ---- tests (not shown in the app) ----
assert combination_sum3(3, 7) == [[1, 2, 4]]
assert combination_sum3(3, 9) == [[1, 2, 6], [1, 3, 5], [2, 3, 4]]
assert combination_sum3(2, 10) == [[1, 9], [2, 8], [3, 7], [4, 6]]
assert combination_sum3(4, 5) == []
assert combination_sum3(9, 45) == [[1, 2, 3, 4, 5, 6, 7, 8, 9]]

import itertools

for kk in range(1, 10):
    for nn in range(1, 46):
        want = [list(combo) for combo in itertools.combinations(range(1, 10), kk)
                if sum(combo) == nn]
        assert combination_sum3(kk, nn) == want
