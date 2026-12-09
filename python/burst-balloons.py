def max_coins(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    a = [0] * (n + 2)  #@3
    a[0] = 1  #@4
    a[n + 1] = 1  #@5
    for i in range(n):  #@6
        a[i + 1] = nums[i]  #@6
    dp = [[0] * (n + 2) for _ in range(n + 2)]  #@7
    for length in range(1, n + 1):  #@8
        for left in range(1, n - length + 2):  #@9
            right = left + length - 1  #@10
            for k in range(left, right + 1):  #@11
                coins = (dp[left][k - 1]  #@12
                         + a[left - 1] * a[k] * a[right + 1]  #@13
                         + dp[k + 1][right])  #@14
                dp[left][right] = max(dp[left][right], coins)  #@15,16
    return dp[1][n]  #@20

# ---- tests (not shown in the app) ----
assert max_coins([3, 1, 5, 8]) == 167
assert max_coins([1, 5]) == 10
assert max_coins([7]) == 7
assert max_coins([2, 4, 1, 3, 5]) == 127
assert max_coins([]) == 0

import random
from functools import lru_cache


@lru_cache(None)
def _brute(nums):
    best = 0
    for i in range(len(nums)):
        lft = nums[i - 1] if i > 0 else 1
        rgt = nums[i + 1] if i + 1 < len(nums) else 1
        best = max(best, lft * nums[i] * rgt + _brute(nums[:i] + nums[i + 1:]))
    return best


random.seed(14)
for _ in range(60):
    t = tuple(random.randint(0, 6) for _ in range(random.randint(1, 6)))
    assert max_coins(list(t)) == _brute(t)
