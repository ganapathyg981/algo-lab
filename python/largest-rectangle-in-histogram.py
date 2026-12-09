def largest_rectangle_area(heights: list[int]) -> int:  #@1
    n = len(heights)  #@2
    best = 0  #@2
    stack = []  #@3
    for i in range(n + 1):  #@4
        h = 0 if i == n else heights[i]  #@5
        while stack and heights[stack[-1]] > h:  #@6
            height = heights[stack.pop()]  #@7
            left = 0 if not stack else stack[-1] + 1  #@8
            width = i - left  #@9
            best = max(best, height * width)  #@10
        stack.append(i)  #@12
    return best  #@14

# ---- tests (not shown in the app) ----
assert largest_rectangle_area([2, 1, 5, 6, 2, 3]) == 10
assert largest_rectangle_area([1, 2, 3, 4, 5]) == 9
assert largest_rectangle_area([3, 3, 3, 3]) == 12
assert largest_rectangle_area([7]) == 7
assert largest_rectangle_area([]) == 0
assert largest_rectangle_area([0, 0]) == 0

import random


def _brute(h):
    best = 0
    for i in range(len(h)):
        for j in range(i, len(h)):
            best = max(best, min(h[i:j + 1]) * (j - i + 1))
    return best


for _ in range(300):
    _h = [random.randint(0, 8) for _ in range(random.randint(0, 10))]
    assert largest_rectangle_area(_h) == _brute(_h)
