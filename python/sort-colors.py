def sort_colors(nums: list[int]) -> None:  #@1
    low, mid, high = 0, 0, len(nums) - 1  #@2
    while mid <= high:  #@3
        if nums[mid] == 0:  #@4
            swap(nums, low, mid)  #@5
            low += 1  #@6
            mid += 1  #@7
        elif nums[mid] == 1:  #@8
            mid += 1  #@9
        else:  #@10
            swap(nums, mid, high)  #@11
            high -= 1  #@12


def swap(a: list[int], i: int, j: int) -> None:  #@16
    a[i], a[j] = a[j], a[i]  #@17

# ---- tests (not shown in the app) ----
def _run(nums):
    sort_colors(nums)
    return nums


assert _run([2, 0, 2, 1, 1, 0]) == [0, 0, 1, 1, 2, 2]
assert _run([1, 2, 0, 2, 1, 0, 2, 0, 1]) == [0, 0, 0, 1, 1, 1, 2, 2, 2]
assert _run([0, 0, 1, 1, 2, 2]) == [0, 0, 1, 1, 2, 2]
assert _run([1, 1, 1]) == [1, 1, 1]
assert _run([]) == []
assert _run([2]) == [2]

import random

for _ in range(300):
    arr = [random.randint(0, 2) for _ in range(random.randint(0, 10))]
    assert _run(arr[:]) == sorted(arr)
