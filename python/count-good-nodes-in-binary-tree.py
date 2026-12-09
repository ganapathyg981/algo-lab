# TreeNode has val, left, right
def good_nodes(root: "TreeNode") -> int:  #@2
    return dfs(root, root.val)  #@3


def dfs(node: "TreeNode | None", max_so_far: int) -> int:  #@6
    if node is None:  #@7
        return 0  #@7
    good = 0  #@8
    if node.val >= max_so_far:  #@9
        good = 1  #@9
    max_so_far = max(max_so_far, node.val)  #@10
    good += dfs(node.left, max_so_far)  #@11
    good += dfs(node.right, max_so_far)  #@12
    return good  #@13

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


assert good_nodes(_tree([3, 1, 4, 3, None, 1, 5])) == 4
assert good_nodes(_tree([3, 3, None, 4, 2])) == 3
assert good_nodes(_tree([9, 7, 8, 5, 6, None, 2])) == 1
assert good_nodes(_tree([1])) == 1
assert good_nodes(_tree([-5, -6, -4])) == 2
assert good_nodes(_tree([2, 2, 2])) == 3
