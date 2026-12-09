def move_zeroes(nums: list[int]) -> None:  #@1
    k = 0  #@2
    for i in range(len(nums)):  # when the loop ends, nums is done  #@3,10
        if nums[i] != 0:  #@4
            nums[k], nums[i] = nums[i], nums[k]  #@5,6,7
            k += 1  #@8

# ---- tests (not shown in the app) ----
def _run(nums):
    move_zeroes(nums)
    return nums


assert _run([0, 1, 0, 3, 12]) == [1, 3, 12, 0, 0]
assert _run([4, 0, 0, 7, 0, 2, 9, 0, 5]) == [4, 7, 2, 9, 5, 0, 0, 0, 0]
assert _run([4, 2, 7]) == [4, 2, 7]
assert _run([0, 0, 0]) == [0, 0, 0]
assert _run([]) == []
assert _run([0, 1]) == [1, 0]

import random

for _ in range(300):
    nums = [random.choice([0, 0, 1, 2, 3]) for _ in range(random.randint(0, 9))]
    want = [v for v in nums if v != 0] + [0] * nums.count(0)
    assert _run(nums[:]) == want
