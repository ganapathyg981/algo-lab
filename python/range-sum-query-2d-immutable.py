class NumMatrix:  #@1
    def __init__(self, matrix: list[list[int]]):  #@4
        m, n = len(matrix), len(matrix[0])  #@5
        self.sum = [[0] * (n + 1) for _ in range(m + 1)]  #@2,6
        for r in range(m):  #@7
            for c in range(n):  #@8
                self.sum[r + 1][c + 1] = (matrix[r][c]  #@9
                                          + self.sum[r][c + 1] + self.sum[r + 1][c]  #@10
                                          - self.sum[r][c])  #@11

    def sum_region(self, r1: int, c1: int, r2: int, c2: int) -> int:  #@16
        return (self.sum[r2 + 1][c2 + 1] - self.sum[r1][c2 + 1]  #@17
                - self.sum[r2 + 1][c1] + self.sum[r1][c1])  #@18

# ---- tests (not shown in the app) ----
def _run(matrix, queries):
    nm = NumMatrix(matrix)
    return [nm.sum_region(*q) for q in queries]


assert _run([[3, 0, 1, 4, 2], [5, 6, 3, 2, 1], [1, 2, 0, 1, 5], [4, 1, 0, 1, 7], [1, 0, 3, 0, 5]],
            [[2, 1, 4, 3], [1, 1, 2, 2], [1, 2, 2, 4]]) == [8, 11, 12]
assert _run([[2, 7, 1, 4], [5, 3, 8, 6], [9, 1, 2, 3]],
            [[0, 1, 1, 2], [1, 0, 2, 1], [0, 0, 2, 3]]) == [19, 18, 51]
assert _run([[4, -2, 3], [-1, 5, -6], [2, -3, 1]], [[1, 1, 2, 2], [0, 0, 1, 1]]) == [-3, 6]
assert _run([[5, 1, 8, 2, 6]], [[0, 1, 0, 3], [0, 4, 0, 4]]) == [11, 6]
assert _run([[9]], [[0, 0, 0, 0]]) == [9]

import random

for _ in range(100):
    m, n = random.randint(1, 5), random.randint(1, 5)
    mat = [[random.randint(-5, 5) for _ in range(n)] for _ in range(m)]
    nm = NumMatrix(mat)
    r1 = random.randint(0, m - 1)
    r2 = random.randint(r1, m - 1)
    c1 = random.randint(0, n - 1)
    c2 = random.randint(c1, n - 1)
    want = sum(mat[r][c] for r in range(r1, r2 + 1) for c in range(c1, c2 + 1))
    assert nm.sum_region(r1, c1, r2, c2) == want
