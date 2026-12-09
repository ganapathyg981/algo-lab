def single_number(nums: list[int]) -> int:  #@1
    res = 0  #@2
    for i in range(32):  #@3
        count = 0  #@4
        for x in nums:  #@5
            count += (x >> i) & 1  #@6
        if count % 3 != 0:  #@8
            res = res | (1 << i)  #@9
    # Python ints have no fixed width: if bit 31 (the sign bit) is set, the answer is negative
    if res >= 2**31:
        res -= 2**32
    return res  #@12

# ---- tests (not shown in the app) ----
import random

assert single_number([2, 2, 3, 2]) == 3
assert single_number([5, 9, 5, 12, 9, 5, 9]) == 12
assert single_number([7, 7, 0, 7]) == 0
assert single_number([6]) == 6
assert single_number([-2, -2, 1, 1, -3, 1, -2]) == -3
for _ in range(300):
    vals = random.sample(range(-50, 50), random.randint(1, 8))
    nums = vals[1:] * 3 + [vals[0]]
    random.shuffle(nums)
    assert single_number(nums) == vals[0]
