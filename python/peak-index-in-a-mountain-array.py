def peak_index_in_mountain_array(arr: list[int]) -> int:  #@1
    lo, hi = 0, len(arr) - 1  #@2
    while lo < hi:  #@3
        mid = (lo + hi) // 2  #@4
        if arr[mid] < arr[mid + 1]:  #@5
            lo = mid + 1  #@5
        else:  #@6
            hi = mid  #@6
    return lo  #@8

# ---- tests (not shown in the app) ----
import random

assert peak_index_in_mountain_array([1, 3, 5, 8, 12, 17, 23, 20, 14, 6, 2]) == 6
assert peak_index_in_mountain_array([4, 30, 26, 21, 17, 12, 9, 5, 3, 1]) == 1
assert peak_index_in_mountain_array([0, 2, 5, 9, 14, 20, 27, 35, 11]) == 7
assert peak_index_in_mountain_array([0, 10, 5]) == 1
for _ in range(300):
    vals = random.sample(range(1000), random.randint(3, 20))
    top = max(vals)
    rest = [v for v in vals if v != top]
    cut = random.randint(1, len(rest) - 1)
    arr = sorted(rest[:cut]) + [top] + sorted(rest[cut:], reverse=True)
    assert peak_index_in_mountain_array(arr) == arr.index(top)
