def split_array(nums: list[int], k: int) -> int:  #@1
    lo, hi = 0, 0  #@2
    for x in nums:  #@3
        lo = max(lo, x)  #@3
        hi += x  #@3
    while lo < hi:  #@4
        mid = (lo + hi) // 2  #@5
        if can_split(nums, k, mid):  #@6
            hi = mid  #@6
        else:  #@7
            lo = mid + 1  #@7
    return lo  #@9


def can_split(nums: list[int], k: int, limit: int) -> bool:  #@12
    pieces, total = 1, 0  #@13
    for x in nums:  #@14
        if total + x > limit:  #@15
            pieces += 1  #@15
            total = 0  #@15
        total += x  #@16
    return pieces <= k  #@18

# ---- tests (not shown in the app) ----
import random
from itertools import combinations

assert split_array([7, 2, 5, 10, 8], 2) == 18
assert split_array([1, 2, 3, 4, 5, 6], 3) == 9
assert split_array([2, 3, 1, 2], 1) == 8
assert split_array([1, 4, 4], 3) == 4
assert split_array([5], 1) == 5


def _brute(nums, k):
    n = len(nums)
    best = None
    for cuts in combinations(range(1, n), k - 1):
        edges = [0, *cuts, n]
        worst = max(sum(nums[edges[i]:edges[i + 1]]) for i in range(k))
        best = worst if best is None else min(best, worst)
    return best


for _ in range(300):
    nums = [random.randint(0, 20) for _ in range(random.randint(1, 8))]
    k = random.randint(1, len(nums))
    assert split_array(nums, k) == _brute(nums, k)
