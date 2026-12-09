def majority_element(nums: list[int]) -> int:  #@1
    candidate, count = 0, 0  #@2
    for num in nums:  #@3
        if count == 0:  #@4
            candidate = num  #@4
        if num == candidate:  #@5
            count += 1  #@5
        else:  #@6
            count -= 1  #@6
    return candidate  #@8

# ---- tests (not shown in the app) ----
assert majority_element([2, 2, 1, 1, 1, 2, 2]) == 2
assert majority_element([1, 2, 3, 3, 3, 4, 3, 3]) == 3
assert majority_element([5, 1, 5, 2, 5, 3, 5]) == 5
assert majority_element([7]) == 7
assert majority_element([4, 4]) == 4

import random

for _ in range(300):
    n = random.randint(1, 9)
    arr = [1] * (n // 2 + 1) + [random.randint(2, 4) for _ in range(n - n // 2 - 1)]
    random.shuffle(arr)
    assert majority_element(arr) == 1
