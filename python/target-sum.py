def find_target_sum_ways(nums: list[int], target: int) -> int:  #@1
    total = 0  #@2
    for x in nums:  #@3
        total += x  #@3
    if abs(target) > total:  #@4
        return 0  #@4
    n = len(nums)  #@5
    dp = [[0] * (2 * total + 1) for _ in range(n + 1)]  #@6
    dp[0][total] = 1  #@7
    for i in range(1, n + 1):  #@8
        x = nums[i - 1]  #@9
        for s in range(-total, total + 1):  #@10
            ways = 0  #@11
            if s - x >= -total:  #@12
                ways += dp[i - 1][s - x + total]  #@12
            if s + x <= total:  #@13
                ways += dp[i - 1][s + x + total]  #@13
            dp[i][s + total] = ways  #@14
    return dp[n][target + total]  #@17

# ---- tests (not shown in the app) ----
assert find_target_sum_ways([1, 1, 1, 1, 1], 3) == 5
assert find_target_sum_ways([1, 2, 1], 0) == 2
assert find_target_sum_ways([0, 1], 1) == 2
assert find_target_sum_ways([2, 1], 5) == 0
assert find_target_sum_ways([1], -1) == 1
assert find_target_sum_ways([0, 0], 0) == 4

import random
from itertools import product

random.seed(8)
for _ in range(100):
    ns = [random.randint(0, 5) for _ in range(random.randint(1, 7))]
    tg = random.randint(-12, 12)
    want = sum(1 for signs in product((1, -1), repeat=len(ns))
               if sum(a * b for a, b in zip(signs, ns)) == tg)
    assert find_target_sum_ways(ns, tg) == want, (ns, tg)
