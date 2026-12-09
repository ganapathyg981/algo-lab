def exist(board: list[list[str]], word: str) -> bool:  #@1
    for r in range(len(board)):  #@2
        for c in range(len(board[0])):  #@3
            if dfs(board, word, r, c, 0):  #@4
                return True  #@4
    return False  #@5


def dfs(b: list[list[str]], word: str, r: int, c: int, i: int) -> bool:  #@8
    if i == len(word):  #@9
        return True  #@9
    if r < 0 or c < 0 or r >= len(b) or c >= len(b[0]):  #@10
        return False  #@10
    if b[r][c] != word[i]:  #@11
        return False  #@11
    keep = b[r][c]  #@12
    b[r][c] = "#"  #@13
    found = (dfs(b, word, r + 1, c, i + 1)  #@14
             or dfs(b, word, r - 1, c, i + 1)  #@15
             or dfs(b, word, r, c + 1, i + 1)  #@16
             or dfs(b, word, r, c - 1, i + 1))  #@17
    b[r][c] = keep  #@18
    return found  #@19

# ---- tests (not shown in the app) ----
def _grid():
    return [list("ABCE"), list("SFCS"), list("ADEE")]


assert exist(_grid(), "ABCCED") is True
assert exist(_grid(), "SEE") is True
assert exist(_grid(), "ABCB") is False
assert exist([["A"]], "A") is True
assert exist([["A"]], "B") is False
assert exist([["A", "A"]], "AAA") is False
_g = _grid()
exist(_g, "ABCCED")
assert _g == _grid()  # board restored
