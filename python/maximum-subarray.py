def max_sub_array(nums: list[int]) -> int:  #@1
    cur_sum = 0  #@2
    best = nums[0]  #@2
    for i in range(len(nums)):  #@3
        if cur_sum < 0:  #@4
            cur_sum = 0  #@4
        cur_sum += nums[i]  #@5
        best = max(best, cur_sum)  #@6
    return best  #@8

# ---- tests (not shown in the app) ----
assert max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6
assert max_sub_array([5, 4, -1, 7, 8]) == 23
assert max_sub_array([-3, -1, -4, -2]) == -1
assert max_sub_array([-7]) == -7
assert max_sub_array([0, 0]) == 0

import random

random.seed(6)
for _ in range(500):
    a = [random.randint(-6, 6) for _ in range(random.randint(1, 9))]
    brute = max(sum(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1))
    assert max_sub_array(a) == brute
