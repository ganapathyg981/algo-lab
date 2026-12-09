def rob(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    if n == 1:  #@3
        return nums[0]  #@3
    without_last = rob_line(nums, 0, n - 2)  #@4
    without_first = rob_line(nums, 1, n - 1)  #@5
    return max(without_last, without_first)  #@6


def rob_line(nums: list[int], lo: int, hi: int) -> int:  #@9
    if lo == hi:  #@10
        return nums[lo]  #@10
    dp = [0] * len(nums)  #@11
    dp[lo] = nums[lo]  #@12
    dp[lo + 1] = max(nums[lo], nums[lo + 1])  #@13
    for i in range(lo + 2, hi + 1):  #@14
        skip = dp[i - 1]  #@15
        take = dp[i - 2] + nums[i]  #@16
        dp[i] = max(skip, take)  #@17
    return dp[hi]  #@19

# ---- tests (not shown in the app) ----
assert rob([2, 7, 9, 3, 1]) == 11
assert rob([9, 1, 1, 9]) == 10
assert rob([1, 2, 3]) == 3
assert rob([5]) == 5
assert rob([4, 6]) == 6

import random

random.seed(5)
for _ in range(200):
    a = [random.randint(0, 20) for _ in range(random.randint(2, 10))]
    m = len(a)
    best = 0
    for mask in range(1 << m):
        if mask & (mask << 1) or (mask & 1 and mask >> (m - 1) & 1):
            continue
        best = max(best, sum(a[i] for i in range(m) if mask >> i & 1))
    assert rob(a) == best
