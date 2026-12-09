def single_number(nums: list[int]) -> list[int]:  #@1
    xor = 0  #@2
    for x in nums:  #@3
        xor = xor ^ x  #@4
    low = 1  #@6
    while (xor & low) == 0:  #@7
        low = low << 1  #@8
    a, b = 0, 0  #@10
    for x in nums:  #@11
        if (x & low) != 0:  #@12
            a = a ^ x  #@13
        else:  #@14
            b = b ^ x  #@15
    return [a, b]  #@18

# ---- tests (not shown in the app) ----
import random

assert single_number([1, 2, 1, 3, 2, 5]) == [3, 5]
assert single_number([6, 4, 9, 6, 9, 12]) == [12, 4]
assert single_number([10, 3, 7, 3, 20, 14, 20, 14]) == [7, 10]
assert single_number([0, 1]) == [1, 0]
assert sorted(single_number([-1, 0])) == [-1, 0]
for _ in range(300):
    vals = random.sample(range(-50, 50), random.randint(2, 8))
    nums = vals[2:] * 2 + vals[:2]
    random.shuffle(nums)
    assert sorted(single_number(nums)) == sorted(vals[:2])
