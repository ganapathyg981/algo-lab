import math


# TreeNode has val, left, right
def max_path_sum(root: "TreeNode | None") -> int:  #@4
    best = -math.inf  #@2

    # best sum of a path that goes down from node
    def gain(node: "TreeNode | None") -> int:  #@10
        nonlocal best
        if node is None:  #@11
            return 0  #@11
        # a negative side is dropped: it counts as 0
        left = max(gain(node.left), 0)  #@13
        right = max(gain(node.right), 0)  #@14
        best = max(best, node.val + left + right)  #@15
        return node.val + max(left, right)  #@16

    gain(root)  #@5
    return best  #@6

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


assert max_path_sum(_tree([-10, 9, 20, None, None, 15, 7])) == 42
assert max_path_sum(_tree([5, 4, 8, -6, 2, None, -3])) == 19
assert max_path_sum(_tree([1, 2, 3])) == 6
assert max_path_sum(_tree([-3, -2, -5])) == -2
assert max_path_sum(_tree([-7])) == -7
assert max_path_sum(_tree([2, -1])) == 2

import random


def _brute(root):
    # try every node as the top of the path
    best = -math.inf

    def down(node):
        if node is None:
            return 0
        return node.val + max(0, down(node.left), down(node.right))

    stack = [root]
    while stack:
        node = stack.pop()
        if node is None:
            continue
        best = max(best, node.val + max(0, down(node.left)) + max(0, down(node.right)))
        stack += [node.left, node.right]
    return best


for _ in range(200):
    _v = [random.randint(-9, 9)]
    _v += [random.choice([None, random.randint(-9, 9)]) for _ in range(random.randint(0, 12))]
    _r = _tree(_v)
    assert max_path_sum(_r) == _brute(_r)
