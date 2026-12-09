def find_max_average(nums: list[int], k: int) -> float:  #@1
    total = 0  #@2
    for i in range(k):  #@3
        total += nums[i]  #@3
    best = total  #@4
    for right in range(k, len(nums)):  #@5
        total += nums[right] - nums[right - k]  #@6
        best = max(best, total)  #@7
    return best / k  #@9

# ---- tests (not shown in the app) ----
import random

assert find_max_average([1, 12, -5, -6, 50, 3], 4) == 12.75
assert find_max_average([9, 8, 1, 2, 3, 1, 4, 2], 2) == 8.5
assert find_max_average([-3, -1, -4, -2, -6], 2) == -2
assert find_max_average([4, 2, 9], 3) == 5
assert find_max_average([-7], 1) == -7
random.seed(16)
for _ in range(300):
    nums = [random.randint(-20, 20) for _ in range(random.randint(1, 10))]
    k = random.randint(1, len(nums))
    want = max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1)) / k
    assert find_max_average(nums, k) == want
