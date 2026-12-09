# TreeNode has val, left, right
def postorder_traversal(root: "TreeNode | None") -> list[int]:  #@2
    res = []  #@3
    postorder(root, res)  #@4
    return res  #@5


def postorder(node: "TreeNode | None", res: list[int]) -> None:  #@8
    if node is None:  #@9
        return  #@9
    postorder(node.left, res)  #@10
    postorder(node.right, res)  #@11
    res.append(node.val)  #@12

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


assert postorder_traversal(_tree([4, 2, 6, 1, 3, 5, 7])) == [1, 3, 2, 5, 7, 6, 4]
assert postorder_traversal(_tree([1, None, 2, 3])) == [3, 2, 1]
_big = [1, 2, 3, 4, 5, None, 8, None, None, 6, 7, 9]
assert postorder_traversal(_tree(_big)) == [4, 6, 7, 5, 2, 9, 8, 3, 1]
assert postorder_traversal(_tree([1])) == [1]
assert postorder_traversal(None) == []
assert postorder_traversal(_tree([1, 2, None, 3])) == [3, 2, 1]
