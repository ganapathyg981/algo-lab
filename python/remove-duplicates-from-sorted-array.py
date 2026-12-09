def remove_duplicates(nums: list[int]) -> int:  #@1
    k = 1  #@2
    for i in range(1, len(nums)):  #@3
        if nums[i] != nums[i - 1]:  #@4
            nums[k] = nums[i]  #@5
            k += 1  #@6
    return k  #@9

# ---- tests (not shown in the app) ----
def _run(nums):
    k = remove_duplicates(nums)
    return k, nums[:k]


assert _run([0, 0, 1, 1, 1, 2, 2, 3, 3, 4]) == (5, [0, 1, 2, 3, 4])
assert _run([1, 2, 3, 4]) == (4, [1, 2, 3, 4])
assert _run([7, 7, 7, 7]) == (1, [7])
assert _run([5]) == (1, [5])
assert _run([1, 1, 2]) == (2, [1, 2])

import random

for _ in range(300):
    nums = sorted(random.randint(0, 5) for _ in range(random.randint(1, 9)))
    want = sorted(set(nums))
    assert _run(nums[:]) == (len(want), want)
