def can_partition(nums: list[int]) -> bool:  #@1
    total = 0  #@2
    for x in nums:  #@3
        total += x  #@3
    if total % 2 != 0:  #@4
        return False  #@4
    target = total // 2  #@5
    dp = [False] * (target + 1)  #@6
    dp[0] = True  #@7
    for num in nums:  #@8
        for s in range(target, num - 1, -1):  #@9
            if dp[s - num]:  #@10
                dp[s] = True  #@10
    return dp[target]  #@13

# ---- tests (not shown in the app) ----
assert can_partition([1, 5, 11, 5]) is True
assert can_partition([2, 2, 3, 5]) is False
assert can_partition([1, 2, 3, 5]) is False
assert can_partition([4, 5, 3, 3, 3]) is True
assert can_partition([1]) is False
assert can_partition([2, 2]) is True

import random

random.seed(10)
for _ in range(200):
    a = [random.randint(1, 12) for _ in range(random.randint(1, 8))]
    want = any(2 * sum(a[i] for i in range(len(a)) if mask >> i & 1) == sum(a)
               for mask in range(1 << len(a)))
    assert can_partition(a) is want
