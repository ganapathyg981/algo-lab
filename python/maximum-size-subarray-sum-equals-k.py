def max_sub_array_len(nums: list[int], k: int) -> int:  #@1
    first = {}  #@2
    first[0] = -1  #@3
    total, best = 0, 0  #@4
    for i in range(len(nums)):  #@5
        total += nums[i]  #@6
        if total - k in first:  #@7
            best = max(best, i - first[total - k])  #@8
        if total not in first:  #@10
            first[total] = i  #@10
    return best  #@12

# ---- tests (not shown in the app) ----
assert max_sub_array_len([1, -1, 5, -2, 3], 3) == 4
assert max_sub_array_len([-2, -1, 2, 1], 1) == 2
assert max_sub_array_len([3, 1, 2, -3, 3, 0], 3) == 5
assert max_sub_array_len([2, 4, 6], 5) == 0
assert max_sub_array_len([], 0) == 0
assert max_sub_array_len([0], 0) == 1

import random

for _ in range(300):
    arr = [random.randint(-4, 4) for _ in range(random.randint(0, 9))]
    k = random.randint(-5, 5)
    want = 0
    for i in range(len(arr)):
        for j in range(i, len(arr)):
            if sum(arr[i:j + 1]) == k:
                want = max(want, j - i + 1)
    assert max_sub_array_len(arr, k) == want
