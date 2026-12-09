parent: list[int] = []  #@1


def count_components(n: int, edges: list[list[int]]) -> int:  #@3
    global parent
    parent = list(range(n))  # every node starts as its own root  #@4,5
    count = n  #@6
    for e in edges:  #@7
        root_a = find(e[0])  #@8
        root_b = find(e[1])  #@9
        if root_a != root_b:  #@10
            parent[root_a] = root_b  # union  #@11
            count -= 1  #@12
    return count  #@15


def find(x: int) -> int:  #@18
    while parent[x] != x:  #@19
        x = parent[x]  #@19
    return x  #@20

# ---- tests (not shown in the app) ----
assert count_components(7, [[0, 1], [1, 2], [3, 4], [0, 2], [5, 3]]) == 3
assert count_components(5, [[0, 1], [1, 2], [3, 4]]) == 2
assert count_components(6, [[0, 1], [2, 3], [4, 5], [1, 3], [0, 2], [3, 5]]) == 1
assert count_components(4, []) == 4
assert count_components(1, []) == 1
assert count_components(0, []) == 0

import random
for _ in range(200):
    n = random.randint(1, 9)
    es = [[random.randrange(n), random.randrange(n)] for _ in range(random.randint(0, 10))]
    seen, comps = set(), 0
    for s in range(n):
        if s in seen:
            continue
        comps += 1
        stack = [s]
        while stack:
            v = stack.pop()
            if v in seen:
                continue
            seen.add(v)
            for a, b in es:
                if a == v:
                    stack.append(b)
                if b == v:
                    stack.append(a)
    assert count_components(n, es) == comps
