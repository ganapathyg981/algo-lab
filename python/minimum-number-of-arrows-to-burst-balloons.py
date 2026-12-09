def find_min_arrow_shots(points: list[list[int]]) -> int:  #@1
    points.sort(key=lambda p: p[1])  # by right edge  #@2,3
    arrows = 1  #@4
    arrow_x = points[0][1]  # right edge of balloon 0  #@5
    for i in range(1, len(points)):  #@6
        if points[i][0] > arrow_x:  # arrow misses it  #@7
            arrows += 1  #@8
            arrow_x = points[i][1]  #@9
    return arrows  #@12

# ---- tests (not shown in the app) ----
assert find_min_arrow_shots([[6, 10], [1, 5], [0, 3], [4, 8], [9, 11]]) == 3
assert find_min_arrow_shots([[1, 2], [2, 3], [3, 4], [4, 5]]) == 2
assert find_min_arrow_shots([[0, 11], [2, 9], [4, 6], [5, 7]]) == 1
assert find_min_arrow_shots([[0, 1], [3, 4], [6, 7], [9, 10]]) == 4
assert find_min_arrow_shots([[-5, 5]]) == 1

import random
from itertools import combinations


def _brute(pts):
    xs = sorted({p[1] for p in pts})
    for size in range(1, len(xs) + 1):
        for combo in combinations(xs, size):
            if all(any(p[0] <= x <= p[1] for x in combo) for p in pts):
                return size


random.seed(8)
for _ in range(300):
    pts = []
    for _ in range(random.randint(1, 6)):
        a = random.randint(0, 10)
        pts.append([a, a + random.randint(0, 4)])
    assert find_min_arrow_shots([p[:] for p in pts]) == _brute(pts)
