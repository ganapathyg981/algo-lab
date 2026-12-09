def first_missing_positive(nums: list[int]) -> int:  #@1
    n = len(nums)  #@2
    for i in range(n):  #@3
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:  #@4,5
            home = nums[i] - 1  #@6
            nums[home], nums[i] = nums[i], nums[home]  #@7,8,9
    for i in range(n):  #@12
        if nums[i] != i + 1:  #@13
            return i + 1  #@13
    return n + 1  #@15

# ---- tests (not shown in the app) ----
assert first_missing_positive([3, 4, -1, 1, 7, 2, 2]) == 5
assert first_missing_positive([1, 2, 0]) == 3
assert first_missing_positive([7, 8, 9, 11, 12]) == 1
assert first_missing_positive([2, 3, 4, 1]) == 5
assert first_missing_positive([]) == 1
assert first_missing_positive([1, 1]) == 2

import random

for _ in range(500):
    arr = [random.randint(-3, 8) for _ in range(random.randint(0, 8))]
    want = 1
    while want in arr:
        want += 1
    assert first_missing_positive(arr[:]) == want
