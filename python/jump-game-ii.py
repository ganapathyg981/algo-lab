def jump(nums: list[int]) -> int:  #@1
    jumps = 0  #@2
    l = 0  #@2
    r = 0  #@2
    while r < len(nums) - 1:  #@3
        farthest = 0  #@4
        for i in range(l, r + 1):  #@5
            farthest = max(farthest, i + nums[i])  #@6
        l = r + 1  #@8
        r = farthest  #@9
        jumps += 1  #@10
    return jumps  #@12

# ---- tests (not shown in the app) ----
assert jump([2, 3, 1, 1, 4]) == 2
assert jump([4, 1, 1, 3, 1, 1, 1]) == 2
assert jump([1, 1, 1, 1]) == 3
assert jump([0]) == 0
assert jump([1, 2]) == 1

import random


def _brute(nums):
    inf = float("inf")
    dp = [inf] * len(nums)
    dp[0] = 0
    for i in range(len(nums)):
        for j in range(i + 1, min(len(nums), i + nums[i] + 1)):
            dp[j] = min(dp[j], dp[i] + 1)
    return dp[-1]


random.seed(3)
for _ in range(500):
    a = [random.randint(1, 4) for _ in range(random.randint(1, 9))]
    assert jump(a) == _brute(a)
