# TreeNode has val, left, right
def is_balanced(root: "TreeNode | None") -> bool:  #@2
    return height(root) != -1  #@3


# the height of node, or -1 if something below is unbalanced
def height(node: "TreeNode | None") -> int:  #@7
    if node is None:  #@8
        return 0  #@8
    left = height(node.left)  #@9
    if left == -1:  #@10
        return -1  #@10
    right = height(node.right)  #@11
    if right == -1:  #@12
        return -1  #@12
    if abs(left - right) > 1:  #@13
        return -1  #@13
    return 1 + max(left, right)  #@14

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


assert is_balanced(_tree([3, 9, 20, None, None, 15, 7])) is True
assert is_balanced(_tree([1, 2, 3, 4, 5, None, None, 6, 7])) is False
assert is_balanced(_tree([1, 2, 3, 4, None, None, 5, 6, None, None, 7])) is False
assert is_balanced(_tree([1])) is True
assert is_balanced(None) is True
assert is_balanced(_tree([1, 2, None, 3])) is False
