def remove_element(nums: list[int], val: int) -> int:  #@1
    k = 0  #@2
    for i in range(len(nums)):  #@3
        if nums[i] != val:  #@4
            nums[k] = nums[i]  #@5
            k += 1  #@6
    return k  #@9

# ---- tests (not shown in the app) ----
def _run(nums, val):
    k = remove_element(nums, val)
    return k, nums[:k]


assert _run([0, 1, 2, 2, 3, 0, 4, 2], 2) == (5, [0, 1, 3, 0, 4])
assert _run([3, 2, 2, 3], 3) == (2, [2, 2])
assert _run([4, 1, 5, 9], 7) == (4, [4, 1, 5, 9])
assert _run([6, 6, 6], 6) == (0, [])
assert _run([], 1) == (0, [])

import random

for _ in range(200):
    arr = [random.randint(0, 3) for _ in range(random.randint(0, 9))]
    v = random.randint(0, 3)
    want = [x for x in arr if x != v]
    assert _run(arr[:], v) == (len(want), want)
