def search_matrix(matrix: list[list[int]], target: int) -> bool:  #@1
    r, c = 0, len(matrix[0]) - 1  #@2
    while r < len(matrix) and c >= 0:  #@3
        if matrix[r][c] == target:  #@4
            return True  #@4
        if matrix[r][c] > target:  #@5
            c -= 1  #@5
        else:  #@6
            r += 1  #@6
    return False  #@8

# ---- tests (not shown in the app) ----
import random

G = [[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24],
     [18, 21, 23, 26, 30]]
assert search_matrix(G, 5) is True
assert search_matrix(G, 20) is False
assert search_matrix([[2, 6, 10, 14], [4, 8, 12, 16], [5, 9, 13, 20]], 5) is True
assert search_matrix([[5]], 2) is False
assert search_matrix([[5]], 5) is True
for _ in range(300):
    m, n = random.randint(1, 5), random.randint(1, 5)
    grid = [[0] * n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            up = grid[i - 1][j] if i else 0
            left = grid[i][j - 1] if j else 0
            grid[i][j] = max(up, left) + random.randint(0, 3)
    t = random.randint(-1, 20)
    assert search_matrix(grid, t) == any(t in row for row in grid)
