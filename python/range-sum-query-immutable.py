class NumArray:  #@1
    def __init__(self, nums: list[int]):  #@4
        self.prefix = [0] * (len(nums) + 1)  #@2,5
        for i in range(len(nums)):  #@6
            self.prefix[i + 1] = self.prefix[i] + nums[i]  #@7

    def sum_range(self, left: int, right: int) -> int:  #@11
        return self.prefix[right + 1] - self.prefix[left]  #@12

# ---- tests (not shown in the app) ----
def _run(nums, queries):
    na = NumArray(nums)
    return [na.sum_range(left, right) for left, right in queries]


assert _run([-2, 0, 3, -5, 2, -1], [[2, 5], [0, 2], [0, 5]]) == [-1, 1, -3]
assert _run([3, 1, 4, 1, 5, 9, 2, 6], [[2, 4], [5, 7], [1, 6]]) == [10, 17, 22]
assert _run([7, -3, 8, 2], [[2, 2], [0, 0], [3, 3]]) == [8, 7, 2]
assert _run([5], [[0, 0]]) == [5]

import random

for _ in range(200):
    arr = [random.randint(-9, 9) for _ in range(random.randint(1, 9))]
    lo = random.randint(0, len(arr) - 1)
    hi = random.randint(lo, len(arr) - 1)
    assert NumArray(arr).sum_range(lo, hi) == sum(arr[lo:hi + 1])
