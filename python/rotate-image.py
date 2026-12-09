def rotate(matrix: list[list[int]]) -> None:  #@1
    n = len(matrix)  #@2
    for r in range(n):  #@3
        for c in range(r + 1, n):  #@4
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]  #@5,6,7
    for r in range(n):  #@10
        lo, hi = 0, n - 1  #@11
        while lo < hi:  #@11
            matrix[r][lo], matrix[r][hi] = matrix[r][hi], matrix[r][lo]  #@12,13,14
            lo += 1  #@11
            hi -= 1  #@11
    # done: the grid was rotated in place, nothing to return  #@17

# ---- tests (not shown in the app) ----
import random


def _run(matrix):
    rotate(matrix)
    return matrix


assert _run([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
assert _run([[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]) == [
    [15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]]
assert _run([[1, 2], [3, 4]]) == [[3, 1], [4, 2]]
assert _run([[7]]) == [[7]]
random.seed(4)
for _ in range(100):
    n = random.randint(1, 6)
    grid = [[random.randint(-9, 9) for _ in range(n)] for _ in range(n)]
    want = [list(row) for row in zip(*grid[::-1])]
    assert _run(grid) == want
