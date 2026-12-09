def missing_number(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    xor = n  #@3
    for i in range(n):  #@4
        xor ^= i ^ nums[i]  #@5
    return xor  #@7

# ---- tests (not shown in the app) ----
import random

assert missing_number([3, 0, 1]) == 2
assert missing_number([0, 1]) == 2
assert missing_number([9, 6, 4, 2, 3, 5, 7, 0, 1]) == 8
assert missing_number([1]) == 0
assert missing_number([0]) == 1
for _ in range(300):
    n = random.randint(1, 30)
    gone = random.randint(0, n)
    nums = [v for v in range(n + 1) if v != gone]
    random.shuffle(nums)
    assert missing_number(nums) == gone
