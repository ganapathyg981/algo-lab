def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:  #@1
    i, j, k = m - 1, n - 1, m + n - 1  #@2
    while j >= 0:  #@3
        if i >= 0 and nums1[i] > nums2[j]:  #@4
            nums1[k] = nums1[i]  #@5
            i -= 1  #@6
        else:  #@7
            nums1[k] = nums2[j]  #@8
            j -= 1  #@9
        k -= 1  #@11

# ---- tests (not shown in the app) ----
def _run(a, b):
    nums1 = a + [0] * len(b)   # nums1 has spare room at its end for nums2
    merge(nums1, len(a), b, len(b))
    return nums1


assert _run([1, 2, 3], [2, 5, 6]) == [1, 2, 2, 3, 5, 6]
assert _run([4, 5, 6], [1, 2, 3]) == [1, 2, 3, 4, 5, 6]
assert _run([1, 3, 7, 9], [4, 5]) == [1, 3, 4, 5, 7, 9]
assert _run([], [2, 5]) == [2, 5]
assert _run([1], []) == [1]
assert _run([], []) == []

import random

for _ in range(300):
    a = sorted(random.randint(-5, 9) for _ in range(random.randint(0, 6)))
    b = sorted(random.randint(-5, 9) for _ in range(random.randint(0, 6)))
    assert _run(a, b) == sorted(a + b)
