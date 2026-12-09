# TreeNode has val, left, right
def build_tree(preorder: list[int], inorder: list[int]) -> "TreeNode | None":  #@5
    pre = 0  # next unused position in preorder  #@2
    at = {}  #@3
    for i in range(len(inorder)):  #@6
        at[inorder[i]] = i  #@7

    # builds the subtree whose values are inorder[lo..hi]
    def build(lo: int, hi: int) -> "TreeNode | None":  #@12
        nonlocal pre
        if lo > hi:  #@13
            return None  #@13
        root = TreeNode(preorder[pre])  #@14
        pre += 1  #@14
        mid = at[root.val]  #@15
        root.left = build(lo, mid - 1)  #@16
        root.right = build(mid + 1, hi)  #@17
        return root  #@18

    return build(0, len(inorder) - 1)  #@8

# ---- tests (not shown in the app) ----
from collections import deque as _deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def _tree(vals):
    """Level-order list with None gaps (LeetCode style) -> TreeNode."""
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    q = _deque([root])
    i = 1
    while q and i < len(vals):
        node = q.popleft()
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            q.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            q.append(node.right)
        i += 1
    return root


def _list(root):
    """TreeNode -> level-order list, trailing None dropped."""
    out = []
    q = _deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        q.append(node.left)
        q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out


assert _list(build_tree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])) == [3, 9, 20, None, None, 15, 7]
assert _list(build_tree([8, 3, 1, 6, 10, 9, 14], [1, 3, 6, 8, 9, 10, 14])) == [
    8, 3, 10, 1, 6, 9, 14]
assert _list(build_tree([4, 3, 2, 1], [1, 2, 3, 4])) == [4, 3, None, 2, None, 1]
assert _list(build_tree([5], [5])) == [5]
assert build_tree([], []) is None
assert _list(build_tree([1, 2, 3], [1, 2, 3])) == [1, None, 2, None, 3]

import random


def _pre(n):
    return [] if n is None else [n.val] + _pre(n.left) + _pre(n.right)


def _in(n):
    return [] if n is None else _in(n.left) + [n.val] + _in(n.right)


for _ in range(200):
    _vals = random.sample(range(100), random.randint(1, 12))
    _v = [_vals[0]] + [random.choice([None, x]) for x in _vals[1:]]
    _r = _tree(_v)
    assert _list(build_tree(_pre(_r), _in(_r))) == _list(_r)
