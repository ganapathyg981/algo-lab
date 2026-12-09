def max_area_of_island(grid: list[list[int]]) -> int:  #@1
    best = 0  #@2
    for r in range(len(grid)):  #@3
        for c in range(len(grid[0])):  #@4
            if grid[r][c] == 1:  #@5
                best = max(best, dfs(grid, r, c))  #@6
    return best  #@10


def dfs(grid: list[list[int]], r: int, c: int) -> int:  #@13
    if r < 0 or r >= len(grid):  #@14
        return 0  #@14
    if c < 0 or c >= len(grid[0]):  #@15
        return 0  #@15
    if grid[r][c] != 1:  #@16
        return 0  #@16
    grid[r][c] = 0  #@17
    area = 1  #@18
    area += dfs(grid, r + 1, c)  #@19
    area += dfs(grid, r - 1, c)  #@20
    area += dfs(grid, r, c + 1)  #@21
    area += dfs(grid, r, c - 1)  #@22
    return area  #@23

# ---- tests (not shown in the app) ----
assert max_area_of_island([[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 0, 1, 1],
                           [1, 1, 0, 0, 0]]) == 5
assert max_area_of_island([[0, 1, 0, 0], [0, 1, 0, 1], [0, 1, 1, 0]]) == 4
assert max_area_of_island([[1, 0, 1], [0, 1, 0], [1, 0, 1]]) == 1
assert max_area_of_island([[0, 0, 0], [0, 0, 0]]) == 0
assert max_area_of_island([[1]]) == 1
assert max_area_of_island([[1, 1], [1, 1]]) == 4
