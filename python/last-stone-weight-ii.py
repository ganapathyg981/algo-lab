def last_stone_weight_ii(stones: list[int]) -> int:  #@1
    n, total = len(stones), 0  #@2
    for w in stones:  #@3
        total += w  #@3
    half = total // 2  #@4
    dp = [[False] * (half + 1) for _ in range(n + 1)]  #@5
    dp[0][0] = True  #@6
    for i in range(1, n + 1):  #@7
        w = stones[i - 1]  #@8
        for s in range(half + 1):  #@9
            dp[i][s] = dp[i - 1][s]  #@10
            if s >= w and dp[i - 1][s - w]:  #@11
                dp[i][s] = True  #@12
    best = 0  #@16
    for s in range(half, -1, -1):  #@17
        if dp[n][s]:  #@18
            best = s  #@19
            break  #@20
    return total - 2 * best  #@23

# ---- tests (not shown in the app) ----
assert last_stone_weight_ii([2, 7, 4, 1, 8, 1]) == 1
assert last_stone_weight_ii([3, 4, 5, 2]) == 0
assert last_stone_weight_ii([2, 3, 9]) == 4
assert last_stone_weight_ii([7]) == 7
assert last_stone_weight_ii([]) == 0
assert last_stone_weight_ii([31, 26, 33, 21, 40]) == 5

import random

random.seed(19)
for _ in range(200):
    a = [random.randint(1, 12) for _ in range(random.randint(1, 8))]
    want = min(abs(sum(a) - 2 * sum(a[i] for i in range(len(a)) if mask >> i & 1))
               for mask in range(1 << len(a)))
    assert last_stone_weight_ii(a) == want
