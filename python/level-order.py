from collections import deque


# TreeNode has val, left, right
def level_order(root: "TreeNode | None") -> list[list[int]]:  #@2
    res = []  #@3
    if root is None:  #@4
        return res  #@4
    queue = deque()  #@5
    queue.append(root)  #@6
    while queue:  #@7
        size = len(queue)  #@8
        level = []  #@9
        for i in range(size):  #@10
            node = queue.popleft()  #@11
            level.append(node.val)  #@12
            if node.left is not None:  #@13
                queue.append(node.left)  #@13
            if node.right is not None:  #@14
                queue.append(node.right)  #@14
        res.append(level)  #@16
    return res  #@18

# ---- tests (not shown in the app) ----
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build(vals):
    """Build a tree from a level-order list (None = no node), LeetCode style."""
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    todo = [root]
    idx = 1
    while todo and idx < len(vals):
        node = todo.pop(0)
        if idx < len(vals) and vals[idx] is not None:
            node.left = TreeNode(vals[idx])
            todo.append(node.left)
        idx += 1
        if idx < len(vals) and vals[idx] is not None:
            node.right = TreeNode(vals[idx])
            todo.append(node.right)
        idx += 1
    return root


def find(node, val):
    if node is None:
        return None
    if node.val == val:
        return node
    return find(node.left, val) or find(node.right, val)


assert level_order(build([4, 2, 6, 1, 3, 5, 7])) == [[4], [2, 6], [1, 3, 5, 7]]
assert level_order(build([1, 2, None, 3, None, 4])) == [[1], [2], [3], [4]]
assert level_order(build([1, 2, 3, None, 4, 5, None, None, 6, 7])) == [[1], [2, 3], [4, 5], [6, 7]]
assert level_order(build([1])) == [[1]]
assert level_order(None) == []
