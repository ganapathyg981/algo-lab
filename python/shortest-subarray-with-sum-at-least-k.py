from collections import deque


def shortest_subarray(nums: list[int], k: int) -> int:  #@1
    n = len(nums)  #@2
    pre = [0] * (n + 1)  #@3
    for i in range(n):  #@4
        pre[i + 1] = pre[i] + nums[i]  #@4
    best = n + 1  #@5
    dq = deque()  # positions in pre  #@6
    for j in range(n + 1):  #@7
        while dq and pre[j] - pre[dq[0]] >= k:  #@8
            best = min(best, j - dq.popleft())  #@9
        while dq and pre[dq[-1]] >= pre[j]:  #@11
            dq.pop()  #@12
        dq.append(j)  #@14
    return best if best <= n else -1  #@16

# ---- tests (not shown in the app) ----
import random

assert shortest_subarray([2, -1, 2], 3) == 3
assert shortest_subarray([4, -3, 2, 6, -1, 5], 8) == 2
assert shortest_subarray([84, -37, 32, 40, 95], 167) == 3
assert shortest_subarray([1, 2], 4) == -1
assert shortest_subarray([1], 1) == 1
assert shortest_subarray([-5], 1) == -1
random.seed(21)
for _ in range(400):
    nums = [random.randint(-8, 10) for _ in range(random.randint(1, 10))]
    k = random.randint(1, 25)
    lens = [j - i for i in range(len(nums)) for j in range(i + 1, len(nums) + 1)
            if sum(nums[i:j]) >= k]
    assert shortest_subarray(nums, k) == (min(lens) if lens else -1)
