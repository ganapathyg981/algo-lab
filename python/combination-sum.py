res = []  #@1
cur = []  #@2


def combination_sum(c: list[int], target: int) -> list[list[int]]:  #@4,5
    global res
    res = []  # start fresh on every call
    c.sort()  #@6
    dfs(c, 0, target)  #@7
    return res  #@8


def dfs(c: list[int], start: int, remain: int) -> None:  #@11
    if remain == 0:  #@12
        res.append(cur[:])  # save a copy  #@13
        return  #@14
    for i in range(start, len(c)):  #@16
        if c[i] > remain:  # too big: prune  #@17
            break  #@17
        cur.append(c[i])  # choose  #@18
        dfs(c, i, remain - c[i])  # explore  #@19
        cur.pop()  # undo  #@20

# ---- tests (not shown in the app) ----
assert combination_sum([2, 3, 6, 7], 7) == [[2, 2, 3], [7]]
assert combination_sum([3, 4, 5], 8) == [[3, 5], [4, 4]]
assert combination_sum([5, 2, 4], 6) == [[2, 2, 2], [2, 4]]
assert combination_sum([4, 6], 9) == []
assert combination_sum([1], 2) == [[1, 1]]
assert combination_sum([], 3) == []

import itertools
import random

for _ in range(100):
    cands = random.sample(range(1, 8), random.randint(1, 4))
    t = random.randint(1, 10)
    want = set()
    for size in range(1, t + 1):
        for combo in itertools.combinations_with_replacement(sorted(cands), size):
            if sum(combo) == t:
                want.add(combo)
    got = combination_sum(cands, t)
    assert len(got) == len(want) and {tuple(g) for g in got} == want
