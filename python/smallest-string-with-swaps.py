import heapq

parent: list[int] = []  #@1


def smallest_string_with_swaps(s: str, pairs: list[list[int]]) -> str:  #@3
    global parent
    n = len(s)  #@4
    parent = list(range(n))  # every position starts as its own root  #@5,6
    for p in pairs:  #@7
        root_a, root_b = find(p[0]), find(p[1])  #@8
        if root_a != root_b:  #@9
            parent[root_a] = root_b  # union  #@9
    groups = {}  # root -> min-heap of that group's letters  #@11
    for i in range(n):  #@12
        root = find(i)  #@13
        if root not in groups:  #@13
            groups[root] = []  #@13
        heapq.heappush(groups[root], s[i])  #@14
    sb = []  #@16
    for i in range(n):  #@17
        sb.append(heapq.heappop(groups[find(i)]))  # smallest left  #@18
    return "".join(sb)  #@20


def find(x: int) -> int:  #@23
    while parent[x] != x:  #@24
        x = parent[x]  #@24
    return x  #@25

# ---- tests (not shown in the app) ----
assert smallest_string_with_swaps("dcab", [[0, 3], [1, 2]]) == "bacd"
assert smallest_string_with_swaps("dcab", [[0, 3], [1, 2], [0, 2], [3, 1]]) == "abcd"
assert smallest_string_with_swaps("cbafd", [[0, 1], [1, 2]]) == "abcfd"
assert smallest_string_with_swaps("cba", []) == "cba"
assert smallest_string_with_swaps("", []) == ""
assert smallest_string_with_swaps("ba", [[0, 1], [0, 1]]) == "ab"

import random
from itertools import permutations
for _ in range(60):
    n = random.randint(1, 5)
    s = "".join(random.choice("abc") for _ in range(n))
    ps = [[random.randrange(n), random.randrange(n)] for _ in range(random.randint(0, 4))]
    reach, frontier = {s}, [s]
    while frontier:
        cur = frontier.pop()
        for a, b in ps:
            t = list(cur)
            t[a], t[b] = t[b], t[a]
            t = "".join(t)
            if t not in reach:
                reach.add(t)
                frontier.append(t)
    assert smallest_string_with_swaps(s, ps) == min(reach)
