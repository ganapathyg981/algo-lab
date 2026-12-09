# TreeNode has val, left, right
def delete_node(root: "TreeNode | None", key: int) -> "TreeNode | None":  #@2
    if root is None:  #@3
        return None  #@3
    if key < root.val:  #@4
        root.left = delete_node(root.left, key)  #@5
    elif key > root.val:  #@6
        root.right = delete_node(root.right, key)  #@7
    else:  #@8
        if root.left is None:  #@9
            return root.right  #@9
        if root.right is None:  #@10
            return root.left  #@10
        succ = root.right  #@11
        while succ.left is not None:  #@12
            succ = succ.left  #@12
        root.val = succ.val  #@13
        root.right = delete_node(root.right, succ.val)  #@14
    return root  #@16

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


_T = [8, 3, 10, 1, 6, None, 14, None, None, 4, 7]
assert _list(delete_node(_tree(_T), 3)) == [8, 4, 10, 1, 6, None, 14, None, None, None, 7]
assert _list(delete_node(_tree(_T), 10)) == [8, 3, 14, 1, 6, None, None, None, None, 4, 7]
assert _list(delete_node(_tree(_T), 4)) == [8, 3, 10, 1, 6, None, 14, None, None, None, 7]
assert _list(delete_node(_tree(_T), 5)) == [8, 3, 10, 1, 6, None, 14, None, None, 4, 7]
assert delete_node(_tree([5]), 5) is None
assert delete_node(None, 5) is None
assert _list(delete_node(_tree(_T), 8)) == [10, 3, 14, 1, 6, None, None, None, None, 4, 7]

import random


def _in(n):
    return [] if n is None else _in(n.left) + [n.val] + _in(n.right)


def _ins(n, v):
    if n is None:
        return TreeNode(v)
    if v < n.val:
        n.left = _ins(n.left, v)
    else:
        n.right = _ins(n.right, v)
    return n


for _ in range(200):
    _vals = random.sample(range(50), random.randint(1, 12))
    _r = None
    for _x in _vals:
        _r = _ins(_r, _x)
    _k = random.choice(_vals + [99])
    assert _in(delete_node(_r, _k)) == sorted(v for v in _vals if v != _k)
