# TreeNode has val, left, right
def diameter_of_binary_tree(root: "TreeNode | None") -> int:  #@4
    best = 0  #@2

    # height = how many nodes are on the longest way down from node
    def height(node: "TreeNode | None") -> int:  #@10
        nonlocal best
        if node is None:  #@11
            return 0  #@11
        left = height(node.left)  #@12
        right = height(node.right)  #@13
        best = max(best, left + right)  #@14
        return 1 + max(left, right)  #@15

    height(root)  #@5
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


assert diameter_of_binary_tree(_tree([1, 2, 3, 4, 5])) == 3
assert diameter_of_binary_tree(_tree([1, 2, None, 4, 5, 6, None, None, 7])) == 4
assert diameter_of_binary_tree(_tree([1, 2, None, 3, None, 4])) == 3
assert diameter_of_binary_tree(_tree([7])) == 0
assert diameter_of_binary_tree(None) == 0
assert diameter_of_binary_tree(_tree([1, 2])) == 1
