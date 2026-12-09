def maximal_rectangle(matrix: list[list[str]]) -> int:  #@1
    cols = len(matrix[0])  #@2
    best = 0  #@2
    heights = [0] * cols  #@3
    for row in matrix:  #@4
        for c in range(cols):  #@5
            heights[c] = heights[c] + 1 if row[c] == "1" else 0  #@6
        best = max(best, largest_rectangle(heights))  #@8
    return best  #@10


def largest_rectangle(heights: list[int]) -> int:  #@13
    n = len(heights)  #@14
    best = 0  #@14
    stack = []  #@15
    for i in range(n + 1):  #@16
        h = 0 if i == n else heights[i]  #@17
        while stack and heights[stack[-1]] > h:  #@18
            height = heights[stack.pop()]  #@19
            left = 0 if not stack else stack[-1] + 1  #@20
            best = max(best, height * (i - left))  #@21
        stack.append(i)  #@23
    return best  #@25

# ---- tests (not shown in the app) ----
def _grid(text):
    return [list(row) for row in text.split("/")]


assert maximal_rectangle(_grid("1101/1111/0111")) == 6
assert maximal_rectangle(_grid("0110/1101/1111")) == 4
assert maximal_rectangle(_grid("0110")) == 2
assert maximal_rectangle(_grid("00/00")) == 0
assert maximal_rectangle(_grid("1")) == 1
assert maximal_rectangle(_grid("11/11/11")) == 6

import random


def _brute(m):
    rows, cols, best = len(m), len(m[0]), 0
    for r1 in range(rows):
        for r2 in range(r1, rows):
            for c1 in range(cols):
                for c2 in range(c1, cols):
                    if all(m[r][c] == "1" for r in range(r1, r2 + 1) for c in range(c1, c2 + 1)):
                        best = max(best, (r2 - r1 + 1) * (c2 - c1 + 1))
    return best


for _ in range(150):
    _m = [[random.choice("011") for _ in range(random.randint(1, 5))] for _ in range(1)]
    _m += [[random.choice("011") for _ in _m[0]] for _ in range(random.randint(0, 4))]
    assert maximal_rectangle(_m) == _brute(_m)
