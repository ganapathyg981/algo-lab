from collections import deque


# TreeNode has val, left, right
def right_side_view(root: "TreeNode | None") -> list[int]:  #@2
    res = []  #@3
    if root is None:  #@4
        return res  #@4
    queue = deque()  #@5
    queue.append(root)  #@6
    while queue:  #@7
        size = len(queue)  #@8
        for i in range(size):  #@9
            node = queue.popleft()  #@10
            if i == size - 1:  #@11
                res.append(node.val)  #@11
            if node.left is not None:  #@12
                queue.append(node.left)  #@12
            if node.right is not None:  #@13
                queue.append(node.right)  #@13
    return res  #@16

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


assert right_side_view(_tree([1, 2, 3, None, 5, None, 4])) == [1, 3, 4]
assert right_side_view(_tree([1, 2, 3, 4, 5, None, 6, 7])) == [1, 3, 6, 7]
assert right_side_view(_tree([1, 2, None, 3])) == [1, 2, 3]
assert right_side_view(_tree([1])) == [1]
assert right_side_view(None) == []
assert right_side_view(_tree([1, 2, 3, 4])) == [1, 3, 4]
