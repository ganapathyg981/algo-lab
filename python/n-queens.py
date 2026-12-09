def solve_n_queens(n: int) -> list[int]:  #@3
    queens = [0] * n  #@1,4
    cols = [False] * n  #@2,5
    diag = [False] * (2 * n)  #@2,6
    anti = [False] * (2 * n)  #@2,7

    def place(row: int) -> bool:  #@11
        if row == n:  #@12
            return True  #@12
        for col in range(n):  #@13
            d, a = row - col + n, row + col  #@14
            if cols[col] or diag[d] or anti[a]:  #@15
                continue  #@15
            queens[row] = col  #@16
            cols[col] = diag[d] = anti[a] = True  #@17
            if place(row + 1):  #@18
                return True  #@18
            cols[col] = diag[d] = anti[a] = False  #@19
        return False  #@21

    return queens if place(0) else []  #@8

# ---- tests (not shown in the app) ----
assert solve_n_queens(4) == [1, 3, 0, 2]
assert solve_n_queens(5) == [0, 2, 4, 1, 3]
assert solve_n_queens(1) == [0]
assert solve_n_queens(2) == []
assert solve_n_queens(3) == []
