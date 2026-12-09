def single_number(nums: list[int]) -> int:  #@1
    res = 0  #@2
    for x in nums:  #@3
        res = res ^ x  #@4
    return res  #@6

# ---- tests (not shown in the app) ----
import random

assert single_number([5, 3, 6, 3, 6]) == 5
assert single_number([2, 2, 1]) == 1
assert single_number([10, 4, 9, 4, 1, 9, 1]) == 10
assert single_number([7]) == 7
assert single_number([-3, 4, 4]) == -3
for _ in range(300):
    vals = random.sample(range(-50, 50), random.randint(1, 8))
    nums = vals[1:] * 2 + [vals[0]]
    random.shuffle(nums)
    assert single_number(nums) == vals[0]
