def wiggle_max_length(nums: list[int]) -> int:  #@1
    prev_diff = 0  #@2
    count = 1  #@2
    for i in range(1, len(nums)):  #@3
        diff = nums[i] - nums[i - 1]  #@4
        turns_up = diff > 0 and prev_diff <= 0  #@5
        turns_down = diff < 0 and prev_diff >= 0  #@6
        if turns_up or turns_down:  #@7
            count += 1  #@8
            prev_diff = diff  #@9
    return count  #@12

# ---- tests (not shown in the app) ----
assert wiggle_max_length([1, 17, 5, 10, 13, 15, 10, 5, 16, 8]) == 7
assert wiggle_max_length([1, 7, 4, 9, 2, 5]) == 6
assert wiggle_max_length([1, 2, 3, 4, 5, 6, 7, 8]) == 2
assert wiggle_max_length([3, 3, 3, 5, 5]) == 2
assert wiggle_max_length([4]) == 1
assert wiggle_max_length([2, 2]) == 1

import random
from itertools import combinations


def _brute(a):
    for size in range(len(a), 1, -1):
        for idx in combinations(range(len(a)), size):
            d = [a[idx[k + 1]] - a[idx[k]] for k in range(size - 1)]
            if all(x != 0 for x in d) and all(d[k] * d[k + 1] < 0 for k in range(len(d) - 1)):
                return size
    return 1


random.seed(13)
for _ in range(300):
    a = [random.randint(0, 5) for _ in range(random.randint(1, 8))]
    assert wiggle_max_length(a) == _brute(a)
