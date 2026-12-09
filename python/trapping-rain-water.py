def trap(height: list[int]) -> int:  #@1
    l, r = 0, len(height) - 1  #@2
    left_max, right_max = height[l], height[r]  #@3
    water = 0  #@4
    while l < r:  #@5
        if left_max < right_max:  #@6
            l += 1  #@7
            left_max = max(left_max, height[l])  #@8
            water += left_max - height[l]  #@9
        else:  #@10
            r -= 1  #@11
            right_max = max(right_max, height[r])  #@12
            water += right_max - height[r]  #@13
    return water  #@16

# ---- tests (not shown in the app) ----
assert trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6
assert trap([4, 2, 0, 3, 2, 5]) == 9
assert trap([1, 2, 3, 4, 5]) == 0
assert trap([2, 5]) == 0
assert trap([3]) == 0
assert trap([3, 0, 3]) == 3

import random

for _ in range(300):
    h = [random.randint(0, 6) for _ in range(random.randint(1, 10))]
    want = sum(min(max(h[:i + 1]), max(h[i:])) - h[i] for i in range(len(h)))
    assert trap(h) == want
