def pacific_atlantic(h: list[list[int]]) -> list[list[int]]:  #@1
    R, C = len(h), len(h[0])  #@2
    pac = [[False] * C for _ in range(R)]  #@3
    atl = [[False] * C for _ in range(R)]  #@3
    for c in range(C):  #@4
        dfs(h, 0, c, pac, 0)      # top edge  #@4
    for r in range(R):  #@5
        dfs(h, r, 0, pac, 0)      # left edge  #@5
    for c in range(C):  #@6
        dfs(h, R - 1, c, atl, 0)  # bottom edge  #@6
    for r in range(R):  #@7
        dfs(h, r, C - 1, atl, 0)  # right edge  #@7
    res = []  #@8
    for r in range(R):  #@9
        for c in range(C):  #@10
            if pac[r][c] and atl[r][c]:  #@11
                res.append([r, c])  #@11
    return res  #@12


def dfs(h: list[list[int]], r: int, c: int, seen: list[list[bool]], prev: int) -> None:  #@15
    if r < 0 or c < 0 or r == len(h) or c == len(h[0]):  #@16
        return  #@16
    if seen[r][c] or h[r][c] < prev:  # visited, or too low  #@17
        return  #@17
    seen[r][c] = True  # water from here reaches this ocean  #@18
    dfs(h, r + 1, c, seen, h[r][c])  # down  #@19
    dfs(h, r - 1, c, seen, h[r][c])  # up  #@20
    dfs(h, r, c + 1, seen, h[r][c])  # right  #@21
    dfs(h, r, c - 1, seen, h[r][c])  # left  #@22

# ---- tests (not shown in the app) ----
assert pacific_atlantic([[1, 2, 2, 3], [3, 2, 3, 4], [2, 4, 5, 3]]) == [
    [0, 3], [1, 0], [1, 3], [2, 0], [2, 1], [2, 2]]
assert pacific_atlantic([[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5]]) == [
    [0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1]]
assert pacific_atlantic([[1, 1, 1], [1, 1, 1]]) == [
    [0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]
assert pacific_atlantic([[7]]) == [[0, 0]]
assert pacific_atlantic([[1, 2], [4, 3]]) == [[0, 1], [1, 0], [1, 1]]
