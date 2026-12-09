def solve(board: list[list[str]]) -> None:  #@1
    rows, cols = len(board), len(board[0])  #@2
    for r in range(rows):  #@3
        dfs(board, r, 0)  #@4
        dfs(board, r, cols - 1)  #@5
    for c in range(cols):  #@7
        dfs(board, 0, c)  #@8
        dfs(board, rows - 1, c)  #@9
    for r in range(rows):  #@11
        for c in range(cols):  #@12
            if board[r][c] == "O":  #@13
                board[r][c] = "X"  #@13
            elif board[r][c] == "T":  #@14
                board[r][c] = "O"  #@14
    return  # nothing to hand back: the board was changed in place  #@17


def dfs(board: list[list[str]], r: int, c: int) -> None:  #@19
    if r < 0 or r >= len(board):  #@20
        return  #@20
    if c < 0 or c >= len(board[0]):  #@21
        return  #@21
    if board[r][c] != "O":  #@22
        return  #@22
    board[r][c] = "T"  #@23
    dfs(board, r + 1, c)  #@24
    dfs(board, r - 1, c)  #@25
    dfs(board, r, c + 1)  #@26
    dfs(board, r, c - 1)  #@27

# ---- tests (not shown in the app) ----
def _run(rows):
    board = [list(row) for row in rows]
    assert solve(board) is None
    return ["".join(row) for row in board]


assert _run(["XXXX", "XOOX", "XXOX", "XOXX"]) == ["XXXX", "XXXX", "XXXX", "XOXX"]
assert _run(["XXXXX", "XOOOX", "XXXOX", "XOXOX", "XXXOX"]) == [
    "XXXXX", "XOOOX", "XXXOX", "XXXOX", "XXXOX"]
assert _run(["XOX", "OOO", "XOX"]) == ["XOX", "OOO", "XOX"]
assert _run(["XXX", "XOX", "XXX"]) == ["XXX", "XXX", "XXX"]
assert _run(["O"]) == ["O"]
assert _run(["X"]) == ["X"]
