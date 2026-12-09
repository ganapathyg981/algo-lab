# Node has val, is_leaf and four children
def construct(grid: list[list[int]]) -> "Node":  #@2
    return build(grid, 0, 0, len(grid))  #@3


def build(grid: list[list[int]], r: int, c: int, n: int) -> "Node":  #@6
    if all_same(grid, r, c, n):  #@7
        return Node(grid[r][c] == 1, True)  #@8
    h = n // 2  #@10
    node = Node(True, False)  #@11
    node.top_left = build(grid, r, c, h)  #@12
    node.top_right = build(grid, r, c + h, h)  #@13
    node.bottom_left = build(grid, r + h, c, h)  #@14
    node.bottom_right = build(grid, r + h, c + h, h)  #@15
    return node  #@16


def all_same(grid: list[list[int]], r: int, c: int, n: int) -> bool:  #@19
    for i in range(r, r + n):  #@20
        for j in range(c, c + n):  #@21
            if grid[i][j] != grid[r][c]:  #@22
                return False  #@22
    return True  #@23

# ---- tests (not shown in the app) ----
class Node:
    def __init__(self, val, is_leaf):
        self.val = val
        self.is_leaf = is_leaf
        self.top_left = None
        self.top_right = None
        self.bottom_left = None
        self.bottom_right = None


def _count(node):
    """(leaves, split nodes)"""
    if node.is_leaf:
        return (1, 0)
    leaves, split = 0, 1
    for kid in (node.top_left, node.top_right, node.bottom_left, node.bottom_right):
        a, b = _count(kid)
        leaves, split = leaves + a, split + b
    return (leaves, split)


def _paint(node, grid, r, c, n):
    if node.is_leaf:
        for i in range(r, r + n):
            for j in range(c, c + n):
                grid[i][j] = 1 if node.val else 0
        return
    h = n // 2
    _paint(node.top_left, grid, r, c, h)
    _paint(node.top_right, grid, r, c + h, h)
    _paint(node.bottom_left, grid, r + h, c, h)
    _paint(node.bottom_right, grid, r + h, c + h, h)


assert _count(construct([[1, 1, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 0, 1]])) == (7, 2)
assert _count(construct([[1, 0, 1, 1], [0, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 1]])) == (10, 3)
assert _count(construct([[0, 1], [1, 0]])) == (4, 1)
assert _count(construct([[1, 1, 1, 1]] * 4)) == (1, 0)
_one = construct([[0]])
assert _one.is_leaf is True and _one.val is False

import random

for _ in range(100):
    _n = random.choice([1, 2, 4, 8])
    _g = [[random.choice([0, 1, 1, 1]) for _ in range(_n)] for _ in range(_n)]
    _back = [[-1] * _n for _ in range(_n)]
    _paint(construct(_g), _back, 0, 0, _n)
    assert _back == _g
