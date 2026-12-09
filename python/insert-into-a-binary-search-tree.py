# TreeNode has val, left, right
def insert_into_bst(root: "TreeNode | None", val: int) -> "TreeNode":  #@2
    if root is None:  #@3
        return TreeNode(val)  #@3
    if val < root.val:  #@4
        root.left = insert_into_bst(root.left, val)  #@5
    else:  #@6
        root.right = insert_into_bst(root.right, val)  #@7
    return root  #@9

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


# 5 as the left child of 7
assert _list(insert_into_bst(_tree([4, 2, 7, 1, 3]), 5)) == [4, 2, 7, 1, 3, 5]
# 25 as the left child of 30
assert _list(insert_into_bst(_tree([40, 20, 60, 10, 30, 50, 70]), 25)) == [
    40, 20, 60, 10, 30, 50, 70, None, None, 25]
# 20 as the right child of 14
assert _list(insert_into_bst(_tree([8, 3, 10, 1, 6, None, 14]), 20)) == [
    8, 3, 10, 1, 6, None, 14, None, None, None, None, None, 20]
# 5 as the root
assert _list(insert_into_bst(None, 5)) == [5]
assert _list(insert_into_bst(_tree([2]), 1)) == [2, 1]

import random


def _in(n):
    return [] if n is None else _in(n.left) + [n.val] + _in(n.right)


for _ in range(200):
    _vals = random.sample(range(50), random.randint(1, 12))
    _r = None
    for _x in _vals:
        _r = insert_into_bst(_r, _x)
    assert _in(_r) == sorted(_vals)
