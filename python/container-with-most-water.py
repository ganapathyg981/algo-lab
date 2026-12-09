def max_area(heights: list[int]) -> int:  #@1
    l, r = 0, len(heights) - 1  #@2
    best = 0  #@3
    while l < r:  #@4
        area = (r - l) * min(heights[l], heights[r])  #@5
        best = max(best, area)  #@6
        if heights[l] <= heights[r]:  #@7
            l += 1  #@7
        else:  #@8
            r -= 1  #@8
    return best  #@10

# ---- tests (not shown in the app) ----
assert max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]) == 49
assert max_area([1, 2, 3, 4, 5, 6]) == 9
assert max_area([5, 5, 5, 5]) == 15
assert max_area([4, 9]) == 4
assert max_area([3]) == 0
assert max_area([]) == 0

import random

for _ in range(300):
    h = [random.randint(0, 9) for _ in range(random.randint(2, 9))]
    want = max((j - i) * min(h[i], h[j]) for i in range(len(h)) for j in range(i + 1, len(h)))
    assert max_area(h) == want
