from collections import deque


def shortest_path_binary_matrix(grid: list[list[int]]) -> int:  #@1
    n = len(grid)  #@2
    if grid[0][0] == 1 or grid[n - 1][n - 1] == 1:  #@3
        return -1  #@3
    dirs = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]  #@4
    queue = deque()  #@5
    queue.append((0, 0, 1))  # row, column, length  #@6
    grid[0][0] = 1           # 1 now also means visited  #@7
    while queue:  #@8
        cell = queue.popleft()  #@9
        r, c, length = cell  #@10
        if r == n - 1 and c == n - 1:  #@11
            return length  #@11
        for d in dirs:  #@12
            nr, nc = r + d[0], c + d[1]  #@13
            if nr < 0 or nc < 0 or nr >= n or nc >= n:  #@14
                continue  #@14
            if grid[nr][nc] == 1:  # wall or visited  #@15
                continue  #@15
            grid[nr][nc] = 1  #@16
            queue.append((nr, nc, length + 1))  #@17
    return -1  #@20

# ---- tests (not shown in the app) ----
assert shortest_path_binary_matrix([[0, 0, 0], [1, 1, 0], [1, 1, 0]]) == 4
assert shortest_path_binary_matrix([[0, 1, 0, 0], [0, 1, 0, 1], [0, 0, 1, 0], [1, 0, 0, 0]]) == 5
assert shortest_path_binary_matrix([[0, 0, 1], [0, 1, 1], [1, 1, 0]]) == -1
assert shortest_path_binary_matrix([[1, 0], [0, 0]]) == -1
assert shortest_path_binary_matrix([[0]]) == 1
assert shortest_path_binary_matrix([[0, 1], [1, 0]]) == 2
