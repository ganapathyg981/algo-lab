import heapq


def minimum_effort_path(heights: list[list[int]]) -> int:  #@1
    m, n = len(heights), len(heights[0])  #@2
    effort = [[float("inf")] * n for _ in range(m)]  #@3,4,5
    effort[0][0] = 0  #@6
    heap = []  # (effort, r, c)  #@7,8
    heapq.heappush(heap, (0, 0, 0))  #@9
    dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]  #@10
    while heap:  #@11
        e, r, c = heapq.heappop(heap)  #@12,13
        if r == m - 1 and c == n - 1:  #@14
            return e  #@14
        if e > effort[r][c]:  # stale entry  #@15
            continue  #@15
        for d in dirs:  #@16
            nr, nc = r + d[0], c + d[1]  #@17
            if nr < 0 or nc < 0 or nr >= m or nc >= n:  #@18
                continue  #@19
            step = abs(heights[nr][nc]  #@20
                       - heights[r][c])  #@21
            ne = max(e, step)  #@22
            if ne < effort[nr][nc]:  #@23
                effort[nr][nc] = ne  #@24
                heapq.heappush(heap, (ne, nr, nc))  #@25
    return 0  #@29

# ---- tests (not shown in the app) ----
assert minimum_effort_path([[1, 2, 2], [3, 8, 2], [5, 3, 5]]) == 2
assert minimum_effort_path([[2, 5, 1], [4, 4, 7]]) == 3
assert minimum_effort_path([[1, 9, 1, 1], [1, 9, 1, 9], [1, 1, 1, 1]]) == 0
assert minimum_effort_path([[1, 9, 1, 1], [1, 9, 2, 9], [1, 1, 1, 1]]) == 0
assert minimum_effort_path([[7]]) == 0
assert minimum_effort_path([[1, 10]]) == 9

import random


def _brute(h):
    # smallest limit for which a flood fill from the start reaches the end
    m, n = len(h), len(h[0])
    for limit in range(0, 20):
        seen = {(0, 0)}
        stack = [(0, 0)]
        while stack:
            r, c = stack.pop()
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                nr, nc = r + dr, c + dc
                if (0 <= nr < m and 0 <= nc < n and (nr, nc) not in seen
                        and abs(h[nr][nc] - h[r][c]) <= limit):
                    seen.add((nr, nc))
                    stack.append((nr, nc))
        if (m - 1, n - 1) in seen:
            return limit


random.seed(18)
for _ in range(200):
    w = random.randint(1, 5)
    g = [[random.randint(1, 10) for _ in range(w)] for _ in range(random.randint(1, 5))]
    assert minimum_effort_path(g) == _brute(g), g
