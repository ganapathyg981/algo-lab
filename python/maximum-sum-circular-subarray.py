def max_subarray_sum_circular(nums: list[int]) -> int:  #@1
    cur_max = 0  #@2
    cur_min = 0  #@2
    total = 0  #@2
    max_sum = nums[0]  #@3
    min_sum = nums[0]  #@3
    for x in nums:  #@4
        cur_max = max(cur_max + x, x)  #@5
        max_sum = max(max_sum, cur_max)  #@6
        cur_min = min(cur_min + x, x)  #@7
        min_sum = min(min_sum, cur_min)  #@8
        total += x  #@9
    if max_sum < 0:  #@11
        return max_sum  #@11
    return max(max_sum, total - min_sum)  #@12

# ---- tests (not shown in the app) ----
assert max_subarray_sum_circular([5, -3, 5]) == 10
assert max_subarray_sum_circular([1, -2, 3, -2]) == 3
assert max_subarray_sum_circular([3, -1, 2, -1]) == 4
assert max_subarray_sum_circular([-3, -2, -3]) == -2
assert max_subarray_sum_circular([4]) == 4

import random

random.seed(7)
for _ in range(500):
    a = [random.randint(-6, 6) for _ in range(random.randint(1, 8))]
    m = len(a)
    b = a + a
    brute = max(sum(b[i:i + ln]) for i in range(m) for ln in range(1, m + 1))
    assert max_subarray_sum_circular(a) == brute
