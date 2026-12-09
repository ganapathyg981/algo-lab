def running_sum(nums: list[int]) -> list[int]:  #@1
    for i in range(1, len(nums)):  #@2
        nums[i] += nums[i - 1]  #@3
    return nums  #@5

# ---- tests (not shown in the app) ----
assert running_sum([3, 1, 2, 10, 1]) == [3, 4, 6, 16, 17]
assert running_sum([1, 1, 1, 1, 1]) == [1, 2, 3, 4, 5]
assert running_sum([4, -6, 2, -1, 5, 3]) == [4, -2, 0, -1, 4, 7]
assert running_sum([7]) == [7]
assert running_sum([]) == []

import itertools
import random

for _ in range(200):
    arr = [random.randint(-9, 9) for _ in range(random.randint(0, 9))]
    assert running_sum(arr[:]) == list(itertools.accumulate(arr))
