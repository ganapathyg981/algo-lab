def count_smaller(nums: list[int]) -> list[int]:  #@1
    n = len(nums)  #@2
    count = [0] * n  #@3
    idx = [0] * n  #@4
    for i in range(n):  #@5
        idx[i] = i  #@5
    sort(nums, idx, count, 0, n - 1)  #@6
    res = []  #@7
    for c in count:  #@8
        res.append(c)  #@8
    return res  #@9


def sort(nums: list[int], idx: list[int], count: list[int], lo: int, hi: int) -> None:  #@11,12
    if lo >= hi:  #@13
        return  #@13
    mid = (lo + hi) // 2  #@14
    sort(nums, idx, count, lo, mid)  #@15
    sort(nums, idx, count, mid + 1, hi)  #@16
    tmp = [0] * (hi - lo + 1)  #@17
    i, j, t = lo, mid + 1, 0  #@18
    while i <= mid:  #@19
        while j <= hi and nums[idx[j]] < nums[idx[i]]:  #@20
            tmp[t] = idx[j]  #@21
            t += 1  #@21
            j += 1  #@21
        count[idx[i]] += j - (mid + 1)  #@23
        tmp[t] = idx[i]  #@24
        t += 1  #@24
        i += 1  #@24
    while j <= hi:  #@26
        tmp[t] = idx[j]  #@26
        t += 1  #@26
        j += 1  #@26
    idx[lo:hi + 1] = tmp  #@27

# ---- tests (not shown in the app) ----
assert count_smaller([5, 2, 6, 1]) == [2, 1, 1, 0]
assert count_smaller([3, 1, 3, 1, 2]) == [3, 0, 2, 0, 0]
assert count_smaller([6, 5, 4, 3, 2, 1]) == [5, 4, 3, 2, 1, 0]
assert count_smaller([7]) == [0]
assert count_smaller([]) == []
assert count_smaller([2, 2, 2]) == [0, 0, 0]

import random

random.seed(25)
for _ in range(300):
    ns = [random.randint(-5, 5) for _ in range(random.randint(0, 10))]
    want = [sum(1 for y in ns[a + 1:] if y < x) for a, x in enumerate(ns)]
    assert count_smaller(ns) == want, ns
