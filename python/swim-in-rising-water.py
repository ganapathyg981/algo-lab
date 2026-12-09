import heapq


def swim_in_water(grid: list[list[int]]) -> int:  #@1
    n = len(grid)  #@2
    seen = [[False] * n for _ in range(n)]  #@3
    heap = []  # (time, r, c)  #@4,5
    heapq.heappush(heap, (grid[0][0], 0, 0))  #@6
    seen[0][0] = True  #@7
    dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]  #@8
    while heap:  #@9
        t, r, c = heapq.heappop(heap)  #@10,11
        if r == n - 1 and c == n - 1:  #@12
            return t  #@12
        for d in dirs:  #@13
            nr, nc = r + d[0], c + d[1]  #@14
            if nr < 0 or nc < 0 or nr >= n or nc >= n:  #@15
                continue  #@16
            if seen[nr][nc]:  #@17
                continue  #@17
            seen[nr][nc] = True  #@18
            nt = max(t, grid[nr][nc])  #@19
            heapq.heappush(heap, (nt, nr, nc))  #@20
    return -1  #@23

# ---- tests (not shown in the app) ----
assert swim_in_water([[0, 2, 6], [1, 8, 7], [5, 3, 4]]) == 5
assert swim_in_water([[0, 1, 2, 3], [11, 12, 13, 4], [10, 15, 14, 5], [9, 8, 7, 6]]) == 6
assert swim_in_water([[0, 2], [1, 3]]) == 3
assert swim_in_water([[0]]) == 0
assert swim_in_water([[3, 2], [0, 1]]) == 3

import random


def _brute(g):
    # smallest water level at which a flood fill from the start reaches the end
    n = len(g)
    for level in range(n * n):
        if g[0][0] > level:
            continue
        seen = {(0, 0)}
        stack = [(0, 0)]
        while stack:
            r, c = stack.pop()
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                nr, nc = r + dr, c + dc
                if (0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen
                        and g[nr][nc] <= level):
                    seen.add((nr, nc))
                    stack.append((nr, nc))
        if (n - 1, n - 1) in seen:
            return level


random.seed(20)
for _ in range(200):
    size = random.randint(1, 5)
    vals = random.sample(range(size * size), size * size)
    gr = [vals[r * size:(r + 1) * size] for r in range(size)]
    assert swim_in_water(gr) == _brute(gr), gr
