def set_zeroes(matrix: list[list[int]]) -> None:  #@1
    rows, cols = len(matrix), len(matrix[0])  #@2
    first_row_zero, first_col_zero = False, False  #@3
    for c in range(cols):  #@4
        if matrix[0][c] == 0:  #@5
            first_row_zero = True  #@5
    for r in range(rows):  #@6
        if matrix[r][0] == 0:  #@7
            first_col_zero = True  #@7
    for r in range(1, rows):  #@8
        for c in range(1, cols):  #@9
            if matrix[r][c] == 0:  #@10
                matrix[r][0] = 0  #@11
                matrix[0][c] = 0  #@12
    for r in range(1, rows):  #@16
        for c in range(1, cols):  #@17
            if matrix[r][0] == 0 or matrix[0][c] == 0:  #@18
                matrix[r][c] = 0  #@19
    if first_row_zero:  #@22
        for c in range(cols):  #@23
            matrix[0][c] = 0  #@23
    if first_col_zero:  #@24
        for r in range(rows):  #@25
            matrix[r][0] = 0  #@25
    # done: the grid was changed in place, nothing to return  #@26

# ---- tests (not shown in the app) ----
import random


def _run(matrix):
    set_zeroes(matrix)
    return matrix


assert _run([[1, 1, 1], [1, 0, 1], [1, 1, 1]]) == [[1, 0, 1], [0, 0, 0], [1, 0, 1]]
assert _run([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]) == [
    [0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]
assert _run([[1, 2, 3, 4], [5, 6, 0, 8], [0, 1, 2, 3], [4, 5, 6, 7]]) == [
    [0, 2, 0, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 5, 0, 7]]
assert _run([[1, 2], [3, 4]]) == [[1, 2], [3, 4]]
assert _run([[0]]) == [[0]]
random.seed(5)
for _ in range(300):
    rows, cols = random.randint(1, 5), random.randint(1, 5)
    grid = [[random.randint(0, 4) for _ in range(cols)] for _ in range(rows)]
    zr = {r for r in range(rows) for c in range(cols) if grid[r][c] == 0}
    zc = {c for r in range(rows) for c in range(cols) if grid[r][c] == 0}
    want = [[0 if r in zr or c in zc else grid[r][c] for c in range(cols)] for r in range(rows)]
    assert _run(grid) == want
