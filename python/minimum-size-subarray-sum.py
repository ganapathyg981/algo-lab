def min_sub_array_len(target: int, nums: list[int]) -> int:  #@1
    left, total, best = 0, 0, float("inf")  #@2
    for right in range(len(nums)):  #@3
        total += nums[right]  #@4
        while total >= target:  #@5
            best = min(best, right - left + 1)  #@6
            total -= nums[left]  #@7
            left += 1  #@8
    return 0 if best == float("inf") else best  #@11

# ---- tests (not shown in the app) ----
import random

assert min_sub_array_len(7, [2, 3, 1, 2, 4, 3]) == 2
assert min_sub_array_len(4, [1, 4, 4]) == 1
assert min_sub_array_len(15, [1, 2, 3, 4, 5]) == 5
assert min_sub_array_len(11, [1, 1, 1, 1, 1, 1]) == 0
assert min_sub_array_len(3, []) == 0
random.seed(17)
for _ in range(300):
    nums = [random.randint(1, 9) for _ in range(random.randint(1, 10))]
    target = random.randint(1, 30)
    lens = [j - i for i in range(len(nums)) for j in range(i + 1, len(nums) + 1)
            if sum(nums[i:j]) >= target]
    assert min_sub_array_len(target, nums) == (min(lens) if lens else 0)
