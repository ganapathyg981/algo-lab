def rotate(nums: list[int], k: int) -> None:  #@1
    n = len(nums)  #@2
    k = k % n  #@3
    reverse(nums, 0, n - 1)  #@4
    reverse(nums, 0, k - 1)  #@5
    reverse(nums, k, n - 1)  # after this, nums is rotated  #@6,7


def reverse(nums: list[int], l: int, r: int) -> None:  #@9
    while l < r:  #@10
        nums[l], nums[r] = nums[r], nums[l]  #@11,12,13
        l += 1  #@14
        r -= 1  #@14

# ---- tests (not shown in the app) ----
def _run(nums, k):
    rotate(nums, k)
    return nums


assert _run([1, 2, 3, 4, 5, 6, 7], 3) == [5, 6, 7, 1, 2, 3, 4]
assert _run([-1, -90, 3, 99], 6) == [3, 99, -1, -90]
assert _run([10, 20, 30, 40, 50, 60], 1) == [60, 10, 20, 30, 40, 50]
assert _run([4, 8, 15, 16, 23], 5) == [4, 8, 15, 16, 23]
assert _run([1], 0) == [1]
assert _run([1, 2], 3) == [2, 1]

import random

for _ in range(300):
    nums = [random.randint(-9, 9) for _ in range(random.randint(1, 9))]
    k = random.randint(0, 20)
    s = k % len(nums)
    assert _run(nums[:], k) == nums[len(nums) - s:] + nums[:len(nums) - s]
