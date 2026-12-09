def contains_nearby_duplicate(nums: list[int], k: int) -> bool:  #@1
    window = set()  #@2
    left = 0  #@3
    for right in range(len(nums)):  #@4
        if right - left > k:  #@5
            window.remove(nums[left])  #@6
            left += 1  #@7
        if nums[right] in window:  #@9
            return True  #@9
        window.add(nums[right])  #@10
    return False  #@12

# ---- tests (not shown in the app) ----
import random

assert contains_nearby_duplicate([1, 2, 3, 4, 2, 5, 3], 3) is True
assert contains_nearby_duplicate([1, 2, 3, 1, 2, 3], 2) is False
assert contains_nearby_duplicate([1, 0, 1, 1], 1) is True
assert contains_nearby_duplicate([4, 4, 4], 0) is False
assert contains_nearby_duplicate([], 3) is False
random.seed(11)
for _ in range(500):
    nums = [random.randint(0, 6) for _ in range(random.randint(0, 9))]
    k = random.randint(0, 5)
    want = any(nums[i] == nums[j] and j - i <= k
               for i in range(len(nums)) for j in range(i + 1, len(nums)))
    assert contains_nearby_duplicate(nums, k) == want
