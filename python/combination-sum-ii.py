res = []  #@1
cur = []  #@2


def combination_sum2(c: list[int], target: int) -> list[list[int]]:  #@4,5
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
        if i > start and c[i] == c[i - 1]:  # same value as the last try: skip  #@17
            continue  #@17
        if c[i] > remain:  # too big: prune  #@18
            break  #@18
        cur.append(c[i])  # choose  #@19
        dfs(c, i + 1, remain - c[i])  # explore  #@20
        cur.pop()  # undo  #@21

# ---- tests (not shown in the app) ----
assert combination_sum2([2, 1, 3, 1], 4) == [[1, 1, 2], [1, 3]]
assert combination_sum2([2, 2, 2], 4) == [[2, 2]]
assert combination_sum2([1, 2, 5, 3], 6) == [[1, 2, 3], [1, 5]]
assert combination_sum2([3, 3, 5], 7) == []
assert combination_sum2([], 1) == []
assert combination_sum2([4], 4) == [[4]]

import itertools
import random

for _ in range(200):
    cands = [random.randint(1, 6) for _ in range(random.randint(0, 7))]
    t = random.randint(1, 12)
    want = set()
    for size in range(1, len(cands) + 1):
        for combo in itertools.combinations(sorted(cands), size):
            if sum(combo) == t:
                want.add(combo)
    got = combination_sum2(cands, t)
    assert len(got) == len(want) and {tuple(g) for g in got} == want
