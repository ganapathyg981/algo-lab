def total_n_queens(n: int) -> int:  #@3
    cols = [False] * n  #@1,4
    diag = [False] * (2 * n)  #@1,5
    anti = [False] * (2 * n)  #@1,6

    def count(row: int) -> int:  #@10
        if row == n:  #@11
            return 1  #@11
        found = 0  #@12
        for col in range(n):  #@13
            d, a = row - col + n, row + col  #@14
            if cols[col] or diag[d] or anti[a]:  #@15
                continue  #@15
            cols[col] = diag[d] = anti[a] = True  # choose  #@16
            found += count(row + 1)  # explore  #@17
            cols[col] = diag[d] = anti[a] = False  # undo  #@18
        return found  #@20

    return count(0)  #@7

# ---- tests (not shown in the app) ----
assert total_n_queens(4) == 2
assert total_n_queens(5) == 10
assert total_n_queens(3) == 0
assert total_n_queens(1) == 1
assert total_n_queens(6) == 4
assert total_n_queens(8) == 92
