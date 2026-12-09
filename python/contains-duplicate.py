def contains_duplicate(nums: list[int]) -> bool:  #@1
    seen = set()  #@2
    for num in nums:  #@3
        if num in seen:  #@4
            return True  #@5
        seen.add(num)  #@7
    return False  #@9

# ---- tests (not shown in the app) ----
assert contains_duplicate([4, 9, 1, 7, 9, 3]) is True
assert contains_duplicate([1, 2, 3, 4]) is False
assert contains_duplicate([5, -3, 8, 0, 12, 6, 5]) is True
assert contains_duplicate([7]) is False
assert contains_duplicate([]) is False
assert contains_duplicate([0, 0]) is True

import random

random.seed(23)
for _ in range(200):
    ns = [random.randint(-6, 6) for _ in range(random.randint(0, 8))]
    assert contains_duplicate(ns) == (len(set(ns)) < len(ns)), ns
