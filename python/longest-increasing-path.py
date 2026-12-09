DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]  #@1
memo: list[list[int]] = []  #@2


def longest_increasing_path(matrix: list[list[int]]) -> int:  #@4
    global memo
    memo = [[0] * len(matrix[0]) for _ in range(len(matrix))]  #@5
    best = 0  #@6
    for r in range(len(matrix)):  #@7
        for c in range(len(matrix[0])):  #@8
            best = max(best, dfs(matrix, r, c))  #@9
    return best  #@12


def dfs(matrix: list[list[int]], r: int, c: int) -> int:  #@15
    if memo[r][c] != 0:  #@16
        return memo[r][c]  #@16
    longest = 1  #@17
    for d in DIRS:  #@18
        nr, nc = r + d[0], c + d[1]  #@19
        if nr < 0 or nr >= len(matrix):  #@20
            continue  #@20
        if nc < 0 or nc >= len(matrix[0]):  #@21
            continue  #@21
        if matrix[nr][nc] <= matrix[r][c]:  #@22
            continue  #@22
        nxt = dfs(matrix, nr, nc)  #@23
        longest = max(longest, 1 + nxt)  #@24
    memo[r][c] = longest  #@26
    return longest  #@27

# ---- tests (not shown in the app) ----
assert longest_increasing_path([[9, 9, 4], [6, 6, 8], [2, 1, 1]]) == 4
assert longest_increasing_path([[3, 4, 5], [3, 2, 6], [2, 2, 1]]) == 4
assert longest_increasing_path([[1, 2, 3, 4], [8, 7, 6, 5], [9, 10, 11, 12]]) == 12
assert longest_increasing_path([[7, 7], [7, 7]]) == 1
assert longest_increasing_path([[1]]) == 1
assert longest_increasing_path([[1, 2, 3]]) == 3

import random


def _brute(g):
    rows, cols = len(g), len(g[0])

    def go(r, c):
        best = 1
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and g[nr][nc] > g[r][c]:
                best = max(best, 1 + go(nr, nc))
        return best
    return max(go(r, c) for r in range(rows) for c in range(cols))


random.seed(21)
for _ in range(100):
    g = [[random.randint(0, 9) for _ in range(random.randint(1, 4))]]
    g += [[random.randint(0, 9) for _ in g[0]] for _ in range(random.randint(0, 3))]
    assert longest_increasing_path(g) == _brute(g)
