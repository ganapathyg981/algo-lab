def is_valid_sudoku(board: list[str]) -> bool:  #@1
    rows = [set() for _ in range(9)]  #@2,5,6
    cols = [set() for _ in range(9)]  #@3,5,7
    boxes = [set() for _ in range(9)]  #@4,5,8
    for r in range(9):  #@10
        for c in range(9):  #@11
            d = board[r][c]  #@12
            if d == ".":  #@13
                continue  #@13
            b = (r // 3) * 3 + c // 3  #@14
            if d in rows[r] or d in cols[c] or d in boxes[b]:  #@15,16
                return False  #@17
            rows[r].add(d)  #@19
            cols[c].add(d)  #@20
            boxes[b].add(d)  #@21
    return True  #@24

# ---- tests (not shown in the app) ----
_ok = ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6",
       ".6....28.", "...419..5", "....8..79"]
assert is_valid_sudoku(_ok) is True
assert is_valid_sudoku(_ok[:7] + ["...419.25", "....8..79"]) is False
assert is_valid_sudoku(_ok[:7] + ["5..419...", "....8..79"]) is False
assert is_valid_sudoku(["53..7....", "6..195..6"] + _ok[2:]) is False
assert is_valid_sudoku(["........."] * 9) is True
# also works with a list of lists of characters
assert is_valid_sudoku([list(row) for row in _ok]) is True
assert is_valid_sudoku(["11......."] + ["........."] * 8) is False
