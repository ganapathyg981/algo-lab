# TreeNode has val, left, right
def rob(root: "TreeNode | None") -> int:  #@2
    res = dfs(root)  #@3
    return max(res[0], res[1])  #@4


# returns (rob, skip) for the subtree under node
def dfs(node: "TreeNode | None") -> tuple[int, int]:  #@8
    if node is None:  #@9
        return (0, 0)  #@9
    left = dfs(node.left)  #@10
    right = dfs(node.right)  #@11
    rob_here = node.val + left[1] + right[1]  #@12
    skip = max(left[0], left[1]) + max(right[0], right[1])  #@13,14
    return (rob_here, skip)  #@15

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


assert rob(_tree([3, 2, 3, None, 3, None, 1])) == 7
assert rob(_tree([3, 4, 5, 1, 3, None, 1])) == 9
assert rob(_tree([4, 1, None, 2, None, 3])) == 7
assert rob(_tree([5])) == 5
assert rob(None) == 0
assert rob(_tree([1, 9])) == 9

import random


def _brute(node, parent_robbed):
    if node is None:
        return 0
    skip = _brute(node.left, False) + _brute(node.right, False)
    if parent_robbed:
        return skip
    return max(skip, node.val + _brute(node.left, True) + _brute(node.right, True))


for _ in range(200):
    _v = [random.randint(1, 9)]
    _v += [random.choice([None, random.randint(1, 9)]) for _ in range(random.randint(0, 10))]
    _r = _tree(_v)
    assert rob(_r) == _brute(_r, False)
