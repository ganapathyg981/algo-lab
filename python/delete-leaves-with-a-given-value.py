# TreeNode has val, left, right
def remove_leaf_nodes(root: "TreeNode | None", target: int) -> "TreeNode | None":  #@2,3
    if root is None:  #@4
        return None  #@4
    root.left = remove_leaf_nodes(root.left, target)  #@5
    root.right = remove_leaf_nodes(root.right, target)  #@6
    if root.left is None and root.right is None and root.val == target:  #@7,8
        return None  # a leaf holding target: delete it  #@9
    return root  #@11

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


assert _list(remove_leaf_nodes(_tree([1, 2, 3, 2, None, 2, 4]), 2)) == [1, None, 3, None, 4]
assert _list(remove_leaf_nodes(_tree([1, 3, 3, 3, 2]), 3)) == [1, 3, None, None, 2]
assert _list(remove_leaf_nodes(_tree([1, 2, None, 2, None, 2]), 2)) == [1]
assert remove_leaf_nodes(_tree([1, 1, 1]), 1) is None
assert remove_leaf_nodes(None, 1) is None
assert _list(remove_leaf_nodes(_tree([1, 2, 3]), 9)) == [1, 2, 3]
