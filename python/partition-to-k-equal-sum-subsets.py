def can_partition_k_subsets(nums: list[int], k: int) -> bool:  #@3
    total = 0  #@4
    for x in nums:  #@5
        total += x  #@5
    if total % k != 0:  #@6
        return False  #@6
    nums.sort()  #@7
    buckets = [0] * k  #@1,8

    def place(i: int, target: int) -> bool:  #@12
        if i < 0:  #@13
            return True  #@13
        for j in range(len(buckets)):  #@14
            if buckets[j] + nums[i] > target:  #@15
                continue  #@15
            buckets[j] += nums[i]  # choose  #@16
            # explore: place the remaining numbers
            if place(i - 1, target):  #@18
                return True  #@18
            buckets[j] -= nums[i]  # undo  #@19
            if buckets[j] == 0:  #@20
                break  #@20
        return False  #@22

    return place(len(nums) - 1, total // k)  #@9

# ---- tests (not shown in the app) ----
import random as _random

assert can_partition_k_subsets([4, 3, 2, 3, 5, 2, 1], 4) is True
assert can_partition_k_subsets([4, 4, 3, 3, 2, 2], 2) is True
assert can_partition_k_subsets([2, 2, 2, 2, 3, 4, 5], 4) is False
assert can_partition_k_subsets([1, 2, 3, 4], 3) is False
assert can_partition_k_subsets([5], 1) is True
assert can_partition_k_subsets([1, 1, 1, 1], 4) is True


def _brute(nums, k):
    total = sum(nums)
    if total % k:
        return False
    target = total // k
    sums = [0] * k

    def go(i):
        if i == len(nums):
            return all(x == target for x in sums)
        for j in range(k):
            sums[j] += nums[i]
            ok = sums[j] <= target and go(i + 1)
            sums[j] -= nums[i]
            if ok:
                return True
        return False

    return go(0)


_random.seed(1)
for _ in range(200):
    _a = [_random.randint(1, 6) for _ in range(_random.randint(1, 7))]
    _k = _random.randint(1, 4)
    assert can_partition_k_subsets(_a[:], _k) == _brute(_a, _k), (_a, _k)
