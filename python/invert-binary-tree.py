# TreeNode has val, left, right
def invert_tree(root: "TreeNode | None") -> "TreeNode | None":  #@2
    if root is None:  #@3
        return None  #@3
    tmp = root.left  #@4
    root.left = root.right  #@5
    root.right = tmp  #@6
    invert_tree(root.left)  #@7
    invert_tree(root.right)  #@8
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


assert _list(invert_tree(_tree([4, 2, 7, 1, 3, 6, 9]))) == [4, 7, 2, 9, 6, 3, 1]
assert _list(invert_tree(_tree([1, 2, 3, 4, None, None, 5, 6]))) == [
    1, 3, 2, 5, None, None, 4, None, None, None, 6]
assert _list(invert_tree(_tree([1, 2, None, 3]))) == [1, None, 2, None, 3]
assert _list(invert_tree(_tree([1]))) == [1]
assert invert_tree(None) is None
_t = [1, 2, 3, None, 4, 5]
assert _list(invert_tree(invert_tree(_tree(_t)))) == _t
