parent: list[int] = []  #@1


def num_islands2(m: int, n: int, positions: list[list[int]]) -> list[int]:  #@3
    global parent
    parent = [-1] * (m * n)  # -1 = water  #@4,5
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]  #@6
    result = []  #@7
    count = 0  #@8
    for p in positions:  #@9
        cell = p[0] * n + p[1]  # cell number  #@10
        if parent[cell] == -1:  # still water  #@11
            parent[cell] = cell  #@12
            count += 1  #@13
            for d in dirs:  #@14
                r, c = p[0] + d[0], p[1] + d[1]  #@15
                if r < 0 or c < 0 or r >= m or c >= n:  #@16
                    continue  #@16
                nb = r * n + c  #@17
                if parent[nb] == -1:  # water  #@18
                    continue  #@18
                root_a, root_b = find(cell), find(nb)  #@19
                if root_a != root_b:  #@20
                    parent[root_a] = root_b  # union  #@21
                    count -= 1  #@22
        result.append(count)  #@26
    return result  #@28


def find(x: int) -> int:  #@31
    while parent[x] != x:  #@32
        x = parent[x]  #@32
    return x  #@33

# ---- tests (not shown in the app) ----
assert num_islands2(3, 3, [[0, 0], [0, 2], [1, 1], [0, 1], [2, 2]]) == [1, 2, 3, 1, 2]
assert num_islands2(3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]) == [1, 1, 2, 3]
assert num_islands2(2, 2, [[0, 0], [1, 1], [0, 1], [1, 0]]) == [1, 2, 1, 1]
assert num_islands2(2, 3, [[0, 0], [1, 1], [0, 0], [0, 1]]) == [1, 2, 2, 1]
assert num_islands2(1, 1, []) == []
assert num_islands2(1, 1, [[0, 0], [0, 0]]) == [1, 1]

import random


def _count(grid, m, n):
    seen, total = set(), 0
    for r in range(m):
        for c in range(n):
            if grid[r][c] and (r, c) not in seen:
                total += 1
                stack = [(r, c)]
                while stack:
                    y, x = stack.pop()
                    if not (0 <= y < m and 0 <= x < n) or not grid[y][x] or (y, x) in seen:
                        continue
                    seen.add((y, x))
                    stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return total


for _ in range(100):
    m, n = random.randint(1, 4), random.randint(1, 4)
    pos = [[random.randrange(m), random.randrange(n)] for _ in range(random.randint(0, 10))]
    grid = [[0] * n for _ in range(m)]
    want = []
    for r, c in pos:
        grid[r][c] = 1
        want.append(_count(grid, m, n))
    assert num_islands2(m, n, pos) == want
