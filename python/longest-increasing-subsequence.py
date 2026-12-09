def length_of_lis(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    dp = [0] * n  #@3
    best = 0  #@4
    for i in range(n):  #@5
        dp[i] = 1  #@6
        for j in range(i):  #@7
            if nums[j] < nums[i]:  #@8
                dp[i] = max(dp[i], dp[j] + 1)  #@9
        best = max(best, dp[i])  #@12
    return best  #@14

# ---- tests (not shown in the app) ----
assert length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]) == 4
assert length_of_lis([0, 1, 0, 3, 2, 3]) == 4
assert length_of_lis([7, 7, 7, 7]) == 1
assert length_of_lis([5]) == 1
assert length_of_lis([]) == 0
assert length_of_lis([1, 2, 3]) == 3

import random

random.seed(6)
for _ in range(200):
    a = [random.randint(0, 9) for _ in range(random.randint(1, 9))]
    best = 0
    for mask in range(1 << len(a)):
        pick = [a[i] for i in range(len(a)) if mask >> i & 1]
        if all(pick[k] < pick[k + 1] for k in range(len(pick) - 1)):
            best = max(best, len(pick))
    assert length_of_lis(a) == best
