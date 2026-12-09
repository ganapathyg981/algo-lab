def subarray_sum(nums: list[int], k: int) -> int:  #@1
    count = {}  #@2
    count[0] = 1  #@3
    total, res = 0, 0  #@4
    for n in nums:  #@5
        total += n  #@6
        res += count.get(total - k, 0)  #@7
        count[total] = count.get(total, 0) + 1  #@8
    return res  #@10

# ---- tests (not shown in the app) ----
assert subarray_sum([3, 4, 7, 2, -3, 1, 4, 2], 7) == 4
assert subarray_sum([1, 1, 1], 2) == 2
assert subarray_sum([1, -1, 0], 0) == 3
assert subarray_sum([2, 4, 6], 5) == 0
assert subarray_sum([], 0) == 0

import random

for _ in range(300):
    arr = [random.randint(-4, 4) for _ in range(random.randint(0, 9))]
    k = random.randint(-5, 5)
    want = sum(1 for i in range(len(arr)) for j in range(i, len(arr)) if sum(arr[i:j + 1]) == k)
    assert subarray_sum(arr, k) == want
