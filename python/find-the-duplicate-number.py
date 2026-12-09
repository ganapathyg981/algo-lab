def find_duplicate(nums: list[int]) -> int:  #@1
    slow, fast = 0, 0  #@2
    while True:  #@3
        slow = nums[slow]  #@4
        fast = nums[nums[fast]]  #@5
        if slow == fast:  #@6
            break  #@6
    slow2 = 0  #@8
    while slow != slow2:  #@9
        slow = nums[slow]  #@10
        slow2 = nums[slow2]  #@11
    return slow  #@13

# ---- tests (not shown in the app) ----
import random

assert find_duplicate([1, 3, 4, 2, 2]) == 2
assert find_duplicate([3, 1, 3, 4, 2]) == 3
assert find_duplicate([2, 5, 9, 6, 9, 3, 8, 9, 7, 1]) == 9
assert find_duplicate([2, 2, 2, 2, 2]) == 2
assert find_duplicate([1, 1]) == 1

random.seed(14)
for _ in range(300):
    n = random.randint(1, 8)
    nums = list(range(1, n + 1))
    dup = random.choice(nums)
    nums.append(dup)
    for _ in range(random.randint(0, 2)):  # the duplicate may replace other values
        nums[random.randrange(len(nums))] = dup
    random.shuffle(nums)
    assert find_duplicate(nums) == dup
