def quick_sort(a: list[int], lo: int, hi: int) -> None:  #@1
    if lo >= hi:  #@2
        return  #@2
    p = partition(a, lo, hi)  #@3
    quick_sort(a, lo, p - 1)  #@4
    quick_sort(a, p + 1, hi)  # then this call is finished  #@5,6


def partition(a: list[int], lo: int, hi: int) -> int:  #@8
    pivot = a[hi]  #@9
    i = lo  #@10
    for j in range(lo, hi):  #@11
        if a[j] < pivot:  #@12
            swap(a, i, j)  #@13
            i += 1  #@14
    swap(a, i, hi)  #@17
    return i  #@18


def swap(a: list[int], x: int, y: int) -> None:  #@21
    a[x], a[y] = a[y], a[x]  #@22

# ---- tests (not shown in the app) ----
def _sorted(nums):
    a = nums[:]
    quick_sort(a, 0, len(a) - 1)
    return a


assert _sorted([34, 71, 12, 58, 5, 90, 23, 66, 41]) == [5, 12, 23, 34, 41, 58, 66, 71, 90]
assert _sorted([8, 15, 23, 34, 42, 57, 61, 78, 90]) == [8, 15, 23, 34, 42, 57, 61, 78, 90]
assert _sorted([90, 78, 61, 57, 42, 34, 23, 15, 8]) == [8, 15, 23, 34, 42, 57, 61, 78, 90]
assert _sorted([5, 3, 8, 3, 5, 1, 8, 5]) == [1, 3, 3, 5, 5, 5, 8, 8]
assert _sorted([]) == []
assert _sorted([1]) == [1]

import random

for _ in range(300):
    arr = [random.randint(-9, 9) for _ in range(random.randint(0, 12))]
    assert _sorted(arr) == sorted(arr)
