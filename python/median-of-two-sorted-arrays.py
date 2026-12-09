def find_median_sorted_arrays(a: list[int], b: list[int]) -> float:  #@1
    if len(a) > len(b):  #@2
        return find_median_sorted_arrays(b, a)  #@2
    total = len(a) + len(b)  #@3
    half = (total + 1) // 2  #@3
    lo, hi = 0, len(a)  #@4
    while True:  #@5
        i = (lo + hi) // 2  # numbers taken from a  #@6
        j = half - i  # numbers taken from b  #@7
        a_left = a[i - 1] if i > 0 else float("-inf")  #@8
        a_right = a[i] if i < len(a) else float("inf")  #@9
        b_left = b[j - 1] if j > 0 else float("-inf")  #@10
        b_right = b[j] if j < len(b) else float("inf")  #@11
        if a_left <= b_right and b_left <= a_right:  #@12
            if total % 2 == 1:  #@13
                return float(max(a_left, b_left))  #@13
            return (max(a_left, b_left) + min(a_right, b_right)) / 2  #@14
        if a_left > b_right:  #@16
            hi = i - 1  #@16
        else:  #@17
            lo = i + 1  #@17

# ---- tests (not shown in the app) ----
import random as _random
from statistics import median as _median

assert find_median_sorted_arrays([1, 3, 8, 9, 15], [7, 11, 18, 19, 21, 25]) == 11.0
assert find_median_sorted_arrays([1, 2], [3, 4]) == 2.5
assert find_median_sorted_arrays([4, 6, 8, 10, 12], [5, 7]) == 7.0
assert find_median_sorted_arrays([], [2, 3]) == 2.5
assert find_median_sorted_arrays([], [1]) == 1.0
assert find_median_sorted_arrays([2], []) == 2.0
_random.seed(12)
for _ in range(500):
    _a = sorted(_random.randint(-20, 20) for _ in range(_random.randint(0, 7)))
    _b = sorted(_random.randint(-20, 20) for _ in range(_random.randint(1, 7)))
    assert find_median_sorted_arrays(_a, _b) == _median(_a + _b), (_a, _b)
