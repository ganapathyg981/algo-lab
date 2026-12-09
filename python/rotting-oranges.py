from collections import deque


def oranges_rotting(grid: list[list[int]]) -> int:  #@1
    DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]  #@2
    queue = deque()  #@3
    fresh, minutes = 0, 0  #@4
    for r in range(len(grid)):  #@5
        for c in range(len(grid[0])):  #@6
            if grid[r][c] == 2:  #@7
                queue.append((r, c))  #@7
            if grid[r][c] == 1:  #@8
                fresh += 1  #@8
    while fresh > 0 and queue:  #@11
        size = len(queue)  #@12
        for i in range(size):  #@13
            cell = queue.popleft()  #@14
            for d in DIRS:  #@15
                nr, nc = cell[0] + d[0], cell[1] + d[1]  #@16
                if nr < 0 or nr >= len(grid):  #@17
                    continue  #@17
                if nc < 0 or nc >= len(grid[0]):  #@18
                    continue  #@18
                if grid[nr][nc] != 1:  #@19
                    continue  #@19
                grid[nr][nc] = 2  #@20
                fresh -= 1  #@21
                queue.append((nr, nc))  #@22
        minutes += 1  #@25
    return minutes if fresh == 0 else -1  #@27

# ---- tests (not shown in the app) ----
assert oranges_rotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]) == 4
assert oranges_rotting([[2, 1, 1, 1], [0, 1, 0, 1], [1, 1, 1, 2]]) == 3
assert oranges_rotting([[2, 1, 1], [0, 1, 1], [1, 0, 1]]) == -1
assert oranges_rotting([[0, 2], [2, 0]]) == 0
assert oranges_rotting([[0]]) == 0
assert oranges_rotting([[1]]) == -1
