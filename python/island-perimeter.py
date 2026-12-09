def island_perimeter(grid: list[list[int]]) -> int:  #@1
    rows, cols = len(grid), len(grid[0])  #@2
    perimeter = 0  #@3
    for r in range(rows):  #@4
        for c in range(cols):  #@5
            if grid[r][c] == 0:  #@6
                continue  #@6
            if r == 0 or grid[r - 1][c] == 0:  #@7
                perimeter += 1  #@7
            if r == rows - 1 or grid[r + 1][c] == 0:  #@8
                perimeter += 1  #@8
            if c == 0 or grid[r][c - 1] == 0:  #@9
                perimeter += 1  #@9
            if c == cols - 1 or grid[r][c + 1] == 0:  #@10
                perimeter += 1  #@10
    return perimeter  #@13

# ---- tests (not shown in the app) ----
assert island_perimeter([[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 1, 0, 0]]) == 16
assert island_perimeter([[1, 1, 1], [1, 1, 1]]) == 10
assert island_perimeter([[0, 1, 1, 1, 0]]) == 8
assert island_perimeter([[1]]) == 4
assert island_perimeter([[0]]) == 0
assert island_perimeter([[1], [1]]) == 6
