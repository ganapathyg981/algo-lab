def longest_consecutive(nums: list[int]) -> int:  #@1
    num_set = set()  #@2
    for n in nums:  #@3
        num_set.add(n)  #@3
    best = 0  #@4
    for n in num_set:  #@5
        if n - 1 in num_set:  # not a start  #@6
            continue  #@6
        length = 1  #@7
        while n + length in num_set:  #@8
            length += 1  #@8
        best = max(best, length)  #@9
    return best  #@11

# ---- tests (not shown in the app) ----
assert longest_consecutive([100, 4, 200, 1, 3, 2]) == 4
assert longest_consecutive([9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]) == 7
assert longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]) == 9
assert longest_consecutive([7, 7, 7]) == 1
assert longest_consecutive([]) == 0

import random

for _ in range(300):
    arr = [random.randint(-6, 6) for _ in range(random.randint(0, 9))]
    want = 0
    for x in arr:
        run = 1
        while x + run in arr:
            run += 1
        want = max(want, run)
    assert longest_consecutive(arr) == want
