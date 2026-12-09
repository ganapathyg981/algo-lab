from collections import deque


def max_sliding_window(nums: list[int], k: int) -> list[int]:  #@1
    n = len(nums)  #@2
    res = [0] * (n - k + 1)  #@3
    dq = deque()  # indices  #@4
    for i in range(n):  #@5
        x = nums[i]  #@6
        if dq and dq[0] <= i - k:  #@7
            dq.popleft()  #@8
        while dq and nums[dq[-1]] <= x:  #@10
            dq.pop()  #@11
        dq.append(i)  #@13
        if i >= k - 1:  #@14
            res[i - k + 1] = nums[dq[0]]  #@15
    return res  #@18

# ---- tests (not shown in the app) ----
import random

assert max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]
assert max_sliding_window([1, 2, 4, 5, 7, 8, 9], 3) == [4, 5, 7, 8, 9]
assert max_sliding_window([9, 8, 6, 5, 3, 2, 1], 3) == [9, 8, 6, 5, 3]
assert max_sliding_window([4, -2, 7, 7, 1], 1) == [4, -2, 7, 7, 1]
assert max_sliding_window([5], 1) == [5]
random.seed(22)
for _ in range(300):
    nums = [random.randint(-9, 9) for _ in range(random.randint(1, 12))]
    k = random.randint(1, len(nums))
    assert max_sliding_window(nums, k) == [max(nums[i:i + k]) for i in range(len(nums) - k + 1)]
