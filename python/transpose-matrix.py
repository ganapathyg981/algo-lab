def transpose(matrix: list[list[int]]) -> list[list[int]]:  #@1
    rows, cols = len(matrix), len(matrix[0])  #@2
    res = [[0] * rows for _ in range(cols)]  #@3
    for r in range(rows):  #@4
        for c in range(cols):  #@5
            res[c][r] = matrix[r][c]  #@6
    return res  #@9

# ---- tests (not shown in the app) ----
assert transpose([[1, 2, 3], [4, 5, 6]]) == [[1, 4], [2, 5], [3, 6]]
assert transpose([[2, 4, -1], [-10, 5, 11], [18, -7, 6]]) == [
    [2, -10, 18], [4, 5, -7], [-1, 11, 6]]
assert transpose([[7, 8, 9, 10]]) == [[7], [8], [9], [10]]
assert transpose([[1, 2], [3, 4], [5, 6], [7, 8]]) == [[1, 3, 5, 7], [2, 4, 6, 8]]
assert transpose([[1]]) == [[1]]
assert transpose([[1, 2], [3, 4]]) == [list(row) for row in zip([1, 2], [3, 4])]
