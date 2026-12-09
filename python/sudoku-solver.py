def solve(b: list[list[str]]) -> bool:  #@1
    for r in range(9):  #@2
        for c in range(9):  #@3
            if b[r][c] != ".":  #@4
                continue  # already filled  #@4
            for d in "123456789":  #@5
                if not valid(b, r, c, d):  #@6
                    continue  #@6
                b[r][c] = d  # place  #@7
                if solve(b):  #@8
                    return True  # explore  #@8
                b[r][c] = "."  # undo  #@9
            return False  # no digit fits  #@11
    return True  # no empty cell left  #@14


def valid(b: list[list[str]], r: int, c: int, d: str) -> bool:  #@17
    for i in range(9):  #@18
        if b[r][i] == d:  #@19
            return False  # same row  #@19
        if b[i][c] == d:  #@20
            return False  # same column  #@20
        br = 3 * (r // 3) + i // 3  #@21
        bc = 3 * (c // 3) + i % 3  #@22
        if b[br][bc] == d:  #@23
            return False  # same 3×3 box  #@23
    return True  #@25

# ---- tests (not shown in the app) ----
# The app's presets are 4x4 boards; the shown solution is the standard 9x9 one,
# so it is tested here with 9x9 boards.
_puzzle = [
    "53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1",
    "7...2...6", ".6....28.", "...419..5", "....8..79",
]
_solved = [
    "534678912", "672195348", "198342567", "859761423", "426853791",
    "713924856", "961537284", "287419635", "345286179",
]
_b = [list(row) for row in _puzzle]
assert solve(_b) is True
assert ["".join(row) for row in _b] == _solved

_b = [list(row) for row in _solved]
assert solve(_b) is True and ["".join(row) for row in _b] == _solved

# unsolvable: cell (0, 0) has no legal digit
_bad = [list("." * 9) for _ in range(9)]
_bad[0] = list(".12345678")
_bad[1][0] = "9"
assert solve(_bad) is False
