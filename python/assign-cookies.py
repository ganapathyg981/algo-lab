def find_content_children(g: list[int], s: list[int]) -> int:  #@1
    g.sort()  #@2
    s.sort()  #@3
    child, cookie = 0, 0  #@4
    while child < len(g) and cookie < len(s):  #@5
        if s[cookie] >= g[child]:  #@6
            child += 1   # this child is content  #@7
        cookie += 1      # used, or too small for anyone  #@9
    return child  #@11

# ---- tests (not shown in the app) ----
assert find_content_children([3, 1, 5, 2], [1, 4, 1, 2, 3]) == 3
assert find_content_children([1, 2, 3], [1, 1]) == 1
assert find_content_children([1, 2], [1, 2, 3]) == 2
assert find_content_children([5, 6], [1, 2, 3]) == 0
assert find_content_children([], [1]) == 0
assert find_content_children([1], []) == 0

import random
from itertools import permutations
for _ in range(150):
    g = [random.randint(1, 6) for _ in range(random.randint(0, 4))]
    s = [random.randint(1, 6) for _ in range(random.randint(0, 5))]
    best = 0
    padded = s + [0] * max(0, len(g) - len(s))
    for perm in permutations(padded):
        best = max(best, sum(1 for child, cookie in zip(g, perm) if cookie >= child))
    assert find_content_children(g[:], s[:]) == best
