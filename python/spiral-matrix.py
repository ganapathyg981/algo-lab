def spiral_order(matrix: list[list[int]]) -> list[int]:  #@1
    res = []  #@2
    top, bottom = 0, len(matrix) - 1  #@3
    left, right = 0, len(matrix[0]) - 1  #@4
    while top <= bottom and left <= right:  #@5
        for c in range(left, right + 1):  #@6
            res.append(matrix[top][c])  #@7
        top += 1  #@8
        for r in range(top, bottom + 1):  #@9
            res.append(matrix[r][right])  #@10
        right -= 1  #@11
        if top > bottom or left > right:  #@12
            break  #@12
        for c in range(right, left - 1, -1):  #@13
            res.append(matrix[bottom][c])  #@14
        bottom -= 1  #@15
        for r in range(bottom, top - 1, -1):  #@16
            res.append(matrix[r][left])  #@17
        left += 1  #@18
    return res  #@20

# ---- tests (not shown in the app) ----
import random

assert spiral_order([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]) == [
    1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]
assert spiral_order([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]) == [
    1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 6, 7, 11, 10]
assert spiral_order([[3, 1, 4, 1]]) == [3, 1, 4, 1]
assert spiral_order([[2], [7], [1], [8]]) == [2, 7, 1, 8]
assert spiral_order([[5]]) == [5]


def _brute(grid):
    out = []
    grid = [row[:] for row in grid]
    while grid:
        out += grid.pop(0)
        grid = [list(row) for row in zip(*grid)][::-1]
    return out


random.seed(6)
for _ in range(200):
    rows, cols = random.randint(1, 6), random.randint(1, 6)
    grid = [[random.randint(0, 99) for _ in range(cols)] for _ in range(rows)]
    assert spiral_order(grid) == _brute(grid)
