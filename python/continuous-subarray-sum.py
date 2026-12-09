def check_subarray_sum(nums: list[int], k: int) -> bool:  #@1
    first = {}  # remainder -> first index where the running sum had it  #@2
    first[0] = -1  #@3
    total = 0  #@4
    for i in range(len(nums)):  #@5
        total += nums[i]  #@6
        rem = total % k  #@7
        if rem not in first:  #@8
            first[rem] = i  #@9
        elif i - first[rem] >= 2:  #@10
            return True  #@11
    return False  #@14

# ---- tests (not shown in the app) ----
assert check_subarray_sum([23, 2, 6, 4, 7], 6) is True
assert check_subarray_sum([2, 4, 3], 6) is True
assert check_subarray_sum([1, 4, 2, 3], 4) is False
assert check_subarray_sum([5, 0, 0], 3) is True
assert check_subarray_sum([6], 6) is False
assert check_subarray_sum([], 1) is False
assert check_subarray_sum([1, 0], 2) is False

import random


def _brute(nums, k):
    for a in range(len(nums)):
        for b in range(a + 2, len(nums) + 1):
            if sum(nums[a:b]) % k == 0:
                return True
    return False


random.seed(24)
for _ in range(300):
    ns = [random.randint(0, 12) for _ in range(random.randint(0, 7))]
    kk = random.randint(1, 13)
    assert check_subarray_sum(ns, kk) == _brute(ns, kk), (ns, kk)
