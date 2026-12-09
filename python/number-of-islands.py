def num_islands(grid: list[list[str]]) -> int:  #@1
    count = 0  #@2
    for r in range(len(grid)):  #@3
        for c in range(len(grid[0])):  #@4
            if grid[r][c] == "1":  #@5
                count += 1  #@6
                dfs(grid, r, c)  #@7
    return count  #@11


def dfs(grid: list[list[str]], r: int, c: int) -> None:  #@14
    if r < 0 or r >= len(grid):  #@15
        return  #@15
    if c < 0 or c >= len(grid[0]):  #@16
        return  #@16
    if grid[r][c] != "1":  #@17
        return  #@17
    grid[r][c] = "0"  #@18
    dfs(grid, r + 1, c)  #@19
    dfs(grid, r - 1, c)  #@20
    dfs(grid, r, c + 1)  #@21
    dfs(grid, r, c - 1)  #@22

# ---- tests (not shown in the app) ----
def _g(rows):
    return [[str(v) for v in row] for row in rows]


assert num_islands(_g([[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 1]])) == 3
assert num_islands(_g([[1, 1, 1, 0], [0, 0, 1, 0], [1, 1, 1, 0]])) == 1
assert num_islands(_g([[1, 0, 1], [0, 1, 0], [1, 0, 1]])) == 5
assert num_islands(_g([[0, 0, 0], [0, 0, 0]])) == 0
assert num_islands(_g([[1]])) == 1
assert num_islands([list("1011"), list("1001")]) == 2
