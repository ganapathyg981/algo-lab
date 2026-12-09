def rob(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    if n == 1:  #@3
        return nums[0]  #@3
    dp = [0] * n  #@4
    dp[0] = nums[0]  #@5
    dp[1] = max(nums[0], nums[1])  #@6
    for i in range(2, n):  #@7
        skip = dp[i - 1]  #@8
        take = dp[i - 2] + nums[i]  #@9
        dp[i] = max(skip, take)  #@10
    return dp[n - 1]  #@12

# ---- tests (not shown in the app) ----
assert rob([2, 7, 9, 3, 1]) == 12
assert rob([2, 1, 1, 2]) == 4
assert rob([6, 3, 10, 8, 2, 10, 3, 5, 10, 5]) == 36
assert rob([5]) == 5
assert rob([1, 9]) == 9

import random

random.seed(4)
for _ in range(200):
    a = [random.randint(0, 20) for _ in range(random.randint(1, 10))]
    best = 0
    for mask in range(1 << len(a)):
        if mask & (mask << 1):
            continue
        best = max(best, sum(a[i] for i in range(len(a)) if mask >> i & 1))
    assert rob(a) == best
